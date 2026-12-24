import { eventsFor, getEvent } from "./events";
import { tasksFor } from "./tasks";
import {
  METER_KEYS,
  type Choice,
  type Effects,
  type GameEvent,
  type LaunchType,
  type Meters,
  type Setup,
  type Stage,
  type Task,
} from "./types";

export const BONUS_METER: Record<LaunchType, { label: string; short: string; hint: string }> = {
  saas: { label: "Activation", short: "Activation", hint: "People who sign up and actually use it" },
  ai: { label: "Credibility", short: "Credibility", hint: "Hype versus reality" },
  web3: { label: "Community health", short: "Community", hint: "Real holders, not farmers and bots" },
};

export const TYPE_LABEL: Record<LaunchType, string> = {
  saas: "SaaS / app",
  ai: "AI product",
  web3: "Web3 protocol / token",
};

export const BUDGET_LABEL: Record<Setup["budget"], string> = {
  bootstrapped: "Bootstrapped",
  modest: "Modest budget",
  funded: "Well-funded",
};

export const AUDIENCE_LABEL: Record<Setup["audience"], string> = {
  none: "No audience",
  small: "Small audience",
  established: "Established audience",
};

/** Small deterministic random number generator, so a play can be replayed in tests. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

export function applyEffects(meters: Meters, effects: Effects): Meters {
  const next = { ...meters };
  for (const key of METER_KEYS) {
    next[key] = clamp(meters[key] + (effects[key] ?? 0));
  }
  return next;
}

function sumEffects(list: Effects[]): Effects {
  const total: Effects = {};
  for (const effects of list) {
    for (const key of METER_KEYS) {
      const value = effects[key];
      if (value) total[key] = (total[key] ?? 0) + value;
    }
  }
  return total;
}

/** "Surprise me": every setup answer picked from the seed. */
export function randomSetup(seed: number): Setup {
  const rng = mulberry32(seed);
  const pick = <T>(items: readonly [T, ...T[]]): T =>
    items[Math.floor(rng() * items.length)] ?? items[0];
  return {
    type: pick(["saas", "ai", "web3"] as const),
    weeks: pick([4, 6, 8] as const),
    budget: pick(["bootstrapped", "modest", "funded"] as const),
    audience: pick(["none", "small", "established"] as const),
  };
}

/** Budget band and starting audience decide where every meter starts. */
export function startingMeters(setup: Setup): Meters {
  const budget = { bootstrapped: 30, modest: 55, funded: 85 }[setup.budget];
  const audience = { none: 8, small: 30, established: 58 }[setup.audience];
  const hype = { none: 20, small: 28, established: 38 }[setup.audience];
  // Being known buys trust; a big budget buys a little scepticism.
  const trust =
    { none: 36, small: 42, established: 50 }[setup.audience] +
    { bootstrapped: 4, modest: 0, funded: -4 }[setup.budget];
  const bonus = { none: 28, small: 34, established: 42 }[setup.audience];
  return { hype, audience, trust, budget, bonus };
}

export interface PlanWeek {
  week: number;
  label: string;
  tasks: Task[];
}

export function weekOf(task: Task, weeks: number): number {
  return Math.max(1, Math.min(weeks, 1 + Math.round(task.at * (weeks - 1))));
}

export function weekLabel(week: number, weeks: number): string {
  const left = weeks - week;
  if (left === 0) return "Launch week";
  return `T-${left} ${left === 1 ? "week" : "weeks"}`;
}

export function buildPlan(setup: Setup): PlanWeek[] {
  const plan: PlanWeek[] = [];
  for (let week = 1; week <= setup.weeks; week++) {
    plan.push({ week, label: weekLabel(week, setup.weeks), tasks: [] });
  }
  for (const task of tasksFor(setup.type)) {
    plan[weekOf(task, setup.weeks) - 1]?.tasks.push(task);
  }
  return plan;
}

export function planAsText(setup: Setup, ticked: readonly string[]): string {
  const done = new Set(ticked);
  const lines = [
    `Launch Countdown: ${TYPE_LABEL[setup.type]}, ${setup.weeks} weeks`,
    "by Rob Spitz, robspitz.com",
    "",
  ];
  for (const week of buildPlan(setup)) {
    lines.push(`Week ${week.week} (${week.label})`);
    if (week.tasks.length === 0) lines.push("  Catch-up week. You'll need it.");
    for (const task of week.tasks) {
      lines.push(`  [${done.has(task.id) ? "x" : " "}] ${task.title}`);
      lines.push(`      ${task.why}`);
    }
    lines.push("");
  }
  lines.push("Launch day isn't the finish line. It's the starting gun.");
  return lines.join("\n");
}

function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const a = list[i];
    const b = list[j];
    if (a !== undefined && b !== undefined) {
      list[i] = b;
      list[j] = a;
    }
  }
  return list;
}

const STAGE_ORDER: Record<Stage, number> = {
  early: 0,
  any: 1,
  mid: 1,
  late: 2,
  launch: 3,
  after: 4,
};

/** One event per countdown week, the last of them on launch day, then the one that lands after it. */
export function buildDeck(setup: Setup, rng: () => number): string[] {
  const pool = eventsFor(setup.type);
  const countdown = pool.filter((e) => e.stage !== "launch" && e.stage !== "after");
  const own = shuffle(
    countdown.filter((e) => e.scope !== "all"),
    rng,
  );
  const shared = shuffle(
    countdown.filter((e) => e.scope === "all"),
    rng,
  );
  const needed = setup.weeks - 1;
  const ownCount = Math.ceil(needed / 2);
  const picked = [...own.slice(0, ownCount), ...shared.slice(0, needed - ownCount)];
  const ordered = picked
    .map((event) => ({
      id: event.id,
      order: STAGE_ORDER[event.stage] + (event.stage === "any" ? rng() * 2 - 0.5 : rng() * 0.5),
    }))
    .sort((a, b) => a.order - b.order)
    .map((entry) => entry.id);
  const launch = shuffle(
    pool.filter((e) => e.stage === "launch"),
    rng,
  )[0];
  const after = pool.find((e) => e.stage === "after");
  if (!launch || !after) throw new Error("The event pool needs a launch-day and an after-launch event");
  return [...ordered, launch.id, after.id];
}

/** A consequence of an earlier choice, waiting for its week. */
export interface Delayed {
  eventId: string;
  choiceId: string;
  dueRound: number;
  text: string;
  effects: Effects;
}

export interface Turn {
  eventId: string;
  choiceId: string;
  /** null when the event has no checklist item behind it. */
  shielded: boolean | null;
  /** What the choice itself did, cost included. */
  applied: Effects;
  entryHit?: Effects;
  /** Earlier choices that caught up with the player as this round opened. */
  delayed?: Delayed[];
  brokeHit?: { text: string; effects: Effects };
  comeback?: { taskId: string; title: string; text: string; effects: Effects };
  outcome: string;
  before: Meters;
  after: Meters;
}

export interface Play {
  setup: Setup;
  ticked: string[];
  seed: number;
  start: Meters;
  prep: Effects;
  meters: Meters;
  deck: string[];
  round: number;
  history: Turn[];
  pending: Delayed[];
}

/** Ticked checklist items give a small head start. */
export function prepBonus(setup: Setup, ticked: readonly string[]): Effects {
  const done = new Set(ticked);
  return sumEffects(
    tasksFor(setup.type)
      .filter((task) => done.has(task.id))
      .map((task) => task.bonus),
  );
}

export function createPlay(setup: Setup, ticked: readonly string[], seed: number): Play {
  const valid = new Set(tasksFor(setup.type).map((task) => task.id));
  const kept = ticked.filter((id) => valid.has(id));
  const start = startingMeters(setup);
  const prep = prepBonus(setup, kept);
  return {
    setup,
    ticked: kept,
    seed,
    start,
    prep,
    meters: applyEffects(start, prep),
    deck: buildDeck(setup, mulberry32(seed)),
    round: 0,
    history: [],
    pending: [],
  };
}

export function isOver(play: Play): boolean {
  return play.round >= play.deck.length;
}

export function currentEvent(play: Play): GameEvent | undefined {
  const id = play.deck[play.round];
  return id ? getEvent(id) : undefined;
}

export function roundLabel(play: Play, round: number): string {
  const weeks = play.setup.weeks;
  if (round >= weeks) return "After launch";
  return `Week ${round + 1} of ${weeks} · ${weekLabel(round + 1, weeks)}`;
}

export interface ChoiceView {
  choice: Choice;
  cost: number;
  affordable: boolean;
  effects: Effects;
  outcome: string;
}

export function isShielded(play: Play, event: GameEvent): boolean | null {
  if (!event.shield) return null;
  return play.ticked.includes(event.shield.task);
}

/** Earlier choices whose delayed consequence lands as this round opens. */
export function dueNow(play: Play): Delayed[] {
  return play.pending.filter((item) => item.dueRound <= play.round);
}

/** The budget you have left after the round's opening hits decides what you can afford. */
function entryState(play: Play, event: GameEvent) {
  const shielded = isShielded(play, event);
  const entryHit = shielded === false ? event.shield?.skippedHit : undefined;
  const broke = event.broke && play.meters.budget < event.broke.below ? event.broke : undefined;
  const delayed = dueNow(play);
  let meters = play.meters;
  for (const item of delayed) meters = applyEffects(meters, item.effects);
  if (entryHit) meters = applyEffects(meters, entryHit);
  if (broke) meters = applyEffects(meters, broke.effects);
  return { shielded, entryHit, broke, delayed, meters };
}

export function choiceViews(play: Play, event: GameEvent): ChoiceView[] {
  const { shielded, meters } = entryState(play, event);
  return event.choices.map((choice) => {
    const variant = shielded && choice.shielded ? choice.shielded : choice;
    const cost = choice.cost ?? 0;
    return {
      choice,
      cost,
      affordable: meters.budget >= cost,
      effects: variant.effects,
      outcome: variant.outcome,
    };
  });
}

/** Skipped checklist items come back as trouble once their week has passed. */
function pickComeback(play: Play, rng: () => number): Turn["comeback"] {
  const week = play.round + 1;
  if (week > play.setup.weeks) return undefined;
  const fired = new Set(play.history.map((turn) => turn.comeback?.taskId));
  // An event already in this play handles its own checklist item.
  const handled = new Set(play.deck.map((id) => getEvent(id).shield?.task));
  const due = tasksFor(play.setup.type).filter(
    (task) =>
      task.comeback &&
      !play.ticked.includes(task.id) &&
      !fired.has(task.id) &&
      !handled.has(task.id) &&
      weekOf(task, play.setup.weeks) <= week,
  );
  if (due.length === 0 || rng() > 0.65) return undefined;
  const task = due[Math.floor(rng() * due.length)];
  if (!task?.comeback) return undefined;
  return { taskId: task.id, title: task.title, ...task.comeback };
}

export function choose(play: Play, choiceId: string): Play {
  const event = currentEvent(play);
  if (!event) throw new Error("The play is already over");
  const { shielded, entryHit, broke, delayed, meters: entered } = entryState(play, event);
  const view = choiceViews(play, event).find((v) => v.choice.id === choiceId);
  if (!view) throw new Error(`Unknown choice: ${choiceId}`);
  if (!view.affordable) throw new Error("You can't afford that choice");

  const applied: Effects = { ...view.effects };
  if (view.cost) applied.budget = (applied.budget ?? 0) - view.cost;
  let meters = applyEffects(entered, applied);

  const comeback = pickComeback(play, mulberry32(play.seed + (play.round + 1) * 7919));
  if (comeback) meters = applyEffects(meters, comeback.effects);

  const turn: Turn = {
    eventId: event.id,
    choiceId,
    shielded,
    applied,
    outcome: view.outcome,
    before: play.meters,
    after: meters,
    ...(entryHit ? { entryHit } : {}),
    ...(delayed.length > 0 ? { delayed } : {}),
    ...(broke ? { brokeHit: { text: broke.text, effects: broke.effects } } : {}),
    ...(comeback ? { comeback } : {}),
  };
  // A delayed consequence needs a later round to land in; the last one is the month after launch.
  const pending = play.pending.filter((item) => item.dueRound > play.round);
  const last = play.deck.length - 1;
  const later = view.choice.later;
  if (later && play.round < last) {
    pending.push({
      eventId: event.id,
      choiceId,
      dueRound: Math.min(play.round + later.after, last),
      text: later.text,
      effects: later.effects,
    });
  }
  return { ...play, meters, pending, round: play.round + 1, history: [...play.history, turn] };
}

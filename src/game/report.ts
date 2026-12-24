import { BONUS_METER, type Play, type Turn } from "./engine";
import { getEvent } from "./events";
import { pickPersonality, type Personality } from "./personality";
import {
  METER_KEYS,
  type Choice,
  type Effects,
  type GameEvent,
  type MeterKey,
  type RobNote,
} from "./types";

export type Grade = "A" | "B" | "C" | "D" | "F";

export const CLOSING_LINE = "Launch day isn't the finish line. It's the starting gun.";

export const ROBS_RULES: readonly { rule: string; why: string }[] = [
  { rule: "Contract every KOL.", why: "Deliverables, dates and staged payment, in writing." },
  { rule: "Followers aren't customers.", why: "Find the 500 people who'll actually act." },
  { rule: "Product ready, marketing flexes.", why: "Move the date before you move the truth." },
  { rule: "Give the community a job.", why: "Something to do, not just something to try." },
  {
    rule: "Show, don't claim.",
    why: "A result people can check beats a headline you have to defend.",
  },
];

export function gradeFor(value: number): Grade {
  if (value >= 75) return "A";
  if (value >= 60) return "B";
  if (value >= 45) return "C";
  if (value >= 30) return "D";
  return "F";
}

/** What to say when no single choice ranks as the worst, without contradicting the grade. */
export function noBadCallsLine(grade: Grade): string {
  if (grade === "A" || grade === "B") {
    return "No bad calls to report. Either you're very good at this or you've done it before.";
  }
  if (grade === "C") {
    return "No single howler stands out. The final meters say the smaller calls still added up.";
  }
  return "No single howler stands out. The final meters say the problems were more evenly distributed.";
}

/** Budget is graded on how much of your starting pot is left for the month after launch. */
export function budgetGrade(left: number, start: number): Grade {
  const share = start > 0 ? left / start : 0;
  if (share >= 0.55) return "A";
  if (share >= 0.4) return "B";
  if (share >= 0.25) return "C";
  if (share >= 0.1) return "D";
  return "F";
}

const GRADE_POINTS: Record<Grade, number> = { A: 90, B: 72, C: 55, D: 38, F: 15 };
const WEIGHTS: Record<MeterKey, number> = {
  hype: 0.18,
  audience: 0.2,
  trust: 0.26,
  bonus: 0.26,
  budget: 0.1,
};

export interface MeterGrade {
  key: MeterKey;
  label: string;
  value: number;
  grade: Grade;
}

export interface Call {
  event: GameEvent;
  choice: Choice;
  turn: Turn;
}

export interface Report {
  title: string;
  line: string;
  overall: Grade;
  score: number;
  meters: MeterGrade[];
  best?: Call;
  worst?: Call;
  robNotes: { event: GameEvent; note: RobNote }[];
  prepTicked: number;
  personality: Personality;
  wasted: Wasted;
}

export interface Wasted {
  /** Budget points that bought nothing. */
  total: number;
  /** The same, as a percentage of the starting pot. */
  percent: number;
  items: { label: string; amount: number }[];
}

const lost = (effects: Effects | undefined) => Math.max(0, -(effects?.budget ?? 0));

/**
 * Money wasted: budget spent on a choice with no payoff (the call Rob wouldn't make, or one
 * that left the other meters no better off), plus budget lost to skipped prep and late bills.
 */
export function moneyWasted(play: Play, calls: readonly Call[]): Wasted {
  const items: Wasted["items"] = [];
  for (const { event, choice, turn } of calls) {
    const spend = lost(turn.applied);
    const payoff =
      (turn.applied.hype ?? 0) +
      (turn.applied.audience ?? 0) +
      (turn.applied.trust ?? 0) +
      (turn.applied.bonus ?? 0);
    if (spend > 0 && (choice.rank === 3 || payoff <= 0)) {
      items.push({ label: choice.label, amount: spend });
    }
    if (lost(turn.entryHit) > 0) {
      items.push({ label: `No prep for "${event.title}"`, amount: lost(turn.entryHit) });
    }
    if (lost(turn.comeback?.effects) > 0 && turn.comeback) {
      items.push({ label: `Skipped: ${turn.comeback.title}`, amount: lost(turn.comeback.effects) });
    }
    for (const late of turn.delayed ?? []) {
      if (lost(late.effects) > 0) {
        items.push({
          label: `The bill that came later: ${getEvent(late.eventId).title}`,
          amount: lost(late.effects),
        });
      }
    }
  }
  items.sort((a, b) => b.amount - a.amount);
  const total = items.reduce((sum, item) => sum + item.amount, 0);
  return { total, percent: Math.round((total / Math.max(1, play.start.budget)) * 100), items };
}

const METER_LABEL: Record<Exclude<MeterKey, "bonus">, string> = {
  hype: "Hype",
  audience: "Audience",
  trust: "Trust",
  budget: "Budget",
};

export function meterLabel(key: MeterKey, play: Pick<Play, "setup">): string {
  return key === "bonus" ? BONUS_METER[play.setup.type].label : METER_LABEL[key];
}

function worth(effects: Effects): number {
  return (
    (effects.hype ?? 0) +
    (effects.audience ?? 0) +
    (effects.trust ?? 0) +
    (effects.bonus ?? 0) +
    (effects.budget ?? 0) * 0.5
  );
}

function verdict(play: Play, score: number): { title: string; line: string } {
  const m = play.meters;
  const type = play.setup.type;
  if (m.bonus < 32) {
    if (type === "ai")
      return {
        title: "Wrapper exposed",
        line: "The demo promised a lot. The product was asked to comment and returned a 500.",
      };
    if (type === "web3")
      return {
        title: "Rugged by your own Discord",
        line: "You built a crowd, forgot to give it a job, and it found one: leaving.",
      };
    return {
      title: "10,000 sign-ups, 12 logins",
      line: "The top of the funnel is magnificent. Nobody has seen the bottom.",
    };
  }
  if (m.audience < 22 && score < 58)
    return {
      title: "Launched to your mum and two bots",
      line: "She says it's very good. The bots have asked whether you'd like more followers.",
    };
  if (m.trust < 34)
    return {
      title: "Trending for the wrong reasons",
      line: "Plenty of people are talking about the launch. Listen to what they're saying before you celebrate.",
    };
  if (budgetGrade(m.budget, play.start.budget) === "F" && score >= 55)
    return {
      title: "Great launch. Shame about the runway",
      line: "A lovely day out. There's nothing left to pay for day two.",
    };
  if (score >= 78)
    return {
      title: "Annoyingly well launched",
      line: "Real users, real trust and money left over. People will assume it was luck. Let them.",
    };
  if (score >= 66)
    return {
      title: "Solid launch. Nobody got fired",
      line: "A base rather than a spike. That's the unglamorous version of winning.",
    };
  if (score >= 54)
    return {
      title: "Fine. The word is fine",
      line: "It launched, it works, and some people noticed. There's a retro in your calendar.",
    };
  if (score >= 42)
    return {
      title: "A launch occurred",
      line: "Records show that something was announced. Reactions were mixed, and few.",
    };
  return {
    title: "Launched to your mum and two bots",
    line: "She says it's very good. The bots have asked whether you'd like more followers.",
  };
}

export function buildReport(play: Play): Report {
  const meters: MeterGrade[] = METER_KEYS.map((key) => ({
    key,
    label: meterLabel(key, play),
    value: play.meters[key],
    grade:
      key === "budget"
        ? budgetGrade(play.meters.budget, play.start.budget)
        : gradeFor(play.meters[key]),
  }));
  const score = Math.round(
    meters.reduce((sum, meter) => {
      const points = meter.key === "budget" ? GRADE_POINTS[meter.grade] : meter.value;
      return sum + points * WEIGHTS[meter.key];
    }, 0),
  );

  const calls: Call[] = play.history.map((turn) => {
    const event = getEvent(turn.eventId);
    const choice = event.choices.find((c) => c.id === turn.choiceId);
    if (!choice) throw new Error(`Unknown choice in history: ${turn.choiceId}`);
    return { event, choice, turn };
  });
  const byBest = [...calls].sort(
    (a, b) => a.choice.rank - b.choice.rank || worth(b.turn.applied) - worth(a.turn.applied),
  );
  const byWorst = [...calls].sort(
    (a, b) => b.choice.rank - a.choice.rank || worth(a.turn.applied) - worth(b.turn.applied),
  );
  const best = byBest[0];
  const worstCandidate = byWorst[0];
  const worst =
    worstCandidate && worstCandidate.choice.rank > 1 && worstCandidate !== best
      ? worstCandidate
      : undefined;

  const robNotes = calls.flatMap((call) =>
    call.event.rob ? [{ event: call.event, note: call.event.rob }] : [],
  );

  const wasted = moneyWasted(play, calls);

  return {
    ...verdict(play, score),
    personality: pickPersonality(play, score, wasted.total),
    wasted,
    overall: gradeFor(score + 6),
    score,
    meters,
    robNotes,
    prepTicked: play.ticked.length,
    ...(best ? { best } : {}),
    ...(worst ? { worst } : {}),
  };
}

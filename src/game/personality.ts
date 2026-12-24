import type { Play } from "./engine";
import { getEvent } from "./events";
import { tasksFor } from "./tasks";

export type PersonalityId =
  | "scrappy"
  | "hype"
  | "spreadsheet"
  | "community"
  | "burner"
  | "perfectionist"
  | "accidental"
  | "pivotter";

export interface Personality {
  id: PersonalityId;
  name: string;
  /** How they played: funny, but true of the signals that pick this type. */
  line: string;
  /** Genuine advice for the type. */
  advice: string;
}

export const PERSONALITIES: Record<PersonalityId, Personality> = {
  scrappy: {
    id: "scrappy",
    name: "The Scrappy Survivor",
    line: "You ran a launch on favours, free options and stubbornness, and it's still standing.",
    advice:
      "Scrappy works until it has to scale. Pick the one thing worth paying for and pay for it before day 31.",
  },
  hype: {
    id: "hype",
    name: "The Hype Merchant",
    line: "You could sell out a venue for a product that isn't finished. In places, you did.",
    advice:
      "Hype is a loan against trust. Spend the next month showing results people can check for themselves.",
  },
  spreadsheet: {
    id: "spreadsheet",
    name: "The Spreadsheet Warrior",
    line: "You ticked the boxes, read the small print and were only ever surprised by other people.",
    advice:
      "The plan is the easy part to love. Leave slack in it for the week that hasn't read the plan.",
  },
  community: {
    id: "community",
    name: "The Community Whisperer",
    line: "You kept choosing the 500 people who care over the 50,000 who scroll past.",
    advice:
      "Now give them a job. A community that only ever gets thanked finds something else to do.",
  },
  burner: {
    id: "burner",
    name: "The Budget Burner",
    line: "You solved most problems by paying for them, including a few that weren't problems.",
    advice:
      "Stage the spend and keep a third back. The month after launch is when the money is actually needed.",
  },
  perfectionist: {
    id: "perfectionist",
    name: "The Perfectionist",
    line: "You held things back until they were right. They were right. Some people had stopped waiting.",
    advice:
      "Product ready, marketing flexes. But name the date you will ship on, out loud, to someone who'll hold you to it.",
  },
  accidental: {
    id: "accidental",
    name: "The Accidental Genius",
    line: "No checklist, no prep, and it worked anyway. Nobody is more surprised than you.",
    advice:
      "Write down what you did before you forget it. Luck doesn't repeat. A checklist does.",
  },
  pivotter: {
    id: "pivotter",
    name: "The Serial Pivotter",
    line: "You changed the plan every time the plan was questioned. To be fair, it was questioned a lot.",
    advice:
      "Listening to the market is the right instinct. Give each change a full week before you judge it.",
  },
};

/** Choices that change the offer, the date or the plan. Keys are "event:choice". */
export const PIVOT_CHOICES: readonly string[] = [
  "sell-what-sells:pivot",
  "clash:delay",
  "not-ready:move",
  "not-ready:preview",
  "audit-finding:delay",
  "cheap-clicks:fix",
  "step-three:cut",
  "demo-reality:sprint",
  "the-bill:cap",
  "upvote-ring:skip",
  "founder-thread:kill",
  "vanishing-kol:smaller",
  "wen-listing:dex",
  "day-31:v2",
];

/** Choices that hold something back until it is right. */
export const CAREFUL_CHOICES: readonly string[] = [
  "clash:delay",
  "not-ready:move",
  "not-ready:preview",
  "audit-finding:delay",
  "demo-reality:sprint",
  "cheap-clicks:fix",
  "gate-or-open:gate",
  "upvote-ring:skip",
  "big-logo:decline",
  "exclusive:embargo",
  "founder-thread:kill",
  "benchmark:stories",
];

/** Choices that put the people who actually care first. */
export const COMMUNITY_CHOICES: readonly string[] = [
  "quiet-testnet:app",
  "localising:localise",
  "day-31:programme",
  "day-31:scrappy",
  "vanity-trap:clean",
  "quiet-waitlist:handpick",
  "upvote-ring:ask",
  "side-event:closer",
  "clash:targeted",
  "farmers:exclude",
  "vanishing-kol:smaller",
  "docs-stream:write",
];

export interface Signals {
  rounds: number;
  /** Share of the checklist ticked, 0 to 1. */
  prep: number;
  /** Budget the player's own choices spent, as a share of the starting pot. */
  spent: number;
  /** Budget left, as a share of the starting pot. */
  left: number;
  /** Share of rounds settled with a choice that cost nothing. */
  free: number;
  /** Final hype minus final trust. */
  hypeGap: number;
  /** Choices that bought hype at trust's expense. */
  hypePicks: number;
  pivots: number;
  careful: number;
  community: number;
  /** Share of choices that were the call Rob would make. */
  smart: number;
}

export function readSignals(play: Play): Signals {
  const rounds = Math.max(1, play.history.length);
  const start = Math.max(1, play.start.budget);
  const keys = play.history.map((turn) => `${turn.eventId}:${turn.choiceId}`);
  const count = (list: readonly string[]) => keys.filter((key) => list.includes(key)).length;
  let spent = 0;
  let free = 0;
  let hypePicks = 0;
  let smart = 0;
  for (const turn of play.history) {
    const cost = Math.max(0, -(turn.applied.budget ?? 0));
    spent += cost;
    if (cost === 0) free++;
    if ((turn.applied.hype ?? 0) >= 6 && (turn.applied.trust ?? 0) < 0) hypePicks++;
    const choice = getEvent(turn.eventId).choices.find((c) => c.id === turn.choiceId);
    if (choice?.rank === 1) smart++;
  }
  return {
    rounds,
    prep: play.ticked.length / Math.max(1, tasksFor(play.setup.type).length),
    spent: spent / start,
    left: play.meters.budget / start,
    free: free / rounds,
    hypeGap: play.meters.hype - play.meters.trust,
    hypePicks,
    pivots: count(PIVOT_CHOICES),
    careful: count(CAREFUL_CHOICES),
    community: count(COMMUNITY_CHOICES),
    smart: smart / rounds,
  };
}

/** Ties go to the type listed first. */
const ORDER: readonly PersonalityId[] = [
  "accidental",
  "burner",
  "hype",
  "pivotter",
  "perfectionist",
  "community",
  "spreadsheet",
  "scrappy",
];

/**
 * Picks the launch personality from how the play went: spend, hype against trust,
 * checklist completion and the choices made. Nothing here is random.
 */
export function pickPersonality(play: Play, score: number, wasted: number): Personality {
  const s = readSignals(play);
  const wasteShare = wasted / Math.max(1, play.start.budget);
  const points: Record<PersonalityId, number> = {
    // Went in blind and still came out with a B or better.
    accidental: s.prep === 0 && score >= 54 ? 3.4 : 0,
    burner:
      s.spent >= 0.6 || s.left < 0.12
        ? 1.7 + Math.min(1.6, s.spent) + Math.min(1.2, wasteShare * 3)
        : wasteShare >= 0.3
          ? 2.4
          : 0,
    hype:
      s.hypeGap >= 15 || (s.hypePicks >= 3 && s.hypeGap > 0)
        ? 0.6 + Math.max(0, s.hypeGap) / 22 + s.hypePicks * 0.35
        : 0,
    pivotter: s.pivots >= 3 || s.pivots / s.rounds >= 0.5 ? 1.2 + s.pivots * 0.55 : 0,
    perfectionist:
      s.careful >= 2 && s.hypeGap < 0 ? 1.1 + s.careful * 0.6 + Math.min(1, -s.hypeGap / 30) : 0,
    community: s.community >= 3 ? 0.9 + s.community * 0.5 + (play.meters.bonus >= 65 ? 0.5 : 0) : 0,
    spreadsheet: s.prep >= 0.6 ? 1.3 + s.prep * 1.2 + s.smart * 0.8 : 0,
    scrappy:
      (play.setup.budget === "bootstrapped" ? 1.3 : 0) +
      (s.free >= 0.6 ? 1 : 0) +
      (s.spent <= 0.35 ? 0.6 : 0) +
      (score >= 45 ? 0.4 : 0),
  };
  let best: PersonalityId = "scrappy";
  let top = -1;
  for (const id of ORDER) {
    if (points[id] > top) {
      top = points[id];
      best = id;
    }
  }
  if (top > 0) return PERSONALITIES[best];
  // Nothing stood out: fall back on what the final meters say.
  if (s.hypeGap > 0) return PERSONALITIES.hype;
  if (s.left < 0.3) return PERSONALITIES.burner;
  return s.left >= 0.5 ? PERSONALITIES.scrappy : PERSONALITIES.perfectionist;
}

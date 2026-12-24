export type LaunchType = "saas" | "ai" | "web3";
export type Weeks = 4 | 6 | 8;
export type BudgetBand = "bootstrapped" | "modest" | "funded";
export type AudienceBand = "none" | "small" | "established";

export type MeterKey = "hype" | "audience" | "trust" | "budget" | "bonus";
export type Meters = Record<MeterKey, number>;
export type Effects = Partial<Meters>;

export const METER_KEYS: readonly MeterKey[] = ["hype", "audience", "trust", "budget", "bonus"];

export interface Setup {
  type: LaunchType;
  weeks: Weeks;
  budget: BudgetBand;
  audience: AudienceBand;
}

export type Scope = "all" | LaunchType;

export interface Task {
  id: string;
  scope: Scope;
  title: string;
  why: string;
  /** Position in the countdown, 0 = first week, 1 = launch week. */
  at: number;
  /** Small head start for ticking it. */
  bonus: Effects;
  /** Trouble that comes back later when it was skipped. */
  comeback?: { text: string; effects: Effects };
}

export interface Choice {
  id: string;
  label: string;
  /** Budget needed to pick it. Leave out when it is free. */
  cost?: number;
  effects: Effects;
  outcome: string;
  /** 1 = the call Rob would make, 3 = the one he would not. */
  rank: 1 | 2 | 3;
  /** Rob's reasoning, shown in the debrief. */
  take: string;
  /** Replaces effects and outcome when the event's shield task was ticked. */
  shielded?: { effects: Effects; outcome: string };
  /** A consequence that lands a week or two later, with a note saying why. */
  later?: { after: 1 | 2; text: string; effects: Effects };
}

export type Stage = "early" | "mid" | "late" | "any" | "launch" | "after";

export interface RobNote {
  /** Must stay accurate to docs/robspitz.md. */
  did: string;
  href: string;
  source: string;
}

export interface GameEvent {
  id: string;
  scope: Scope;
  stage: Stage;
  title: string;
  scenario: string;
  shield?: {
    task: string;
    ticked: string;
    skipped: string;
    skippedHit?: Effects;
  };
  /** Extra hit when the player arrives with less budget than `below`. */
  broke?: { below: number; text: string; effects: Effects };
  choices: Choice[];
  rob?: RobNote;
}

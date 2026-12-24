import { describe, expect, it } from "vitest";
import {
  buildPlan,
  choiceViews,
  choose,
  createPlay,
  currentEvent,
  isOver,
  startingMeters,
  type Play,
} from "@/game/engine";
import { EVENTS, eventsFor } from "@/game/events";
import { CLOSING_LINE, ROBS_RULES, buildReport } from "@/game/report";
import { tasksFor } from "@/game/tasks";
import type { Setup } from "@/game/types";

const web3: Setup = { type: "web3", weeks: 6, budget: "modest", audience: "small" };

/** Puts a named event at the front of a fresh play. */
function playAt(eventId: string, setup: Setup, ticked: string[], budget?: number): Play {
  const play = createPlay(setup, ticked, 1);
  return {
    ...play,
    deck: [eventId, "day-31"],
    meters: budget === undefined ? play.meters : { ...play.meters, budget },
  };
}

describe("setup", () => {
  it("defaults aside, budget band sets the starting budget", () => {
    const at = (budget: Setup["budget"]) => startingMeters({ ...web3, budget }).budget;
    expect(at("bootstrapped")).toBeLessThan(at("modest"));
    expect(at("modest")).toBeLessThan(at("funded"));
  });

  it("starting audience sets the starting audience and hype", () => {
    const none = startingMeters({ ...web3, audience: "none" });
    const established = startingMeters({ ...web3, audience: "established" });
    expect(none.audience).toBeLessThan(established.audience);
    expect(none.hype).toBeLessThan(established.hype);
  });

  it("budget decides which choices you can afford", () => {
    const poor = playAt("small-team", { ...web3, budget: "bootstrapped" }, [], 10);
    const rich = playAt("small-team", { ...web3, budget: "funded" }, []);
    const agency = (play: Play) =>
      choiceViews(play, currentEvent(play)!).find((v) => v.choice.id === "agency")!;
    expect(agency(poor).affordable).toBe(false);
    expect(agency(rich).affordable).toBe(true);
    expect(() => choose(poor, "agency")).toThrow();
  });
});

describe("countdown plan", () => {
  it.each([4, 6, 8] as const)("has one week per week of a %i-week countdown", (weeks) => {
    expect(buildPlan({ ...web3, weeks })).toHaveLength(weeks);
  });

  it("gives every type the shared tasks plus its own", () => {
    const titles = (type: Setup["type"]) => tasksFor(type).map((t) => t.title);
    for (const type of ["saas", "ai", "web3"] as const) {
      expect(titles(type)).toContain("Product and engineering sign-off");
    }
    expect(titles("web3")).toContain("KOL contracts with deliverables");
    expect(titles("saas")).not.toContain("KOL contracts with deliverables");
  });
});

describe("launch sim", () => {
  it.each([4, 6, 8] as const)("plays %i rounds, then one event after launch day", (weeks) => {
    const play = createPlay({ ...web3, weeks }, [], 42);
    expect(play.deck).toHaveLength(weeks + 1);
    expect(new Set(play.deck).size).toBe(weeks + 1);
    expect(play.deck.at(-1)).toBe("day-31");
  });

  it("has 8 shared events and 6 per type, 26 in total, plus the after-launch one", () => {
    const pool = EVENTS.filter((e) => e.stage !== "after");
    expect(pool.filter((e) => e.scope === "all")).toHaveLength(8);
    for (const type of ["saas", "ai", "web3"] as const) {
      expect(pool.filter((e) => e.scope === type)).toHaveLength(6);
    }
    expect(pool).toHaveLength(26);
  });

  it("always leaves a choice you can afford with no budget, and offers 2 or 3 choices", () => {
    for (const event of EVENTS) {
      expect(event.choices.length).toBeGreaterThanOrEqual(2);
      expect(event.choices.length).toBeLessThanOrEqual(3);
      expect(event.choices.some((c) => !c.cost)).toBe(true);
    }
  });

  it("can be played to the end going in blind on the smallest budget", () => {
    for (const type of ["saas", "ai", "web3"] as const) {
      for (let seed = 1; seed <= 40; seed++) {
        let play = createPlay({ type, weeks: 8, budget: "bootstrapped", audience: "none" }, [], seed);
        while (!isOver(play)) {
          const pick = choiceViews(play, currentEvent(play)!).find((v) => v.affordable)!;
          play = choose(play, pick.choice.id);
        }
        expect(play.history).toHaveLength(9);
        expect(eventsFor(type).length).toBeGreaterThan(0);
      }
    }
  });

  it("vanishing KOL: no contract costs you budget and trust", () => {
    const before = playAt("vanishing-kol", web3, []);
    const after = choose(before, "chase");
    expect(after.meters.budget).toBeLessThan(before.meters.budget);
    expect(after.meters.trust).toBeLessThan(before.meters.trust);
  });

  it("vanishing KOL: 'KOL contracts with deliverables' protects you", () => {
    const before = playAt("vanishing-kol", web3, ["contracts"]);
    const after = choose(before, "chase");
    expect(after.meters.budget).toBeGreaterThanOrEqual(before.meters.budget);
    expect(after.meters.trust).toBeGreaterThanOrEqual(before.meters.trust);
  });

  it("launch-day clash: targeted outreach beats delaying and beats hoping", () => {
    const start = playAt("clash", web3, []);
    const total = (id: string) => {
      const m = choose(start, id).meters;
      return m.hype + m.audience + m.trust + m.bonus;
    };
    expect(total("targeted")).toBeGreaterThan(total("delay"));
    expect(total("targeted")).toBeGreaterThan(total("hope"));
  });

  it("the after-launch event punishes players who spent everything on the day", () => {
    const spent = choose(playAt("day-31", web3, ["day31"], 2), "scrappy");
    const saved = choose(playAt("day-31", web3, ["day31"], 40), "scrappy");
    expect(spent.history[0]?.brokeHit).toBeDefined();
    expect(saved.history[0]?.brokeHit).toBeUndefined();
    expect(spent.meters.audience).toBeLessThan(saved.meters.audience);
    expect(spent.meters.hype).toBeLessThan(saved.meters.hype);
  });

  it("ticked checklist items give a head start", () => {
    const blind = createPlay(web3, [], 3);
    const prepared = createPlay(
      web3,
      tasksFor("web3").map((t) => t.id),
      3,
    );
    expect(prepared.meters.trust).toBeGreaterThan(blind.meters.trust);
  });

  it("skipped checklist items come back as trouble later", () => {
    let troubled = 0;
    for (let seed = 1; seed <= 20; seed++) {
      let play = createPlay(web3, [], seed);
      while (!isOver(play)) {
        const pick = choiceViews(play, currentEvent(play)!).find((v) => v.affordable)!;
        play = choose(play, pick.choice.id);
      }
      if (play.history.some((turn) => turn.comeback || turn.entryHit)) troubled++;
    }
    expect(troubled).toBe(20);
  });
});

describe("report card", () => {
  it("grades all five meters and carries Rob's rules and the closing line", () => {
    let play = createPlay(web3, [], 7);
    while (!isOver(play)) {
      const pick = choiceViews(play, currentEvent(play)!).find((v) => v.affordable)!;
      play = choose(play, pick.choice.id);
    }
    const report = buildReport(play);
    expect(report.meters).toHaveLength(5);
    expect(report.title.length).toBeGreaterThan(0);
    expect(ROBS_RULES.map((r) => r.rule)).toEqual([
      "Contract every KOL.",
      "Followers aren't customers.",
      "Product ready, marketing flexes.",
      "Give the community a job.",
      "Show, don't claim.",
    ]);
    expect(CLOSING_LINE).toBe("Launch day isn't the finish line. It's the starting gun.");
  });
});

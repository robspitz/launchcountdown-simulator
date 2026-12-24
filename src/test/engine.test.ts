import { describe, expect, it } from "vitest";
import {
  buildPlan,
  choiceViews,
  choose,
  createPlay,
  currentEvent,
  isOver,
  randomSetup,
  startingMeters,
  type Play,
} from "@/game/engine";
import { EVENTS, eventsFor } from "@/game/events";
import { TASK_DETAILS, buildPlaybook, defaultLaunchDate } from "@/game/playbook";
import {
  CAREFUL_CHOICES,
  COMMUNITY_CHOICES,
  PERSONALITIES,
  PIVOT_CHOICES,
  type PersonalityId,
} from "@/game/personality";
import { CLOSING_LINE, ROBS_RULES, buildReport, noBadCallsLine } from "@/game/report";
import { challengeText, gameLink, resultsText } from "@/game/share";
import { TASKS, tasksFor } from "@/game/tasks";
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

  it("never hides a budget cost inside a choice labelled as free", () => {
    for (const event of EVENTS) {
      for (const choice of event.choices) {
        expect(choice.effects.budget ?? 0, `${event.id}:${choice.id}`).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it("moving the date costs no budget", () => {
    const start = playAt("not-ready", web3, ["signoff"]);
    const view = choiceViews(start, currentEvent(start)!).find((v) => v.choice.id === "move")!;
    expect(view.cost).toBe(0);
    expect(choose(start, "move").history[0]?.applied.budget ?? 0).toBe(0);
  });

  it("can be played to the end going in blind on the smallest budget", () => {
    for (const type of ["saas", "ai", "web3"] as const) {
      for (let seed = 1; seed <= 40; seed++) {
        let play = createPlay(
          { type, weeks: 8, budget: "bootstrapped", audience: "none" },
          [],
          seed,
        );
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
  it("does not praise a C-grade launch as very good when no single bad call stands out", () => {
    expect(noBadCallsLine("C")).not.toMatch(/very good/);
    expect(noBadCallsLine("C")).toMatch(/final meters/);
    expect(noBadCallsLine("F")).not.toMatch(/very good/);
    expect(noBadCallsLine("A")).toMatch(/very good/);
  });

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

describe("GTM launch playbook", () => {
  const book = buildPlaybook(web3, ["contracts", "signoff"], "2027-03-01");

  it("puts launch type, countdown length, launch date and budget band on the cover", () => {
    expect(book.cover).toEqual({
      launchType: "Web3 protocol / token",
      countdown: "6 weeks",
      launchDate: "1 Mar 2027",
      budget: "Modest",
    });
  });

  it("defaults the launch date to the full countdown from today", () => {
    expect(defaultLaunchDate("2026-12-24", 6)).toBe("2027-02-04");
  });

  it("gives every task an owner, a done-when line and a priority", () => {
    for (const task of TASKS) {
      const details = TASK_DETAILS[task.id];
      expect(details, task.id).toBeDefined();
      expect(["Marketing", "Product", "Founder"]).toContain(details?.owner);
      expect(details?.doneWhen.length).toBeGreaterThan(10);
      expect(["Must", "Should"]).toContain(details?.priority);
    }
  });

  it("carries the player's ticks, so it doubles as a progress tracker", () => {
    const tasks = book.weeks.flatMap((week) => week.tasks);
    expect(
      tasks
        .filter((t) => t.done)
        .map((t) => t.id)
        .sort(),
    ).toEqual(["contracts", "signoff"]);
    expect(book.progress).toEqual({ done: 2, total: 13 });
  });

  it("dates each week back from the launch date, ending on launch day", () => {
    expect(book.weeks).toHaveLength(6);
    expect(book.weeks.at(-1)?.dueBy).toBe("1 Mar 2027");
    expect(book.weeks[0]?.dueBy).toBe("25 Jan 2027");
  });

  it("tracks three numbers for the launch type", () => {
    expect(buildPlaybook({ ...web3, type: "saas" }, [], "2027-03-01").numbers.heading).toBe(
      "Activation",
    );
    expect(buildPlaybook({ ...web3, type: "ai" }, [], "2027-03-01").numbers.heading).toBe(
      "Credibility signals",
    );
    expect(book.numbers.heading).toBe("Community health");
    expect(book.numbers.numbers).toHaveLength(3);
  });

  it("gives each of Rob's rules a line on how to apply it", () => {
    expect(book.rules.map((r) => r.rule)).toEqual(ROBS_RULES.map((r) => r.rule));
    const kol = book.rules.find((r) => r.rule === "Contract every KOL.");
    expect(kol?.apply).toMatch(/deliverables/);
    expect(kol?.apply).toMatch(/dates/);
    expect(kol?.apply).toMatch(/payment on proof/);
  });

  it("draws its red flags from the game's events for that launch type", () => {
    const ids = book.redFlags.map((f) => f.eventId);
    expect(ids).toEqual(expect.arrayContaining(["vanishing-kol", "vanity-trap", "not-ready"]));
    const playable = new Set(eventsFor("web3").map((e) => e.id));
    for (const id of ids) expect(playable.has(id), id).toBe(true);
    const saas = buildPlaybook({ ...web3, type: "saas" }, [], "2027-03-01");
    expect(saas.redFlags.map((f) => f.eventId)).not.toContain("vanishing-kol");
  });

  it("ends with the closing line and a tagged link to robspitz.com", () => {
    expect(book.closingLine).toBe("Launch day isn't the finish line. It's the starting gun.");
    expect(book.cta.heading).toBe("Planning a real launch? Talk to Rob");
    expect(book.cta.href).toContain("https://robspitz.com/?utm_source=launch-countdown");
    expect(book.cta.href).toContain("utm_campaign=playbook-pdf");
  });
});

/** Plays to the end, picking with `pick` from the choices the player can afford. */
function playOut(
  setup: Setup,
  ticked: string[],
  seed: number,
  pick: (views: ReturnType<typeof choiceViews>) => string,
): Play {
  let play = createPlay(setup, ticked, seed);
  while (!isOver(play)) {
    play = choose(play, pick(choiceViews(play, currentEvent(play)!).filter((v) => v.affordable)));
  }
  return play;
}
const smartest = (views: ReturnType<typeof choiceViews>) =>
  [...views].sort((a, b) => a.choice.rank - b.choice.rank)[0]!.choice.id;
const priciest = (views: ReturnType<typeof choiceViews>) =>
  [...views].sort((a, b) => b.cost - a.cost)[0]!.choice.id;
const loudest = (views: ReturnType<typeof choiceViews>) =>
  [...views].sort((a, b) => (b.effects.hype ?? 0) - (a.effects.hype ?? 0))[0]!.choice.id;

describe("surprise me", () => {
  it("randomises launch type, countdown, budget and starting audience from the seed", () => {
    expect(randomSetup(123)).toEqual(randomSetup(123));
    const seen = { type: new Set(), weeks: new Set(), budget: new Set(), audience: new Set() };
    for (let seed = 1; seed <= 200; seed++) {
      const setup = randomSetup(seed);
      seen.type.add(setup.type);
      seen.weeks.add(setup.weeks);
      seen.budget.add(setup.budget);
      seen.audience.add(setup.audience);
    }
    expect([...seen.weeks].sort()).toEqual([4, 6, 8]);
    expect(seen.type.size).toBe(3);
    expect(seen.budget.size).toBe(3);
    expect(seen.audience.size).toBe(3);
  });
});

describe("delayed consequences", () => {
  it("hiring the agency early leaves less budget two weeks later, with a note saying why", () => {
    const start = {
      ...createPlay(web3, [], 1),
      deck: ["small-team", "founder-thread", "localising", "day-31"],
    };
    const hired = choose(choose(start, "agency"), "edit");
    const doers = choose(choose(start, "doers"), "edit");
    expect(hired.history[1]?.delayed).toBeUndefined();
    const hiredBefore = hired.meters.budget;
    const doersBefore = doers.meters.budget;
    const hiredAfter = choose(hired, "english");
    const doersAfter = choose(doers, "english");
    expect(hiredAfter.history[2]?.delayed?.[0]?.text).toMatch(/second invoice/);
    expect(hiredBefore - hiredAfter.meters.budget).toBe(6);
    expect(doersAfter.history[2]?.delayed).toBeUndefined();
    expect(doersBefore - doersAfter.meters.budget).toBe(0);
    expect(hiredAfter.pending).toEqual([]);
  });

  it("leaving the testnet quiet costs trust later", () => {
    const start = {
      ...createPlay(web3, ["community"], 1),
      deck: ["quiet-testnet", "founder-thread", "localising", "day-31"],
    };
    const waited = choose(choose(choose(start, "wait"), "edit"), "english");
    const built = choose(choose(choose(start, "app"), "edit"), "english");
    expect(waited.history[2]?.delayed?.[0]?.effects).toEqual({ trust: -5 });
    expect(built.history[2]?.delayed).toBeUndefined();
  });

  it("still lands when the game ends sooner than the delay", () => {
    const done = choose(choose(playAt("small-team", web3, []), "agency"), "scrappy");
    expect(done.history[1]?.delayed).toHaveLength(1);
  });
});

describe("report card detail", () => {
  it("scores the launch out of 100 and each meter out of 100", () => {
    const report = buildReport(playOut(web3, [], 7, smartest));
    expect(report.score).toBeGreaterThanOrEqual(0);
    expect(report.score).toBeLessThanOrEqual(100);
    for (const meter of report.meters) {
      expect(meter.value).toBeGreaterThanOrEqual(0);
      expect(meter.value).toBeLessThanOrEqual(100);
    }
  });

  it("counts budget spent without payoff as money wasted", () => {
    // The agency costs 25 and is the call Rob wouldn't make; its late invoice wastes 6 more.
    const agency = buildReport(choose(choose(playAt("small-team", web3, []), "agency"), "scrappy"));
    expect(agency.wasted.total).toBe(31);
    expect(agency.wasted.percent).toBe(Math.round((31 / 55) * 100));
    // The small team costs 6 and pays off.
    const doers = buildReport(choose(choose(playAt("small-team", web3, []), "doers"), "scrappy"));
    expect(doers.wasted.total).toBe(0);
  });

  it("counts budget lost to skipped prep as money wasted", () => {
    const before = playAt("vanishing-kol", web3, []);
    const after = choose(before, "chase");
    const lost = before.meters.budget - after.meters.budget;
    expect(lost).toBeGreaterThan(0);
    expect(buildReport(choose(after, "scrappy")).wasted.total).toBe(lost);
  });
});

describe("launch personality", () => {
  it("is the same every time for the same play", () => {
    const a = buildReport(playOut(web3, [], 11, loudest)).personality;
    const b = buildReport(playOut(web3, [], 11, loudest)).personality;
    expect(a).toEqual(b);
  });

  it("only reads choices that exist in the game", () => {
    const real = new Set(EVENTS.flatMap((e) => e.choices.map((c) => `${e.id}:${c.id}`)));
    for (const key of [...PIVOT_CHOICES, ...CAREFUL_CHOICES, ...COMMUNITY_CHOICES]) {
      expect(real.has(key), key).toBe(true);
    }
  });

  it("gives every type a name, a line on how they played and a line of advice", () => {
    expect(
      Object.values(PERSONALITIES)
        .map((p) => p.name)
        .sort(),
    ).toEqual(
      [
        "The Scrappy Survivor",
        "The Hype Merchant",
        "The Spreadsheet Warrior",
        "The Community Whisperer",
        "The Budget Burner",
        "The Perfectionist",
        "The Accidental Genius",
        "The Serial Pivoter",
      ].sort(),
    );
    for (const p of Object.values(PERSONALITIES)) {
      expect(p.line.length).toBeGreaterThan(20);
      expect(p.advice.length).toBeGreaterThan(20);
    }
  });

  it("chasing hype over trust makes you The Hype Merchant", () => {
    const play = playOut({ ...web3, budget: "bootstrapped" }, [], 5, loudest);
    expect(play.meters.hype).toBeGreaterThan(play.meters.trust);
    expect(buildReport(play).personality.id).toBe("hype");
  });

  it("a full checklist and smart calls make you The Spreadsheet Warrior", () => {
    const all = tasksFor("saas").map((t) => t.id);
    const ids = [1, 2, 3, 4, 5, 6].map(
      (seed) => buildReport(playOut({ ...web3, type: "saas" }, all, seed, smartest)).personality.id,
    );
    expect(ids).toContain("spreadsheet");
    expect(ids).not.toContain("accidental");
  });

  it("going in blind and still earning a B or better makes you The Accidental Genius", () => {
    let found = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const report = buildReport(playOut({ ...web3, audience: "established" }, [], seed, smartest));
      if (report.personality.id === "accidental") {
        found++;
        expect(report.prepTicked).toBe(0);
        expect(["A", "B"]).toContain(report.overall);
      }
    }
    expect(found).toBeGreaterThan(0);
  });

  it("paying for everything makes you The Budget Burner", () => {
    const ids = [1, 2, 3, 4, 5, 6, 7, 8].map(
      (seed) =>
        buildReport(playOut({ ...web3, weeks: 8, budget: "funded" }, [], seed, priciest))
          .personality.id,
    );
    expect(ids).toContain("burner");
  });

  it("every personality can be reached by playing", () => {
    const seen = new Set<PersonalityId>();
    const cheapest = (views: ReturnType<typeof choiceViews>) =>
      [...views].sort((a, b) => a.cost - b.cost)[0]!.choice.id;
    for (const type of ["saas", "ai", "web3"] as const) {
      for (const budget of ["bootstrapped", "funded"] as const) {
        for (const ticked of [[], tasksFor(type).map((t) => t.id)]) {
          for (let seed = 1; seed <= 12; seed++) {
            for (const pick of [smartest, priciest, loudest, cheapest]) {
              const setup: Setup = { type, weeks: 8, budget, audience: "small" };
              seen.add(buildReport(playOut(setup, ticked, seed, pick)).personality.id);
            }
          }
        }
      }
    }
    expect([...seen].sort()).toEqual(Object.keys(PERSONALITIES).sort());
  });
});

describe("sharing", () => {
  const play = playOut(web3, [], 7, smartest);
  const report = buildReport(play);

  it("copies a short summary with the personality, the score and a challenge line", () => {
    const text = resultsText(report, play, gameLink("https://example.com/", "results"));
    expect(text).toContain(report.personality.name);
    expect(text).toContain(`${report.score}/100`);
    expect(text).toContain(
      `Beat ${report.score}: https://example.com/?utm_source=results&utm_medium=share`,
    );
    expect(text.split("\n").length).toBeLessThanOrEqual(5);
  });

  it("invites a colleague to beat the score, with a link back to the game", () => {
    expect(challengeText(report)).toContain(`${report.score}/100`);
    expect(challengeText(report)).toMatch(/beat my score/);
    expect(gameLink("https://example.com", "challenge")).toBe(
      "https://example.com/?utm_source=challenge&utm_medium=share",
    );
  });
});

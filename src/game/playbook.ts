import { TYPE_LABEL, buildPlan, weekLabel } from "./engine";
import { getEvent } from "./events";
import { robLink } from "./links";
import { CLOSING_LINE, ROBS_RULES } from "./report";
import type { BudgetBand, LaunchType, Scope, Setup } from "./types";

export type Owner = "Marketing" | "Product" | "Founder";
export type Priority = "Must" | "Should";

/** What turns each checklist task into something a team can be held to. Keyed by task id. */
export const TASK_DETAILS: Record<string, { owner: Owner; doneWhen: string; priority: Priority }> = {
  positioning: {
    owner: "Founder",
    doneWhen: "Three people outside the team can repeat the sentence back after hearing it once.",
    priority: "Must",
  },
  metrics: {
    owner: "Marketing",
    doneWhen: "Three numbers are written down with a baseline, a target and one person who reports them weekly.",
    priority: "Must",
  },
  assets: {
    owner: "Marketing",
    doneWhen: "Launch page, visuals and announcement copy are approved and scheduled, with every link tested.",
    priority: "Must",
  },
  outreach: {
    owner: "Marketing",
    doneWhen: "20 named people have had a personal note, and you know who has said yes, with dates.",
    priority: "Should",
  },
  signoff: {
    owner: "Product",
    doneWhen: "Product and engineering have agreed the date in writing, with a go/no-go check 24 hours before.",
    priority: "Must",
  },
  runsheet: {
    owner: "Marketing",
    doneWhen: "Every hour of launch day has an action and a named owner, and everyone has read it.",
    priority: "Must",
  },
  day31: {
    owner: "Founder",
    doneWhen: "The first four weeks after launch each have an owner, a budget line and something that still runs.",
    priority: "Must",
  },
  waitlist: {
    owner: "Marketing",
    doneWhen: "The sign-up form asks one qualifying question and you can list your 200 best-fit people.",
    priority: "Should",
  },
  onboarding: {
    owner: "Product",
    doneWhen: "Five new users have reached their first win in under five minutes while you watched.",
    priority: "Must",
  },
  pricing: {
    owner: "Founder",
    doneWhen: "Real prices are live on the page and a stranger can tell which plan is for them.",
    priority: "Must",
  },
  producthunt: {
    owner: "Marketing",
    doneWhen: "The listing is drafted, a hunter is confirmed and 50 real supporters know the day and time.",
    priority: "Should",
  },
  story: {
    owner: "Founder",
    doneWhen: "One public page says what it does today, what it doesn't yet and what's coming, and engineering agrees with it.",
    priority: "Must",
  },
  gating: {
    owner: "Product",
    doneWhen: "Cohort sizes, invite codes and a queue page exist, and you've decided who gets in first and why.",
    priority: "Should",
  },
  demo: {
    owner: "Marketing",
    doneWhen: "The video is one unedited run on the real product, and someone outside the team has reproduced it.",
    priority: "Must",
  },
  docs: {
    owner: "Product",
    doneWhen: "A new developer makes a first successful call from the quickstart alone, in under ten minutes.",
    priority: "Must",
  },
  community: {
    owner: "Marketing",
    doneWhen: "Channels, rules and named moderators are in place, with someone covering each time zone.",
    priority: "Must",
  },
  tokenomics: {
    owner: "Founder",
    doneWhen: "Supply, unlocks and utility fit on one page that a non-crypto friend can explain back to you.",
    priority: "Must",
  },
  kols: {
    owner: "Marketing",
    doneWhen: "Ten creators are shortlisted with a written reason why each one's audience fits.",
    priority: "Should",
  },
  contracts: {
    owner: "Marketing",
    doneWhen: "Every KOL has signed for named deliverables and dates, with payment in stages, on proof.",
    priority: "Must",
  },
  audits: {
    owner: "Product",
    doneWhen: "The audit report is published, findings are fixed or disclosed, and a re-audit slot is booked.",
    priority: "Must",
  },
  listings: {
    owner: "Founder",
    doneWhen: "At least two listing or liquidity options are on paper with terms you can compare.",
    priority: "Should",
  },
};

const BUDGET_LABEL: Record<BudgetBand, string> = {
  bootstrapped: "Bootstrapped",
  modest: "Modest",
  funded: "Well-funded",
};

interface Scoped<T> {
  scope: Scope;
  item: T;
}
const forType = <T>(list: Scoped<T>[], type: LaunchType): T[] =>
  list.filter((entry) => entry.scope === "all" || entry.scope === type).map((entry) => entry.item);

export interface RunSheetRow {
  when: string;
  what: string;
  owner: string;
}

const RUN_SHEET: Scoped<RunSheetRow>[] = [
  { scope: "all", item: { when: "T-24h", what: "Final go/no-go with product and engineering. Freeze changes.", owner: "Founder, Product" } },
  { scope: "all", item: { when: "T-12h", what: "Schedule posts, test every link, confirm timings with partners and press.", owner: "Marketing" } },
  { scope: "all", item: { when: "T-1h", what: "Team online, roles confirmed, support inbox and status page staffed.", owner: "Everyone" } },
  { scope: "all", item: { when: "Launch", what: "Product live. Announcement post out. Email to the waitlist or community.", owner: "Marketing" } },
  { scope: "all", item: { when: "T+15m", what: "Personal messages to the people most likely to act. One by one, no mail merge.", owner: "Marketing, Founder" } },
  { scope: "saas", item: { when: "T+1h", what: "Reply to every comment and review. Watch how many sign-ups reach their first win.", owner: "Founder, Product" } },
  { scope: "ai", item: { when: "T+1h", what: "Check error rate and queue length. Let the next cohort in only if both hold.", owner: "Product" } },
  { scope: "web3", item: { when: "T+1h", what: "Pin contract addresses and official links everywhere. Moderators on scam watch.", owner: "Marketing" } },
  { scope: "all", item: { when: "T+2h", what: "Partner and creator posts go out. Check each one against what was agreed.", owner: "Marketing" } },
  { scope: "all", item: { when: "T+4h", what: "First check of your three numbers, not impressions. Fix the biggest drop-off.", owner: "Marketing, Product" } },
  { scope: "all", item: { when: "T+8h", what: "Recap post with real numbers. Thank people by name.", owner: "Marketing" } },
  { scope: "all", item: { when: "T+12h", what: "Hand over to the next time zone, or sign off. Log every issue for tomorrow.", owner: "Everyone" } },
  { scope: "all", item: { when: "T+24h", what: "Day-two post, then a short retro: what worked, what broke, what changes.", owner: "Founder" } },
];

export interface AfterWeek {
  label: string;
  focus: string;
  actions: string[];
}

const DAY_31: Record<LaunchType, string> = {
  saas: "Email everyone who signed up but never reached a first win, and ask what stopped them.",
  ai: "Publish what improved since launch, with unedited runs, and open the next cohort.",
  web3: "Give holders a weekly job: test, report, refer. Reward the work, not the wallet count.",
};

function afterLaunch(type: LaunchType): AfterWeek[] {
  return [
    {
      label: "Days 1-7",
      focus: "Look after the people who turned up",
      actions: [
        "Reply to everyone who commented, reviewed or asked a question.",
        "Publish a launch recap with real numbers.",
        "Fix the three issues reported most often.",
      ],
    },
    {
      label: "Days 8-14",
      focus: "Start a rhythm you can keep",
      actions: [
        "One useful post a week, on the same day each week.",
        "One live community programme with something for people to do.",
        DAY_31[type],
      ],
    },
    {
      label: "Days 15-21",
      focus: "Find out why people stayed or left",
      actions: [
        "Talk to ten people who stayed and five who left.",
        "Change the offer, the page or the first-run experience based on what they say.",
      ],
    },
    {
      label: "Days 22-31",
      focus: "Decide what keeps running",
      actions: [
        "Report your three numbers against launch week.",
        "Keep what moved them, stop what didn't, and budget next month.",
        "Ask on day 31: what is still running, and who owns it?",
      ],
    },
  ];
}

export interface TrackedNumber {
  name: string;
  measure: string;
}

const NUMBERS: Record<LaunchType, { heading: string; numbers: TrackedNumber[] }> = {
  saas: {
    heading: "Activation",
    numbers: [
      { name: "Activation rate", measure: "Share of new sign-ups who reach their first win within seven days." },
      { name: "Week-four retention", measure: "Share of activated users still using the product four weeks later." },
      { name: "Trial-to-paid conversion", measure: "Share of trials that become paying customers, and what each one cost you." },
    ],
  },
  ai: {
    heading: "Credibility signals",
    numbers: [
      { name: "Demo-to-reality rate", measure: "Share of real user runs that complete the task your demo shows." },
      { name: "Repeat use", measure: "Share of each invited cohort that comes back in week two and week four." },
      { name: "Time to first success", measure: "Minutes from sign-up, or first API key, to a first result that works." },
    ],
  },
  web3: {
    heading: "Community health",
    numbers: [
      { name: "Active wallets, farmers excluded", measure: "Wallets doing something real each week, with farming wallets left out of the count." },
      { name: "Testnet-to-mainnet conversion", measure: "Share of testnet participants who are still active on mainnet." },
      { name: "Day-30 retention", measure: "Share of launch-week wallets, and of deposits, still there a month later." },
    ],
  },
};

export interface RedFlag {
  flag: string;
  sign: string;
  move: string;
  /** The game event it is drawn from. */
  eventId: string;
}

const RED_FLAGS: Scoped<RedFlag>[] = [
  {
    scope: "all",
    item: {
      flag: "The product isn't ready",
      sign: "Someone says 'known issues' in launch week, or the date was never signed off by engineering.",
      move: "Move the date or launch as an invite-only preview. Tell partners why.",
      eventId: "not-ready",
    },
  },
  {
    scope: "all",
    item: {
      flag: "Sign-ups that won't show up",
      sign: "A big list that cost people nothing to join: event RSVPs, waitlists, giveaways.",
      move: "Confirm people one by one, and plan for the number who reply.",
      eventId: "side-event",
    },
  },
  {
    scope: "all",
    item: {
      flag: "A spike with no base",
      sign: "Nothing is scheduled, owned or budgeted for the month after launch day.",
      move: "Write the day 31 plan first, then work backwards to launch day.",
      eventId: "day-31",
    },
  },
  {
    scope: "all",
    item: {
      flag: "Interest, but no sales",
      sign: "The person closest to customers says people like it and still don't buy.",
      move: "Fix the offer before you pay for more traffic.",
      eventId: "sell-what-sells",
    },
  },
  {
    scope: "saas",
    item: {
      flag: "Vanity metrics: cheap clicks",
      sign: "Cost per click is falling while trial sign-ups stay flat.",
      move: "Pause spend and fix what people land on.",
      eventId: "cheap-clicks",
    },
  },
  {
    scope: "saas",
    item: {
      flag: "A waitlist that won't activate",
      sign: "Thousands of emails, a few dozen logins.",
      move: "Find the 200 who fit your ideal customer and onboard them by hand.",
      eventId: "quiet-waitlist",
    },
  },
  {
    scope: "saas",
    item: {
      flag: "Bought upvotes",
      sign: "Anyone offering a guaranteed ranking for a fee.",
      move: "Ask real users for honest reviews instead. Slower, and it sticks.",
      eventId: "upvote-ring",
    },
  },
  {
    scope: "ai",
    item: {
      flag: "The demo is ahead of the product",
      sign: "The task in the video fails for most real users.",
      move: "Publish unedited runs and say plainly what works today.",
      eventId: "demo-reality",
    },
  },
  {
    scope: "ai",
    item: {
      flag: "A claim you can't back",
      sign: "A headline that rests on one benchmark, on one task, that you chose.",
      move: "Publish the evals in full, weak spots included.",
      eventId: "benchmark",
    },
  },
  {
    scope: "ai",
    item: {
      flag: "Developers guessing",
      sign: "People are working out your API in public threads.",
      move: "Ship a quickstart, working examples and an honest limits page before anything else.",
      eventId: "docs-stream",
    },
  },
  {
    scope: "web3",
    item: {
      flag: "The vanishing KOL",
      sign: "Paid in full up front, with nothing in writing.",
      move: "Contract every KOL: deliverables, dates, payment on proof.",
      eventId: "vanishing-kol",
    },
  },
  {
    scope: "web3",
    item: {
      flag: "Vanity metrics: followers who don't act",
      sign: "A large following and a handful of wallets taking part.",
      move: "Clean the list and go after the holders who actually use things like this.",
      eventId: "vanity-trap",
    },
  },
  {
    scope: "web3",
    item: {
      flag: "Farmers in your numbers",
      sign: "Thousands of wallets behaving identically.",
      move: "Exclude them and report the real number.",
      eventId: "farmers",
    },
  },
  {
    scope: "web3",
    item: {
      flag: "An audit finding you'd rather not mention",
      sign: "The team says 'basically fine'. The auditors haven't.",
      move: "Fix it and re-audit, or disclose it. Never launch silent.",
      eventId: "audit-finding",
    },
  },
];

/** How to apply each of Rob's rules. Keyed by the rule text in ROBS_RULES. */
const RULE_APPLY: Record<string, string> = {
  "Contract every KOL.":
    "Clauses to include: the deliverables, the dates, and payment on proof, in stages. Never all up front.",
  "Followers aren't customers.":
    "Write a list of the 500 people most likely to act, and reach them one by one before you buy reach.",
  "Product ready, marketing flexes.":
    "Get sign-off before the date goes public. If the product slips, move the date and tell partners why.",
  "Give the community a job.":
    "Before launch, set one thing members can do each week: test, report or refer. Reward the work.",
  "Show, don't claim.":
    "Publish something people can check for themselves: an unedited demo, the full evals, the real numbers.",
};

const DAY_MS = 86_400_000;

function parseDate(iso: string): Date {
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) throw new Error(`Not a date: ${iso}`);
  return date;
}

export function formatDate(iso: string): string {
  return parseDate(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function addDays(iso: string, days: number): string {
  return new Date(parseDate(iso).getTime() + days * DAY_MS).toISOString().slice(0, 10);
}

/** A launch date the full countdown away from today. */
export function defaultLaunchDate(todayIso: string, weeks: number): string {
  return addDays(todayIso, weeks * 7);
}

export interface PlaybookTask {
  id: string;
  title: string;
  why: string;
  owner: Owner;
  doneWhen: string;
  priority: Priority;
  done: boolean;
}

export interface PlaybookWeek {
  week: number;
  label: string;
  /** Tasks for this week are due by this date. */
  dueBy: string;
  tasks: PlaybookTask[];
}

export interface Playbook {
  cover: { launchType: string; countdown: string; launchDate: string; budget: string };
  progress: { done: number; total: number };
  weeks: PlaybookWeek[];
  runSheet: RunSheetRow[];
  afterLaunch: AfterWeek[];
  numbers: { heading: string; numbers: TrackedNumber[] };
  rules: { rule: string; apply: string }[];
  redFlags: (RedFlag & { event: string })[];
  closingLine: string;
  cta: { heading: string; about: string; label: string; href: string };
  footerHref: string;
}

/** Everything the PDF playbook says, built from the setup, the player's ticks and a launch date. */
export function buildPlaybook(setup: Setup, ticked: readonly string[], launchDate: string): Playbook {
  const done = new Set(ticked);
  const weeks: PlaybookWeek[] = buildPlan(setup).map((week) => ({
    week: week.week,
    label: weekLabel(week.week, setup.weeks),
    dueBy: formatDate(addDays(launchDate, -(setup.weeks - week.week) * 7)),
    tasks: week.tasks.map((task) => {
      const details = TASK_DETAILS[task.id];
      if (!details) throw new Error(`No playbook details for task: ${task.id}`);
      return { id: task.id, title: task.title, why: task.why, ...details, done: done.has(task.id) };
    }),
  }));
  const all = weeks.flatMap((week) => week.tasks);

  return {
    cover: {
      launchType: TYPE_LABEL[setup.type],
      countdown: `${setup.weeks} weeks`,
      launchDate: formatDate(launchDate),
      budget: BUDGET_LABEL[setup.budget],
    },
    progress: { done: all.filter((task) => task.done).length, total: all.length },
    weeks,
    runSheet: forType(RUN_SHEET, setup.type),
    afterLaunch: afterLaunch(setup.type),
    numbers: NUMBERS[setup.type],
    rules: ROBS_RULES.map(({ rule }) => {
      const apply = RULE_APPLY[rule];
      if (!apply) throw new Error(`No way to apply rule: ${rule}`);
      return { rule, apply };
    }),
    redFlags: forType(RED_FLAGS, setup.type).map((flag) => ({
      ...flag,
      event: getEvent(flag.eventId).title,
    })),
    closingLine: CLOSING_LINE,
    cta: {
      heading: "Planning a real launch? Talk to Rob",
      // Must stay accurate to docs/robspitz.md.
      about:
        "Rob Spitz is a Head of Marketing based in Barcelona, with 9 years and 7 launches across fintech, Web3 and AI.",
      label: "robspitz.com",
      href: robLink("playbook-pdf"),
    },
    footerHref: robLink("playbook-pdf-footer"),
  };
}

import type { LaunchType, Task } from "./types";

export const TASKS: readonly Task[] = [
  // Every launch
  {
    id: "positioning",
    scope: "all",
    title: "Positioning: one sentence a stranger could repeat",
    why: "If people can't explain it to a friend, no amount of reach will save the launch.",
    at: 0,
    bonus: { trust: 2, hype: 2 },
    comeback: {
      text: "You skipped positioning. Three people on the team describe the product three different ways, on the same call, to the same partner.",
      effects: { hype: -5, trust: -3 },
    },
  },
  {
    id: "metrics",
    scope: "all",
    title: "Pick three numbers that prove it's working",
    why: "Impressions are easy to buy. Choose the numbers that aren't.",
    at: 0.2,
    bonus: { bonus: 2 },
    comeback: {
      text: "You never picked your numbers, so the weekly report leads with impressions. Nobody can tell whether anything is working, but the chart goes up.",
      effects: { bonus: -4, trust: -2 },
    },
  },
  {
    id: "assets",
    scope: "all",
    title: "Launch assets: page, visuals, announcement copy",
    why: "Written and designed before launch week, not during it.",
    at: 0.45,
    bonus: { hype: 3 },
    comeback: {
      text: "You skipped launch assets. The announcement graphic is a screenshot of a slide, cropped badly, with the cursor still in it.",
      effects: { hype: -6 },
    },
  },
  {
    id: "outreach",
    scope: "all",
    title: "Press and partner outreach: 20 names, personal notes",
    why: "Borrow trust from people whose audience actually fits.",
    at: 0.55,
    bonus: { audience: 2, hype: 2 },
    comeback: {
      text: "You skipped outreach. News of the launch reaches precisely the people who already follow you, most of whom work there.",
      effects: { audience: -5, hype: -3 },
    },
  },
  {
    id: "signoff",
    scope: "all",
    title: "Product and engineering sign-off",
    why: "The date is agreed with the people building it, before it goes public.",
    at: 0.75,
    bonus: { trust: 2 },
    comeback: {
      text: "Nobody signed the date off with engineering. A 'small' release slips and takes your announcement schedule with it.",
      effects: { trust: -4, bonus: -3 },
    },
  },
  {
    id: "runsheet",
    scope: "all",
    title: "Launch-day run sheet",
    why: "Who posts what, where and when, hour by hour. Plus who's awake.",
    at: 0.9,
    bonus: { trust: 1, hype: 1 },
    comeback: {
      text: "No run sheet. Three people post the announcement at three different times with three different links. One of the links is to staging.",
      effects: { trust: -4, hype: -3 },
    },
  },
  {
    id: "day31",
    scope: "all",
    title: "Day 31 plan: what's still running after launch",
    why: "Content, community programmes and reasons to come back. Build these first, then work backwards.",
    at: 1,
    bonus: { bonus: 2 },
  },

  // SaaS / app
  {
    id: "waitlist",
    scope: "saas",
    title: "Beta waitlist with one qualifying question",
    why: "A list you know something about beats a bigger one you don't.",
    at: 0.15,
    bonus: { audience: 3 },
    comeback: {
      text: "No beta waitlist. You launch to strangers, with no early users to vouch for you or tell you what's broken.",
      effects: { audience: -5 },
    },
  },
  {
    id: "onboarding",
    scope: "saas",
    title: "Onboarding: first win in under five minutes",
    why: "Watch one new user try it before a thousand do.",
    at: 0.5,
    bonus: { bonus: 3 },
    comeback: {
      text: "Onboarding never got tested. New users arrive at an empty dashboard and a blinking cursor, and draw their own conclusions.",
      effects: { bonus: -6 },
    },
  },
  {
    id: "pricing",
    scope: "saas",
    title: "Pricing page: real prices, no lorem ipsum",
    why: "Pricing is positioning. People trust what they can see.",
    at: 0.65,
    bonus: { trust: 2 },
    comeback: {
      text: "No pricing page. Prospects ask what it costs and receive three different answers, one of them 'it depends'.",
      effects: { trust: -5 },
    },
  },
  {
    id: "producthunt",
    scope: "saas",
    title: "Product Hunt: listing, hunter, first-hour supporters",
    why: "The first hour decides the day. Line up real people, not upvotes.",
    at: 0.8,
    bonus: { hype: 3 },
    comeback: {
      text: "Product Hunt wasn't prepped. The listing goes up with a placeholder tagline that reads 'TBC'.",
      effects: { hype: -5 },
    },
  },

  // AI product
  {
    id: "story",
    scope: "ai",
    title: "Honest capability story: what it does today, what it doesn't",
    why: "Say it before a stranger with a screen recorder says it for you.",
    at: 0.15,
    bonus: { bonus: 3, trust: 1 },
    comeback: {
      text: "No honest capability story. Users assume it does everything, and review it accordingly.",
      effects: { bonus: -6 },
    },
  },
  {
    id: "gating",
    scope: "ai",
    title: "Waitlist gating: cohorts, invite codes, a queue page",
    why: "Decide who gets in first, and why, before 40,000 people ask.",
    at: 0.3,
    bonus: { hype: 2 },
    comeback: {
      text: "No gating plan. Access is being granted by whoever replies to the founder's posts fastest.",
      effects: { trust: -4 },
    },
  },
  {
    id: "demo",
    scope: "ai",
    title: "Demo video: recorded on the real product, unedited",
    why: "Show, don't claim. One real run beats a clever cut.",
    at: 0.45,
    bonus: { hype: 3, bonus: 1 },
    comeback: {
      text: "No real demo video. People are sharing a competitor's and assuming yours is similar, only worse.",
      effects: { hype: -5, bonus: -2 },
    },
  },
  {
    id: "docs",
    scope: "ai",
    title: "Docs: quickstart, examples, an honest limits page",
    why: "For developers, the docs are the product page.",
    at: 0.7,
    bonus: { bonus: 2, trust: 1 },
    comeback: {
      text: "No docs. Early users are reverse-engineering the API in a public thread, with commentary.",
      effects: { bonus: -5, trust: -2 },
    },
  },

  // Web3 protocol / token
  {
    id: "community",
    scope: "web3",
    title: "Community: Discord and Telegram with mods and rules",
    why: "Launches don't create communities. They reveal them.",
    at: 0.1,
    bonus: { bonus: 3 },
    comeback: {
      text: "No community groundwork. The Telegram is now 40% scam links and one very tired intern.",
      effects: { bonus: -6 },
    },
  },
  {
    id: "tokenomics",
    scope: "web3",
    title: "Tokenomics messaging: supply, unlocks and utility, in plain English",
    why: "If you don't explain it, the community will. You won't like their version.",
    at: 0.3,
    bonus: { trust: 3 },
    comeback: {
      text: "No tokenomics messaging. The community has written its own explainer. It uses the word 'ponzi' twice.",
      effects: { trust: -6 },
    },
  },
  {
    id: "kols",
    scope: "web3",
    title: "KOLs: a shortlist picked for fit, not follower count",
    why: "Relevance to the audience first. The big number is the least useful one on the profile.",
    at: 0.4,
    bonus: { audience: 2 },
    comeback: {
      text: "No KOL shortlist. Someone books whoever has the biggest number. Their audience turns out to live in a different ecosystem entirely.",
      effects: { audience: -3, bonus: -3 },
    },
  },
  {
    id: "contracts",
    scope: "web3",
    title: "KOL contracts with deliverables",
    why: "Posts, dates and payment in stages, in writing. A thumbs-up emoji is not a contract.",
    at: 0.5,
    bonus: { trust: 1 },
    comeback: {
      text: "No KOL contracts. Two paid posts go out a week late, and one tags the wrong project.",
      effects: { budget: -6, trust: -3 },
    },
  },
  {
    id: "audits",
    scope: "web3",
    title: "Audits: booked, completed, report published",
    why: "Book early. Auditors have calendars too.",
    at: 0.65,
    bonus: { trust: 3 },
    comeback: {
      text: "No audit. The first serious question is 'who audited this?' The answer is a long pause.",
      effects: { trust: -7 },
    },
  },
  {
    id: "listings",
    scope: "web3",
    title: "Listings: exchange and DEX conversations started",
    why: "Options and terms to compare, well before anyone types 'wen'.",
    at: 0.85,
    bonus: { hype: 2 },
    comeback: {
      text: "No listings groundwork. On launch day the top question is where to buy it. Nobody is sure.",
      effects: { hype: -5 },
    },
  },
];

export function tasksFor(type: LaunchType): Task[] {
  return TASKS.filter((task) => task.scope === "all" || task.scope === type);
}

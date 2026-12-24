import { robLink } from "./links";
import type { GameEvent, LaunchType } from "./types";

/**
 * Every `rob.did` note is Rob speaking in the first person and must stay strictly
 * accurate to docs/robspitz.md. Do not add names, numbers or details that file lacks.
 */
const KOLZ = robLink("story-kolz", "/?view=explore", "#block-002");
const AMULET = robLink("story-amulet", "/work/amulet");
const PONDO = robLink("story-pondo", "/work/pondo");
const REALFI = robLink("story-realfi", "/work/realfi-launch");
const FADE = robLink("story-launches-fade", "/thinking/why-launches-fade");
const PROPOSITION = robLink("story-wrong-proposition", "/thinking/wrong-proposition");

export const EVENTS: readonly GameEvent[] = [
  // ───────────── Shared ─────────────
  {
    id: "small-team",
    scope: "all",
    stage: "early",
    title: "The agency pitch",
    scenario:
      "The to-do list has started breeding. An agency offers a 'full-service launch pod': six people, a kickoff workshop and a 40-slide onboarding deck. Alternatively, there are three people in the building who are known to actually finish things.",
    choices: [
      {
        id: "agency",
        label: "Hire the agency",
        cost: 25,
        effects: { hype: 8, audience: 4, trust: -2, bonus: -2 },
        outcome:
          "The kickoff workshop is excellent. The first deliverable lands in week four of an engagement you needed in week two.",
        rank: 3,
        take: "Agencies are good at scale and bad at urgency. If you're counting in weeks, you can't afford the onboarding.",
        later: {
          after: 2,
          text: "The agency you hired has sent its second invoice: 'strategic alignment and onboarding'. The money you'd set aside for getting people to actually use the thing has been aligned elsewhere.",
          effects: { budget: -6, bonus: -2 },
        },
      },
      {
        id: "doers",
        label: "Pull together a small team of doers",
        cost: 6,
        effects: { hype: 4, trust: 6, bonus: 6 },
        outcome:
          "Three people, one shared doc, no status meetings. Things ship the day they're decided. Nobody has slept much, but everything exists.",
        rank: 1,
        take: "A small team wins on speed. Fewer people means fewer handovers, and handovers are where launches go to die.",
      },
      {
        id: "solo",
        label: "Do it all yourself",
        effects: { trust: 2, hype: -4, bonus: 2 },
        outcome:
          "You are now strategy, design, community and the person who fixes the DNS. Quality holds. Volume does not.",
        rank: 2,
        take: "Being on your own doesn't mean cutting the plan in half. You do have to know whether you can actually deliver it.",
      },
    ],
    rob: {
      did: "Sensay's CEO brought me in to help turn KOLZ around. We took it from a failing product to a successful TGE in three weeks.",
      href: KOLZ,
      source: "KOLZ",
    },
  },
  {
    id: "sell-what-sells",
    scope: "all",
    stage: "mid",
    title: "BD has news",
    scenario:
      "The BD lead catches you after stand-up. 'Forty calls. They like us. Nobody's buying. But they keep asking whether we'd just do the thing for them.' Your launch messaging is half-built around the current offer.",
    choices: [
      {
        id: "pivot",
        label: "Pivot the offer to what people keep asking for",
        cost: 10,
        effects: { trust: 8, bonus: 10, audience: 3, hype: -5 },
        outcome:
          "A week of messaging goes in the bin. You rewrite the pitch around what customers actually asked for. The next five calls end with 'when can we start?'",
        rank: 1,
        take: "Listen to the person closest to the customer. More traffic won't fix the wrong proposition.",
      },
      {
        id: "push",
        label: "Push harder: more outreach, same offer",
        cost: 12,
        effects: { hype: 8, audience: 5, bonus: -6, trust: -3 },
        outcome:
          "Volume doubles. So does the number of people politely not buying. The dashboard has never looked busier.",
        rank: 2,
        take: "If they came, looked and left, fix the offer before you pay for more of them.",
      },
      {
        id: "ignore",
        label: "Ignore it until after launch",
        effects: { hype: 2, trust: -6, bonus: -8 },
        outcome:
          "You tell BD the launch will fix it. BD updates their LinkedIn headline to 'open to opportunities'.",
        rank: 3,
        take: "People will tell you exactly why they're not buying. Ignoring it doesn't make the launch bigger, only later.",
      },
    ],
    rob: {
      did: "At Swyg we were offering AI tools for recruiters to use themselves, and business development wasn't getting sales. I proposed selling candidates instead, and the company moved to candidate pools. Revenue grew 10x in three months.",
      href: PROPOSITION,
      source: "Swyg",
    },
  },
  {
    id: "localising",
    scope: "all",
    stage: "mid",
    title: "The channel you can't read",
    scenario:
      "Analytics day. 62% of your community comes from one market, and it isn't an English-speaking one. Your content, docs and support are English only. The busiest channel in the server is the one nobody on the team can read.",
    choices: [
      {
        id: "localise",
        label: "Localise properly: content, support and a native community lead",
        cost: 15,
        effects: { audience: 10, trust: 8, bonus: 6, hype: 2 },
        outcome:
          "A native-speaking community lead starts Monday. Engagement in the channel doubles, mostly because someone has finally answered the questions.",
        rank: 1,
        take: "Go where the community already is. A market that found you on its own is worth more than one you have to buy.",
      },
      {
        id: "translate",
        label: "Run everything through a translation tool",
        effects: { audience: 4, trust: -5 },
        outcome:
          "Your tagline now reads, roughly, 'Financial freedom for your goat'. Screenshots circulate. Engagement is up, technically.",
        rank: 3,
        take: "Bad localisation tells people you noticed them and didn't care enough to do it properly.",
      },
      {
        id: "english",
        label: "Stay English-only and stay focused",
        effects: { audience: -5, bonus: -3 },
        outcome:
          "Focus is preserved. A competitor opens a channel in that language within a fortnight. It is busy.",
        rank: 2,
        take: "A fair call on a tight budget. Just know you're leaving your most engaged people to someone else.",
      },
    ],
  },
  {
    id: "exclusive",
    scope: "all",
    stage: "late",
    title: "The exclusive",
    scenario:
      "A journalist at a publication your audience genuinely reads will cover the launch, if they get it exclusively, 48 hours early. Your partners are expecting to announce with you, at the same moment, as agreed.",
    shield: {
      task: "outreach",
      ticked:
        "You did your outreach weeks ago, so this journalist already knows you and takes your calls.",
      skipped:
        "You skipped press outreach, so this is your first ever conversation with them. You have no leverage and they can tell.",
    },
    choices: [
      {
        id: "exclusive",
        label: "Give them the exclusive",
        effects: { hype: 10, audience: 5, trust: -6 },
        outcome:
          "The piece is good. Two partners find out from the article. Their co-announcement posts go out late, and noticeably shorter.",
        rank: 2,
        take: "One strong story beats ten rewritten press releases. It also costs you goodwill with the people who agreed to announce with you.",
      },
      {
        id: "embargo",
        label: "Offer early access under embargo, timed with partners",
        effects: { hype: 2, trust: 4 },
        outcome:
          "They don't know you, so they pass. The partners announce on time and the launch is tidy, if a little quiet.",
        rank: 1,
        take: "Borrowed trust only works if you keep your word to the people lending it.",
        shielded: {
          effects: { hype: 7, trust: 6, audience: 4 },
          outcome:
            "The journalist grumbles, then agrees. Everything lands at once. It looks like a plan, because it was one.",
        },
      },
      {
        id: "blast",
        label: "Decline, and send the press release to 400 inboxes",
        cost: 5,
        effects: { hype: 2, audience: 1, trust: -1 },
        outcome:
          "Three outlets run it word for word, including the typo. Total readership: your team, twice.",
        rank: 3,
        take: "Spray-and-pray PR produces coverage nobody reads.",
      },
    ],
  },
  {
    id: "founder-thread",
    scope: "all",
    stage: "any",
    title: "The founder has discovered posting",
    scenario:
      "Your founder has written a 27-part thread called 'Why everyone else in this industry is wrong'. It names competitors. It's scheduled for 9am. They are very proud of it.",
    choices: [
      {
        id: "fly",
        label: "Let it fly",
        effects: { hype: 12, audience: 4, trust: -9 },
        outcome:
          "It does numbers. So do the quote-posts. A named competitor replies with a single emoji and gets more likes than the thread.",
        rank: 3,
        take: "Attention you can't convert into trust is a loan at a terrible rate.",
      },
      {
        id: "edit",
        label: "Edit it down: keep the opinion, cut the names",
        effects: { hype: 5, audience: 2, trust: 4, bonus: -2 },
        outcome:
          "Seven posts, one clear point of view, zero legal letters. The founder says it's lost its edge. It gets shared by people who might actually buy.",
        rank: 1,
        take: "A founder with opinions is an asset. Point it at the problem, not at people.",
      },
      {
        id: "kill",
        label: "Kill it and post the launch teaser instead",
        effects: { hype: 3, trust: -3, bonus: -3 },
        outcome:
          "The teaser gets 14 likes. The founder posts the thread from their personal account at midnight anyway.",
        rank: 2,
        take: "You can't out-manage a founder who wants to post. Channel it.",
      },
    ],
  },
  {
    id: "side-event",
    scope: "all",
    stage: "mid",
    title: "500 sign-ups",
    scenario:
      "Your side event at the big conference has 500 sign-ups. The venue holds 120, it's a 25-minute taxi from the main hall, and there are eleven other events that night. The events lead wants a bigger room.",
    choices: [
      {
        id: "bigger",
        label: "Upgrade to the bigger venue",
        cost: 18,
        effects: { hype: 3, audience: 1, trust: -3 },
        outcome:
          "The bigger room is lovely. Fifteen people come. The photos are taken from some very specific angles.",
        rank: 3,
        take: "Never spend against a number that costs people nothing to give you.",
      },
      {
        id: "closer",
        label: "Move it next to the main hall, keep it small, confirm people one by one",
        cost: 8,
        effects: { hype: 6, audience: 5, trust: 6, bonus: 4 },
        outcome:
          "Sixty people, a short walk, a room that feels full. Half of them are still talking to you a month later.",
        rank: 1,
        take: "A full small room beats an empty big one. Location and timing matter more than the list.",
      },
      {
        id: "nothing",
        label: "Change nothing. 500 sign-ups is 500 sign-ups",
        effects: { hype: -3, trust: -3 },
        outcome:
          "Fifteen people turn up. One is the caterer's cousin. The canapés-per-head ratio is extraordinary.",
        rank: 2,
        take: "The sign-ups were real. They still weren't the room.",
      },
    ],
    rob: {
      did: "More than 500 people signed up for one of my side events. 15 turned up. The location was wrong and too many other events were on at the same time. I don't see that as a failure. I learned from it and iterated fast.",
      href: FADE,
      source: "Why launches fade",
    },
  },
  {
    id: "clash",
    scope: "all",
    stage: "launch",
    title: "A giant picks your day",
    scenario:
      "Launch morning. A company with a nine-figure marketing budget has just announced it is launching today as well. Same category. Their teaser already has more views than your entire market has people.",
    shield: {
      task: "runsheet",
      ticked:
        "Your run sheet means everyone knows their job this morning. You can change the plan in minutes, not meetings.",
      skipped: "There's no run sheet, so the first hour goes on working out who is doing what.",
    },
    choices: [
      {
        id: "delay",
        label: "Delay a week",
        cost: 4,
        effects: { hype: -10, trust: -4 },
        outcome:
          "You tell partners, press and the waitlist it's next week now. Some of them believe there'll be a next week. The giant's news cycle lasts nine days.",
        rank: 2,
        take: "Moving the date has a cost too: every person you primed has to be primed again.",
      },
      {
        id: "targeted",
        label: "Go anyway, with targeted outreach to the people who'd care",
        effects: { hype: 9, audience: 8, trust: 5, bonus: 5 },
        outcome:
          "You skip the feed and go direct: personal messages to the few hundred people who'd genuinely care. They turn up, review and share. You finish in the day's top five, on the giant's day. That becomes the story.",
        rank: 1,
        take: "You can't out-shout a giant, so don't try. Go direct to the people who'll act. Beating the odds is its own headline.",
        shielded: {
          effects: { hype: 12, audience: 11, trust: 6, bonus: 7 },
          outcome:
            "The run sheet flips to plan B before breakfast: personal messages to the few hundred people who'd genuinely care. They turn up, review and share. Top five on the giant's day. That becomes the story.",
        },
      },
      {
        id: "hope",
        label: "Go anyway and hope",
        effects: { hype: -5, audience: 2, trust: -2 },
        outcome:
          "You post at 9am. By 9:04 the timeline is wall-to-wall giant. Your launch post gets a like from your co-founder and a reply from a bot selling followers.",
        rank: 3,
        take: "Hope is not a distribution channel.",
      },
    ],
    rob: {
      did: "I launched Ito on Product Hunt while I was running all of Pondo's marketing. It earned a top-5 badge.",
      href: PONDO,
      source: "Pondo",
    },
  },
  {
    id: "not-ready",
    scope: "all",
    stage: "launch",
    title: "Product isn't ready",
    scenario:
      "Launch day. The announcement is scheduled, partners are primed, and the engineering lead has just used the phrase 'known issues'. The core flow works most of the time. 'Most' is doing a lot of work in that sentence.",
    shield: {
      task: "signoff",
      ticked:
        "You got product and engineering sign-off before the date went public, so 'not ready' means two rough edges, not a rebuild.",
      skipped:
        "Nobody signed the date off with product and engineering. It was a marketing date. Now it's everybody's problem.",
      skippedHit: { trust: -4, bonus: -4 },
    },
    choices: [
      {
        id: "ship",
        label: "Ship it anyway and fix in production",
        effects: { hype: 8, audience: 6, trust: -12, bonus: -10 },
        outcome:
          "The launch lands. So do the bug reports. The top reply to your announcement is a screen recording.",
        rank: 3,
        take: "A date is easier to move than a first impression.",
        shielded: {
          effects: { hype: 8, audience: 6, trust: -3, bonus: -2 },
          outcome:
            "The launch lands. The two rough edges are in the release notes, where you put them. Hardly anybody minds.",
        },
      },
      {
        id: "move",
        label: "Move the date and flex the marketing around the product",
        effects: { hype: -6, trust: 8, bonus: 8 },
        outcome:
          "You move the announcement four days, tell partners why, and turn the wait into a preview for the waitlist. The launch is quieter, and it works.",
        rank: 1,
        take: "Product ready, marketing flexes. Never the other way round.",
      },
      {
        id: "preview",
        label: "Launch today as an invite-only early preview",
        effects: { hype: -2, audience: -3, trust: 5, bonus: 3 },
        outcome:
          "Invited users, an honest label, feedback welcome. Fewer fireworks. The people who get in feel chosen rather than let down.",
        rank: 2,
        take: "Honest framing buys patience. It's a smaller day, but nobody feels misled.",
      },
    ],
  },

  // ───────────── After launch (always last) ─────────────
  {
    id: "day-31",
    scope: "all",
    stage: "after",
    title: "Day 31",
    scenario:
      "A month on. The campaign has ended, the paid posts have stopped and the launch-week graph has developed a slope you could ski down. The team is asking what happens now. So is everyone who turned up.",
    shield: {
      task: "day31",
      ticked:
        "You wrote a day 31 plan before launch, so content and community programmes are already running.",
      skipped:
        "There was no day 31 plan. Everything you built was pointed at one day, and that day was a month ago.",
      skippedHit: { audience: -5, bonus: -5 },
    },
    broke: {
      below: 10,
      text: "You spent it all on launch day. There is nothing left to run with, and the people who came for the fireworks have gone to find the next ones.",
      effects: { hype: -10, audience: -8, bonus: -6 },
    },
    choices: [
      {
        id: "programme",
        label: "Fund the follow-through: content, community programmes, events",
        cost: 12,
        effects: { audience: 8, trust: 6, bonus: 9, hype: 3 },
        outcome:
          "Weekly content, a live community programme and a reason to come back each week. The graph stops falling and, unglamorously, starts to climb.",
        rank: 1,
        take: "Launches don't fail on launch day. They fail a month later. Build a base, not a spike.",
        shielded: {
          effects: { audience: 11, trust: 7, bonus: 12, hype: 4 },
          outcome:
            "The plan was written weeks ago, so it starts the day after launch instead of the day after panic. The graph dips, steadies and climbs.",
        },
      },
      {
        id: "scrappy",
        label: "Run it yourself on no budget: one good post a week and a job for the community",
        effects: { audience: 3, trust: 4, bonus: 5, hype: -3 },
        outcome:
          "It's slow and it's you doing it. But the people who stay have something to do, and they start bringing friends.",
        rank: 2,
        take: "Consistency costs time, not money. Give the community a job and it'll do some of the work for you.",
      },
      {
        id: "v2",
        label: "Announce 'v2' early to bring the spike back",
        effects: { hype: 7, trust: -8, bonus: -6 },
        outcome:
          "The teaser gets attention. Then someone asks what happened to v1. Nobody on the team has a good answer.",
        rank: 3,
        take: "You can't announce your way out of a retention problem.",
      },
    ],
    rob: {
      did: "I've seen it from the inside on seven launches: most don't fail on launch day, they fail about a month later. At Amulet the community went from zero to a 150k+ peak in 2024. No single launch-day push does that. Consistent content, community programmes and events do.",
      href: FADE,
      source: "Why launches fade",
    },
  },

  // ───────────── SaaS / app ─────────────
  {
    id: "quiet-waitlist",
    scope: "saas",
    stage: "early",
    title: "The waitlist that won't wake up",
    scenario:
      "The beta waitlist has 4,000 emails on it. You send the first batch of invites. 31 people log in. Nine of the addresses are variations on test@test.com.",
    shield: {
      task: "waitlist",
      ticked:
        "You built the waitlist with a qualifying question, so you know who is actually on it.",
      skipped:
        "You skipped the proper beta waitlist, so this list came from a giveaway. That explains the test@test.coms.",
      skippedHit: { audience: -4 },
    },
    choices: [
      {
        id: "louder",
        label: "Email everyone again, louder, with a discount",
        cost: 5,
        effects: { hype: 3, audience: 3, trust: -4, bonus: -3 },
        outcome:
          "Open rate: 9%. Unsubscribe rate: also 9%. A handful take the discount and never log in twice.",
        rank: 3,
        take: "A list that didn't act the first time won't act because you shouted.",
      },
      {
        id: "handpick",
        label: "Find the 200 who match your ideal customer and onboard them by hand",
        cost: 6,
        effects: { audience: -2, trust: 6, bonus: 11 },
        outcome:
          "You do calls. Actual calls. 140 people activate, a dozen send feature requests and two introduce you to their boss.",
        rank: 1,
        take: "Sign-ups aren't customers either. Find the ones who'll act and treat them like it.",
        shielded: {
          effects: { trust: 7, bonus: 14, audience: 1 },
          outcome:
            "The qualifying question tells you exactly who to ring. 170 people activate, a dozen send feature requests and two introduce you to their boss.",
        },
      },
      {
        id: "open",
        label: "Open the beta to everyone",
        effects: { audience: 8, hype: 4, bonus: -6, trust: -2 },
        outcome:
          "Numbers go up. Activation rate goes down. Support is one person, and they've stopped replying to you on Slack.",
        rank: 2,
        take: "Opening the doors gets you volume, and volume hides whether anyone is actually using the thing.",
      },
    ],
  },
  {
    id: "upvote-ring",
    scope: "saas",
    stage: "late",
    title: "The Product Hunt 'specialist'",
    scenario:
      "A DM arrives: 'Guaranteed top 3 on Product Hunt. 600 upvotes, real-looking accounts, money back if not.' Your own supporters list currently has 40 names on it, including your flatmate.",
    shield: {
      task: "producthunt",
      ticked:
        "You prepped Product Hunt properly: listing, hunter and a first-hour list of real supporters.",
      skipped:
        "You skipped Product Hunt prep. The listing isn't written and the supporters list is a group chat.",
      skippedHit: { hype: -4 },
    },
    choices: [
      {
        id: "buy",
        label: "Buy the upvotes",
        cost: 10,
        effects: { hype: 9, audience: 1, trust: -12, bonus: -2 },
        outcome:
          "You're number two by lunchtime and delisted by dinner. The screenshot of the delisting outperforms the launch.",
        rank: 3,
        take: "Bought numbers get found out, and they tell you nothing about who'll use the product.",
      },
      {
        id: "ask",
        label: "Personally message 150 people who'd use it and ask for honest reviews",
        effects: { hype: 5, audience: 5, trust: 6, bonus: 4 },
        outcome:
          "Two days of writing messages that don't sound like a mail merge. On the day, the comments are from real people with real opinions. Top ten, and it sticks.",
        rank: 1,
        take: "Targeted asks to the right people beat any amount of bought reach.",
        shielded: {
          effects: { hype: 9, audience: 8, trust: 7, bonus: 5 },
          outcome:
            "Your first-hour list is ready, so the messages go out at 00:01. Real people, real reviews, and you're in the top five by breakfast.",
        },
      },
      {
        id: "skip",
        label: "Skip Product Hunt and put the time into your own channels",
        effects: { hype: -3, trust: 2, bonus: 3, audience: 1 },
        outcome:
          "A defensible call. The launch is quieter. Your onboarding emails are, however, immaculate.",
        rank: 2,
        take: "Not every channel is yours to win. Just make sure you're skipping it on purpose.",
      },
    ],
    rob: {
      did: "I've launched on Product Hunt twice: NextHop, the Swyg team's Chrome extension for LinkedIn, and Ito at Pondo, where it earned a top-5 badge.",
      href: PONDO,
      source: "Swyg and Pondo",
    },
  },
  {
    id: "step-three",
    scope: "saas",
    stage: "mid",
    title: "Step three",
    scenario:
      "The session recordings are in. 70% of new users abandon onboarding at step three: 'Connect your data source'. The step has eleven fields. One of them is labelled 'Misc'.",
    shield: {
      task: "onboarding",
      ticked:
        "You designed onboarding around a first win in five minutes, so the fix is one step, not the whole flow.",
      skipped:
        "Onboarding never made your checklist, so nobody has watched a new user try it until now.",
      skippedHit: { bonus: -5 },
    },
    choices: [
      {
        id: "cut",
        label: "Cut the step: show the value first, connect data later",
        cost: 8,
        effects: { bonus: 12, trust: 4 },
        outcome:
          "New users land on a working demo with sample data. The connection step moves to the moment they actually want it. Completion doubles.",
        rank: 1,
        take: "Give people the win first, then ask for the work.",
      },
      {
        id: "tour",
        label: "Add a product tour with tooltips",
        cost: 4,
        effects: { bonus: 2, trust: -1 },
        outcome:
          "There are now nine tooltips explaining the eleven fields. Users close them in an average of 0.4 seconds each.",
        rank: 2,
        take: "Explaining friction isn't the same as removing it.",
      },
      {
        id: "leave",
        label: "Leave it. Launch traffic will make up the numbers",
        effects: { hype: 3, audience: 2, bonus: -8 },
        outcome:
          "More people now reach step three. More people now leave at step three. The funnel chart looks like a cliff with a gift shop.",
        rank: 3,
        take: "More traffic into a leaky funnel is just a faster leak.",
      },
    ],
  },
  {
    id: "pricing-page",
    scope: "saas",
    stage: "mid",
    title: "The pricing page",
    scenario:
      "The pricing debate has reached its third meeting. The founder wants 'Contact us' on every tier. Sales wants a free plan. Finance would like everyone to stop saying the word 'free'.",
    shield: {
      task: "pricing",
      ticked:
        "Your pricing page was drafted weeks ago, so this is an argument about one tier, not a blank page.",
      skipped:
        "There was no pricing page in the plan, so this argument is happening four days before launch.",
      skippedHit: { trust: -3 },
    },
    choices: [
      {
        id: "free",
        label: "A generous free tier",
        cost: 8,
        effects: { audience: 10, hype: 5, bonus: -3 },
        outcome:
          "Sign-ups surge. So do support tickets from people paying nothing. One free user files eleven of them.",
        rank: 2,
        take: "Free gets you volume. It doesn't tell you whether anyone would pay.",
      },
      {
        id: "clear",
        label: "Clear prices, a 14-day trial, no 'Contact us'",
        effects: { trust: 7, bonus: 7, budget: 5, audience: -3 },
        outcome:
          "Fewer sign-ups, more of them serious. Three people pay in week one without speaking to anyone. Finance sends a GIF.",
        rank: 1,
        take: "Clear pricing is positioning. People trust what they can see.",
      },
      {
        id: "contact",
        label: "'Contact us' on everything",
        effects: { trust: -6, audience: -4, bonus: -4 },
        outcome:
          "Enquiries arrive from two students and a competitor. Everyone else reaches the required 'Company size' field and closes the tab.",
        rank: 3,
        take: "Hiding the price reads as 'it's expensive and we're not sure why'.",
      },
    ],
  },
  {
    id: "cheap-clicks",
    scope: "saas",
    stage: "any",
    title: "The cheapest clicks you've ever seen",
    scenario:
      "Paid is flying. Cost per click is down to pennies and the ads dashboard is a wall of green. Trial sign-ups from those clicks this week: four. One of them was you, testing.",
    choices: [
      {
        id: "scale",
        label: "Scale the budget. It's clearly working",
        cost: 15,
        effects: { hype: 6, audience: 6, bonus: -6, trust: -1 },
        outcome:
          "Traffic triples. Sign-ups go from four to eleven. Your landing page has now been seen by a small city and adopted by a five-a-side team.",
        rank: 3,
        take: "A click is somebody being curious for two seconds. It isn't a customer.",
      },
      {
        id: "fix",
        label: "Pause the ads and fix what people land on",
        effects: { hype: -4, trust: 5, bonus: 10 },
        outcome:
          "You rewrite the page around one problem people already know they have. When the ads go back on, the same clicks produce five times the sign-ups.",
        rank: 1,
        take: "If they came, looked and left, fix the offer first. Then turn the volume up.",
      },
      {
        id: "narrow",
        label: "Narrow the targeting to your exact customer",
        cost: 6,
        effects: { audience: 3, bonus: 4, hype: -1 },
        outcome:
          "Clicks cost more and there are fewer of them. But they come from people with the right job title.",
        rank: 2,
        take: "Tighter targeting helps. It won't rescue a page that doesn't answer the question.",
      },
    ],
    rob: {
      did: "At Swyg I ran ad campaigns aimed tightly at our ideal customer and got the cost per click down to $0.45. I was pleased with that, and I still am. But if what they land on doesn't solve a problem they'd pay to solve, a cheap click is just a cheaper way of finding that out.",
      href: PROPOSITION,
      source: "Swyg",
    },
  },
  {
    id: "big-logo",
    scope: "saas",
    stage: "early",
    title: "The big logo",
    scenario:
      "A household-name company will be a launch customer, logo on your homepage and everything, if you build one 'small' custom integration first. Engineering estimates the small thing at three weeks.",
    choices: [
      {
        id: "build",
        label: "Build it. The logo is worth it",
        cost: 10,
        effects: { hype: 10, trust: 5, bonus: -9 },
        outcome:
          "The logo looks tremendous. The roadmap slips, the onboarding fixes don't ship, and the integration is used by one person, on Tuesdays.",
        rank: 2,
        take: "A big logo lends you trust. Check what you're paying for it in roadmap.",
      },
      {
        id: "standard",
        label: "Offer the standard product now and the integration later",
        effects: { trust: 5, bonus: 4, hype: 1 },
        outcome:
          "They push back, then sign a smaller pilot. No homepage logo yet. But the product you launch is the product everyone gets.",
        rank: 1,
        take: "A partner who fits the product as it is beats one you have to rebuild it for.",
      },
      {
        id: "decline",
        label: "Politely decline",
        effects: { bonus: 3, hype: -4 },
        outcome:
          "Focus intact. Their procurement team sends a survey asking why. You don't fill it in.",
        rank: 2,
        take: "Saying no protects the roadmap. It also leaves borrowed trust on the table.",
      },
    ],
  },

  // ───────────── AI product ─────────────
  {
    id: "demo-reality",
    scope: "ai",
    stage: "mid",
    title: "The demo went viral",
    scenario:
      "Your demo video has two million views. It shows the product doing a task end to end, flawlessly. In the real product that works about one time in five. The comments are asking for access. Today.",
    shield: {
      task: "story",
      ticked:
        "Your honest capability story is already public: what it does today and what's coming. People have somewhere to check the demo against.",
      skipped:
        "There's no honest capability story on record, so the demo is the only promise anyone has heard.",
      skippedHit: { bonus: -6 },
    },
    choices: [
      {
        id: "ride",
        label: "Ride it. Open access while it's hot",
        effects: { hype: 10, audience: 10, trust: -10, bonus: -12 },
        outcome:
          "People get in, try the thing from the video and post side-by-sides. 'Demo vs reality' becomes a format, and you're the template.",
        rank: 3,
        take: "Hype you can't back up converts straight into distrust, with interest.",
        shielded: {
          effects: { hype: 10, audience: 10, trust: -5, bonus: -6 },
          outcome:
            "People get in and find the gap. Some post side-by-sides. Others point to your own page that said so. It stings rather than sinks.",
        },
      },
      {
        id: "honest",
        label: "Post an honest follow-up: unedited runs, what works, what doesn't yet",
        effects: { hype: -5, audience: 2, trust: 9, bonus: 10 },
        outcome:
          "The follow-up gets a tenth of the views, and most of the right ones. Developers quote it approvingly. One investor calls it 'refreshingly unpolished'.",
        rank: 1,
        take: "Show, don't claim. Unedited runs of the real product are worth more than any clever cut.",
      },
      {
        id: "sprint",
        label: "Go quiet and sprint to make the demo true",
        cost: 12,
        effects: { bonus: 5, trust: -2, hype: -6 },
        outcome:
          "Engineering works wonders for a fortnight. The gap closes to one in two. The internet has moved on to a different video.",
        rank: 2,
        take: "Fixing the product is right. Saying nothing while you do it lets other people write the story.",
      },
    ],
  },
  {
    id: "gate-or-open",
    scope: "ai",
    stage: "early",
    title: "Gate or open?",
    scenario:
      "40,000 people have joined the waitlist in a week. The infrastructure can comfortably serve about 2,000. The founder wants to 'let everyone in and see what happens'.",
    shield: {
      task: "gating",
      ticked:
        "You planned waitlist gating, so cohorts, invite codes and a queue page are ready to go.",
      skipped:
        "There's no gating plan, so 'letting people in gradually' currently means someone editing a spreadsheet by hand.",
      skippedHit: { trust: -3 },
    },
    choices: [
      {
        id: "open",
        label: "Open up to everyone",
        cost: 8,
        effects: { audience: 12, hype: 6, trust: -8, bonus: -8 },
        outcome:
          "It stays up for 51 minutes. The status page becomes your most-visited URL. The inference bill arrives regardless.",
        rank: 3,
        take: "A first impression made of error pages is expensive to undo.",
      },
      {
        id: "gate",
        label: "Gate it: weekly cohorts, the right users first",
        effects: { hype: 4, audience: 2, trust: 5, bonus: 6 },
        outcome:
          "Invites go to the people most likely to use it properly, and they post what they build. Everyone else gets a number in a queue and, oddly, wants it more.",
        rank: 1,
        take: "Scarcity only works if the people inside are having a good time. Choose them carefully.",
        shielded: {
          effects: { hype: 7, audience: 5, trust: 6, bonus: 8 },
          outcome:
            "The queue page goes live in an hour. Invites go to the people most likely to use it properly, and they post what they build. Everyone else, oddly, wants it more.",
        },
      },
      {
        id: "paid-skip",
        label: "Gate it, and sell 'skip the queue' passes",
        effects: { budget: 10, hype: 2, trust: -7, bonus: -4 },
        outcome:
          "Some people pay. Rather more screenshot the price. 'Pay to beta test' is not the phrase you wanted trending.",
        rank: 2,
        take: "Charging for early access works when people already trust you. You're not there yet.",
      },
    ],
  },
  {
    id: "wrapper-thread",
    scope: "ai",
    stage: "any",
    title: "The wrapper thread",
    scenario:
      "A developer with a large following posts a thread calling your product 'a system prompt in a trench coat'. They've found the prompt. It's 400 words long and includes the phrase 'you are a world-class expert'.",
    choices: [
      {
        id: "clap",
        label: "Clap back",
        effects: { hype: 8, trust: -8, bonus: -7 },
        outcome:
          "Your reply gets ratioed by a meme of a trench coat. It is, in fairness, quite a good meme.",
        rank: 3,
        take: "You don't win an argument with someone who has receipts.",
      },
      {
        id: "own",
        label: "Own it: publish what's under the hood and what you add on top",
        effects: { hype: 3, trust: 8, bonus: 9 },
        outcome:
          "You publish the architecture, the evals and the boring parts. The developer replies 'fair'. In this industry that's a five-star review.",
        rank: 1,
        take: "Show, don't claim. If the value is real, the workings can stand daylight.",
      },
      {
        id: "ignore",
        label: "Ignore it and post a feature announcement",
        cost: 4,
        effects: { hype: 2, bonus: -5, trust: -2 },
        outcome: "The top reply to the feature announcement is the trench coat meme.",
        rank: 2,
        take: "Silence reads as confirmation. People fill the gap for you.",
      },
    ],
  },
  {
    id: "docs-stream",
    scope: "ai",
    stage: "mid",
    title: "Developers have arrived",
    scenario:
      "A well-known developer decides to build on your API, live on stream, to 3,000 viewers. They open the documentation.",
    shield: {
      task: "docs",
      ticked: "Your docs are written: a quickstart, working examples and an honest limits page.",
      skipped:
        "Docs never made the plan. The 'documentation' is a README and good intentions, and the stream spends eleven minutes guessing the auth header.",
      skippedHit: { bonus: -5, trust: -3 },
    },
    choices: [
      {
        id: "write",
        label: "Put the team on docs this week: quickstart, examples, limits",
        cost: 8,
        effects: { trust: 6, bonus: 9, hype: -3 },
        outcome:
          "A quickstart, six examples and a limits page in five days. The developer comes back for a second stream. This time it takes four minutes.",
        rank: 1,
        take: "For developers, the docs are the product page. They're also your most honest marketing.",
        shielded: {
          effects: { trust: 7, bonus: 9, hype: 5 },
          outcome:
            "The quickstart works first time, on stream. You polish two pages they stumbled on, and they ship a demo before the stream ends.",
        },
      },
      {
        id: "hoodie",
        label: "Send the developer a private walkthrough and a hoodie",
        cost: 3,
        effects: { hype: 3, trust: 1, bonus: -2 },
        outcome:
          "They're gracious about it. The next developer doesn't get a walkthrough, or a hoodie, and says so.",
        rank: 2,
        take: "Fixing it for one loud person isn't fixing it.",
      },
      {
        id: "chatbot",
        label: "Launch a chatbot that answers docs questions",
        effects: { hype: 4, bonus: -7, trust: -4 },
        outcome:
          "The chatbot confidently documents three endpoints that don't exist. Developers start building on them.",
        rank: 3,
        take: "Don't put a model in front of a gap in the truth. It will fill it.",
      },
    ],
  },
  {
    id: "the-bill",
    scope: "ai",
    stage: "late",
    title: "The bill",
    scenario:
      "The cloud invoice lands. Free-tier users are burning through compute at roughly nine times your estimate. One account has generated 14,000 images of the same horse.",
    choices: [
      {
        id: "cap",
        label: "Cap the free tier hard, effective today",
        effects: { budget: 8, trust: -7, audience: -5, hype: -2 },
        outcome:
          "Costs drop overnight. So does goodwill. The phrase 'rug pull' is used, incorrectly but loudly.",
        rank: 2,
        take: "Cutting costs is right. Doing it without warning spends trust you'll want on launch day.",
      },
      {
        id: "notice",
        label: "Announce limits with two weeks' notice and a fair paid tier",
        effects: { budget: 3, trust: 5, bonus: 4, audience: -2 },
        outcome:
          "You explain the maths in public. Most people nod. A few upgrade. The horse account upgrades to the top plan.",
        rank: 1,
        take: "People accept limits they understand. Explain why, and give them time.",
      },
      {
        id: "eat",
        label: "Eat the cost until after launch",
        cost: 18,
        effects: { audience: 6, hype: 4, trust: 2 },
        outcome:
          "Growth continues. So does the invoice. Finance has started copying in someone you've never met.",
        rank: 2,
        take: "Buying growth is a fair call if you can afford it. Check what's left for the month after launch.",
      },
    ],
  },
  {
    id: "benchmark",
    scope: "ai",
    stage: "any",
    title: "'Beats the leading model'",
    scenario:
      "The growth lead wants the launch headline to say you 'beat the leading model'. It's true on one benchmark, on one task, which you chose. Legal hasn't seen it. Legal is on holiday.",
    choices: [
      {
        id: "headline",
        label: "Run the headline",
        effects: { hype: 12, trust: -6, bonus: -10 },
        outcome:
          "It trends for a day. Then someone reruns the benchmark with the settings you left out. That trends for a week.",
        rank: 3,
        take: "A claim you have to defend is worse than a result people can check.",
      },
      {
        id: "evals",
        label: "Publish the evals in full, weak spots included, and lead with a real use case",
        cost: 4,
        effects: { hype: 3, trust: 8, bonus: 9 },
        outcome:
          "Less of a headline, more of a reference. People link to it when they argue about you, which is the best kind of marketing.",
        rank: 1,
        take: "Show, don't claim. Let people check it and they'll make the claim for you.",
      },
      {
        id: "stories",
        label: "Drop the numbers and lead with customer stories",
        effects: { trust: 3, bonus: 2, hype: -2 },
        outcome:
          "Safe and pleasant. The technical crowd asks where the evals are. You say 'soon'. You've said 'soon' before.",
        rank: 2,
        take: "Stories are good. In this market people also want the receipts.",
      },
    ],
  },

  // ───────────── Web3 protocol / token ─────────────
  {
    id: "vanity-trap",
    scope: "web3",
    stage: "early",
    title: "The vanity trap",
    scenario:
      "The account has 180,000 followers. The presale opens and 46 wallets take part. Most of the replies under your posts say 'gm' and nothing else, in suspiciously similar handwriting.",
    shield: {
      task: "kols",
      ticked:
        "Your KOL shortlist was picked for audience fit, so you already know where the real holders are.",
      skipped:
        "There was no KOL shortlist, so the reach you have was bought by follower count. It shows.",
      skippedHit: { bonus: -4 },
    },
    choices: [
      {
        id: "reach",
        label: "Buy more reach: a bigger KOL round and paid promotion",
        cost: 18,
        effects: { hype: 8, audience: 8, bonus: -6, trust: -3 },
        outcome:
          "The follower count passes 250,000. Wallets taking part: 51. The new followers have excellent profile pictures and no transaction history.",
        rank: 3,
        take: "If the audience you have isn't buying, a bigger version of it won't either.",
      },
      {
        id: "clean",
        label: "Clean up the list and go after the right holders, one by one",
        effects: { audience: -6, trust: 8, bonus: 11, hype: 2 },
        outcome:
          "You purge the bots, then find the people who actually hold and use things like this. The follower count drops by a third. Participation goes up eightfold.",
        rank: 1,
        take: "Followers aren't customers. Find the 500 people who'll actually act.",
        shielded: {
          effects: { audience: -3, trust: 9, bonus: 14, hype: 4 },
          outcome:
            "You purge the bots and work through your shortlist of creators whose audiences actually hold things. The follower count drops by a third. Participation goes up tenfold.",
        },
      },
      {
        id: "giveaway",
        label: "Run a giveaway",
        cost: 8,
        effects: { audience: 8, hype: 6, bonus: -8, trust: -2 },
        outcome:
          "12,000 entries in a day. The winner sells the prize in the same block. The other 11,999 have unfollowed by Friday.",
        rank: 2,
        take: "Giveaways attract people who like giveaways.",
      },
    ],
    rob: {
      did: "At KOLZ I designed and ran the marketing strategy for the presale and the token generation event, which brought in thousands of holders. I pick creators for relevance to the audience, not follower count.",
      href: KOLZ,
      source: "KOLZ",
    },
  },
  {
    id: "quiet-testnet",
    scope: "web3",
    stage: "early",
    title: "The quiet testnet",
    scenario:
      "The testnet is live and the announcement did well. A week on, daily active wallets: 212. The faucet gets more traffic than the app. The Discord keeps asking 'what do we actually do here?'",
    shield: {
      task: "community",
      ticked:
        "You set the community up early, with mods and channels, so there's somewhere for people to gather.",
      skipped:
        "There's no community groundwork, so there's nowhere to send people once they've clicked the faucet.",
      skippedHit: { bonus: -4 },
    },
    choices: [
      {
        id: "app",
        label: "Build an engagement app: quests, rewards, a reason to come back",
        cost: 12,
        effects: { audience: 10, bonus: 12, trust: 5, hype: 5 },
        outcome:
          "Quests give people a job: test this, report that, bring a friend. Daily actives climb for six straight weeks and the bug reports become strangely enthusiastic.",
        rank: 1,
        take: "Give people something to do, not just something to try.",
      },
      {
        id: "ads",
        label: "Run paid ads to the testnet",
        cost: 15,
        effects: { audience: 6, hype: 4, bonus: -4 },
        outcome:
          "Clicks arrive. They claim from the faucet, look around the empty room and leave. Cost per retained wallet: please don't ask.",
        rank: 2,
        take: "Ads can fill a room. They can't give anyone a reason to stay in it.",
      },
      {
        id: "wait",
        label: "Wait. Mainnet will bring the users",
        effects: { hype: -5, bonus: -6, audience: -2 },
        outcome:
          "You save the budget. The testnet stays quiet. Mainnet launches to the same 212 wallets, who are by now quite tired.",
        rank: 3,
        take: "Launches don't create communities. They reveal them.",
        later: {
          after: 2,
          text: "The testnet you left quiet stayed quiet. Someone has posted a screenshot of the empty dashboard and, with no community around to answer it, the screenshot is winning.",
          effects: { trust: -5 },
        },
      },
    ],
    rob: {
      did: "At Amulet I created and ran the AmuNation app, which was a major driver of community growth. We converted 86% of testnet users to mainnet.",
      href: AMULET,
      source: "Amulet",
    },
  },
  {
    id: "vanishing-kol",
    scope: "web3",
    stage: "mid",
    title: "The vanishing KOL",
    scenario:
      "You agreed six posts and a live session with a KOL. They delivered one post, with your ticker spelt wrong, and have gone dark. Their last message reads: 'ser, it's a poor market.'",
    shield: {
      task: "contracts",
      ticked:
        "You ticked 'KOL contracts with deliverables'. There are dates, deliverables and staged payments in writing, and only the first tranche has gone out.",
      skipped:
        "You skipped 'KOL contracts with deliverables'. They were paid in full, up front. There is a Telegram chat, a wallet address and a thumbs-up emoji.",
      skippedHit: { budget: -12, trust: -5 },
    },
    choices: [
      {
        id: "chase",
        label: "Chase them and hold them to the deal",
        effects: { trust: -2, hype: -1 },
        outcome:
          "You send firm messages into a chat marked 'last seen a long time ago'. The money has gone. The community notices the posts never came.",
        rank: 2,
        take: "Contract every KOL: deliverables, dates, payment in stages. Then chasing is a process, not a plea.",
        shielded: {
          effects: { budget: 5, trust: 5 },
          outcome:
            "You invoke the contract. The remaining tranches stay unpaid and part of the first comes back. Their manager apologises. There's a manager, it turns out.",
        },
      },
      {
        id: "smaller",
        label: "Move on: brief smaller creators whose audiences actually fit",
        cost: 8,
        effects: { audience: 6, trust: 5, bonus: 6, hype: 3 },
        outcome:
          "Five smaller creators, staged payments, deliverables in writing. Fewer impressions, far more people who click, read and stay.",
        rank: 1,
        take: "Contract every KOL, and pick them for fit. A small relevant audience outperforms a big indifferent one.",
      },
      {
        id: "callout",
        label: "Call them out publicly",
        effects: { hype: 8, trust: -6, bonus: -4 },
        outcome:
          "The thread does numbers. So does their reply, which includes your DMs. Other KOLs quietly raise their rates for you.",
        rank: 3,
        take: "A public fight makes you look like the risky counterparty.",
      },
    ],
  },
  {
    id: "audit-finding",
    scope: "web3",
    stage: "late",
    title: "The audit finding",
    scenario:
      "Ten days to launch. The auditors flag one medium-severity issue. The fix is small, but the re-audit takes two weeks. The dev lead says it's 'basically fine'. The auditors have not said that.",
    shield: {
      task: "audits",
      ticked:
        "You booked audits early, so there's a proper report, a working relationship and a re-audit slot.",
      skipped:
        "Audits weren't in the plan. This is a rushed review from whoever was available, and the report isn't even final.",
      skippedHit: { trust: -6 },
    },
    choices: [
      {
        id: "disclose",
        label: "Launch on time, disclosing the issue and the mitigation",
        effects: { hype: 4, trust: -3, bonus: 2 },
        outcome:
          "You publish the finding and the mitigation. The technical crowd respects it. Everyone else reads 'known vulnerability' and stops reading.",
        rank: 2,
        take: "Disclosure beats silence. But 'audited, with an asterisk' is a hard sell.",
      },
      {
        id: "delay",
        label: "Delay for the fix and the re-audit",
        cost: 5,
        effects: { hype: -8, trust: 10, bonus: 6 },
        outcome:
          "Two weeks of 'wen'. Then a clean report, pinned everywhere. By month two nobody remembers the delay. Everyone would have remembered the exploit.",
        rank: 1,
        take: "Product ready, marketing flexes. You can recover from a late launch. You can't recover from a drained contract.",
      },
      {
        id: "quiet",
        label: "Launch on time and say nothing",
        effects: { hype: 6, trust: -14, bonus: -10 },
        outcome:
          "It goes fine for nine days. On the tenth, a researcher posts a thread that begins 'So I was reading the contract…'",
        rank: 3,
        take: "A hidden issue is a crisis with a date you don't get to pick.",
      },
    ],
  },
  {
    id: "wen-listing",
    scope: "web3",
    stage: "late",
    title: "Wen listing",
    scenario:
      "A mid-tier exchange offers a launch-day listing, for a fee that would swallow most of what's left. Your Telegram has asked one question for three weeks: 'wen Binance'. It will not be Binance.",
    shield: {
      task: "listings",
      ticked:
        "You've had listing conversations going for weeks, so you have options and terms to compare.",
      skipped:
        "There's no listings groundwork, so this is the only offer on the table, and they know it.",
      skippedHit: { hype: -4 },
    },
    choices: [
      {
        id: "pay",
        label: "Pay the fee",
        cost: 22,
        effects: { hype: 10, audience: 8, trust: 2, bonus: 2 },
        outcome:
          "The listing goes live. Volume is real for a week. The treasury is now a rounding error with a logo.",
        rank: 2,
        take: "A listing buys access, not demand. Don't spend the post-launch budget on launch day.",
        shielded: {
          effects: { hype: 11, audience: 9, trust: 3, bonus: 3, budget: 6 },
          outcome:
            "With other offers in hand, you negotiate the fee down and get market-making support included. The listing goes live and volume holds for a fortnight.",
        },
      },
      {
        id: "dex",
        label: "Launch on a DEX with proper liquidity, and say so plainly",
        cost: 8,
        effects: { trust: 6, bonus: 6, hype: 2, audience: 2 },
        outcome:
          "You explain the plan: where to trade, why, and what comes next. 'Wen Binance' continues, but now other community members answer it for you.",
        rank: 1,
        take: "A clear plan settles a community faster than a logo does.",
      },
      {
        id: "stall",
        label: "Stall: 'exciting announcements soon'",
        effects: { hype: 3, trust: -7, bonus: -6 },
        outcome:
          "'Soon' buys four days. On the fifth, someone builds a bot that counts the days since 'soon'.",
        rank: 3,
        take: "Vague promises are a loan against trust, due at the worst moment.",
      },
    ],
  },
  {
    id: "farmers",
    scope: "web3",
    stage: "any",
    title: "The farmers",
    scenario:
      "The testnet numbers are in: 26,000 wallets. The data lead has a second slide. About 23,000 of them behave identically, at three-second intervals, in what appears to be the work of one very committed individual.",
    choices: [
      {
        id: "announce",
        label: "Announce 26,000 wallets",
        effects: { hype: 10, audience: 6, trust: -8, bonus: -8 },
        outcome:
          "A lovely headline. At mainnet, 23,000 'users' claim, sell and vanish within the hour. The chart is a ski slope.",
        rank: 3,
        take: "A number with the farmers in it tells you nothing about who'll be there at mainnet.",
      },
      {
        id: "exclude",
        label: "Exclude the farmers and report the real number",
        effects: { hype: -4, trust: 9, bonus: 9 },
        outcome:
          "'3,000 real wallets' is a smaller post. It's also one you can repeat at mainnet without wincing. Serious partners notice which kind of team you are.",
        rank: 1,
        take: "Count the people who are really there. The smaller honest number is the one that compounds.",
      },
      {
        id: "filter",
        label: "Keep the headline, but filter the farmers out of rewards",
        cost: 6,
        effects: { hype: 6, audience: 3, trust: -3, bonus: 2 },
        outcome:
          "You get the headline and dodge the dump. The farmers work out what happened and become your most dedicated critics.",
        rank: 2,
        take: "Workable, but your launch story now rests on a number you know isn't real.",
      },
    ],
    rob: {
      did: "At RealFi our testnet target was 2,000 activated wallets. We finished on 3,195, with 23,591 farming wallets excluded from the count. Leaving the farmers in would have made a far bigger headline, and it would have told us nothing about who'd still be around at mainnet.",
      href: REALFI,
      source: "RealFi",
    },
  },
];

const BY_ID = new Map(EVENTS.map((event) => [event.id, event]));

export function getEvent(id: string): GameEvent {
  const event = BY_ID.get(id);
  if (!event) throw new Error(`Unknown event: ${id}`);
  return event;
}

export function eventsFor(type: LaunchType): GameEvent[] {
  return EVENTS.filter((event) => event.scope === "all" || event.scope === type);
}

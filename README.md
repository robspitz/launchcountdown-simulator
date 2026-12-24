# Launch Countdown

Build v1 of "Launch Countdown, by Rob Spitz": a launch checklist planner with a launch simulation game built in. It's a portfolio piece for Rob's job search, so it should show real launch expertise. Tone: smart with a wink. Real strategy, dry humour in events and verdicts.

Style: match Rob's portfolio site, robspitz.com. Mobile-first, since most people will open it from a shared link. Include "by Rob Spitz" with a link to robspitz.com. Single page app: no logins, no database, no AI.

1. SETUP
- Launch type: SaaS / app, AI product, or Web3 protocol / token.
- Countdown length: 4, 6 or 8 weeks (default 6).
- Budget band (bootstrapped / modest / well-funded) and starting audience (none / small / established). These must matter: they set the starting meters and which choices you can afford.

2. COUNTDOWN PLAN
- A week-by-week checklist based on type and length. Shared tasks for every type (positioning, launch assets, press/partner outreach, launch-day run sheet, "Product and engineering sign-off") plus tasks for each type. SaaS: beta waitlist, Product Hunt, onboarding, pricing page. AI: demo video, honest capability story, waitlist gating, docs. Web3: community, KOLs, "KOL contracts with deliverables", audits, tokenomics messaging, listings.
- Tasks can be ticked, copied or downloaded.
- A "Run this launch" button starts the game. The checklist must not block the game: offer "use my picks" or "go in blind".

3. LAUNCH SIM
- One round per week of the countdown (4, 6 or 8 rounds). Each round brings a scenario and 2–3 choices.
- Meters: Hype, Audience, Trust, Budget, plus one bonus meter per type: Activation (SaaS), Credibility (AI, hype vs. reality), Community health (Web3).
- Events drawn at random from a pool: about 8 shared events plus 6 per type (about 26 in total), all sharply written. Every choice is a real trade-off with an upside and a cost; the smart choice shouldn't always be obvious.
- Ticked checklist items protect you or give small bonuses. Skipped items come back as trouble later.
- One late event lands after launch day and punishes players who spent everything on the day.
- Events based on Rob's real stories (keep colleagues unnamed: "a small team", "the BD lead"):
  - The vanity trap (KOLZ): the follower count looks huge but nobody buys. Buy more reach, clean up and target the right holders, or run a giveaway? Rob's take: "Followers aren't customers. Find the 500 people who'll actually act."
  - The small team that ships: hire an agency, or pull together a small team of doers? The small team wins on speed. (At KOLZ, Rob and two others turned a failing product into a successful TGE in three weeks.)
  - The testnet app (Amulet): the testnet is live but quiet. Add an engagement app with quests and rewards, run paid ads, or wait? Rob's take: "Give people something to do, not just something to try." (The AmuNation app drove 45,000 testnet participants and 86% testnet-to-mainnet conversion.)
  - The vanishing KOL: a KOL takes payment and goes dark ("it's a poor market"). If "KOL contracts with deliverables" was ticked you're protected; otherwise you lose budget and trust.
  - Localising: most of your community speaks one language. Do you localise?
  - Sell what sells (Swyg): BD says the product isn't selling. Pivot the offer, push harder, or ignore it? Rob's take: "Listen to the person closest to the customer." (Rob proposed moving to selling candidates, and a supportive CEO backed it.)
  - Launch-day clash (Ito on Product Hunt): a giant launches the same day. Delay, go anyway with targeted outreach, or go anyway and hope? Targeted outreach wins, with a bonus for beating the odds. (Rob used AI browser agents for LinkedIn outreach to get reviews and upvotes, and hit top 5 on the day OpenAI launched a browser.)
  - AI demo vs. reality: a viral demo, then users find it can't do what was shown.
  - AI waitlist hype: gate access to build demand, or open up and risk overload?
  - Product isn't ready: launch day arrives and product isn't ready (all types).

4. LAUNCH REPORT CARD
- Grades for each meter, a verdict title (e.g. "Launched to your mum and two bots", "Wrapper exposed", "Rugged by your own Discord"), the best and worst calls with Rob's reasoning, and "What Rob did" notes where an event comes from his stories.
- Rob's rules in the debrief: Contract every KOL. Followers aren't customers. Product ready, marketing flexes. Give the community a job. Show, don't claim.
- Closing line on every report card: "Launch day isn't the finish line. It's the starting gun."
- A light call to action: "Planning a real launch? Rob's done this for real", linking to robspitz.com.
- A share card built and downloaded in the browser, sized for X and LinkedIn, plus a good fixed link-preview image.

"What Rob did" must be strictly accurate to the attached career file (robspitz.md), worded as Rob would say it in an interview.

Metric to watch: completed plays that click through to robspitz.com.

Leave for later: saving progress, leaderboards, AI-written events, a custom domain.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://launchcountdown-simulator.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/e2baebce-f128-4f44-bc27-f9a321751a7e).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

# Launch Countdown - Plan the launch. Then try to survive it.

A launch checklist planner with a simulation game inside.

**Live demo:** https://launch.robspitz.com

[![Launch Countdown screenshot](https://launch.robspitz.com/__l5e/assets-v1/5dafa31a-2e1f-4369-9a38-070e7a44ab5a/launch-countdown-og.png)](https://launch.robspitz.com)

Pick what you are launching - a SaaS app, an AI product or a Web3 protocol - set a 4, 6 or 8 week countdown, budget and starting audience, and get a week-by-week checklist tailored to that launch. Then run it through a simulation of everything that goes wrong on real launches: influencers going quiet, features slipping, competitors announcing the week before you. Your checklist choices affect how the simulation plays out. It takes about five minutes and you get a report card, including your launch personality.

## Why I built it

Product launches and go-to-market are what I do - RealFi from testnet to mainnet with $5.6M deposited in month one, Amulet's community grown from zero to 150k+. Every launch plan looks clean in a spreadsheet. The interesting part is what happens when things start going wrong, and whether the decisions you made in week two save you in week six. Launch Countdown turns that judgement into something you can play.

It also produces a downloadable GTM launch playbook PDF - task owners, done-when criteria, a T-24h to T+12h run sheet and red flags - so the game turns into a plan a team can actually use.

Part of Rob Spitz Labs - more at [robspitz.com](https://robspitz.com). See also [Worth It](https://worthit.robspitz.com) and [Growth Leak](https://growthleak.robspitz.com).

## Stack

- TypeScript and React
- Built with [Lovable](https://lovable.dev)

## Run it locally

You need Node.js and npm.

```sh
npm i
npm run dev
```

## A note on syncing

This repo syncs two-way with Lovable. Changes made in the Lovable editor are committed here, and pushes to `main` on GitHub sync back into Lovable.

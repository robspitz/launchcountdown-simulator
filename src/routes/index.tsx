import { useEffect, useState } from "react";
import { createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";
import { ReportScreen } from "@/components/launch/ReportScreen";
import { PlanScreen } from "@/components/launch/PlanScreen";
import { SetupScreen } from "@/components/launch/SetupScreen";
import { SimScreen } from "@/components/launch/SimScreen";
import { RobLink } from "@/components/launch/ui";
import { createPlay, randomSetup, type Play } from "@/game/engine";
import { defaultLaunchDate } from "@/game/playbook";
import { buildReport } from "@/game/report";
import type { Setup } from "@/game/types";
import { getSiteOrigin } from "@/lib/site.functions";
import ogImage from "@/assets/launch-countdown-og.png.asset.json";

const TITLE = "Launch Countdown - Plan the launch. Then try to survive it.";
// The setup screen's subheading.
const DESCRIPTION =
  "Get a week-by-week countdown checklist for your launch, then run it through a simulation of everything that goes wrong on real ones. It takes about five minutes. You get a report card.";

export const Route = createFileRoute("/")({
  loader: () => getSiteOrigin(),
  head: ({ loaderData }) => {
    const image = loaderData ? `${loaderData.origin}${ogImage.url}` : undefined;
    return {
      meta: [
        { title: TITLE },
        { name: "description", content: DESCRIPTION },
        { property: "og:title", content: TITLE },
        { property: "og:description", content: DESCRIPTION },
        { property: "og:type", content: "website" },
        { property: "og:site_name", content: "Launch Countdown, by Rob Spitz" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: TITLE },
        { name: "twitter:description", content: DESCRIPTION },
        ...(image
          ? [
              { property: "og:image", content: image },
              { property: "og:image:width", content: "1200" },
              { property: "og:image:height", content: "630" },
              { property: "og:image:alt", content: TITLE },
              { name: "twitter:image", content: image },
            ]
          : []),
      ],
    };
  },
  component: Index,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <p className="p-8 text-center text-muted-foreground">
      This page didn't load. {error instanceof Error ? error.message : "Please try again."}
    </p>
  ),
  notFoundComponent: () => <p className="p-8 text-center text-muted-foreground">Page not found.</p>,
});

type Phase = "setup" | "plan" | "sim" | "report";

const DEFAULT_SETUP: Setup = { type: "saas", weeks: 6, budget: "modest", audience: "small" };

function Index() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [setup, setSetup] = useState<Setup>(DEFAULT_SETUP);
  const [ticked, setTicked] = useState<string[]>([]);
  const [play, setPlay] = useState<Play | null>(null);
  const [mode, setMode] = useState<"picks" | "blind">("picks");
  // Set on the way to the plan; the player's own date wins once they pick one.
  const [today, setToday] = useState("");
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const launchDate = pickedDate ?? (today ? defaultLaunchDate(today, setup.weeks) : "");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [phase, play?.seed]);

  const run = (next: "picks" | "blind") => {
    setMode(next);
    setPlay(createPlay(setup, next === "picks" ? ticked : [], Date.now()));
    setPhase("sim");
  };

  const surprise = () => {
    const seed = Date.now();
    const drawn = randomSetup(seed);
    setSetup(drawn);
    // Ticks belong to the launch they were made for.
    setTicked([]);
    setToday(new Date().toLocaleDateString("en-CA"));
    setMode("blind");
    setPlay(createPlay(drawn, [], seed));
    setPhase("sim");
  };

  const finish = (finished: Play) => {
    setPlay(finished);
    setPhase("report");
    window.__lovableEvents?.track?.("project.play_completed", {
      launch_type: finished.setup.type,
      weeks: finished.setup.weeks,
      grade: buildReport(finished).overall,
      went_in_blind: finished.ticked.length === 0,
    });
  };

  const completed = phase === "report";

  return (
    <div className="relative isolate min-h-screen bg-background">
      <div aria-hidden="true" className="site-grid pointer-events-none fixed inset-0 -z-10" />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-40 -left-40 -z-10 size-[30rem] rounded-full bg-primary/15 blur-3xl"
      />
      <div aria-hidden="true" className="site-noise pointer-events-none fixed inset-0 z-40" />

      <header className="fixed inset-x-0 top-0 z-30 border-b border-border bg-background/75 backdrop-blur-md">
        <div className="mx-auto grid h-14 max-w-2xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5">
          <button
            type="button"
            onClick={() => setPhase("setup")}
            className="flex min-h-11 min-w-0 items-center gap-2.5 text-left"
            aria-label="Launch Countdown: back to the start"
          >
            <img src="/favicon.svg" alt="" width={24} height={24} className="size-6 shrink-0" />
            <span className="truncate font-display text-sm font-bold tracking-[0.16em]">
              LAUNCH COUNTDOWN
            </span>
          </button>
          <RobLink
            placement="header"
            completed={completed}
            className="inline-flex min-h-11 items-center whitespace-nowrap text-sm text-muted-foreground underline decoration-primary/50 underline-offset-4 hover:text-primary"
          >
            by Rob Spitz
          </RobLink>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-5 pb-16 pt-24">
        {phase === "setup" && (
          <SetupScreen
            setup={setup}
            onChange={setSetup}
            onSurprise={surprise}
            onContinue={() => {
              setToday(new Date().toLocaleDateString("en-CA"));
              setPhase("plan");
            }}
          />
        )}
        {phase === "plan" && (
          <PlanScreen
            setup={setup}
            ticked={ticked}
            onTickedChange={setTicked}
            launchDate={launchDate}
            onLaunchDateChange={setPickedDate}
            onBack={() => setPhase("setup")}
            onRun={run}
          />
        )}
        {phase === "sim" && play && <SimScreen key={play.seed} initial={play} onFinish={finish} />}
        {phase === "report" && play && (
          <ReportScreen
            play={play}
            ticked={ticked}
            launchDate={launchDate}
            onAgain={() => run(mode)}
            onStartOver={() => setPhase("setup")}
          />
        )}
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-2xl px-5 py-8 text-sm text-muted-foreground">
          <p>Launch Countdown is a game. The launches in it are made up; the lessons aren't.</p>
          <div className="mt-6 border-t border-border pt-6">
            <RobLink
              placement="footer"
              completed={completed}
              className="inline-flex min-h-11 items-center text-foreground underline decoration-primary/50 underline-offset-4 hover:text-primary"
            >
              Built by Rob Spitz <span className="mx-2 text-muted-foreground">|</span> Rob Spitz
              Labs
            </RobLink>
            <p className="mt-2 leading-relaxed">Plan the launch. Then try to survive it.</p>
            <nav
              aria-label="More from Rob Spitz Labs"
              className="mt-3 flex flex-wrap gap-x-5 gap-y-1"
            >
              <a
                href="https://growthleak.robspitz.com"
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-11 items-center underline decoration-primary/50 underline-offset-4 hover:text-primary"
              >
                Growth Leak
              </a>
              <a
                href="https://worthit.robspitz.com"
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-11 items-center underline decoration-primary/50 underline-offset-4 hover:text-primary"
              >
                Worth It?
              </a>
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
}

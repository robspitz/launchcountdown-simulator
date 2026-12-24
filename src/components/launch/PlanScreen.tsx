import { useState } from "react";
import { ArrowLeft, Check, Copy, Rocket } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TYPE_LABEL, buildPlan, planAsText } from "@/game/engine";
import { tasksFor } from "@/game/tasks";
import type { Setup } from "@/game/types";
import { Input } from "@/components/ui/input";
import { PlaybookButton } from "./PlaybookButton";
import { Eyebrow } from "./ui";

export function PlanScreen({
  setup,
  ticked,
  onTickedChange,
  launchDate,
  onLaunchDateChange,
  onBack,
  onRun,
}: {
  setup: Setup;
  ticked: string[];
  onTickedChange: (ticked: string[]) => void;
  launchDate: string;
  onLaunchDateChange: (date: string) => void;
  onBack: () => void;
  onRun: (mode: "picks" | "blind") => void;
}) {
  const [copied, setCopied] = useState(false);
  const [asking, setAsking] = useState(false);
  const plan = buildPlan(setup);
  const all = tasksFor(setup.type);
  const done = new Set(ticked);

  const toggle = (id: string) =>
    onTickedChange(done.has(id) ? ticked.filter((t) => t !== id) : [...ticked, id]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(planAsText(setup, ticked));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="pb-28">
      {/* The rise animation stays off the wrapper: an animated ancestor would un-stick the fixed bar. */}
      <div className="animate-rise">
        <button
          type="button"
          onClick={onBack}
          className="chain-label inline-flex min-h-11 items-center gap-2 text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Change setup
        </button>
        <Eyebrow className="mt-4">
          {TYPE_LABEL[setup.type]} · {setup.weeks} weeks
        </Eyebrow>
        <h1 className="headline mt-4 text-[clamp(2rem,7vw,3.25rem)]">Your countdown plan</h1>
        <p className="mt-4 max-w-xl leading-relaxed text-foreground/85">
          Tick what you'd actually do. In the simulation, ticked items protect you or give you a
          small head start. Skipped ones come back later, usually at a bad moment.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
          <p className="font-mono text-sm tabular-nums text-muted-foreground" aria-live="polite">
            {ticked.length} of {all.length} ticked
          </p>
          <button
            type="button"
            onClick={() => onTickedChange(ticked.length === all.length ? [] : all.map((t) => t.id))}
            className="min-h-11 text-sm text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
          >
            {ticked.length === all.length ? "Clear all" : "Tick everything"}
          </button>
        </div>

        <ol className="mt-4 space-y-4">
          {plan.map((week) => (
            <li key={week.week} className="rounded-md border border-border bg-card">
              <div className="flex items-baseline justify-between gap-3 border-b border-border px-4 py-3">
                <h2 className="font-display text-base font-semibold">Week {week.week}</h2>
                <span className="chain-label text-primary">{week.label}</span>
              </div>
              {week.tasks.length === 0 ? (
                <p className="px-4 py-4 text-sm text-muted-foreground">
                  Catch-up week. You'll need it.
                </p>
              ) : (
                <ul className="divide-y divide-border">
                  {week.tasks.map((task) => (
                    <li key={task.id}>
                      <label className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)] gap-3 px-4 py-3.5">
                        <Checkbox
                          checked={done.has(task.id)}
                          onCheckedChange={() => toggle(task.id)}
                          className="mt-0.5 size-5"
                        />
                        <span className="min-w-0">
                          <span className="block font-medium leading-snug">{task.title}</span>
                          <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                            {task.why}
                          </span>
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>

        <section className="mt-6 rounded-md border border-primary/50 bg-primary/5 p-5">
          <p className="chain-label text-primary">Take it with you</p>
          <h2 className="mt-2 font-display text-xl font-semibold">GTM Launch Playbook</h2>
          <p className="mt-2 text-sm leading-relaxed text-foreground/85">
            This plan as a PDF you can use for real: owners, priorities and a "done when" line for
            every task, a launch-day run sheet, a day 31 plan, three numbers to track and the red
            flags to watch. Your ticks come with it.
          </p>
          <label htmlFor="launch-date" className="chain-label mt-5 block text-muted-foreground">
            Launch date
          </label>
          <Input
            id="launch-date"
            type="date"
            value={launchDate}
            onChange={(event) => {
              if (event.target.value) onLaunchDateChange(event.target.value);
            }}
            className="mt-2 h-12 w-full text-base sm:w-56"
          />
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <PlaybookButton
              setup={setup}
              ticked={ticked}
              launchDate={launchDate}
              placement="plan"
              label="Download playbook PDF"
              className="btn-primary w-full"
            />
            <button type="button" onClick={copy} className="btn-outline">
              {copied ? (
                <Check className="size-4" aria-hidden="true" />
              ) : (
                <Copy className="size-4" aria-hidden="true" />
              )}
              {copied ? "Copied" : "Copy checklist as text"}
            </button>
          </div>
        </section>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto max-w-2xl px-5 py-3">
          <button type="button" className="btn-primary w-full" onClick={() => setAsking(true)}>
            <Rocket className="size-4" aria-hidden="true" />
            Run this launch
          </button>
        </div>
      </div>

      <Dialog open={asking} onOpenChange={setAsking}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">How do you want to go in?</DialogTitle>
            <DialogDescription>
              {setup.weeks} rounds, one per week, then one more after launch day. The checklist is
              optional. The consequences aren't.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <button type="button" className="btn-primary" onClick={() => onRun("picks")}>
              Use my picks ({ticked.length} ticked)
            </button>
            <button type="button" className="btn-outline" onClick={() => onRun("blind")}>
              Go in blind
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { ArrowRight, CircleAlert, History, Lock, ShieldCheck, TriangleAlert } from "lucide-react";
import {
  AUDIENCE_LABEL,
  BONUS_METER,
  BUDGET_LABEL,
  TYPE_LABEL,
  choiceViews,
  dueNow,
  choose,
  currentEvent,
  isOver,
  isShielded,
  roundLabel,
  type Play,
  type Turn,
} from "@/game/engine";
import { getEvent } from "@/game/events";
import type { Effects } from "@/game/types";
import { cn } from "@/lib/utils";
import { EffectChips, MeterRow, type MeterLabels } from "./ui";

function hasEffects(effects: Effects) {
  return Object.values(effects).some((value) => value !== 0);
}

export function SimScreen({
  initial,
  onFinish,
}: {
  initial: Play;
  onFinish: (play: Play) => void;
}) {
  const [play, setPlay] = useState(initial);
  const [resolved, setResolved] = useState<Turn | null>(null);
  const top = useRef<HTMLDivElement>(null);

  const round = resolved ? play.round - 1 : play.round;
  const event = resolved ? getEvent(resolved.eventId) : currentEvent(play);

  useEffect(() => {
    top.current?.scrollIntoView({ block: "start" });
  }, [round]);

  const labels: MeterLabels = {
    hype: "Hype",
    audience: "Audience",
    trust: "Trust",
    budget: "Budget",
    bonus: BONUS_METER[play.setup.type].short,
  };

  if (!event) return null;

  const weeks = play.setup.weeks;
  const total = play.deck.length;
  const shielded = resolved ? resolved.shielded : isShielded(play, event);
  const views = resolved ? [] : choiceViews(play, event);
  const brokeNow = !resolved && event.broke && play.meters.budget < event.broke.below;
  const broke = resolved?.brokeHit ?? (brokeNow ? event.broke : undefined);
  const delayed = resolved ? (resolved.delayed ?? []) : dueNow(play);
  const picked = resolved ? event.choices.find((c) => c.id === resolved.choiceId) : undefined;

  const nextLabel = isOver(play)
    ? "See your report card"
    : play.round === weeks - 1
      ? "On to launch day"
      : play.round === weeks
        ? "One month later"
        : "Next week";

  return (
    <div>
      <div ref={top} className="scroll-mt-20" />
      <div className="sticky top-14 z-20 -mx-5 border-b border-border bg-background/90 px-5 py-3 backdrop-blur-md">
        <MeterRow meters={play.meters} labels={labels} compact />
      </div>

      <div key={`${round}-${resolved ? "after" : "before"}`} className="animate-rise pt-6">
        <div className="flex items-center justify-between gap-3">
          <p className="chain-label text-primary">{roundLabel(play, round)}</p>
          <p className="font-mono text-xs tabular-nums text-muted-foreground">
            {round + 1}/{total}
          </p>
        </div>
        <div className="mt-2 flex gap-1" aria-hidden="true">
          {play.deck.map((id, index) => (
            <span
              key={id}
              className={cn("h-1 flex-1 rounded-full", index <= round ? "bg-primary" : "bg-muted")}
            />
          ))}
        </div>

        {round === 0 && !resolved && (
          <div className="mt-5 rounded-md border border-border bg-card p-4 text-sm">
            <p className="mb-2 font-mono text-xs uppercase tracking-wider text-primary">
              {TYPE_LABEL[play.setup.type]} · {weeks} weeks · {BUDGET_LABEL[play.setup.budget]} ·{" "}
              {AUDIENCE_LABEL[play.setup.audience]}
            </p>
            {play.ticked.length === 0 ? (
              <p className="text-muted-foreground">
                <span className="font-medium text-foreground">Going in blind.</span> No prep, no
                head start, no safety net. Bold.
              </p>
            ) : (
              <>
                <p className="text-muted-foreground">
                  <span className="font-medium text-foreground">
                    Your prep: {play.ticked.length} checklist{" "}
                    {play.ticked.length === 1 ? "item" : "items"} ticked.
                  </span>{" "}
                  Head start:
                </p>
                <div className="mt-2">
                  <EffectChips effects={play.prep} labels={labels} />
                </div>
              </>
            )}
          </div>
        )}

        <h1 className="headline mt-6 text-[clamp(1.75rem,6.5vw,2.75rem)]">{event.title}</h1>
        <p className="mt-4 text-base leading-relaxed text-foreground/90 sm:text-lg">
          {event.scenario}
        </p>

        {event.shield && shielded !== null && (
          <div
            className={cn(
              "mt-5 grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-md border p-4 text-sm",
              shielded ? "border-good/40 bg-good/5" : "border-warn/40 bg-warn/5",
            )}
          >
            {shielded ? (
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-good" aria-hidden="true" />
            ) : (
              <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden="true" />
            )}
            <div className="min-w-0 space-y-2">
              <p className="leading-relaxed">
                <span className="font-medium">{shielded ? "Your prep paid off. " : "Skipped prep. "}</span>
                {shielded ? event.shield.ticked : event.shield.skipped}
              </p>
              {!shielded && event.shield.skippedHit && (
                <EffectChips effects={event.shield.skippedHit} labels={labels} />
              )}
            </div>
          </div>
        )}

        {delayed.map((item) => (
          <div
            key={`${item.eventId}-${item.choiceId}`}
            className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-md border border-warn/40 bg-warn/5 p-4 text-sm"
          >
            <History className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden="true" />
            <div className="min-w-0 space-y-2">
              <p className="leading-relaxed">
                <span className="font-medium">An earlier call catches up with you. </span>
                {item.text}
              </p>
              <EffectChips effects={item.effects} labels={labels} />
            </div>
          </div>
        ))}

        {broke && (
          <div className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-md border border-destructive/40 bg-destructive/5 p-4 text-sm">
            <CircleAlert className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
            <div className="min-w-0 space-y-2">
              <p className="leading-relaxed">{broke.text}</p>
              <EffectChips effects={broke.effects} labels={labels} />
            </div>
          </div>
        )}

        {!resolved && (
          <div className="mt-6 space-y-3">
            <p className="chain-label text-muted-foreground">Your call</p>
            {views.map((view) => (
              <button
                key={view.choice.id}
                type="button"
                disabled={!view.affordable}
                onClick={() => {
                  const next = choose(play, view.choice.id);
                  setPlay(next);
                  setResolved(next.history.at(-1) ?? null);
                }}
                className={cn(
                  "block w-full rounded-md border px-4 py-4 text-left transition-colors",
                  view.affordable
                    ? "border-border bg-card hover:border-primary hover:bg-primary/5"
                    : "cursor-not-allowed border-border bg-card/50 opacity-60",
                )}
              >
                <span className="block font-medium leading-snug">{view.choice.label}</span>
                <span className="mt-2 flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                  {!view.affordable && <Lock className="size-3" aria-hidden="true" />}
                  {view.cost === 0
                    ? "No budget needed"
                    : view.affordable
                      ? `Costs ${view.cost} budget`
                      : `Can't afford it: needs ${view.cost} budget`}
                </span>
              </button>
            ))}
          </div>
        )}

        {resolved && picked && (
          <div className="mt-6 space-y-3">
            <section className="rounded-md border border-primary/50 bg-card p-5">
              <p className="chain-label text-muted-foreground">You chose</p>
              <p className="mt-1 font-medium leading-snug">{picked.label}</p>
              <p className="mt-4 leading-relaxed text-foreground/90">{resolved.outcome}</p>
              <div className="mt-4">
                {hasEffects(resolved.applied) ? (
                  <EffectChips effects={resolved.applied} labels={labels} />
                ) : (
                  <p className="font-mono text-xs text-muted-foreground">No change to your meters</p>
                )}
              </div>
            </section>

            {resolved.comeback && (
              <section className="rounded-md border border-warn/40 bg-warn/5 p-5">
                <p className="chain-label text-warn">Meanwhile, something you skipped</p>
                <p className="mt-2 leading-relaxed text-foreground/90">{resolved.comeback.text}</p>
                <div className="mt-3">
                  <EffectChips effects={resolved.comeback.effects} labels={labels} />
                </div>
              </section>
            )}

            <button
              type="button"
              className="btn-primary w-full"
              onClick={() => {
                if (isOver(play)) onFinish(play);
                else setResolved(null);
              }}
            >
              {nextLabel}
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

import type { ReactNode } from "react";
import { robLink } from "@/game/links";
import { METER_KEYS, type Effects, type MeterKey, type Meters } from "@/game/types";
import { cn } from "@/lib/utils";

const BAR: Record<MeterKey, string> = {
  hype: "bg-meter-hype",
  audience: "bg-meter-audience",
  trust: "bg-meter-trust",
  budget: "bg-meter-budget",
  bonus: "bg-meter-bonus",
};

export type MeterLabels = Record<MeterKey, string>;

/** Link to robspitz.com. Every click is counted, with whether the player had finished a play. */
export function RobLink({
  placement,
  href,
  completed,
  className,
  children,
}: {
  placement: string;
  href?: string;
  completed: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href ?? robLink(placement)}
      target="_blank"
      rel="noopener"
      className={className}
      onClick={() =>
        window.__lovableEvents?.track?.("project.rob_site_clicked", {
          placement,
          completed_play: completed,
        })
      }
    >
      {children}
    </a>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("chain-label flex items-center gap-3 text-primary", className)}>
      <span aria-hidden="true" className="h-px w-8 shrink-0 bg-primary" />
      <span>{children}</span>
    </p>
  );
}

export function MeterRow({
  meters,
  labels,
  compact = false,
}: {
  meters: Meters;
  labels: MeterLabels;
  compact?: boolean;
}) {
  return (
    <dl className={cn("grid grid-cols-5", compact ? "gap-2" : "gap-3")}>
      {METER_KEYS.map((key) => (
        <div key={key} className="min-w-0">
          <dt className="truncate font-mono text-[0.625rem] uppercase tracking-wider text-muted-foreground">
            {labels[key]}
          </dt>
          <dd className={cn("font-display font-semibold tabular-nums", compact ? "text-base" : "text-xl")}>
            {meters[key]}
          </dd>
          <div
            className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted"
            role="meter"
            aria-label={labels[key]}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={meters[key]}
          >
            <div
              className={cn("h-full rounded-full transition-[width] duration-500", BAR[key])}
              style={{ width: `${meters[key]}%` }}
            />
          </div>
        </div>
      ))}
    </dl>
  );
}

export function EffectChips({ effects, labels }: { effects: Effects; labels: MeterLabels }) {
  const entries = METER_KEYS.flatMap((key) => {
    const value = effects[key];
    return value ? [{ key, value }] : [];
  });
  if (entries.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {entries.map(({ key, value }) => (
        <li
          key={key}
          className={cn(
            "rounded-sm border px-2 py-0.5 font-mono text-xs tabular-nums",
            value > 0 ? "border-good/40 text-good" : "border-destructive/40 text-destructive",
          )}
        >
          {value > 0 ? "+" : "−"}
          {Math.abs(value)} {labels[key]}
        </li>
      ))}
    </ul>
  );
}

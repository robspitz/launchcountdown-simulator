import { ArrowRight, Shuffle } from "lucide-react";
import { BONUS_METER, startingMeters } from "@/game/engine";
import type { AudienceBand, BudgetBand, LaunchType, Setup, Weeks } from "@/game/types";
import { cn } from "@/lib/utils";
import { Eyebrow, MeterRow, RobLink, type MeterLabels } from "./ui";

interface Option<T> {
  value: T;
  label: string;
  note: string;
}

const TYPES: Option<LaunchType>[] = [
  { value: "saas", label: "SaaS / app", note: "Waitlists, onboarding, Product Hunt" },
  { value: "ai", label: "AI product", note: "Demos, docs, hype versus reality" },
  { value: "web3", label: "Web3 protocol / token", note: "Community, KOLs, audits, listings" },
];
const WEEKS: Option<Weeks>[] = [
  { value: 4, label: "4 weeks", note: "Tight" },
  { value: 6, label: "6 weeks", note: "Sensible" },
  { value: 8, label: "8 weeks", note: "Luxury" },
];
const BUDGETS: Option<BudgetBand>[] = [
  { value: "bootstrapped", label: "Bootstrapped", note: "Favours and a company card with a limit" },
  { value: "modest", label: "Modest", note: "Enough for two good decisions" },
  { value: "funded", label: "Well-funded", note: "Enough for several bad ones" },
];
const AUDIENCES: Option<AudienceBand>[] = [
  { value: "none", label: "None", note: "Your mum is supportive" },
  { value: "small", label: "Small", note: "A few hundred who'd notice" },
  { value: "established", label: "Established", note: "People are already waiting" },
];

function Group<T extends string | number>({
  legend,
  options,
  value,
  onChange,
  columns,
}: {
  legend: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  columns: string;
}) {
  return (
    <fieldset>
      <legend className="chain-label text-muted-foreground">{legend}</legend>
      <div className={cn("mt-3 grid auto-rows-fr gap-2", columns)}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(option.value)}
              className={cn(
                "flex h-full min-h-14 flex-col justify-start rounded-md border px-4 py-3 text-left transition-colors",
                selected
                  ? "border-primary bg-primary/10 shadow-[inset_0_0_0_1px_var(--primary)]"
                  : "border-border bg-card hover:border-foreground/40",
              )}
            >
              <span className="block font-display text-base font-semibold">{option.label}</span>
              <span className="mt-0.5 block text-sm text-muted-foreground">{option.note}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function SetupScreen({
  setup,
  onChange,
  onContinue,
  onSurprise,
}: {
  setup: Setup;
  onChange: (setup: Setup) => void;
  onContinue: () => void;
  /** Randomises all four answers and goes straight into the game. */
  onSurprise: () => void;
}) {
  const labels: MeterLabels = {
    hype: "Hype",
    audience: "Audience",
    trust: "Trust",
    budget: "Budget",
    bonus: BONUS_METER[setup.type].short,
  };
  return (
    <div className="animate-rise">
      <Eyebrow>A launch planner with a game inside</Eyebrow>
      <h1 className="headline mt-5 text-[clamp(2.25rem,9vw,4rem)]">
        Plan the launch. <span className="text-primary">Then try to survive it.</span>
      </h1>
      <p className="mt-5 max-w-xl text-base leading-relaxed text-foreground/85 sm:text-lg">
        Get a week-by-week countdown checklist for your launch, then run it through a simulation of
        everything that goes wrong on real ones. It takes about five minutes. You get a report card.
      </p>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
        Built by{" "}
        <RobLink
          placement="setup-credibility"
          completed={false}
          className="underline decoration-primary/50 underline-offset-4 hover:text-primary"
        >
          Rob Spitz
        </RobLink>
        , Head of Marketing at RealFi ($5.6M deposited in month one, December 2026) and
        Marketing Lead at Amulet (community grown from zero to 150k+).
      </p>

      <div className="mt-7 grid gap-3 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-4">
        <button type="button" className="btn-primary w-full sm:w-auto" onClick={onSurprise}>
          <Shuffle className="size-4" aria-hidden="true" />
          Surprise me – just start
        </button>
        <p className="text-sm text-muted-foreground">
          A random launch, a random budget and no prep. The four questions below are for people who
          like control.
        </p>
      </div>

      <div className="mt-10 space-y-8">
        <Group
          legend="1 · What are you launching?"
          options={TYPES}
          value={setup.type}
          onChange={(type) => onChange({ ...setup, type })}
          columns="sm:grid-cols-3"
        />
        <Group
          legend="2 · How long is the countdown?"
          options={WEEKS}
          value={setup.weeks}
          onChange={(weeks) => onChange({ ...setup, weeks })}
          columns="grid-cols-3"
        />
        <Group
          legend="3 · Budget"
          options={BUDGETS}
          value={setup.budget}
          onChange={(budget) => onChange({ ...setup, budget })}
          columns="sm:grid-cols-3"
        />
        <Group
          legend="4 · Starting audience"
          options={AUDIENCES}
          value={setup.audience}
          onChange={(audience) => onChange({ ...setup, audience })}
          columns="sm:grid-cols-3"
        />
      </div>

      <section
        className="mt-8 rounded-md border border-border bg-card p-5"
        aria-label="Where you start"
      >
        <p className="chain-label text-muted-foreground">Where you start</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Budget and audience set these. Budget also decides which choices you can afford later.
        </p>
        <div className="mt-4">
          <MeterRow meters={startingMeters(setup)} labels={labels} />
        </div>
      </section>

      <button type="button" className="btn-primary mt-8 w-full sm:w-auto" onClick={onContinue}>
        Build my countdown plan
        <ArrowRight className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}

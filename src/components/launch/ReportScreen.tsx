import { useEffect, useState } from "react";
import { ArrowUpRight, Copy, Download, RotateCcw, Swords } from "lucide-react";
import { BONUS_METER, TYPE_LABEL, type Play } from "@/game/engine";
import { ROBS_RULES, buildReport, noBadCallsLine, type Call } from "@/game/report";
import { challengeText, gameLink, resultsText } from "@/game/share";
import { deliverFile } from "@/lib/download";
import { copyText, shareOrCopy } from "@/lib/share";
import { SHARE_CARD_SIZE, canvasToBlob, drawShareCard } from "@/lib/share-card";
import { cn } from "@/lib/utils";
import { PlaybookButton } from "./PlaybookButton";
import { Eyebrow, RobLink } from "./ui";

const COPY_FAILED = "Your browser wouldn't let us copy that. Try the report card image instead.";

function CallCard({ kind, call }: { kind: "best" | "worst"; call: Call }) {
  return (
    <section
      className={cn(
        "rounded-md border bg-card p-5",
        kind === "best" ? "border-good/40" : "border-destructive/40",
      )}
    >
      <p className={cn("chain-label", kind === "best" ? "text-good" : "text-destructive")}>
        {kind === "best" ? "Your best call" : "Your worst call"}
      </p>
      <h3 className="mt-2 font-display text-lg font-semibold leading-snug">{call.event.title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">You chose: {call.choice.label}</p>
      <p className="mt-3 leading-relaxed">
        <span className="font-medium text-primary">Rob's reasoning: </span>
        {call.choice.take}
      </p>
    </section>
  );
}

export function ReportScreen({
  play,
  ticked,
  launchDate,
  onAgain,
  onStartOver,
}: {
  play: Play;
  /** The player's own ticks, kept even when they went in blind. */
  ticked: string[];
  launchDate: string;
  onAgain: () => void;
  onStartOver: () => void;
}) {
  const report = buildReport(play);
  const [card, setCard] = useState<{ url: string; blob: Blob } | null>(null);
  const [notice, setNotice] = useState("");

  const say = (message: string) => {
    setNotice(message);
    setTimeout(() => setNotice((current) => (current === message ? "" : current)), 4000);
  };

  const copyResults = async () => {
    const text = resultsText(report, play, gameLink(window.location.origin, "results"));
    say(
      (await copyText(text))
        ? "Results copied. Paste them somewhere people will see."
        : COPY_FAILED,
    );
  };

  const challenge = async () => {
    const result = await shareOrCopy({
      title: "Launch Countdown, by Rob Spitz",
      text: challengeText(report),
      url: gameLink(window.location.origin, "challenge"),
    });
    if (result === "copied") say("Challenge and link copied. Send it to someone competitive.");
    if (result === "failed") say(COPY_FAILED);
  };

  useEffect(() => {
    let cancelled = false;
    let url: string | undefined;
    drawShareCard(buildReport(play), play)
      .then(canvasToBlob)
      .then((blob) => {
        if (cancelled) return;
        url = URL.createObjectURL(blob);
        setCard({ url, blob });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [play]);

  return (
    <div className="animate-rise">
      <Eyebrow>
        Launch report card · {TYPE_LABEL[play.setup.type]} · {play.setup.weeks} weeks
      </Eyebrow>
      <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
        <h1 className="headline text-[clamp(2rem,8vw,3.5rem)]">{report.title}</h1>
        <div className="text-center">
          <div
            className="grid size-16 place-content-center rounded-md border-2 border-primary font-display text-4xl font-extrabold text-primary sm:size-20 sm:text-5xl"
            aria-label={`Overall grade ${report.overall}`}
          >
            {report.overall}
          </div>
          <p
            className="mt-2 font-mono text-sm tabular-nums"
            aria-label={`Overall score ${report.score} out of 100`}
          >
            <span className="text-base font-medium text-foreground">{report.score}</span>
            <span className="text-muted-foreground">/100</span>
          </p>
        </div>
      </div>
      <p className="mt-4 text-lg leading-relaxed text-foreground/85">{report.line}</p>

      <section
        className="mt-8 rounded-md border border-primary/50 bg-primary/5 p-6"
        aria-label="Your launch personality"
      >
        <p className="chain-label text-primary">Your launch personality</p>
        <h2 className="headline mt-3 text-[clamp(1.75rem,7vw,2.5rem)]">
          {report.personality.name}
        </h2>
        <p className="mt-3 text-lg leading-relaxed">{report.personality.line}</p>
        <p className="mt-4 border-t border-primary/25 pt-4 leading-relaxed text-foreground/85">
          <span className="font-medium text-primary">Rob's advice: </span>
          {report.personality.advice}
        </p>
      </section>

      <dl className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {report.meters.map((meter) => (
          <div
            key={meter.key}
            className="rounded-md border border-border bg-card p-4 last:col-span-2 sm:last:col-span-1"
          >
            <dt className="chain-label text-muted-foreground">{meter.label}</dt>
            <dd className="mt-2 flex items-baseline gap-2">
              <span
                className={cn(
                  "font-display text-3xl font-bold",
                  meter.grade === "A" || meter.grade === "B"
                    ? "text-primary"
                    : meter.grade === "F"
                      ? "text-destructive"
                      : "text-foreground",
                )}
              >
                {meter.grade}
              </span>
              <span className="font-mono text-xs tabular-nums text-muted-foreground">
                {meter.value}/100
              </span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-xs text-muted-foreground">
        {BONUS_METER[play.setup.type].label}: {BONUS_METER[play.setup.type].hint.toLowerCase()}.
        Budget is graded on how much of your starting pot is left.
      </p>

      <div className="mt-8 space-y-3">
        {report.best && <CallCard kind="best" call={report.best} />}
        {report.worst ? (
          <CallCard kind="worst" call={report.worst} />
        ) : (
          <p className="rounded-md border border-border bg-card p-5 text-muted-foreground">
            {noBadCallsLine(report.overall)}
          </p>
        )}
      </div>

      <section
        className="mt-3 rounded-md border border-border bg-card p-5"
        aria-label="Money wasted"
      >
        <p className="chain-label text-muted-foreground">Money wasted</p>
        <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
          <span
            className={cn(
              "font-display text-3xl font-bold tabular-nums",
              report.wasted.total > 0 ? "text-destructive" : "text-good",
            )}
          >
            {report.wasted.total}
          </span>
          <span className="font-mono text-xs text-muted-foreground">
            of your {play.start.budget} budget
            {report.wasted.total > 0 ? ` · ${report.wasted.percent}%` : ""}
          </span>
        </p>
        {report.wasted.total > 0 ? (
          <>
            <p className="mt-2 text-sm text-muted-foreground">
              Budget that went on calls with no payoff, skipped prep and bills that turned up late.
            </p>
            <ul className="mt-3 space-y-1.5 text-sm">
              {report.wasted.items.slice(0, 4).map((item, index) => (
                <li key={index} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                  <span className="min-w-0">{item.label}</span>
                  <span className="font-mono tabular-nums text-destructive">−{item.amount}</span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">
            Nothing. Every bit of budget you spent bought something. Finance would like a word, and
            the word is "thanks".
          </p>
        )}
      </section>

      {report.robNotes.length > 0 && (
        <section className="mt-10">
          <h2 className="headline text-2xl">What Rob did</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Some of what you just played happened. Here's the real version, in Rob's words.
          </p>
          <ul className="mt-4 space-y-3">
            {report.robNotes.map(({ event, note }) => (
              <li key={event.id} className="rounded-md border border-border bg-card p-5">
                <p className="chain-label text-primary">{event.title}</p>
                <blockquote className="mt-3 leading-relaxed">“{note.did}”</blockquote>
                <RobLink
                  placement={`report-story-${event.id}`}
                  href={note.href}
                  completed
                  className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
                >
                  Read more: {note.source}
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </RobLink>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-10">
        <h2 className="headline text-2xl">Rob's rules</h2>
        <ol className="mt-4 divide-y divide-border rounded-md border border-border bg-card">
          {ROBS_RULES.map((item, index) => (
            <li key={item.rule} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 px-5 py-4">
              <span className="font-mono text-sm text-primary">0{index + 1}</span>
              <span className="min-w-0">
                <span className="block font-display font-semibold">{item.rule}</span>
                <span className="mt-0.5 block text-sm text-muted-foreground">{item.why}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <p className="headline mt-12 text-[clamp(1.5rem,6vw,2.25rem)]">
        Launch day isn't the finish line.{" "}
        <span className="text-primary">It's the starting gun.</span>
      </p>

      <section className="mt-8 rounded-md border border-primary/50 bg-primary/5 p-6">
        <p className="font-display text-xl font-semibold">Planning a real launch?</p>
        <p className="mt-1 text-foreground/85">Rob's done this for real.</p>
        <RobLink placement="report-cta" completed className="btn-primary mt-5 w-full sm:w-auto">
          See Rob's work at robspitz.com
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </RobLink>
      </section>

      <section className="mt-10 rounded-md border border-border bg-card p-6">
        <h2 className="headline text-2xl">Turn this into a real plan</h2>
        <p className="mt-2 leading-relaxed text-foreground/85">
          Get the GTM Launch Playbook for this launch as a PDF: your week-by-week plan with owners
          and "done when" lines, a launch-day run sheet, a day 31 plan and the red flags you just
          met.
        </p>
        <PlaybookButton
          setup={play.setup}
          ticked={ticked}
          launchDate={launchDate}
          placement="report"
          label="Download the playbook PDF"
          className="btn-primary mt-5 w-full sm:w-auto"
        />
      </section>

      <section className="mt-10">
        <h2 className="headline text-2xl">Share your report card</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Your personality, score, meters and best and worst calls on one image, sized for X and
          LinkedIn. Made in your browser; nothing is uploaded.
        </p>
        <div
          className="mt-4 overflow-hidden rounded-md border border-border bg-card"
          style={{ aspectRatio: `${SHARE_CARD_SIZE.width} / ${SHARE_CARD_SIZE.height}` }}
        >
          {card && (
            <img
              src={card.url}
              alt={`Report card: ${report.personality.name}, ${report.score} out of 100, overall grade ${report.overall}`}
              width={SHARE_CARD_SIZE.width}
              height={SHARE_CARD_SIZE.height}
              className="size-full"
            />
          )}
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            className="btn-primary sm:col-span-2"
            disabled={!card}
            onClick={() => {
              if (!card) return;
              window.__lovableEvents?.track?.("project.share_card_downloaded", {
                launch_type: play.setup.type,
                grade: report.overall,
              });
              void deliverFile(card.blob, "launch-countdown-report-card.png");
            }}
          >
            <Download className="size-4" aria-hidden="true" />
            Download report card
          </button>
          <button type="button" className="btn-outline" onClick={() => void copyResults()}>
            <Copy className="size-4" aria-hidden="true" />
            Copy results
          </button>
          <button type="button" className="btn-outline" onClick={() => void challenge()}>
            <Swords className="size-4" aria-hidden="true" />
            Challenge a colleague
          </button>
        </div>
        <p role="status" aria-live="polite" className="mt-2 min-h-5 text-sm text-good">
          {notice}
        </p>
      </section>

      <div className="mt-10 grid gap-2 sm:grid-cols-2">
        <button type="button" className="btn-outline" onClick={onAgain}>
          <RotateCcw className="size-4" aria-hidden="true" />
          Run it again
        </button>
        <button type="button" className="btn-outline" onClick={onStartOver}>
          Start a new launch
        </button>
      </div>
    </div>
  );
}

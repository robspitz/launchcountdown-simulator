import { TYPE_LABEL, type Play } from "./engine";
import type { Report } from "./report";

/** Link back to the game, tagged so shared links can be told apart from other visits. */
export function gameLink(origin: string, source: "results" | "challenge"): string {
  return `${origin.replace(/\/$/, "")}/?utm_source=${source}&utm_medium=share`;
}

/** The short text summary behind "Copy results". */
export function resultsText(report: Report, play: Play, link: string): string {
  const lines = [
    `Launch Countdown: I'm ${report.personality.name}.`,
    `${report.score}/100 (grade ${report.overall}) on ${play.setup.weeks === 8 ? "an" : "a"} ${play.setup.weeks}-week ${TYPE_LABEL[play.setup.type]} launch. Verdict: "${report.title}".`,
  ];
  if (report.best) lines.push(`Best decision: ${report.best.choice.label}.`);
  if (report.worst) lines.push(`Biggest mistake: ${report.worst.choice.label}.`);
  lines.push(`Think you'd launch it better? Beat ${report.score}: ${link}`);
  return lines.join("\n");
}

/** The invitation behind "Challenge a colleague". The link is sent alongside it. */
export function challengeText(report: Report): string {
  return `I scored ${report.score}/100 on Launch Countdown and came out as ${report.personality.name}. Plan a launch, try to survive it, and beat my score.`;
}

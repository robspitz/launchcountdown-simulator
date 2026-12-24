import { TYPE_LABEL, type Play } from "@/game/engine";
import { CLOSING_LINE, type Report } from "@/game/report";

export const SHARE_CARD_SIZE = { width: 1200, height: 675 } as const;

// Canvas needs literal colours; these mirror the tokens in src/styles.css.
const INK = "#0c0a0c";
const PAPER = "#f5f3f5";
const MUTED = "#b6b1b6";
const PINK = "#f26bd6";
const LINE = "rgba(255,255,255,0.07)";

const DISPLAY = "Sora, ui-sans-serif, system-ui, sans-serif";
const MONO = "'IBM Plex Mono', ui-monospace, monospace";
const SANS = "'IBM Plex Sans', ui-sans-serif, system-ui, sans-serif";

/** Shortens text with an ellipsis until it fits on one line. */
function fit(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let cut = text;
  while (cut.length > 1 && ctx.measureText(`${cut}…`).width > maxWidth) cut = cut.slice(0, -1);
  return `${cut.trimEnd()}…`;
}

function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, gap: number) {
  let cursor = x;
  for (const char of text) {
    ctx.fillText(char, cursor, y);
    cursor += ctx.measureText(char).width + gap;
  }
}

/** Draws the report card image in the browser. Nothing is uploaded. */
export async function drawShareCard(report: Report, play: Play): Promise<HTMLCanvasElement> {
  await Promise.all([
    document.fonts.load(`700 72px ${DISPLAY}`),
    document.fonts.load(`500 20px ${MONO}`),
    document.fonts.load(`400 26px ${SANS}`),
  ]).catch(() => undefined);

  const { width, height } = SHARE_CARD_SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser can't draw the share card");

  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(140, height + 40, 0, 140, height + 40, 620);
  glow.addColorStop(0, "rgba(242,107,214,0.28)");
  glow.addColorStop(1, "rgba(242,107,214,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1;
  for (let x = 0; x <= width; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(width, y + 0.5);
    ctx.stroke();
  }

  const pad = 72;
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = PINK;
  ctx.fillRect(pad, 82, 44, 2);
  ctx.font = `500 20px ${MONO}`;
  spaced(ctx, "LAUNCH COUNTDOWN · REPORT CARD", pad + 60, 90, 2.6);

  ctx.fillStyle = MUTED;
  const meta = `${TYPE_LABEL[play.setup.type]} · ${play.setup.weeks} weeks`.toUpperCase();
  spaced(ctx, meta, pad, 132, 2.6);

  // Overall grade and score
  const box = 132;
  ctx.strokeStyle = PINK;
  ctx.lineWidth = 3;
  ctx.strokeRect(width - pad - box, 60, box, box);
  ctx.fillStyle = PINK;
  ctx.font = `800 96px ${DISPLAY}`;
  ctx.textAlign = "center";
  ctx.fillText(report.overall, width - pad - box / 2, 160);
  ctx.fillStyle = PAPER;
  ctx.font = `500 22px ${MONO}`;
  ctx.fillText(`${report.score}/100`, width - pad - box / 2, 226);
  ctx.textAlign = "left";

  // Personality, then the verdict
  const textWidth = width - pad * 2 - box - 40;
  ctx.fillStyle = PAPER;
  let size = 68;
  for (; size > 40; size -= 2) {
    ctx.font = `700 ${size}px ${DISPLAY}`;
    if (ctx.measureText(report.personality.name).width <= textWidth) break;
  }
  ctx.fillText(report.personality.name, pad, 214);
  ctx.fillStyle = MUTED;
  ctx.font = `400 26px ${SANS}`;
  ctx.fillText(fit(ctx, `Verdict: ${report.title}`, textWidth), pad, 260);

  // Meter grades and scores
  const top = 296;
  const gap = 16;
  const tile = (width - pad * 2 - gap * 4) / 5;
  report.meters.forEach((meter, index) => {
    const x = pad + index * (tile + gap);
    ctx.fillStyle = "rgba(255,255,255,0.04)";
    ctx.fillRect(x, top, tile, 104);
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, top + 0.5, tile - 1, 103);
    ctx.fillStyle = MUTED;
    ctx.font = `500 14px ${MONO}`;
    spaced(ctx, meter.label.toUpperCase(), x + 18, top + 32, 1);
    ctx.fillStyle = meter.grade === "A" || meter.grade === "B" ? PINK : PAPER;
    ctx.font = `700 46px ${DISPLAY}`;
    ctx.fillText(meter.grade, x + 18, top + 84);
    const gradeWidth = ctx.measureText(meter.grade).width;
    ctx.fillStyle = MUTED;
    ctx.font = `500 16px ${MONO}`;
    ctx.fillText(`${meter.value}/100`, x + 30 + gradeWidth, top + 84);
  });

  // Best decision and biggest mistake
  const calls: [string, string][] = [
    ["BEST DECISION", report.best?.choice.label ?? "Nothing stood out"],
    ["BIGGEST MISTAKE", report.worst?.choice.label ?? "None on record. Suspicious."],
  ];
  calls.forEach(([label, text], index) => {
    const y = 452 + index * 42;
    ctx.fillStyle = PINK;
    ctx.font = `500 15px ${MONO}`;
    spaced(ctx, label, pad, y, 1.6);
    ctx.fillStyle = PAPER;
    ctx.font = `400 23px ${SANS}`;
    ctx.fillText(fit(ctx, text, width - pad * 2 - 230), pad + 230, y + 1);
  });

  ctx.fillStyle = PAPER;
  ctx.font = `600 24px ${SANS}`;
  ctx.fillText(CLOSING_LINE, pad, 580);

  ctx.fillStyle = MUTED;
  ctx.font = `500 18px ${MONO}`;
  spaced(ctx, "BY ROB SPITZ · ROBSPITZ.COM", pad, 626, 2.4);

  return canvas;
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not make the image"))), "image/png");
  });
}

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

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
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

  // Overall grade
  ctx.strokeStyle = PINK;
  ctx.lineWidth = 3;
  ctx.strokeRect(width - pad - 150, 64, 150, 150);
  ctx.fillStyle = PINK;
  ctx.font = `800 110px ${DISPLAY}`;
  ctx.textAlign = "center";
  ctx.fillText(report.overall, width - pad - 75, 180);
  ctx.textAlign = "left";

  // Verdict
  ctx.fillStyle = PAPER;
  let size = 76;
  let lines: string[] = [];
  for (; size >= 48; size -= 4) {
    ctx.font = `700 ${size}px ${DISPLAY}`;
    lines = wrap(ctx, report.title, width - pad * 2 - 200);
    if (lines.length <= 2) break;
  }
  let y = 250;
  for (const line of lines) {
    ctx.fillText(line, pad, y);
    y += size * 1.08;
  }

  // Meter grades
  const top = 410;
  const gap = 16;
  const tile = (width - pad * 2 - gap * 4) / 5;
  report.meters.forEach((meter, index) => {
    const x = pad + index * (tile + gap);
    ctx.fillStyle = "rgba(255,255,255,0.04)";
    ctx.fillRect(x, top, tile, 118);
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, top + 0.5, tile - 1, 117);
    ctx.fillStyle = MUTED;
    ctx.font = `500 14px ${MONO}`;
    spaced(ctx, meter.label.toUpperCase(), x + 18, top + 34, 1);
    ctx.fillStyle = meter.grade === "A" || meter.grade === "B" ? PINK : PAPER;
    ctx.font = `700 54px ${DISPLAY}`;
    ctx.fillText(meter.grade, x + 18, top + 96);
  });

  ctx.fillStyle = PAPER;
  ctx.font = `400 26px ${SANS}`;
  ctx.fillText(CLOSING_LINE, pad, 590);

  ctx.fillStyle = MUTED;
  ctx.font = `500 18px ${MONO}`;
  spaced(ctx, "BY ROB SPITZ · ROBSPITZ.COM", pad, 632, 2.4);

  return canvas;
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not make the image"))), "image/png");
  });
}

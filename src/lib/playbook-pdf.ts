import type { jsPDF } from "jspdf";
import type { Playbook } from "@/game/playbook";
import monoFont from "@/assets/fonts/playbook-Plex-Mono.ttf.asset.json";
import regularFont from "@/assets/fonts/playbook-Plex-Regular.ttf.asset.json";
import semiboldFont from "@/assets/fonts/playbook-Plex-SemiBold.ttf.asset.json";
import displayFont from "@/assets/fonts/playbook-Sora-Bold.ttf.asset.json";

/**
 * Draws the GTM Launch Playbook as an A4 PDF, in the browser. Dark cover and back page in the
 * robspitz.com style; light pages in between so it can be printed and written on.
 */

type RGB = readonly [number, number, number];
type Face = "display" | "regular" | "semibold" | "mono";

// PDF drawing needs literal colours; these mirror the tokens in src/styles.css.
const INK: RGB = [12, 10, 12];
const PAPER: RGB = [245, 243, 245];
const PINK: RGB = [242, 107, 214];
const MAGENTA: RGB = [176, 30, 146]; // the accent, darkened to stay readable on white
const GREY: RGB = [98, 92, 98];
const SOFT: RGB = [182, 177, 182];
const RULE: RGB = [222, 217, 222];
const TINT: RGB = [247, 243, 247];
const WHITE: RGB = [255, 255, 255];

const W = 595.28;
const H = 841.89;
const M = 48;
const CW = W - M * 2;
const BOTTOM = H - 62;

const FONT_FILES: Record<Face, { url: string; file: string }> = {
  display: { url: displayFont.url, file: "Sora-Bold.ttf" },
  regular: { url: regularFont.url, file: "Plex-Regular.ttf" },
  semibold: { url: semiboldFont.url, file: "Plex-SemiBold.ttf" },
  mono: { url: monoFont.url, file: "Plex-Mono.ttf" },
};
const FACES = Object.keys(FONT_FILES) as Face[];

function toBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

async function loadFonts(): Promise<Record<Face, string>> {
  const entries = await Promise.all(
    FACES.map(async (face) => {
      const response = await fetch(FONT_FILES[face].url);
      if (!response.ok) throw new Error("Could not load the playbook fonts");
      return [face, toBase64(await response.arrayBuffer())] as const;
    }),
  );
  return Object.fromEntries(entries) as Record<Face, string>;
}

interface TextStyle {
  face: Face;
  size: number;
  color: RGB;
  /** Line height as a multiple of the size. */
  leading?: number;
  spacing?: number;
}

class Sheet {
  y = M;
  constructor(readonly doc: jsPDF) {}

  fill(color: RGB) {
    this.doc.setFillColor(color[0], color[1], color[2]);
  }
  stroke(color: RGB, width = 0.75) {
    this.doc.setDrawColor(color[0], color[1], color[2]);
    this.doc.setLineWidth(width);
  }
  use(style: TextStyle) {
    this.doc.setFont(style.face, "normal");
    this.doc.setFontSize(style.size);
    this.doc.setTextColor(style.color[0], style.color[1], style.color[2]);
  }
  lines(text: string, width: number, style: TextStyle): string[] {
    this.use(style);
    return this.doc.splitTextToSize(text, width) as string[];
  }
  height(text: string, width: number, style: TextStyle): number {
    return this.lines(text, width, style).length * style.size * (style.leading ?? 1.38);
  }
  /** Draws wrapped text with its top at `top`; returns the height used. */
  write(text: string, x: number, top: number, width: number, style: TextStyle): number {
    const lines = this.lines(text, width, style);
    const step = style.size * (style.leading ?? 1.38);
    lines.forEach((line, index) => {
      this.doc.text(line, x, top + style.size * 0.82 + index * step, {
        charSpace: style.spacing ?? 0,
      });
    });
    return lines.length * step;
  }
  /** Small uppercase mono label. Returns its drawn width. */
  label(text: string, x: number, top: number, color: RGB, size = 7.5): number {
    const style: TextStyle = { face: "mono", size, color, spacing: 1.1 };
    this.write(text.toUpperCase(), x, top, 1000, style);
    return this.doc.getTextWidth(text.toUpperCase()) + text.length * 1.1;
  }
  pill(text: string, x: number, top: number, color: RGB): number {
    const width = this.label(text, x + 5, top + 3.4, color, 6.5) + 9;
    this.stroke(color, 0.6);
    this.doc.roundedRect(x, top, width, 13, 2, 2, "S");
    return width;
  }
  box(x: number, top: number, size: number, done: boolean) {
    if (done) {
      this.fill(MAGENTA);
      this.doc.roundedRect(x, top, size, size, 1.5, 1.5, "F");
      this.stroke(WHITE, 1.3);
      const s = size / 12;
      this.doc.line(x + 2.8 * s, top + 6.2 * s, x + 5 * s, top + 8.6 * s);
      this.doc.line(x + 5 * s, top + 8.6 * s, x + 9.3 * s, top + 3.6 * s);
    } else {
      this.stroke(GREY, 0.9);
      this.doc.roundedRect(x, top, size, size, 1.5, 1.5, "S");
    }
  }
  rule(top: number, color: RGB = RULE) {
    this.stroke(color, 0.6);
    this.doc.line(M, top, W - M, top);
  }
  page() {
    this.doc.addPage();
    this.y = M;
  }
  /** Starts a new page when the next block would not fit. */
  need(height: number) {
    if (this.y + height > BOTTOM) this.page();
  }
  section(kicker: string, title: string, intro?: string) {
    this.fill(MAGENTA);
    this.doc.rect(M, this.y + 3.5, 26, 1.2, "F");
    this.label(kicker, M + 36, this.y, MAGENTA);
    this.y += 20;
    this.y += this.write(title, M, this.y, CW, {
      face: "display",
      size: 24,
      color: INK,
      leading: 1.12,
      spacing: -0.5,
    });
    if (intro) {
      this.y += 8;
      this.y += this.write(intro, M, this.y, CW - 60, { face: "regular", size: 10.5, color: GREY });
    }
    this.y += 20;
  }
}

function darkPage(sheet: Sheet) {
  const { doc } = sheet;
  sheet.fill(INK);
  doc.rect(0, 0, W, H, "F");
  sheet.stroke([30, 27, 30], 0.5);
  for (let x = 0; x <= W; x += 42) doc.line(x, 0, x, H);
  for (let y = 0; y <= H; y += 42) doc.line(0, y, W, y);
}

function cover(sheet: Sheet, book: Playbook) {
  const { doc } = sheet;
  darkPage(sheet);
  sheet.fill(PINK);
  doc.rect(M, 75.5, 30, 1.4, "F");
  sheet.label("Launch Countdown", M + 42, 72, PINK, 9);

  let y = 190;
  y += sheet.write("GTM Launch", M, y, CW, { face: "display", size: 54, color: PAPER, leading: 1.05, spacing: -1.6 });
  y += sheet.write("Playbook", M, y, CW, { face: "display", size: 54, color: PINK, leading: 1.05, spacing: -1.6 });
  y += 22;
  y += sheet.write(
    "Your week-by-week plan, a launch-day run sheet and the month after. Print it, pin it up, tick things off.",
    M,
    y,
    CW - 110,
    { face: "regular", size: 13, color: [214, 210, 214], leading: 1.5 },
  );

  const top = y + 46;
  const cells: [string, string][] = [
    ["Launch type", book.cover.launchType],
    ["Countdown", book.cover.countdown],
    ["Launch date", book.cover.launchDate],
    ["Budget", book.cover.budget],
  ];
  const cellW = CW / 2;
  const cellH = 74;
  cells.forEach(([name, value], index) => {
    const x = M + (index % 2) * cellW;
    const cy = top + Math.floor(index / 2) * cellH;
    sheet.fill([22, 19, 22]);
    doc.rect(x, cy, cellW, cellH, "F");
    sheet.stroke([62, 56, 62], 0.6);
    doc.rect(x, cy, cellW, cellH, "S");
    sheet.label(name, x + 18, cy + 17, SOFT, 7.5);
    sheet.write(value, x + 18, cy + 36, cellW - 36, { face: "display", size: 17, color: PAPER, spacing: -0.3 });
  });

  const py = top + cellH * 2 + 26;
  sheet.label(`Progress: ${book.progress.done} of ${book.progress.total} tasks ticked`, M, py, SOFT, 8);
  sheet.fill([44, 40, 44]);
  doc.roundedRect(M, py + 16, CW, 5, 2.5, 2.5, "F");
  if (book.progress.done > 0) {
    sheet.fill(PINK);
    doc.roundedRect(M, py + 16, Math.max(5, (CW * book.progress.done) / book.progress.total), 5, 2.5, 2.5, "F");
  }

  sheet.label("By Rob Spitz · robspitz.com", M, H - 70, PAPER, 9);
  doc.link(M, H - 76, 230, 20, { url: book.footerHref });
}

function weekPlan(sheet: Sheet, book: Playbook) {
  const { doc } = sheet;
  sheet.page();
  sheet.section(
    "01 · Countdown",
    "Week-by-week plan",
    "Each task has an owner, a priority and a 'done when' line, so nobody has to argue about whether it's finished. Boxes already ticked are the ones you ticked in the app.",
  );
  const title: TextStyle = { face: "semibold", size: 11, color: INK, leading: 1.3 };
  const body: TextStyle = { face: "regular", size: 9.5, color: GREY, leading: 1.42 };
  const textX = M + 26;
  const textW = CW - 26;

  for (const week of book.weeks) {
    const first = week.tasks[0];
    const firstH = first ? sheet.height(first.title, textW, title) + sheet.height(`Done when: ${first.doneWhen}`, textW, body) + 40 : 30;
    sheet.need(30 + firstH);
    sheet.fill(TINT);
    doc.rect(M, sheet.y, CW, 24, "F");
    sheet.fill(MAGENTA);
    doc.rect(M, sheet.y, 3, 24, "F");
    sheet.write(`Week ${week.week}`, M + 14, sheet.y + 6, 120, { face: "display", size: 11.5, color: INK });
    sheet.label(week.label, M + 82, sheet.y + 8.5, MAGENTA);
    sheet.use({ face: "mono", size: 7.5, color: GREY });
    doc.text(`DUE BY ${week.dueBy.toUpperCase()}`, W - M - 12, sheet.y + 14.6, { align: "right" });
    sheet.y += 24;

    if (week.tasks.length === 0) {
      sheet.y += 10;
      sheet.y += sheet.write("Catch-up week. You'll need it.", M + 14, sheet.y, CW, body);
      sheet.y += 14;
      continue;
    }
    week.tasks.forEach((task, index) => {
      const doneWhen = `Done when: ${task.doneWhen}`;
      const blockH = sheet.height(task.title, textW, title) + sheet.height(doneWhen, textW, body) + 40;
      sheet.need(blockH);
      if (index > 0 || sheet.y === M) sheet.rule(sheet.y);
      sheet.y += 11;
      sheet.box(M + 4, sheet.y + 1, 12, task.done);
      sheet.y += sheet.write(task.title, textX, sheet.y, textW, title);
      sheet.y += 5;
      let x = textX;
      x += sheet.pill(`Owner: ${task.owner}`, x, sheet.y, GREY) + 5;
      sheet.pill(task.priority === "Must" ? "Must have" : "Should have", x, sheet.y, task.priority === "Must" ? MAGENTA : GREY);
      sheet.y += 19;
      sheet.y += sheet.write(doneWhen, textX, sheet.y, textW, body);
      sheet.y += 9;
    });
    sheet.y += 12;
  }
}

function runSheet(sheet: Sheet, book: Playbook) {
  const { doc } = sheet;
  sheet.page();
  sheet.section(
    "02 · Launch day",
    "Launch-day run sheet",
    "An hour-by-hour template. T is the moment you go live. Write the real clock time in the first column, put a name against every row, and make sure everyone has read it the day before.",
  );
  const cols = { clock: M, when: M + 62, what: M + 116, owner: M + 372, box: W - M - 14 };
  const whatW = cols.owner - cols.what - 14;
  const ownerW = cols.box - cols.owner - 10;
  sheet.label("Clock", cols.clock, sheet.y, GREY, 7);
  sheet.label("When", cols.when, sheet.y, GREY, 7);
  sheet.label("What happens", cols.what, sheet.y, GREY, 7);
  sheet.label("Owner", cols.owner, sheet.y, GREY, 7);
  sheet.y += 14;
  sheet.rule(sheet.y, INK);
  const what: TextStyle = { face: "regular", size: 10, color: INK, leading: 1.4 };
  const owner: TextStyle = { face: "regular", size: 9, color: GREY, leading: 1.4 };
  for (const row of book.runSheet) {
    const rowH = Math.max(sheet.height(row.what, whatW, what), sheet.height(row.owner, ownerW, owner), 14) + 20;
    sheet.need(rowH);
    const top = sheet.y + 10;
    sheet.stroke(SOFT, 0.6);
    doc.line(cols.clock, top + 12, cols.clock + 46, top + 12);
    sheet.write(row.when, cols.when, top, 50, {
      face: "semibold",
      size: 10,
      color: row.when === "Launch" ? MAGENTA : INK,
    });
    sheet.write(row.what, cols.what, top, whatW, what);
    sheet.write(row.owner, cols.owner, top + 0.5, ownerW, owner);
    sheet.box(cols.box, top, 12, false);
    sheet.y += rowH;
    sheet.rule(sheet.y);
  }
}

function dayThirtyOne(sheet: Sheet, book: Playbook) {
  const { doc } = sheet;
  sheet.page();
  sheet.section(
    "03 · After launch",
    "Day 31 plan",
    "Most launches don't fail on launch day. They fail about a month later, when the campaign ends. Decide now what will still be running.",
  );
  const action: TextStyle = { face: "regular", size: 10, color: INK, leading: 1.4 };
  for (const week of book.afterLaunch) {
    const blockH = 30 + week.actions.reduce((sum, a) => sum + sheet.height(a, CW - 126, action) + 7, 0);
    sheet.need(blockH);
    sheet.rule(sheet.y);
    sheet.y += 12;
    sheet.label(week.label, M, sheet.y + 2, MAGENTA, 8);
    const x = M + 100;
    sheet.y += sheet.write(week.focus, x, sheet.y, CW - 100, { face: "semibold", size: 11.5, color: INK });
    sheet.y += 7;
    for (const item of week.actions) {
      sheet.box(x, sheet.y + 1.5, 10, false);
      sheet.y += sheet.write(item, x + 18, sheet.y, CW - 126, action) + 7;
    }
    sheet.y += 6;
  }
  sheet.need(64);
  sheet.y += 10;
  sheet.fill(INK);
  doc.rect(M, sheet.y, CW, 46, "F");
  sheet.fill(PINK);
  doc.rect(M, sheet.y, 3, 46, "F");
  sheet.write(book.closingLine, M + 18, sheet.y + 15, CW - 36, { face: "display", size: 13, color: PAPER, spacing: -0.2 });
  sheet.y += 46;
}

function numbers(sheet: Sheet, book: Playbook) {
  const { doc } = sheet;
  sheet.page();
  sheet.section(
    "04 · Measure",
    `Three numbers to track: ${book.numbers.heading.toLowerCase()}`,
    "Impressions are easy to buy. Track what proves the product is working, write the figures in, and report the same three every week.",
  );
  const measure: TextStyle = { face: "regular", size: 10, color: GREY, leading: 1.42 };
  book.numbers.numbers.forEach((number, index) => {
    const blockH = sheet.height(number.measure, CW - 44, measure) + 96;
    sheet.need(blockH + 12);
    const top = sheet.y;
    sheet.stroke(RULE, 0.8);
    doc.roundedRect(M, top, CW, blockH, 3, 3, "S");
    sheet.write(`0${index + 1}`, M + 16, top + 17, 30, { face: "mono", size: 9, color: MAGENTA });
    let y = top + 14;
    y += sheet.write(number.name, M + 44, y, CW - 60, { face: "display", size: 13.5, color: INK });
    y += 5;
    y += sheet.write(number.measure, M + 44, y, CW - 60, measure);
    y += 18;
    const fieldW = (CW - 44 - 16 - 32) / 3;
    ["Baseline", "Launch target", "Day 31"].forEach((field, f) => {
      const x = M + 44 + f * (fieldW + 16);
      sheet.label(field, x, y, GREY, 7);
      sheet.stroke(SOFT, 0.6);
      doc.line(x, y + 30, x + fieldW, y + 30);
    });
    sheet.y = top + blockH + 12;
  });
}

function rules(sheet: Sheet, book: Playbook) {
  sheet.page();
  sheet.section("05 · Rob's rules", "Five rules, and how to apply them");
  const apply: TextStyle = { face: "regular", size: 10.5, color: GREY, leading: 1.45 };
  book.rules.forEach((item, index) => {
    sheet.need(sheet.height(item.apply, CW - 44, apply) + 44);
    sheet.rule(sheet.y);
    sheet.y += 14;
    sheet.write(`0${index + 1}`, M, sheet.y + 3, 30, { face: "mono", size: 9, color: MAGENTA });
    sheet.y += sheet.write(item.rule, M + 44, sheet.y, CW - 44, { face: "display", size: 14, color: INK });
    sheet.y += 5;
    sheet.y += sheet.write(item.apply, M + 44, sheet.y, CW - 44, apply);
    sheet.y += 14;
  });
}

function redFlags(sheet: Sheet, book: Playbook) {
  sheet.page();
  sheet.section(
    "06 · Red flags",
    "Red flags to watch",
    "Each of these is a scenario from the Launch Countdown game. They're in the game because they happen.",
  );
  const text: TextStyle = { face: "regular", size: 10, color: INK, leading: 1.42 };
  const tw = CW - 80;
  for (const flag of book.redFlags) {
    sheet.need(sheet.height(flag.sign, tw, text) + sheet.height(flag.move, tw, text) + 62);
    sheet.rule(sheet.y);
    sheet.y += 13;
    sheet.y += sheet.write(flag.flag, M, sheet.y, CW, { face: "display", size: 12.5, color: INK });
    sheet.y += 3;
    sheet.label(`In the game: ${flag.event}`, M, sheet.y, SOFT, 6.5);
    sheet.y += 15;
    sheet.label("Watch for", M, sheet.y + 2.5, GREY, 7);
    sheet.y += sheet.write(flag.sign, M + 80, sheet.y, tw, { ...text, color: GREY }) + 5;
    sheet.label("Do this", M, sheet.y + 2.5, MAGENTA, 7);
    sheet.y += sheet.write(flag.move, M + 80, sheet.y, tw, text) + 13;
  }
}

function backPage(sheet: Sheet, book: Playbook) {
  const { doc } = sheet;
  doc.addPage();
  darkPage(sheet);
  sheet.fill(PINK);
  doc.rect(M, 75.5, 30, 1.4, "F");
  sheet.label("Launch Countdown", M + 42, 72, PINK, 9);

  let y = 300;
  y += sheet.write("Planning a real launch?", M, y, CW, { face: "display", size: 36, color: PAPER, leading: 1.1, spacing: -1 });
  y += sheet.write("Talk to Rob", M, y, CW, { face: "display", size: 36, color: PINK, leading: 1.1, spacing: -1 });
  y += 22;
  y += sheet.write(book.cta.about, M, y, CW - 130, { face: "regular", size: 12.5, color: [214, 210, 214], leading: 1.5 });
  y += 34;
  sheet.fill(PINK);
  doc.roundedRect(M, y, 190, 44, 3, 3, "F");
  sheet.use({ face: "semibold", size: 13, color: INK });
  doc.text(book.cta.label, M + 95, y + 27, { align: "center" });
  doc.link(M, y, 190, 44, { url: book.cta.href });

  sheet.write(book.closingLine, M, H - 96, CW, { face: "regular", size: 11, color: SOFT });
  sheet.label("By Rob Spitz · robspitz.com", M, H - 70, PAPER, 9);
  doc.link(M, H - 76, 230, 20, { url: book.footerHref });
}

function footers(sheet: Sheet, book: Playbook) {
  const { doc } = sheet;
  const pages = doc.getNumberOfPages();
  for (let page = 2; page < pages; page++) {
    doc.setPage(page);
    sheet.rule(H - 44);
    sheet.label("GTM Launch Playbook · by Rob Spitz · robspitz.com", M, H - 34, GREY, 7);
    doc.link(M, H - 40, 300, 16, { url: book.footerHref });
    sheet.use({ face: "mono", size: 7, color: GREY });
    doc.text(`${page} / ${pages}`, W - M, H - 28.3, { align: "right" });
  }
}

export const PLAYBOOK_FILENAME = "gtm-launch-playbook.pdf";

export async function makePlaybookPdf(book: Playbook): Promise<Blob> {
  const [{ jsPDF: JsPdf }, fonts] = await Promise.all([import("jspdf"), loadFonts()]);
  const doc = new JsPdf({ unit: "pt", format: "a4", compress: true });
  for (const face of FACES) {
    doc.addFileToVFS(FONT_FILES[face].file, fonts[face]);
    doc.addFont(FONT_FILES[face].file, face, "normal");
  }
  doc.setProperties({
    title: `GTM Launch Playbook: ${book.cover.launchType}, ${book.cover.countdown}`,
    author: "Rob Spitz",
    subject: "Launch plan from Launch Countdown, by Rob Spitz",
  });

  const sheet = new Sheet(doc);
  cover(sheet, book);
  weekPlan(sheet, book);
  runSheet(sheet, book);
  dayThirtyOne(sheet, book);
  numbers(sheet, book);
  rules(sheet, book);
  redFlags(sheet, book);
  backPage(sheet, book);
  footers(sheet, book);
  return doc.output("blob");
}

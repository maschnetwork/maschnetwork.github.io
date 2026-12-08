import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import opentype, { type Font } from "opentype.js";
import sharp from "sharp";
import { siteConfig } from "~/settings";

const W = 1200;
const H = 630;
const INK = "#373c44";
const MUTED = "#6b7280";

// Text is converted to SVG paths with the bundled Liberation Sans (Arial-metric,
// OFL) in src/assets/fonts. sharp then never resolves a font itself, so the card
// renders identically on macOS and on the Ubuntu CI runner (which has no
// Helvetica/Arial and would otherwise substitute a fallback font).
const fontDir = resolve(process.cwd(), "src/assets/fonts");
function loadFont(file: string): Font {
  const buf = readFileSync(resolve(fontDir, file));
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}
const REGULAR = loadFont("LiberationSans-Regular.ttf");
const BOLD = loadFont("LiberationSans-Bold.ttf");

interface TextOpts {
  x: number;
  y: number; // baseline
  size: number;
  fill: string;
  bold?: boolean;
  anchor?: "start" | "end";
  letterSpacingPx?: number;
}

function text(s: string, o: TextOpts): string {
  const font = o.bold ? BOLD : REGULAR;
  const spacing = o.letterSpacingPx ? o.letterSpacingPx / o.size : 0; // em units
  const opts = spacing ? { letterSpacing: spacing } : undefined;
  let x = o.x;
  if (o.anchor === "end") {
    x -= font.getAdvanceWidth(s, o.size, opts);
  }
  const d = font.getPath(s, x, o.y, o.size, opts).toPathData(2);
  return `<path d="${d}" fill="${o.fill}"/>`;
}

// Naive word-wrap for the title into at most `maxLines` lines of roughly
// `maxChars` characters.
function wrap(s: string, maxChars: number, maxLines: number): string[] {
  const words = s.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = kept[maxLines - 1].replace(/\s*\S*$/, "") + "…";
    return kept;
  }
  return lines;
}

export interface OgCardOptions {
  label?: string; // top kicker, e.g. "BLOG"
  title: string;
  description?: string;
  date?: string; // formatted date string shown bottom-right
}

export async function renderOgCard(opts: OgCardOptions): Promise<Buffer> {
  const { label = "BLOG", title, description, date } = opts;
  const brand = (siteConfig.domain ?? siteConfig.title) as string;

  // Title sizing: fewer/shorter lines -> larger type.
  const titleLines = wrap(title, 22, 3);
  const titleSize = titleLines.length >= 3 ? 64 : titleLines.length === 2 ? 76 : 88;
  // Fixed top anchor (matches the reference card): first baseline at y=300,
  // lines flow downward. No vertical centering.
  const firstBaseline = 300;
  const lineStep = titleSize + 14;

  const titlePaths = titleLines
    .map((line, i) =>
      text(line, { x: 88, y: firstBaseline + i * lineStep, size: titleSize, fill: INK, bold: true }),
    )
    .join("\n  ");

  const titleBottom = firstBaseline + (titleLines.length - 1) * lineStep;
  const descY = titleBottom + 80;

  const descPath = description
    ? text(wrap(description, 64, 1)[0], { x: 90, y: descY, size: 30, fill: MUTED })
    : "";

  const datePath = date
    ? text(date, { x: 1110, y: 585, size: 24, fill: MUTED, anchor: "end" })
    : "";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#ffffff"/>
  <rect x="0" y="0" width="12" height="${H}" fill="${INK}"/>
  ${text(label, { x: 90, y: 150, size: 26, fill: MUTED, bold: true, letterSpacingPx: 2 })}
  ${titlePaths}
  ${descPath}
  <line x1="90" y1="540" x2="1110" y2="540" stroke="#e5e7eb" stroke-width="2"/>
  ${text(brand, { x: 90, y: 585, size: 26, fill: INK, bold: true })}
  ${datePath}
</svg>`;

  return sharp(Buffer.from(svg)).png().toBuffer();
}

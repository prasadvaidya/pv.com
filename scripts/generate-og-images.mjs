import sharp from "sharp";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";


const OG_OUT = resolve(process.argv[2] ?? "./public/og");
const ARTICLE_OUT = resolve(process.argv[3] ?? "./public/article");
mkdirSync(OG_OUT, { recursive: true });
mkdirSync(ARTICLE_OUT, { recursive: true });

const BG = "#f7f5f0";
const INK = "#111111";
const BLUE = "#1a5ce0";
const LINE = "#c9c7c1";
const CARD = "#ffffff";
const EDGE = "#e3e1da";
const WARM = "#f6e6cf";
const COOL = "#dee4f6";
const FONT = "Helvetica Neue, Helvetica, Arial, sans-serif";

const sun = (cx, cy) => `
  <g stroke="#c9a86a" stroke-width="2.4" stroke-linecap="round" fill="none">
    <circle cx="${cx}" cy="${cy}" r="8"/>
    ${[0, 45, 90, 135, 180, 225, 270, 315]
      .map((deg) => {
        const r = (deg * Math.PI) / 180;
        return `<line x1="${cx + Math.cos(r) * 14}" y1="${cy + Math.sin(r) * 14}" x2="${
          cx + Math.cos(r) * 19
        }" y2="${cy + Math.sin(r) * 19}"/>`;
      })
      .join("")}
  </g>`;

const moon = (cx, cy) =>
  `<path d="M ${cx + 6} ${cy - 11} a 13 13 0 1 0 10 20 a 15 15 0 0 1 -10 -20 z" fill="#5b6b93"/>`;

const textLines = (x, y, lines, size, gap) =>
  lines
    .map(
      (line, i) =>
        `<text x="${x}" y="${y + i * gap}" fill="${INK}" font-family="${FONT}" font-size="${size}" font-weight="800" letter-spacing="-1.5">${line}</text>`
    )
    .join("");

const bar = (x, y, w, filled) => `
  <rect x="${x}" y="${y}" width="${w}" height="5" rx="2.5" fill="${LINE}"/>
  <rect x="${x}" y="${y}" width="${w * filled}" height="5" rx="2.5" fill="${BLUE}"/>`;

const noteCard = (x, y, w, h, lines = 4) => `
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${CARD}" stroke="${EDGE}" stroke-width="1.5"/>
  <rect x="${x + 20}" y="${y + 20}" width="22" height="22" rx="5" fill="${BLUE}"/>
  <rect x="${x + 54}" y="${y + 29}" width="${w - 96}" height="5" rx="2.5" fill="${LINE}"/>
  ${Array.from({ length: lines }, (_, i) => {
    const width = i === lines - 1 ? (w - 40) * 0.55 : w - 40;
    return `<rect x="${x + 20}" y="${y + 62 + i * 15}" width="${width}" height="5" rx="2.5" fill="${LINE}" opacity="0.75"/>`;
  }).join("")}`;

const pauseBadge = (cx, cy) => `
  <circle cx="${cx}" cy="${cy}" r="17" fill="${BLUE}"/>
  <rect x="${cx - 6}" y="${cy - 7}" width="4" height="14" rx="1.5" fill="#fff"/>
  <rect x="${cx + 2}" y="${cy - 7}" width="4" height="14" rx="1.5" fill="#fff"/>`;

const playBadge = (cx, cy) => `
  <circle cx="${cx}" cy="${cy}" r="17" fill="${BLUE}"/>
  <path d="M ${cx - 5} ${cy - 8} L ${cx + 8} ${cy} L ${cx - 5} ${cy + 8} z" fill="#fff"/>`;

const divider = (x) =>
  `<line x1="${x}" y1="170" x2="${x}" y2="470" stroke="#cfcdc6" stroke-width="2" stroke-dasharray="5 9"/>`;

// --- one illustration per funnel page -------------------------------------

const handoffScene = `
  <ellipse cx="758" cy="318" rx="118" ry="98" fill="${WARM}" opacity="0.55"/>
  <ellipse cx="1046" cy="318" rx="118" ry="98" fill="${COOL}" opacity="0.6"/>
  ${sun(758, 212)}
  ${moon(1040, 212)}
  ${divider(902)}
  ${noteCard(662, 258, 192, 132, 3)}
  ${bar(682, 356, 96, 0.62)}
  ${pauseBadge(830, 358)}
  ${noteCard(950, 258, 192, 132, 3)}
  ${bar(970, 356, 96, 0.62)}
  ${playBadge(1118, 358)}
  <path d="M 854 358 C 880 358, 884 330, 902 330 C 920 330, 924 358, 950 358"
        fill="none" stroke="${BLUE}" stroke-width="2.5"/>
  <circle cx="902" cy="330" r="7" fill="${BG}" stroke="${BLUE}" stroke-width="2.5"/>`;

const lanesScene = `
  <ellipse cx="900" cy="320" rx="200" ry="150" fill="${COOL}" opacity="0.45"/>
  ${[228, 300, 372]
    .map((y, i) => {
      const active = i === 1;
      return `
    <rect x="712" y="${y}" width="376" height="46" rx="10" fill="${CARD}"
          stroke="${active ? BLUE : EDGE}" stroke-width="${active ? 2.5 : 1.5}"/>
    <rect x="732" y="${y + 20}" width="${active ? 150 : 118}" height="6" rx="3"
          fill="${active ? BLUE : LINE}"/>
    <rect x="${active ? 898 : 866}" y="${y + 20}" width="${active ? 86 : 118}" height="6" rx="3" fill="${LINE}" opacity="0.7"/>`;
    })
    .join("")}
  <line x1="700" y1="234" x2="700" y2="412" stroke="${LINE}" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M 1094 323 C 1130 323, 1130 395, 1094 395" fill="none" stroke="${BLUE}"
        stroke-width="2.5" stroke-dasharray="5 7"/>
  <path d="M 1101 388 L 1092 395 L 1101 402" fill="none" stroke="${BLUE}" stroke-width="2.5"
        stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="700" cy="323" r="7" fill="${BLUE}"/>`;

const shutdownScene = `
  <ellipse cx="790" cy="316" rx="112" ry="96" fill="${WARM}" opacity="0.5"/>
  <ellipse cx="1046" cy="316" rx="96" ry="88" fill="${COOL}" opacity="0.6"/>
  ${sun(790, 206)}
  ${moon(1042, 206)}
  ${divider(924)}
  <rect x="690" y="248" width="204" height="176" rx="12" fill="${CARD}" stroke="${EDGE}" stroke-width="1.5"/>
  ${[0, 1, 2, 3].map((i) => {
    const y = 278 + i * 30;
    return `
    <rect x="712" y="${y}" width="15" height="15" rx="4" fill="none" stroke="${LINE}" stroke-width="2"/>
    <path d="M 715.5 ${y + 7.5} L 719 ${y + 11} L 724 ${y + 4}" fill="none" stroke="${BLUE}"
          stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="738" y="${y + 5}" width="${i === 3 ? 88 : 134}" height="5" rx="2.5" fill="${LINE}" opacity="0.8"/>`;
  }).join("")}
  <rect x="712" y="398" width="160" height="6" rx="3" fill="${BLUE}"/>
  <rect x="962" y="286" width="164" height="100" rx="12" fill="${CARD}" stroke="${EDGE}" stroke-width="1.5"/>
  <rect x="984" y="316" width="120" height="6" rx="3" fill="${LINE}" opacity="0.7"/>
  <rect x="984" y="338" width="82" height="6" rx="3" fill="${LINE}" opacity="0.7"/>
  <rect x="984" y="360" width="104" height="6" rx="3" fill="${BLUE}" opacity="0.35"/>
  <path d="M 894 336 L 956 336" stroke="${BLUE}" stroke-width="2.5" stroke-dasharray="5 7"/>
  <path d="M 949 329 L 957 336 L 949 343" fill="none" stroke="${BLUE}" stroke-width="2.5"
        stroke-linecap="round" stroke-linejoin="round"/>`;

const sparkScene = `
  <ellipse cx="770" cy="318" rx="108" ry="104" fill="${WARM}" opacity="0.55"/>
  <ellipse cx="1046" cy="318" rx="118" ry="98" fill="${COOL}" opacity="0.55"/>
  ${divider(902)}
  ${[
    22, 44, 68, 96, 74, 52, 88, 116, 90, 60, 38, 66, 94, 70, 44, 26
  ]
    .map((h, i) => {
      const x = 682 + i * 11;
      return `<rect x="${x}" y="${318 - h / 2}" width="5" height="${h}" rx="2.5" fill="${BLUE}" opacity="${
        0.35 + (i % 5) * 0.13
      }"/>`;
    })
    .join("")}
  <path d="M 806 214 l 6 15 15 6 -15 6 -6 15 -6 -15 -15 -6 15 -6 z" fill="#c9a86a"/>
  <rect x="950" y="240" width="196" height="156" rx="12" fill="${CARD}" stroke="${EDGE}" stroke-width="1.5"/>
  ${[16, 30, 44, 34, 22, 40, 52, 36, 24, 14]
    .map((h, i) => {
      const x = 972 + i * 10;
      return `<rect x="${x}" y="${288 - h / 2}" width="4" height="${h}" rx="2" fill="${BLUE}" opacity="0.75"/>`;
    })
    .join("")}
  <rect x="972" y="326" width="152" height="5" rx="2.5" fill="${LINE}" opacity="0.8"/>
  <rect x="972" y="344" width="118" height="5" rx="2.5" fill="${LINE}" opacity="0.8"/>
  <rect x="972" y="362" width="86" height="5" rx="2.5" fill="${BLUE}" opacity="0.4"/>
  <path d="M 838 318 C 866 318, 874 300, 902 300 C 930 300, 926 318, 946 318"
        fill="none" stroke="${BLUE}" stroke-width="2.5"/>
  <circle cx="902" cy="300" r="7" fill="${BG}" stroke="${BLUE}" stroke-width="2.5"/>`;

// Three engines (SEO, AEO, GEO) fed from one reader. Centred on (900, 320) like the
// other scenes so the article crops stay framed.
const enginesScene = `
  <ellipse cx="900" cy="320" rx="210" ry="150" fill="${COOL}" opacity="0.45"/>
  <circle cx="712" cy="300" r="20" fill="${BLUE}"/>
  <path d="M 682 352 C 682 326, 742 326, 742 352 Z" fill="${BLUE}"/>
  ${[
    { y: 226, label: "SEO", fill: 0.7 },
    { y: 298, label: "AEO", fill: 0.5 },
    { y: 370, label: "GEO", fill: 0.85 }
  ]
    .map(
      ({ y, label, fill }) => `
    <path d="M 746 320 C 782 320, 782 ${y + 23}, 818 ${y + 23}" fill="none" stroke="${BLUE}" stroke-width="2.5"/>
    <rect x="818" y="${y}" width="270" height="46" rx="10" fill="${CARD}" stroke="${EDGE}" stroke-width="1.5"/>
    <text x="838" y="${y + 30}" fill="${INK}" font-family="${FONT}" font-size="20" font-weight="800" letter-spacing="1">${label}</text>
    ${bar(902, y + 21, 166, fill)}`
    )
    .join("")}`;

// First 10 customers (filled) -> ask why -> the next 40 (a few already won). Centred on
// (900, 320) like the other scenes so the article crops stay framed.
const customersScene = `
  <ellipse cx="760" cy="320" rx="104" ry="100" fill="${WARM}" opacity="0.55"/>
  <ellipse cx="1030" cy="320" rx="128" ry="112" fill="${COOL}" opacity="0.6"/>
  <text x="760" y="262" text-anchor="middle" fill="${INK}" font-family="${FONT}" font-size="26" font-weight="800">10</text>
  ${[0, 1, 2, 3, 4]
    .flatMap((col) =>
      [0, 1].map(
        (row) => `<circle cx="${712 + col * 24}" cy="${304 + row * 32}" r="8.5" fill="${BLUE}"/>`
      )
    )
    .join("")}
  <path d="M 828 320 C 850 320, 856 320, 872 320" fill="none" stroke="${BLUE}" stroke-width="2.5"/>
  <circle cx="888" cy="320" r="16" fill="${BG}" stroke="${BLUE}" stroke-width="2.5"/>
  <text x="888" y="327" text-anchor="middle" fill="${BLUE}" font-family="${FONT}" font-size="19" font-weight="800">?</text>
  <path d="M 904 320 C 918 320, 924 320, 938 320" fill="none" stroke="${BLUE}" stroke-width="2.5"
        stroke-dasharray="5 6"/>
  <path d="M 932 313 L 940 320 L 932 327" fill="none" stroke="${BLUE}" stroke-width="2.5"
        stroke-linecap="round" stroke-linejoin="round"/>
  <text x="1030" y="248" text-anchor="middle" fill="${INK}" font-family="${FONT}" font-size="26" font-weight="800">40</text>
  ${Array.from({ length: 40 }, (_, i) => {
    const col = i % 8;
    const row = Math.floor(i / 8);
    const won = i < 6;
    return `<circle cx="${953 + col * 22}" cy="${276 + row * 22}" r="6.5" fill="${won ? BLUE : CARD}"
            stroke="${won ? BLUE : LINE}" stroke-width="1.8"/>`;
  }).join("")}`;

// Head-and-shoulders profile facing left, drawn in its own units and placed with a transform.
const HEAD_PATH = `M 520 900 C 525 830, 520 775, 460 740 C 390 715, 345 680, 345 620
  C 348 575, 385 540, 395 480 C 440 330, 420 110, 250 50 C 140 15, 55 70, 45 170
  C 40 215, 45 240, 38 262 C 25 295, -2 322, -18 342 C -25 353, 0 364, 22 366
  C 20 378, 8 388, 12 398 C 14 408, 22 412, 18 422 C 14 432, 20 440, 26 446
  C 30 462, 26 478, 38 494 C 55 520, 110 528, 150 524 C 158 560, 165 600, 168 640
  C 170 700, 80 730, -20 760 C -120 790, -150 840, -150 900 Z`;

const BRAIN_NODES = [
  [235, 205], [130, 150], [185, 108], [262, 95], [332, 130], [372, 200],
  [330, 268], [250, 292], [160, 262], [108, 212], [200, 168], [300, 205]
];
const BRAIN_EDGES = [
  [0, 10], [0, 11], [0, 7], [0, 8], [0, 3], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6],
  [6, 7], [7, 8], [8, 9], [9, 1], [10, 1], [11, 4], [11, 6], [10, 2]
];

const tiltedCard = (x, y, angle, s) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s}) translate(-60 -48)">${noteCard(0, 0, 120, 96, 2)}</g>`;

const secondBrainScene = `
  <ellipse cx="1045" cy="300" rx="150" ry="150" fill="${WARM}" opacity="0.65"/>
  <path d="M 742 468 C 752 360, 860 250, 988 250" fill="none" stroke="${BLUE}" stroke-width="2.5"
        stroke-dasharray="5 7"/>
  ${tiltedCard(742, 440, -7, 1)}
  ${tiltedCard(842, 318, 6, 0.78)}
  ${tiltedCard(918, 252, -4, 0.58)}
  <g transform="translate(965 150) scale(0.42)">
    <path d="${HEAD_PATH}" fill="${INK}"/>
    <path d="M 55 238 C 110 230, 170 215, 235 205" fill="none" stroke="#9bbcff" stroke-width="5"
          stroke-dasharray="12 14"/>
    ${BRAIN_EDGES.map(([a, b]) => `<line x1="${BRAIN_NODES[a][0]}" y1="${BRAIN_NODES[a][1]}" x2="${BRAIN_NODES[b][0]}" y2="${BRAIN_NODES[b][1]}" stroke="#6f93e8" stroke-width="4"/>`).join("")}
    <circle cx="235" cy="205" r="40" fill="#9bbcff" opacity="0.18"/>
    ${BRAIN_NODES.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === 0 ? 20 : 12}" fill="${i % 5 === 3 ? "#f2c27b" : "#9bbcff"}"/>`).join("")}
  </g>`;

// Two padlocks: the internet's lock is swapped for you (blue, refresh badge); crypto's lock waits
// for its holder (outline, dashed arrow from a person). Centred on (900, 320) like the other scenes.
const padlock = (cx, cy, filled) => `
  <path d="M ${cx - 30} ${cy - 18} L ${cx - 30} ${cy - 46} A 30 30 0 0 1 ${cx + 30} ${cy - 46} L ${cx + 30} ${cy - 18}"
        fill="none" stroke="${filled ? BLUE : INK}" stroke-width="11" stroke-linecap="round"/>
  <rect x="${cx - 52}" y="${cy - 22}" width="104" height="84" rx="14"
        fill="${filled ? BLUE : CARD}" stroke="${filled ? BLUE : INK}" stroke-width="3"/>
  <circle cx="${cx}" cy="${cy + 12}" r="9" fill="${filled ? "#fff" : INK}"/>
  <rect x="${cx - 3.5}" y="${cy + 14}" width="7" height="24" rx="3.5" fill="${filled ? "#fff" : INK}"/>`;

const refreshBadge = (cx, cy) => `
  <circle cx="${cx}" cy="${cy}" r="20" fill="${CARD}" stroke="${BLUE}" stroke-width="2.5"/>
  <path d="M ${cx + 9} ${cy - 5} A 10 10 0 1 0 ${cx + 9} ${cy + 6}" fill="none" stroke="${BLUE}"
        stroke-width="2.8" stroke-linecap="round"/>
  <path d="M ${cx + 4} ${cy - 9} L ${cx + 10} ${cy - 5} L ${cx + 13} ${cy - 12}" fill="none" stroke="${BLUE}"
        stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`;

const locksScene = `
  <ellipse cx="770" cy="320" rx="118" ry="112" fill="${COOL}" opacity="0.6"/>
  <ellipse cx="1036" cy="320" rx="118" ry="112" fill="${WARM}" opacity="0.6"/>
  ${divider(902)}
  ${padlock(770, 318, true)}
  ${refreshBadge(818, 372)}
  <text x="770" y="428" text-anchor="middle" fill="${INK}" font-family="${FONT}" font-size="20" font-weight="800" letter-spacing="2">HTTPS</text>
  ${padlock(1040, 318, false)}
  <circle cx="964" cy="236" r="11" fill="${INK}"/>
  <path d="M 946 272 C 946 254, 982 254, 982 272 Z" fill="${INK}"/>
  <path d="M 986 262 C 1006 262, 1012 268, 1016 280" fill="none" stroke="${BLUE}" stroke-width="2.5"
        stroke-dasharray="5 6"/>
  <path d="M 1009 276 L 1017 283 L 1021 273" fill="none" stroke="${BLUE}" stroke-width="2.5"
        stroke-linecap="round" stroke-linejoin="round"/>
  <text x="1040" y="428" text-anchor="middle" fill="${INK}" font-family="${FONT}" font-size="20" font-weight="800" letter-spacing="2">CRYPTO</text>`;

const cards = [
  {
    slug: "mental-offloading",
    file: "mental-offloading.png",
    eyebrow: "MENTAL OFFLOADING",
    lines: ["Put work down", "without losing", "your place."],
    scene: handoffScene
  },
  {
    slug: "work-context-switching",
    file: "work-context-switching.png",
    eyebrow: "WORK CONTINUITY",
    lines: ["Switch tasks", "without losing", "context."],
    scene: lanesScene
  },
  {
    slug: "end-of-day-shutdown",
    file: "end-of-day-shutdown.png",
    eyebrow: "EVENING RESET",
    lines: ["A shutdown ritual", "for the work you", "did not finish."],
    size: 58,
    gap: 72,
    scene: shutdownScene
  },
  {
    slug: "creative-idea-capture",
    file: "creative-idea-capture.png",
    eyebrow: "CREATIVE CONTINUITY",
    lines: ["Capture the idea", "before the spark", "fades."],
    size: 60,
    gap: 74,
    scene: sparkScene
  },
  {
    slug: "seo-aeo-geo-for-your-icp",
    file: "seo-aeo-geo-for-your-icp.png",
    eyebrow: "SEO · AEO · GEO",
    lines: ["One page,", "three engines,", "written for", "your ICP."],
    size: 56,
    gap: 66,
    scene: enginesScene
  },
  {
    slug: "how-to-get-first-saas-customers",
    file: "how-to-get-first-saas-customers.png",
    eyebrow: "FIRST CUSTOMERS",
    lines: ["Your first 10", "customers, and", "the next 40."],
    size: 58,
    gap: 72,
    scene: customersScene
  },
  {
    slug: "why-your-second-brain-isnt-working",
    file: "why-your-second-brain-isnt-working.png",
    eyebrow: "SECOND BRAINS",
    lines: ["Your second", "brain is just", "a wiki."],
    scene: secondBrainScene
  },
  {
    slug: "is-crypto-quantum-safe",
    file: "is-crypto-quantum-safe.png",
    eyebrow: "QUANTUM &amp; CRYPTO",
    lines: ["The internet", "changes its locks.", "Crypto waits", "for you."],
    size: 56,
    gap: 66,
    scene: locksScene
  }
];

for (const card of cards) {
  const size = card.size ?? 64;
  const gap = card.gap ?? 78;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${BG}"/>
  ${card.scene}
  <text x="60" y="205" fill="${BLUE}" font-family="${FONT}" font-size="25" font-weight="700" letter-spacing="5.5">${card.eyebrow}</text>
  ${textLines(60, 285, card.lines, size, gap)}
</svg>`;

  const out = resolve(OG_OUT, card.file);
  const info = await sharp(Buffer.from(svg))
    .png({ compressionLevel: 9, palette: true, quality: 92, effort: 10 })
    .toFile(out);
  console.log(`${card.file}  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(1)} KB`);
}

// Article structured data uses illustration-only images rather than social cards
// with large embedded text. Google recommends providing 16:9, 4:3, and 1:1 crops.
const articleVariants = [
  { suffix: "16x9", width: 1200, height: 675, scale: 1.55 },
  { suffix: "4x3", width: 1200, height: 900, scale: 1.75 },
  { suffix: "1x1", width: 1200, height: 1200, scale: 2 }
];

for (const card of cards) {
  for (const variant of articleVariants) {
    const transform = `translate(${variant.width / 2} ${variant.height / 2}) scale(${variant.scale}) translate(-900 -320)`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${variant.width}" height="${variant.height}" viewBox="0 0 ${variant.width} ${variant.height}">
  <rect width="${variant.width}" height="${variant.height}" fill="${BG}"/>
  <g transform="${transform}">${card.scene}</g>
</svg>`;

    const file = `${card.slug}-${variant.suffix}.png`;
    const out = resolve(ARTICLE_OUT, file);
    const info = await sharp(Buffer.from(svg))
      .png({ compressionLevel: 9, palette: true, quality: 92, effort: 10 })
      .toFile(out);
    console.log(`article/${file}  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(1)} KB`);
  }
}

/**
 * Round 4: geometric, rounded icons that each say what ResumEase does.
 * Unlike rounds 1 to 3, these are separate concepts, not one-change variants.
 * Shapes sit on a 64 x 64 grid and use three tones: main, accent, ink.
 */

export type IconTone = 'main' | 'accent' | 'ink';

export interface IconShape {
  d: string;
  tone: IconTone;
  /** Stroke width for line shapes; omitted means a filled shape. */
  stroke?: number;
}

export interface IconConcept {
  id: string;
  label: string;
  /** What the shape says about the product, in plain words. */
  idea: string;
  shapes: IconShape[];
}

const rect = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y} H${x + w - r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h - r} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} H${x + r} A${r} ${r} 0 0 1 ${x} ${y + h - r} V${y + r} A${r} ${r} 0 0 1 ${x + r} ${y} Z`;

export const ICON_CONCEPTS: IconConcept[] = [
  {
    id: 'r4-fold',
    label: 'Folded corner',
    idea: 'A page reduced to two shapes: a rounded sheet with its corner cut, and the dog-ear as a separate rounded triangle.',
    shapes: [
      { d: 'M20 7 H36 L57 28 V45 A12 12 0 0 1 45 57 H20 A12 12 0 0 1 8 45 V19 A12 12 0 0 1 20 7 Z', tone: 'main' },
      { d: 'M40.5 7.5 L56.5 23.5 H44.5 A4 4 0 0 1 40.5 19.5 Z', tone: 'accent' },
    ],
  },
  {
    id: 'r4-sections',
    label: 'Sections',
    idea: 'A resume read from across the room: a bold header, then sections that ease shorter.',
    shapes: [
      { d: rect(9, 9, 46, 13, 6.5), tone: 'accent' },
      { d: rect(9, 27, 38, 10, 5), tone: 'main' },
      { d: rect(9, 42, 28, 10, 5), tone: 'main' },
      { d: rect(42, 42, 10, 10, 5), tone: 'accent' },
    ],
  },
  {
    id: 'r4-braces',
    label: 'Braces',
    idea: 'JSON in, resume out: curly braces hold two text lines, the way the app turns data into a page.',
    shapes: [
      { d: 'M22 9 Q14 9 14 17 V25 Q14 32 8 32 Q14 32 14 39 V47 Q14 55 22 55', tone: 'main', stroke: 6 },
      { d: 'M42 9 Q50 9 50 17 V25 Q50 32 56 32 Q50 32 50 39 V47 Q50 55 42 55', tone: 'main', stroke: 6 },
      { d: 'M25 26 H39', tone: 'accent', stroke: 6 },
      { d: 'M25 38 H34', tone: 'accent', stroke: 6 },
    ],
  },
  {
    id: 'r4-stack',
    label: 'Tailored copy',
    idea: 'One base resume with a tailored copy stepping forward, like each posting gets its own version.',
    shapes: [
      { d: rect(8, 6, 32, 42, 9), tone: 'accent' },
      { d: rect(22, 16, 34, 42, 9), tone: 'main' },
      { d: 'M30 30 H47', tone: 'ink', stroke: 5 },
      { d: 'M30 40 H42', tone: 'ink', stroke: 5 },
    ],
  },
  {
    id: 'r4-rise',
    label: 'Rise',
    idea: 'Three rounded columns climbing an ease-out curve: the career step the resume is for.',
    shapes: [
      { d: rect(9, 34, 12, 22, 6), tone: 'main' },
      { d: rect(26, 20, 12, 36, 6), tone: 'main' },
      { d: rect(43, 8, 12, 48, 6), tone: 'accent' },
    ],
  },
  {
    id: 'r4-check',
    label: 'Parse-ready',
    idea: 'A rounded page with a check cut through it: the app checks that ATS parsers can read the resume.',
    shapes: [
      { d: rect(11, 5, 42, 54, 11), tone: 'main' },
      { d: 'M22 17 H38', tone: 'ink', stroke: 5 },
      { d: 'M21 35 L29 43 L44 27', tone: 'accent', stroke: 6 },
    ],
  },
];

export const RECOMMENDED_ICON = 'r4-braces';

export const findIconConcept = (id: string | null | undefined): IconConcept | undefined =>
  ICON_CONCEPTS.find((concept) => concept.id === id);

export interface IconColors {
  main: string;
  accent: string;
  ink: string;
}

/** Mirrors --logo-page, --logo-flap and --logo-ink in globals.css. */
export const ICON_COLORS: Record<'dark' | 'light', IconColors> = {
  dark: { main: '#D9ECFF', accent: '#89B4FA', ink: '#1E1E2E' },
  light: { main: '#0E2A47', accent: '#4A86C8', ink: '#D9ECFF' },
};

/** Same-color outline with round joins on filled shapes, so every corner reads rounded. */
export const ICON_SOFTEN = 2;

export const iconSvg = (concept: IconConcept, colors: IconColors, size = 64): string => {
  const body = concept.shapes
    .map(({ d, tone, stroke }) => {
      const color = colors[tone];
      return stroke
        ? `<path d="${d}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"/>`
        : `<path d="${d}" fill="${color}" stroke="${color}" stroke-width="${ICON_SOFTEN}" stroke-linejoin="round"/>`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}">${body}</svg>`;
};

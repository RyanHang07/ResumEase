/**
 * The ResumEase mark: curly braces around two text lines. Braces are the syntax
 * of both JSON and LaTeX, the two formats the app turns into a resume.
 * Drawn on a 64 x 64 grid with rounded strokes. The design rounds that led here
 * live on the "ResumEase logo exploration" canvas and in git history.
 */

export type MarkTone = 'main' | 'accent';

export interface MarkStroke {
  d: string;
  tone: MarkTone;
  width: number;
}

export const BRACES_STROKES: MarkStroke[] = [
  { d: 'M22 9 Q14 9 14 17 V25 Q14 32 8 32 Q14 32 14 39 V47 Q14 55 22 55', tone: 'main', width: 6 },
  { d: 'M42 9 Q50 9 50 17 V25 Q50 32 56 32 Q50 32 50 39 V47 Q50 55 42 55', tone: 'main', width: 6 },
  { d: 'M25 26 H39', tone: 'accent', width: 6 },
  { d: 'M25 38 H34', tone: 'accent', width: 6 },
];

export interface MarkColors {
  main: string;
  accent: string;
}

/** Mirrors --logo-page and --logo-flap in globals.css. */
export const MARK_COLORS: Record<'dark' | 'light', MarkColors> = {
  dark: { main: '#D9ECFF', accent: '#89B4FA' },
  light: { main: '#0E2A47', accent: '#4A86C8' },
};

const strokesSvg = (strokes: MarkStroke[], colors: MarkColors): string =>
  strokes
    .map(
      ({ d, tone, width }) =>
        `<path d="${d}" fill="none" stroke="${colors[tone]}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`
    )
    .join('');

/** The bare mark, for places with their own background (public/branding.svg). */
export const markSvg = (colors: MarkColors, size = 64): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}">${strokesSvg(BRACES_STROKES, colors)}</svg>`;

/**
 * App icon: the mark on a rounded navy tile, so it reads on light and dark tab
 * strips and home screens. `small` is the 16 and 32 px cut: the mark fills more of
 * the tile, strokes get heavier and the short second line is dropped, so the
 * braces stay legible as a few pixels. Source for favicon.ico, icon.svg and
 * apple-icon.png (scripts/export-icon-svgs.mts, then scripts/build-icons.py).
 */
export const tileSvg = (size = 64, small = false): string => {
  const scale = small ? 0.86 : 0.7;
  const strokes = small
    ? BRACES_STROKES.slice(0, 3).map((stroke) => ({ ...stroke, width: stroke.width * 1.45 }))
    : BRACES_STROKES;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}"><rect width="64" height="64" rx="14" fill="${MARK_COLORS.light.main}"/><g transform="translate(32 32) scale(${scale}) translate(-32 -32)">${strokesSvg(strokes, MARK_COLORS.dark)}</g></svg>`;
};

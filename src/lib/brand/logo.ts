/**
 * ResumEase mark, built from one parametric base.
 *
 * Every variant in LOGO_VARIANTS changes exactly one parameter of BASE_LOGO,
 * so the comparison reads as "same mark, one direction moved".
 * Geometry lives on a 64 x 64 grid; every corner and stroke end is rounded.
 */

export type FoldCorner = 'tr' | 'br';
export type FoldShape = 'cut' | 'curl';
export type LineAlign = 'left' | 'ease';
export type Glyph = 'lines' | 'r';

export interface LogoParams {
  /** Radius of the page's three plain corners. */
  cornerRadius: number;
  /** Straight dog-ear, or a rounded quarter-circle curl. */
  foldShape: FoldShape;
  /** Which corner the fold sits on. */
  foldCorner: FoldCorner;
  /** Text lines flush left, or line ends that trace an ease-out curve. */
  lineAlign: LineAlign;
  /** Rotation of the whole mark, in degrees. */
  tilt: number;
  /** Abstract text lines, or a rounded R. */
  glyph: Glyph;
}

export const BASE_LOGO: LogoParams = {
  cornerRadius: 10,
  foldShape: 'cut',
  foldCorner: 'tr',
  lineAlign: 'left',
  tilt: 0,
  glyph: 'lines',
};

export interface LogoVariant {
  id: string;
  label: string;
  /** The one parameter this variant moves, in plain words. */
  change: string;
  params: LogoParams;
}

const variant = (
  id: string,
  label: string,
  change: string,
  override: Partial<LogoParams>
): LogoVariant => ({ id, label, change, params: { ...BASE_LOGO, ...override } });

export const LOGO_VARIANTS: LogoVariant[] = [
  variant('base', 'Base', 'Starting point: rounded page, dog-ear fold, three text lines', {}),
  variant('soft', 'Soft corners', 'Corner radius 10 to 18', { cornerRadius: 18 }),
  variant('curl', 'Curl fold', 'Fold shape: straight dog-ear to a round curl', { foldShape: 'curl' }),
  variant('turn', 'Page turn', 'Fold corner: top right to bottom right', { foldCorner: 'br' }),
  variant('ease', 'Ease lines', 'Line ends: flush left to an ease-out curve', { lineAlign: 'ease' }),
  variant('tilt', 'Tilt', 'Rotation: 0 to -8 degrees', { tilt: -8 }),
  variant('letter', 'Letter R', 'Inside the page: text lines to a rounded R', { glyph: 'r' }),
];

export const DEFAULT_LOGO_VARIANT_ID = 'base';

export const findLogoVariant = (id: string | null | undefined): LogoVariant | undefined =>
  LOGO_VARIANTS.find((candidate) => candidate.id === id);

// Page box on the 64 grid
const X0 = 9;
const X1 = 55;
const Y0 = 4;
const Y1 = 60;
const FOLD = 15;
const FLAP_ROUND = 3;
export const LOGO_STROKE = 5.5;
/** Same-color outline with round joins, so the fold's sharp joins read rounded too. */
export const EDGE_SOFTEN = 2;

const n = (value: number) => Number(value.toFixed(2));

const pagePath = ({ cornerRadius: r, foldShape, foldCorner }: LogoParams): string => {
  const f = FOLD;
  const parts = [`M${n(X0 + r)} ${Y0}`];

  if (foldCorner === 'tr') {
    parts.push(`L${X1 - f} ${Y0}`);
    parts.push(foldShape === 'cut' ? `L${X1} ${Y0 + f}` : `A${f} ${f} 0 0 0 ${X1} ${Y0 + f}`);
  } else {
    parts.push(`L${n(X1 - r)} ${Y0}`, `A${r} ${r} 0 0 1 ${X1} ${n(Y0 + r)}`);
  }

  if (foldCorner === 'br') {
    parts.push(`L${X1} ${Y1 - f}`);
    parts.push(foldShape === 'cut' ? `L${X1 - f} ${Y1}` : `A${f} ${f} 0 0 0 ${X1 - f} ${Y1}`);
  } else {
    parts.push(`L${X1} ${n(Y1 - r)}`, `A${r} ${r} 0 0 1 ${n(X1 - r)} ${Y1}`);
  }

  parts.push(`L${n(X0 + r)} ${Y1}`, `A${r} ${r} 0 0 1 ${X0} ${n(Y1 - r)}`);
  parts.push(`L${X0} ${n(Y0 + r)}`, `A${r} ${r} 0 0 1 ${n(X0 + r)} ${Y0}`, 'Z');
  return parts.join(' ');
};

const flapPath = ({ foldShape, foldCorner }: LogoParams): string => {
  const f = FOLD;
  const k = FLAP_ROUND;
  const fx = X1 - f;
  if (foldCorner === 'tr') {
    const fy = Y0 + f;
    return foldShape === 'cut'
      ? `M${fx} ${Y0} L${fx} ${fy - k} Q${fx} ${fy} ${fx + k} ${fy} L${X1} ${fy} Z`
      : `M${fx} ${Y0} A${f} ${f} 0 0 1 ${X1} ${fy} L${fx + k} ${fy} Q${fx} ${fy} ${fx} ${fy - k} Z`;
  }
  const fy = Y1 - f;
  return foldShape === 'cut'
    ? `M${fx} ${Y1} L${fx} ${fy + k} Q${fx} ${fy} ${fx + k} ${fy} L${X1} ${fy} Z`
    : `M${fx} ${Y1} A${f} ${f} 0 0 0 ${X1} ${fy} L${fx + k} ${fy} Q${fx} ${fy} ${fx} ${fy + k} Z`;
};

const easeOut = (t: number) => 1 - (1 - t) * (1 - t);

const linePaths = ({ lineAlign }: LogoParams): string[] => {
  const left = X0 + 9;
  const rows = [26, 35, 44];
  const widths =
    lineAlign === 'left'
      ? [26, 26, 14]
      : rows.map((_, index) => 10 + 18 * easeOut(index / (rows.length - 1)));
  return rows.map((y, index) => `M${left} ${y} H${n(left + widths[index])}`);
};

const glyphRPaths = (): string[] => {
  const stem = 22;
  return [
    `M${stem} 46 V22 H29.5 A6.75 6.75 0 0 1 29.5 35.5 H${stem}`,
    'M29 35.5 Q35.5 38.5 39 46',
  ];
};

export interface LogoGeometry {
  page: string;
  flap: string;
  strokes: string[];
  transform?: string;
}

export const logoGeometry = (params: LogoParams): LogoGeometry => ({
  page: pagePath(params),
  flap: flapPath(params),
  strokes: params.glyph === 'r' ? glyphRPaths() : linePaths(params),
  transform: params.tilt ? `rotate(${params.tilt} 32 32)` : undefined,
});

export interface LogoColors {
  page: string;
  flap: string;
  ink: string;
}

/** Light page on dark UI (the app's Catppuccin Mocha default), dark page on light UI. Mirrors --logo-* in globals.css. */
export const LOGO_COLORS: Record<'dark' | 'light', LogoColors> = {
  dark: { page: '#D9ECFF', flap: '#89B4FA', ink: '#1E1E2E' },
  light: { page: '#0E2A47', flap: '#4A86C8', ink: '#D9ECFF' },
};

/** Standalone SVG string, for favicons, exports and the comparison sheet. */
export const logoSvg = (params: LogoParams, colors: LogoColors, size = 64): string => {
  const geometry = logoGeometry(params);
  const strokes = geometry.strokes
    .map(
      (d) =>
        `<path d="${d}" fill="none" stroke="${colors.ink}" stroke-width="${LOGO_STROKE}" stroke-linecap="round" stroke-linejoin="round"/>`
    )
    .join('');
  const group = geometry.transform ? ` transform="${geometry.transform}"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}"><g${group}><path d="${geometry.page}" fill="${colors.page}" stroke="${colors.page}" stroke-width="${EDGE_SOFTEN}" stroke-linejoin="round"/><path d="${geometry.flap}" fill="${colors.flap}" stroke="${colors.flap}" stroke-width="${EDGE_SOFTEN}" stroke-linejoin="round"/>${strokes}</g></svg>`;
};

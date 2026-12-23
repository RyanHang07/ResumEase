/**
 * ResumEase mark, built from one parametric base.
 *
 * The base borrows LaTeX's identity: inside a rounded page sits an "RE" monogram
 * whose E is lowered and kerned in, the way TeX sets the E in its own logo
 * (and the way the capital E in "ResumEase" is lowered in the wordmark).
 *
 * Every variant in LOGO_VARIANTS changes exactly one parameter of BASE_LOGO,
 * so the comparison reads as "same mark, one direction moved".
 * Geometry lives on a 64 x 64 grid; every corner and stroke end is rounded.
 */

export type FoldCorner = 'tr' | 'br';
export type FoldShape = 'cut' | 'curl';
export type LineAlign = 'left' | 'ease';
export type Glyph = 'lines' | 'r' | 're';
export type Kern = 'tex' | 'tucked';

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
  /** Abstract text lines, a rounded R, or the TeX-style "RE" with a lowered E. */
  glyph: Glyph;
  /** Rounded slab serifs on the letters, after Computer Modern. */
  serif: boolean;
  /** Thin horizontals and thick verticals, the stress of a modern face like Computer Modern. */
  contrast: boolean;
  /** Gap before the lowered E: TeX's own kern, or tucked under the R's leg. */
  kern: Kern;
}

export const BASE_LOGO: LogoParams = {
  cornerRadius: 10,
  foldShape: 'cut',
  foldCorner: 'tr',
  lineAlign: 'left',
  tilt: 0,
  glyph: 're',
  serif: false,
  contrast: false,
  kern: 'tex',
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
  variant('base', 'Base', 'Starting point: rounded page, dog-ear fold, R with a TeX-lowered E', {}),
  variant('soft', 'Soft corners', 'Corner radius 10 to 18', { cornerRadius: 18 }),
  variant('curl', 'Curl fold', 'Fold shape: straight dog-ear to a round curl', { foldShape: 'curl' }),
  variant('turn', 'Page turn', 'Fold corner: top right to bottom right', { foldCorner: 'br' }),
  variant('serif', 'Serifs', 'Letters: plain strokes to rounded Computer Modern serifs', { serif: true }),
  variant('contrast', 'Contrast', 'Stroke: even weight to thin horizontals, thick verticals', { contrast: true }),
  variant('kern', 'Tucked E', 'E spacing: TeX kern to tucked under the R', { kern: 'tucked' }),
];

/** The first exploration (text lines inside the page), kept for comparison at ?logo=lines. */
export const LEGACY_LINES_VARIANT: LogoVariant = variant(
  'lines',
  'Text lines',
  'First exploration: three text lines in place of the RE',
  { glyph: 'lines' }
);

export const DEFAULT_LOGO_VARIANT_ID = 'base';

export const findLogoVariant = (id: string | null | undefined): LogoVariant | undefined =>
  [...LOGO_VARIANTS, LEGACY_LINES_VARIANT].find((candidate) => candidate.id === id);

// Page box on the 64 grid
const X0 = 9;
const X1 = 55;
const Y0 = 4;
const Y1 = 60;
const FOLD = 15;
const FLAP_ROUND = 3;
export const LOGO_STROKE = 4.6;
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

export interface LogoStroke {
  d: string;
  /** Multiplier on LOGO_STROKE. */
  weight: number;
}

/**
 * R from y 16 to 36, E dropped 8 units (y 24 to 43), which is how TeX lowers the E
 * in its logo. The pair is centered across the page whatever the kern.
 */
const glyphREStrokes = ({ serif, contrast, kern }: LogoParams): LogoStroke[] => {
  const h = contrast ? 0.5 : 1;
  const gap = kern === 'tex' ? 17.5 : 13.5;
  const arm = 7.5;
  const half = LOGO_STROKE / 2;
  const width = gap + arm + 2 * half;
  const rx = n(32 - width / 2 + half);
  const ex = rx + gap;
  const strokes: LogoStroke[] = [
    { d: `M${rx} 36 V16`, weight: 1 },
    { d: `M${rx} 16 H${rx + 6} A5 5 0 0 1 ${rx + 6} 26 H${rx}`, weight: h },
    { d: `M${rx + 5} 26 L${rx + 11} 36`, weight: 1 },
    { d: `M${ex} 24 V43`, weight: 1 },
    { d: `M${ex} 24 H${ex + arm}`, weight: h },
    { d: `M${ex} 33.5 H${ex + arm - 1.5}`, weight: h },
    { d: `M${ex} 43 H${ex + arm}`, weight: h },
  ];
  if (serif) {
    const w = 0.6;
    strokes.push(
      { d: `M${rx - 3.5} 16 H${rx}`, weight: w },
      { d: `M${rx - 3.5} 36 H${rx + 3.5}`, weight: w },
      { d: `M${rx + 9} 36 H${rx + 13.5}`, weight: w },
      { d: `M${ex - 3.5} 24 H${ex}`, weight: w },
      { d: `M${ex - 3.5} 43 H${ex}`, weight: w },
      { d: `M${ex + arm} 24 V27.5`, weight: w },
      { d: `M${ex + arm} 43 V39.5`, weight: w },
    );
  }
  return strokes;
};

export interface LogoGeometry {
  page: string;
  flap: string;
  strokes: LogoStroke[];
  transform?: string;
}

const glyphStrokes = (params: LogoParams): LogoStroke[] => {
  if (params.glyph === 're') return glyphREStrokes(params);
  const paths = params.glyph === 'r' ? glyphRPaths() : linePaths(params);
  return paths.map((d) => ({ d, weight: 1 }));
};

export const logoGeometry = (params: LogoParams): LogoGeometry => ({
  page: pagePath(params),
  flap: flapPath(params),
  strokes: glyphStrokes(params),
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
      ({ d, weight }) =>
        `<path d="${d}" fill="none" stroke="${colors.ink}" stroke-width="${n(LOGO_STROKE * weight)}" stroke-linecap="round" stroke-linejoin="round"/>`
    )
    .join('');
  const group = geometry.transform ? ` transform="${geometry.transform}"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}"><g${group}><path d="${geometry.page}" fill="${colors.page}" stroke="${colors.page}" stroke-width="${EDGE_SOFTEN}" stroke-linejoin="round"/><path d="${geometry.flap}" fill="${colors.flap}" stroke="${colors.flap}" stroke-width="${EDGE_SOFTEN}" stroke-linejoin="round"/>${strokes}</g></svg>`;
};

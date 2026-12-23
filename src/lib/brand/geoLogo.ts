/**
 * Round 3: an abstract mark from rounded geometric modules on a 2 x 2 grid.
 * No letters and no page. Every variant moves exactly one parameter of BASE_GEO.
 */

export type Anchor = 'tl' | 'tr' | 'bl' | 'br';
export type ModuleShape =
  | { kind: 'quarter'; anchor: Anchor }
  | { kind: 'circle' }
  | { kind: 'square' };

export interface GeoParams {
  /** Space between the four modules. */
  gap: number;
  /** Top-left module: a quarter disc, anchored at one corner of its cell. */
  topLeft: Anchor;
  /** Top-right module. */
  topRight: 'circle' | 'quarter';
  /** Corner radius of the bottom-left rounded square. */
  squareRadius: number;
  /** Rotation of the whole mark, in degrees. */
  rotate: number;
  /** Two colors (accent on the circle and the last quarter) or one. */
  twoTone: boolean;
}

export const BASE_GEO: GeoParams = {
  gap: 4,
  topLeft: 'bl',
  topRight: 'circle',
  squareRadius: 7,
  rotate: 0,
  twoTone: true,
};

export interface GeoVariant {
  id: string;
  label: string;
  change: string;
  params: GeoParams;
}

const variant = (id: string, label: string, change: string, override: Partial<GeoParams>): GeoVariant => ({
  id,
  label,
  change,
  params: { ...BASE_GEO, ...override },
});

export const GEO_VARIANTS: GeoVariant[] = [
  variant('geo', 'Base', 'Starting point: quarter disc, circle, rounded square, quarter disc', {}),
  variant('geo-open', 'Open', 'Gap between modules: 4 to 9', { gap: 9 }),
  variant('geo-flip', 'Flipped arc', 'Top-left quarter: arc faces up-right to up-left', { topLeft: 'br' }),
  variant('geo-arcs', 'All arcs', 'Top-right module: circle to quarter disc', { topRight: 'quarter' }),
  variant('geo-soft', 'Soft square', 'Square corner radius: 7 to 10', { squareRadius: 10 }),
  variant('geo-diamond', 'Diamond', 'Rotation: 0 to 45 degrees', { rotate: 45 }),
  variant('geo-mono', 'One tone', 'Color: two tones to one', { twoTone: false }),
];

export const findGeoVariant = (id: string | null | undefined): GeoVariant | undefined =>
  GEO_VARIANTS.find((candidate) => candidate.id === id);

const CELL = 24;
const n = (value: number) => Number(value.toFixed(2));

const quarterPath = (x: number, y: number, anchor: Anchor): string => {
  const ax = anchor.endsWith('l') ? x : x + CELL;
  const ay = anchor.startsWith('t') ? y : y + CELL;
  const dx = anchor.endsWith('l') ? 1 : -1;
  const dy = anchor.startsWith('t') ? 1 : -1;
  const sweep = dx * dy < 0 ? 1 : 0;
  return `M${n(ax)} ${n(ay)} L${n(ax)} ${n(ay + dy * CELL)} A${CELL} ${CELL} 0 0 ${sweep} ${n(ax + dx * CELL)} ${n(ay)} Z`;
};

const circlePath = (x: number, y: number): string => {
  const r = CELL / 2;
  const cx = x + r;
  return `M${n(cx - r)} ${n(y + r)} A${r} ${r} 0 1 1 ${n(cx + r)} ${n(y + r)} A${r} ${r} 0 1 1 ${n(cx - r)} ${n(y + r)} Z`;
};

const squarePath = (x: number, y: number, r: number): string =>
  `M${n(x + r)} ${n(y)} H${n(x + CELL - r)} A${r} ${r} 0 0 1 ${n(x + CELL)} ${n(y + r)} V${n(y + CELL - r)} A${r} ${r} 0 0 1 ${n(x + CELL - r)} ${n(y + CELL)} H${n(x + r)} A${r} ${r} 0 0 1 ${n(x)} ${n(y + CELL - r)} V${n(y + r)} A${r} ${r} 0 0 1 ${n(x + r)} ${n(y)} Z`;

export interface GeoShape {
  d: string;
  tone: 'main' | 'accent';
}

export interface GeoGeometry {
  shapes: GeoShape[];
  transform?: string;
}

const fitScale = (degrees: number, total: number): number => {
  const rad = (degrees * Math.PI) / 180;
  const span = total * (Math.abs(Math.cos(rad)) + Math.abs(Math.sin(rad)));
  return Math.min(1, (total + 4) / span);
};

export const geoGeometry = (params: GeoParams): GeoGeometry => {
  const total = CELL * 2 + params.gap;
  const o = (64 - total) / 2;
  const far = o + CELL + params.gap;
  const accent = params.twoTone ? 'accent' : 'main';
  const topRight =
    params.topRight === 'circle' ? circlePath(far, o) : quarterPath(far, o, 'bl');
  return {
    shapes: [
      { d: quarterPath(o, o, params.topLeft), tone: 'main' },
      { d: topRight, tone: accent },
      { d: squarePath(o, far, params.squareRadius), tone: 'main' },
      { d: quarterPath(far, far, 'tl'), tone: accent },
    ],
    // Shrink a rotated mark just enough that its corners stay inside the 64 box
    transform: params.rotate
      ? `translate(32 32) rotate(${params.rotate}) scale(${n(fitScale(params.rotate, total))}) translate(-32 -32)`
      : undefined,
  };
};

export interface GeoColors {
  main: string;
  accent: string;
}

/** Mirrors --logo-page and --logo-flap in globals.css. */
export const GEO_COLORS: Record<'dark' | 'light', GeoColors> = {
  dark: { main: '#D9ECFF', accent: '#89B4FA' },
  light: { main: '#0E2A47', accent: '#4A86C8' },
};

/** Same-color outline with round joins, so every corner of the modules reads rounded. */
export const GEO_SOFTEN = 2.5;

export const geoSvg = (params: GeoParams, colors: GeoColors, size = 64): string => {
  const geometry = geoGeometry(params);
  const shapes = geometry.shapes
    .map(({ d, tone }) => {
      const color = colors[tone];
      return `<path d="${d}" fill="${color}" stroke="${color}" stroke-width="${GEO_SOFTEN}" stroke-linejoin="round"/>`;
    })
    .join('');
  const group = geometry.transform ? ` transform="${geometry.transform}"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}"><g${group}>${shapes}</g></svg>`;
};

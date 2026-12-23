import { describe, expect, it } from 'vitest';
import { BASE_GEO, GEO_COLORS, GEO_VARIANTS, findGeoVariant, geoSvg, type GeoParams } from './geoLogo';
import { LOGO_VARIANTS } from './logo';

const changedKeys = (params: GeoParams) =>
  (Object.keys(BASE_GEO) as Array<keyof GeoParams>).filter((key) => params[key] !== BASE_GEO[key]);

describe('geometric logo variants', () => {
  it('starts from the base with no changes', () => {
    expect(changedKeys(findGeoVariant('geo')!.params)).toEqual([]);
  });

  it('moves exactly one parameter in every other variant, each a different one', () => {
    const others = GEO_VARIANTS.filter((v) => v.id !== 'geo');
    for (const v of others) expect(changedKeys(v.params), v.id).toHaveLength(1);
    const keys = others.flatMap((v) => changedKeys(v.params));
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('never shares an id with the page-logo round', () => {
    const pageIds = new Set(LOGO_VARIANTS.map((v) => v.id));
    for (const v of GEO_VARIANTS) expect(pageIds.has(v.id), v.id).toBe(false);
  });

  it('renders a standalone svg for every variant', () => {
    for (const v of GEO_VARIANTS) {
      const svg = geoSvg(v.params, GEO_COLORS.dark, 32);
      expect(svg.startsWith('<svg')).toBe(true);
      expect(svg).not.toContain('NaN');
    }
  });
});

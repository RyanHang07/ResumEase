import { describe, expect, it } from 'vitest';
import { BASE_LOGO, LOGO_COLORS, LOGO_VARIANTS, findLogoVariant, logoSvg, type LogoParams } from './logo';

const changedKeys = (params: LogoParams) =>
  (Object.keys(BASE_LOGO) as Array<keyof LogoParams>).filter((key) => params[key] !== BASE_LOGO[key]);

describe('logo variants', () => {
  it('starts from the base with no changes', () => {
    expect(changedKeys(findLogoVariant('base')!.params)).toEqual([]);
  });

  it('moves exactly one parameter in every other variant', () => {
    for (const variant of LOGO_VARIANTS.filter((v) => v.id !== 'base')) {
      expect(changedKeys(variant.params), variant.id).toHaveLength(1);
    }
  });

  it('uses each parameter at most once, so no two variants overlap', () => {
    const keys = LOGO_VARIANTS.flatMap((v) => changedKeys(v.params));
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('has unique ids', () => {
    const ids = LOGO_VARIANTS.map((v) => v.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('renders a standalone svg for every variant', () => {
    for (const variant of LOGO_VARIANTS) {
      const svg = logoSvg(variant.params, LOGO_COLORS.dark, 32);
      expect(svg.startsWith('<svg')).toBe(true);
      expect(svg).toContain('stroke-linecap="round"');
      expect(svg).not.toContain('NaN');
    }
  });
});

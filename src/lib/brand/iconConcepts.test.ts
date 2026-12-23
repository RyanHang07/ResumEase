import { describe, expect, it } from 'vitest';
import { ICON_COLORS, ICON_CONCEPTS, RECOMMENDED_ICON, findIconConcept, iconSvg } from './iconConcepts';
import { GEO_VARIANTS } from './geoLogo';
import { LOGO_VARIANTS } from './logo';

describe('round 4 icon concepts', () => {
  it('has unique ids that never clash with earlier rounds', () => {
    const ids = ICON_CONCEPTS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    const earlier = new Set([...GEO_VARIANTS, ...LOGO_VARIANTS].map((v) => v.id));
    for (const id of ids) expect(earlier.has(id), id).toBe(false);
  });

  it('recommends a concept that exists', () => {
    expect(findIconConcept(RECOMMENDED_ICON)).toBeDefined();
  });

  it('renders every concept with rounded ends and no bad numbers', () => {
    for (const c of ICON_CONCEPTS) {
      const svg = iconSvg(c, ICON_COLORS.dark, 32);
      expect(svg).not.toContain('NaN');
      expect(svg).toMatch(/stroke-linejoin="round"/);
    }
  });
});

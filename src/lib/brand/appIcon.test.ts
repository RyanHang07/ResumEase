import { describe, expect, it } from 'vitest';
import { BRACES_STROKES, MARK_COLORS, markSvg, tileSvg } from './appIcon';

describe('ResumEase mark', () => {
  it('draws two braces and two text lines with rounded ends', () => {
    expect(BRACES_STROKES).toHaveLength(4);
    const svg = markSvg(MARK_COLORS.dark);
    expect(svg.match(/stroke-linecap="round"/g)).toHaveLength(4);
    expect(svg).not.toContain('NaN');
  });

  it('drops the short line and thickens strokes in the small tile', () => {
    const small = tileSvg(32, true);
    expect(small.match(/<path /g)).toHaveLength(3);
    expect(small).toContain('stroke-width="8.7"');
    expect(tileSvg(64).match(/<path /g)).toHaveLength(4);
  });
});

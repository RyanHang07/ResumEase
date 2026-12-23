// Writes the SVG sources for the app icons from src/lib/brand/appIcon.ts.
// Run: node --experimental-strip-types scripts/export-icon-svgs.mts
//      python3 scripts/build-icons.py   (needs cairosvg and Pillow)
import { writeFileSync } from 'node:fs';
import { MARK_COLORS, markSvg, tileSvg } from '../src/lib/brand/appIcon.ts';

writeFileSync('src/app/icon.svg', tileSvg(64) + '\n');
writeFileSync('public/branding.svg', markSvg(MARK_COLORS.dark) + '\n');
writeFileSync('scripts/.icon-tile.svg', tileSvg(512) + '\n');
writeFileSync('scripts/.icon-tile-small.svg', tileSvg(512, true) + '\n');

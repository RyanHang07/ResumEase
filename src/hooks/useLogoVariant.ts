'use client';

import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { LOGO_COLORS, findLogoVariant, logoSvg, type LogoVariant } from '@/lib/brand/logo';
import { GEO_COLORS, findGeoVariant, geoSvg, type GeoVariant } from '@/lib/brand/geoLogo';
import {
  ICON_COLORS,
  RECOMMENDED_ICON,
  findIconConcept,
  iconSvg,
  type IconConcept,
} from '@/lib/brand/iconConcepts';

export const LOGO_QUERY_KEY = 'logo';
export const DEFAULT_PREVIEW_LOGO = RECOMMENDED_ICON;

export type PreviewLogo =
  | { family: 'icon'; concept: IconConcept }
  | { family: 'geo'; variant: GeoVariant }
  | { family: 'page'; variant: LogoVariant };

const noopSubscribe = () => () => {};
const readSearch = () => window.location.search;
// Server render and first hydration pass see no query, so markup matches
const serverSearch = () => '';

const resolve = (id: string | null): PreviewLogo | null => {
  const icon = findIconConcept(id);
  if (icon) return { family: 'icon', concept: icon };
  const geo = findGeoVariant(id);
  if (geo) return { family: 'geo', variant: geo };
  const page = findLogoVariant(id);
  if (page) return { family: 'page', variant: page };
  return null;
};

/**
 * Preview switch for the logo exploration: `/?logo=r4-fold` swaps the toolbar mark
 * and the browser tab icon. Round 4 ids start with `r4-`, round 3 ids with `geo`;
 * round 2 ids (base, soft, curl, turn, serif, contrast, kern, lines) still work. `?logo=legacy` returns null,
 * which keeps the old branding.svg. The ResumEase title is never touched.
 * Reads the query through useSyncExternalStore (not useSearchParams) so the page
 * stays statically rendered.
 */
export const useLogoVariant = (): PreviewLogo | null => {
  const search = useSyncExternalStore(noopSubscribe, readSearch, serverSearch);
  const logo = useMemo(() => {
    const requested = new URLSearchParams(search).get(LOGO_QUERY_KEY);
    if (requested === 'legacy') return null;
    return resolve(requested) ?? resolve(DEFAULT_PREVIEW_LOGO);
  }, [search]);

  useEffect(() => {
    if (!logo) return;
    // Dark marks read on both light and dark tab strips
    const svg =
      logo.family === 'icon'
        ? iconSvg(logo.concept, ICON_COLORS.light)
        : logo.family === 'geo'
          ? geoSvg(logo.variant.params, GEO_COLORS.light)
          : logoSvg(logo.variant.params, LOGO_COLORS.light);
    const href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
    const icons = document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]');
    if (icons.length === 0) {
      const link = document.createElement('link');
      link.rel = 'icon';
      link.type = 'image/svg+xml';
      link.href = href;
      document.head.appendChild(link);
      return;
    }
    icons.forEach((icon) => {
      icon.type = 'image/svg+xml';
      icon.href = href;
    });
  }, [logo]);

  return logo;
};

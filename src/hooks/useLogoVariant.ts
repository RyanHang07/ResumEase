'use client';

import { useEffect, useMemo, useSyncExternalStore } from 'react';
import {
  DEFAULT_LOGO_VARIANT_ID,
  LOGO_COLORS,
  findLogoVariant,
  logoSvg,
  type LogoVariant,
} from '@/lib/brand/logo';

export const LOGO_QUERY_KEY = 'logo';

const noopSubscribe = () => () => {};
const readSearch = () => window.location.search;
// Server render and first hydration pass see no query, so markup matches
const serverSearch = () => '';

/**
 * Preview switch for the logo exploration: `/?logo=curl` swaps the toolbar mark.
 * Reads the query through useSyncExternalStore (not useSearchParams) so the page stays statically rendered.
 * `?logo=legacy` returns null, which keeps the old branding.svg for comparison.
 * The browser tab icon follows the previewed mark too.
 */
export const useLogoVariant = (): LogoVariant | null => {
  const search = useSyncExternalStore(noopSubscribe, readSearch, serverSearch);
  const variant = useMemo(() => {
    const requested = new URLSearchParams(search).get(LOGO_QUERY_KEY);
    if (requested === 'legacy') return null;
    return findLogoVariant(requested) ?? findLogoVariant(DEFAULT_LOGO_VARIANT_ID) ?? null;
  }, [search]);

  useEffect(() => {
    if (!variant) return;
    // Dark page reads on both light and dark tab strips
    const href = `data:image/svg+xml,${encodeURIComponent(logoSvg(variant.params, LOGO_COLORS.light))}`;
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
  }, [variant]);

  return variant;
};

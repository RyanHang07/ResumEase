import { describe, expect, it, vi } from 'vitest';

vi.mock('@vercel/analytics/next', () => ({ Analytics: () => null }));
const { stripUrlPayload } = await import('./PrivateAnalytics');

describe('stripUrlPayload', () => {
  it('drops the resume fragment and the download flag', () => {
    const event = { type: 'pageview' as const, url: 'https://resum-ease.vercel.app/?download=pdf#z=abc123' };
    expect(stripUrlPayload(event).url).toBe('https://resum-ease.vercel.app/');
  });

  it('keeps the path', () => {
    const event = { type: 'pageview' as const, url: 'https://resum-ease.vercel.app/logo-lab?x=1' };
    expect(stripUrlPayload(event).url).toBe('https://resum-ease.vercel.app/logo-lab');
  });
});

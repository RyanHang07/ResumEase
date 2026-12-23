import { afterEach, describe, expect, it, vi } from 'vitest';
import { consumeSharedRateLimit } from './rateLimit';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const reply = (count: number, ttl: number) =>
  new Response(JSON.stringify([{ result: 'OK' }, { result: count }, { result: ttl }]), { status: 200 });

describe('consumeSharedRateLimit', () => {
  it('uses the in-memory limiter when no store is configured', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const key = `mem-${Math.random()}`;
    for (let i = 0; i < 3; i += 1) expect((await consumeSharedRateLimit(key, 3)).ok).toBe(true);
    expect((await consumeSharedRateLimit(key, 3)).ok).toBe(false);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('counts in the shared store when configured', async () => {
    vi.stubEnv('KV_REST_API_URL', 'https://example-store.upstash.io/');
    vi.stubEnv('KV_REST_API_TOKEN', 'token');
    const fetchSpy = vi.fn(async () => reply(11, 42_000));
    vi.stubGlobal('fetch', fetchSpy);
    const result = await consumeSharedRateLimit('compile:ip:1.2.3.4', 10);
    expect(result).toEqual({ ok: false, retryAfterSec: 42 });
    const [url, init] = fetchSpy.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://example-store.upstash.io/pipeline');
    expect(JSON.parse(init.body as string)[1]).toEqual(['INCR', 'resumease:rl:compile:ip:1.2.3.4']);
  });

  it('fails open to the in-memory limiter if the store errors', async () => {
    vi.stubEnv('KV_REST_API_URL', 'https://example-store.upstash.io');
    vi.stubEnv('KV_REST_API_TOKEN', 'token');
    vi.stubGlobal('fetch', vi.fn(async () => new Response('down', { status: 503 })));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect((await consumeSharedRateLimit(`down-${Math.random()}`, 10)).ok).toBe(true);
  });
});

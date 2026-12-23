const buckets = new Map<string, { count: number; resetAt: number }>();
// ponytail: process-local only — ceiling is per serverless isolate; upgrade path = Upstash/Vercel KV (GFI #1)

export const COMPILE_WINDOW_MS = 60_000;
export const COMPILE_LIMIT_PER_IP = 10;
export const COMPILE_LIMIT_PER_USER = 20;

export const consumeRateLimit = (
  key: string,
  limit: number,
  windowMs: number = COMPILE_WINDOW_MS
): { ok: boolean; retryAfterSec: number } => {
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || now >= existing.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterSec: Math.ceil(windowMs / 1000) };
  }

  if (existing.count >= limit) {
    return {
      ok: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { ok: true, retryAfterSec: Math.ceil((existing.resetAt - now) / 1000) };
};

/**
 * Prefer platform-set client IP headers. Do not trust the leftmost
 * X-Forwarded-For hop alone (easy to spoof when the edge does not overwrite).
 * Tradeoff: still in-memory per isolate; durable limits need a shared store.
 */
export const getClientIp = (headers: Headers): string => {
  const vercel = headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim();
  if (vercel) return vercel;

  const realIp = headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;

  const cf = headers.get('cf-connecting-ip')?.trim();
  if (cf) return cf;

  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) {
    const parts = forwarded.split(',').map((part) => part.trim()).filter(Boolean);
    // Use the rightmost hop: closest to our edge when proxies append.
    const edgeClient = parts[parts.length - 1];
    if (edgeClient) return edgeClient;
  }

  return 'unknown';
};

// ---------------------------------------------------------------------------
// Shared limit across serverless instances (Upstash Redis REST, which is what
// Vercel's Marketplace "Redis" integration provisions; Vercel KV itself is gone).
// Dormant until the env vars exist, and it fails open to the in-memory limiter,
// so a store outage can never block a compile.

const SHARED_TIMEOUT_MS = 1_500;

const sharedStore = (): { url: string; token: string } | null => {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/+$/, ''), token } : null;
};

type PipelineResult = Array<{ result?: unknown; error?: string }>;

/**
 * Same limits and answers as consumeRateLimit, counted in one shared store.
 * One round trip: create the key with its window if absent, count, read the TTL.
 */
export const consumeSharedRateLimit = async (
  key: string,
  limit: number,
  windowMs: number = COMPILE_WINDOW_MS
): Promise<{ ok: boolean; retryAfterSec: number }> => {
  const store = sharedStore();
  if (!store) return consumeRateLimit(key, limit, windowMs);

  const redisKey = `resumease:rl:${key}`;
  try {
    const response = await fetch(`${store.url}/pipeline`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${store.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify([
        ['SET', redisKey, '0', 'PX', String(windowMs), 'NX'],
        ['INCR', redisKey],
        ['PTTL', redisKey],
      ]),
      signal: AbortSignal.timeout(SHARED_TIMEOUT_MS),
      cache: 'no-store',
    });
    if (!response.ok) throw new Error(`rate limit store ${response.status}`);
    const [, incr, pttl] = (await response.json()) as PipelineResult;
    const count = Number(incr?.result);
    const ttlMs = Number(pttl?.result);
    if (!Number.isFinite(count)) throw new Error('rate limit store: bad reply');
    const retryAfterSec = Math.max(1, Math.ceil((ttlMs > 0 ? ttlMs : windowMs) / 1000));
    return { ok: count <= limit, retryAfterSec };
  } catch (error) {
    console.error('Shared rate limit unavailable, using in-memory limit:', error);
    return consumeRateLimit(key, limit, windowMs);
  }
};

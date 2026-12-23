import http from 'node:http';
import https from 'node:https';
import type { PublicTarget } from '@/lib/ssrf';

export interface PinnedResponse {
  status: number;
  location: string | null;
}

/**
 * HEAD/GET a vetted target, connecting only to the address resolvePublicHttpTarget
 * approved. The hostname still goes in the Host header and TLS SNI, so certificates
 * check as normal. The body is discarded; redirects are returned, not followed.
 */
export const requestPinned = (
  target: PublicTarget,
  method: 'HEAD' | 'GET',
  signal: AbortSignal,
  headers: Record<string, string> = {}
): Promise<PinnedResponse> =>
  new Promise((resolve, reject) => {
    const transport = target.url.protocol === 'https:' ? https : http;
    const request = transport.request(
      target.url,
      {
        method,
        headers,
        signal,
        lookup: (_hostname, options, callback) => {
          if (options && (options as { all?: boolean }).all) {
            (callback as unknown as (err: null, addresses: Array<{ address: string; family: number }>) => void)(
              null,
              [{ address: target.address, family: target.family }]
            );
            return;
          }
          callback(null, target.address, target.family);
        },
      },
      (response) => {
        response.resume();
        const location = response.headers.location;
        resolve({
          status: response.statusCode ?? 0,
          location: typeof location === 'string' ? location : null,
        });
      }
    );
    request.on('error', reject);
    request.end();
  });

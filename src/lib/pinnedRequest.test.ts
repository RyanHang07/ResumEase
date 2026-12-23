import { describe, expect, it } from 'vitest';
import http from 'node:http';
import { requestPinned } from '@/lib/pinnedRequest';

describe('requestPinned (local server)', () => {
  it('connects to the pinned address even though the hostname resolves elsewhere', async () => {
    const server = http.createServer((req, res) => {
      res.writeHead(301, { location: '/next', 'x-host': req.headers.host ?? '' });
      res.end('body');
    });
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
    const port = (server.address() as { port: number }).port;
    const url = new URL(`http://does-not-exist.invalid:${port}/start`);
    const res = await requestPinned({ url, address: '127.0.0.1', family: 4 }, 'GET', new AbortController().signal);
    server.close();
    expect(res).toEqual({ status: 301, location: '/next' });
  });
});

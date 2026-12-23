import { describe, expect, it, vi } from 'vitest';
import {
  assertPublicHttpUrl,
  isPrivateHostname,
  isPrivateIpLiteral,
  parseSafeHttpUrl,
  resolvePublicHttpTarget,
} from '@/lib/ssrf';

describe('isPrivateIpLiteral / isPrivateHostname', () => {
  it('blocks private IPv4 and CGNAT', () => {
    expect(isPrivateIpLiteral('127.0.0.1')).toBe(true);
    expect(isPrivateIpLiteral('10.0.0.1')).toBe(true);
    expect(isPrivateIpLiteral('192.168.1.1')).toBe(true);
    expect(isPrivateIpLiteral('172.16.0.1')).toBe(true);
    expect(isPrivateIpLiteral('169.254.169.254')).toBe(true);
    expect(isPrivateIpLiteral('100.64.1.1')).toBe(true);
    expect(isPrivateIpLiteral('8.8.8.8')).toBe(false);
  });

  it('blocks IPv4-mapped IPv6 loopback and metadata (dotted and hex)', () => {
    expect(isPrivateIpLiteral('::ffff:127.0.0.1')).toBe(true);
    expect(isPrivateIpLiteral('::ffff:169.254.169.254')).toBe(true);
    expect(isPrivateIpLiteral('::ffff:7f00:1')).toBe(true);
    expect(isPrivateHostname('[::ffff:127.0.0.1]')).toBe(true);
  });

  it('blocks localhost-style hostnames', () => {
    expect(isPrivateHostname('localhost')).toBe(true);
    expect(isPrivateHostname('foo.local')).toBe(true);
  });
});

describe('parseSafeHttpUrl', () => {
  it('rejects private literals and non-http schemes', () => {
    expect(parseSafeHttpUrl('http://127.0.0.1/')).toBeNull();
    expect(parseSafeHttpUrl('http://[::ffff:127.0.0.1]/')).toBeNull();
    expect(parseSafeHttpUrl('javascript:alert(1)')).toBeNull();
    expect(parseSafeHttpUrl('https://example.com/path')).not.toBeNull();
  });
});

describe('assertPublicHttpUrl', () => {
  it('rejects when DNS resolves to a private address', async () => {
    const lookup = vi.fn(async () => [{ address: '127.0.0.1', family: 4 }]);
    await expect(
      assertPublicHttpUrl('https://evil.example.com/', lookup as never)
    ).resolves.toBeNull();
    expect(lookup).toHaveBeenCalled();
  });

  it('allows when DNS resolves to a public address', async () => {
    const lookup = vi.fn(async () => [{ address: '93.184.216.34', family: 4 }]);
    const url = await assertPublicHttpUrl('https://example.com/', lookup as never);
    expect(url?.hostname).toBe('example.com');
  });
});

describe('extra blocked ranges', () => {
  it('blocks documentation, benchmarking, multicast and reserved IPv4', () => {
    for (const ip of ['192.0.0.8', '192.0.2.1', '198.18.0.1', '198.19.255.1', '198.51.100.7', '203.0.113.9', '224.0.0.1', '255.255.255.255']) {
      expect(isPrivateIpLiteral(ip), ip).toBe(true);
    }
    expect(isPrivateIpLiteral('8.8.8.8')).toBe(false);
  });

  it('blocks unspecified, multicast, NAT64 and documentation IPv6', () => {
    for (const ip of ['::', 'ff02::1', '64:ff9b::7f00:1', '2001:db8::1', 'fec0::1']) {
      expect(isPrivateIpLiteral(ip), ip).toBe(true);
    }
    expect(isPrivateIpLiteral('2606:4700::1111')).toBe(false);
  });
});

describe('resolvePublicHttpTarget', () => {
  it('returns the vetted address to connect to', async () => {
    const lookup = vi.fn(async () => [{ address: '93.184.216.34', family: 4 }]);
    const target = await resolvePublicHttpTarget('https://example.com/a', lookup as never);
    expect(target).toMatchObject({ address: '93.184.216.34', family: 4 });
    expect(target?.url.hostname).toBe('example.com');
    expect(lookup).toHaveBeenCalledTimes(1);
  });

  it('rejects if any answer is private', async () => {
    const lookup = vi.fn(async () => [
      { address: '93.184.216.34', family: 4 },
      { address: '10.0.0.5', family: 4 },
    ]);
    expect(await resolvePublicHttpTarget('https://rebind.example/', lookup as never)).toBeNull();
  });

  it('pins a public literal IP without a lookup', async () => {
    const lookup = vi.fn();
    const target = await resolvePublicHttpTarget('http://8.8.8.8/', lookup as never);
    expect(target).toMatchObject({ address: '8.8.8.8', family: 4 });
    expect(lookup).not.toHaveBeenCalled();
  });
});

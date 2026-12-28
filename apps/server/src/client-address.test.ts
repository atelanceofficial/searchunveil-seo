import type http from 'node:http';
import { describe, expect, it } from 'vitest';
import {
  addressBlock,
  clientAddress,
  NO_PROXY,
  trustedProxyFrom,
  type TrustedProxy,
} from './client-address.ts';

const request = (headers: Record<string, string>, remoteAddress = '10.0.0.7') =>
  ({ headers, socket: { remoteAddress } }) as unknown as http.IncomingMessage;

const HOP: TrustedProxy = { kind: 'hops', count: 1 };
const CLOUDFLARE: TrustedProxy = { kind: 'header', name: 'cf-connecting-ip' };

describe('trustedProxyFrom', () => {
  it('trusts no proxy unless told, and Cloudflare’s header on Render', () => {
    expect(trustedProxyFrom({})).toEqual(NO_PROXY);
    expect(trustedProxyFrom({ TRUST_PROXY: '0', RENDER: 'true' })).toEqual(NO_PROXY);
    expect(trustedProxyFrom({ RENDER: 'true' })).toEqual(CLOUDFLARE);
    expect(trustedProxyFrom({ TRUST_PROXY: '1' })).toEqual(HOP);
    expect(trustedProxyFrom({ TRUST_PROXY: '2' })).toEqual({ kind: 'hops', count: 2 });
    expect(trustedProxyFrom({ TRUST_PROXY: '1', RENDER: 'true' })).toEqual(CLOUDFLARE);
    expect(trustedProxyFrom({ TRUST_PROXY: ' CF-Connecting-IP ' })).toEqual(CLOUDFLARE);
  });

  it('ignores a setting it can’t read and says so, rather than trust the wrong thing', () => {
    for (const value of ['yes', 'true', '-1', '10', '1.5', 'x forwarded for']) {
      const notes: string[] = [];
      const warn = (note: string) => notes.push(note);
      expect(trustedProxyFrom({ TRUST_PROXY: value }, warn), value).toEqual(NO_PROXY);
      expect(trustedProxyFrom({ TRUST_PROXY: value, RENDER: 'true' }, warn)).toEqual(CLOUDFLARE);
      expect(notes).toHaveLength(2);
      expect(notes[0]).toContain('TRUST_PROXY');
    }
  });
});

describe('clientAddress', () => {
  it('ignores what a visitor writes in the headers when there is no proxy', () => {
    const forged = { 'x-forwarded-for': '1.2.3.4', 'cf-connecting-ip': '1.2.3.4' };
    expect(clientAddress(request(forged), NO_PROXY)).toBe('10.0.0.7');
  });

  it('counts only the entry our own proxy added, never the ones before it', () => {
    const headers = { 'x-forwarded-for': '1.2.3.4, 5.6.7.8, 9.9.9.9' };
    expect(clientAddress(request(headers), HOP)).toBe('9.9.9.9');
    expect(clientAddress(request(headers), { kind: 'hops', count: 2 })).toBe('5.6.7.8');
    // Fewer entries than proxies: the request came another way.
    expect(clientAddress(request(headers), { kind: 'hops', count: 4 })).toBe('10.0.0.7');
  });

  it('takes the header a proxy sets, and only a single valid address in it', () => {
    const headers = (value: string) => ({
      'cf-connecting-ip': value,
      'x-forwarded-for': '1.1.1.1',
    });
    expect(clientAddress(request(headers('9.9.9.9')), CLOUDFLARE)).toBe('9.9.9.9');
    for (const value of ['9.9.9.9, 8.8.8.8', 'somebody', '', '999.1.1.1']) {
      expect(clientAddress(request(headers(value)), CLOUDFLARE), value).toBe('10.0.0.7');
    }
    expect(clientAddress(request({ 'x-forwarded-for': '1.1.1.1' }), CLOUDFLARE)).toBe('10.0.0.7');
  });

  it('still counts a request whose connection has no address', () => {
    expect(clientAddress(request({}, ''), NO_PROXY)).toBe('unknown');
  });
});

describe('addressBlock', () => {
  it('counts a whole IPv6 connection as one visitor, however its address is written', () => {
    const block = '2a02:e0:1:2::/64';
    expect(addressBlock('2a02:e0:1:2::1')).toBe(block);
    expect(addressBlock('2A02:00E0:0001:0002:ffff:ffff:ffff:ffff')).toBe(block);
    expect(addressBlock('2a02:e0:1:3::1')).not.toBe(block);
    expect(addressBlock('::1')).toBe('0:0:0:0::/64');
    expect(addressBlock('fe80::1%eth0')).toBe('fe80:0:0:0::/64');
  });

  it('counts an IPv4 address written as IPv6 as that IPv4 address', () => {
    expect(addressBlock('::ffff:9.8.7.6')).toBe('9.8.7.6');
    expect(addressBlock('::FFFF:908:706')).toBe('9.8.7.6');
    expect(addressBlock(' 9.8.7.6 ')).toBe('9.8.7.6');
  });

  it('knows what is not an address', () => {
    for (const value of [undefined, '', 'unknown', '1.2.3', '1.2.3.4:80', '[::1]']) {
      expect(addressBlock(value), String(value)).toBeNull();
    }
  });
});

import type http from 'node:http';
import { isIP } from 'node:net';

/**
 * Whose request it is, for the limits per visitor.
 *
 * Behind a proxy, every connection comes from the proxy, which passes the visitor's address on in
 * a header. A visitor can send such headers too, so only what the proxy itself wrote may count:
 * X-Forwarded-For is a list that each proxy adds to at the end, and everything before the entries
 * of our own proxies is the visitor's claim.
 */
export type TrustedProxy =
  /** No proxy: the connection's own address. */
  | { readonly kind: 'none' }
  /** This many proxies of ours, each adding one address to the end of X-Forwarded-For. */
  | { readonly kind: 'hops'; readonly count: number }
  /** A header the proxy sets itself and never takes from the visitor. */
  | { readonly kind: 'header'; readonly name: string };

export const NO_PROXY: TrustedProxy = Object.freeze({ kind: 'none' });

/**
 * Cloudflare writes the visitor's address in this header and turns away requests that bring their
 * own. Render puts Cloudflare in front of every web service.
 */
const CLOUDFLARE_HEADER = 'cf-connecting-ip';

/**
 * Reads TRUST_PROXY: empty or `0` for no proxy, a number of proxies, or the name of a header the
 * proxy sets. On Render, which sets RENDER=true itself, Cloudflare's header is read unless the
 * setting says otherwise: Render keeps whatever X-Forwarded-For a visitor sends and doesn't say
 * how many addresses it adds. A setting that can't be read trusts nobody and says so through
 * `warn`, rather than keep the server from starting: a release with fixes must not fail on it.
 */
export function trustedProxyFrom(
  env: Readonly<Record<string, string | undefined>>,
  warn: (note: string) => void = () => undefined,
): TrustedProxy {
  const value = (env['TRUST_PROXY'] ?? '').trim().toLowerCase();
  const usual: TrustedProxy =
    env['RENDER'] === 'true' ? { kind: 'header', name: CLOUDFLARE_HEADER } : NO_PROXY;
  if (value === '') return usual;
  if (value === '0') return NO_PROXY;
  if (value === '1' && usual !== NO_PROXY) return usual;
  if (/^[1-9]$/.test(value)) return { kind: 'hops', count: Number(value) };
  if (/^[a-z][a-z0-9]*(?:-[a-z0-9]+)+$/.test(value)) return { kind: 'header', name: value };
  warn('TRUST_PROXY is ignored: it must be a number of proxies, or the name of a header they set.');
  return usual;
}

/**
 * The address a request counts under. Without a valid address from the proxy, the connection's
 * own is used: visitors then share one limit, which is safe, rather than each naming their own.
 */
export function clientAddress(request: http.IncomingMessage, proxy: TrustedProxy): string {
  return (
    addressBlock(fromProxy(request, proxy)) ??
    addressBlock(request.socket.remoteAddress) ??
    'unknown'
  );
}

function fromProxy(request: http.IncomingMessage, proxy: TrustedProxy): string | undefined {
  if (proxy.kind === 'none') return undefined;
  const name = proxy.kind === 'header' ? proxy.name : 'x-forwarded-for';
  const value = request.headers[name];
  // Node joins a header sent twice with commas, X-Forwarded-For included.
  const entries = (Array.isArray(value) ? value.join(',') : (value ?? '')).split(',');
  if (proxy.kind === 'header') return entries.length === 1 ? entries[0] : undefined;
  return entries.at(-proxy.count);
}

/**
 * An address as one visitor's: an IPv4 address whole, an IPv6 address by its first 64 bits. One
 * connection usually gets that whole block, so counting single IPv6 addresses would give it a
 * fresh limit billions of times over.
 */
export function addressBlock(address: string | undefined): string | null {
  const text = (address ?? '').trim().split('%')[0] ?? '';
  const family = isIP(text);
  if (family === 4) return text;
  if (family !== 6) return null;
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(text)?.[1];
  if (mapped !== undefined) return mapped;
  // The URL parser writes every IPv6 address one way: lowercase, shortened, no dotted part.
  const canonical = new URL(`http://[${text}]/`).hostname.slice(1, -1);
  const [head = '', tail] = canonical.split('::');
  const front = head === '' ? [] : head.split(':');
  const back = tail === undefined || tail === '' ? [] : tail.split(':');
  const zeros = Array<string>(Math.max(0, 8 - front.length - back.length)).fill('0');
  const words = [...front, ...zeros, ...back];
  // An IPv4 address written as IPv6 in hexadecimal is that IPv4 address.
  if (words.slice(0, 5).every((word) => word === '0') && words[5] === 'ffff') {
    const [high = 0, low = 0] = words.slice(6).map((word) => parseInt(word, 16));
    return [high >> 8, high & 255, low >> 8, low & 255].join('.');
  }
  return `${words.slice(0, 4).join(':')}::/64`;
}

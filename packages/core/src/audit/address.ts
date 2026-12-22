/**
 * Reads a web address the way people type it, such as `example.com` or `www.example.com/shop`,
 * adding `https://` when no scheme is given. Returns the normalized address, or `null` when the
 * text cannot be a website's address (single words such as `localhost` are not).
 */
export function siteAddress(input: string): string | null {
  const text = input.trim();
  if (text === '' || /\s/.test(text)) return null;
  const absolute = /^[a-z][a-z0-9+.-]*:\/\//i.test(text)
    ? text
    : `https://${text.replace(/^\/+/, '')}`;
  const url = normalizeUrl(absolute);
  if (url === null) return null;
  const host = new URL(url).hostname;
  return host.includes('.') || host.startsWith('[') ? url : null;
}

/** An absolute http(s) URL without credentials, normalized; otherwise `null`. */
export function normalizeUrl(value: string, base?: string): string | null {
  try {
    const url = new URL(value, base);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    if (url.username !== '' || url.password !== '') return null;
    return url.href;
  } catch {
    return null;
  }
}

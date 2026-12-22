/** The operator supplies a public page. Never infer their identity from the developer credit. */
export function noticeUrl(raw: unknown): string | null {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  try {
    const url = new URL(raw.trim());
    if (url.protocol === 'https:' && !url.username && !url.password && !url.search && !url.hash)
      return url.href;
  } catch {
    // An invalid link must not replace the private preview's missing-contact notice.
  }
  return null;
}

export const OPERATOR_NOTICE = noticeUrl(import.meta.env.VITE_OPERATOR_NOTICE_URL);

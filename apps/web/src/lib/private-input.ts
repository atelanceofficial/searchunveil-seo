/**
 * A local guard for commonly pasted contact details, IDs and credentials.
 * It returns a boolean only. It never records the input, attempts to identify
 * the person or promises that an unflagged question is safe to share.
 */
const indicators = [
  /[\p{L}\p{N}._%+-]@[\p{L}\p{N}.-]{1,253}\.[\p{L}]{2,}/iu,
  /(?:^|[^\d])(?:\+?90[ .-]?)?0?\(?5\d\d\)?[ .-]?\d{3}[ .-]?\d\d[ .-]?\d\d(?!\d)/u,
  /(?:^|[^\d])(?:\d{11}|\d{13,19}|\d{4}(?:[ -]\d{4}){3})(?!\d)/u,
  /\b(?:su_|sk-|ghp_|github_pat_)[A-Za-z\d_-]{12,}/u,
  /\b(?:api[_ -]?key|access[_ -]?token|password|passwd|parola|token|secret|signature)\s*[:=]\s*[^\s&]+/iu,
  /\bBearer\s+[A-Za-z\d._~+/-]{12,}/iu,
  /https?:\/\/[^/\s@]+@/iu,
];

export function hasPrivateInput(value: string): boolean {
  const normalized = value.normalize('NFKC');
  if (indicators.some((pattern) => pattern.test(normalized))) return true;
  if (!normalized.includes('%')) return false;
  // A stray percent in a question must not hide a separate encoded address.
  const decoded = normalized
    .replace(/(?:%[0-9a-f]{2})+/giu, (part) => {
      try {
        return decodeURIComponent(part);
      } catch {
        return part;
      }
    })
    .normalize('NFKC');
  return indicators.some((pattern) => pattern.test(decoded));
}

import type { Finding } from '../findings.ts';
import type { PageReport } from './review.ts';

type PageSnapshot = Pick<PageReport, 'url' | 'findings'>;
export interface PageChanges {
  readonly added: readonly Finding[];
  readonly gone: readonly Finding[];
  readonly remaining: readonly { readonly before: Finding; readonly after: Finding }[];
}

/** A rule may have different messages (e.g. missing or duplicated titles).
 * Compare condition types rather than localized strings or changing counts.
 * An uploaded revision cannot establish a change in server response headers. */
function issues(report: PageSnapshot) {
  const result = new Map<string, Finding>();
  for (const finding of report.findings) {
    if (
      finding.rule.startsWith('http.') ||
      (finding.status !== 'attention' && finding.status !== 'review')
    )
      continue;
    const key = JSON.stringify([finding.rule, finding.title.key]);
    if (!result.has(key)) result.set(key, finding);
  }
  return result;
}

/** Both URLs must match, or both must be absent for local snippets. */
export function comparePageReports(before: PageSnapshot, after: PageSnapshot): PageChanges | null {
  if (before.url !== after.url) return null;
  const past = issues(before),
    present = issues(after);
  const added: Finding[] = [];
  const gone: Finding[] = [];
  const remaining: { before: Finding; after: Finding }[] = [];
  for (const [key, finding] of present) {
    const previous = past.get(key);
    if (previous) remaining.push({ before: previous, after: finding });
    else added.push(finding);
  }
  for (const [key, finding] of past) if (!present.has(key)) gone.push(finding);
  return { added, gone, remaining };
}

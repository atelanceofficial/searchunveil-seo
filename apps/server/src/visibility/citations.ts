/**
 * Search results are candidates. Only a numbered reference in the answer connects a
 * result to the answer. A provider's stable id wins over the order of an unsorted array.
 */
export function referencedResults(
  text: string,
  results: readonly Record<string, unknown>[],
): string[] {
  if (!results.length) return [];
  const byNumber = new Map<number, string>();
  results.forEach((row, i) => {
    const id = row['id'];
    const number =
      typeof id === 'number' ? id : typeof id === 'string' && /^\d+$/.test(id) ? Number(id) : i + 1;
    const url = row['url'];
    if (typeof url === 'string' && url.trim() && !byNumber.has(number)) byNumber.set(number, url);
  });
  const referenced = new Set<number>();
  const markers = /\[(\d{1,4}(?:\s*,\s*\d{1,4})*)\](?!\()|【(\d{1,4})】/gu;
  for (const match of text.matchAll(markers)) {
    for (const n of (match[1] ?? match[2] ?? '').split(',')) referenced.add(Number(n));
  }
  return [...referenced].sort((a, b) => a - b).flatMap((n) => byNumber.get(n) ?? []);
}

export function citedUrls(annotations: readonly Record<string, unknown>[]): string[] {
  return annotations.flatMap((item) => {
    const kind = item['type'];
    if (kind !== undefined && kind !== 'url_citation' && kind !== 'citation') return [];
    const detail = item['url_citation'];
    const url =
      typeof detail === 'object' && detail !== null && 'url' in detail ? detail.url : item['url'];
    return typeof url === 'string' && url.trim() ? [url] : [];
  });
}

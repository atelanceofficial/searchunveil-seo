import { JSDOM } from 'jsdom';
import { describe, it, expect } from 'vitest';
import { reviewHtml } from './review.ts';
import { comparePageReports } from './revisions.ts';

function review(head: string, body = '', url = '') {
  const result = reviewHtml(
    `<!doctype html><html lang="en"><head>${head}</head><body>${body}</body></html>`,
    (s) => new JSDOM(s).window.document,
    { url },
  );
  if (!result.ok) throw new Error('Bad HTML fixture');
  return result.value;
}
describe('HTML revision comparison', () => {
  it('finds a newly introduced indexing blocker alongside a resolved title and fewer missing descriptions', () => {
    const before = review('', '<img src="a"><img src="b">');
    const after = review(
      '<title>Winter essentials</title><meta name="robots" content="noindex">',
      '<img src="a" alt="Ski"><img src="b">',
    );
    const diff = comparePageReports(before, after);
    expect(diff?.gone.map((item) => item.title.key)).toContain('page.title.missing');
    expect(diff?.added.map((item) => item.rule)).toContain('page.robots.noindex');
    const alt = diff?.remaining.find((item) => item.before.rule === 'page.images.alt');
    expect(alt?.before.title.params?.['count']).toBe(2);
    expect(alt?.after.title.params?.['count']).toBe(1);
  });
  it('rejects dissimilar URL contexts and ignores HTTP-only evidence', () => {
    const a = review('', '', 'https://site.example/one');
    const b = review('', '', 'https://site.example/two');
    expect(comparePageReports(a, b)).toBeNull();
    expect(comparePageReports(a, review(''))).toBeNull();
    const http = a.findings.map((item) => ({
      ...item,
      rule: 'http.status',
      status: 'attention' as const,
    }));
    expect(comparePageReports({ ...a, findings: http }, { ...a, findings: [] })).toEqual({
      added: [],
      gone: [],
      remaining: [],
    });
  });
  it('reports an unchanged check once, without counting successful checks as warnings', () => {
    const a = review('');
    const diff = comparePageReports(a, { ...a, findings: [...a.findings, ...a.findings] });
    expect(diff?.added).toEqual([]);
    expect(diff?.gone).toEqual([]);
    expect(diff?.remaining.length).toBeGreaterThan(0);
    expect(
      diff?.remaining.every(
        (pair) => pair.after.status === 'review' || pair.after.status === 'attention',
      ),
    ).toBe(true);
  });
});

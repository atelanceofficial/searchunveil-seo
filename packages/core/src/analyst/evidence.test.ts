import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { reviewHtml } from '../audit/review.ts';
import { EVIDENCE_LIMIT } from '../audit/snapshot.ts';
import { answerPage } from './evidence.ts';
import { analyzePage } from './analyst.ts';

function page(markup: string, lang = 'tr', includeContent = true) {
  const r = reviewHtml(
    '<!doctype html><html lang="' + lang + '"><body>' + markup + '</body></html>',
    (html) => new JSDOM(html).window.document,
    { includeContent },
  );
  if (!r.ok) throw new Error('Fixture could not be parsed');
  return r.value;
}

describe('extractive page questions', () => {
  it('retrieves the specific passage with Turkish inflections, ignoring navigation, hidden text and instructions', () => {
    const r = page(
      '<nav>İade süresi 100 gün.</nav><main><h1>Satış</h1><p hidden>İade süresi 40 gün</p><p aria-hidden="true">İade süresi 50 gün</p><p style="display: none!important">İade süresi 60 gün</p><script>İade süresi 30 gün</script><p>İade formu e-posta ile gelir.</p><p>Ürün iade süresi 14 gündür.</p></main><footer>İade süresi 99 gün.</footer>',
    );
    expect(r.content?.text).not.toMatch(/[34569]0|99|100/);
    const result = answerPage(r, 'İade süresi kaç gün?');
    expect(result.missing).toEqual([]);
    expect(result.passages[0]?.matches).toEqual(['İade', 'süresi', 'gün']);
    expect(result.passages[0]).toMatchObject({
      block: 3,
      text: 'Ürün iade süresi 14 gündür.',
      heading: 'Satış',
    });
    expect(result.passages.every((p) => r.content?.text.includes(p.text))).toBe(true);
    expect(answerPage(r, 'Kargo bedeli nedir?').passages).toHaveLength(0);
    expect(answerPage(r, 've ile mi?').terms).toHaveLength(0);
  });
  it('keeps a heading as context for the answer, never as an answer itself', () => {
    const r = page(
      '<main><h2>Ücretsiz kargo limiti nedir?</h2><p>750 TL üzeri siparişler için geçerlidir.</p><h2>Teslimat tarihi</h2></main>',
    );
    expect(answerPage(r, 'Ücretsiz kargo limiti nedir?').passages[0]?.text).toContain('750 TL');
    expect(answerPage(r, 'Teslimat tarihi').passages).toEqual([]);
  });
  it('does not treat a self-repeated question as evidence and leaves unmatched words visible', () => {
    const r = page(
      '<p>What is the annual fee?</p><p>The annual membership fee is €42.</p><p>The annual membership fee is €42.</p>',
      'en',
    );
    const answer = answerPage(r, 'What is the annual membership fee including VAT?');
    expect(answer.passages).toHaveLength(1);
    expect(answer.missing).toEqual(['including', 'VAT']);
    expect(answer.passages[0]?.text).toContain('€42');
  });
  it.each([
    ['es', 'Devoluciones', 'Las devoluciones se aceptan durante siete días.'],
    ['de', 'Lieferzeit', 'Die Lieferzeit beträgt 3 Tage.'],
    ['fr', 'Livraison', 'La livraison prend trois jours.'],
    ['zh', '配送', '配送需要三个工作日。'],
    ['ar', 'السعر', 'السعر يشمل الضريبة.'],
  ])('finds the original wording for %s', (lang, q, text) => {
    expect(answerPage(page('<p>' + text + '</p>', lang), q).passages[0]?.text).toEqual(text);
  });
  it('includes content beyond the opening sample, indicates truncation and bounds long quotes', () => {
    const intro = '<p>' + 'Weather information. '.repeat(400) + '</p>';
    const r = page(
      intro + '<p>Battery replacement costs 20 euros.</p><p>' + 'football '.repeat(10000) + '</p>',
      'en',
    );
    expect(r.facts.textSample).not.toContain('Battery');
    expect(r.content?.text.length).toBeLessThanOrEqual(EVIDENCE_LIMIT);
    const a = answerPage(r, 'Battery replacement cost');
    expect(a.truncated).toBe(true);
    expect(a.passages[0]?.text).toContain('20 euros');
    expect(answerPage(r, 'football').passages.every((p) => p.text.length <= 440)).toBe(true);
  });
  it('preserves the memory bound for batch reviews', () => {
    const report = page('<p>Shipping is free.</p>', 'en', false);
    expect(report.content).toBeUndefined();
    expect(answerPage(report, 'Shipping').truncated).toBe(true);
  });
  it('escapes HTML examples and ranks blocking issues ahead of cosmetic changes', () => {
    const r = reviewHtml(
      '<html lang="en"><head><title>Tom &amp; Jerry &quot;Guide&quot;</title><meta name="robots" content="noindex"></head><body><p>Overview</p></body></html>',
      (s) => new JSDOM(s).window.document,
    );
    if (!r.ok) throw new Error('Fixture could not be parsed');
    const report = analyzePage(r.value);
    expect(report.actions[0]?.id).toBe('noindex');
    const snippet = report.actions.find((a) => a.id === 'social')?.how.params?.['snippet'];
    if (typeof snippet !== 'object' || snippet.kind !== 'code')
      throw new Error('Missing social snippet');
    expect(snippet.value).toContain('Tom &amp; Jerry &quot;Guide&quot;');
  });
});

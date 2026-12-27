import { reviewHtml } from '@searchunveil/core';
import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { SAMPLE_PAGE_FINDINGS } from './page-findings.ts';
import { SAMPLE_PAGE_HTML, SAMPLE_PAGE_URL } from './page.ts';

describe('the short preview of the page review', () => {
  it('says what the review of the sample page says', () => {
    const report = reviewHtml(SAMPLE_PAGE_HTML, (html) => new JSDOM(html).window.document, {
      url: SAMPLE_PAGE_URL,
    });
    if (!report.ok) throw new Error('The sample page must be readable.');
    const found = report.value.findings.map(({ status, title }) => ({ status, title }));
    for (const shown of SAMPLE_PAGE_FINDINGS) expect(found).toContainEqual(shown);
  });
});

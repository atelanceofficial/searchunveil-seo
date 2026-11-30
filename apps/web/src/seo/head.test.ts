import { describe, expect, it } from 'vitest';
import { headTags, htmlAttributes, scriptJson, structuredData, type PageWords } from './head.ts';

const SITE = 'https://searchunveil.example';
const WORDS: PageWords = {
  title: 'SearchUnveil: "found" & <seen>',
  description: 'Plain words about search.',
  imageAlt: 'Threads of light.',
  features: ['Search Console: explained.', 'Page review: checked.'],
  faq: [
    ['What is it?', 'A tool.'],
    ['Can text end the data early?', 'No: </script><script>alert(1)</script>'],
  ],
};

/** The structured data written into a page's head, read back. */
function readStructuredData(head: string): { '@graph': Record<string, unknown>[] } {
  const json = /<script type="application\/ld\+json">(.*?)<\/script>/s.exec(head)?.[1];
  if (json === undefined) throw new Error('No structured data');
  return JSON.parse(json) as { '@graph': Record<string, unknown>[] };
}

describe('headTags', () => {
  const head = headTags(SITE, 'tr', WORDS, '2026-11-30');

  it('names the page, its own address and the address of every language', () => {
    expect(head).toContain('<title>SearchUnveil: "found" &amp; &lt;seen&gt;</title>');
    expect(head).toContain('<meta name="description" content="Plain words about search." />');
    expect(head).toContain(`<link rel="canonical" href="${SITE}/tr/" />`);
    for (const [language, folder] of [
      ['en', ''],
      ['es', 'es/'],
      ['de', 'de/'],
      ['fr', 'fr/'],
      ['tr', 'tr/'],
      ['zh-CN', 'zh-CN/'],
      ['ar', 'ar/'],
      ['x-default', ''],
    ]) {
      expect(head).toContain(
        `<link rel="alternate" hreflang="${language}" href="${SITE}/${folder}" />`,
      );
    }
    expect(head.match(/hreflang=/g)).toHaveLength(8);
    expect(head).toContain('max-snippet:-1, max-image-preview:large');
  });

  it('escapes what it writes into attributes', () => {
    expect(head).toContain(
      '<meta property="og:title" content="SearchUnveil: &quot;found&quot; &amp; &lt;seen&gt;" />',
    );
  });

  it('describes the link preview in the page’s language, with its picture', () => {
    expect(head).toContain(`<meta property="og:url" content="${SITE}/tr/" />`);
    expect(head).toContain('<meta property="og:locale" content="tr_TR" />');
    expect(head.match(/og:locale:alternate/g)).toHaveLength(6);
    expect(head).toContain(
      `<meta property="og:image" content="${SITE}/social/searchunveil-tr.jpg" />`,
    );
    expect(head).toContain('<meta property="og:image:width" content="1200" />');
    expect(head).toContain('<meta property="og:image:height" content="630" />');
    expect(head).toContain('<meta property="og:image:alt" content="Threads of light." />');
    expect(head).toContain('<meta name="twitter:card" content="summary_large_image" />');
  });

  it('carries structured data that no text can break out of', () => {
    expect(head.match(/<\/script>/g)).toHaveLength(1);
    const data = readStructuredData(head);
    const faq = data['@graph'].find((node) => node['@type'] === 'FAQPage');
    expect(faq?.['mainEntity']).toEqual([
      {
        '@type': 'Question',
        name: 'What is it?',
        acceptedAnswer: { '@type': 'Answer', text: 'A tool.' },
      },
      {
        '@type': 'Question',
        name: 'Can text end the data early?',
        acceptedAnswer: { '@type': 'Answer', text: 'No: </script><script>alert(1)</script>' },
      },
    ]);
  });
});

describe('structuredData', () => {
  const graph = (
    structuredData(SITE, 'ar', WORDS, '2026-11-30') as { '@graph': Record<string, unknown>[] }
  )['@graph'];
  const byType = (type: string) => graph.find((node) => node['@type'] === type);

  it('names the product, its maker and the page, in the page’s language', () => {
    expect(byType('Organization')).toMatchObject({
      name: 'Atelance',
      sameAs: ['https://github.com/atelanceofficial'],
    });
    expect(byType('WebApplication')).toMatchObject({
      name: 'SearchUnveil',
      url: `${SITE}/`,
      description: 'Plain words about search.',
      featureList: ['Search Console: explained.', 'Page review: checked.'],
      image: `${SITE}/social/searchunveil-ar.jpg`,
    });
    expect(byType('WebPage')).toMatchObject({
      url: `${SITE}/ar/`,
      inLanguage: 'ar',
      dateModified: '2026-11-30',
    });
  });

  it('links its parts to each other, and only to parts it holds', () => {
    const ids = new Set(graph.map((node) => node['@id']));
    expect(ids.size).toBe(graph.length);
    const references = JSON.stringify(graph).match(/\{"@id":"[^"]+"\}/g) ?? [];
    expect(references.length).toBeGreaterThan(4);
    for (const reference of references) {
      expect(ids).toContain((JSON.parse(reference) as { '@id': string })['@id']);
    }
  });
});

describe('scriptJson', () => {
  it('keeps < and line separators out of a script element, and reads back the same', () => {
    const value = { text: '</script><!-- \u2028\u2029' };
    const json = scriptJson(value);
    expect(json).not.toMatch(/[<\u2028\u2029]/);
    expect(JSON.parse(json)).toEqual(value);
  });
});

describe('htmlAttributes', () => {
  it('gives each page its language, its direction and its name as a language page', () => {
    expect(htmlAttributes('ar')).toBe('lang="ar" dir="rtl" data-page-locale="ar"');
    expect(htmlAttributes('zh-CN')).toBe('lang="zh-CN" dir="ltr" data-page-locale="zh-CN"');
  });
});

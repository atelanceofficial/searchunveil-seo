import { JSDOM } from 'jsdom';
import { describe, expect, it } from 'vitest';
import { llmsTxt, robotsTxt, sitemapXml } from './files.ts';
import type { PageWords } from './head.ts';

const SITE = 'https://searchunveil.example';
const FOLDERS = ['', 'es/', 'de/', 'fr/', 'tr/', 'zh-CN/', 'ar/'];

describe('robotsTxt', () => {
  it('lets every crawler read every page but the API, and names the sitemap', () => {
    const lines = robotsTxt(SITE)
      .split('\n')
      .filter((line) => line !== '' && !line.startsWith('#'));
    // One group for all: search engines and AI assistants alike.
    expect(lines).toEqual([
      'User-agent: *',
      'Allow: /',
      'Disallow: /api/',
      `Sitemap: ${SITE}/sitemap.xml`,
    ]);
  });
});

describe('sitemapXml', () => {
  const xml = sitemapXml(SITE, '2026-11-30');
  const document = new new JSDOM('').window.DOMParser().parseFromString(xml, 'application/xml');

  it('is well-formed XML', () => {
    expect(document.getElementsByTagName('parsererror')).toHaveLength(0);
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<urlset')).toBe(true);
  });

  it('lists every language’s page, each with the address of every other', () => {
    const urls = [...document.getElementsByTagName('url')];
    expect(urls.map((url) => url.getElementsByTagName('loc')[0]?.textContent)).toEqual(
      FOLDERS.map((folder) => `${SITE}/${folder}`),
    );
    for (const url of urls) {
      expect(url.getElementsByTagName('lastmod')[0]?.textContent).toBe('2026-11-30');
      const alternates = [...url.getElementsByTagName('xhtml:link')].map(
        (link) => `${link.getAttribute('hreflang') ?? ''} ${link.getAttribute('href') ?? ''}`,
      );
      expect(alternates).toEqual([
        `en ${SITE}/`,
        `es ${SITE}/es/`,
        `de ${SITE}/de/`,
        `fr ${SITE}/fr/`,
        `tr ${SITE}/tr/`,
        `zh-CN ${SITE}/zh-CN/`,
        `ar ${SITE}/ar/`,
        `x-default ${SITE}/`,
      ]);
    }
  });
});

describe('llmsTxt', () => {
  const words: PageWords = {
    title: 'SearchUnveil',
    description: 'See how your site is found.',
    imageAlt: '',
    features: [],
    faq: [
      ['What is SearchUnveil?', 'A tool.'],
      ['Who makes it?', 'Atelance.'],
    ],
  };
  const text = llmsTxt(SITE, words, [
    { name: 'Search Console', route: 'search-console', text: 'Open an export.' },
    { name: 'Page review', route: 'page-review', text: 'Enter an address.' },
  ]);

  it('follows llms.txt: a title, a summary, then sections of links', () => {
    expect(text.startsWith('# SearchUnveil\n\n> See how your site is found.\n\n')).toBe(true);
    expect(text.match(/^## .+$/gm)).toEqual([
      '## Tools',
      '## Questions and answers',
      '## Languages',
      '## Optional',
    ]);
  });

  it('links each tool and each language, and answers each question', () => {
    expect(text).toContain(`- [Search Console](${SITE}/#search-console): Open an export.`);
    expect(text).toContain(`- [Page review](${SITE}/#page-review): Enter an address.`);
    expect(text).toContain('### Who makes it?\n\nAtelance.\n');
    expect(text).toContain(`- [Türkçe](${SITE}/tr/): Turkish`);
    expect(text.match(/^- \[[^\]]+\]\(https:\/\/searchunveil\.example\/[^)]*\): /gm)).toHaveLength(
      2 + FOLDERS.length,
    );
  });

  it('says AI results are approximate, and where the analysis runs', () => {
    expect(text).toContain('approximate');
    expect(text).toContain('in the browser');
  });
});

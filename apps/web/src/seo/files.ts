import { LOCALE_INFO } from '@searchunveil/core';
import { MAKER, PRODUCT, type PageWords } from './head.ts';
import { hreflang, PAGE_LOCALES, pageUrl, ROOT_LOCALE } from './site.ts';

/**
 * The files at a hosted copy's root that crawlers look for: robots.txt, which welcomes search
 * engines and AI assistants alike; sitemap.xml, which lists every language's page; and llms.txt,
 * a plain summary for AI assistants (llmstxt.org).
 */

export function robotsTxt(site: string): string {
  return [
    '# SearchUnveil welcomes search engines and AI assistants (GPTBot, OAI-SearchBot, ClaudeBot,',
    '# PerplexityBot, Google-Extended and the rest) to read every page. Only the API is left out.',
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    '',
    `Sitemap: ${site}/sitemap.xml`,
    '',
  ].join('\n');
}

export function sitemapXml(site: string, updated: string): string {
  const alternates = PAGE_LOCALES.map(
    (locale) =>
      `    <xhtml:link rel="alternate" hreflang="${hreflang(locale)}" href="${pageUrl(site, locale)}" />`,
  );
  const defaults = `    <xhtml:link rel="alternate" hreflang="x-default" href="${pageUrl(site, ROOT_LOCALE)}" />`;
  const urls = PAGE_LOCALES.map((locale) =>
    [
      '  <url>',
      `    <loc>${pageUrl(site, locale)}</loc>`,
      `    <lastmod>${updated}</lastmod>`,
      ...alternates,
      defaults,
      '  </url>',
    ].join('\n'),
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

/** The tools, in the order the overview names them, with where each opens. */
export interface ToolWords {
  readonly name: string;
  readonly route: string;
  readonly text: string;
}

/** A summary for AI assistants, in English: what SearchUnveil is, its tools, and its answers. */
export function llmsTxt(site: string, words: PageWords, tools: readonly ToolWords[]): string {
  return [
    `# ${PRODUCT}`,
    '',
    `> ${words.description}`,
    '',
    `${PRODUCT} is made by ${MAKER.name} and is in development. Search Console exports, HTML files, pasted AI replies and saved checks are analyzed in the browser without tracking. Local tools explain how impressions and click rate affect clicks, find passages in a page, compare edited HTML and measure mentions and links for matching questions and models. Live AI search retrieves web results with Exa on request, quotes source text and checks site and brand matches locally. Page downloads and direct multi-assistant comparisons need a configured server. Visibility results are approximate and describe only the replies analyzed.`,
    '',
    '## Tools',
    '',
    ...tools.map((tool) => `- [${tool.name}](${site}/#${tool.route}): ${tool.text}`),
    '',
    '## Questions and answers',
    '',
    ...words.faq.flatMap(([question, answer]) => [`### ${question}`, '', answer, '']),
    '## Languages',
    '',
    ...PAGE_LOCALES.map(
      (locale) =>
        `- [${LOCALE_INFO[locale].name}](${pageUrl(site, locale)}): ${LOCALE_INFO[locale].englishName}`,
    ),
    '',
    '## Optional',
    '',
    `- [Source code and documentation](https://github.com/atelanceofficial/searchunveil-seo): how the analysis works, its rules and its limits.`,
    '',
  ].join('\n');
}

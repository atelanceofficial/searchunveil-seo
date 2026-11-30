import { LOCALE_INFO, type Locale } from '@searchunveil/core';
import {
  hreflang,
  OPEN_GRAPH_LOCALE,
  PAGE_LOCALES,
  pageUrl,
  ROOT_LOCALE,
  SOCIAL_IMAGE,
  socialImage,
} from './site.ts';

/**
 * What a language's page says about itself to search engines, AI assistants and link previews:
 * its title, description, the address of every language, a picture, and structured data that
 * names the product, its maker, its tools and its questions and answers, in the page's own words.
 */

/** The words a page's metadata uses, already in the page's language. */
export interface PageWords {
  readonly title: string;
  readonly description: string;
  readonly imageAlt: string;
  /** What each tool does, one sentence each. */
  readonly features: readonly string[];
  /** The overview's questions and answers, exactly as the page shows them. */
  readonly faq: readonly (readonly [question: string, answer: string])[];
}

export const PRODUCT = 'SearchUnveil';
export const MAKER = { name: 'Atelance', profile: 'https://github.com/atelanceofficial' } as const;

const escapeText = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escapeAttribute = (value: string) => escapeText(value).replace(/"/g, '&quot;');

/** JSON safe inside a <script> element: no `<` can end it early. */
export function scriptJson(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

/** Structured data for a language's page (schema.org, as JSON-LD). */
export function structuredData(
  site: string,
  locale: Locale,
  words: PageWords,
  updated: string,
): unknown {
  const page = pageUrl(site, locale);
  const image = `${site}/${socialImage(locale)}`;
  const organization = `${site}/#organization`;
  const website = `${site}/#website`;
  const application = `${site}/#application`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': organization,
        name: MAKER.name,
        sameAs: [MAKER.profile],
      },
      {
        '@type': 'WebSite',
        '@id': website,
        url: `${site}/`,
        name: PRODUCT,
        inLanguage: [...PAGE_LOCALES],
        publisher: { '@id': organization },
      },
      {
        '@type': 'WebApplication',
        '@id': application,
        name: PRODUCT,
        url: `${site}/`,
        description: words.description,
        applicationCategory: 'BusinessApplication',
        applicationSubCategory: 'Search engine optimization',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript.',
        featureList: [...words.features],
        inLanguage: [...PAGE_LOCALES],
        image,
        creator: { '@id': organization },
      },
      {
        '@type': 'WebPage',
        '@id': `${page}#webpage`,
        url: page,
        name: words.title,
        description: words.description,
        inLanguage: locale,
        isPartOf: { '@id': website },
        about: { '@id': application },
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: image,
          width: SOCIAL_IMAGE.width,
          height: SOCIAL_IMAGE.height,
        },
        dateModified: updated,
      },
      {
        '@type': 'FAQPage',
        '@id': `${page}#faq`,
        url: page,
        inLanguage: locale,
        isPartOf: { '@id': `${page}#webpage` },
        mainEntity: words.faq.map(([question, answer]) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      },
    ],
  };
}

/**
 * The <head> elements of a language's page, after its character set and security policy: title,
 * description, robots rules, canonical address, every language's address, link previews and
 * structured data.
 */
export function headTags(site: string, locale: Locale, words: PageWords, updated: string): string {
  const page = pageUrl(site, locale);
  const image = `${site}/${socialImage(locale)}`;
  const meta = (name: string, content: string) =>
    `<meta name="${name}" content="${escapeAttribute(content)}" />`;
  const property = (name: string, content: string) =>
    `<meta property="${name}" content="${escapeAttribute(content)}" />`;
  const link = (attributes: Record<string, string>) =>
    `<link ${Object.entries(attributes)
      .map(([name, value]) => `${name}="${escapeAttribute(value)}"`)
      .join(' ')} />`;

  return [
    `<title>${escapeText(words.title)}</title>`,
    meta('description', words.description),
    // Snippets and previews of any length, and large images, for search results and AI answers.
    meta('robots', 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'),
    meta('application-name', PRODUCT),
    link({ rel: 'canonical', href: page }),
    ...PAGE_LOCALES.map((other) =>
      link({ rel: 'alternate', hreflang: hreflang(other), href: pageUrl(site, other) }),
    ),
    link({ rel: 'alternate', hreflang: 'x-default', href: pageUrl(site, ROOT_LOCALE) }),
    property('og:type', 'website'),
    property('og:site_name', PRODUCT),
    property('og:title', words.title),
    property('og:description', words.description),
    property('og:url', page),
    property('og:locale', OPEN_GRAPH_LOCALE[locale]),
    ...PAGE_LOCALES.filter((other) => other !== locale).map((other) =>
      property('og:locale:alternate', OPEN_GRAPH_LOCALE[other]),
    ),
    property('og:image', image),
    property('og:image:type', SOCIAL_IMAGE.type),
    property('og:image:width', String(SOCIAL_IMAGE.width)),
    property('og:image:height', String(SOCIAL_IMAGE.height)),
    property('og:image:alt', words.imageAlt),
    meta('twitter:card', 'summary_large_image'),
    meta('twitter:title', words.title),
    meta('twitter:description', words.description),
    meta('twitter:image', image),
    meta('twitter:image:alt', words.imageAlt),
    `<script type="application/ld+json">${scriptJson(structuredData(site, locale, words, updated))}</script>`,
  ].join('\n    ');
}

/** The <html> element's attributes for a language's page. */
export function htmlAttributes(locale: Locale): string {
  return `lang="${locale}" dir="${LOCALE_INFO[locale].dir}" data-page-locale="${locale}"`;
}

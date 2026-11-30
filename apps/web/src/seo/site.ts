import { LOCALES, type Locale } from '@searchunveil/core';

/**
 * Where SearchUnveil is published, and how its pages are laid out there.
 *
 * Every hosted copy has one page per language: the root in English, and each other language in a
 * folder of its own (`/tr/`, `/de/` …), so that search engines can list each language and people
 * can share a link in theirs. The standalone file has a single page and none of this.
 */

/** SearchUnveil online. A build can name another address with SITE_URL. */
export const SEARCHUNVEIL_ONLINE = 'https://searchunveil-seo.onrender.com';

/** The language of the site's root page, also the one shown when no other fits. */
export const ROOT_LOCALE: Locale = 'en';

/** Every language's page, the root's first. */
export const PAGE_LOCALES: readonly Locale[] = [
  ROOT_LOCALE,
  ...LOCALES.filter((locale) => locale !== ROOT_LOCALE),
];

/** The folder of a language's page, relative to the site's root: '' for the root language. */
export function languageFolder(locale: Locale): string {
  return locale === ROOT_LOCALE ? '' : `${locale}/`;
}

/** A site address without a trailing slash, as builds and tools give it. */
export function siteAddress(value: string): string {
  const url = new URL(value);
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new Error(`SITE_URL must be an http(s) address, not ${value}`);
  }
  return url.href.replace(/\/+$/, '');
}

/** The full address of a language's page. */
export function pageUrl(site: string, locale: Locale): string {
  return `${site}/${languageFolder(locale)}`;
}

/** The language tag search engines read for a page (hreflang). */
export function hreflang(locale: Locale): string {
  return locale;
}

/** The locale link previews name (og:locale), as language_TERRITORY. */
export const OPEN_GRAPH_LOCALE: Readonly<Record<Locale, string>> = {
  en: 'en_US',
  es: 'es_ES',
  de: 'de_DE',
  fr: 'fr_FR',
  tr: 'tr_TR',
  'zh-CN': 'zh_CN',
  ar: 'ar_AR',
};

/** The link preview image of a language's page, relative to the site's root. */
export function socialImage(locale: Locale): string {
  return `social/searchunveil-${locale}.jpg`;
}

export const SOCIAL_IMAGE = { width: 1200, height: 630, type: 'image/jpeg' } as const;

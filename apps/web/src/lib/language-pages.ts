import { isLocale, type Locale } from '@searchunveil/core';
import { languageFolder, ROOT_LOCALE } from '../seo/site.ts';

/**
 * The language page this document is, if any. Hosted copies have one page per language and name
 * it on the <html> element (`data-page-locale`); the standalone file and the development server
 * have none.
 */
export function pageLocale(): Locale | null {
  const value = document.documentElement.dataset['pageLocale'];
  return isLocale(value) ? value : null;
}

/**
 * The address of `locale`'s page, seen from `current`'s page at `here`, keeping the route and
 * any other query. Folders are relative, so a copy served from a subfolder works too.
 */
export function languagePageUrl(locale: Locale, current: Locale, here: URL): string {
  const root = new URL(current === ROOT_LOCALE ? './' : '../', here);
  const target = new URL(languageFolder(locale), root);
  const query = new URLSearchParams(here.search);
  query.delete('lang');
  target.search = query.toString();
  target.hash = here.hash;
  return target.href;
}

/**
 * After someone picks another language, show that language's own address, without reloading,
 * so a link they share or bookmark opens in it.
 */
export function showLanguagePage(locale: Locale): void {
  const current = pageLocale();
  if (current === null || current === locale) return;
  const next = languagePageUrl(locale, current, new URL(window.location.href));
  window.history.replaceState(window.history.state, '', next);
  document.documentElement.dataset['pageLocale'] = locale;
}

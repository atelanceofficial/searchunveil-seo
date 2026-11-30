// Opens a first visit to SearchUnveil in the visitor's own language.
//
// The site's root is its English page. Before it is drawn, this sends someone whose saved choice
// or browser prefers another of SearchUnveil's languages to that language's page (tr/, de/ …),
// keeping the rest of the address. A `?lang=` link is left to the app, and anything that fails
// leaves the English page as it is. Only the root page loads this script. Crawlers usually ask
// for English, so they read the root as it is and find the other languages through its links.
(() => {
  'use strict';
  /** SearchUnveil's languages: the same list as LOCALES in packages/core. */
  const LOCALES = ['en', 'es', 'de', 'fr', 'tr', 'zh-CN', 'ar'];
  const ROOT = 'en';

  /** The first language the browser prefers that SearchUnveil speaks (as matchLocale in core). */
  const preferred = (languages) => {
    for (const language of languages) {
      let locale;
      try {
        locale = new Intl.Locale(language).maximize();
      } catch {
        continue;
      }
      if (locale.language === 'zh') {
        if (locale.script === 'Hans') return 'zh-CN';
        continue;
      }
      if (LOCALES.includes(locale.language)) return locale.language;
    }
    return ROOT;
  };

  const saved = () => {
    try {
      const value = window.localStorage.getItem('searchunveil:v1:locale');
      return LOCALES.includes(value) ? value : null;
    } catch {
      return null;
    }
  };

  try {
    if (new URLSearchParams(window.location.search).has('lang')) return;
    const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
    const locale = saved() ?? preferred(languages);
    if (locale === ROOT) return;
    const target = new URL(`${locale}/`, window.location.href);
    target.search = window.location.search;
    target.hash = window.location.hash;
    window.location.replace(target.href);
  } catch {
    // Stay on the English page.
  }
})();

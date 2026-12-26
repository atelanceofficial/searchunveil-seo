import { createTranslator, type Locale } from '@searchunveil/core';
import { render } from 'preact';
import { App } from './app.tsx';
import poster from './earth/poster.webp';
import { AnnouncerProvider } from './lib/announce.tsx';
import {
  I18nProvider,
  loadCatalogs,
  type AppTranslator,
  type Catalogs,
  type MessageKey,
} from './lib/i18n.tsx';
import type { ROUTES } from './lib/router.ts';
import { pageDocument } from './seo/document.ts';
import { FAQ } from './seo/faq.ts';
import { llmsTxt, robotsTxt, sitemapXml, type ToolWords } from './seo/files.ts';
import { headTags, type PageWords } from './seo/head.ts';
import { languageFolder, PAGE_LOCALES, ROOT_LOCALE } from './seo/site.ts';

export { SEARCHUNVEIL_ONLINE, siteAddress } from './seo/site.ts';

/**
 * Writes SearchUnveil's pages ahead of time, at build: the overview in each language, each with
 * the head that describes it, and the files crawlers look for at the site's root. It runs the app
 * itself, in a document made for it (see scripts/prerender.ts), so the pages say exactly what
 * the app shows.
 */

/** The tools, in the order the menu names them, with the sentence that says what each does. */
const TOOLS: readonly {
  readonly route: (typeof ROUTES)[number];
  readonly name: MessageKey;
  readonly text: MessageKey;
}[] = [
  { route: 'search-console', name: 'ui.nav.search-console', text: 'ui.home.gsc.text' },
  { route: 'all-searches', name: 'ui.nav.all-searches', text: 'ui.home.searches.text' },
  { route: 'page-review', name: 'ui.nav.page-review', text: 'ui.home.page.text' },
  { route: 'visibility', name: 'ui.nav.visibility', text: 'ui.visibility.lead' },
  { route: 'mentions', name: 'ui.nav.mentions', text: 'ui.home.mentions.text' },
];

export function toolWords(t: AppTranslator): readonly ToolWords[] {
  return TOOLS.map((tool) => ({ route: tool.route, name: t.t(tool.name), text: t.t(tool.text) }));
}

export function pageWords(t: AppTranslator): PageWords {
  return {
    title: t.t('ui.meta.title'),
    description: t.t('ui.meta.description'),
    imageAlt: t.t('ui.meta.image-alt'),
    features: toolWords(t).map((tool) => `${tool.name}: ${tool.text}`),
    faq: FAQ.map(([question, answer]) => [t.t(question), t.t(answer)] as const),
  };
}

function translator(locale: Locale, catalogs: Catalogs): AppTranslator {
  return createTranslator<MessageKey>(locale, { ...catalogs.core, ...catalogs.ui });
}

/**
 * The markup the app renders for its overview in `locale`, as a page can carry it: each list's
 * choice marked, and no inline styles, which the page's security policy only allows the running
 * app to set.
 */
export function overviewMarkup(
  locale: Locale,
  catalogs: Catalogs,
  assets: ReadonlyMap<string, string>,
): string {
  const root = document.createElement('div');
  render(
    <I18nProvider locale={locale} catalogs={catalogs}>
      <AnnouncerProvider>
        <App />
      </AnnouncerProvider>
    </I18nProvider>,
    root,
  );
  try {
    for (const select of root.querySelectorAll('select')) {
      for (const option of select.options) option.toggleAttribute('selected', option.selected);
    }
    for (const styled of root.querySelectorAll('[style]')) styled.removeAttribute('style');
    // Preserve real image URLs for non-scripted readers without letting the preload
    // scanner fetch the lower scenes on every visit (including direct tool links).
    for (const image of root.querySelectorAll<HTMLImageElement>('img[data-src]')) {
      const url = image.dataset['src'];
      if (!url) continue;
      const fallback = document.createElement('noscript');
      image.setAttribute('src', url);
      image.removeAttribute('data-src');
      image.replaceWith(fallback);
      fallback.append(image);
    }
    // Vite's SSR loader returns source paths. Resolve these before the browser sees the page,
    // including pages served from a subfolder and visits with JavaScript disabled.
    for (const image of root.querySelectorAll<HTMLImageElement>('img[src^="/src/"]')) {
      const source = image.getAttribute('src') ?? '';
      const file = assets.get(source);
      if (!file) throw new Error(`Missing production image for ${source}`);
      image.setAttribute('src', (locale === ROOT_LOCALE ? './' : '../') + file);
    }
    return root.innerHTML;
  } finally {
    render(null, root);
  }
}

export interface SiteOptions {
  /** Development image paths mapped to their production files, relative to the site root. */
  readonly assets: ReadonlyMap<string, string>;
  /** The site's address, without a trailing slash. */
  readonly site: string;
  /** The built index.html. */
  readonly template: string;
  /** The day the pages were built, as YYYY-MM-DD. */
  readonly updated: string;
}

export interface SiteFile {
  /** Where the file goes, relative to the build folder. */
  readonly path: string;
  readonly content: string;
}

export async function buildSite(options: SiteOptions): Promise<readonly SiteFile[]> {
  const { site, template, updated } = options;
  // Start the cover image from the first network packet, ahead of the
  // structured data and navigation. Use the same URL as the visible image.
  const cover = options.assets.get(poster);
  const page = cover
    ? template.replace(
        '<title>',
        () => `<link rel="preload" as="image" fetchpriority="high" href="./${cover}">\n    <title>`,
      )
    : template;
  const files: SiteFile[] = [];
  let english: AppTranslator | null = null;
  for (const locale of PAGE_LOCALES) {
    const catalogs = await loadCatalogs(locale);
    const t = translator(locale, catalogs);
    if (locale === 'en') english = t;
    // The two localized chunks can travel alongside the app instead of waiting for
    // its imports to execute. Only the language of this document is requested.
    const preload = Array.from(options.assets)
      .filter(
        ([source]) =>
          source.endsWith(`/i18n/catalogs/${locale}.ts`) || source === `/src/messages/${locale}.ts`,
      )
      .map(([, file]) => `<link rel="modulepreload" crossorigin href="./${file}">`)
      .join('\n    ');
    files.push({
      path: `${languageFolder(locale)}index.html`,
      content: pageDocument(
        page.replace('</head>', () => preload + '\n  </head>'),
        {
          locale,
          root: locale === ROOT_LOCALE,
          head: headTags(site, locale, pageWords(t), updated),
          body: overviewMarkup(locale, catalogs, options.assets),
          noscript: t.t('ui.noscript'),
        },
      ),
    });
  }
  if (english === null) throw new Error('The English catalogs are missing.');
  files.push(
    { path: 'robots.txt', content: robotsTxt(site) },
    { path: 'sitemap.xml', content: sitemapXml(site, updated) },
    { path: 'llms.txt', content: llmsTxt(site, pageWords(english), toolWords(english)) },
  );
  return files;
}

import '@fontsource-variable/newsreader/standard.css';
import '@fontsource-variable/instrument-sans/wdth.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import '@fontsource/ibm-plex-mono/latin-ext-500.css';
import './styles/app.css';
import './styles/cover.css';
import './styles/engraving.css';
import { render } from 'preact';
import { parseRoute } from './lib/router.ts';
import { prepareTool } from './views/ToolView.tsx';
import { App } from './app.tsx';
import { AnnouncerProvider } from './lib/announce.tsx';
import { I18nProvider, initialLocale, loadCatalogs } from './lib/i18n.tsx';
import { showLanguagePage } from './lib/language-pages.ts';
import { applyTheme, readTheme } from './lib/theme.ts';

// Resolve the theme before loading the language catalog so that the first paint matches the menu.
applyTheme(readTheme());

const root = document.getElementById('app');
if (root === null) throw new Error('The #app element is missing from index.html.');

const locale = initialLocale();
prepareTool(parseRoute(window.location.hash));
const catalogs = await loadCatalogs(locale);
// A `?lang=` link opened on another language's page moves to that language's own address.
showLanguagePage(locale);

// On the overview Preact can attach to the existing controls and first frame
// without removing them. Other routes have no matching server-rendered view.
if (parseRoute(window.location.hash) !== 'home' || document.documentElement.lang !== locale) {
  root.replaceChildren();
}
render(
  <I18nProvider locale={locale} catalogs={catalogs}>
    <AnnouncerProvider>
      <App />
    </AnnouncerProvider>
  </I18nProvider>,
  root,
);

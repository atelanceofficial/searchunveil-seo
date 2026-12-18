import '@fontsource-variable/newsreader/standard.css';
import '@fontsource-variable/instrument-sans/wdth.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import '@fontsource/ibm-plex-mono/latin-ext-500.css';
import './styles/app.css';
import './styles/cover.css';
import './styles/engraving.css';
import { render } from 'preact';
import { App } from './app.tsx';
import { AnnouncerProvider } from './lib/announce.tsx';
import { I18nProvider, initialLocale, loadCatalogs } from './lib/i18n.tsx';
import { showLanguagePage } from './lib/language-pages.ts';
import { applyTheme, readTheme } from './lib/theme.ts';

// Apply a saved theme before the first paint to avoid a flash of the wrong colors. With no saved
// choice, leave the page to the system setting, or to a theme its host has already set.
const savedTheme = readTheme();
if (savedTheme !== 'system') applyTheme(savedTheme);

const root = document.getElementById('app');
if (root === null) throw new Error('The #app element is missing from index.html.');

const locale = initialLocale();
const catalogs = await loadCatalogs(locale);
// A `?lang=` link opened on another language's page moves to that language's own address.
showLanguagePage(locale);

// Hosted pages arrive with the overview already written into them, in the page's language, for
// search engines and for the moments before this script runs. The app draws itself in its place.
root.replaceChildren();
render(
  <I18nProvider locale={locale} catalogs={catalogs}>
    <AnnouncerProvider>
      <App />
    </AnnouncerProvider>
  </I18nProvider>,
  root,
);

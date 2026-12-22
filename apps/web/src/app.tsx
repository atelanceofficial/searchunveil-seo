import { HAS_LIVE_SEARCH, LiveSearchLink } from './components/LiveSearchLink.tsx';
import { LOCALE_INFO, LOCALES, isLocale, text } from '@searchunveil/core';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Wordmark } from './components/BrandMark.tsx';
import { Icon, type IconName } from './components/Icon.tsx';
import { Saturn } from './components/Saturn.tsx';
import { DATA_MODE } from './lib/data-mode.ts';
import { useI18n, type MessageKey } from './lib/i18n.tsx';
import { href, isHomeSection, ROUTES, useRoute, type Route } from './lib/router.ts';
import { applyTheme, readTheme, saveTheme, THEMES, type ThemePreference } from './lib/theme.ts';
import { prepareTool, ToolView } from './views/ToolView.tsx';
import { Home } from './views/Home.tsx';
import { NotFound } from './views/NotFound.tsx';
import { PrivacyView } from './views/PrivacyView.tsx';

const NAV_LABELS: Readonly<Record<(typeof ROUTES)[number], MessageKey>> = {
  home: 'ui.nav.home',
  'search-console': 'ui.nav.search-console',
  'page-review': 'ui.nav.page-review',
  visibility: 'ui.nav.visibility',
  mentions: 'ui.nav.mentions',
  privacy: 'ui.nav.privacy',
};

const NAV_ICONS: Readonly<Record<(typeof ROUTES)[number], IconName>> = {
  home: 'orbit',
  'search-console': 'chart',
  'page-review': 'scan',
  visibility: 'assistant',
  mentions: 'quote',
  privacy: 'shield',
};

const THEME_LABELS: Readonly<Record<ThemePreference, MessageKey>> = {
  light: 'ui.theme.light',
  dark: 'ui.theme.dark',
};

function View(props: { readonly route: Route; readonly onPreferencesCleared: () => void }) {
  switch (props.route) {
    case 'home':
    case 'setup':
    case 'tools':
    case 'tools/page-review':
    case 'tools/mentions':
    case 'tools/visibility':
    case 'showcase':
    case 'galaxy':
    case 'saturn':
      return <Home section={props.route} />;
    case 'sample':
    case 'search-console':
    case 'page-review':
    case 'ai-check':
    case 'compare':
    case 'visibility':
    case 'mentions':
      return <ToolView key={props.route} route={props.route} />;
    case 'privacy':
      return <PrivacyView onPreferencesCleared={props.onPreferencesCleared} />;
    case 'not-found':
      return <NotFound />;
  }
}

export function App() {
  const { t, locale, setLocale } = useI18n();
  const destination = useRoute();
  const route = isHomeSection(destination) ? 'home' : destination;
  const [theme, setTheme] = useState<ThemePreference>(readTheme);
  const [menuOpen, setMenuOpen] = useState(false);
  const firstRender = useRef(true);
  const menuButton = useRef<HTMLButtonElement>(null);
  const menuPanel = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLElement>(null);

  const active =
    route === 'sample'
      ? 'search-console'
      : route === 'compare' || route === 'ai-check'
        ? 'visibility'
        : route;
  const pageName = t.t(
    route === 'ai-check'
      ? 'ui.trial.title'
      : route === 'compare'
        ? 'ui.pair.heading'
        : active === 'not-found'
          ? 'ui.not-found.title'
          : NAV_LABELS[active],
  );

  useEffect(() => {
    // The overview's title is the one search results show for it (see src/seo/head.ts).
    document.title =
      route === 'home' ? t.t('ui.meta.title') : t.t('ui.page-title', { page: text(pageName) });
  }, [route, pageName, t]);

  // The header stays on top as the page scrolls: it says when the page has moved, so it can lift
  // from what passes beneath it, and how tall it is, so nothing scrolled to rests beneath it.
  useEffect(() => {
    const bar = header.current;
    if (bar === null) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      bar.dataset['scrolled'] = String(window.scrollY > 2);
    };
    const onScroll = () => {
      if (frame === 0) frame = window.requestAnimationFrame(update);
    };
    const measureHeader = () => {
      document.documentElement.style.setProperty(
        '--header-block-size',
        `${String(Math.round(bar.getBoundingClientRect().height))}px`,
      );
    };
    // A direct link can scroll before the first ResizeObserver callback.
    const size = new ResizeObserver(measureHeader);
    measureHeader();
    update();
    size.observe(bar);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.cancelAnimationFrame(frame);
      size.disconnect();
    };
  }, []);

  // A disclosure, not a modal. Tab can continue into the page and Escape returns to the trigger.
  useLayoutEffect(() => {
    if (!menuOpen) return;
    // A short landscape screen can retain the scroll position of the last open menu.
    if (menuPanel.current) menuPanel.current.scrollTop = 0;
    const closeOutside = (event: Event) => {
      if (event.target instanceof Node && !header.current?.contains(event.target))
        setMenuOpen(false);
    };
    const resized = () => {
      if (!menuButton.current?.offsetHeight) setMenuOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    window.addEventListener('resize', resized);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
      window.removeEventListener('resize', resized);
    };
  }, [menuOpen]);

  const visit = (name: (typeof ROUTES)[number]) => {
    setMenuOpen(false);
    if (name !== destination) return;
    document.querySelector<HTMLElement>('[data-page-heading]')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  };

  // After navigating, start keyboard and screen reader users at the new page's heading.
  useEffect(() => {
    setMenuOpen(false);
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (isHomeSection(destination)) return;
    document.querySelector<HTMLElement>('[data-page-heading]')?.focus();
    window.scrollTo({ top: 0 });
  }, [destination]);

  // A mobile menu tap should only update the header. The current view still
  // receives language changes and its own state updates directly.
  const content = useMemo(
    () => (
      <View
        route={destination}
        onPreferencesCleared={() => {
          const next = readTheme();
          setTheme(next);
          applyTheme(next);
        }}
      />
    ),
    [destination],
  );

  return (
    <>
      <a
        class="skip-link"
        href="#main"
        onClick={(event) => {
          // A plain fragment link would be read as a route; move focus directly instead.
          event.preventDefault();
          document.getElementById('main')?.focus();
        }}
      >
        {t.t('ui.skip')}
      </a>
      <header
        ref={header}
        class="site-header tone-dark"
        onKeyDown={(event) => {
          if (event.key === 'Escape' && menuOpen) {
            setMenuOpen(false);
            menuButton.current?.focus();
          }
        }}
      >
        <div class="site-header__bar">
          <a
            class="brand"
            href={href('home')}
            dir="ltr"
            onClick={() => {
              visit('home');
            }}
          >
            <span class="brand__lockup">
              <Wordmark />{' '}
              <span class="brand__byline" lang="en">
                Built by Atelance
              </span>
            </span>
          </a>
          <button
            ref={menuButton}
            type="button"
            class="menu-button"
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            onClick={() => {
              setMenuOpen((open) => !open);
            }}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} />
            <span>{t.t('ui.menu')}</span>
          </button>
          {/* One menu for every width: a row on wide screens, a panel behind the button on narrow ones. */}
          <div ref={menuPanel} id="site-menu" class="site-menu" data-open={menuOpen}>
            <nav class="site-nav" aria-label={t.t('ui.nav.label')}>
              <ul role="list">
                {ROUTES.filter((name) => name !== 'privacy').map((name) => (
                  <li key={name}>
                    <a
                      href={href(name)}
                      onPointerEnter={() => {
                        prepareTool(name);
                      }}
                      onFocus={() => {
                        prepareTool(name);
                      }}
                      onClick={() => {
                        visit(name);
                      }}
                      aria-current={active === name ? 'page' : undefined}
                    >
                      <Icon class="site-nav__icon" name={NAV_ICONS[name]} />
                      {t.t(NAV_LABELS[name])}
                    </a>
                  </li>
                ))}
                {menuOpen && HAS_LIVE_SEARCH && (
                  <li>
                    <LiveSearchLink placement="menu" />
                  </li>
                )}
                {menuOpen && (
                  <li>
                    <a href={href('setup')} aria-haspopup="dialog">
                      <Icon class="site-nav__icon" name="tools" />
                      {t.t('ui.setup.open')}
                    </a>
                  </li>
                )}
              </ul>
            </nav>
            <div class="preferences">
              <label class="preference">
                <Icon name="globe" class="preference__icon" />
                <span class="preference__label">{t.t('ui.language')}</span>
                <span class="preference__locale" aria-hidden="true">
                  {locale.slice(0, 2).toUpperCase()}
                </span>
                <select
                  value={locale}
                  onChange={(event) => {
                    const next = event.currentTarget.value;
                    if (isLocale(next)) setLocale(next);
                  }}
                >
                  {LOCALES.map((code) => (
                    <option key={code} value={code} lang={code}>
                      {LOCALE_INFO[code].name}
                    </option>
                  ))}
                </select>
              </label>
              <label class="preference">
                <Icon name={theme === 'light' ? 'sun' : 'moon'} class="preference__icon" />
                <span class="preference__label">{t.t('ui.theme')}</span>
                <select
                  name="theme"
                  title={t.t(THEME_LABELS[theme])}
                  value={theme}
                  onChange={(event) => {
                    const next = THEMES.find((value) => value === event.currentTarget.value);
                    if (!next) return;
                    setTheme(next);
                    saveTheme(next);
                  }}
                >
                  {THEMES.map((value) => (
                    <option key={value} value={value}>
                      {t.t(THEME_LABELS[value])}
                    </option>
                  ))}
                </select>
              </label>
              <a
                class="git-link"
                aria-label="GitHub"
                title="GitHub"
                href="https://github.com/atelanceofficial/searchunveil-seo"
                rel="noopener noreferrer"
                target="_blank"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" width="22" height="22">
                  <path
                    fill="currentColor"
                    d="M12 .3a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.24c-3.34.73-4.04-1.42-4.04-1.42-.54-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .1-.78.41-1.31.76-1.61-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.31-.54-1.53.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.02 0c2.29-1.55 3.29-1.23 3.29-1.23.66 1.65.25 2.87.13 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.81 5.62-5.49 5.92.44.38.82 1.11.82 2.24v3.29c0 .32.21.69.83.58A12 12 0 0 0 12 .3Z"
                  />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </header>
      <main id="main" class="site-main" tabIndex={-1}>
        {content}
      </main>
      <footer class="site-footer tone-dark" id="saturn" tabIndex={-1}>
        <div class="site-footer__inner">
          <p class="site-footer__brand">
            <strong>{t.t('ui.footer.built-by')}</strong>
          </p>
          <div class="site-footer__notes">
            <p>{t.t('ui.footer.status')}</p>
            <p>{t.t(DATA_MODE === 'server' ? 'ui.footer.privacy.server' : 'ui.footer.privacy')}</p>
          </div>
          <a class="site-footer__privacy" href={href('privacy')}>
            <Icon name="shield" />
            {t.t('ui.nav.privacy')}
          </a>
        </div>
        <p class="site-footer__wordmark" dir="ltr" aria-hidden="true">
          <Wordmark />
        </p>
        <Saturn />
      </footer>
    </>
  );
}

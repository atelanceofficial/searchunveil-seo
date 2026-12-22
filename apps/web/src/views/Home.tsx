import { HAS_LIVE_SEARCH, LiveSearchLink } from '../components/LiveSearchLink.tsx';
import {
  analyzeSearchConsole,
  importSearchConsole,
  type SearchConsoleReport,
} from '@searchunveil/core';
import { useEffect, useState } from 'preact/hooks';
import { prepareTool } from './ToolView.tsx';
import { Wordmark } from '../components/BrandMark.tsx';
import { Evidence } from '../components/FindingCard.tsx';
import { Icon, type IconName } from '../components/Icon.tsx';
import { MetricTiles } from '../components/MetricTiles.tsx';
import { AgentSetup } from '../components/AgentSetup.tsx';
import { Galaxy } from '../components/Galaxy.tsx';
import { Globe, Sky } from '../components/Globe.tsx';
import { Signal } from '../components/Signal.tsx';
import { useI18n, type MessageKey } from '../lib/i18n.tsx';
import { useReducedMotion, useArtPaused } from '../lib/motion.ts';
import { ToolLibrary } from '../components/ToolLibrary.tsx';
import { href, SECTION_HEADINGS, type HomeSection } from '../lib/router.ts';
import { useLocalToday } from '../lib/today.ts';
import { FAQ } from '../seo/faq.ts';
import { sampleSearchConsoleFiles } from '../samples/search-console.ts';

const PRINCIPLES: readonly { readonly icon: IconName; readonly text: MessageKey }[] = [
  { icon: 'lock', text: 'ui.home.principle.local' },
  { icon: 'review', text: 'ui.home.principle.evidence' },
  { icon: 'info', text: 'ui.home.principle.limits' },
];

/**
 * The fictional sample export, analyzed in the browser like any file a person chooses. Its dates
 * end a few days before `today`, as a real export's do, so it is analyzed again whenever the
 * date changes: both periods always lead up to the present.
 */
function useSampleReport(today: string): SearchConsoleReport | null {
  const [report, setReport] = useState<SearchConsoleReport | null>(null);
  useEffect(() => {
    let current = true;
    // The previous day's report stays on screen until the new one is ready.
    void importSearchConsole(sampleSearchConsoleFiles(today)).then((imported) => {
      if (current && imported.ok) setReport(analyzeSearchConsole(imported.value));
    });
    return () => {
      current = false;
    };
  }, [today]);
  return report;
}

/**
 * A title with the word it turns on marked between asterisks, as each language's message marks it:
 * that word is set apart, in a warmer colour.
 */
function emphasized(text: string) {
  return text
    .split(/\*([^*]+)\*/)
    .map((part, index) =>
      index % 2 === 0 ? (
        part
      ) : part === 'SearchUnveil' ? (
        <Wordmark key={index} />
      ) : (
        <em key={index}>{part}</em>
      ),
    );
}

export function Home({ section }: { readonly section: 'home' | HomeSection }) {
  const { t } = useI18n();
  const report = useSampleReport(useLocalToday());
  // For a shared link to a lower section, the initial scroll briefly passes
  // through the cover. Keep its still frame until someone comes back up.
  const [visited, setVisited] = useState(section === 'home');
  const liveCover = visited || section === 'home';
  useEffect(() => {
    if (visited) return;
    const cover = document.querySelector('.hero');
    if (!cover || section === 'home' || !('IntersectionObserver' in window)) {
      setVisited(true);
      return;
    }
    let away = false;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) away = true;
        else if (away) setVisited(true);
      }
    });
    observer.observe(cover);
    const wake = () => {
      setVisited(true);
    };
    cover.addEventListener('pointerdown', wake);
    cover.addEventListener('focusin', wake);
    return () => {
      observer.disconnect();
      cover.removeEventListener('pointerdown', wake);
      cover.removeEventListener('focusin', wake);
    };
  }, [visited, section]);
  const initialTool =
    (['page-review', 'visibility', 'mentions'] as const).find(
      (tool) => section === `tools/${tool}`,
    ) ?? 'search-console';
  // Wait for the sample to render before following a section link.
  const ready = report !== null;
  useEffect(() => {
    if (section === 'home' || section === 'setup' || !ready) return;
    let active = true;
    void document.fonts.ready.then(() => {
      if (!active) return;
      const heading = document.getElementById(SECTION_HEADINGS[section]);
      if (!heading) return;
      heading.focus({ preventScroll: true });
      if (section === 'saturn') {
        // On short screens the signature and the rings should both be visible.
        heading.scrollIntoView({ block: 'end' });
        return;
      }
      if (initialTool !== 'search-console') {
        // The button sits above the preview on phones and beside it on wider screens.
        const control = document.getElementById('choose-' + initialTool);
        const previewTop = heading.getBoundingClientRect().top;
        const top = Math.min(previewTop, control?.getBoundingClientRect().top ?? previewTop);
        const header = document.querySelector('.site-header');
        window.scrollBy({ top: top - (header?.getBoundingClientRect().bottom ?? 0) - 16 });
        return;
      }
      heading.closest('section')?.scrollIntoView({ block: 'start' });
    });
    return () => {
      active = false;
    };
  }, [section, ready, initialTool]);

  // Fetch the engraving only when a section that uses it is in sight.
  // The standalone document already contains its texture.
  useEffect(() => {
    const main = document.querySelector('main');
    if (!main || !document.documentElement.dataset['pageLocale']) return;
    const reveal = () => {
      main.dataset['engraving'] = 'ready';
    };
    if (!('IntersectionObserver' in window)) {
      reveal();
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        reveal();
        observer.disconnect();
      }
    });
    for (const section of main.querySelectorAll('#library-heading, .principles__list, .faq h2')) {
      observer.observe(section);
    }
    return () => {
      observer.disconnect();
    };
  }, []);
  const reducedMotion = useReducedMotion();
  const [paused, setPaused] = useArtPaused('globe');
  const [connections, setConnections] = useState(true);
  const [signalPaused, setSignalPaused] = useArtPaused('signal');
  const signalLabel = t.t(signalPaused ? 'ui.home.signal.play' : 'ui.home.signal.pause');
  return (
    <>
      <section class="hero tone-dark" aria-labelledby="home-title">
        {liveCover && <Sky />}
        <div class="hero__inner">
          <div class="hero__copy">
            {HAS_LIVE_SEARCH ? (
              <LiveSearchLink placement="cover" />
            ) : (
              <p class="hero__label">
                <Icon name="orbit" />
                {t.t('ui.home.eyebrow')}
              </p>
            )}
            <h1 id="home-title" class="hero__title" tabIndex={-1} data-page-heading>
              {emphasized(t.t('ui.home.title'))}
            </h1>
            <p class="hero__lead">{t.t('ui.home.lead')}</p>
            <div class="actions hero__actions">
              <a
                class="button button--primary"
                href={href('page-review')}
                onPointerEnter={() => {
                  prepareTool('page-review');
                }}
                onFocus={() => {
                  prepareTool('page-review');
                }}
              >
                <Icon name="scan" />
                {t.t('ui.home.audit')}
              </a>
              <a
                class="button"
                href={href('sample')}
                onPointerEnter={() => {
                  prepareTool('sample');
                }}
                onFocus={() => {
                  prepareTool('sample');
                }}
              >
                <Icon name="demo" />
                {t.t('ui.home.demo')}
              </a>
            </div>
            <a class="local-note" href={href('privacy')}>
              <Icon name="shield" />
              {t.t('ui.app.local')}
            </a>
          </div>
          <div class="hero__art">
            <div class="hero__globe">
              <Globe
                deferred={!liveCover}
                connections={connections}
                mode={reducedMotion ? 'still' : paused ? 'paused' : 'moving'}
              />
            </div>
            <div class="earth-controls">
              {' '}
              <span class="globe-help" aria-hidden="true">
                <svg
                  viewBox="0 0 30 20"
                  fill="none"
                  stroke="currentColor"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.25"
                >
                  <circle cx="15" cy="10" r="8.25" />
                  <path d="M7 6C-3 8 1 14 15 14S33 8 23 6M12 11l3 3-3 3" />
                </svg>
                {t.t('ui.home.drag')}
              </span>
              <button
                class="routes-toggle"
                type="button"
                aria-pressed={connections}
                aria-label={t.t('ui.home.routes')}
                title={t.t('ui.home.routes')}
                onClick={() => {
                  setConnections(!connections);
                }}
              >
                <Icon name="routes" />
              </button>
              {reducedMotion ? null : (
                <button
                  type="button"
                  class="motion-toggle"
                  aria-label={t.t(paused ? 'ui.home.motion.play' : 'ui.home.motion.pause')}
                  title={t.t(paused ? 'ui.home.motion.play' : 'ui.home.motion.pause')}
                  onClick={() => {
                    setPaused(!paused);
                  }}
                >
                  <Icon name={paused ? 'play' : 'pause'} />
                </button>
              )}
            </div>
          </div>
          <AgentSetup
            key={section === 'setup' ? 'linked' : 'inline'}
            startOpen={section === 'setup'}
          />
        </div>
      </section>

      <ToolLibrary
        key={initialTool}
        initialTool={initialTool}
        heading={emphasized(t.t('ui.home.choose'))}
        report={report}
      />
      {report?.headline === null || report?.headline === undefined ? null : (
        <section class="showcase tone-dark" aria-labelledby="showcase-title">
          <div class="showcase__inner">
            <div class="showcase__intro">
              <div class="showcase__head">
                <p class="hero__label">
                  <Icon name="chart" />
                  {t.t('ui.gsc.sample.badge')}
                </p>
                <h2 id="showcase-title" tabIndex={-1}>
                  {emphasized(t.t('ui.home.showcase.title'))}
                </h2>
                <p class="showcase__text">{t.t('ui.home.showcase.text')}</p>
              </div>
              <div class="showcase__art">
                <Signal
                  report={report}
                  mode={reducedMotion ? 'still' : signalPaused ? 'paused' : 'moving'}
                />
                {reducedMotion ? null : (
                  <button
                    type="button"
                    class="motion-toggle"
                    aria-label={signalLabel}
                    title={signalLabel}
                    onClick={() => {
                      setSignalPaused(!signalPaused);
                    }}
                  >
                    <Icon name={signalPaused ? 'play' : 'pause'} />
                  </button>
                )}
              </div>
            </div>
            <div class="showcase__summary">
              <h3>{t.message(report.headline.title)}</h3>
              <Evidence finding={report.headline} />
            </div>
            <MetricTiles report={report} />
            <a
              class="button showcase__open"
              href={href('sample')}
              onPointerEnter={() => {
                prepareTool('sample');
              }}
              onFocus={() => {
                prepareTool('sample');
              }}
            >
              <Icon name="chart" />
              {t.t('ui.home.report')}
            </a>
          </div>
        </section>
      )}

      <section class="principles tone-dark" aria-labelledby="principles-title">
        <div class="principles__inner">
          <div class="principles__copy">
            <h2 id="principles-title" tabIndex={-1}>
              {emphasized(t.t('ui.home.principles'))}
            </h2>
            <ul class="principles__list" role="list">
              {PRINCIPLES.map((principle) => (
                <li key={principle.text}>
                  <span class="principles__icon">
                    <Icon name={principle.icon} />
                  </span>
                  <span>{t.t(principle.text)}</span>
                </li>
              ))}
            </ul>
          </div>
          <Galaxy reduced={reducedMotion} />
        </div>
      </section>

      {/* Plain answers to what people ask about SearchUnveil, the same words as the page's
          structured data. */}
      <section class="faq" aria-labelledby="faq-title">
        <div class="faq__intro">
          <h2 id="faq-title">{t.t('ui.faq.title')}</h2>
          <a class="button faq__tools" href={href('tools')}>
            <Icon name="tools" />
            {t.t('ui.home.explore')}
          </a>
        </div>
        <div class="faq__list">
          {FAQ.map(([question, answer]) => (
            <details key={question} class="faq__item">
              <summary>{t.t(question)}</summary>
              <p>{t.t(answer)}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}

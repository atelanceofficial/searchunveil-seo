import { HAS_LIVE_SEARCH, LiveSearchLink } from '../components/LiveSearchLink.tsx';
import { analyzeSearchConsole, importSearchConsole } from '@searchunveil/core';
import { useEffect, useState } from 'preact/hooks';
import { prepareTool } from './ToolView.tsx';
import { Wordmark } from '../components/BrandMark.tsx';
import { Evidence } from '../components/FindingCard.tsx';
import { Icon, type IconName } from '../components/Icon.tsx';
import { MetricTiles } from '../components/MetricTiles.tsx';
import { AgentSetup } from '../components/AgentSetup.tsx';
import { Globe } from '../components/Globe.tsx';
import { Photo } from '../components/Photo.tsx';
import { useI18n, type MessageKey } from '../lib/i18n.tsx';
import { useGlobePaused, useReducedMotion } from '../lib/motion.ts';
import { ToolLibrary, type Sample } from '../components/ToolLibrary.tsx';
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
 * date changes: both periods always lead up to the present. Its searches follow the language.
 */
function useSample(today: string): Sample | null {
  const { locale } = useI18n();
  const [sample, setSample] = useState<Sample | null>(null);
  useEffect(() => {
    let current = true;
    // The previous report stays on screen until the new one is ready.
    void sampleSearchConsoleFiles(locale, today)
      .then((files) => importSearchConsole(files))
      .then((imported) => {
        if (current && imported.ok)
          setSample({ data: imported.value, report: analyzeSearchConsole(imported.value) });
      });
    return () => {
      current = false;
    };
  }, [today, locale]);
  return sample;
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
  const sample = useSample(useLocalToday());
  const headline = sample?.report.headline ?? null;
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
    (['all-searches', 'page-review', 'visibility', 'mentions'] as const).find(
      (tool) => section === `tools/${tool}`,
    ) ?? 'search-console';
  // Wait for the sample to render before following a section link.
  const ready = sample !== null;
  useEffect(() => {
    if (section === 'home' || section === 'setup' || !ready) return;
    let active = true;
    void document.fonts.ready.then(() => {
      if (!active) return;
      const heading = document.getElementById(SECTION_HEADINGS[section]);
      if (!heading) return;
      heading.focus({ preventScroll: true });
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

  const reducedMotion = useReducedMotion();
  const [paused, setPaused] = useGlobePaused();
  return (
    <>
      <section class="hero tone-dark" aria-labelledby="home-title">
        <div class="hero__inner">
          <div class="hero__copy">
            {HAS_LIVE_SEARCH ? (
              <LiveSearchLink placement="cover" />
            ) : (
              <p class="hero__label">{t.t('ui.home.eyebrow')}</p>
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
                mode={reducedMotion ? 'still' : paused ? 'paused' : 'moving'}
              />
            </div>
            <div class="earth-controls">
              <p class="globe-help">
                <strong>{t.t('ui.home.now')}</strong>
                <span>{t.t('ui.home.drag')}</span>
              </p>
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
        sample={sample}
      />
      {sample === null || headline === null ? null : (
        <section class="showcase tone-dark" aria-labelledby="showcase-title">
          <div class="showcase__inner">
            <div class="showcase__head">
              <h2 id="showcase-title" tabIndex={-1}>
                {emphasized(t.t('ui.home.showcase.title'))}
              </h2>
              <p class="showcase__text">{t.t('ui.home.showcase.text')}</p>
            </div>
            <div class="showcase__summary">
              <h3>{t.message(headline.title)}</h3>
              <Evidence finding={headline} />
            </div>
            <MetricTiles report={sample.report} />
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
                  <Icon name={principle.icon} />
                  <span>{t.t(principle.text)}</span>
                </li>
              ))}
            </ul>
          </div>
          <Photo name="coast" class="principles__photo" />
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

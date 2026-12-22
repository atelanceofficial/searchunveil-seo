import { HAS_LIVE_SEARCH, LiveSearchLink } from './LiveSearchLink.tsx';
import type { SearchConsoleReport } from '@searchunveil/core';
import { Fragment, type ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import thought from '../art/assistant-sources.webp';
import cards from '../art/mention-cards.webp';
import inspection from '../art/page-inspection.webp';
import { SERVER_BUILD } from '../lib/server-api.ts';
import { href } from '../lib/router.ts';
import { useI18n } from '../lib/i18n.tsx';
import { Icon } from './Icon.tsx';
import { ToolGraphic } from './ToolGraphic.tsx';
import { LibraryChart } from './LibraryChart.tsx';
import '../styles/library.css';

const entries = [
  {
    id: 'search-console',
    kind: 'search',
    icon: 'chart',
    title: 'ui.home.gsc.title',
    text: 'ui.home.gsc.text',
    action: 'ui.home.gsc.action',
  },
  {
    id: 'page-review',
    kind: 'review',
    icon: 'scan',
    title: 'ui.home.page.title',
    text: 'ui.home.page.text',
    action: 'ui.home.page.action',
  },
  {
    id: 'visibility',
    kind: 'visibility',
    icon: 'assistant',
    title: 'ui.home.visibility.title',
    text: 'ui.home.visibility',
    action: SERVER_BUILD ? 'ui.home.plans' : 'ui.visibility.example.open',
  },
  {
    id: 'mentions',
    kind: 'mentions',
    icon: 'quote',
    title: 'ui.home.mentions.title',
    text: 'ui.home.mentions.text',
    action: 'ui.home.mentions.action',
  },
] as const;

export function ToolLibrary(props: {
  readonly heading: ComponentChildren;
  readonly initialTool: (typeof entries)[number]['id'];
  readonly report: SearchConsoleReport | null;
}) {
  const { t } = useI18n();
  const shelf = useRef<HTMLElement>(null);
  // The hidden panels are unmounted. Warm their local images only as the
  // reader approaches the shelf, keeping requests out of the initial cover.
  useEffect(() => {
    const node = shelf.current;
    const firstCard = node?.querySelector('#choose-page-review');
    if (!firstCard || !('IntersectionObserver' in window)) return;
    const connection = (navigator as Navigator & { connection?: { saveData: boolean } }).connection;
    if (connection?.saveData) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        for (const url of [inspection, thought, cards]) {
          const image = new Image();
          image.fetchPriority = 'low';
          image.decoding = 'async';
          image.src = url;
        }
      },
      { rootMargin: '0px' },
    );
    observer.observe(firstCard);
    return () => {
      observer.disconnect();
    };
  }, []);
  const [selected, select] = useState<typeof props.initialTool | null>(props.initialTool);
  return (
    <section ref={shelf} id="tools" class="tool-shelf" aria-labelledby="library-heading">
      <div class="tool-browser">
        <div class="tool-heading">
          <p class="hero__label">
            <Icon name="globe" />
            {t.t('ui.home.tools')}
          </p>
          <h2 id="library-heading" tabIndex={-1}>
            {props.heading}
          </h2>
        </div>
        {entries.map((entry) => {
          const opened = entry.id === selected;
          const name = t.t(`ui.nav.${entry.id}`);
          return (
            <Fragment key={entry.id}>
              <button
                type="button"
                class="tool-option"
                id={`choose-${entry.id}`}
                aria-controls={`preview-${entry.id}`}
                aria-expanded={opened}
                onClick={(event) => {
                  select(opened ? null : entry.id);
                  const source = event.currentTarget;
                  requestAnimationFrame(() => {
                    if (!source.isConnected) return;
                    const header = document.querySelector('.site-header');
                    if (source.getBoundingClientRect().top < (header?.clientHeight ?? 0))
                      source.scrollIntoView({ block: 'start' });
                  });
                }}
              >
                <span class="tool-option__symbol">
                  <Icon name={entry.icon} />
                </span>
                <span>{name}</span>
                <svg
                  class="tool-option__mark"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  aria-hidden="true"
                >
                  <path d="M4 10h12" />
                  <path d="M10 4v12" />
                </svg>
              </button>
              <div
                class="tool-detail"
                hidden={!opened}
                id={`preview-${entry.id}`}
                role="region"
                tabIndex={-1}
                aria-labelledby={`choose-${entry.id}`}
              >
                {opened ? (
                  <div class="tool-detail__inside">
                    <div class="tool-detail__figure tone-dark">
                      {entry.kind === 'search' ? (
                        props.report && <LibraryChart report={props.report} />
                      ) : (
                        <ToolGraphic kind={entry.kind} />
                      )}
                    </div>
                    <div class="tool-detail__content">
                      <h3>{t.t(entry.title)}</h3>
                      <p>
                        {t.t(
                          entry.id === 'visibility' && HAS_LIVE_SEARCH
                            ? 'ui.live.intro'
                            : entry.text,
                        )}
                      </p>
                      {entry.id === 'visibility' && <LiveSearchLink from="tools/visibility" />}
                      <a class="button" href={href(entry.id)}>
                        <Icon name={entry.icon} />
                        {t.t(entry.action)}
                      </a>
                    </div>
                  </div>
                ) : null}
              </div>
            </Fragment>
          );
        })}
      </div>
    </section>
  );
}

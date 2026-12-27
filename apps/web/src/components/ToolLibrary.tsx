import { HAS_LIVE_SEARCH, LiveSearchLink } from './LiveSearchLink.tsx';
import type { SearchConsoleExport, SearchConsoleReport } from '@searchunveil/core';
import { Fragment, type ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { SERVER_BUILD } from '../lib/server-api.ts';
import { href } from '../lib/router.ts';
import { useI18n } from '../lib/i18n.tsx';
import { prepareTool } from '../views/ToolView.tsx';
import { Icon } from './Icon.tsx';
import { LibraryChart } from './LibraryChart.tsx';
import { SearchesPreview } from './SearchesPreview.tsx';
import { AnswersPreview, PagePreview, RecordsPreview } from './ToolPreview.tsx';
import '../styles/library.css';

const entries = [
  {
    id: 'search-console',
    icon: 'chart',
    title: 'ui.home.gsc.title',
    text: 'ui.home.gsc.text',
    action: 'ui.home.gsc.action',
  },
  {
    id: 'all-searches',
    icon: 'scatter',
    title: 'ui.home.searches.title',
    text: 'ui.home.searches.text',
    action: 'ui.home.searches.action',
  },
  {
    id: 'page-review',
    icon: 'scan',
    title: 'ui.home.page.title',
    text: 'ui.home.page.text',
    action: 'ui.home.page.action',
  },
  {
    id: 'visibility',
    icon: 'assistant',
    title: 'ui.home.visibility.title',
    text: 'ui.home.visibility',
    action: SERVER_BUILD ? 'ui.home.plans' : 'ui.visibility.example.open',
  },
  {
    id: 'mentions',
    icon: 'quote',
    title: 'ui.home.mentions.title',
    text: 'ui.home.mentions.text',
    action: 'ui.home.mentions.action',
  },
] as const;

type Tool = (typeof entries)[number]['id'];

/** The analyzed sample export the home page shows, and the export itself. */
export interface Sample {
  readonly data: SearchConsoleExport;
  readonly report: SearchConsoleReport;
}

/** A piece of each tool at work on made-up data, drawn with the tool's own parts. */
function Preview({ tool, sample }: { readonly tool: Tool; readonly sample: Sample | null }) {
  switch (tool) {
    case 'search-console':
      return sample && <LibraryChart report={sample.report} />;
    case 'all-searches':
      return sample && <SearchesPreview data={sample.data} />;
    case 'page-review':
      return <PagePreview />;
    case 'visibility':
      return <AnswersPreview />;
    case 'mentions':
      return <RecordsPreview />;
  }
}

export function ToolLibrary(props: {
  readonly heading: ComponentChildren;
  readonly initialTool: Tool;
  readonly sample: Sample | null;
}) {
  const { t } = useI18n();
  const [selected, select] = useState<Tool | null>(props.initialTool);
  return (
    <section id="tools" class="tool-shelf" aria-labelledby="library-heading">
      <div class="tool-browser">
        <div class="tool-heading">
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
                <Icon name={entry.icon} />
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
                      <Preview tool={entry.id} sample={props.sample} />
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
                      <a
                        class="button"
                        href={href(entry.id)}
                        onPointerEnter={() => {
                          prepareTool(entry.id);
                        }}
                        onFocus={() => {
                          prepareTool(entry.id);
                        }}
                      >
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

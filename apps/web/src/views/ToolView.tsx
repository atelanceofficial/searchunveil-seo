import type { ComponentType } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { useI18n } from '../lib/i18n.tsx';
import { href, type Route } from '../lib/router.ts';

const tools = {
  'ai-check': async () => (await import('./AiCheckView.tsx')).AiCheckView,
  'page-review': async () => (await import('./PageReviewView.tsx')).PageReviewView,
  'all-searches': async () => (await import('./AllSearchesView.tsx')).AllSearchesView,
  'search-console': async () => (await import('./SearchConsoleView.tsx')).SearchConsoleView,
  compare: async () => (await import('./ComparisonView.tsx')).ComparisonView,
  visibility: async () => (await import('./VisibilityView.tsx')).VisibilityView,
  mentions: async () => (await import('./MentionsView.tsx')).MentionsView,
};

type Tool = keyof typeof tools;
type View = ComponentType<{ readonly sample?: boolean }>;
const ready = new Map<Tool, View>();
const pending = new Map<Tool, Promise<void>>();

function load(key: Tool) {
  let request = pending.get(key);
  if (!request) {
    request = tools[key]()
      .then((page) => {
        ready.set(key, page);
      })
      .catch((error: unknown) => {
        pending.delete(key);
        throw error;
      });
    pending.set(key, request);
  }
  return request;
}

/** Start a direct link alongside its translations, or a tool link on hover/focus. */
export function prepareTool(route: Route): void {
  const key = route === 'sample' ? 'search-console' : route;
  if (Object.hasOwn(tools, key)) {
    // Speculative loads are optional. A real navigation can retry and show a recovery link.
    void load(key as Tool).catch(() => undefined);
  }
}

/** Keyed by route so a late download can never replace a newer navigation. */
export function ToolView({ route }: { readonly route: Tool | 'sample' }) {
  const { t } = useI18n();
  const key = route === 'sample' ? 'search-console' : route;
  const [state, setState] = useState<'waiting' | 'ready' | 'failed'>(() =>
    ready.has(key) ? 'ready' : 'waiting',
  );
  const status = useRef<HTMLParagraphElement>(null);
  const refocus = useRef(false);
  useLayoutEffect(() => {
    if (state !== 'waiting') {
      if (refocus.current)
        document.querySelector<HTMLElement>('[data-page-heading]')?.focus({ preventScroll: true });
      return;
    }
    let active = true;
    const finish = (result: 'ready' | 'failed') => {
      if (!active) return;
      refocus.current = status.current === document.activeElement;
      setState(result);
    };
    void load(key).then(
      () => {
        finish('ready');
      },
      () => {
        finish('failed');
      },
    );
    return () => {
      active = false;
    };
  }, [key, state]);
  const Page = ready.get(key);
  if (state === 'ready' && Page) return <Page sample={route === 'sample'} />;
  if (state === 'failed') {
    return (
      <section class="panel">
        <h1 tabIndex={-1} data-page-heading>
          {t.t('ui.app.unavailable')}
        </h1>
        <div class="actions">
          <button
            class="button"
            type="button"
            onClick={() => {
              window.location.reload();
            }}
          >
            {t.t('ui.app.reload')}
          </button>
          <a class="button" href={href('home')}>
            {t.t('ui.not-found.back')}
          </a>
        </div>
      </section>
    );
  }
  return (
    <p role="status" class="panel" tabIndex={-1} ref={status} data-page-heading>
      {t.t('ui.app.loading')}
    </p>
  );
}

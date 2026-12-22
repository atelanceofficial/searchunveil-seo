import { useId } from 'preact/hooks';
import { downloadText } from '../lib/download.ts';
import { useI18n } from '../lib/i18n.tsx';
import { pageChanges, type Baseline } from '../lib/page-changes.ts';
import { Icon } from './Icon.tsx';
import '../styles/insights.css';

export function PageChanges({
  before,
  after,
  end,
}: {
  readonly before: Baseline;
  readonly after: Baseline;
  readonly end: () => void;
}) {
  const { t } = useI18n();
  const id = useId();
  const summary = pageChanges(before, after, t);
  return (
    <section class="panel insight page-changes" aria-labelledby={id}>
      <h3 id={id}>{t.t('ui.rev.title')}</h3>
      {summary ? (
        <>
          {summary.stable && <p>{t.t('ui.rev.stable')}</p>}
          <div class="change-groups">
            {summary.groups.map((group) => (
              <div key={group.key} data-change={group.key}>
                {group.items.length ? (
                  <details open={group.key !== 'remaining'}>
                    <summary>
                      <span>{group.title}</span>
                      <b>{t.value(group.items.length)}</b>
                    </summary>
                    <ul>
                      {group.items.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </details>
                ) : (
                  <p>
                    <span>{group.title}</span>
                    <b>{t.value(0)}</b>
                  </p>
                )}
              </div>
            ))}
          </div>
          <p class="hint">{summary.note}</p>
        </>
      ) : (
        <p class="callout">{t.t('ui.rev.scope')}</p>
      )}
      <div class="actions">
        {summary && (
          <button
            type="button"
            class="button"
            onClick={() => {
              downloadText(
                'SearchUnveil-HTML.txt',
                summary.text + '\n',
                'text/plain;charset=utf-8',
              );
            }}
          >
            <Icon name="download" />
            {t.t('ui.focus.download')}
          </button>
        )}
        <button type="button" class="button" onClick={end}>
          {t.t('ui.rev.stop')}
        </button>
      </div>
    </section>
  );
}

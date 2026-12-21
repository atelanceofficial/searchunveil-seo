import { useI18n } from '../lib/i18n.tsx';

/** Each segment is one answer. Use a continuous bar for longer runs. */
export function VisibilityMeasures({
  answers,
  visible,
  citations,
  page,
}: {
  readonly answers: number;
  readonly visible: number;
  readonly citations: number | null;
  readonly page: string | null;
}) {
  const { t } = useI18n();
  const pathStart = page?.indexOf('/') ?? -1;
  const series = [
    ['visible', t.t('ui.visibility.metric.visible'), visible],
    ['citations', t.t('ui.visibility.metric.citations'), citations],
  ] as const;
  return (
    <>
      <dl class="citation-measures">
        {series.map(([field, label, value]) =>
          value === null ? null : (
            <div key={field} data-metric={field}>
              <dt>{label}</dt>
              <dd>
                <bdi dir="ltr">
                  <strong>{t.value(value)}</strong> / {t.value(answers)}
                </bdi>
                <span class="citation-gauge" aria-hidden="true">
                  {answers <= 12 ? (
                    Array.from({ length: answers }, (_, index) => (
                      <span key={index} class={index < value ? 'is-filled' : undefined} />
                    ))
                  ) : (
                    <progress max={answers} value={value} />
                  )}
                </span>
              </dd>
            </div>
          ),
        )}
      </dl>
      {page !== null && (
        <div class="citation-result__page">
          <div class="citation-link" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            >
              <path d="m10.4 7.5 3.1-3.1a4.3 4.3 0 1 1 6.1 6.1l-3.1 3.1m-2.9 2.9-3.1 3.1a4.3 4.3 0 1 1-6.1-6.1l3.1-3.1m1 5.1 7-7" />
            </svg>
          </div>
          <div>
            <span>{t.t('ui.visibility.metric.page')}</span>
            <bdi dir="ltr">
              {pathStart > 0 ? (
                <>
                  {page.slice(0, pathStart)}
                  <wbr />
                  {page.slice(pathStart)}
                </>
              ) : (
                page
              )}
            </bdi>
          </div>
        </div>
      )}
    </>
  );
}

import {
  AI_PRODUCTS,
  date,
  dateTime,
  list,
  message,
  presenceRate,
  visibilityTrend,
  type VisibilityRecord,
} from '@searchunveil/core';
import { useMemo } from 'preact/hooks';
import { visibilityRate } from '../lib/paired-insights.ts';
import { useI18n } from '../lib/i18n.tsx';
import { DataTable } from './DataTable.tsx';

/**
 * How often each brand appeared, check after check, compared only on the questions and AIs every
 * check shares. Shown once two checks of the same site, country and language can be compared.
 */
export function VisibilityTrend(props: { readonly records: readonly VisibilityRecord[] }) {
  const { t } = useI18n();
  const trend = useMemo(() => visibilityTrend(props.records), [props.records]);
  if (trend.checks.length < 2) return null;

  // The AIs as the checks named them, such as Claude rather than its maker.
  const names = new Map<string, string>();
  for (const record of props.records) {
    for (const engine of record.engines) {
      if (!names.has(engine.family)) names.set(engine.family, engine.label);
    }
  }
  const days = trend.checks.map((check) => check.slice(0, 10));
  const sameDay = new Set(days).size < days.length;

  return (
    <>
      <DataTable
        caption={t.message(message('visibility.trend.title'))}
        columns={[
          { label: t.t('ui.visibility.col.brand') },
          ...trend.checks.map((check, index) => ({
            label: t.value(sameDay ? dateTime(check) : date(days[index] ?? check)),
            numeric: true,
          })),
        ]}
        rows={trend.brands.map((brand) => [
          brand.label,
          ...brand.points.map((point) => {
            if (point === null) return t.message(message('visibility.trend.not-checked'));
            const rate = presenceRate(point);
            return rate === null ? '—' : visibilityRate(rate, t);
          }),
        ])}
      />
      <p class="muted">
        {t.message(
          message('visibility.trend.basis', {
            questions: trend.questions.length,
            products: list(
              trend.families.map((family) => names.get(family) ?? AI_PRODUCTS[family] ?? family),
            ),
          }),
        )}
      </p>
      {trend.skipped > 0 ? (
        <p class="muted">
          {t.message(message('visibility.trend.skipped', { count: trend.skipped }))}
        </p>
      ) : null}
    </>
  );
}

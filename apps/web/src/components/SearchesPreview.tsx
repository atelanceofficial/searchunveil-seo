import type { SearchConsoleExport } from '@searchunveil/core';
import { useMemo, useState } from 'preact/hooks';
import { useI18n } from '../lib/i18n.tsx';
import { readSearches } from '../searches/model.ts';
import { PositionChart } from '../searches/PositionChart.tsx';
import '../styles/searches-preview.css';

/** The sample's searches in the chart of the tool. Each can be pointed at here too. */
export function SearchesPreview({ data }: { readonly data: SearchConsoleExport }) {
  const { t } = useI18n();
  const searches = useMemo(() => readSearches(data), [data]);
  const all = useMemo(() => searches?.list.map((_, index) => index) ?? [], [searches]);
  const [chosen, choose] = useState<number | null>(null);
  if (searches === null) return null;
  return (
    <div class="tool-preview searches-preview">
      <p class="tool-preview__label">{t.t('ui.gsc.sample.badge')}</p>
      <p class="searches-preview__help">{t.t('ui.searches.chart.help')}</p>
      <PositionChart searches={searches} shown={all} chosen={chosen} onChoose={choose} />
    </div>
  );
}

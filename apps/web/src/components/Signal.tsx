import { percent, type SearchConsoleReport } from '@searchunveil/core';
import { useEffect, useMemo, useRef } from 'preact/hooks';
import { useI18n } from '../lib/i18n.tsx';
import { dailyMarks, paintSignal } from '../art/signal.ts';

// Keep the particle positions when pausing or returning to the overview.
let elapsed = 0;

export function Signal({
  mode,
  report,
}: {
  readonly report: SearchConsoleReport;
  readonly mode: 'moving' | 'paused' | 'still';
}) {
  const { t } = useI18n();
  const marks = useMemo(() => dailyMarks(report), [report]);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const node = canvas.current;
    const ctx = node?.getContext('2d');
    if (!node || !ctx) return;
    let visible = false;
    let frame = 0;
    let previous = 0;
    const draw = () => {
      if (visible && !document.hidden && node.width && node.height) {
        paintSignal(ctx, mode === 'still' ? 0 : elapsed, marks);
      }
    };
    const resize = new ResizeObserver(() => {
      // Match a phone's native resolution without oversizing the canvas on tablets.
      const density = Math.min(
        window.devicePixelRatio || 1,
        3,
        1280 / Math.max(node.clientWidth, 1),
      );
      node.width = Math.round(node.clientWidth * density);
      node.height = Math.round(node.clientHeight * density);
      draw();
    });
    const tick = (now: number) => {
      if (now - previous >= 1000 / 30 - 1) {
        if (previous) elapsed += Math.min(0.1, (now - previous) / 1000);
        previous = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      previous = 0;
      draw();
      if (visible && !document.hidden && mode === 'moving') frame = requestAnimationFrame(tick);
    };
    const view = new IntersectionObserver((entries) => {
      visible = entries.at(-1)?.isIntersecting ?? false;
      update();
    });
    document.addEventListener('visibilitychange', update);
    resize.observe(node);
    view.observe(node);
    return () => {
      document.removeEventListener('visibilitychange', update);
      resize.disconnect();
      view.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [mode, marks]);

  const comparison = report.comparison;
  return (
    <>
      <canvas ref={canvas} class="signal" aria-hidden="true" />
      {comparison && (
        <dl
          class="signal-readings"
          aria-label={t.t('ui.chart.comparison', { days: comparison.current.days })}
        >
          {(['impressions', 'clicks'] as const).map((metric) => {
            const change = comparison[metric].relativeChange;
            return (
              <div key={metric}>
                <dt>{t.t(metric === 'impressions' ? 'metric.impressions' : 'metric.clicks')}</dt>
                <dd>
                  <bdi>{change === null ? '–' : t.value(percent(change, true))}</bdi>
                </dd>
              </div>
            );
          })}
        </dl>
      )}
    </>
  );
}

import {
  date,
  dateRange,
  decimal,
  type ClickDrivers,
  type CoreMessageKey,
  type PeriodComparison,
  type SearchConsoleReport,
  type SearchPriority,
  type Translator,
} from '@searchunveil/core';
import type { UiMessageKey } from '../messages/en.ts';

type Words = Translator<CoreMessageKey | UiMessageKey>;

export const signedClicks = (value: number, t: Words) => t.value(decimal(value, 0, true));

export function rateLabel(rate: number, t: Words): string {
  const options =
    rate > 0 && rate < 0.0001 ? { maximumSignificantDigits: 2 } : { maximumFractionDigits: 2 };
  return new Intl.NumberFormat(t.locale, { style: 'percent', ...options }).format(rate);
}

export function driverExplanation(
  drivers: ClickDrivers,
  comparison: PeriodComparison,
  t: Words,
): string {
  return t.t('ui.drivers.bridge', {
    rate: rateLabel(comparison.previous.clicks / comparison.previous.impressions, t),
    impressions: comparison.current.impressions,
    expected: drivers.atPreviousRate,
    actual: comparison.current.clicks,
  });
}

export function sensitiveDay(day: NonNullable<ClickDrivers['sensitive']>, t: Words): string {
  return t.t('ui.drivers.sensitive', {
    before: date(day.previous),
    after: date(day.current),
  });
}

export function priorityText(priority: SearchPriority, t: Words): string {
  const { primary } = priority.row;
  if (priority.reason === 'benchmark' && priority.peerRate !== null)
    return t.t('ui.focus.benchmark', {
      rate: rateLabel(primary.clicks / primary.impressions, t),
      peers: priority.peers,
      typical: rateLabel(priority.peerRate, t),
    });
  if (priority.reason === 'near' && primary.position !== null)
    return t.t('ui.focus.near', { position: decimal(primary.position, 1) });
  return t.t('ui.focus.zero');
}

/** Evidence and actions for both the local text download and agents. No simulated
 * clicks from a custom slider are allowed into the observed record. */
export function searchInsightText(report: SearchConsoleReport, t: Words): string {
  const { comparison, drivers, priorities } = report;
  const lines: string[] = [];
  if (comparison && drivers) {
    lines.push(t.t('ui.drivers.title'));
    for (const period of [comparison.previous, comparison.current]) {
      lines.push(
        `${t.value(dateRange(period.start, period.end))} · ${t.t('metric.impressions')} ${t.value(period.impressions)} · ${t.t('metric.clicks')} ${t.value(period.clicks)} · ${t.t('metric.ctr')} ${rateLabel(period.clicks / period.impressions, t)}`,
      );
    }
    lines.push(
      driverExplanation(drivers, comparison, t),
      `${t.t('ui.drivers.volume')} ${signedClicks(drivers.fromImpressions, t)}`,
      `${t.t('ui.drivers.rate')} ${signedClicks(drivers.fromRate, t)}`,
      `${t.t('ui.drivers.net')} ${signedClicks(drivers.net, t)}`,
      t.t('ui.drivers.method'),
    );
    if (drivers.sensitive) lines.push(sensitiveDay(drivers.sensitive, t));
    if (drivers.days.length) {
      lines.push('', t.t('ui.drivers.days'));
      for (const day of drivers.days)
        lines.push(
          `${t.value(date(day.previous))} (${t.value(day.before)}) → ${t.value(date(day.current))} (${t.value(day.after)}) · ${signedClicks(day.difference, t)}`,
        );
    }
  }
  if (priorities.length) {
    lines.push('', t.t('ui.focus.title'), t.t('ui.focus.scope'));
    if (report.overview?.dateRange)
      lines.push(
        t.value(dateRange(report.overview.dateRange.start, report.overview.dateRange.end)),
      );
    for (const priority of priorities) {
      const { key, primary } = priority.row;
      lines.push(
        '',
        `${t.t(`table.${priority.kind}`)} · ${JSON.stringify(key)}`,
        `${t.t('metric.impressions')} ${t.value(primary.impressions)} · ${t.t('metric.clicks')} ${t.value(primary.clicks)}`,
        priorityText(priority, t),
      );
    }
  }
  return lines.join('\n').trim();
}

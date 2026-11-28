import { DEFAULT_PRICING, message, money, PLAN_IDS } from '@searchunveil/core';
import { useI18n } from '../lib/i18n.tsx';
import { DataTable } from './DataTable.tsx';

/** The four plans side by side, read from the one place prices are defined. */
export function PlansTable() {
  const { t } = useI18n();
  const plans = PLAN_IDS.map((id) => DEFAULT_PRICING.plans[id]);
  const yes = (value: boolean) => t.t(value ? 'ui.visibility.yes' : 'ui.visibility.no');
  const limit = (value: number | null) =>
    value === null ? t.t('ui.visibility.plans.unlimited') : t.value(value);
  return (
    <DataTable
      caption={t.t('ui.visibility.plans')}
      captionHidden
      columns={[
        { label: <span class="visually-hidden">{t.t('ui.visibility.plans')}</span> },
        ...plans.map((plan) => ({ label: t.message(message('plan.name', { plan: plan.id })) })),
      ]}
      rows={[
        [
          t.t('ui.visibility.plans.price'),
          ...plans.map((plan) => t.value(money(plan.monthlyPrice, DEFAULT_PRICING.currency))),
        ],
        [
          t.t('ui.visibility.plans.questions'),
          ...plans.map((plan) => limit(plan.monthlyQuestions)),
        ],
        [t.t('ui.visibility.plans.daily'), ...plans.map((plan) => t.value(plan.dailyQuestions))],
        [t.t('ui.visibility.plans.models'), ...plans.map(() => yes(true))],
        [t.t('ui.visibility.plans.sites'), ...plans.map((plan) => limit(plan.sites))],
        [
          t.t('ui.visibility.plans.history'),
          ...plans.map((plan) => t.t('ui.visibility.plans.months', { months: plan.historyMonths })),
        ],
        [t.t('ui.visibility.plans.weekly'), ...plans.map((plan) => yes(plan.weeklyTracking))],
        [t.t('ui.visibility.plans.reports'), ...plans.map((plan) => yes(plan.reportDownloads))],
      ]}
    />
  );
}

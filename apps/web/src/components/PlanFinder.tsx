import { DEFAULT_PRICING, message, money, PLAN_IDS } from '@searchunveil/core';
import { useId, useState } from 'preact/hooks';
import { useI18n } from '../lib/i18n.tsx';
import { planFinderText } from '../messages/plan-finder.ts';
import '../styles/plan-finder.css';
import { Icon } from './Icon.tsx';
import { matchPlan } from './plan-match.ts';

const counts = ['sites', 'monthly', 'peak'] as const;
const options = ['reports', 'weekly'] as const;

/** Illustrative usage never changes the account, requests answers or spends quota. */
export function PlanFinder() {
  const id = useId();
  const { locale, t } = useI18n();
  const words = planFinderText[locale];
  const [inputs, setInputs] = useState({
    sites: '1',
    monthly: '20',
    peak: '5',
    reports: false,
    weekly: false,
  });
  const usage = {
    sites: Number(inputs.sites),
    monthly: Number(inputs.monthly),
    peak: Number(inputs.peak),
    reports: inputs.reports,
    weekly: inputs.weekly,
  };
  const match = matchPlan(usage);
  const labels = {
    sites: t.t('ui.visibility.plans.sites'),
    monthly: t.t('ui.visibility.plans.questions'),
    peak: words.peak,
    reports: t.t('ui.visibility.plans.reports'),
    weekly: t.t('ui.visibility.plans.weekly'),
  };
  const limits =
    match.kind === 'match'
      ? {
          monthly: match.plan.monthlyQuestions,
          peak: match.plan.dailyQuestions,
          sites: match.plan.sites,
        }
      : null;

  return (
    <section
      class="plan-finder"
      aria-labelledby={id}
      data-suggested-column={
        match.kind === 'match' ? PLAN_IDS.indexOf(match.plan.id) + 2 : undefined
      }
    >
      <div class="plan-finder__inputs">
        <h3 id={id}>{words.title}</h3>
        <p class="hint">{words.hint}</p>
        <div class="plan-finder__counts">
          {counts.map((field) => (
            <label key={field}>
              {labels[field]}
              <input
                type="number"
                inputMode="numeric"
                min="1"
                step="1"
                required
                value={inputs[field]}
                onInput={(event) => {
                  const value = event.currentTarget.value;
                  setInputs((current) => ({ ...current, [field]: value }));
                }}
              />
            </label>
          ))}
        </div>
        <div class="plan-finder__options">
          {options.map((field) => (
            <label class="check" key={field}>
              <input
                type="checkbox"
                checked={inputs[field]}
                onChange={(event) => {
                  const checked = event.currentTarget.checked;
                  setInputs((current) => ({ ...current, [field]: checked }));
                }}
              />
              {labels[field]}
            </label>
          ))}
        </div>
      </div>
      <div class="plan-finder__result" role="status" aria-atomic="true">
        {match.kind === 'match' && limits ? (
          <>
            <div class="plan-finder__head" key={match.plan.id}>
              <div>
                <span>{words.best}</span>
                <strong>{t.message(message('plan.name', { plan: match.plan.id }))}</strong>
              </div>
              <div>
                <span>{t.t('ui.visibility.plans.price')}</span>
                <strong>{t.value(money(match.plan.monthlyPrice, DEFAULT_PRICING.currency))}</strong>
              </div>
            </div>
            {counts.map((field) => {
              const limit = limits[field];
              return (
                <div class="plan-finder__usage" key={field}>
                  <span>{labels[field]}</span>
                  <bdi dir="ltr">
                    {t.value(usage[field])} /{' '}
                    {limit === null ? t.t('ui.visibility.plans.unlimited') : t.value(limit)}
                  </bdi>
                  {limit !== null && (
                    <progress aria-hidden="true" max={limit} value={usage[field]} />
                  )}
                </div>
              );
            })}
            {match.days > 28 && <p>{words.calendar.replace('{days}', t.value(match.days))}</p>}
          </>
        ) : (
          <p class="plan-finder__error">
            <Icon name="info" />
            {match.kind === 'daily'
              ? words.daily.replace('{limit}', t.value(match.limit))
              : match.kind !== 'match' && words[match.kind]}
          </p>
        )}
      </div>
      <p class="plan-finder__preview hint">
        <Icon name="info" />
        {words.preview}
      </p>
    </section>
  );
}

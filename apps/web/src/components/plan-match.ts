import { DEFAULT_PRICING, PLAN_IDS, type PlanTerms, type PricingTerms } from '@searchunveil/core';

export interface PlanUsage {
  readonly sites: number;
  /** Total across all sites, including repeats. */
  readonly monthly: number;
  readonly peak: number;
  readonly reports: boolean;
  readonly weekly: boolean;
}

type Match =
  | { kind: 'match'; plan: PlanTerms; days: number }
  | { kind: 'invalid' | 'inconsistent' | 'unavailable' }
  | { kind: 'daily'; limit: number };

/** Calendar-month forecasts. Even an uncapped monthly plan has a daily limit. */
export function matchPlan(usage: PlanUsage, pricing: PricingTerms = DEFAULT_PRICING): Match {
  const { sites, monthly, peak, reports, weekly } = usage;
  if (![sites, monthly, peak].every((n) => Number.isSafeInteger(n) && n > 0))
    return { kind: 'invalid' };
  const plans = PLAN_IDS.map((id) => pricing.plans[id]);
  const limit = Math.max(...plans.map((plan) => plan.dailyQuestions));
  if (peak > limit) return { kind: 'daily', limit };
  const days = Math.ceil(monthly / peak);
  if (peak > monthly || days > 31) return { kind: 'inconsistent' };
  const eligible = plans.filter(
    (plan) =>
      (plan.sites === null || plan.sites >= sites) &&
      (plan.monthlyQuestions === null || plan.monthlyQuestions >= monthly) &&
      plan.dailyQuestions >= peak &&
      (!reports || plan.reportDownloads) &&
      (!weekly || plan.weeklyTracking),
  );
  const [plan] = eligible.sort((a, b) => a.monthlyPrice - b.monthlyPrice);
  return plan ? { kind: 'match', plan, days } : { kind: 'unavailable' };
}

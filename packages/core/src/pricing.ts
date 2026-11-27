/**
 * How SearchUnveil is sold: three monthly plans and a free trial. Every price, quota and limit
 * is defined here, in one place, and a server can override any of them from its settings, so a
 * change of price or quota needs no change of code.
 *
 * The AI visibility check runs on SearchUnveil's own server, with its own keys for the AI
 * services: people never need a key, and pay no fee per question. A plan's quota counts full
 * checks (with web search) in questions: one question asked once of every AI the check chooses.
 * Each repeat is another question. Basic checks (no web search) are open on every plan, up to a
 * fair-use limit. The free trial is per person: 14 days from its own start, with one question.
 */

export const PLAN_IDS = ['starter', 'pro', 'agency'] as const;
export type PlanId = (typeof PLAN_IDS)[number];

/** What a plan offers when its quota runs out: a bigger plan, or a pack of extra questions. */
export type QuotaOffer = PlanId | 'extra-pack';

export interface PlanTerms {
  readonly id: PlanId;
  /** The price of a month, in the pricing's currency. */
  readonly monthlyPrice: number;
  /** Full-check questions a month. Quotas renew at the start of each calendar month (UTC). */
  readonly fullCheckQuestions: number;
  /** How many sites a subscriber can follow. */
  readonly sites: number;
  /** How long results are kept, in months. */
  readonly historyMonths: number;
  /** Whether checks can run on their own every week. */
  readonly weeklyTracking: boolean;
  /** Whether reports can be downloaded as PDF and CSV. */
  readonly reportDownloads: boolean;
  /** What to offer when the quota is not enough, best first. */
  readonly whenQuotaRunsOut: readonly QuotaOffer[];
}

export interface TrialTerms {
  /** How many days the free trial lasts. */
  readonly days: number;
  /** Full-check questions for the whole trial, given once per person and payment method. */
  readonly fullCheckQuestions: number;
}

export interface PricingTerms {
  /** The ISO 4217 currency of every price. */
  readonly currency: string;
  readonly plans: Readonly<Record<PlanId, PlanTerms>>;
  readonly trial: TrialTerms;
  /** Basic-check questions each subscriber may use a day: the fair-use limit. */
  readonly basicQuestionsPerDay: number;
  /** Whether an answer reused from the last 24 hours counts against the quota. */
  readonly cachedAnswersCount: boolean;
}

function freeze<T>(value: T): T {
  if (typeof value === 'object' && value !== null) {
    for (const inner of Object.values(value)) freeze(inner);
    Object.freeze(value);
  }
  return value;
}

export const DEFAULT_PRICING: PricingTerms = freeze({
  currency: 'USD',
  plans: {
    starter: {
      id: 'starter',
      monthlyPrice: 5,
      fullCheckQuestions: 25,
      sites: 1,
      historyMonths: 1,
      weeklyTracking: false,
      reportDownloads: false,
      whenQuotaRunsOut: ['pro', 'agency'],
    },
    pro: {
      id: 'pro',
      monthlyPrice: 14,
      fullCheckQuestions: 75,
      sites: 3,
      historyMonths: 3,
      weeklyTracking: false,
      reportDownloads: true,
      whenQuotaRunsOut: ['agency'],
    },
    agency: {
      id: 'agency',
      monthlyPrice: 29,
      fullCheckQuestions: 200,
      sites: 10,
      historyMonths: 12,
      weeklyTracking: true,
      reportDownloads: true,
      whenQuotaRunsOut: ['extra-pack'],
    },
  },
  trial: { days: 14, fullCheckQuestions: 1 },
  basicQuestionsPerDay: 50,
  cachedAnswersCount: false,
});

export class PricingError extends Error {
  override readonly name = 'PricingError';
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function count(value: unknown, where: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    throw new PricingError(`${where} must be a whole number, 0 or more.`);
  }
  return value;
}

function flag(value: unknown, where: string): boolean {
  if (typeof value !== 'boolean') throw new PricingError(`${where} must be true or false.`);
  return value;
}

function only(value: Record<string, unknown>, allowed: readonly string[], where: string): void {
  const unknown = Object.keys(value).filter((key) => !allowed.includes(key));
  if (unknown.length > 0)
    throw new PricingError(`${where} has unknown settings: ${unknown.join(', ')}.`);
}

function planWith(base: PlanTerms, changes: unknown, where: string): PlanTerms {
  if (changes === undefined) return base;
  if (!isObject(changes)) throw new PricingError(`${where} must be an object.`);
  only(
    changes,
    [
      'monthlyPrice',
      'fullCheckQuestions',
      'sites',
      'historyMonths',
      'weeklyTracking',
      'reportDownloads',
      'whenQuotaRunsOut',
    ],
    where,
  );
  const offers = changes['whenQuotaRunsOut'];
  if (
    offers !== undefined &&
    (!Array.isArray(offers) ||
      !offers.every(
        (offer) => offer === 'extra-pack' || (PLAN_IDS as readonly unknown[]).includes(offer),
      ))
  ) {
    throw new PricingError(`${where}.whenQuotaRunsOut must list plans or "extra-pack".`);
  }
  const price = changes['monthlyPrice'];
  if (price !== undefined && (typeof price !== 'number' || !Number.isFinite(price) || price < 0)) {
    throw new PricingError(`${where}.monthlyPrice must be a price, 0 or more.`);
  }
  const pick = <T>(key: string, read: (value: unknown, where: string) => T, fallback: T): T =>
    changes[key] === undefined ? fallback : read(changes[key], `${where}.${key}`);
  return {
    id: base.id,
    monthlyPrice: typeof price === 'number' ? price : base.monthlyPrice,
    fullCheckQuestions: pick('fullCheckQuestions', count, base.fullCheckQuestions),
    sites: pick('sites', count, base.sites),
    historyMonths: pick('historyMonths', count, base.historyMonths),
    weeklyTracking: pick('weeklyTracking', flag, base.weeklyTracking),
    reportDownloads: pick('reportDownloads', flag, base.reportDownloads),
    whenQuotaRunsOut: Array.isArray(offers) ? (offers as QuotaOffer[]) : base.whenQuotaRunsOut,
  };
}

/**
 * The pricing with a server's overrides applied, such as `{"trial": {"fullCheckQuestions": 2}}`.
 * Anything left out keeps its default. Throws `PricingError` naming the first wrong setting.
 */
export function resolvePricing(
  overrides: unknown = {},
  base: PricingTerms = DEFAULT_PRICING,
): PricingTerms {
  if (!isObject(overrides)) throw new PricingError('The pricing settings must be a JSON object.');
  only(
    overrides,
    ['currency', 'plans', 'trial', 'basicQuestionsPerDay', 'cachedAnswersCount'],
    'pricing',
  );
  const plans = overrides['plans'];
  if (plans !== undefined) {
    if (!isObject(plans)) throw new PricingError('pricing.plans must be an object.');
    only(plans, PLAN_IDS, 'pricing.plans');
  }
  const trial = overrides['trial'];
  if (trial !== undefined) {
    if (!isObject(trial)) throw new PricingError('pricing.trial must be an object.');
    only(trial, ['days', 'fullCheckQuestions'], 'pricing.trial');
  }
  const currency = overrides['currency'];
  if (currency !== undefined && (typeof currency !== 'string' || !/^[A-Z]{3}$/.test(currency))) {
    throw new PricingError('pricing.currency must be an ISO 4217 code, such as USD.');
  }
  const planChanges = (id: PlanId): unknown => (isObject(plans) ? plans[id] : undefined);
  const trialChange = (key: string): unknown => (isObject(trial) ? trial[key] : undefined);
  return freeze({
    currency: typeof currency === 'string' ? currency : base.currency,
    plans: {
      starter: planWith(base.plans.starter, planChanges('starter'), 'pricing.plans.starter'),
      pro: planWith(base.plans.pro, planChanges('pro'), 'pricing.plans.pro'),
      agency: planWith(base.plans.agency, planChanges('agency'), 'pricing.plans.agency'),
    },
    trial: {
      days:
        trialChange('days') === undefined
          ? base.trial.days
          : count(trialChange('days'), 'pricing.trial.days'),
      fullCheckQuestions:
        trialChange('fullCheckQuestions') === undefined
          ? base.trial.fullCheckQuestions
          : count(trialChange('fullCheckQuestions'), 'pricing.trial.fullCheckQuestions'),
    },
    basicQuestionsPerDay:
      overrides['basicQuestionsPerDay'] === undefined
        ? base.basicQuestionsPerDay
        : count(overrides['basicQuestionsPerDay'], 'pricing.basicQuestionsPerDay'),
    cachedAnswersCount:
      overrides['cachedAnswersCount'] === undefined
        ? base.cachedAnswersCount
        : flag(overrides['cachedAnswersCount'], 'pricing.cachedAnswersCount'),
  });
}

/**
 * The subscription period and the free trial's length, for the notices about paying a provider
 * from one's own balance or account.
 */
export const PRICING = Object.freeze({
  period: 'month',
  freeTrialDays: DEFAULT_PRICING.trial.days,
});

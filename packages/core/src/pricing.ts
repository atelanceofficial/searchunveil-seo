/**
 * How SearchUnveil is sold: four monthly plans and a free trial. Every price, quota and limit
 * is defined here, in one place, and a server can override any of them from its settings, so a
 * change of price or quota needs no change of code.
 *
 * The AI visibility check runs on SearchUnveil's own server, with its own keys for the AI
 * services: people never need a key, and pay no fee per question. A plan's quota counts
 * questions: one question asked once of every AI the check chooses, each AI with one model. Each
 * repeat is another question. Full checks (with web search) and basic checks (without) use the
 * same questions.
 *
 * Every plan also has a fair-use limit of questions a day. It keeps a leaked license key or a
 * runaway script from using up a month's questions at once, and it is what bounds Unlimited,
 * which has no monthly limit.
 *
 * Prices are set for the worst case, not the usual one: every question of the plan used, and
 * each AI answering with the most expensive model the server offers and the longest answer it
 * allows, every search billed. Even then a plan leaves a profit after the payment provider's
 * fees. So the server offers only models whose cost has a known ceiling, and a model is added
 * only after the prices are checked against it.
 *
 * The free trial is per person: 14 days from its own start, with one question asked of every AI
 * with its standard model. Basic checks and the choice of models come with the plans.
 */

export const PLAN_IDS = ['starter', 'pro', 'agency', 'unlimited'] as const;
export type PlanId = (typeof PLAN_IDS)[number];

/** What a plan offers when its quota runs out: a bigger plan, or a pack of extra questions. */
export type QuotaOffer = PlanId | 'extra-pack';

export interface PlanTerms {
  readonly id: PlanId;
  /** The price of a month, in the pricing's currency. */
  readonly monthlyPrice: number;
  /**
   * Questions a month, for full and basic checks alike, or `null` for no monthly limit. Quotas
   * renew at the start of each calendar month (UTC).
   */
  readonly monthlyQuestions: number | null;
  /**
   * Questions a subscriber may ask in a UTC day, never more than the month's. A day holds one
   * typical check of the plan, so the month lasts at least a few days: a leaked license key or a
   * runaway script can't use it up at once. It also bounds a plan with no monthly limit.
   */
  readonly dailyQuestions: number;
  /** How many sites a subscriber can follow, or `null` for no limit. */
  readonly sites: number | null;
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
  /** Questions for the whole trial, given once per person and payment method. */
  readonly questions: number;
  /** Whether the trial includes basic checks. By default they come with the plans. */
  readonly basicChecks: boolean;
  /**
   * Whether models can be chosen on the trial. By default they can't: each AI answers with its
   * standard model, the first and least costly the server offers. Every plan can choose.
   */
  readonly modelChoice: boolean;
}

export interface PricingTerms {
  /** The ISO 4217 currency of every price. */
  readonly currency: string;
  readonly plans: Readonly<Record<PlanId, PlanTerms>>;
  readonly trial: TrialTerms;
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

/**
 * The plans. A day holds one typical check: 10 questions on Starter, the usual size of a check;
 * 25 on Pro, the most one check can hold when it asks all four AIs (100 calls); 100 on Agency
 * and Unlimited. So Starter's and Pro's months last at least three days, and Agency's two.
 */
export const DEFAULT_PRICING: PricingTerms = freeze({
  currency: 'USD',
  plans: {
    starter: {
      id: 'starter',
      monthlyPrice: 10,
      monthlyQuestions: 25,
      dailyQuestions: 10,
      sites: 1,
      historyMonths: 1,
      weeklyTracking: false,
      reportDownloads: false,
      whenQuotaRunsOut: ['pro', 'agency'],
    },
    pro: {
      id: 'pro',
      monthlyPrice: 29,
      monthlyQuestions: 75,
      dailyQuestions: 25,
      sites: 3,
      historyMonths: 3,
      weeklyTracking: false,
      reportDownloads: true,
      whenQuotaRunsOut: ['agency', 'unlimited'],
    },
    agency: {
      id: 'agency',
      monthlyPrice: 75,
      monthlyQuestions: 200,
      dailyQuestions: 100,
      sites: 10,
      historyMonths: 12,
      weeklyTracking: true,
      reportDownloads: true,
      whenQuotaRunsOut: ['unlimited', 'extra-pack'],
    },
    unlimited: {
      id: 'unlimited',
      monthlyPrice: 1149,
      monthlyQuestions: null,
      dailyQuestions: 100,
      sites: null,
      historyMonths: 24,
      weeklyTracking: true,
      reportDownloads: true,
      whenQuotaRunsOut: [],
    },
  },
  trial: { days: 14, questions: 1, basicChecks: false, modelChoice: false },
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

/** A count, or `null` for no limit. */
function limitOrNone(value: unknown, where: string): number | null {
  if (value === null) return null;
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    throw new PricingError(`${where} must be a whole number, 0 or more, or null for no limit.`);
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
      'monthlyQuestions',
      'dailyQuestions',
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
  const monthlyQuestions = pick('monthlyQuestions', limitOrNone, base.monthlyQuestions);
  const dailyQuestions = pick('dailyQuestions', count, base.dailyQuestions);
  return {
    id: base.id,
    monthlyPrice: typeof price === 'number' ? price : base.monthlyPrice,
    monthlyQuestions,
    // A day never holds more than the month: the smaller of the two is the day's limit.
    dailyQuestions:
      monthlyQuestions === null ? dailyQuestions : Math.min(dailyQuestions, monthlyQuestions),
    sites: pick('sites', limitOrNone, base.sites),
    historyMonths: pick('historyMonths', count, base.historyMonths),
    weeklyTracking: pick('weeklyTracking', flag, base.weeklyTracking),
    reportDownloads: pick('reportDownloads', flag, base.reportDownloads),
    whenQuotaRunsOut: Array.isArray(offers) ? (offers as QuotaOffer[]) : base.whenQuotaRunsOut,
  };
}

/**
 * The pricing with a server's overrides applied, such as `{"trial": {"questions": 2}}`.
 * Anything left out keeps its default. Throws `PricingError` naming the first wrong setting.
 */
export function resolvePricing(
  overrides: unknown = {},
  base: PricingTerms = DEFAULT_PRICING,
): PricingTerms {
  if (!isObject(overrides)) throw new PricingError('The pricing settings must be a JSON object.');
  only(overrides, ['currency', 'plans', 'trial', 'cachedAnswersCount'], 'pricing');
  const plans = overrides['plans'];
  if (plans !== undefined) {
    if (!isObject(plans)) throw new PricingError('pricing.plans must be an object.');
    only(plans, PLAN_IDS, 'pricing.plans');
  }
  const trial = overrides['trial'];
  if (trial !== undefined) {
    if (!isObject(trial)) throw new PricingError('pricing.trial must be an object.');
    only(trial, ['days', 'questions', 'basicChecks', 'modelChoice'], 'pricing.trial');
  }
  const currency = overrides['currency'];
  if (currency !== undefined && (typeof currency !== 'string' || !/^[A-Z]{3}$/.test(currency))) {
    throw new PricingError('pricing.currency must be an ISO 4217 code, such as USD.');
  }
  const planChanges = (id: PlanId): unknown => (isObject(plans) ? plans[id] : undefined);
  const trialSetting = <T>(
    key: string,
    read: (value: unknown, where: string) => T,
    fallback: T,
  ) => {
    const value = isObject(trial) ? trial[key] : undefined;
    return value === undefined ? fallback : read(value, `pricing.trial.${key}`);
  };
  return freeze({
    currency: typeof currency === 'string' ? currency : base.currency,
    plans: {
      starter: planWith(base.plans.starter, planChanges('starter'), 'pricing.plans.starter'),
      pro: planWith(base.plans.pro, planChanges('pro'), 'pricing.plans.pro'),
      agency: planWith(base.plans.agency, planChanges('agency'), 'pricing.plans.agency'),
      unlimited: planWith(
        base.plans.unlimited,
        planChanges('unlimited'),
        'pricing.plans.unlimited',
      ),
    },
    trial: {
      days: trialSetting('days', count, base.trial.days),
      questions: trialSetting('questions', count, base.trial.questions),
      basicChecks: trialSetting('basicChecks', flag, base.trial.basicChecks),
      modelChoice: trialSetting('modelChoice', flag, base.trial.modelChoice),
    },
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

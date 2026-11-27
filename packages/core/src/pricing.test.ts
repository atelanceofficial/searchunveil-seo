import { describe, expect, it } from 'vitest';
import { DEFAULT_PRICING, PLAN_IDS, PricingError, resolvePricing } from './pricing.ts';

describe('the plans', () => {
  it('match the decided table', () => {
    expect(PLAN_IDS.map((id) => DEFAULT_PRICING.plans[id])).toEqual([
      {
        id: 'starter',
        monthlyPrice: 5,
        fullCheckQuestions: 25,
        sites: 1,
        historyMonths: 1,
        weeklyTracking: false,
        reportDownloads: false,
        whenQuotaRunsOut: ['pro', 'agency'],
      },
      {
        id: 'pro',
        monthlyPrice: 14,
        fullCheckQuestions: 75,
        sites: 3,
        historyMonths: 3,
        weeklyTracking: false,
        reportDownloads: true,
        whenQuotaRunsOut: ['agency'],
      },
      {
        id: 'agency',
        monthlyPrice: 29,
        fullCheckQuestions: 200,
        sites: 10,
        historyMonths: 12,
        weeklyTracking: true,
        reportDownloads: true,
        whenQuotaRunsOut: ['extra-pack'],
      },
    ]);
    expect(DEFAULT_PRICING.trial).toEqual({ days: 14, fullCheckQuestions: 1 });
    expect(DEFAULT_PRICING.basicQuestionsPerDay).toBe(50);
    expect(DEFAULT_PRICING.cachedAnswersCount).toBe(false);
    expect(Object.isFrozen(DEFAULT_PRICING.plans.pro)).toBe(true);
  });
});

describe('resolvePricing', () => {
  it('keeps the defaults for anything left out', () => {
    expect(resolvePricing()).toEqual(DEFAULT_PRICING);
    expect(resolvePricing({})).toEqual(DEFAULT_PRICING);
  });

  it('changes prices and quotas without a change of code', () => {
    const pricing = resolvePricing({
      trial: { fullCheckQuestions: 2 },
      plans: {
        pro: { fullCheckQuestions: 100, monthlyPrice: 15.5 },
        agency: { whenQuotaRunsOut: ['extra-pack'] },
      },
      basicQuestionsPerDay: 20,
      cachedAnswersCount: true,
      currency: 'EUR',
    });
    expect(pricing.trial).toEqual({ days: 14, fullCheckQuestions: 2 });
    expect(pricing.plans.pro.fullCheckQuestions).toBe(100);
    expect(pricing.plans.pro.monthlyPrice).toBe(15.5);
    expect(pricing.plans.starter).toEqual(DEFAULT_PRICING.plans.starter);
    expect([pricing.basicQuestionsPerDay, pricing.cachedAnswersCount, pricing.currency]).toEqual([
      20,
      true,
      'EUR',
    ]);
    expect(Object.isFrozen(pricing.trial)).toBe(true);
  });

  it('names the first wrong setting', () => {
    const wrong = (overrides: unknown, text: string) => {
      expect(() => resolvePricing(overrides)).toThrow(PricingError);
      expect(() => resolvePricing(overrides)).toThrow(text);
    };
    wrong([], 'must be a JSON object');
    wrong({ price: 3 }, 'unknown settings: price');
    wrong({ plans: [] }, 'pricing.plans must be an object');
    wrong({ plans: { gold: {} } }, 'unknown settings: gold');
    wrong({ plans: { pro: 3 } }, 'pricing.plans.pro must be an object');
    wrong({ plans: { pro: { colour: 'red' } } }, 'unknown settings: colour');
    wrong(
      { plans: { pro: { fullCheckQuestions: -1 } } },
      'fullCheckQuestions must be a whole number',
    );
    wrong({ plans: { pro: { sites: 1.5 } } }, 'sites must be a whole number');
    wrong({ plans: { pro: { monthlyPrice: 'free' } } }, 'monthlyPrice must be a price');
    wrong({ plans: { pro: { weeklyTracking: 'yes' } } }, 'weeklyTracking must be true or false');
    wrong({ plans: { pro: { whenQuotaRunsOut: ['gold'] } } }, 'must list plans or "extra-pack"');
    wrong({ trial: 30 }, 'pricing.trial must be an object');
    wrong({ trial: { length: 30 } }, 'unknown settings: length');
    wrong({ trial: { days: '14' } }, 'pricing.trial.days must be a whole number');
    wrong({ basicQuestionsPerDay: null }, 'basicQuestionsPerDay must be a whole number');
    wrong({ cachedAnswersCount: 1 }, 'cachedAnswersCount must be true or false');
    wrong({ currency: 'usd' }, 'ISO 4217');
  });
});

import { describe, expect, it } from 'vitest';
import { DEFAULT_PRICING, PLAN_IDS, PricingError, resolvePricing } from './pricing.ts';

describe('the plans', () => {
  it('match the decided table', () => {
    expect(PLAN_IDS.map((id) => DEFAULT_PRICING.plans[id])).toEqual([
      {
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
      {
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
      {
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
      {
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
    ]);
    expect(DEFAULT_PRICING.trial).toEqual({
      days: 14,
      questions: 1,
      basicChecks: false,
      modelChoice: false,
    });
    expect(DEFAULT_PRICING.cachedAnswersCount).toBe(false);
    expect(Object.isFrozen(DEFAULT_PRICING.plans.pro)).toBe(true);
  });

  it('never let a day hold more questions than the month', () => {
    for (const id of PLAN_IDS) {
      const { monthlyQuestions, dailyQuestions } = DEFAULT_PRICING.plans[id];
      expect(dailyQuestions, id).toBeLessThanOrEqual(monthlyQuestions ?? Number.POSITIVE_INFINITY);
    }
  });
});

describe('resolvePricing', () => {
  it('keeps the defaults for anything left out', () => {
    expect(resolvePricing()).toEqual(DEFAULT_PRICING);
    expect(resolvePricing({})).toEqual(DEFAULT_PRICING);
  });

  it('changes prices and quotas without a change of code', () => {
    const pricing = resolvePricing({
      trial: { questions: 2 },
      plans: {
        pro: { monthlyQuestions: 100, monthlyPrice: 15.5 },
        agency: { whenQuotaRunsOut: ['extra-pack'] },
      },
      cachedAnswersCount: true,
      currency: 'EUR',
    });
    expect(pricing.trial).toEqual({
      days: 14,
      questions: 2,
      basicChecks: false,
      modelChoice: false,
    });
    expect(pricing.plans.pro.monthlyQuestions).toBe(100);
    expect(pricing.plans.pro.monthlyPrice).toBe(15.5);
    expect(pricing.plans.starter).toEqual(DEFAULT_PRICING.plans.starter);
    expect([pricing.cachedAnswersCount, pricing.currency]).toEqual([true, 'EUR']);
    expect(Object.isFrozen(pricing.trial)).toBe(true);
  });

  it('takes null for no limit, and a fair-use limit for each day', () => {
    const pricing = resolvePricing({
      plans: {
        agency: { monthlyQuestions: null, sites: null, dailyQuestions: 150 },
        unlimited: { monthlyPrice: 149, dailyQuestions: 80 },
      },
      trial: { basicChecks: true, modelChoice: true },
    });
    expect(pricing.plans.agency).toMatchObject({
      monthlyQuestions: null,
      sites: null,
      dailyQuestions: 150,
    });
    expect(pricing.plans.unlimited).toMatchObject({
      monthlyPrice: 149,
      monthlyQuestions: null,
      dailyQuestions: 80,
    });
    expect(pricing.trial).toMatchObject({ basicChecks: true, modelChoice: true });
  });

  it('keeps a day within the month, whichever of the two a server changes', () => {
    const pricing = resolvePricing({
      plans: {
        starter: { monthlyQuestions: 10 },
        pro: { dailyQuestions: 500 },
        agency: { monthlyQuestions: 400 },
      },
    });
    expect(pricing.plans.starter).toMatchObject({ monthlyQuestions: 10, dailyQuestions: 10 });
    // Pro's day is 25; asked for 500, it stops at the month's 75.
    expect(pricing.plans.pro).toMatchObject({ monthlyQuestions: 75, dailyQuestions: 75 });
    // A bigger month keeps the day's fair-use limit.
    expect(pricing.plans.agency).toMatchObject({ monthlyQuestions: 400, dailyQuestions: 100 });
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
    wrong({ plans: { pro: { monthlyQuestions: -1 } } }, 'monthlyQuestions must be a whole number');
    wrong({ plans: { pro: { sites: 1.5 } } }, 'sites must be a whole number');
    wrong({ plans: { pro: { dailyQuestions: null } } }, 'dailyQuestions must be a whole number');
    wrong({ plans: { pro: { monthlyPrice: 'free' } } }, 'monthlyPrice must be a price');
    wrong({ plans: { pro: { weeklyTracking: 'yes' } } }, 'weeklyTracking must be true or false');
    wrong({ plans: { pro: { whenQuotaRunsOut: ['gold'] } } }, 'must list plans or "extra-pack"');
    wrong({ trial: 30 }, 'pricing.trial must be an object');
    wrong({ trial: { length: 30 } }, 'unknown settings: length');
    wrong({ trial: { days: '14' } }, 'pricing.trial.days must be a whole number');
    wrong({ trial: { modelChoice: 'no' } }, 'pricing.trial.modelChoice must be true or false');
    // Basic checks use the plan's questions: they have no allowance of their own.
    wrong({ basicQuestionsPerDay: 50 }, 'unknown settings: basicQuestionsPerDay');
    wrong({ cachedAnswersCount: 1 }, 'cachedAnswersCount must be true or false');
    wrong({ currency: 'usd' }, 'ISO 4217');
  });
});

import { resolvePricing } from '@searchunveil/core';
import { describe, expect, it } from 'vitest';
import { matchPlan, type PlanUsage } from './plan-match.ts';

const sample: PlanUsage = { sites: 1, monthly: 25, peak: 10, reports: false, weekly: false };

describe('AI visibility plan finder', () => {
  it.each([
    [{}, 'starter'],
    [{ sites: 2 }, 'pro'],
    [{ monthly: 26 }, 'pro'],
    [{ peak: 11 }, 'pro'],
    [{ reports: true }, 'pro'],
    [{ sites: 3, monthly: 75, peak: 25, reports: true }, 'pro'],
    [{ weekly: true }, 'agency'],
    [{ sites: 10, monthly: 200, peak: 100 }, 'agency'],
    [{ sites: 11 }, 'unlimited'],
    [{ monthly: 201 }, 'unlimited'],
  ] as const)('matches %o to %s', (request, id) => {
    expect(matchPlan({ ...sample, ...request })).toMatchObject({ kind: 'match', plan: { id } });
  });

  it('rechecks prices and availability when terms change', () => {
    expect(
      matchPlan(sample, resolvePricing({ plans: { pro: { monthlyPrice: 5 } } })),
    ).toMatchObject({ kind: 'match', plan: { id: 'pro' } });
    expect(
      matchPlan(
        { ...sample, weekly: true },
        resolvePricing({
          plans: { agency: { weeklyTracking: false }, unlimited: { weeklyTracking: false } },
        }),
      ),
    ).toEqual({ kind: 'unavailable' });
  });
  it('checks calendar feasibility and the daily cap even without a monthly cap', () => {
    expect(matchPlan({ ...sample, monthly: 3100, peak: 100 })).toMatchObject({
      kind: 'match',
      days: 31,
      plan: { id: 'unlimited' },
    });
    expect(matchPlan({ ...sample, monthly: 3101, peak: 100 }).kind).toBe('inconsistent');
    expect(matchPlan({ ...sample, monthly: 300, peak: 101 })).toEqual({
      kind: 'daily',
      limit: 100,
    });
    expect(matchPlan({ ...sample, monthly: 5 }).kind).toBe('inconsistent');
  });
  it.each([NaN, 0, -1, 2.5, Infinity, Number.MAX_SAFE_INTEGER + 1])(
    'rejects invalid quantity %s',
    (n) => {
      for (const field of ['sites', 'monthly', 'peak'])
        expect(matchPlan({ ...sample, [field]: n }).kind).toBe('invalid');
    },
  );
});

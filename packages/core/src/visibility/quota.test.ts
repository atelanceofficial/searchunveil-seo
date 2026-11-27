import { describe, expect, it } from 'vitest';
import type { CoreMessage } from '../findings.ts';
import { CORE_CATALOGS } from '../i18n/catalogs/all.ts';
import { createTranslator } from '../i18n/format.ts';
import type { Locale } from '../i18n/locales.ts';
import { DEFAULT_PRICING, resolvePricing } from '../pricing.ts';
import { TEST_PLAN } from '../test-support/visibility-fixtures.ts';
import type { VisibilityPlan } from './plan.ts';
import {
  dayPeriod,
  estimateQueries,
  monthPeriod,
  quotaFor,
  quotaNotice,
  trialPeriod,
  type Subscription,
} from './quota.ts';

const NOW = new Date('2026-11-27T15:30:00Z');
const STARTER: Subscription = { kind: 'plan', plan: 'starter' };
const read = (locale: Locale, messages: readonly CoreMessage[]) => {
  const t = createTranslator(locale, CORE_CATALOGS[locale]);
  return messages.map((m) => t.message(m).replace(/[\u2068\u2069]/g, '')).join(' ');
};

/** 10 questions × 4 AIs × 1 repeat: 40 queries. */
const forty: VisibilityPlan = {
  ...TEST_PLAN,
  questions: Array.from({ length: 10 }, (_, i) => `question ${i}`),
  engines: ['a', 'b', 'c', 'd'],
  repeats: 1,
};

describe('quota periods', () => {
  it('count months and days in UTC, and the trial from its start', () => {
    expect(monthPeriod(NOW)).toEqual({
      id: '2026-11',
      start: '2026-11-01T00:00:00.000Z',
      end: '2026-12-01T00:00:00.000Z',
    });
    expect(monthPeriod(new Date('2026-12-31T23:59:59Z')).end).toBe('2027-01-01T00:00:00.000Z');
    expect(dayPeriod(NOW)).toEqual({
      id: '2026-11-27',
      start: '2026-11-27T00:00:00.000Z',
      end: '2026-11-28T00:00:00.000Z',
    });
    expect(trialPeriod('2026-11-20T10:00:00Z', 14)).toEqual({
      id: 'trial',
      start: '2026-11-20T10:00:00.000Z',
      end: '2026-12-04T10:00:00.000Z',
    });
    expect(() => trialPeriod('yesterday', 14)).toThrow(RangeError);
  });

  it('renew at the start of each month', () => {
    const november = quotaFor(STARTER, 'full', DEFAULT_PRICING, NOW);
    const december = quotaFor(STARTER, 'full', DEFAULT_PRICING, new Date('2026-12-01T00:00:00Z'));
    expect([november.period.id, december.period.id]).toEqual(['2026-11', '2026-12']);
    expect(november.limit).toBe(100);
  });

  it('give the trial its own quota until it ends', () => {
    const trial: Subscription = { kind: 'trial', startedAt: '2026-11-20T10:00:00Z' };
    const during = quotaFor(trial, 'full', DEFAULT_PRICING, NOW);
    expect([during.period.id, during.limit, during.open]).toEqual(['trial', 30, true]);
    expect(during.trialEnds).toBe('2026-12-04T10:00:00.000Z');
    const after = quotaFor(trial, 'full', DEFAULT_PRICING, new Date('2026-12-04T10:00:00Z'));
    expect(after.open).toBe(false);
  });

  it('count basic checks by day, against the fair-use limit', () => {
    const basic = quotaFor({ kind: 'plan', plan: 'pro' }, 'basic', DEFAULT_PRICING, NOW);
    expect([basic.period.id, basic.limit, basic.open]).toEqual(['2026-11-27', 200, true]);
  });
});

describe('estimateQueries', () => {
  const quota = quotaFor(STARTER, 'full', DEFAULT_PRICING, NOW);

  it('counts questions × AIs × repeats and asks before starting', () => {
    const estimate = estimateQueries(forty, quota, 40, DEFAULT_PRICING);
    expect(estimate).toMatchObject({
      queries: 40,
      counted: 40,
      remaining: 60,
      enough: true,
      options: [],
      renews: '2026-12-01T00:00:00.000Z',
    });
    expect(read('en', quotaNotice(estimate))).toBe(
      'This check will use 40 queries. You have 60 queries left this month. Do you want to continue?',
    );
    expect(read('tr', quotaNotice(estimate))).toBe(
      'Bu kontrol 40 sorgu kullanacak. Bu ay 60 sorgu hakkınız kaldı. Devam etmek istiyor musunuz?',
    );
  });

  it('does not start when the quota is not enough, and says what would fit', () => {
    const estimate = estimateQueries(forty, quota, 90, DEFAULT_PRICING);
    expect(estimate.enough).toBe(false);
    expect(estimate.options).toEqual([
      { kind: 'fewer-questions', questions: 2 },
      { kind: 'fewer-engines', engines: 1 },
      { kind: 'upgrade', plan: 'pro', queries: 300 },
      { kind: 'upgrade', plan: 'agency', queries: 800 },
      { kind: 'wait', until: '2026-12-01T00:00:00.000Z' },
    ]);
    expect(read('en', quotaNotice(estimate))).toBe(
      'This check will use 40 queries. You have 10 queries left this month. ' +
        'That’s more than you have left, so the check can’t start. You can: ' +
        'Ask 2 questions at most Choose 1 AI at most Move to Pro: 300 queries a month ' +
        'Move to Agency: 800 queries a month Wait until Dec 1, 2026, when your queries renew',
    );
    const repeats = estimateQueries(
      { ...forty, questions: ['one'], repeats: 5 },
      quota,
      96,
      DEFAULT_PRICING,
    );
    expect(repeats.options).toContainEqual({ kind: 'fewer-repeats', repeats: 1 });
  });

  it('offers the next plan, then extra packs', () => {
    const pro = quotaFor({ kind: 'plan', plan: 'pro' }, 'full', DEFAULT_PRICING, NOW);
    expect(estimateQueries(forty, pro, 300, DEFAULT_PRICING).options).toEqual([
      { kind: 'upgrade', plan: 'agency', queries: 800 },
      { kind: 'wait', until: '2026-12-01T00:00:00.000Z' },
    ]);
    const agency = quotaFor({ kind: 'plan', plan: 'agency' }, 'full', DEFAULT_PRICING, NOW);
    expect(estimateQueries(forty, agency, 800, DEFAULT_PRICING).options).toEqual([
      { kind: 'extra-pack' },
      { kind: 'wait', until: '2026-12-01T00:00:00.000Z' },
    ]);
  });

  it('does not count answers reused from the last 24 hours, unless told to', () => {
    const estimate = estimateQueries(forty, quota, 40, DEFAULT_PRICING, 15);
    expect([estimate.cached, estimate.counted]).toEqual([15, 25]);
    expect(read('en', quotaNotice(estimate))).toContain(
      'This check will use 25 queries. 15 more answers come from the last 24 hours and don’t count.',
    );
    const counting = resolvePricing({ cachedAnswersCount: true });
    expect(estimateQueries(forty, quota, 40, counting, 15).counted).toBe(40);
    expect(estimateQueries(forty, quota, 40, DEFAULT_PRICING, 99).cached).toBe(40);
  });

  it('speaks of the trial, and offers the plans when it ends', () => {
    const trial: Subscription = { kind: 'trial', startedAt: '2026-11-20T10:00:00Z' };
    const during = estimateQueries(
      forty,
      quotaFor(trial, 'full', DEFAULT_PRICING, NOW),
      0,
      DEFAULT_PRICING,
    );
    expect([during.enough, during.renews, during.trialEnds]).toEqual([
      false,
      null,
      '2026-12-04T10:00:00.000Z',
    ]);
    expect(read('en', quotaNotice(during))).toContain(
      'You have 30 queries left in your free trial.',
    );
    expect(during.options.some((option) => option.kind === 'wait')).toBe(false);
    const ended = quotaFor(trial, 'full', DEFAULT_PRICING, new Date('2027-01-01T00:00:00Z'));
    const estimate = estimateQueries({ ...forty, questions: ['one'] }, ended, 0, DEFAULT_PRICING);
    expect(estimate.enough).toBe(false);
    expect(read('tr', quotaNotice(estimate))).toBe(
      'Ücretsiz denemeniz sona erdi. Kontrole devam etmek için bir paket seçin: ' +
        'Başlangıç paketine geçin: ayda 100 sorgu Pro paketine geçin: ayda 300 sorgu ' +
        'Ajans paketine geçin: ayda 800 sorgu',
    );
  });

  it('says a basic check does not search the web, and waits a day when its limit is reached', () => {
    const basic = quotaFor(STARTER, 'basic', DEFAULT_PRICING, NOW);
    const estimate = estimateQueries(forty, basic, 190, DEFAULT_PRICING);
    expect(estimate.options).toEqual([
      { kind: 'fewer-questions', questions: 2 },
      { kind: 'fewer-engines', engines: 1 },
      { kind: 'wait', until: '2026-11-28T00:00:00.000Z' },
    ]);
    const text = read('en', quotaNotice(estimate));
    expect(text.startsWith('Basic check, without web search:')).toBe(true);
    expect(text).toContain('You have 10 basic queries left today.');
  });

  it('offers no smaller check when nothing is left', () => {
    const estimate = estimateQueries(forty, quota, 100, DEFAULT_PRICING);
    expect(estimate.options.map((option) => option.kind)).toEqual(['upgrade', 'upgrade', 'wait']);
  });
});

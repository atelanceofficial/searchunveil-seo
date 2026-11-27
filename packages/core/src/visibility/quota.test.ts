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
  estimateQuestions,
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

/** 10 questions asked of 4 AIs once: 10 questions, 40 calls. */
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
    expect(november.limit).toBe(25);
  });

  it('give the trial its own quota until it ends', () => {
    const trial: Subscription = { kind: 'trial', startedAt: '2026-11-20T10:00:00Z' };
    const during = quotaFor(trial, 'full', DEFAULT_PRICING, NOW);
    expect([during.period.id, during.limit, during.open]).toEqual(['trial', 1, true]);
    expect(during.trialEnds).toBe('2026-12-04T10:00:00.000Z');
    const after = quotaFor(trial, 'full', DEFAULT_PRICING, new Date('2026-12-04T10:00:00Z'));
    expect(after.open).toBe(false);
  });

  it('count basic checks by day, against the fair-use limit', () => {
    const basic = quotaFor({ kind: 'plan', plan: 'pro' }, 'basic', DEFAULT_PRICING, NOW);
    expect([basic.period.id, basic.limit, basic.open]).toEqual(['2026-11-27', 50, true]);
  });
});

describe('estimateQuestions', () => {
  const quota = quotaFor(STARTER, 'full', DEFAULT_PRICING, NOW);

  it('counts a question once, however many AIs it is asked of, and asks before starting', () => {
    const estimate = estimateQuestions(forty, quota, 10, DEFAULT_PRICING);
    expect(estimate).toMatchObject({
      questions: 10,
      calls: 40,
      counted: 10,
      remaining: 15,
      enough: true,
      options: [],
      renews: '2026-12-01T00:00:00.000Z',
    });
    expect(read('en', quotaNotice(estimate))).toBe(
      'This check will use 10 questions. You have 15 questions left this month. Do you want to continue?',
    );
    expect(read('tr', quotaNotice(estimate))).toBe(
      'Bu kontrol 10 soru kullanacak. Bu ay 15 soru hakkınız kaldı. Devam etmek istiyor musunuz?',
    );
  });

  it('counts each repeat as another question', () => {
    const twice = estimateQuestions({ ...forty, repeats: 2 }, quota, 0, DEFAULT_PRICING);
    expect([twice.questions, twice.calls, twice.counted]).toEqual([20, 80, 20]);
  });

  it('does not start when the quota is not enough, and says what would fit', () => {
    const estimate = estimateQuestions(forty, quota, 22, DEFAULT_PRICING);
    expect(estimate.enough).toBe(false);
    expect(estimate.options).toEqual([
      { kind: 'fewer-questions', questions: 3 },
      { kind: 'upgrade', plan: 'pro', questions: 75 },
      { kind: 'upgrade', plan: 'agency', questions: 200 },
      { kind: 'wait', until: '2026-12-01T00:00:00.000Z' },
    ]);
    expect(read('en', quotaNotice(estimate))).toBe(
      'This check will use 10 questions. You have 3 questions left this month. ' +
        'That’s more than you have left, so the check can’t start. You can: ' +
        'Ask 3 questions at most Move to Pro: 75 questions a month ' +
        'Move to Agency: 200 questions a month Wait until Dec 1, 2026, when your questions renew',
    );
    const repeats = estimateQuestions(
      { ...forty, questions: ['one'], repeats: 5 },
      quota,
      23,
      DEFAULT_PRICING,
    );
    expect(repeats.options).toContainEqual({ kind: 'fewer-repeats', repeats: 2 });
  });

  it('offers the next plan, then extra packs', () => {
    const pro = quotaFor({ kind: 'plan', plan: 'pro' }, 'full', DEFAULT_PRICING, NOW);
    expect(estimateQuestions(forty, pro, 75, DEFAULT_PRICING).options).toEqual([
      { kind: 'upgrade', plan: 'agency', questions: 200 },
      { kind: 'wait', until: '2026-12-01T00:00:00.000Z' },
    ]);
    const agency = quotaFor({ kind: 'plan', plan: 'agency' }, 'full', DEFAULT_PRICING, NOW);
    expect(estimateQuestions(forty, agency, 200, DEFAULT_PRICING).options).toEqual([
      { kind: 'extra-pack' },
      { kind: 'wait', until: '2026-12-01T00:00:00.000Z' },
    ]);
  });

  it('does not count questions every AI answered in the last 24 hours, unless told to', () => {
    const estimate = estimateQuestions(forty, quota, 10, DEFAULT_PRICING, 4);
    expect([estimate.cached, estimate.counted]).toEqual([4, 6]);
    expect(read('en', quotaNotice(estimate))).toContain(
      'This check will use 6 questions. 4 more questions were answered by every AI in the last 24 hours and don’t count.',
    );
    const counting = resolvePricing({ cachedAnswersCount: true });
    expect(estimateQuestions(forty, quota, 10, counting, 4).counted).toBe(10);
    expect(estimateQuestions(forty, quota, 10, DEFAULT_PRICING, 99).cached).toBe(10);
  });

  it('gives the trial one question, says it is given once, and offers the plans when it ends', () => {
    const trial: Subscription = { kind: 'trial', startedAt: '2026-11-20T10:00:00Z' };
    const during = quotaFor(trial, 'full', DEFAULT_PRICING, NOW);
    const one = estimateQuestions({ ...forty, questions: ['one'] }, during, 0, DEFAULT_PRICING);
    expect([one.enough, one.renews, one.trialEnds, one.calls]).toEqual([
      true,
      null,
      '2026-12-04T10:00:00.000Z',
      4,
    ]);
    const text = read('en', quotaNotice(one));
    expect(text).toContain('You have 1 question left in your free trial.');
    expect(text).toContain('It is given once per person and payment method');
    const tooMany = estimateQuestions(forty, during, 0, DEFAULT_PRICING);
    expect(tooMany.enough).toBe(false);
    expect(tooMany.options.some((option) => option.kind === 'wait')).toBe(false);
    const ended = quotaFor(trial, 'full', DEFAULT_PRICING, new Date('2027-01-01T00:00:00Z'));
    const estimate = estimateQuestions({ ...forty, questions: ['one'] }, ended, 0, DEFAULT_PRICING);
    expect(estimate.enough).toBe(false);
    expect(read('tr', quotaNotice(estimate))).toBe(
      'Ücretsiz denemeniz sona erdi. Kontrole devam etmek için bir paket seçin: ' +
        'Başlangıç paketine geçin: ayda 25 soru Pro paketine geçin: ayda 75 soru ' +
        'Ajans paketine geçin: ayda 200 soru',
    );
  });

  it('says a basic check does not search the web, and waits a day when its limit is reached', () => {
    const basic = quotaFor(STARTER, 'basic', DEFAULT_PRICING, NOW);
    const estimate = estimateQuestions(forty, basic, 45, DEFAULT_PRICING);
    expect(estimate.options).toEqual([
      { kind: 'fewer-questions', questions: 5 },
      { kind: 'wait', until: '2026-11-28T00:00:00.000Z' },
    ]);
    const text = read('en', quotaNotice(estimate));
    expect(text.startsWith('Basic check, without web search:')).toBe(true);
    expect(text).toContain('You have 5 basic questions left today.');
  });

  it('offers no smaller check when nothing is left', () => {
    const estimate = estimateQuestions(forty, quota, 25, DEFAULT_PRICING);
    expect(estimate.options.map((option) => option.kind)).toEqual(['upgrade', 'upgrade', 'wait']);
  });
});

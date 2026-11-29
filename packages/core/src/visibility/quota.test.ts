import { describe, expect, it } from 'vitest';
import type { CoreMessage } from '../findings.ts';
import { CORE_CATALOGS } from '../i18n/catalogs/all.ts';
import { createTranslator } from '../i18n/format.ts';
import type { Locale } from '../i18n/locales.ts';
import { DEFAULT_PRICING, resolvePricing } from '../pricing.ts';
import { TEST_PLAN } from '../test-support/visibility-fixtures.ts';
import type { VisibilityPlan } from './plan.ts';
import {
  dailyLimitNotice,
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

/** As read in Istanbul, where the UTC day starts at 03:00. */
const readIn = (locale: Locale, messages: readonly CoreMessage[]) => {
  const t = createTranslator(locale, CORE_CATALOGS[locale], { timeZone: 'Europe/Istanbul' });
  return messages
    .map((m) =>
      t
        .message(m)
        .replace(/[\u2068\u2069]/g, '')
        .replace(/[\u00A0\u202F]/g, ' '),
    )
    .join(' ');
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

  it('count basic checks against the same questions as full checks', () => {
    const basic = quotaFor({ kind: 'plan', plan: 'pro' }, 'basic', DEFAULT_PRICING, NOW);
    const full = quotaFor({ kind: 'plan', plan: 'pro' }, 'full', DEFAULT_PRICING, NOW);
    expect([basic.period.id, basic.limit, basic.daily?.limit]).toEqual(['2026-11', 75, 25]);
    expect({ ...basic, level: 'full' }).toEqual(full);
  });
});

describe('estimateQuestions', () => {
  const quota = quotaFor(STARTER, 'full', DEFAULT_PRICING, NOW);

  it('counts a question once, however many AIs it is asked of, and asks before starting', () => {
    const estimate = estimateQuestions(forty, quota, 10, DEFAULT_PRICING);
    // Starter's day holds one check of 10 questions: today's limit is what counts here.
    expect(estimate).toMatchObject({
      questions: 10,
      calls: 40,
      counted: 10,
      remaining: 10,
      binding: 'day',
      enough: true,
      options: [],
      renews: '2026-11-28T00:00:00.000Z',
    });
    expect(read('en', quotaNotice(estimate))).toBe(
      'This check will use 10 questions. You have 15 questions left this month. You can ask 10 more questions today, out of 10 questions a day. Do you want to continue?',
    );
    expect(read('tr', quotaNotice(estimate))).toBe(
      'Bu kontrol 10 soru kullanacak. Bu ay 15 soru hakkınız kaldı. Bugün 10 soru daha sorabilirsiniz; günde en fazla 10 soru sorulabilir. Devam etmek istiyor musunuz?',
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
      { kind: 'upgrade', plan: 'pro', questions: 75, perDay: 25 },
      { kind: 'upgrade', plan: 'agency', questions: 200, perDay: 100 },
      { kind: 'wait', until: '2026-12-01T00:00:00.000Z', daily: false },
    ]);
    expect(read('en', quotaNotice(estimate))).toBe(
      'This check will use 10 questions. You have 3 questions left this month. ' +
        'That’s more than you have left, so the check can’t start. You can: ' +
        'Ask 3 questions at most Move to Pro: 75 questions a month, up to 25 a day ' +
        'Move to Agency: 200 questions a month, up to 100 a day ' +
        'Wait until Dec 1, 2026, when your questions renew',
    );
    const repeats = estimateQuestions(
      { ...forty, questions: ['one'], repeats: 5 },
      quota,
      23,
      DEFAULT_PRICING,
    );
    expect(repeats.options).toContainEqual({ kind: 'fewer-repeats', repeats: 2 });
  });

  it('offers the next plans, Unlimited, then extra packs', () => {
    const pro = quotaFor({ kind: 'plan', plan: 'pro' }, 'full', DEFAULT_PRICING, NOW);
    expect(estimateQuestions(forty, pro, 75, DEFAULT_PRICING).options).toEqual([
      { kind: 'upgrade', plan: 'agency', questions: 200, perDay: 100 },
      { kind: 'upgrade', plan: 'unlimited', questions: null, perDay: 100 },
      { kind: 'wait', until: '2026-12-01T00:00:00.000Z', daily: false },
    ]);
    const agency = quotaFor({ kind: 'plan', plan: 'agency' }, 'full', DEFAULT_PRICING, NOW);
    const full = estimateQuestions(forty, agency, 200, DEFAULT_PRICING);
    expect(full.options).toEqual([
      { kind: 'upgrade', plan: 'unlimited', questions: null, perDay: 100 },
      { kind: 'extra-pack' },
      { kind: 'wait', until: '2026-12-01T00:00:00.000Z', daily: false },
    ]);
    expect(readIn('tr', quotaNotice(full))).toContain(
      'Sınırsız pakete geçin: aylık sınır yok, günde en fazla 100 soru',
    );
  });

  it('gives Unlimited no monthly limit, within the fair-use limit of each day', () => {
    const unlimited = quotaFor({ kind: 'plan', plan: 'unlimited' }, 'full', DEFAULT_PRICING, NOW);
    expect([unlimited.limit, unlimited.daily?.limit]).toEqual([null, 100]);
    const estimate = estimateQuestions(forty, unlimited, 2500, DEFAULT_PRICING, 0, 15);
    expect(estimate).toMatchObject({
      limit: null,
      remaining: 85,
      binding: 'day',
      enough: true,
      renews: '2026-11-28T00:00:00.000Z',
      today: { limit: 100, used: 15, remaining: 85 },
    });
    expect(readIn('en', quotaNotice(estimate))).toBe(
      'This check will use 10 questions. Your plan has no monthly limit. You can ask 85 more questions today, out of 100 questions a day. Do you want to continue?',
    );
    expect(readIn('tr', quotaNotice(estimate))).toBe(
      'Bu kontrol 10 soru kullanacak. Paketinizde aylık sınır yok. Bugün 85 soru daha sorabilirsiniz; günde en fazla 100 soru sorulabilir. Devam etmek istiyor musunuz?',
    );
    const late = estimateQuestions(forty, unlimited, 2500, DEFAULT_PRICING, 0, 95);
    expect(late.options).toEqual([
      { kind: 'fewer-questions', questions: 5 },
      { kind: 'wait', until: '2026-11-28T00:00:00.000Z', daily: true },
    ]);
    const none = estimateQuestions(forty, unlimited, 2500, DEFAULT_PRICING, 0, 100);
    expect(readIn('en', quotaNotice(none))).toContain(
      'You can’t ask any more questions today, out of 100 questions a day.',
    );
  });

  it('lets today’s fair-use limit count when it leaves fewer questions than the month', () => {
    const agency = quotaFor({ kind: 'plan', plan: 'agency' }, 'full', DEFAULT_PRICING, NOW);
    const estimate = estimateQuestions(forty, agency, 50, DEFAULT_PRICING, 0, 95);
    expect([estimate.remaining, estimate.binding, estimate.enough]).toEqual([5, 'day', false]);
    // The month still has 150: neither Unlimited nor a pack helps today.
    expect(estimate.options).toEqual([
      { kind: 'fewer-questions', questions: 5 },
      { kind: 'wait', until: '2026-11-28T00:00:00.000Z', daily: true },
    ]);
    expect(readIn('en', quotaNotice(estimate))).toBe(
      'This check will use 10 questions. You have 150 questions left this month. You can ask 5 more questions today, out of 100 questions a day. That’s more than you have left, so the check can’t start. You can: Ask 5 questions at most Wait until Nov 28, 2026, 3:00 AM, when your daily limit renews',
    );
    // Early in the day, the month is what counts, and today's limit goes unsaid.
    const morning = estimateQuestions(forty, agency, 195, DEFAULT_PRICING, 0, 0);
    expect(morning.binding).toBe('period');
    expect(readIn('en', quotaNotice(morning))).not.toContain('today');
  });

  it('does not count questions every AI answered in the last 24 hours, unless told to', () => {
    const estimate = estimateQuestions(forty, quota, 10, DEFAULT_PRICING, 4);
    expect([estimate.cached, estimate.counted]).toEqual([4, 6]);
    expect(read('en', quotaNotice(estimate))).toContain(
      'This check will use 6 questions. 4 of its questions were answered by every AI in the last 24 hours, so they don’t count.',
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
    expect(text).toContain(
      'On the free trial, each AI answers with its standard model, and models can’t be chosen. When you buy a plan, you can choose the model for each AI.',
    );
    expect(read('tr', quotaNotice(one))).toContain(
      'Ücretsiz denemede her yapay zekâ kendi standart modeliyle cevap verir; model seçilemez. Bir paket satın aldığınızda her yapay zekâ için modeli kendiniz seçebilirsiniz.',
    );
    const tooMany = estimateQuestions(forty, during, 0, DEFAULT_PRICING);
    expect(tooMany.enough).toBe(false);
    expect(tooMany.options.some((option) => option.kind === 'wait')).toBe(false);
    const ended = quotaFor(trial, 'full', DEFAULT_PRICING, new Date('2027-01-01T00:00:00Z'));
    const estimate = estimateQuestions({ ...forty, questions: ['one'] }, ended, 0, DEFAULT_PRICING);
    expect(estimate.enough).toBe(false);
    expect(read('tr', quotaNotice(estimate))).toBe(
      'Ücretsiz denemeniz sona erdi. Kontrole devam etmek için bir paket seçin: ' +
        'Başlangıç paketine geçin: ayda 25 soru, günde en fazla 10 ' +
        'Pro paketine geçin: ayda 75 soru, günde en fazla 25 ' +
        'Ajans paketine geçin: ayda 200 soru, günde en fazla 100 ' +
        'Sınırsız pakete geçin: aylık sınır yok, günde en fazla 100 soru',
    );
  });

  it('keeps basic checks for the plans, and says so on the trial', () => {
    const trial: Subscription = { kind: 'trial', startedAt: '2026-11-20T10:00:00Z' };
    const basic = quotaFor(trial, 'basic', DEFAULT_PRICING, NOW);
    expect([basic.included, basic.limit]).toEqual([false, 0]);
    const estimate = estimateQuestions({ ...forty, questions: ['one'] }, basic, 0, DEFAULT_PRICING);
    expect([estimate.enough, estimate.included]).toEqual([false, false]);
    expect(
      estimate.options.map((option) => (option.kind === 'upgrade' ? option.plan : '')),
    ).toEqual(['starter', 'pro', 'agency', 'unlimited']);
    expect(read('tr', quotaNotice(estimate))).toBe(
      'Temel kontroller ücretsiz denemeye dahil değildir. Tüm paketlerde vardır: ' +
        'Başlangıç paketine geçin: ayda 25 soru, günde en fazla 10 ' +
        'Pro paketine geçin: ayda 75 soru, günde en fazla 25 ' +
        'Ajans paketine geçin: ayda 200 soru, günde en fazla 100 ' +
        'Sınırsız pakete geçin: aylık sınır yok, günde en fazla 100 soru',
    );
    const allowed = resolvePricing({ trial: { basicChecks: true } });
    // When the pricing lets the trial ask basic checks, they share its one question.
    expect(quotaFor(trial, 'basic', allowed, NOW)).toMatchObject({ included: true, limit: 1 });
  });

  it('says a basic check does not search the web, and counts it like any other question', () => {
    const basic = quotaFor(STARTER, 'basic', DEFAULT_PRICING, NOW);
    const estimate = estimateQuestions(forty, basic, 22, DEFAULT_PRICING);
    expect(estimate.options).toEqual([
      { kind: 'fewer-questions', questions: 3 },
      { kind: 'upgrade', plan: 'pro', questions: 75, perDay: 25 },
      { kind: 'upgrade', plan: 'agency', questions: 200, perDay: 100 },
      { kind: 'wait', until: '2026-12-01T00:00:00.000Z', daily: false },
    ]);
    const text = read('en', quotaNotice(estimate));
    expect(text.startsWith('Basic check, without web search:')).toBe(true);
    expect(text).toContain('You have 3 questions left this month.');
  });

  it('offers no smaller check when nothing is left', () => {
    const estimate = estimateQuestions(forty, quota, 25, DEFAULT_PRICING);
    expect(estimate.options.map((option) => option.kind)).toEqual(['upgrade', 'upgrade', 'wait']);
  });
});

describe('daily limits', () => {
  const renews = '2026-11-28T00:00:00.000Z';

  it('tell someone on the trial why they can’t ask, that their question is kept, and when they can', () => {
    const notice = dailyLimitNotice('trial', renews, '2026-12-11T09:00:00.000Z');
    expect(notice.map((m) => m.key)).toEqual([
      'visibility.trial.daily-limit',
      'visibility.trial.daily-limit.kept',
      'visibility.trial.daily-limit.meanwhile',
    ]);
    expect(readIn('en', notice)).toBe(
      'You can’t ask your free question right now, because today’s free trial questions are used up. To keep the free trial open to everyone, we set aside a limited number of questions each day, shared by all free trials. Nothing is wrong with your account. Your free question hasn’t been used, and it’s kept for you. You can ask it from Nov 28, 2026, 3:00 AM. You can keep using page review and Search Console analysis. Plans aren’t affected by this limit, so with a plan you can check right away.',
    );
    expect(readIn('tr', notice)).toBe(
      'Ücretsiz sorunuzu şu anda soramazsınız, çünkü ücretsiz denemelerin bugünkü kontenjanı doldu. Ücretsiz denemeyi herkese sunabilmek için her gün tüm denemelere ortak, sınırlı sayıda soru ayırıyoruz. Hesabınızda bir sorun yok. Ücretsiz sorunuz kullanılmadı, sizin için saklanıyor. 28 Kas 2026 03:00 itibarıyla sorabilirsiniz. Sayfa incelemesini ve Search Console analizini kullanmaya devam edebilirsiniz. Paketler bu sınırdan etkilenmez; bir paketle hemen kontrol yapabilirsiniz.',
    );
  });

  it('say plainly when the trial ends before the shared budget renews', () => {
    const notice = dailyLimitNotice('trial', renews, '2026-11-27T21:00:00.000Z');
    expect(notice.map((m) => m.key)).toEqual([
      'visibility.trial.daily-limit',
      'visibility.trial.daily-limit.ends',
      'visibility.trial.daily-limit.meanwhile',
    ]);
    expect(readIn('tr', notice.slice(1, 2))).toBe(
      'Ücretsiz denemeniz 28 Kas 2026 00:00 itibarıyla, yani yeni deneme soruları eklenmeden önce sona eriyor. Bu yüzden ücretsiz sorunuzu deneme süresi içinde soramayacaksınız.',
    );
    // A trial that ends the moment the budget renews can no longer ask either.
    expect(dailyLimitNotice('trial', renews, renews)[1]?.key).toBe(
      'visibility.trial.daily-limit.ends',
    );
  });

  it('tell a subscriber which limit stopped the check, why it exists, and when they can check again', () => {
    expect(readIn('en', dailyLimitNotice('subscriber', renews))).toBe(
      'You can’t run this check right now, because your account has reached today’s limit on AI checks. Every account has a daily limit, so that a leaked license key or a runaway script can’t use up your questions in a single day. Nothing has been taken from your questions. You can check again from Nov 28, 2026, 3:00 AM.',
    );
    expect(readIn('tr', dailyLimitNotice('subscriber', renews))).toBe(
      'Bu kontrolü şu anda yapamazsınız, çünkü hesabınız bugünkü yapay zekâ kontrol sınırına ulaştı. Her hesabın günlük bir sınırı var; böylece lisans anahtarınız başkasının eline geçse ya da bir program kontrolden çıksa bile soru hakkınız tek günde tükenmez. Soru hakkınızdan hiçbir şey düşülmedi. 28 Kas 2026 03:00 itibarıyla yeniden kontrol yapabilirsiniz.',
    );
    expect(readIn('tr', dailyLimitNotice('server', renews))).toBe(
      'Bu kontrolü şu anda yapamazsınız, çünkü tüm SearchUnveil kullanıcıları için ayrılan bugünkü yapay zekâ kapasitesi doldu. Bu sınır, hizmetin maliyetini kontrol altında tutar. Hesabınızda bir sorun yok ve soru hakkınızdan hiçbir şey düşülmedi. 28 Kas 2026 03:00 itibarıyla yeniden kontrol yapabilirsiniz.',
    );
  });
});

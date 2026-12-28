import type http from 'node:http';
import type { AddressInfo } from 'node:net';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  DEFAULT_PRICING,
  resolvePricing,
  visibilityReport,
  type Answer,
  type AnswerEngine,
  type AnswerProvider,
  type AnswerRequest,
  type PricingTerms,
  type Subscription,
  type VisibilityRecord,
} from '@searchunveil/core';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp } from '../server.ts';
import { visibilityFromEnv } from './config.ts';
import { hashLicenseKey, newLicenseKey, newSubscriberId } from './keys.ts';
import { MemoryAnswerCache } from './memory-cache.ts';
import type { VisibilityRouteLimits } from './routes.ts';
import { combineProviders, VisibilityService, type VisibilityLimits } from './service.ts';
import { newStoreKey } from './store-cipher.ts';
import { MemoryStore } from './store.ts';

const ENGINES: AnswerEngine[] = [
  {
    id: 'perplexity-sonar',
    label: 'Perplexity',
    family: 'perplexity',
    model: 'sonar',
    pricePerCall: null,
  },
  {
    id: 'perplexity-sonar-pro',
    label: 'Perplexity',
    family: 'perplexity',
    model: 'sonar-pro',
    pricePerCall: null,
  },
  { id: 'gemini-flash', label: 'Gemini', family: 'gemini', model: 'flash', pricePerCall: null },
];

const PLAN = {
  brand: { site: 'ornekspor.com', name: 'Örnek Spor' },
  competitors: [{ site: 'rakip.com.tr', name: 'Rakip' }],
  questions: ['en iyi koşu ayakkabısı', 'yeni başlayanlar için koşu ayakkabısı'],
  country: 'TR',
  language: 'tr',
};

const STARTER: Subscription = { kind: 'plan', plan: 'starter' };

interface Setup {
  readonly base: string;
  readonly requests: AnswerRequest[];
  readonly store: MemoryStore;
  readonly key: (subscription?: Subscription, active?: boolean) => Promise<string>;
  readonly at: (time: string) => void;
  readonly pause: (on: boolean) => void;
}

const servers: http.Server[] = [];

afterEach(async () => {
  await Promise.all(
    servers.splice(0).map(
      (server) =>
        new Promise((resolve) => {
          server.close(resolve);
        }),
    ),
  );
});

async function setup(
  options: {
    readonly answer?: (
      request: AnswerRequest,
      pause: (on: boolean) => void,
    ) => Answer | Promise<Answer>;
    readonly pricing?: PricingTerms;
    readonly limits?: Partial<VisibilityLimits>;
    readonly routes?: Partial<VisibilityRouteLimits>;
    readonly service?: false;
  } = {},
): Promise<Setup> {
  let time = Date.parse('2026-11-27T10:00:00Z');
  const now = () => new Date(time);
  let paused = false;
  const pause = (on: boolean) => {
    paused = on;
  };
  const requests: AnswerRequest[] = [];
  const answer =
    options.answer ??
    ((request: AnswerRequest): Answer => ({
      ok: true,
      text: `Örnek Spor ve diğerleri: ${request.question}`,
      sources: ['https://www.ornekspor.com/kosu', 'https://tr.wikipedia.org/'],
      cost: 0.006,
    }));
  const provider: AnswerProvider = {
    id: 'fake',
    label: 'Fake',
    currency: 'USD',
    chargesFailedCalls: false,
    engines: ENGINES,
    ask(request) {
      requests.push(request);
      return Promise.resolve(answer(request, pause));
    },
  };
  const store = new MemoryStore(now);
  const service = new VisibilityService({
    provider: combineProviders([provider]),
    levels: { 'gemini-flash': ['full', 'basic'] },
    store,
    cache: new MemoryAnswerCache(),
    pricing: options.pricing ?? DEFAULT_PRICING,
    ...(options.limits === undefined ? {} : { limits: options.limits }),
    paused: () => paused,
    now,
  });
  const server = createApp({
    staticDir: null,
    fetchPage: () => Promise.reject(new Error('not used')),
    visibility: options.service === false ? null : service,
    limits: { visibility: options.routes ?? {} },
  });
  servers.push(server);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  return {
    base: `http://127.0.0.1:${String((server.address() as AddressInfo).port)}`,
    requests,
    store,
    async key(subscription = STARTER, active = true) {
      const key = newLicenseKey();
      await store.saveSubscriber({
        id: newSubscriberId(),
        keyHash: hashLicenseKey(key),
        subscription,
        active,
        createdAt: now().toISOString(),
      });
      return key;
    },
    at(when) {
      time = Date.parse(when);
    },
    pause,
  };
}

interface Reply {
  readonly status: number;
  readonly headers: Headers;
  readonly body: Record<string, unknown>;
}

async function call(
  base: string,
  path: string,
  options: { key?: string; body?: unknown; method?: string; headers?: Record<string, string> } = {},
): Promise<Reply> {
  const response = await fetch(`${base}/api/visibility/${path}`, {
    method: options.method ?? (options.body === undefined ? 'GET' : 'POST'),
    headers: {
      ...(options.key === undefined ? {} : { authorization: `Bearer ${options.key}` }),
      ...(options.body === undefined ? {} : { 'content-type': 'application/json' }),
      ...options.headers,
    },
    ...(options.body === undefined
      ? {}
      : { body: typeof options.body === 'string' ? options.body : JSON.stringify(options.body) }),
  });
  return {
    status: response.status,
    headers: response.headers,
    body: (await response.json()) as Record<string, unknown>,
  };
}

/** Waits, a few milliseconds at a time, until `condition` holds. */
async function until(condition: () => boolean): Promise<void> {
  while (!condition()) {
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
}

const estimateOf = (reply: Reply) => reply.body['estimate'] as Record<string, unknown>;
const keysOf = (reply: Reply) => (reply.body['notice'] as { key: string }[]).map((m) => m.key);
const recordOf = (reply: Reply) => reply.body['record'] as VisibilityRecord;

describe('license keys', () => {
  it('are needed for every request, and nothing reaches an AI service without one', async () => {
    const app = await setup();
    const revoked = await app.key(STARTER, false);
    for (const key of [undefined, newLicenseKey(), revoked, 'not-a-key']) {
      for (const [path, body] of [
        ['engines', undefined],
        ['quota', undefined],
        ['estimate', { plan: PLAN }],
        ['check', { plan: PLAN, agreedQuestions: 99 }],
      ] as const) {
        const reply = await call(app.base, path, { ...(key === undefined ? {} : { key }), body });
        expect(reply.status, `${path} ${String(key)}`).toBe(401);
        expect(reply.body).toEqual({ error: 'unauthorized' });
        expect(reply.headers.get('www-authenticate')).toBe('Bearer');
      }
    }
    expect(app.requests).toHaveLength(0);
  });
});

describe('the AI visibility endpoints', () => {
  it('list the engines, the defaults and the levels they answer at', async () => {
    const app = await setup();
    const reply = await call(app.base, 'engines', { key: await app.key() });
    expect(reply.status).toBe(200);
    expect(
      (reply.body['engines'] as { id: string; default: boolean; levels: string[] }[]).map((e) => [
        e.id,
        e.default,
        e.levels,
      ]),
    ).toEqual([
      ['perplexity-sonar', true, ['full']],
      ['perplexity-sonar-pro', false, ['full']],
      ['gemini-flash', true, ['full', 'basic']],
    ]);
  });

  it('report the plan and what is left', async () => {
    const app = await setup();
    const reply = await call(app.base, 'quota', { key: await app.key() });
    expect(reply.body).toMatchObject({
      subscription: STARTER,
      paused: false,
      full: {
        limit: 25,
        used: 0,
        remaining: 25,
        open: true,
        period: { id: '2026-11' },
        // Starter's day holds one check of 10 questions.
        today: { limit: 10, used: 0, remaining: 10 },
      },
      basic: { limit: 25, used: 0, remaining: 25, period: { id: '2026-11' } },
    });
  });

  it('estimate the questions a check uses, each once however many AIs answer it', async () => {
    const app = await setup();
    const reply = await call(app.base, 'estimate', { key: await app.key(), body: { plan: PLAN } });
    expect(reply.status).toBe(200);
    // Today's 10 are what counts now, and the notice says both the month and today.
    expect(estimateOf(reply)).toMatchObject({
      questions: 2,
      calls: 4,
      counted: 2,
      remaining: 10,
      binding: 'day',
      enough: true,
    });
    expect((reply.body['plan'] as { engines: string[] }).engines).toEqual([
      'perplexity-sonar',
      'gemini-flash',
    ]);
    expect((reply.body['notice'] as { key: string }[]).map((m) => m.key)).toEqual([
      'visibility.quota.uses',
      'visibility.quota.remaining',
      'visibility.quota.remaining.day',
      'visibility.cost.confirm',
    ]);
    expect(app.requests).toHaveLength(0);
  });

  it('run a check only after agreement, send only questions, and count the questions', async () => {
    const app = await setup();
    const key = await app.key();
    const unagreed = await call(app.base, 'check', { key, body: { plan: PLAN } });
    expect([unagreed.status, unagreed.body['error']]).toEqual([409, 'agreement-needed']);
    expect(app.requests).toHaveLength(0);

    const reply = await call(app.base, 'check', { key, body: { plan: PLAN, agreedQuestions: 2 } });
    expect(reply.status).toBe(200);
    // What is left is what can be asked now: 8 of today's 10 (the month has 23).
    expect([reply.body['counted'], reply.body['remaining']]).toEqual([2, 8]);
    expect(app.requests).toHaveLength(4);
    // Only the question goes out: never the site or the brand.
    expect(JSON.stringify(app.requests)).not.toMatch(/ornekspor|Örnek|rakip|Rakip/);
    const record = recordOf(reply);
    expect(record.level).toBe('full');
    expect(record.provider).toMatchObject({ id: 'searchunveil', label: 'SearchUnveil' });
    expect(record.answers.every(({ answer }) => answer.ok && !('cost' in answer))).toBe(true);
    const report = visibilityReport(record);
    expect(report.totals[0]).toMatchObject({ answers: 4, cited: 4 });
    expect(report.totals[1]).toMatchObject({ answers: 4, cited: 0, named: 0 });
    expect(await app.store.day('2026-11-27')).toEqual({
      calls: 4,
      spend: 0.024,
      trial: 0,
      subscriberQuestions: 0,
    });
  });

  it('make no call at all when the quota is not enough', async () => {
    const app = await setup();
    const key = await app.key();
    const id = (await app.store.subscribers())[0]?.id ?? '';
    await app.store.reserve({
      subscriberId: id,
      periodId: '2026-11',
      limit: 25,
      questions: 24,
      day: '2026-11-27',
      calls: 0,
      globalDailyCalls: 2000,
    });
    const reply = await call(app.base, 'check', { key, body: { plan: PLAN, agreedQuestions: 2 } });
    expect([reply.status, reply.body['error']]).toEqual([402, 'quota']);
    expect(estimateOf(reply)).toMatchObject({ counted: 2, remaining: 1, enough: false });
    expect(estimateOf(reply)['options']).toEqual([
      { kind: 'fewer-questions', questions: 1 },
      { kind: 'upgrade', plan: 'pro', questions: 75, perDay: 25 },
      { kind: 'upgrade', plan: 'agency', questions: 200, perDay: 100 },
      { kind: 'wait', until: '2026-12-01T00:00:00.000Z', daily: false },
    ]);
    expect(app.requests).toHaveLength(0);
  });

  it('renew the quota at the start of each month', async () => {
    const app = await setup({
      pricing: resolvePricing({ plans: { starter: { monthlyQuestions: 2 } } }),
    });
    const key = await app.key();
    expect(
      (await call(app.base, 'check', { key, body: { plan: PLAN, agreedQuestions: 2 } })).status,
    ).toBe(200);
    const more = { plan: { ...PLAN, questions: ['koşu bandı', 'koşu saati'] }, agreedQuestions: 2 };
    expect((await call(app.base, 'check', { key, body: more })).status).toBe(402);
    app.at('2026-12-01T00:00:00Z');
    const december = await call(app.base, 'check', { key, body: more });
    expect([december.status, december.body['remaining']]).toEqual([200, 0]);
  });

  it('give the trial one question, asked of every AI, then offer the plans', async () => {
    const app = await setup();
    const key = await app.key({ kind: 'trial', startedAt: '2026-11-27T09:00:00Z' });
    const estimate = await call(app.base, 'estimate', { key, body: { plan: PLAN } });
    expect(estimateOf(estimate)).toMatchObject({
      trial: true,
      remaining: 1,
      renews: null,
      enough: false,
    });
    expect((estimate.body['notice'] as { key: string }[]).map((m) => m.key)).toContain(
      'visibility.trial.once',
    );
    const one = { plan: { ...PLAN, questions: ['en iyi koşu ayakkabısı'] }, agreedQuestions: 1 };
    const reply = await call(app.base, 'check', { key, body: one });
    expect([reply.status, reply.body['counted'], reply.body['remaining']]).toEqual([200, 1, 0]);
    expect(app.requests.map((request) => request.engine)).toEqual([
      'perplexity-sonar',
      'gemini-flash',
    ]);
    const again = { ...one, plan: { ...one.plan, questions: ['koşu bandı'] } };
    expect((await call(app.base, 'check', { key, body: again })).status).toBe(402);
    app.at('2026-12-11T09:00:00Z');
    const ended = await call(app.base, 'check', { key, body: { plan: PLAN, agreedQuestions: 2 } });
    expect([ended.status, ended.body['error']]).toEqual([402, 'trial-ended']);
    expect(app.requests).toHaveLength(2);
  });

  it('keep all free trials together within a daily budget of questions', async () => {
    const app = await setup({ limits: { trialDailyQuestions: 1 } });
    const trial = () => app.key({ kind: 'trial', startedAt: '2026-11-27T09:00:00Z' });
    const one = { plan: { ...PLAN, questions: ['en iyi koşu ayakkabısı'] }, agreedQuestions: 1 };
    expect((await call(app.base, 'check', { key: await trial(), body: one })).status).toBe(200);

    // The next person on the trial is told why before agreeing to anything.
    const late = await trial();
    const theirs = { ...PLAN, questions: ['koşu saati'] };
    const estimate = await call(app.base, 'estimate', { key: late, body: { plan: theirs } });
    expect(estimate.body['dailyLimit']).toEqual({
      scope: 'trial',
      renews: '2026-11-28T00:00:00.000Z',
    });
    expect(keysOf(estimate)).toEqual([
      'visibility.trial.daily-limit',
      'visibility.trial.daily-limit.kept',
      'visibility.trial.daily-limit.meanwhile',
    ]);
    for (const body of [{ plan: theirs }, { plan: theirs, agreedQuestions: 1 }]) {
      const refused = await call(app.base, 'check', { key: late, body });
      expect([refused.status, refused.body['error'], refused.body['scope']]).toEqual([
        429,
        'daily-limit',
        'trial',
      ]);
      expect(refused.body['renews']).toBe('2026-11-28T00:00:00.000Z');
      expect(keysOf(refused)).toEqual(keysOf(estimate));
      // 14 hours, from 10:00 UTC to midnight.
      expect(refused.headers.get('retry-after')).toBe('50400');
    }
    // Their question is not spent.
    expect((await call(app.base, 'quota', { key: late })).body).toMatchObject({
      full: { used: 0, remaining: 1 },
    });

    // Subscribers on a plan are not held back by it.
    const subscriber = await app.key();
    const other = { plan: { ...PLAN, questions: ['koşu bandı'] }, agreedQuestions: 1 };
    const planned = await call(app.base, 'estimate', { key: subscriber, body: other });
    expect(planned.body['dailyLimit']).toBeNull();
    expect((await call(app.base, 'check', { key: subscriber, body: other })).status).toBe(200);

    app.at('2026-11-28T00:00:00Z');
    const tomorrow = await call(app.base, 'check', {
      key: late,
      body: { plan: theirs, agreedQuestions: 1 },
    });
    expect([tomorrow.status, tomorrow.body['counted']]).toEqual([200, 1]);
    expect(app.requests).toHaveLength(6);
  });

  it('tell a trial that ends before the budget renews that its question can’t be asked in time', async () => {
    const app = await setup({ limits: { trialDailyQuestions: 0 } });
    // Started 14 days ago at noon: it ends at noon today, before midnight.
    const key = await app.key({ kind: 'trial', startedAt: '2026-11-13T12:00:00Z' });
    const plan = { ...PLAN, questions: ['koşu bandı'] };
    const estimate = await call(app.base, 'estimate', { key, body: { plan } });
    expect(keysOf(estimate)).toEqual([
      'visibility.trial.daily-limit',
      'visibility.trial.daily-limit.ends',
      'visibility.trial.daily-limit.meanwhile',
    ]);
    expect((estimate.body['notice'] as { params?: unknown }[])[1]?.params).toEqual({
      time: { kind: 'dateTime', value: '2026-11-27T12:00:00.000Z' },
    });
    expect(app.requests).toHaveLength(0);
  });

  it('let only one of two trials through when they ask at once for the last question', async () => {
    const app = await setup({ limits: { trialDailyQuestions: 1 } });
    const ask = async (question: string) =>
      call(app.base, 'check', {
        key: await app.key({ kind: 'trial', startedAt: '2026-11-27T09:00:00Z' }),
        body: { plan: { ...PLAN, questions: [question] }, agreedQuestions: 1 },
      });
    const replies = await Promise.all([ask('koşu bandı'), ask('koşu saati')]);
    expect(replies.map((reply) => reply.status).sort()).toEqual([200, 429]);
    expect(replies.find((reply) => reply.status === 429)?.body['scope']).toBe('trial');
    expect(app.requests).toHaveLength(2);
  });

  it('isolates both estimates and answers by subscriber and reuses only their own results', async () => {
    const app = await setup();
    const first = await app.key();
    await call(app.base, 'check', { key: first, body: { plan: PLAN, agreedQuestions: 2 } });
    expect(app.requests).toHaveLength(4);

    const other = await app.key({ kind: 'plan', plan: 'pro' });
    const estimate = await call(app.base, 'estimate', { key: other, body: { plan: PLAN } });
    expect(estimateOf(estimate)).toMatchObject({ questions: 2, cached: 0, counted: 2 });
    const fresh = await call(app.base, 'check', {
      key: other,
      body: { plan: PLAN, agreedQuestions: 2 },
    });
    expect([fresh.status, fresh.body['counted'], fresh.body['remaining']]).toEqual([200, 2, 23]);
    expect(visibilityReport(recordOf(fresh)).calls.reused).toBe(0);
    expect(app.requests).toHaveLength(8);

    // A new brand and the same questions within the second account.
    const theirs = {
      ...PLAN,
      brand: { site: 'rakip.com.tr', name: 'Rakip' },
      competitors: [],
      questions: ['EN İYİ KOŞU AYAKKABISI?', 'yeni başlayanlar için koşu ayakkabısı'],
    };
    const repeat = await call(app.base, 'estimate', { key: other, body: { plan: theirs } });
    expect(estimateOf(repeat)).toMatchObject({ questions: 2, cached: 2, counted: 0 });
    const reply = await call(app.base, 'check', {
      key: other,
      body: { plan: theirs, agreedQuestions: 0 },
    });
    expect([reply.status, reply.body['counted'], reply.body['remaining']]).toEqual([200, 0, 23]);
    expect(app.requests).toHaveLength(8);
    const record = recordOf(reply);
    expect(record.answers.every(({ answer }) => answer.ok && answer.cachedAt !== undefined)).toBe(
      true,
    );
    expect(visibilityReport(record).totals[0]).toMatchObject({ answers: 4, cited: 0, named: 0 });
    expect(visibilityReport(record).calls.reused).toBe(4);

    app.at('2026-11-28T10:00:01Z');
    await call(app.base, 'check', { key: other, body: { plan: theirs, agreedQuestions: 2 } });
    expect(app.requests).toHaveLength(12);
  });

  it('count reused answers when the pricing says so', async () => {
    const app = await setup({ pricing: resolvePricing({ cachedAnswersCount: true }) });
    const key = await app.key();
    await call(app.base, 'check', { key, body: { plan: PLAN, agreedQuestions: 2 } });
    const reply = await call(app.base, 'check', { key, body: { plan: PLAN, agreedQuestions: 2 } });
    expect([reply.body['counted'], reply.body['remaining']]).toEqual([2, 6]);
    expect(visibilityReport(recordOf(reply)).calls.reused).toBe(4);
    expect(app.requests).toHaveLength(4);
  });

  it('count a question some AI answered, and not one that no AI answered', async () => {
    const app = await setup({
      answer: (request) =>
        request.engine === 'gemini-flash' || request.question.startsWith('yeni')
          ? { ok: false, failure: 'unavailable' }
          : { ok: true, text: 'Örnek Spor', sources: [] },
    });
    const reply = await call(app.base, 'check', {
      key: await app.key(),
      body: { plan: PLAN, agreedQuestions: 2 },
    });
    expect([reply.body['counted'], reply.body['remaining']]).toEqual([1, 9]);
    expect(app.requests).toHaveLength(4);
  });

  it('stop every AI call with the emergency switch, even during a check', async () => {
    const app = await setup({
      answer: (_request, pause) => {
        pause(true);
        return { ok: true, text: 'Örnek Spor', sources: [] };
      },
    });
    const key = await app.key();
    const reply = await call(app.base, 'check', {
      key,
      body: {
        plan: { ...PLAN, questions: ['one'], engines: ['perplexity-sonar'], repeats: 3 },
        agreedQuestions: 3,
      },
    });
    expect(reply.status).toBe(200);
    expect(app.requests).toHaveLength(1);
    expect(recordOf(reply).answers.map(({ answer }) => answer.ok)).toEqual([true, false, false]);
    expect(reply.body['counted']).toBe(1);

    const paused = await call(app.base, 'check', { key, body: { plan: PLAN, agreedQuestions: 2 } });
    expect([paused.status, paused.body['error']]).toEqual([503, 'paused']);
    const estimate = await call(app.base, 'estimate', { key, body: { plan: PLAN } });
    expect(estimate.body['paused']).toBe(true);
    const health = await fetch(`${app.base}/api/health`);
    expect(await health.json()).toEqual({ fetch: true, visibility: false });
    expect(app.requests).toHaveLength(1);
    app.pause(false);
    expect(await (await fetch(`${app.base}/api/health`)).json()).toEqual({
      fetch: true,
      visibility: true,
    });
  });

  it('stop a check when its subscriber asks, and keep the answers received until then', async () => {
    const gate: { open: () => void } = { open: () => undefined };
    const held = new Promise<void>((resolve) => {
      gate.open = resolve;
    });
    const app = await setup({
      answer: async (request) => {
        await held;
        return { ok: true, text: `Örnek Spor: ${request.question}`, sources: [] };
      },
      limits: { concurrency: 1 },
    });
    const key = await app.key();
    const other = await app.key();
    const check = call(app.base, 'check', {
      key,
      body: {
        plan: { ...PLAN, questions: ['one', 'two', 'three'], engines: ['perplexity-sonar'] },
        agreedQuestions: 3,
      },
    });
    await until(() => app.requests.length === 1);
    // Only the subscriber's own checks are theirs to stop.
    expect((await call(app.base, 'stop', { key: other, body: {} })).body).toEqual({ stopped: 0 });
    expect((await call(app.base, 'stop', { key, body: {} })).body).toEqual({ stopped: 1 });
    gate.open();

    const reply = await check;
    expect(reply.status).toBe(200);
    // The call already made finished; no other was made.
    expect(app.requests).toHaveLength(1);
    const record = recordOf(reply);
    expect(record.complete).toBe(false);
    expect(record.answers.map(({ answer }) => (answer.ok ? 'answered' : answer.failure))).toEqual([
      'answered',
      'stopped',
      'stopped',
    ]);
    expect([reply.body['counted'], reply.body['remaining']]).toEqual([1, 9]);
    expect((await call(app.base, 'stop', { key, body: {} })).body).toEqual({ stopped: 0 });
  });

  it('keep each account to its fair-use limit a day, and the server to its daily calls', async () => {
    const app = await setup({
      pricing: resolvePricing({ plans: { starter: { dailyQuestions: 3 } } }),
      limits: { globalDailyCalls: 6 },
    });
    const key = await app.key();
    const first = await call(app.base, 'check', { key, body: { plan: PLAN, agreedQuestions: 2 } });
    expect([first.status, first.body['remaining']]).toEqual([200, 1]);

    // 2 questions asked today, 1 left; the month still has 23. Told before agreeing.
    const two = {
      plan: { ...PLAN, questions: ['koşu bandı', 'koşu saati'], engines: ['perplexity-sonar'] },
      agreedQuestions: 2,
    };
    const before = await call(app.base, 'estimate', { key, body: { plan: two.plan } });
    expect(estimateOf(before)).toMatchObject({
      binding: 'day',
      remaining: 1,
      enough: false,
      today: { limit: 3, used: 2, remaining: 1 },
    });
    expect(keysOf(before)).toContain('visibility.quota.remaining.day');
    const mine = await call(app.base, 'check', { key, body: two });
    expect([mine.status, mine.body['error']]).toEqual([429, 'daily-quota']);
    expect(mine.headers.get('retry-after')).toBe('50400');
    // Pro's own fair-use limit is higher, so moving there helps today.
    expect(estimateOf(mine)['options']).toEqual([
      { kind: 'fewer-questions', questions: 1 },
      { kind: 'upgrade', plan: 'pro', questions: 75, perDay: 25 },
      { kind: 'upgrade', plan: 'agency', questions: 200, perDay: 100 },
      { kind: 'wait', until: '2026-11-28T00:00:00.000Z', daily: true },
    ]);

    // The server's calls, for everyone: 4 made, 2 left.
    const three = {
      plan: {
        ...PLAN,
        questions: ['koşu bandı', 'koşu saati', 'koşu çorabı'],
        engines: ['perplexity-sonar'],
      },
      agreedQuestions: 3,
    };
    const server = await call(app.base, 'check', { key: await app.key(), body: three });
    expect([server.status, server.body['scope']]).toEqual([429, 'server']);
    expect(keysOf(server)).toEqual([
      'visibility.daily-limit.server',
      'visibility.daily-limit.renews',
    ]);
    expect(app.requests).toHaveLength(4);
  });

  it('ask each AI with one model, so that a question counts once', async () => {
    const app = await setup();
    const key = await app.key();
    const both = { ...PLAN, engines: ['perplexity-sonar', 'perplexity-sonar-pro', 'gemini-flash'] };
    const reply = await call(app.base, 'estimate', { key, body: { plan: both } });
    expect([reply.status, reply.body['error'], reply.body['engines']]).toEqual([
      400,
      'one-model-per-ai',
      ['perplexity-sonar-pro'],
    ]);
    expect(keysOf(reply)).toEqual(['visibility.engines.one-per-ai']);
    // On a plan, any one model of each AI can be chosen.
    const chosen = { ...PLAN, engines: ['perplexity-sonar-pro', 'gemini-flash'] };
    expect((await call(app.base, 'estimate', { key, body: { plan: chosen } })).status).toBe(200);
    expect(app.requests).toHaveLength(0);
  });

  it('ask each AI with its standard model on the trial, and say that plans can choose', async () => {
    const app = await setup();
    const key = await app.key({ kind: 'trial', startedAt: '2026-11-27T09:00:00Z' });
    const one = { ...PLAN, questions: ['en iyi koşu ayakkabısı'] };
    const pro = { ...one, engines: ['perplexity-sonar-pro'] };
    const chosen = await call(app.base, 'estimate', { key, body: { plan: pro } });
    expect([chosen.status, chosen.body['error'], chosen.body['engines']]).toEqual([
      402,
      'model-choice-needs-plan',
      ['perplexity-sonar-pro'],
    ]);
    expect(keysOf(chosen)).toEqual(['visibility.trial.model-choice']);
    const check = await call(app.base, 'check', { key, body: { plan: pro, agreedQuestions: 1 } });
    expect([check.status, check.body['error']]).toEqual([402, 'model-choice-needs-plan']);
    // The standard models, or some of them, are fine, and the notice says why there is no choice.
    const standard = { ...one, engines: ['perplexity-sonar'] };
    const estimate = await call(app.base, 'estimate', { key, body: { plan: standard } });
    expect(estimate.status).toBe(200);
    expect(keysOf(estimate)).toContain('visibility.trial.models');
    expect(app.requests).toHaveLength(0);
  });

  it('keep basic checks for the plans', async () => {
    const app = await setup();
    const key = await app.key({ kind: 'trial', startedAt: '2026-11-27T09:00:00Z' });
    const body = {
      plan: { ...PLAN, questions: ['koşu bandı'] },
      level: 'basic',
      agreedQuestions: 1,
    };
    const reply = await call(app.base, 'check', { key, body });
    expect([reply.status, reply.body['error']]).toEqual([402, 'not-included']);
    expect(keysOf(reply)[0]).toBe('visibility.quota.basic-not-in-trial');
    expect((await call(app.base, 'quota', { key })).body).toMatchObject({
      basic: { included: false, limit: 0 },
    });
    expect(app.requests).toHaveLength(0);
  });

  it('give Unlimited no monthly limit, within the fair-use limit of each day', async () => {
    const app = await setup({
      pricing: resolvePricing({ plans: { unlimited: { dailyQuestions: 3 } } }),
    });
    const key = await app.key({ kind: 'plan', plan: 'unlimited' });
    expect((await call(app.base, 'quota', { key })).body).toMatchObject({
      full: { limit: null, remaining: null, today: { limit: 3, used: 0, remaining: 3 } },
    });
    const reply = await call(app.base, 'check', { key, body: { plan: PLAN, agreedQuestions: 2 } });
    expect([reply.status, reply.body['counted'], reply.body['remaining']]).toEqual([200, 2, 1]);
    const next = { ...PLAN, questions: ['koşu bandı'] };
    const estimate = await call(app.base, 'estimate', { key, body: { plan: next } });
    expect(keysOf(estimate)).toEqual([
      'visibility.quota.uses',
      'visibility.quota.unlimited',
      'visibility.quota.remaining.day',
      'visibility.cost.confirm',
    ]);
  });

  it('turn away floods, before and after the key', async () => {
    const app = await setup({ routes: { requestsPerMinute: 3, checksPerMinute: 1 } });
    const key = await app.key();
    expect((await call(app.base, 'quota', { key })).status).toBe(200);
    expect(
      (await call(app.base, 'check', { key, body: { plan: PLAN, agreedQuestions: 2 } })).status,
    ).toBe(200);
    const again = await call(app.base, 'check', { key, body: { plan: PLAN, agreedQuestions: 0 } });
    expect([again.status, again.body['error']]).toEqual([429, 'rate-limited']);
    const flood = await call(app.base, 'quota', { key: newLicenseKey() });
    expect(flood.status).toBe(429);
  });

  it('refuse plans, levels and checks they cannot run', async () => {
    const app = await setup({ limits: { maxCallsPerCheck: 3 } });
    const key = await app.key();
    const reasons = async (body: unknown) => {
      const reply = await call(app.base, 'estimate', { key, body });
      return [reply.status, reply.body['error']];
    };
    expect(await reasons({})).toEqual([400, 'invalid-plan']);
    expect(await reasons({ plan: { ...PLAN, questions: 'one' } })).toEqual([400, 'invalid-plan']);
    expect(await reasons({ plan: PLAN, level: 'deep' })).toEqual([400, 'invalid-level']);
    const invalid = await call(app.base, 'estimate', {
      key,
      body: { plan: { ...PLAN, engines: ['chatgpt'] } },
    });
    expect(invalid.body['errors']).toEqual([
      { field: 'engines', code: 'unknown-engine', index: 1 },
    ]);
    const level = await call(app.base, 'estimate', {
      key,
      body: { plan: { ...PLAN, engines: ['perplexity-sonar'] }, level: 'basic' },
    });
    expect([level.status, level.body['engines']]).toEqual([400, ['perplexity-sonar']]);
    const basic = await call(app.base, 'estimate', { key, body: { plan: PLAN, level: 'basic' } });
    expect(estimateOf(basic)).toMatchObject({ level: 'basic', questions: 2, calls: 2, limit: 25 });
    const big = await call(app.base, 'check', { key, body: { plan: PLAN, agreedQuestions: 2 } });
    expect([big.status, big.body['error'], big.body['max']]).toEqual([400, 'check-too-large', 3]);
    // The estimate says so too, before the person agrees to a check that could never start.
    const tooBig = await call(app.base, 'estimate', { key, body: { plan: PLAN } });
    expect([tooBig.status, tooBig.body['error'], tooBig.body['max']]).toEqual([
      400,
      'check-too-large',
      3,
    ]);
    expect(estimateOf(tooBig)).toMatchObject({ calls: 4 });
    // Naming no engines means the standard models; an empty list is a mistake, not that.
    const none = await call(app.base, 'estimate', {
      key,
      body: { plan: { ...PLAN, engines: [] } },
    });
    expect([none.status, none.body['error'], none.body['errors']]).toEqual([
      400,
      'invalid-plan',
      [{ field: 'engines', code: 'required' }],
    ]);
    expect(app.requests).toHaveLength(0);
  });

  it('keep the same protections as the rest of the server', async () => {
    const app = await setup();
    const key = await app.key();
    const foreign = await call(app.base, 'estimate', {
      key,
      body: { plan: PLAN },
      headers: { origin: 'https://elsewhere.example' },
    });
    expect(foreign.status).toBe(403);
    const text = await call(app.base, 'estimate', {
      key,
      body: 'plan',
      headers: { 'content-type': 'text/plain' },
    });
    expect(text.status).toBe(415);
    const huge = await call(app.base, 'estimate', {
      key,
      body: { plan: PLAN, padding: 'x'.repeat(70_000) },
    });
    expect(huge.status).toBe(413);
    expect((await call(app.base, 'nothing', { key })).status).toBe(404);
    const wrong = await call(app.base, 'check', { key, method: 'GET' });
    expect([wrong.status, wrong.headers.get('allow')]).toEqual([405, 'POST']);
    const off = await setup({ service: false });
    expect((await call(off.base, 'quota', { key })).body).toEqual({ error: 'not-configured' });
    expect(await (await fetch(`${off.base}/api/health`)).json()).toEqual({
      fetch: true,
      visibility: false,
    });
  });
});

describe('visibilityFromEnv', () => {
  const VISIBILITY_STORE_KEY = newStoreKey();

  it('turns on the four AIs with one OpenRouter key, and only the models priced for', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'searchunveil-env-'));
    const env = {
      OPENROUTER_API_KEY: 'sk-or-test',
      PERPLEXITY_API_KEY: 'pplx-test',
      VISIBILITY_STORE_KEY,
    };
    const { service, notes } = await visibilityFromEnv(env, { cwd: folder });
    const engines = service?.engines().engines ?? [];
    expect(new Set(engines.map((engine) => engine.family))).toEqual(
      new Set(['perplexity', 'openai', 'anthropic', 'google']),
    );
    expect(engines.filter((engine) => engine.default).map((engine) => engine.id)).toEqual([
      'perplexity-sonar',
      'openai-gpt-6-luna',
      'claude-haiku-5.5',
      'gemini-3.8-flash',
    ]);
    expect(engines.find((engine) => engine.id === 'perplexity-sonar')?.levels).toEqual(['full']);
    expect(notes.join(' ')).toContain('the direct key is used only without OPENROUTER_API_KEY');
    const some = await visibilityFromEnv(
      {
        OPENROUTER_API_KEY: 'k',
        OPENROUTER_MODELS: 'claude-haiku-5.5, gemini-3.8-flash',
        VISIBILITY_STORE_KEY,
      },
      { cwd: folder },
    );
    expect(some.service?.engines().engines.map((engine) => engine.id)).toEqual([
      'claude-haiku-5.5',
      'gemini-3.8-flash',
    ]);
    await expect(
      visibilityFromEnv(
        { OPENROUTER_API_KEY: 'k', OPENROUTER_MODELS: 'openai/gpt-6.2-astra-pro' },
        { cwd: folder },
      ),
    ).rejects.toThrow("OPENROUTER_MODELS: openai/gpt-6.2-astra-pro can't be offered");
    await expect(
      visibilityFromEnv(
        { OPENROUTER_API_KEY: 'k', OPENROUTER_MAX_COST_PER_CALL: 'lots' },
        { cwd: folder },
      ),
    ).rejects.toThrow('OPENROUTER_MAX_COST_PER_CALL must be an amount in dollars');
  });

  it('stays off without a provider key, and never needs one for page reviews', async () => {
    const setupOff = await visibilityFromEnv({ OPENAI_API_KEY: 'sk-test' });
    expect(setupOff.service).toBeNull();
    expect(setupOff.notes).toEqual([
      'OPENAI_API_KEY is set, but not used: this AI is asked through OpenRouter.',
      'AI visibility checks are off: no provider key is set.',
    ]);
  });

  it('stays off without a key for the store, so that no subscriber is ever kept readable', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'searchunveil-env-'));
    const off = await visibilityFromEnv({ OPENROUTER_API_KEY: 'k' }, { cwd: folder });
    expect(off.service).toBeNull();
    expect(off.notes.join(' ')).toContain('VISIBILITY_STORE_KEY is not set');
    const local = await visibilityFromEnv(
      { OPENROUTER_API_KEY: 'k', VISIBILITY_STORE_PLAIN: '1' },
      { cwd: folder },
    );
    expect(local.service).not.toBeNull();
    expect(local.notes.join(' ')).toContain('for development only');
    await expect(
      visibilityFromEnv({ OPENROUTER_API_KEY: 'k', VISIBILITY_STORE_KEY: 'short' }),
    ).rejects.toThrow('VISIBILITY_STORE_KEY must be 32 random bytes');
  });

  it('turns on Perplexity, with the store, pricing and limits from the environment', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'searchunveil-env-'));
    const pricingFile = join(folder, 'pricing.json');
    await writeFile(pricingFile, JSON.stringify({ trial: { questions: 2 } }));
    const env: Record<string, string> = {
      VISIBILITY_STORE_KEY,
      PERPLEXITY_API_KEY: 'pplx-test',
      PERPLEXITY_MODELS: 'sonar',
      PRICING_FILE: pricingFile,
      VISIBILITY_STORE_FILE: 'store.json',
      VISIBILITY_GLOBAL_DAILY_CALLS: '50',
      VISIBILITY_TRIAL_DAILY_QUESTIONS: '20',
      AI_CALLS_DISABLED: 'yes',
    };
    const { service, notes } = await visibilityFromEnv(env, { cwd: folder });
    const old = await visibilityFromEnv(
      { ...env, VISIBILITY_SUBSCRIBER_DAILY_CALLS: '300' },
      { cwd: folder },
    );
    expect(old.notes.join(' ')).toContain('VISIBILITY_SUBSCRIBER_DAILY_CALLS is no longer used');
    expect(service?.pricing.trial.questions).toBe(2);
    expect(service?.engines().engines.map((engine) => engine.id)).toEqual(['perplexity-sonar']);
    expect(service?.available()).toBe(false);
    expect(notes.join(' ')).toContain('AI_CALLS_DISABLED is on');
    env['AI_CALLS_DISABLED'] = '0';
    expect(service?.available()).toBe(true);
    await expect(
      visibilityFromEnv({ ...env, VISIBILITY_CONCURRENCY: 'many' }, { cwd: folder }),
    ).rejects.toThrow('VISIBILITY_CONCURRENCY must be a whole number');
    // Only the models the plans are priced for can be offered.
    await expect(
      visibilityFromEnv(
        { ...env, PERPLEXITY_MODELS: 'sonar,sonar-deep-research' },
        { cwd: folder },
      ),
    ).rejects.toThrow("PERPLEXITY_MODELS: sonar-deep-research can't be offered");
  });
});

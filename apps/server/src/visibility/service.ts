import {
  answerCacheKey,
  cachingProvider,
  CHECK_LEVELS,
  createVisibilityRecord,
  dailyLimitNotice,
  dayPeriod,
  estimateQuestions,
  message,
  normalizePlan,
  quotaFor,
  quotaNotice,
  readPlan,
  requestsOf,
  runVisibilityCheck,
  validatePlan,
  type Answer,
  type AnswerCache,
  type AnswerEngine,
  type AnswerProvider,
  type CheckLevel,
  type CoreMessage,
  type DailyLimitScope,
  type PricingTerms,
  type QuestionEstimate,
  type Quota,
  type QuotaPeriod,
  type TodayQuota,
  type Subscription,
  type VisibilityPlan,
  type VisibilityRecord,
} from '@searchunveil/core';
import { hashLicenseKey } from './keys.ts';
import type { DayTotals, Reservation, Subscriber, VisibilityStore } from './store.ts';

/**
 * AI visibility checks on SearchUnveil's own server: the server's keys ask the AI services, and
 * each subscriber's plan sets how many questions they may use. A question counts once however
 * many AIs it is asked of; each repeat is another question. A check runs only for a valid license
 * key, only within the quota, and only after the client agreed to the number of questions it
 * uses. Questions are set aside before any AI service is called, so two checks at once can't
 * overspend, and what a check did not use is given back. Each subscriber's plan also sets a
 * fair-use limit of questions a day. Free trials together have a daily budget of questions, a
 * ceiling on what they can cost.
 *
 * A check asks each AI with one model, since a question counts once. On the free trial, each AI
 * answers with its standard model, the first and least costly offered: models come with the
 * plans, and basic checks too.
 */

export interface VisibilityLimits {
  /** Calls to the AI services the whole server may make in a UTC day: a ceiling on spending. */
  readonly globalDailyCalls: number;
  /** The most calls to the AI services one check may make: questions × AIs × repeats. */
  readonly maxCallsPerCheck: number;
  /** Free-trial questions all trials together may use in a UTC day. */
  readonly trialDailyQuestions: number;
  /** How many calls a check makes at once. */
  readonly concurrency: number;
}

export const DEFAULT_VISIBILITY_LIMITS: VisibilityLimits = Object.freeze({
  globalDailyCalls: 2000,
  maxCallsPerCheck: 100,
  trialDailyQuestions: 100,
  concurrency: 4,
});

/** Questions are asked once unless the plan says otherwise: each repeat is another question. */
export const DEFAULT_REPEATS = 1;

export interface VisibilityServiceOptions {
  /** Asks the AI services: usually several providers, combined. */
  readonly provider: AnswerProvider;
  /** The levels each engine answers at; an engine left out answers full checks only. */
  readonly levels?: Readonly<Record<string, readonly CheckLevel[]>>;
  readonly store: VisibilityStore;
  readonly cache: AnswerCache;
  readonly pricing: PricingTerms;
  readonly limits?: Partial<VisibilityLimits>;
  /** The emergency switch: while it returns `true`, no AI service is called. */
  readonly paused: () => boolean;
  readonly now?: () => Date;
}

/** A request the service turns down, with the status and the details the client needs. */
export class VisibilityError extends Error {
  readonly status: number;
  readonly code: string;
  readonly body: Readonly<Record<string, unknown>>;
  readonly headers: Readonly<Record<string, string>>;

  constructor(
    status: number,
    code: string,
    body: Readonly<Record<string, unknown>> = {},
    headers: Readonly<Record<string, string>> = {},
  ) {
    super(code);
    this.status = status;
    this.code = code;
    this.body = body;
    this.headers = headers;
  }
}

export interface EngineInfo extends AnswerEngine {
  readonly levels: readonly CheckLevel[];
  /** Whether it is chosen when a plan names no engines: the first of its AI product. */
  readonly default: boolean;
}

export interface QuotaSummary {
  /** Questions allowed in the period, or `null` for no monthly limit. */
  readonly limit: number | null;
  readonly used: number;
  /** What the period leaves, or `null` for no monthly limit. */
  readonly remaining: number | null;
  readonly period: QuotaPeriod;
  /** For full checks on a plan: today's fair-use limit, what today used and what it leaves. */
  readonly today: TodayQuota | null;
  /** Whether the subscription includes this level: basic checks are not on the free trial. */
  readonly included: boolean;
  readonly open: boolean;
  readonly trialEnds: string | null;
}

export interface QuotaReport {
  readonly subscription: Subscription;
  readonly paused: boolean;
  readonly full: QuotaSummary;
  readonly basic: QuotaSummary;
}

/** A daily limit that stops a check until it renews. */
export interface DailyLimit {
  readonly scope: DailyLimitScope;
  /** When it renews: the start of the next UTC day. */
  readonly renews: string;
}

export interface EstimateResult {
  readonly plan: VisibilityPlan;
  readonly estimate: QuestionEstimate;
  /**
   * What to show before the check, as messages to translate. When a daily limit stops the
   * check, it says why instead, and when the check can run.
   */
  readonly notice: readonly CoreMessage[];
  readonly paused: boolean;
  /**
   * The daily limit that stops the check, if any: the subscriber's, the server's, or on the free
   * trial the budget all trials share. It is checked again when the check starts.
   */
  readonly dailyLimit: DailyLimit | null;
}

export interface CheckResult {
  /** The check, to keep and report on: the server keeps no copy. */
  readonly record: VisibilityRecord;
  /** Questions the check counted against the quota. */
  readonly counted: number;
  readonly remaining: number;
}

interface CheckInput {
  readonly plan: VisibilityPlan;
  readonly level: CheckLevel;
  readonly agreedQuestions: number | null;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** One provider in front of several, each asked for its own engines. */
export function combineProviders(providers: readonly AnswerProvider[]): AnswerProvider {
  const owners = new Map<string, AnswerProvider>();
  for (const provider of providers) {
    for (const engine of provider.engines) {
      if (owners.has(engine.id)) throw new Error(`Two providers offer the engine ${engine.id}.`);
      owners.set(engine.id, provider);
    }
  }
  return {
    id: 'searchunveil',
    label: 'SearchUnveil',
    currency: 'USD',
    chargesFailedCalls: false,
    engines: providers.flatMap((provider) => provider.engines),
    ask(request, signal) {
      const owner = owners.get(request.engine);
      return owner === undefined
        ? Promise.resolve({ ok: false, failure: 'unavailable' })
        : owner.ask(request, signal);
    },
  };
}

/** The record as the subscriber gets it: what each call cost the server is not theirs to see. */
function withoutCosts(record: VisibilityRecord): VisibilityRecord {
  return createVisibilityRecord({
    ...record,
    answers: record.answers.map((entry) => {
      const answer: Answer = entry.answer.ok
        ? {
            ok: true,
            text: entry.answer.text,
            sources: entry.answer.sources,
            ...(entry.answer.cachedAt === undefined ? {} : { cachedAt: entry.answer.cachedAt }),
          }
        : { ok: false, failure: entry.answer.failure };
      return { ...entry, answer };
    }),
  });
}

export class VisibilityService {
  readonly #provider: AnswerProvider;
  readonly #levels: Readonly<Record<string, readonly CheckLevel[]>>;
  readonly #store: VisibilityStore;
  readonly #cache: AnswerCache;
  readonly #pricing: PricingTerms;
  readonly #limits: VisibilityLimits;
  readonly #paused: () => boolean;
  readonly #now: () => Date;
  /** Each subscriber's running checks, by the function that stops one. */
  readonly #running = new Map<string, Set<() => void>>();

  constructor(options: VisibilityServiceOptions) {
    this.#provider = options.provider;
    this.#levels = options.levels ?? {};
    this.#store = options.store;
    this.#cache = options.cache;
    this.#pricing = options.pricing;
    this.#limits = { ...DEFAULT_VISIBILITY_LIMITS, ...options.limits };
    this.#paused = options.paused;
    this.#now = options.now ?? (() => new Date());
  }

  /**
   * Stops the subscriber's running checks, when they ask: no new call is made, and the calls
   * already made finish, so their answers reach the subscriber and only they are counted.
   */
  stop(subscriber: Subscriber): { readonly stopped: number } {
    const running = this.#running.get(subscriber.id);
    if (running === undefined) return { stopped: 0 };
    for (const stopOne of running) stopOne();
    return { stopped: running.size };
  }

  /** Keeps a running check stoppable; the function returned forgets it. */
  #track(subscriberId: string, stopOne: () => void): () => void {
    const running = this.#running.get(subscriberId) ?? new Set<() => void>();
    running.add(stopOne);
    this.#running.set(subscriberId, running);
    return () => {
      running.delete(stopOne);
      if (running.size === 0 && this.#running.get(subscriberId) === running) {
        this.#running.delete(subscriberId);
      }
    };
  }

  get pricing(): PricingTerms {
    return this.#pricing;
  }

  /** Whether checks can run now: some engine is offered and the emergency switch is off. */
  available(): boolean {
    return this.#provider.engines.length > 0 && !this.#paused();
  }

  /** The subscriber a license key belongs to, while it is active; `null` otherwise. */
  async authenticate(key: string | null): Promise<Subscriber | null> {
    if (key === null) return null;
    const subscriber = await this.#store.subscriberByKeyHash(hashLicenseKey(key));
    return subscriber?.active === true ? subscriber : null;
  }

  #levelsOf(engine: string): readonly CheckLevel[] {
    return this.#levels[engine] ?? ['full'];
  }

  /** The first engine of each AI product that answers at `level`. */
  #defaults(level: CheckLevel): string[] {
    const families = new Set<string>();
    const chosen: string[] = [];
    for (const engine of this.#provider.engines) {
      if (families.has(engine.family) || !this.#levelsOf(engine.id).includes(level)) continue;
      families.add(engine.family);
      chosen.push(engine.id);
    }
    return chosen;
  }

  engines(): { readonly engines: readonly EngineInfo[] } {
    const defaults = new Set([...this.#defaults('full'), ...this.#defaults('basic')]);
    return {
      engines: this.#provider.engines.map((engine) => ({
        ...engine,
        levels: this.#levelsOf(engine.id),
        default: defaults.has(engine.id),
      })),
    };
  }

  async #summary(subscriber: Subscriber, quota: Quota): Promise<QuotaSummary> {
    const used = await this.#store.used(subscriber.id, quota.period.id);
    const daily = quota.daily;
    const usedToday =
      daily === null
        ? 0
        : (await this.#store.day(daily.period.id, subscriber.id)).subscriberQuestions;
    return {
      limit: quota.limit,
      used,
      remaining: quota.limit === null ? null : Math.max(0, quota.limit - used),
      period: quota.period,
      today:
        daily === null
          ? null
          : {
              limit: daily.limit,
              used: usedToday,
              remaining: Math.max(0, daily.limit - usedToday),
            },
      included: quota.included,
      open: quota.open,
      trialEnds: quota.trialEnds,
    };
  }

  /** Questions left after a check: the fewer of what the period and today leave. */
  async #left(subscriber: Subscriber, quota: Quota): Promise<number> {
    const summary = await this.#summary(subscriber, quota);
    const period = summary.remaining ?? Number.MAX_SAFE_INTEGER;
    return Math.min(period, summary.today?.remaining ?? Number.MAX_SAFE_INTEGER);
  }

  async quota(subscriber: Subscriber): Promise<QuotaReport> {
    const now = this.#now();
    return {
      subscription: subscriber.subscription,
      paused: this.#paused(),
      full: await this.#summary(
        subscriber,
        quotaFor(subscriber.subscription, 'full', this.#pricing, now),
      ),
      basic: await this.#summary(
        subscriber,
        quotaFor(subscriber.subscription, 'basic', this.#pricing, now),
      ),
    };
  }

  /**
   * Reads a request's plan and level, filling what people leave out. A check asks each AI with
   * one model; on the free trial, with its standard model only.
   */
  #input(subscriber: Subscriber, body: Readonly<Record<string, unknown>>): CheckInput {
    const level = body['level'] ?? 'full';
    if (!(CHECK_LEVELS as readonly unknown[]).includes(level)) {
      throw new VisibilityError(400, 'invalid-level');
    }
    const checkLevel = level as CheckLevel;
    const raw = body['plan'];
    const read = isObject(raw)
      ? readPlan({ competitors: [], engines: [], repeats: DEFAULT_REPEATS, ...raw })
      : null;
    if (read === null) throw new VisibilityError(400, 'invalid-plan', { errors: [] });
    // No engines named means each AI's standard model; an empty list is a mistake, not that.
    if (isObject(raw) && Array.isArray(raw['engines']) && raw['engines'].length === 0) {
      throw new VisibilityError(400, 'invalid-plan', {
        errors: [{ field: 'engines', code: 'required' }],
      });
    }
    const engines = read.engines.length > 0 ? read.engines : this.#defaults(checkLevel);
    const plan = normalizePlan({ ...read, engines });
    const errors = validatePlan(plan, this.#provider.engines);
    if (errors.length > 0) throw new VisibilityError(400, 'invalid-plan', { errors });
    const unsupported = plan.engines.filter((id) => !this.#levelsOf(id).includes(checkLevel));
    if (unsupported.length > 0) {
      throw new VisibilityError(400, 'level-unavailable', { engines: unsupported });
    }
    // A question counts once, so it is asked of each AI once: one model for each.
    const families = new Map(this.#provider.engines.map((engine) => [engine.id, engine.family]));
    const seen = new Set<string>();
    const repeated: string[] = [];
    for (const id of plan.engines) {
      const family = families.get(id) ?? id;
      if (seen.has(family)) repeated.push(id);
      seen.add(family);
    }
    if (repeated.length > 0) {
      throw new VisibilityError(400, 'one-model-per-ai', {
        engines: repeated,
        notice: [message('visibility.engines.one-per-ai')],
      });
    }
    // On the free trial, each AI answers with its standard model: models come with the plans.
    if (subscriber.subscription.kind === 'trial' && !this.#pricing.trial.modelChoice) {
      const standard = new Set(this.#defaults(checkLevel));
      const chosen = plan.engines.filter((id) => !standard.has(id));
      if (chosen.length > 0) {
        throw new VisibilityError(402, 'model-choice-needs-plan', {
          engines: chosen,
          notice: [message('visibility.trial.model-choice')],
        });
      }
    }
    const agreed = body['agreedQuestions'];
    return {
      plan,
      level: checkLevel,
      agreedQuestions:
        typeof agreed === 'number' && Number.isInteger(agreed) && agreed >= 0 ? agreed : null,
    };
  }

  /** Use the same account boundary for quota estimates and actual answers. Otherwise
   * even a price estimate can reveal that another subscriber asked this question. */
  #answersFor(subscriber: Subscriber): AnswerCache {
    const scoped = (key: string) => JSON.stringify([subscriber.id, key]);
    return {
      get: (key, now) => this.#cache.get(scoped(key), now),
      set: (key, answer, now) => this.#cache.set(scoped(key), answer, now),
    };
  }

  /**
   * What the cache holds for a plan now: the questions every chosen AI has answered, which need
   * no call at all, and the single answers, each a call not made.
   */
  async #cached(
    cache: AnswerCache,
    plan: VisibilityPlan,
    level: CheckLevel,
    now: Date,
  ): Promise<{ questions: number; calls: number }> {
    const models = new Map(this.#provider.engines.map((engine) => [engine.id, engine.model]));
    const missing = new Set<string>();
    let calls = 0;
    for (const request of requestsOf(plan)) {
      const key = answerCacheKey({ ...request, model: models.get(request.engine), level });
      if ((await cache.get(key, now)) === null) {
        missing.add(JSON.stringify([request.question, request.attempt]));
      } else calls++;
    }
    const questions = plan.questions.length * plan.repeats;
    return { questions: plan.engines.length === 0 ? 0 : questions - missing.size, calls };
  }

  async #estimate(
    subscriber: Subscriber,
    input: CheckInput,
  ): Promise<{
    quota: Quota;
    estimate: QuestionEstimate;
    cachedCalls: number;
    dailyLimit: DailyLimit | null;
  }> {
    const now = this.#now();
    const quota = quotaFor(subscriber.subscription, input.level, this.#pricing, now);
    const used = await this.#store.used(subscriber.id, quota.period.id);
    const totals = await this.#store.day(dayPeriod(now).id, subscriber.id);
    const cached = await this.#cached(this.#answersFor(subscriber), input.plan, input.level, now);
    const estimate = estimateQuestions(
      input.plan,
      quota,
      used,
      this.#pricing,
      cached.questions,
      quota.daily === null ? 0 : totals.subscriberQuestions,
    );
    const calls = Math.max(0, estimate.calls - cached.calls);
    return {
      quota,
      estimate,
      cachedCalls: cached.calls,
      dailyLimit: this.#dailyLimit(estimate, totals, calls, now),
    };
  }

  /**
   * The daily limit that would stop a check the quota allows, checked the way the store will
   * check it when the check starts: the whole server's calls today, then, on the free trial, the
   * questions all trials share. A subscriber's own fair-use limit is part of the quota. `calls`
   * is what the check would call, without the answers in the cache. `null` when no limit stops
   * it.
   */
  #dailyLimit(
    estimate: QuestionEstimate,
    totals: DayTotals,
    calls: number,
    now: Date,
  ): DailyLimit | null {
    if (!estimate.enough) return null;
    const today = dayPeriod(now);
    const limit = (scope: DailyLimitScope): DailyLimit => ({ scope, renews: today.end });
    if (totals.calls + calls > this.#limits.globalDailyCalls) return limit('server');
    const trial = estimate.trial && estimate.counted > 0;
    if (trial && totals.trial + estimate.counted > this.#limits.trialDailyQuestions) {
      return limit('trial');
    }
    return null;
  }

  /**
   * The answer when a daily limit stops a check: which limit, when it renews, what to show (why
   * the person can't check, that nothing was taken from their questions, and when they can),
   * and when to retry.
   */
  #dailyLimitError(limit: DailyLimit, quota: Quota): VisibilityError {
    return new VisibilityError(
      429,
      'daily-limit',
      { ...limit, notice: dailyLimitNotice(limit.scope, limit.renews, quota.trialEnds) },
      this.#retryAfter(limit.renews),
    );
  }

  /** The `Retry-After` header for a limit that renews at `until`. */
  #retryAfter(until: string): Record<string, string> {
    const seconds = Math.ceil((Date.parse(until) - this.#now().getTime()) / 1000);
    return { 'retry-after': String(Math.max(1, seconds)) };
  }

  /** How many questions a check would use, how many are left, and what to show before it. */
  async estimate(
    subscriber: Subscriber,
    body: Readonly<Record<string, unknown>>,
  ): Promise<EstimateResult> {
    const input = this.#input(subscriber, body);
    const { quota, estimate, dailyLimit } = await this.#estimate(subscriber, input);
    // Said now, before the person agrees to a check that could never start.
    if (estimate.calls > this.#limits.maxCallsPerCheck) {
      throw new VisibilityError(400, 'check-too-large', {
        max: this.#limits.maxCallsPerCheck,
        estimate,
      });
    }
    const notice =
      dailyLimit === null
        ? quotaNotice(estimate)
        : dailyLimitNotice(dailyLimit.scope, dailyLimit.renews, quota.trialEnds);
    return { plan: input.plan, estimate, notice, paused: this.#paused(), dailyLimit };
  }

  /**
   * Runs a check. It starts only when the emergency switch is off, the quota is enough, the
   * check is within the size limit, the client agreed to at least the questions it counts, and
   * the daily limits allow its calls. A question counts when some AI answered it; a question no
   * AI answered is not counted, and one answered only from the last 24 hours is counted only when
   * the pricing says so.
   */
  async check(
    subscriber: Subscriber,
    body: Readonly<Record<string, unknown>>,
    signal: AbortSignal,
  ): Promise<CheckResult> {
    if (this.#paused()) throw new VisibilityError(503, 'paused');
    const input = this.#input(subscriber, body);
    const { quota, estimate, cachedCalls, dailyLimit } = await this.#estimate(subscriber, input);
    const notice = quotaNotice(estimate);
    if (!estimate.enough) {
      if (!estimate.included) {
        throw new VisibilityError(402, 'not-included', { estimate, notice });
      }
      if (!estimate.open) throw new VisibilityError(402, 'trial-ended', { estimate, notice });
      // Today's fair-use limit, not the plan's quota: it renews tomorrow, and no plan helps.
      if (estimate.binding === 'day' && estimate.renews !== null) {
        throw new VisibilityError(
          429,
          'daily-quota',
          { estimate, notice },
          this.#retryAfter(estimate.renews),
        );
      }
      throw new VisibilityError(402, 'quota', { estimate, notice });
    }
    if (estimate.calls > this.#limits.maxCallsPerCheck) {
      throw new VisibilityError(400, 'check-too-large', {
        max: this.#limits.maxCallsPerCheck,
        estimate,
      });
    }
    // Before asking for agreement: there is nothing to agree to until the budget renews.
    if (dailyLimit !== null) throw this.#dailyLimitError(dailyLimit, quota);
    if (input.agreedQuestions === null || input.agreedQuestions < estimate.counted) {
      throw new VisibilityError(409, 'agreement-needed', { estimate, notice });
    }

    const today = dayPeriod(this.#now());
    const reservation: Reservation = {
      subscriberId: subscriber.id,
      periodId: quota.period.id,
      limit: quota.limit,
      questions: estimate.counted,
      day: today.id,
      calls: Math.max(0, estimate.calls - cachedCalls),
      ...(quota.daily === null ? {} : { dailyQuestions: quota.daily.limit }),
      globalDailyCalls: this.#limits.globalDailyCalls,
      ...(estimate.trial ? { trialDailyQuestions: this.#limits.trialDailyQuestions } : {}),
    };
    const reserved = await this.#store.reserve(reservation);
    if (!reserved.ok) {
      if (reserved.reason === 'quota') {
        throw new VisibilityError(402, 'quota', { estimate, notice });
      }
      const scope: DailyLimitScope =
        reserved.reason === 'global-daily'
          ? 'server'
          : reserved.reason === 'trial-daily'
            ? 'trial'
            : 'subscriber';
      throw this.#dailyLimitError({ scope, renews: today.end }, quota);
    }

    let calls = 0;
    let stopped = false;
    const untrack = this.#track(subscriber.id, () => {
      stopped = true;
    });
    const provider = this.#provider;
    const paused = this.#paused;
    const guarded: AnswerProvider = {
      id: provider.id,
      label: provider.label,
      currency: provider.currency,
      engines: provider.engines,
      chargesFailedCalls: provider.chargesFailedCalls,
      ask(request, abort) {
        // Stopped by the subscriber: the calls not yet made are not made, and say so.
        if (stopped) return Promise.resolve({ ok: false, failure: 'stopped' });
        // The switch can be thrown while a check runs: the calls not yet made are not made.
        if (paused()) return Promise.resolve({ ok: false, failure: 'unavailable' });
        calls++;
        return provider.ask(request, abort);
      },
    };
    try {
      const outcome = await runVisibilityCheck(
        input.plan,
        cachingProvider(guarded, this.#answersFor(subscriber), {
          level: input.level,
          now: this.#now,
        }),
        {
          confirm: () => true,
          signal,
          concurrency: this.#limits.concurrency,
          now: this.#now,
          level: input.level,
        },
      );
      if (outcome.status !== 'done' && outcome.status !== 'stopped') {
        throw new VisibilityError(500, 'internal-error');
      }
      const answers = outcome.record.answers;
      // A question counts once, however many AIs answered it: by its place and its attempt.
      const answered = new Set<string>();
      for (const { question, attempt, answer } of answers) {
        if (!answer.ok) continue;
        if (answer.cachedAt !== undefined && !this.#pricing.cachedAnswersCount) continue;
        answered.add(JSON.stringify([question, attempt]));
      }
      const counted = Math.min(answered.size, reservation.questions);
      const spend = answers.reduce(
        (total, { answer }) =>
          total + (answer.ok && answer.cachedAt !== undefined ? 0 : (answer.cost ?? 0)),
        0,
      );
      await this.#store.settle(reservation, { questions: counted, calls });
      await this.#store.addSpend(reservation.day, spend);
      return {
        record: withoutCosts(outcome.record),
        counted,
        remaining: await this.#left(subscriber, quota),
      };
    } catch (error) {
      await this.#store.settle(reservation, { questions: 0, calls });
      throw error;
    } finally {
      untrack();
    }
  }
}

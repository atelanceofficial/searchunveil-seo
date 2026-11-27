import type { CoreMessage } from '../findings.ts';
import { date, message } from '../i18n/message.ts';
import { PLAN_IDS, type PlanId, type PricingTerms, type QuotaOffer } from '../pricing.ts';
import { normalizePlan, type VisibilityPlan } from './plan.ts';

/**
 * Quotas for checks that run on SearchUnveil's own server. People pay a subscription, not a
 * fee per query, so what they see before a check is how many queries it uses and how many they
 * have left, and the check does not start when that is not enough.
 *
 * A query is one question asked of one AI once: 10 questions × 4 AIs × 1 repeat is 40 queries.
 */

/**
 * - `full`: the AIs search the web, and the answers' sources are checked. Counts against the
 *   plan's monthly quota.
 * - `basic`: no web search; the AI answers from what it learned, which shows whether it knows the
 *   brand at all. Open on every plan, up to a fair-use limit each day.
 */
export const CHECK_LEVELS = ['basic', 'full'] as const;
export type CheckLevel = (typeof CHECK_LEVELS)[number];

/** Who is checking: a subscriber on a plan, or someone on the free trial. */
export type Subscription =
  | { readonly kind: 'plan'; readonly plan: PlanId }
  | { readonly kind: 'trial'; readonly startedAt: string };

/** The span a quota is counted over. */
export interface QuotaPeriod {
  /** The period's name, under which usage is counted: `2026-11`, `2026-11-27` or `trial`. */
  readonly id: string;
  /** When it starts and ends, as ISO 8601 timestamps; the end is excluded. */
  readonly start: string;
  readonly end: string;
}

const DAY = 86_400_000;
const iso = (time: number) => new Date(time).toISOString();

/** The calendar month in UTC: monthly quotas renew at its end. */
export function monthPeriod(now: Date): QuotaPeriod {
  const start = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1);
  const end = Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1);
  return { id: iso(start).slice(0, 7), start: iso(start), end: iso(end) };
}

/** The day in UTC: fair-use limits renew at its end. */
export function dayPeriod(now: Date): QuotaPeriod {
  const start = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return { id: iso(start).slice(0, 10), start: iso(start), end: iso(start + DAY) };
}

/** The free trial, from its start. Throws a `RangeError` when the start is not a time. */
export function trialPeriod(startedAt: string, days: number): QuotaPeriod {
  const start = Date.parse(startedAt);
  if (!Number.isFinite(start)) throw new RangeError(`Not a time: ${startedAt}`);
  return { id: 'trial', start: iso(start), end: iso(start + days * DAY) };
}

export interface Quota {
  readonly subscription: Subscription;
  readonly level: CheckLevel;
  readonly period: QuotaPeriod;
  /** Queries allowed in the period. */
  readonly limit: number;
  /** Whether checks can run at all: `false` once the free trial has ended. */
  readonly open: boolean;
  /** When the free trial ends, for someone on it. */
  readonly trialEnds: string | null;
}

/**
 * The quota a check counts against now. Full checks count by calendar month on a plan, and over
 * the whole free trial on the trial; basic checks count by day, against the fair-use limit.
 */
export function quotaFor(
  subscription: Subscription,
  level: CheckLevel,
  pricing: PricingTerms,
  now: Date,
): Quota {
  const trial =
    subscription.kind === 'trial' ? trialPeriod(subscription.startedAt, pricing.trial.days) : null;
  const open = trial === null || now.getTime() < Date.parse(trial.end);
  const trialEnds = trial?.end ?? null;
  if (level === 'basic') {
    return {
      subscription,
      level,
      period: dayPeriod(now),
      limit: pricing.basicQueriesPerDay,
      open,
      trialEnds,
    };
  }
  if (trial !== null) {
    return {
      subscription,
      level,
      period: trial,
      limit: pricing.trial.fullCheckQueries,
      open,
      trialEnds,
    };
  }
  return {
    subscription,
    level,
    period: monthPeriod(now),
    limit: subscription.kind === 'plan' ? pricing.plans[subscription.plan].fullCheckQueries : 0,
    open,
    trialEnds,
  };
}

/** A way to make a check fit the quota, or to get more queries. */
export type QuotaOption =
  | { readonly kind: 'fewer-questions'; readonly questions: number }
  | { readonly kind: 'fewer-engines'; readonly engines: number }
  | { readonly kind: 'fewer-repeats'; readonly repeats: number }
  | { readonly kind: 'upgrade'; readonly plan: PlanId; readonly queries: number }
  | { readonly kind: 'extra-pack' }
  | { readonly kind: 'wait'; readonly until: string };

export interface QueryEstimate {
  readonly level: CheckLevel;
  /** Queries the check makes: questions × engines × repeats. */
  readonly queries: number;
  /** Of those, how many are answered from the last 24 hours. */
  readonly cached: number;
  /** Queries that count against the quota. */
  readonly counted: number;
  readonly limit: number;
  readonly used: number;
  /** Queries left before the check. */
  readonly remaining: number;
  /** When the quota renews; `null` on the free trial, whose quota does not renew. */
  readonly renews: string | null;
  /** When the free trial ends, for someone on it. */
  readonly trialEnds: string | null;
  readonly trial: boolean;
  /** `false` once the free trial has ended. */
  readonly open: boolean;
  /** Whether the check may start: open, and the counted queries fit in what is left. */
  readonly enough: boolean;
  /** When it may not: the ways to make it fit, or to get more queries. */
  readonly options: readonly QuotaOption[];
}

/**
 * How many queries a check uses and whether the quota allows it. `used` is what was already
 * counted in the quota's period; `cached` is how many of the check's answers can come from the
 * last 24 hours, which count only when the pricing says so.
 */
export function estimateQueries(
  input: VisibilityPlan,
  quota: Quota,
  used: number,
  pricing: PricingTerms,
  cached = 0,
): QueryEstimate {
  const plan = normalizePlan(input);
  const questions = plan.questions.length;
  const engines = plan.engines.length;
  const repeats = plan.repeats;
  const queries = questions * engines * repeats;
  const reused = Math.min(Math.max(0, Math.trunc(cached)), queries);
  const counted = pricing.cachedAnswersCount ? queries : queries - reused;
  const remaining = Math.max(0, quota.limit - used);
  const enough = quota.open && counted <= remaining;
  const trial = quota.subscription.kind === 'trial';

  const options: QuotaOption[] = [];
  if (!enough && quota.open && remaining > 0) {
    const fit = (others: number) => (others === 0 ? 0 : Math.floor(remaining / others));
    const fewerQuestions = fit(engines * repeats);
    if (fewerQuestions >= 1 && fewerQuestions < questions) {
      options.push({ kind: 'fewer-questions', questions: fewerQuestions });
    }
    const fewerEngines = fit(questions * repeats);
    if (fewerEngines >= 1 && fewerEngines < engines) {
      options.push({ kind: 'fewer-engines', engines: fewerEngines });
    }
    const fewerRepeats = fit(questions * engines);
    if (fewerRepeats >= 1 && fewerRepeats < repeats) {
      options.push({ kind: 'fewer-repeats', repeats: fewerRepeats });
    }
  }
  if (!enough && (quota.level === 'full' || !quota.open)) {
    const offers: readonly QuotaOffer[] =
      quota.subscription.kind === 'plan'
        ? pricing.plans[quota.subscription.plan].whenQuotaRunsOut
        : PLAN_IDS;
    for (const offer of offers) {
      if (offer === 'extra-pack') options.push({ kind: 'extra-pack' });
      else if (pricing.plans[offer].fullCheckQueries >= counted || !quota.open) {
        options.push({
          kind: 'upgrade',
          plan: offer,
          queries: pricing.plans[offer].fullCheckQueries,
        });
      }
    }
  }
  const renews = trial && quota.level === 'full' ? null : quota.period.end;
  if (!enough && quota.open && renews !== null) options.push({ kind: 'wait', until: renews });

  return {
    level: quota.level,
    queries,
    cached: reused,
    counted,
    limit: quota.limit,
    used,
    remaining,
    renews,
    trialEnds: quota.trialEnds,
    trial,
    open: quota.open,
    enough,
    options,
  };
}

function optionMessage(option: QuotaOption): CoreMessage {
  switch (option.kind) {
    case 'fewer-questions':
      return message('visibility.quota.option.questions', { count: option.questions });
    case 'fewer-engines':
      return message('visibility.quota.option.engines', { count: option.engines });
    case 'fewer-repeats':
      return message('visibility.quota.option.repeats', { count: option.repeats });
    case 'upgrade':
      return message('visibility.quota.option.upgrade', {
        plan: option.plan,
        queries: option.queries,
      });
    case 'extra-pack':
      return message('visibility.quota.option.extra-pack');
    case 'wait':
      return message('visibility.quota.option.wait', { date: date(option.until.slice(0, 10)) });
  }
}

/**
 * What the person reads before a check on SearchUnveil's server, in order: how many queries it
 * uses and how many are left, then the question; or, when the quota is not enough, why it can't
 * start and the ways to make it fit. A basic check first says that it does not search the web.
 */
export function quotaNotice(estimate: QueryEstimate): CoreMessage[] {
  const messages: CoreMessage[] =
    estimate.level === 'basic' ? [message('visibility.level.basic')] : [];
  if (!estimate.open) {
    return [
      ...messages,
      message('visibility.quota.trial-ended'),
      ...estimate.options.map(optionMessage),
    ];
  }
  messages.push(message('visibility.quota.uses', { queries: estimate.counted }));
  if (estimate.counted < estimate.queries) {
    messages.push(
      message('visibility.quota.cached', { cached: estimate.queries - estimate.counted }),
    );
  }
  const remaining =
    estimate.level === 'basic'
      ? 'visibility.quota.remaining.today'
      : estimate.trial
        ? 'visibility.quota.remaining.trial'
        : 'visibility.quota.remaining';
  messages.push(message(remaining, { remaining: estimate.remaining }));
  if (estimate.enough) return [...messages, message('visibility.cost.confirm')];
  return [
    ...messages,
    message('visibility.quota.not-enough'),
    ...estimate.options.map(optionMessage),
  ];
}

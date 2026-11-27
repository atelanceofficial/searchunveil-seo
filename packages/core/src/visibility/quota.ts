import type { CoreMessage } from '../findings.ts';
import { date, dateTime, message } from '../i18n/message.ts';
import { PLAN_IDS, type PlanId, type PricingTerms, type QuotaOffer } from '../pricing.ts';
import { normalizePlan, type VisibilityPlan } from './plan.ts';

/**
 * Quotas for checks that run on SearchUnveil's own server. People pay a subscription, not a
 * fee per question, so what they see before a check is how many questions it uses and how many
 * they have left, and the check does not start when that is not enough.
 *
 * A question counts once, however many AIs it is asked of: 10 questions asked of 4 AIs are 10
 * questions. Each repeat is another question: 10 questions asked twice are 20.
 *
 * On a plan, full checks count against two limits: the month's questions, when the plan has a
 * monthly limit, and the fair-use limit of questions a day. Whichever leaves fewer is the one
 * that counts.
 */

/**
 * - `full`: the AIs search the web, and the answers' sources are checked. Counts against the
 *   plan's monthly quota and its daily fair-use limit.
 * - `basic`: no web search; the AI answers from what it learned, which shows whether it knows the
 *   brand at all. Open on every plan, up to a fair-use limit each day; not part of the free trial.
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

/** A limit for a UTC day, such as a plan's fair-use limit of full-check questions. */
export interface DailyQuota {
  readonly period: QuotaPeriod;
  readonly limit: number;
}

export interface Quota {
  readonly subscription: Subscription;
  readonly level: CheckLevel;
  readonly period: QuotaPeriod;
  /** Questions allowed in the period, or `null` when the plan has no monthly limit. */
  readonly limit: number | null;
  /** For full checks on a plan: the fair-use limit of questions today. */
  readonly daily: DailyQuota | null;
  /** Whether the subscription includes checks at this level: basic checks are not on the trial. */
  readonly included: boolean;
  /** Whether checks can run at all: `false` once the free trial has ended. */
  readonly open: boolean;
  /** When the free trial ends, for someone on it. */
  readonly trialEnds: string | null;
}

/**
 * The quota a check counts against now. Full checks count by calendar month on a plan, with the
 * plan's fair-use limit each day, and over the whole free trial on the trial; basic checks count
 * by day, against their fair-use limit, and are not part of the trial unless the pricing says so.
 */
export function quotaFor(
  subscription: Subscription,
  level: CheckLevel,
  pricing: PricingTerms,
  now: Date,
): Quota {
  const trial =
    subscription.kind === 'trial' ? trialPeriod(subscription.startedAt, pricing.trial.days) : null;
  const base = {
    subscription,
    level,
    open: trial === null || now.getTime() < Date.parse(trial.end),
    trialEnds: trial?.end ?? null,
  };
  if (level === 'basic') {
    const included = trial === null || pricing.trial.basicChecks;
    return {
      ...base,
      period: dayPeriod(now),
      limit: included ? pricing.basicQuestionsPerDay : 0,
      daily: null,
      included,
    };
  }
  if (subscription.kind === 'trial') {
    return {
      ...base,
      period: trialPeriod(subscription.startedAt, pricing.trial.days),
      limit: pricing.trial.fullCheckQuestions,
      daily: null,
      included: true,
    };
  }
  const plan = pricing.plans[subscription.plan];
  return {
    ...base,
    period: monthPeriod(now),
    limit: plan.fullCheckQuestions,
    daily: { period: dayPeriod(now), limit: plan.fullCheckQuestionsPerDay },
    included: true,
  };
}

/** A way to make a check fit the quota, or to get more questions. */
export type QuotaOption =
  | { readonly kind: 'fewer-questions'; readonly questions: number }
  | { readonly kind: 'fewer-repeats'; readonly repeats: number }
  | {
      readonly kind: 'upgrade';
      readonly plan: PlanId;
      /** The plan's questions a month, or `null` for no monthly limit. */
      readonly questions: number | null;
      /** Its fair-use limit of questions a day. */
      readonly perDay: number;
    }
  | { readonly kind: 'extra-pack' }
  | {
      readonly kind: 'wait';
      readonly until: string;
      /** Whether it is a daily limit that renews then, at the start of a UTC day. */
      readonly daily: boolean;
    };

/** Today's fair-use limit on a plan: what it allows, what today used, and what it leaves. */
export interface TodayQuota {
  readonly limit: number;
  readonly used: number;
  readonly remaining: number;
}

export interface QuestionEstimate {
  readonly level: CheckLevel;
  /** Questions the check asks: questions × repeats, each of every chosen AI. */
  readonly questions: number;
  /** Calls to the AI services it may make: questions × AIs × repeats. */
  readonly calls: number;
  /** Of the questions, how many every chosen AI has answered in the last 24 hours. */
  readonly cached: number;
  /** Questions that count against the quota. */
  readonly counted: number;
  /** Questions allowed in the quota's period, or `null` when the plan has no monthly limit. */
  readonly limit: number | null;
  /** Questions already counted in the period. */
  readonly used: number;
  /** Questions left before the check: the fewer of what the period and today leave. */
  readonly remaining: number;
  /** On a plan, today's fair-use limit, what today used, and what it leaves. */
  readonly today: TodayQuota | null;
  /** Which limit leaves fewer questions: the period's, or today's fair-use limit. */
  readonly binding: 'period' | 'day';
  /** When that limit renews; `null` on the free trial, whose quota does not renew. */
  readonly renews: string | null;
  /** When the free trial ends, for someone on it. */
  readonly trialEnds: string | null;
  readonly trial: boolean;
  /** Whether the subscription includes this level of check: basic checks are not on the trial. */
  readonly included: boolean;
  /** `false` once the free trial has ended. */
  readonly open: boolean;
  /** Whether the check may start: included, open, and the counted questions fit in what is left. */
  readonly enough: boolean;
  /** When it may not: the ways to make it fit, or to get more questions. */
  readonly options: readonly QuotaOption[];
}

/**
 * How many questions a check uses and whether the quota allows it. `used` is what was already
 * counted in the quota's period and `usedToday` what was counted today against a plan's daily
 * fair-use limit; `cached` is how many of the check's questions every chosen AI answered in the
 * last 24 hours, which count only when the pricing says so.
 */
export function estimateQuestions(
  input: VisibilityPlan,
  quota: Quota,
  used: number,
  pricing: PricingTerms,
  cached = 0,
  usedToday = 0,
): QuestionEstimate {
  const plan = normalizePlan(input);
  const repeats = plan.repeats;
  const questions = plan.questions.length * repeats;
  const reused = Math.min(Math.max(0, Math.trunc(cached)), questions);
  const counted = pricing.cachedAnswersCount ? questions : questions - reused;
  const periodLeft = quota.limit === null ? null : Math.max(0, quota.limit - used);
  const today: TodayQuota | null =
    quota.daily === null
      ? null
      : {
          limit: quota.daily.limit,
          used: usedToday,
          remaining: Math.max(0, quota.daily.limit - usedToday),
        };
  const binding: 'period' | 'day' =
    today !== null && (periodLeft === null || today.remaining < periodLeft) ? 'day' : 'period';
  const remaining = binding === 'day' ? (today?.remaining ?? 0) : (periodLeft ?? 0);
  const trial = quota.subscription.kind === 'trial';
  const enough = quota.included && quota.open && counted <= remaining;

  const options: QuotaOption[] = [];
  if (!enough && quota.included && quota.open && remaining > 0) {
    const fewerQuestions = repeats === 0 ? 0 : Math.floor(remaining / repeats);
    if (fewerQuestions >= 1 && fewerQuestions < plan.questions.length) {
      options.push({ kind: 'fewer-questions', questions: fewerQuestions });
    }
    const fewerRepeats =
      plan.questions.length === 0 ? 0 : Math.floor(remaining / plan.questions.length);
    if (fewerRepeats >= 1 && fewerRepeats < repeats) {
      options.push({ kind: 'fewer-repeats', repeats: fewerRepeats });
    }
  }
  if (!enough && (quota.level === 'full' || !quota.open || !quota.included)) {
    const offers: readonly QuotaOffer[] =
      quota.subscription.kind === 'plan'
        ? pricing.plans[quota.subscription.plan].whenQuotaRunsOut
        : PLAN_IDS;
    for (const offer of offers) {
      if (offer === 'extra-pack') {
        // A pack adds questions to the month, not to the day.
        if (binding === 'period') options.push({ kind: 'extra-pack' });
        continue;
      }
      const target = pricing.plans[offer];
      const month = target.fullCheckQuestions === null || target.fullCheckQuestions >= counted;
      const day = target.fullCheckQuestionsPerDay - (today?.used ?? 0) >= counted;
      if (trial || (month && day)) {
        options.push({
          kind: 'upgrade',
          plan: offer,
          questions: target.fullCheckQuestions,
          perDay: target.fullCheckQuestionsPerDay,
        });
      }
    }
  }
  const renews =
    trial && quota.level === 'full'
      ? null
      : binding === 'day'
        ? (quota.daily?.period.end ?? quota.period.end)
        : quota.period.end;
  if (!enough && quota.included && quota.open && renews !== null) {
    options.push({
      kind: 'wait',
      until: renews,
      daily: binding === 'day' || quota.level === 'basic',
    });
  }

  return {
    level: quota.level,
    questions,
    calls: questions * plan.engines.length,
    cached: reused,
    counted,
    limit: quota.limit,
    used,
    remaining,
    today,
    binding,
    renews,
    trialEnds: quota.trialEnds,
    trial,
    included: quota.included,
    open: quota.open,
    enough,
    options,
  };
}

function optionMessage(option: QuotaOption): CoreMessage {
  switch (option.kind) {
    case 'fewer-questions':
      return message('visibility.quota.option.questions', { count: option.questions });
    case 'fewer-repeats':
      return message('visibility.quota.option.repeats', { count: option.repeats });
    case 'upgrade':
      return option.questions === null
        ? message('visibility.quota.option.upgrade.unlimited', {
            plan: option.plan,
            perDay: option.perDay,
          })
        : message('visibility.quota.option.upgrade', {
            plan: option.plan,
            questions: option.questions,
          });
    case 'extra-pack':
      return message('visibility.quota.option.extra-pack');
    case 'wait':
      return option.daily
        ? message('visibility.quota.option.wait.day', { time: dateTime(option.until) })
        : message('visibility.quota.option.wait', { date: date(option.until.slice(0, 10)) });
  }
}

/**
 * What the person reads before a check on SearchUnveil's server, in order: how many questions
 * it uses and how many are left, then the question; or, when the quota is not enough, why it
 * can't start and the ways to make it fit. A basic check first says that it does not search the
 * web, and on the trial, that basic checks come with the plans. A plan with no monthly limit
 * says so, and what today's fair-use limit leaves; so does any plan when today's limit is the
 * one that counts. A check on the free trial says that its free question is given once, and
 * that each AI answers with its standard model until a plan lets the person choose.
 */
export function quotaNotice(estimate: QuestionEstimate): CoreMessage[] {
  if (!estimate.included) {
    return [message('visibility.quota.basic-not-in-trial'), ...estimate.options.map(optionMessage)];
  }
  const messages: CoreMessage[] =
    estimate.level === 'basic' ? [message('visibility.level.basic')] : [];
  if (!estimate.open) {
    return [
      ...messages,
      message('visibility.quota.trial-ended'),
      ...estimate.options.map(optionMessage),
    ];
  }
  messages.push(message('visibility.quota.uses', { questions: estimate.counted }));
  if (estimate.counted < estimate.questions) {
    messages.push(
      message('visibility.quota.cached', { cached: estimate.questions - estimate.counted }),
    );
  }
  if (estimate.level === 'basic') {
    messages.push(message('visibility.quota.remaining.today', { remaining: estimate.remaining }));
  } else if (estimate.trial) {
    messages.push(message('visibility.quota.remaining.trial', { remaining: estimate.remaining }));
  } else if (estimate.limit === null) {
    messages.push(message('visibility.quota.unlimited'));
  } else {
    const left = Math.max(0, estimate.limit - estimate.used);
    messages.push(message('visibility.quota.remaining', { remaining: left }));
  }
  const today = estimate.today;
  if (today !== null && (estimate.limit === null || estimate.binding === 'day')) {
    messages.push(
      message('visibility.quota.remaining.day', { remaining: today.remaining, limit: today.limit }),
    );
  }
  if (estimate.trial && estimate.level === 'full') {
    messages.push(message('visibility.trial.once'), message('visibility.trial.models'));
  }
  if (estimate.enough) return [...messages, message('visibility.cost.confirm')];
  return [
    ...messages,
    message('visibility.quota.not-enough'),
    ...estimate.options.map(optionMessage),
  ];
}

/**
 * A daily limit that can stop a check: the budget all free trials share, a subscriber's own
 * fair-use limit, or the whole server's calls.
 */
export type DailyLimitScope = 'trial' | 'subscriber' | 'server';

/**
 * What to show when a daily limit stops a check. Each answers "why can't I?", since people
 * can't tell a limit from a fault in their account: which limit it is and why it exists, that
 * nothing was taken from their questions, and when they can check again, shown in the reader's
 * own time zone.
 *
 * On the free trial: all free trials share a number of questions each day, and today's are used
 * up; the free question is kept, and can be asked when the budget renews; or, when the trial
 * ends before then, it says so instead. Last, what stays open meanwhile.
 *
 * `renews` is when the limit renews and `trialEnds` when the person's trial ends, as ISO 8601
 * timestamps.
 */
export function dailyLimitNotice(
  scope: DailyLimitScope,
  renews: string,
  trialEnds: string | null = null,
): CoreMessage[] {
  if (scope !== 'trial') {
    return [
      message(
        scope === 'server' ? 'visibility.daily-limit.server' : 'visibility.daily-limit.subscriber',
      ),
      message('visibility.daily-limit.renews', { time: dateTime(renews) }),
    ];
  }
  const ends = trialEnds !== null && Date.parse(trialEnds) <= Date.parse(renews) ? trialEnds : null;
  return [
    message('visibility.trial.daily-limit'),
    ends === null
      ? message('visibility.trial.daily-limit.kept', { time: dateTime(renews) })
      : message('visibility.trial.daily-limit.ends', { time: dateTime(ends) }),
    message('visibility.trial.daily-limit.meanwhile'),
  ];
}

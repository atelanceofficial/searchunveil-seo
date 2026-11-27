import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import {
  DEFAULT_PRICING,
  resolvePricing,
  type AnswerProvider,
  type CheckLevel,
} from '@searchunveil/core';
import { MemoryAnswerCache } from './memory-cache.ts';
import { PERPLEXITY_MODELS, PerplexityProvider } from './perplexity.ts';
import {
  combineProviders,
  DEFAULT_VISIBILITY_LIMITS,
  VisibilityService,
  type VisibilityLimits,
} from './service.ts';
import { FileStore } from './store.ts';

/**
 * The AI visibility check's settings, read from the environment. API keys live only there:
 * never in the browser, the skill or the repository.
 *
 *   PERPLEXITY_API_KEY                  turns on Perplexity (the only provider so far)
 *   PERPLEXITY_MODELS                   models offered, cheapest first: sonar, sonar-pro or both
 *   OPENAI_API_KEY, ANTHROPIC_API_KEY,
 *   GEMINI_API_KEY                      reserved for the next providers; not used yet
 *   AI_CALLS_DISABLED=1                 the emergency switch: no AI service is called
 *   VISIBILITY_STORE_FILE               subscribers and usage (data/visibility-store.json)
 *   PRICING_FILE                        a JSON file of plan, trial and quota overrides
 *   VISIBILITY_GLOBAL_DAILY_CALLS       calls the server may make a day (2000)
 *   VISIBILITY_MAX_CALLS_PER_CHECK      the most AI calls one check may make (100)
 *   VISIBILITY_TRIAL_DAILY_QUESTIONS    free-trial questions all trials may use a day (100)
 *   VISIBILITY_CONCURRENCY              calls a check makes at once (4)
 */

export type Environment = Readonly<Record<string, string | undefined>>;

export interface VisibilitySetup {
  /** `null` when no provider key is set: the endpoints then answer 503. */
  readonly service: VisibilityService | null;
  /** What to tell the operator at start-up. Never a key. */
  readonly notes: readonly string[];
}

const NEXT_PROVIDERS = ['OPENAI_API_KEY', 'ANTHROPIC_API_KEY', 'GEMINI_API_KEY'] as const;

export const isSwitchedOn = (value: string | undefined) =>
  /^(1|true|yes|on)$/i.test((value ?? '').trim());

function whole(env: Environment, name: string, fallback: number): number {
  const value = env[name];
  if (value === undefined || value.trim() === '') return fallback;
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1) {
    throw new Error(`${name} must be a whole number, 1 or more.`);
  }
  return number;
}

function list(value: string | undefined): string[] | null {
  const items = (value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item !== '');
  return items.length === 0 ? null : items;
}

export async function visibilityFromEnv(
  env: Environment,
  options: { readonly fetch?: typeof fetch; readonly now?: () => Date; readonly cwd?: string } = {},
): Promise<VisibilitySetup> {
  const notes: string[] = [];
  const providers: AnswerProvider[] = [];
  const levels: Record<string, readonly CheckLevel[]> = {};
  const perplexityKey = env['PERPLEXITY_API_KEY']?.trim() ?? '';
  if (perplexityKey !== '') {
    const models = list(env['PERPLEXITY_MODELS']) ?? PERPLEXITY_MODELS;
    // The plans are priced for the worst case of the models below: no other can be offered.
    const unpriced = models.filter((model) => !PERPLEXITY_MODELS.includes(model));
    if (unpriced.length > 0) {
      throw new Error(
        `PERPLEXITY_MODELS: ${unpriced.join(', ')} can't be offered. The plans are priced for the worst case of ${PERPLEXITY_MODELS.join(' and ')}; another model needs its cost checked against the plans first.`,
      );
    }
    const perplexity = new PerplexityProvider({
      apiKey: perplexityKey,
      models,
      ...(options.fetch === undefined ? {} : { fetch: options.fetch }),
    });
    providers.push(perplexity);
    for (const engine of perplexity.engines) levels[engine.id] = ['full'];
  }
  if ((env['VISIBILITY_SUBSCRIBER_DAILY_CALLS'] ?? '').trim() !== '') {
    notes.push(
      'VISIBILITY_SUBSCRIBER_DAILY_CALLS is no longer used: each plan sets its fair-use limit of questions a day in the pricing (dailyQuestions).',
    );
  }
  for (const name of NEXT_PROVIDERS) {
    if ((env[name] ?? '').trim() !== '')
      notes.push(`${name} is set, but only Perplexity is asked so far.`);
  }
  if (providers.length === 0) {
    return {
      service: null,
      notes: [...notes, 'AI visibility checks are off: no provider key is set.'],
    };
  }

  const pricingFile = env['PRICING_FILE'];
  const pricing =
    pricingFile === undefined || pricingFile.trim() === ''
      ? DEFAULT_PRICING
      : resolvePricing(JSON.parse(await readFile(pricingFile, 'utf8')) as unknown);
  const storePath = resolve(
    options.cwd ?? process.cwd(),
    env['VISIBILITY_STORE_FILE'] ?? 'data/visibility-store.json',
  );
  const limits: VisibilityLimits = {
    globalDailyCalls: whole(
      env,
      'VISIBILITY_GLOBAL_DAILY_CALLS',
      DEFAULT_VISIBILITY_LIMITS.globalDailyCalls,
    ),
    maxCallsPerCheck: whole(
      env,
      'VISIBILITY_MAX_CALLS_PER_CHECK',
      DEFAULT_VISIBILITY_LIMITS.maxCallsPerCheck,
    ),
    trialDailyQuestions: whole(
      env,
      'VISIBILITY_TRIAL_DAILY_QUESTIONS',
      DEFAULT_VISIBILITY_LIMITS.trialDailyQuestions,
    ),
    concurrency: whole(env, 'VISIBILITY_CONCURRENCY', DEFAULT_VISIBILITY_LIMITS.concurrency),
  };
  const provider = combineProviders(providers);
  const service = new VisibilityService({
    provider,
    levels,
    store: await FileStore.open(storePath, options.now),
    cache: new MemoryAnswerCache(),
    pricing,
    limits,
    paused: () => isSwitchedOn(env['AI_CALLS_DISABLED']),
    ...(options.now === undefined ? {} : { now: options.now }),
  });
  notes.push(
    `AI visibility checks are on: ${String(provider.engines.length)} engines; subscribers in ${storePath}.`,
  );
  if (isSwitchedOn(env['AI_CALLS_DISABLED']))
    notes.push('AI_CALLS_DISABLED is on: no AI service will be called.');
  return { service, notes };
}

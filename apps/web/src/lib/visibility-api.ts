import {
  CHECK_LEVELS,
  englishCatalog,
  parseVisibilityRecord,
  PLAN_IDS,
  type AnswerEngine,
  type CheckLevel,
  type CoreMessage,
  type PlanError,
  type PlanErrorCode,
  type PlanField,
  type PlanId,
  type QuestionEstimate,
  type Subscription,
  type VisibilityRecord,
} from '@searchunveil/core';

/**
 * The AI visibility check on SearchUnveil's server (`/api/visibility/*`). Every call carries the
 * person's license key; the server answers in JSON, and refusals carry a reason and, often, a
 * notice to show, as messages to translate.
 */

export interface EngineInfo extends AnswerEngine {
  readonly levels: readonly CheckLevel[];
  /** Whether the server picks it when a plan names no engines: each AI's standard model. */
  readonly default: boolean;
}

export interface QuotaSummary {
  readonly limit: number | null;
  readonly used: number;
  readonly remaining: number | null;
  readonly today: {
    readonly limit: number;
    readonly used: number;
    readonly remaining: number;
  } | null;
  readonly included: boolean;
  readonly open: boolean;
  readonly trialEnds: string | null;
}

export interface Account {
  readonly subscription: Subscription;
  readonly paused: boolean;
  readonly full: QuotaSummary;
  readonly basic: QuotaSummary;
}

export interface Estimate {
  readonly estimate: QuestionEstimate;
  readonly notice: readonly CoreMessage[];
  readonly paused: boolean;
  /** Set when a daily limit stops the check; the notice then says why. */
  readonly blocked: boolean;
}

export interface CheckDone {
  readonly record: VisibilityRecord;
  readonly counted: number;
  readonly remaining: number;
}

export type ApiResult<T> =
  | { readonly ok: true; readonly value: T }
  | {
      readonly ok: false;
      /** The HTTP status; 0 when the server could not be reached. */
      readonly status: number;
      readonly error: string;
      readonly notice: readonly CoreMessage[];
      /** What is wrong with the plan, for `invalid-plan`. */
      readonly errors: readonly PlanError[];
      /** The most calls a check may make, for `check-too-large`. */
      readonly max: number | null;
    };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const count = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null;

const PLAN_FIELDS: readonly PlanField[] = [
  'brand.site',
  'brand.name',
  'brand.aliases',
  'competitors',
  'competitor.site',
  'competitor.name',
  'competitor.aliases',
  'questions',
  'engines',
  'repeats',
  'country',
  'language',
];
const PLAN_ERROR_CODES: readonly PlanErrorCode[] = [
  'required',
  'invalid',
  'too-many',
  'too-long',
  'out-of-range',
  'unknown-engine',
  'same-as-brand',
  'duplicate',
];

/** The plan's errors in a refusal, keeping only those of a known shape. */
export function planErrorsOf(value: unknown): PlanError[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isRecord).flatMap((entry): PlanError[] => {
    const field = PLAN_FIELDS.find((known) => known === entry['field']);
    const code = PLAN_ERROR_CODES.find((known) => known === entry['code']);
    if (field === undefined || code === undefined) return [];
    const index = count(entry['index']);
    const max = count(entry['max']);
    return [
      {
        field,
        code,
        ...(index === null ? {} : { index }),
        ...(max === null ? {} : { max }),
      },
    ];
  });
}

/** The messages of a notice, keeping only those the interface can translate. */
export function messagesOf(value: unknown): CoreMessage[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (entry): entry is CoreMessage =>
      isRecord(entry) &&
      typeof entry['key'] === 'string' &&
      Object.hasOwn(englishCatalog, entry['key']) &&
      (entry['params'] === undefined || isRecord(entry['params'])),
  );
}

export function readEngines(value: unknown): EngineInfo[] {
  const engines = isRecord(value) ? value['engines'] : null;
  if (!Array.isArray(engines)) return [];
  return engines.filter(isRecord).flatMap((engine): EngineInfo[] => {
    const { id, label, family, model } = engine;
    if (typeof id !== 'string' || typeof label !== 'string' || typeof family !== 'string') {
      return [];
    }
    const levels = Array.isArray(engine['levels'])
      ? CHECK_LEVELS.filter((level) => (engine['levels'] as unknown[]).includes(level))
      : (['full'] as CheckLevel[]);
    return [
      {
        id,
        label,
        family,
        ...(typeof model === 'string' ? { model } : {}),
        pricePerCall: null,
        levels,
        default: engine['default'] === true,
      },
    ];
  });
}

function readSummary(value: unknown): QuotaSummary | null {
  if (!isRecord(value)) return null;
  const used = count(value['used']);
  if (used === null) return null;
  const today = value['today'];
  const todayLimit = isRecord(today) ? count(today['limit']) : null;
  const todayUsed = isRecord(today) ? count(today['used']) : null;
  const todayLeft = isRecord(today) ? count(today['remaining']) : null;
  return {
    limit: count(value['limit']),
    used,
    remaining: count(value['remaining']),
    today:
      todayLimit === null || todayUsed === null || todayLeft === null
        ? null
        : { limit: todayLimit, used: todayUsed, remaining: todayLeft },
    included: value['included'] !== false,
    open: value['open'] !== false,
    trialEnds: typeof value['trialEnds'] === 'string' ? value['trialEnds'] : null,
  };
}

export function readAccount(value: unknown): Account | null {
  if (!isRecord(value)) return null;
  const subscription = value['subscription'];
  const full = readSummary(value['full']);
  const basic = readSummary(value['basic']);
  if (!isRecord(subscription) || full === null || basic === null) return null;
  const kind = subscription['kind'];
  const planId = PLAN_IDS.find((id: PlanId) => id === subscription['plan']);
  const sub: Subscription | null =
    kind === 'trial' && typeof subscription['startedAt'] === 'string'
      ? { kind: 'trial', startedAt: subscription['startedAt'] }
      : kind === 'plan' && planId !== undefined
        ? { kind: 'plan', plan: planId }
        : null;
  if (sub === null) return null;
  return { subscription: sub, paused: value['paused'] === true, full, basic };
}

export function readEstimate(value: unknown): Estimate | null {
  if (!isRecord(value) || !isRecord(value['estimate'])) return null;
  const estimate = value['estimate'] as unknown as QuestionEstimate;
  if (typeof estimate.counted !== 'number' || typeof estimate.enough !== 'boolean') return null;
  return {
    estimate,
    notice: messagesOf(value['notice']),
    paused: value['paused'] === true,
    blocked: isRecord(value['dailyLimit']),
  };
}

export function readCheck(value: unknown): CheckDone | null {
  if (!isRecord(value)) return null;
  const parsed = parseVisibilityRecord(JSON.stringify(value['record'] ?? null));
  const counted = count(value['counted']);
  const remaining = count(value['remaining']);
  if (!parsed.ok || counted === null || remaining === null) return null;
  return { record: parsed.value, counted, remaining };
}

/** How many running checks a stop request stopped. */
export function readStopped(value: unknown): number | null {
  return isRecord(value) ? count(value['stopped']) : null;
}

async function call(
  path: string,
  key: string,
  body?: unknown,
  signal?: AbortSignal,
): Promise<ApiResult<unknown>> {
  let response: Response;
  try {
    response = await fetch(`./api/visibility/${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        authorization: `Bearer ${key}`,
        accept: 'application/json',
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      ...(signal === undefined ? {} : { signal }),
    });
  } catch {
    return {
      ok: false,
      status: 0,
      error: signal?.aborted === true ? 'cancelled' : 'offline',
      notice: [],
      errors: [],
      max: null,
    };
  }
  let value: unknown = null;
  try {
    value = await response.json();
  } catch {
    // Not JSON: a proxy's error page, for example.
  }
  if (response.ok) return { ok: true, value };
  const reply = isRecord(value) ? value : {};
  return {
    ok: false,
    status: response.status,
    error: typeof reply['error'] === 'string' ? reply['error'] : 'failed',
    notice: messagesOf(reply['notice']),
    errors: planErrorsOf(reply['errors']),
    max: count(reply['max']),
  };
}

/** A reply of the wrong shape, read as a server failure. */
function shaped<T>(result: ApiResult<unknown>, read: (value: unknown) => T | null): ApiResult<T> {
  if (!result.ok) return result;
  const value = read(result.value);
  return value === null
    ? { ok: false, status: 500, error: 'failed', notice: [], errors: [], max: null }
    : { ok: true, value };
}

export const visibilityApi = {
  engines: async (key: string) => shaped(await call('engines', key), (v) => readEngines(v)),
  account: async (key: string) => shaped(await call('quota', key), readAccount),
  estimate: async (key: string, body: unknown) =>
    shaped(await call('estimate', key, body), readEstimate),
  check: async (key: string, body: unknown, signal?: AbortSignal) =>
    shaped(await call('check', key, body, signal), readCheck),
  /** Asks the server to stop the key's running check: it then answers with what it has. */
  stop: async (key: string) => shaped(await call('stop', key, {}), readStopped),
};

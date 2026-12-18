import {
  createVisibilityRecord,
  createTranslator,
  LOCALES,
  serializeVisibilityRecord,
  type AnswerEngine,
  type RecordedAnswer,
  type VisibilityPlan,
  type VisibilityRecord,
} from '@searchunveil/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  messagesOf,
  planErrorsOf,
  readAccount,
  readCheck,
  readEngines,
  readEstimate,
  readStopped,
} from './visibility-api.ts';
import {
  checkBody,
  csvCell,
  defaultCountry,
  fileStem,
  mostCitedPage,
  ownPresence,
  planProblems,
  readCompetitors,
  readQuestions,
  recordToCsv,
} from './visibility-form.ts';
import { loadCatalogs } from './i18n.tsx';
import { pairedInsights, visibilityRate } from './paired-insights.ts';
import { forgetChecks, HISTORY_LIMIT, keepCheck, loadChecks } from './visibility-history.ts';

const ENGINES: AnswerEngine[] = [
  {
    id: 'claude-haiku-5.5',
    label: 'Claude',
    family: 'anthropic',
    model: 'anthropic/claude-haiku-5.5',
    pricePerCall: null,
  },
  {
    id: 'perplexity-sonar',
    label: 'Perplexity',
    family: 'perplexity',
    model: 'perplexity/sonar',
    pricePerCall: null,
  },
];

const PLAN: VisibilityPlan = {
  brand: { site: 'ornekspor.com', name: 'Örnek Spor' },
  competitors: [{ site: 'rakip.com.tr', name: 'Rakip' }],
  questions: ['en iyi koşu ayakkabısı', 'koşu için "hafif", rahat ayakkabı'],
  engines: ['claude-haiku-5.5', 'perplexity-sonar'],
  repeats: 2,
  country: 'TR',
  language: 'tr',
};

const PROVIDER = {
  id: 'searchunveil',
  label: 'SearchUnveil',
  currency: 'USD',
  chargesFailedCalls: false,
};

const text = (value: string, sources: string[] = []) =>
  ({ ok: true, text: value, sources }) as const;

/**
 * The first question: Claude names the brand on the first try only, and Perplexity cites its site
 * second each time. The second: Claude names the rival, and Perplexity doesn't answer.
 */
const ANSWERS: RecordedAnswer[] = [
  { question: 0, engine: 'claude-haiku-5.5', attempt: 1, answer: text('Örnek Spor öne çıkıyor.') },
  {
    question: 0,
    engine: 'perplexity-sonar',
    attempt: 1,
    answer: text('Şunlara bakın:', ['https://tr.wikipedia.org/', 'https://www.ornekspor.com/kosu']),
  },
  { question: 1, engine: 'claude-haiku-5.5', attempt: 1, answer: text('Rakip iyi.') },
  {
    question: 1,
    engine: 'perplexity-sonar',
    attempt: 1,
    answer: { ok: false, failure: 'timeout' },
  },
  { question: 0, engine: 'claude-haiku-5.5', attempt: 2, answer: text('Birkaç marka var.') },
  {
    question: 0,
    engine: 'perplexity-sonar',
    attempt: 2,
    answer: text('Şunlara bakın:', ['https://tr.wikipedia.org/', 'https://ornekspor.com/']),
  },
  { question: 1, engine: 'claude-haiku-5.5', attempt: 2, answer: text('=Rakip') },
  {
    question: 1,
    engine: 'perplexity-sonar',
    attempt: 2,
    answer: { ok: false, failure: 'unavailable' },
  },
];

function sample(startedAt = '2026-11-28T09:00:00.000Z', site = PLAN.brand.site): VisibilityRecord {
  return createVisibilityRecord({
    plan: { ...PLAN, brand: { ...PLAN.brand, site } },
    provider: PROVIDER,
    engines: ENGINES,
    answers: ANSWERS,
    startedAt,
    finishedAt: startedAt.replace('09:00', '09:01'),
  });
}

describe('shared visibility', () => {
  it('shows fractional rates, signed percentage points and evidence from fresh replies only', async () => {
    const { core, ui } = await loadCatalogs('tr');
    const t = createTranslator('tr', { ...core, ...ui });
    expect(visibilityRate(1 / 8, t)).toBe('%12,5');
    const newRecord = sample('2026-12-10T09:00:00.000Z');
    const changed = {
      ...newRecord,
      answers: newRecord.answers.map((a) => ({ ...a, answer: text('Other.') })),
    };
    const result = pairedInsights(changed, sample(), t);
    if (result.error !== null) throw new Error(result.error);
    expect(result.measures[1]).toMatchObject({
      before: '%33,33',
      after: '%0',
    });
    expect(result.measures[1]?.difference).toBe('-33,33 yüzde puan');
    expect(result.changes[0]?.earlier.evidence.map((e) => e.index)).toEqual([1, 5]);
    expect(result.changes[0]?.later.evidence.map((e) => e.presence)).toEqual(['absent', 'absent']);
    expect(JSON.stringify(result)).not.toMatch(/Şunlara bakın|Other\./);
  });
});

describe('the most cited page in an AI visibility check', () => {
  it('counts a page once per answer and drops fragments, credentials and query parameters', () => {
    const pages = [
      [
        'ornekspor.com/b',
        'www.ornekspor.com/b?ref=2',
        'ornekspor.com/b#top',
        'https://shop.ornekspor.com/a?user=5',
      ],
      ['shop.ornekspor.com/a#intro', 'https://someornekspor.com/b', 'https://key@ornekspor.com/b'],
      ['https://someornekspor.com/b', 'ornekspor.com.example/b', 'https://key@ornekspor.com/b'],
    ];
    const answers = pages.map((urls, question) => ({
      question,
      engine: 'claude-haiku-5.5',
      attempt: 1,
      answer: text('Answer', urls),
    }));
    expect(mostCitedPage({ ...sample(), answers })).toBe('shop.ornekspor.com/a');
    expect(mostCitedPage(sample())).toBe('ornekspor.com/kosu');
  });
  it('keeps unsupported links and source positions out of a basic export', () => {
    const output = recordToCsv({ ...sample(), level: 'basic' });
    expect(output).not.toContain('https://');
    expect(output).not.toContain(',cited,');
    expect(output).toContain(',named,');
  });
  it('omits the page for basic checks, failures, and missing or unrelated sources', () => {
    expect(mostCitedPage({ ...sample(), level: 'basic' })).toBeNull();
    expect(mostCitedPage(sample(undefined, 'other.example'))).toBeNull();
    expect(mostCitedPage(sample(undefined, 'invalid'))).toBeNull();
    expect(mostCitedPage({ ...sample(), answers: [] })).toBeNull();
  });
});

describe('the AI visibility form', () => {
  it('guesses the country from the interface’s language, for every language', () => {
    expect(Object.fromEntries(LOCALES.map((locale) => [locale, defaultCountry(locale)]))).toEqual({
      en: 'US',
      es: 'ES',
      de: 'DE',
      fr: 'FR',
      tr: 'TR',
      'zh-CN': 'CN',
      ar: 'SA',
    });
  });

  it('reads one question a line, and competitors as a site with an optional name', () => {
    expect(readQuestions('  en iyi koşu ayakkabısı \r\n\n\nkoşu çorabı\n  ')).toEqual([
      'en iyi koşu ayakkabısı',
      'koşu çorabı',
    ]);
    expect(readCompetitors('rakip.com.tr, Rakip, A.Ş.\nbaska.com\n\n')).toEqual([
      { site: 'rakip.com.tr', name: 'Rakip, A.Ş.' },
      { site: 'baska.com', name: '' },
    ]);
  });

  it('sends the plan, the level and, only once given, the questions agreed to', () => {
    const values = {
      site: ' ornekspor.com ',
      brand: ' Örnek Spor ',
      competitors: 'rakip.com.tr, Rakip',
      questions: 'bir\niki',
      engines: ['claude-haiku-5.5'],
      repeats: 2,
      country: ' tr ',
      language: ' tr ',
      level: 'full' as const,
    };
    const body = checkBody(values);
    expect(body).toEqual({
      plan: {
        brand: { site: 'ornekspor.com', name: 'Örnek Spor' },
        competitors: [{ site: 'rakip.com.tr', name: 'Rakip' }],
        questions: ['bir', 'iki'],
        engines: ['claude-haiku-5.5'],
        repeats: 2,
        country: 'TR',
        language: 'tr',
      },
      level: 'full',
    });
    expect(checkBody(values, 4)).toEqual({ ...body, agreedQuestions: 4 });
  });
});

describe('what makes a check unusable', () => {
  it('becomes a message for each problem, and the fields to mark', () => {
    const { fields, problems } = planProblems([
      { field: 'brand.site', code: 'invalid' },
      { field: 'questions', code: 'too-long', index: 2, max: 300 },
      { field: 'competitor.site', code: 'same-as-brand', index: 1 },
      { field: 'competitor.site', code: 'duplicate', index: 3 },
      { field: 'engines', code: 'required' },
      { field: 'engines', code: 'unknown-engine', index: 1 },
      { field: 'country', code: 'invalid' },
      { field: 'repeats', code: 'out-of-range', max: 5 },
    ]);
    expect(fields).toEqual([
      'brand.site',
      'questions',
      'competitor.site',
      'engines',
      'country',
      'repeats',
    ]);
    expect(problems).toEqual([
      { key: 'ui.visibility.problem.site', params: {} },
      { key: 'ui.visibility.problem.questions.too-long', params: { index: 2, max: 300 } },
      { key: 'ui.visibility.problem.competitor', params: { code: 'same-as-brand', index: 1 } },
      { key: 'ui.visibility.problem.competitor', params: { code: 'duplicate', index: 3 } },
      // Two problems with the AIs make one message.
      { key: 'ui.visibility.problem.engines', params: {} },
      { key: 'ui.visibility.problem.country', params: {} },
      { key: 'ui.visibility.invalid', params: {} },
    ]);
  });

  it('reads the plan’s errors in a refusal, keeping only those of a known shape', () => {
    expect(
      planErrorsOf([
        { field: 'engines', code: 'required' },
        { field: 'questions', code: 'too-many', max: 50, index: 'x' },
        { field: 'colour', code: 'required' },
        { field: 'language', code: 'mystery' },
        'engines',
      ]),
    ).toEqual([
      { field: 'engines', code: 'required' },
      { field: 'questions', code: 'too-many', max: 50 },
    ]);
    expect(planErrorsOf(null)).toEqual([]);
  });
});

describe('a finished check', () => {
  it('becomes one CSV row a call, each answer matched on its own', () => {
    const lines = recordToCsv(sample()).split('\r\n');
    expect(lines).toEqual([
      'question,ai,model,attempt,answered,failure,Örnek Spor,Rakip,place,sources',
      'en iyi koşu ayakkabısı,Claude,anthropic/claude-haiku-5.5,1,yes,,named,absent,,',
      'en iyi koşu ayakkabısı,Perplexity,perplexity/sonar,1,yes,,cited,absent,2,https://tr.wikipedia.org/ https://www.ornekspor.com/kosu',
      '"koşu için ""hafif"", rahat ayakkabı",Claude,anthropic/claude-haiku-5.5,1,yes,,absent,named,,',
      '"koşu için ""hafif"", rahat ayakkabı",Perplexity,perplexity/sonar,1,no,timeout,,,,',
      // The second try is read for itself, not for what the first one found.
      'en iyi koşu ayakkabısı,Claude,anthropic/claude-haiku-5.5,2,yes,,absent,absent,,',
      'en iyi koşu ayakkabısı,Perplexity,perplexity/sonar,2,yes,,cited,absent,2,https://tr.wikipedia.org/ https://ornekspor.com/',
      '"koşu için ""hafif"", rahat ayakkabı",Claude,anthropic/claude-haiku-5.5,2,yes,,absent,named,,',
      '"koşu için ""hafif"", rahat ayakkabı",Perplexity,perplexity/sonar,2,no,unavailable,,,,',
      '',
    ]);
  });

  it('keeps spreadsheets from reading a cell as a formula', () => {
    expect(['=1+1', '+90 555', '-5', '@SUM(A1)', '\tx', 'plain'].map(csvCell)).toEqual([
      "'=1+1",
      "'+90 555",
      "'-5",
      "'@SUM(A1)",
      "'\tx",
      'plain',
    ]);
    expect(csvCell(-5)).toBe('-5');
    expect(csvCell('=a,"b"')).toBe('"\'=a,""b"""');
  });

  it('says how often the brand appeared, and names its files after the site and day', () => {
    // Six answers: named once and cited twice.
    expect(ownPresence(sample())).toBeCloseTo(3 / 6);
    expect(fileStem(sample())).toBe('searchunveil-visibility-ornekspor.com-2026-11-28');
    expect(fileStem(sample('2026-11-29T09:00:00.000Z', 'https://örnek spor/'))).toBe(
      'searchunveil-visibility-örnek-spor-2026-11-29',
    );
  });
});

describe('the server’s replies', () => {
  it('keep only notices the interface can translate', () => {
    expect(
      messagesOf([
        { key: 'visibility.paused' },
        { key: 'visibility.quota.uses', params: { questions: 2 } },
        { key: 'no.such.message' },
        { key: 'visibility.quota.uses', params: 'two' },
        'visibility.paused',
      ]),
    ).toEqual([
      { key: 'visibility.paused' },
      { key: 'visibility.quota.uses', params: { questions: 2 } },
    ]);
    expect(messagesOf({ key: 'visibility.paused' })).toEqual([]);
  });

  it('read the engines, dropping any of the wrong shape', () => {
    expect(
      readEngines({
        engines: [
          {
            id: 'claude-haiku-5.5',
            label: 'Claude',
            family: 'anthropic',
            model: 'anthropic/claude-haiku-5.5',
            levels: ['basic', 'full', 'deep'],
            default: true,
          },
          { id: 'perplexity-sonar', label: 'Perplexity', family: 'perplexity' },
          { id: 7, label: 'Broken', family: 'x' },
          'gemini',
        ],
      }),
    ).toEqual([
      {
        id: 'claude-haiku-5.5',
        label: 'Claude',
        family: 'anthropic',
        model: 'anthropic/claude-haiku-5.5',
        pricePerCall: null,
        levels: ['basic', 'full'],
        default: true,
      },
      {
        id: 'perplexity-sonar',
        label: 'Perplexity',
        family: 'perplexity',
        pricePerCall: null,
        levels: ['full'],
        default: false,
      },
    ]);
    expect(readEngines(null)).toEqual([]);
  });

  it('read an account, and refuse a plan the interface doesn’t know', () => {
    const summary = {
      limit: 25,
      used: 3,
      remaining: 22,
      today: { limit: 100, used: 3, remaining: 97 },
      included: true,
      open: true,
      trialEnds: null,
    };
    const plan = {
      subscription: { kind: 'plan', plan: 'pro' },
      paused: false,
      full: summary,
      basic: { ...summary, today: null },
    };
    expect(readAccount(plan)).toEqual({
      subscription: { kind: 'plan', plan: 'pro' },
      paused: false,
      full: summary,
      basic: { ...summary, today: null },
    });
    const unlimited = readAccount({
      ...plan,
      subscription: { kind: 'plan', plan: 'unlimited' },
      full: { ...summary, limit: null, remaining: null },
    });
    expect([unlimited?.full.limit, unlimited?.full.remaining]).toEqual([null, null]);
    const trial = readAccount({
      ...plan,
      subscription: { kind: 'trial', startedAt: '2026-11-20T10:00:00.000Z' },
      basic: { ...summary, included: false, limit: 0, remaining: 0 },
      paused: true,
    });
    expect(trial?.subscription).toEqual({ kind: 'trial', startedAt: '2026-11-20T10:00:00.000Z' });
    expect([trial?.basic.included, trial?.paused]).toEqual([false, true]);
    expect(readAccount({ ...plan, subscription: { kind: 'plan', plan: 'gold' } })).toBeNull();
    expect(readAccount({ ...plan, full: { used: 'three' } })).toBeNull();
    expect(readAccount([])).toBeNull();
  });

  it('read an estimate, and whether a daily limit stops it', () => {
    const estimate = { counted: 2, enough: true };
    expect(
      readEstimate({
        estimate,
        notice: [{ key: 'visibility.quota.uses', params: { questions: 2 } }],
        paused: false,
        dailyLimit: null,
      }),
    ).toEqual({
      estimate,
      notice: [{ key: 'visibility.quota.uses', params: { questions: 2 } }],
      paused: false,
      blocked: false,
    });
    expect(
      readEstimate({ estimate, notice: [], dailyLimit: { scope: 'trial', renews: 'x' } })?.blocked,
    ).toBe(true);
    expect(readEstimate({ estimate: { counted: '2', enough: true } })).toBeNull();
    expect(readEstimate({})).toBeNull();
  });

  it('read a finished check, and how many checks a stop stopped', () => {
    const record = sample();
    const done = readCheck({
      record: JSON.parse(serializeVisibilityRecord(record)) as unknown,
      counted: 2,
      remaining: 23,
    });
    expect(done?.counted).toBe(2);
    expect(done?.remaining).toBe(23);
    expect(done?.record.answers).toHaveLength(ANSWERS.length);
    expect(readCheck({ record: { format: 'other' }, counted: 2, remaining: 23 })).toBeNull();
    expect(
      readCheck({ record: JSON.parse(serializeVisibilityRecord(record)) as unknown }),
    ).toBeNull();
    expect(readStopped({ stopped: 1 })).toBe(1);
    expect(readStopped({ stopped: 'one' })).toBeNull();
  });
});

describe('earlier checks on this device', () => {
  let saved: Map<string, string>;
  let room: number;

  beforeEach(() => {
    saved = new Map();
    room = Number.POSITIVE_INFINITY;
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (name: string) => saved.get(name) ?? null,
        setItem: (name: string, value: string) => {
          if (value.length > room) throw new DOMException('Full', 'QuotaExceededError');
          saved.set(name, value);
        },
        removeItem: (name: string) => {
          saved.delete(name);
        },
      },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('keep the latest checks, up to the limit', () => {
    expect(loadChecks()).toEqual([]);
    for (let day = 1; day <= HISTORY_LIMIT + 2; day++) {
      keepCheck(sample(`2026-11-${String(day).padStart(2, '0')}T09:00:00.000Z`));
    }
    const kept = loadChecks();
    expect(kept).toHaveLength(HISTORY_LIMIT);
    expect(kept[0]?.startedAt).toBe('2026-11-03T09:00:00.000Z');
    expect(kept.at(-1)?.startedAt).toBe('2026-11-12T09:00:00.000Z');
    forgetChecks();
    expect(loadChecks()).toEqual([]);
  });

  it('let the oldest go when there is no room, but never for a check that can’t be kept', () => {
    keepCheck(sample('2026-11-01T09:00:00.000Z'));
    room = serializeVisibilityRecord(sample()).length + 2;
    const kept = keepCheck(sample('2026-11-02T09:00:00.000Z'));
    expect(kept.map((record) => record.startedAt)).toEqual(['2026-11-02T09:00:00.000Z']);
    expect(loadChecks()).toEqual(kept);
    // Too large to keep even alone: it isn't kept, and the earlier check stays.
    room = 10;
    const after = keepCheck(sample('2026-11-03T09:00:00.000Z'));
    expect(after.map((record) => record.startedAt)).toEqual(['2026-11-02T09:00:00.000Z']);
    expect(loadChecks()).toEqual(after);
  });

  it('ignore what isn’t a list of checks', () => {
    saved.set('searchunveil:v1:visibility-records', '{not json');
    expect(loadChecks()).toEqual([]);
    saved.set('searchunveil:v1:visibility-records', '{"a":1}');
    expect(loadChecks()).toEqual([]);
    saved.set(
      'searchunveil:v1:visibility-records',
      `[${serializeVisibilityRecord(sample())},{"format":"other"}]`,
    );
    expect(loadChecks()).toHaveLength(1);
  });
});

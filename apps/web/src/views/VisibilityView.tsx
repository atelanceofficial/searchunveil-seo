import { hasPrivateInput } from '../lib/private-input.ts';
import { LiveSearchLink } from '../components/LiveSearchLink.tsx';
import { AnswerInspector } from '../components/AnswerInspector.tsx';
import { SavedVisibility } from '../components/SavedVisibility.tsx';
import { Icon } from '../components/Icon.tsx';
import {
  dateTime,
  DEFAULT_PRICING,
  message,
  percent,
  serializeVisibilityRecord,
  validatePlan,
  type CheckLevel,
  type PlanField,
  type VisibilityRecord,
} from '@searchunveil/core';
import { useEffect, useId, useMemo, useState } from 'preact/hooks';
import { DataTable } from '../components/DataTable.tsx';
import { PageHeading } from '../components/PageHeading.tsx';
import { PlanFinder } from '../components/PlanFinder.tsx';
import { PlansTable } from '../components/PlansTable.tsx';
import { RESULTS_HEADING_ID, VisibilityReport } from '../components/VisibilityReport.tsx';
import { VisibilityExample } from '../components/VisibilityExample.tsx';
import { WrappingSelect } from '../components/WrappingSelect.tsx';
import { VisibilityTrend } from '../components/VisibilityTrend.tsx';
import { downloadText } from '../lib/download.ts';
import { useI18n, type AppTranslator } from '../lib/i18n.tsx';
import { href } from '../lib/router.ts';
import { SERVER_BUILD, serverHealth } from '../lib/server-api.ts';
import { readStored, removeStored, writeStored } from '../lib/storage.ts';
import {
  visibilityApi,
  type Account,
  type ApiResult,
  type EngineInfo,
  type Estimate,
} from '../lib/visibility-api.ts';
import {
  checkBody,
  defaultCountry,
  fileStem,
  ownPresence,
  planProblems,
  recordToCsv,
  type FormValues,
} from '../lib/visibility-form.ts';
import { keepCheck, loadChecks } from '../lib/visibility-history.ts';

type Stage =
  | { readonly kind: 'form' }
  | { readonly kind: 'estimating' }
  | { readonly kind: 'estimated'; readonly estimate: Estimate; readonly values: FormValues }
  | { readonly kind: 'running'; readonly stopping: boolean };

type Refusal = Extract<ApiResult<unknown>, { ok: false }>;

/**
 * Why a request was refused, in the person's language. `callsPerQuestion` (the AIs times the
 * repeats) turns the server's limit on calls into the questions a check can hold.
 */
function problemOf(t: AppTranslator, result: Refusal, callsPerQuestion = 0): string[] {
  if (result.notice.length > 0) return result.notice.map((entry) => t.message(entry));
  if (result.status === 401) return [t.message(message('visibility.license.invalid'))];
  if (result.errors.length > 0) {
    return planProblems(result.errors).problems.map(({ key, params }) => t.t(key, params));
  }
  if (['invalid-plan', 'invalid-level', 'level-unavailable'].includes(result.error)) {
    return [t.t('ui.visibility.invalid')];
  }
  if (result.error === 'check-too-large') {
    const questions =
      result.max === null || callsPerQuestion < 1 ? 0 : Math.floor(result.max / callsPerQuestion);
    return [
      questions >= 1
        ? t.t('ui.visibility.too-large.questions', { questions })
        : t.t('ui.visibility.too-large'),
    ];
  }
  if (result.error === 'paused') return [t.message(message('visibility.paused'))];
  const reason =
    result.status === 0
      ? 'offline'
      : result.status === 429
        ? 'busy'
        : result.status === 503
          ? 'unavailable'
          : 'other';
  return [t.t('ui.visibility.error', { reason })];
}

/**
 * The AIs a server offers, in its order, each with the models that answer at `level` and the
 * standard one, which the free trial always uses.
 */
function familiesOf(engines: readonly EngineInfo[], level: CheckLevel) {
  const families = new Map<string, EngineInfo[]>();
  for (const engine of engines) {
    if (!engine.levels.includes(level)) continue;
    families.set(engine.family, [...(families.get(engine.family) ?? []), engine]);
  }
  return [...families.entries()].flatMap(([family, options]) => {
    const standard = options.find((option) => option.default) ?? options[0];
    return standard === undefined ? [] : [{ family, options, standard }];
  });
}

/** The field of the form each part of the plan comes from. */
const FIELD_INPUT: Readonly<Record<PlanField, string>> = {
  'brand.site': 'site',
  'brand.name': 'brand',
  'brand.aliases': 'brand',
  competitors: 'competitors',
  'competitor.site': 'competitors',
  'competitor.name': 'competitors',
  'competitor.aliases': 'competitors',
  questions: 'questions',
  engines: 'engines',
  repeats: 'repeats',
  country: 'country',
  language: 'language',
};

/** Moves to a check's results once they are on the page, for keyboards and screen readers. */
function focusResults(): void {
  requestAnimationFrame(() => {
    document.getElementById(RESULTS_HEADING_ID)?.focus();
  });
}

export function VisibilityView() {
  const { t, locale } = useI18n();
  const id = useId();
  const [key, setKey] = useState<string | null>(() =>
    SERVER_BUILD ? readStored('visibility-key') : null,
  );
  const [connection, setConnection] = useState<'checking' | 'available' | 'disabled' | 'unknown'>(
    SERVER_BUILD ? 'checking' : 'disabled',
  );
  const [attempt, retry] = useState(0);
  const live = connection === 'available';
  const [localDraft, keepDraft] = useState(false);
  useEffect(() => {
    if (!SERVER_BUILD) return;
    let current = true;
    void serverHealth(attempt > 0).then((status) => {
      if (current)
        setConnection(!status ? 'unknown' : status.visibility ? 'available' : 'disabled');
    });
    return () => {
      current = false;
    };
  }, [attempt]);
  const [draftKey, setDraftKey] = useState('');
  const [remember, setRemember] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [keyProblem, setKeyProblem] = useState<'save' | 'remove' | null>(null);
  const [account, setAccount] = useState<Account | null>(null);
  const [engines, setEngines] = useState<EngineInfo[]>([]);
  const [problem, setProblem] = useState<string[] | null>(null);
  const [stage, setStage] = useState<Stage>({ kind: 'form' });
  const [history, setHistory] = useState<VisibilityRecord[]>(loadChecks);
  const [shown, setShown] = useState<VisibilityRecord | null>(null);
  // The fields of the form that make the check's plan unusable.
  const [invalid, setInvalid] = useState<ReadonlySet<string>>(new Set());

  const [site, setSite] = useState('');
  const [brand, setBrand] = useState('');
  const [competitors, setCompetitors] = useState('');
  const [questions, setQuestions] = useState('');
  const [level, setLevel] = useState<CheckLevel>('full');
  const [asked, setAsked] = useState<Record<string, boolean>>({});
  const [models, setModels] = useState<Record<string, string>>({});
  const [country, setCountry] = useState(() => defaultCountry(locale));
  const [language, setLanguage] = useState<string>(locale);
  const [repeats, setRepeats] = useState(1);

  const trial = account?.subscription.kind === 'trial';
  const families = useMemo(() => familiesOf(engines, level), [engines, level]);

  // A new key, or one remembered from before: whose it is, and what the server offers. Only a
  // new key asks again; the translator merely words an error.
  useEffect(() => {
    if (!live || key === null) return;
    let current = true;
    void Promise.all([visibilityApi.account(key), visibilityApi.engines(key)]).then(
      ([accountReply, enginesReply]) => {
        if (!current) return;
        if (
          (!accountReply.ok && accountReply.error === 'not-configured') ||
          (!enginesReply.ok && enginesReply.error === 'not-configured')
        ) {
          setConnection('disabled');
          return;
        }
        if (!accountReply.ok) {
          setProblem(problemOf(t, accountReply));
          if (accountReply.status === 401) {
            setKey(null);
            setRemember(false);
            if (!removeStored('visibility-key')) setKeyProblem('remove');
          }
          return;
        }
        setAccount(accountReply.value);
        if (enginesReply.ok) setEngines(enginesReply.value);
        else setProblem(problemOf(t, enginesReply));
      },
    );
    return () => {
      current = false;
    };
  }, [key, live]);

  // Each AI is asked, with its standard model, until the person chooses otherwise; their choices
  // stay when they switch between full and basic checks, wherever they still apply.
  useEffect(() => {
    setAsked((current) =>
      Object.fromEntries(families.map(({ family }) => [family, current[family] ?? true])),
    );
    setModels((current) =>
      Object.fromEntries(
        families.map(({ family, options, standard }) => {
          const chosen = current[family];
          return [
            family,
            chosen !== undefined && options.some((option) => option.id === chosen)
              ? chosen
              : standard.id,
          ];
        }),
      ),
    );
  }, [families]);

  const values = (): FormValues => ({
    site,
    brand,
    competitors,
    questions,
    engines: families
      .filter(({ family }) => asked[family] === true)
      .map(({ family, standard }) => (trial ? standard.id : (models[family] ?? standard.id))),
    repeats,
    country,
    language,
    level,
  });

  const refreshAccount = async (active: string) => {
    const reply = await visibilityApi.account(active);
    if (reply.ok) setAccount(reply.value);
  };

  /** Marks the fields a plan's errors point to, and moves to the first. */
  const markInvalid = (fields: readonly PlanField[]) => {
    const marked = new Set(fields.map((field) => FIELD_INPUT[field]));
    setInvalid(marked);
    const first = ['site', 'brand', 'questions', 'competitors', 'engines', 'country', 'language']
      .filter((name) => marked.has(name))
      .map((name) =>
        name === 'engines'
          ? document.querySelector<HTMLElement>(`#${CSS.escape(`${id}-engines`)} input`)
          : document.getElementById(`${id}-${name}`),
      )[0];
    requestAnimationFrame(() => first?.focus());
  };

  const estimate = async () => {
    if (key === null) return;
    const form = values();
    const body = checkBody(form);
    setProblem(null);
    // What the page can tell by itself is said at once, without asking the server.
    const errors = validatePlan(body.plan, engines);
    if (errors.length > 0) {
      const { fields, problems } = planProblems(errors);
      setProblem(problems.map(({ key: text, params }) => t.t(text, params)));
      markInvalid(fields);
      return;
    }
    const privateFields: PlanField[] = [];
    if (hasPrivateInput(form.site)) privateFields.push('brand.site');
    if (hasPrivateInput(form.brand)) privateFields.push('brand.name');
    if (body.plan.questions.some(hasPrivateInput)) privateFields.push('questions');
    if (hasPrivateInput(form.competitors)) privateFields.push('competitors');
    if (privateFields.length) {
      setProblem([t.t('ui.privacy.private-input')]);
      markInvalid(privateFields);
      return;
    }
    setInvalid(new Set());
    setStage({ kind: 'estimating' });
    const reply = await visibilityApi.estimate(key, body);
    if (!reply.ok) {
      setProblem(problemOf(t, reply, form.engines.length * form.repeats));
      if (reply.errors.length > 0) markInvalid(planProblems(reply.errors).fields);
      setStage({ kind: 'form' });
      return;
    }
    setStage({ kind: 'estimated', estimate: reply.value, values: form });
  };

  // A stopped check still returns answers already received. A late result must never
  // put private data back into storage after someone leaves or clears the page.
  const run = async (form: FormValues, agreed: number) => {
    if (key === null) return;
    setProblem(null);
    setStage({ kind: 'running', stopping: false });
    const reply = await visibilityApi.check(key, checkBody(form, agreed));
    setStage({ kind: 'form' });
    void refreshAccount(key);
    if (!reply.ok) {
      setProblem(problemOf(t, reply, form.engines.length * form.repeats));
      return;
    }
    setSaveFailed(false);
    setShown(reply.value.record);
    focusResults();
  };

  const stop = async () => {
    if (key === null) return;
    setStage({ kind: 'running', stopping: true });
    const reply = await visibilityApi.stop(key);
    if (!reply.ok) {
      setProblem(problemOf(t, reply));
      setStage((current) =>
        current.kind === 'running' ? { kind: 'running', stopping: false } : current,
      );
    }
  };

  const plan =
    account === null || account.subscription.kind === 'trial'
      ? null
      : DEFAULT_PRICING.plans[account.subscription.plan];
  const locked = stage.kind !== 'form';
  const runnable =
    stage.kind === 'estimated' &&
    stage.estimate.estimate.enough &&
    !stage.estimate.blocked &&
    !stage.estimate.paused;

  return (
    <>
      {SERVER_BUILD ? (
        <PageHeading
          photo="city"
          online={live}
          lead={t.t('ui.visibility.lead')}
          note={t.t(live ? 'ui.visibility.note' : 'ui.app.local')}
        >
          {t.t('ui.nav.visibility')}
        </PageHeading>
      ) : (
        <VisibilityExample plansId={id + '-plans'} />
      )}

      {SERVER_BUILD && live && (
        <div class="actions live-connected">
          <LiveSearchLink />
          <a href={href('privacy')} target="_blank" rel="noopener noreferrer">
            {t.t('ui.nav.privacy')}
          </a>
        </div>
      )}
      {SERVER_BUILD && !live && (
        <div class="panel ai-connection">
          <p role="status">
            {t.t(
              connection === 'checking'
                ? 'ui.app.loading'
                : connection === 'unknown'
                  ? 'ui.trial.unknown'
                  : 'ui.live.compare',
            )}
          </p>
          <div class="actions">
            <LiveSearchLink />
            <a class="button" href={href('ai-check')}>
              <Icon name="demo" />
              {t.t('ui.trial.open')}
            </a>
            {connection !== 'checking' && (
              <button
                type="button"
                class="button"
                onClick={() => {
                  setConnection('checking');
                  retry((n) => n + 1);
                }}
              >
                {t.t('ui.trial.retry')}
              </button>
            )}
          </div>
        </div>
      )}
      {!SERVER_BUILD ? (
        <>
          <AnswerInspector />
          <SavedVisibility />
        </>
      ) : !live || key === null || localDraft ? (
        <details
          class="panel local-tools"
          open={!live || localDraft}
          onInput={() => {
            keepDraft(true);
          }}
        >
          <summary>{t.t('ui.inspect.title')}</summary>
          <AnswerInspector />
          <SavedVisibility />
        </details>
      ) : null}

      {!live ? null : key === null ? (
        <form
          class="panel form"
          onSubmit={(event) => {
            event.preventDefault();
            const value = draftKey.trim();
            if (value === '') return;
            setProblem(null);
            setKeyProblem(remember && !writeStored('visibility-key', value) ? 'save' : null);
            setKey(value);
            setDraftKey('');
          }}
        >
          <div class="field">
            <label for={`${id}-key`}>{t.t('ui.visibility.key')}</label>
            <p id={`${id}-key-hint`} class="hint">
              {t.t('ui.visibility.key.hint')}{' '}
              <a href={href('privacy')} target="_blank" rel="noopener noreferrer">
                {t.t('ui.nav.privacy')}
              </a>
            </p>
            <input
              id={`${id}-key`}
              type="password"
              autoComplete="off"
              spellcheck={false}
              dir="ltr"
              required
              aria-describedby={`${id}-key-hint`}
              value={draftKey}
              onInput={(event) => {
                setDraftKey(event.currentTarget.value);
              }}
            />
          </div>
          <label class="check">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => {
                setRemember(event.currentTarget.checked);
              }}
            />
            {t.t('ui.visibility.key.remember')}
          </label>
          <div class="actions">
            <button type="submit" class="button button--primary">
              {t.t('ui.visibility.key.use')}
            </button>
          </div>
        </form>
      ) : (
        <section class="panel visibility-account" aria-label={t.t('ui.visibility.key')}>
          {account === null ? (
            <p class="progress" role="status">
              {t.t('ui.visibility.loading')}
            </p>
          ) : (
            <ul class="visibility-account__facts" role="list">
              <li>
                {t.t('ui.visibility.account.plan', {
                  plan: t.message(message('plan.name', { plan: plan?.id ?? 'trial' })),
                })}
              </li>
              <li>
                {trial && !account.full.open && account.full.trialEnds !== null
                  ? t.t('ui.visibility.account.trial-ended', {
                      time: dateTime(account.full.trialEnds),
                    })
                  : trial
                    ? t.message(
                        message('visibility.quota.remaining.trial', {
                          remaining: account.full.remaining ?? 0,
                        }),
                      )
                    : account.full.remaining === null
                      ? t.message(message('visibility.quota.unlimited'))
                      : t.t('ui.visibility.account.month', { remaining: account.full.remaining })}
              </li>
              {account.full.today === null ||
              (account.full.remaining !== null &&
                account.full.today.remaining >= account.full.remaining) ? null : (
                // Today's limit only when it, not the month, is what stops a check.
                <li>
                  {t.message(
                    message('visibility.quota.remaining.day', {
                      remaining: account.full.today.remaining,
                      limit: account.full.today.limit,
                    }),
                  )}
                </li>
              )}
              {account.full.trialEnds === null || !account.full.open ? null : (
                <li>
                  {t.t('ui.visibility.account.trial-ends', {
                    time: dateTime(account.full.trialEnds),
                  })}
                </li>
              )}
              {account.paused ? <li>{t.message(message('visibility.paused'))}</li> : null}
            </ul>
          )}
          <div class="actions">
            <button
              type="button"
              class="button button--small"
              disabled={stage.kind === 'running'}
              onClick={() => {
                setKeyProblem(removeStored('visibility-key') ? null : 'remove');
                setRemember(false);
                setKey(null);
                setAccount(null);
                setEngines([]);
                setProblem(null);
                setStage({ kind: 'form' });
              }}
            >
              {t.t('ui.visibility.key.forget')}
            </button>
          </div>
        </section>
      )}

      {keyProblem && (
        <p class="field-error" role="alert">
          {t.t(keyProblem === 'save' ? 'ui.visibility.key.unsaved' : 'ui.privacy.failed')}
        </p>
      )}
      {problem === null ? null : (
        <div class="alert" role="alert">
          {problem.map((line, index) => (
            <p key={index}>{line}</p>
          ))}
        </div>
      )}

      {live && key !== null && account !== null ? (
        // The page checks the plan itself, so every problem is listed at once, in the person's
        // language, rather than one at a time in the browser's.
        <form
          class="panel form visibility-form"
          noValidate
          aria-busy={stage.kind === 'estimating' || stage.kind === 'running'}
          onSubmit={(event) => {
            event.preventDefault();
            if (stage.kind === 'form') void estimate();
          }}
        >
          <fieldset class="form-grid visibility-form__fields" role="none" disabled={locked}>
            <div class="field">
              <label for={`${id}-site`}>{t.t('ui.visibility.site')}</label>
              <p id={`${id}-site-hint`} class="hint">
                {t.t('ui.visibility.site.hint')}
              </p>
              <input
                id={`${id}-site`}
                aria-invalid={invalid.has('site') ? 'true' : undefined}
                type="text"
                inputMode="url"
                dir="ltr"
                autoCapitalize="none"
                spellcheck={false}
                required
                aria-describedby={`${id}-site-hint`}
                value={site}
                onInput={(event) => {
                  setSite(event.currentTarget.value);
                }}
              />
            </div>
            <div class="field">
              <label for={`${id}-brand`}>
                {t.t('ui.visibility.brand')}{' '}
                <span class="optional">({t.t('ui.mentions.optional')})</span>
              </label>
              <p id={`${id}-brand-hint`} class="hint">
                {t.t('ui.visibility.brand.hint')}
              </p>
              <input
                id={`${id}-brand`}
                aria-invalid={invalid.has('brand') ? 'true' : undefined}
                type="text"
                dir="auto"
                aria-describedby={`${id}-brand-hint`}
                value={brand}
                onInput={(event) => {
                  setBrand(event.currentTarget.value);
                }}
              />
            </div>
            <div class="field field--wide">
              <label for={`${id}-questions`}>{t.t('ui.visibility.questions')}</label>
              <p id={`${id}-questions-hint`} class="hint">
                {t.t('ui.visibility.questions.hint')}
              </p>
              <textarea
                id={`${id}-questions`}
                aria-invalid={invalid.has('questions') ? 'true' : undefined}
                rows={6}
                dir="auto"
                required
                aria-describedby={`${id}-questions-hint`}
                value={questions}
                onInput={(event) => {
                  setQuestions(event.currentTarget.value);
                }}
              />
            </div>
            <div class="field field--wide">
              <label for={`${id}-competitors`}>
                {t.t('ui.visibility.competitors')}{' '}
                <span class="optional">({t.t('ui.mentions.optional')})</span>
              </label>
              <p id={`${id}-competitors-hint`} class="hint">
                {t.t('ui.visibility.competitors.hint')}
              </p>
              <textarea
                id={`${id}-competitors`}
                aria-invalid={invalid.has('competitors') ? 'true' : undefined}
                rows={3}
                dir="ltr"
                spellcheck={false}
                aria-describedby={`${id}-competitors-hint`}
                value={competitors}
                onInput={(event) => {
                  setCompetitors(event.currentTarget.value);
                }}
              />
            </div>

            <fieldset class="field field--wide choice visibility-level">
              <legend>{t.t('ui.visibility.level')}</legend>
              {(['full', 'basic'] as const).map((option) => (
                <label key={option} class="choice__option">
                  <input
                    type="radio"
                    name={`${id}-level`}
                    value={option}
                    checked={level === option}
                    disabled={option === 'basic' && !account.basic.included}
                    onChange={() => {
                      setLevel(option);
                    }}
                  />
                  {t.message(
                    message(option === 'full' ? 'visibility.level.full' : 'visibility.level.basic'),
                  )}
                </label>
              ))}
              {account.basic.included ? null : (
                <p class="hint visibility-level__note">{t.t('ui.visibility.level.trial')}</p>
              )}
            </fieldset>

            <fieldset
              id={`${id}-engines`}
              class="field field--wide visibility-engines"
              aria-invalid={invalid.has('engines') ? 'true' : undefined}
            >
              <legend>{t.t('ui.visibility.engines')}</legend>
              {trial ? <p class="hint">{t.message(message('visibility.trial.models'))}</p> : null}
              {families.map(({ family, options, standard }) => (
                <div key={family} class="visibility-engine">
                  <label class="check">
                    <input
                      type="checkbox"
                      checked={asked[family] === true}
                      onChange={(event) => {
                        const on = event.currentTarget.checked;
                        setAsked((current) => ({ ...current, [family]: on }));
                      }}
                    />
                    {standard.label}
                  </label>
                  {trial || options.length < 2 ? null : (
                    <label class="visibility-engine__model">
                      <span class="visually-hidden">
                        {t.t('ui.visibility.model', { ai: standard.label })}
                      </span>
                      <WrappingSelect
                        value={models[family] ?? standard.id}
                        disabled={asked[family] !== true}
                        onValueChange={(chosen) => {
                          setModels((current) => ({ ...current, [family]: chosen }));
                        }}
                        options={options.map((option) => ({
                          value: option.id,
                          label: option.model?.split('/').pop() ?? option.id,
                        }))}
                      />
                    </label>
                  )}
                </div>
              ))}
            </fieldset>

            <div class="field">
              <label for={`${id}-country`}>{t.t('ui.visibility.country')}</label>
              <p id={`${id}-country-hint`} class="hint">
                {t.t('ui.visibility.country.hint')}
              </p>
              <input
                id={`${id}-country`}
                aria-invalid={invalid.has('country') ? 'true' : undefined}
                type="text"
                dir="ltr"
                maxLength={2}
                size={4}
                autoCapitalize="characters"
                spellcheck={false}
                required
                aria-describedby={`${id}-country-hint`}
                value={country}
                onInput={(event) => {
                  setCountry(event.currentTarget.value);
                }}
              />
            </div>
            <div class="field">
              <label for={`${id}-language`}>{t.t('ui.visibility.language')}</label>
              <p id={`${id}-language-hint`} class="hint">
                {t.t('ui.visibility.language.hint')}
              </p>
              <input
                id={`${id}-language`}
                aria-invalid={invalid.has('language') ? 'true' : undefined}
                type="text"
                dir="ltr"
                size={6}
                autoCapitalize="none"
                spellcheck={false}
                required
                aria-describedby={`${id}-language-hint`}
                value={language}
                onInput={(event) => {
                  setLanguage(event.currentTarget.value);
                }}
              />
            </div>
            <div class="field">
              <label for={`${id}-repeats`}>{t.t('ui.visibility.repeats')}</label>
              <p id={`${id}-repeats-hint`} class="hint">
                {t.t('ui.visibility.repeats.hint')}
              </p>
              <select
                id={`${id}-repeats`}
                aria-describedby={`${id}-repeats-hint`}
                value={String(repeats)}
                onChange={(event) => {
                  setRepeats(Number(event.currentTarget.value));
                }}
              >
                {[1, 2, 3, 4, 5].map((value) => (
                  <option key={value} value={String(value)}>
                    {t.value(value)}
                  </option>
                ))}
              </select>
            </div>
          </fieldset>

          {stage.kind === 'estimated' ? (
            <div class="callout visibility-notice" role="status">
              {stage.estimate.paused ? <p>{t.message(message('visibility.paused'))}</p> : null}
              {stage.estimate.notice.map((entry, index) => (
                <p key={index}>{t.message(entry)}</p>
              ))}
            </div>
          ) : null}

          {stage.kind === 'running' ? (
            <p class="progress" role="status">
              {t.t('ui.visibility.running')}
            </p>
          ) : null}

          <div class="actions">
            {stage.kind === 'estimated' ? (
              <>
                {runnable ? (
                  <button
                    type="button"
                    class="button button--primary"
                    onClick={() => {
                      void run(stage.values, stage.estimate.estimate.counted);
                    }}
                  >
                    {t.t('ui.visibility.run')}
                  </button>
                ) : null}
                <button
                  type="button"
                  class={runnable ? 'button' : 'button button--primary'}
                  onClick={() => {
                    setStage({ kind: 'form' });
                  }}
                >
                  {t.t('ui.visibility.change')}
                </button>
              </>
            ) : stage.kind === 'running' ? (
              <button
                type="button"
                class="button"
                disabled={stage.stopping}
                onClick={() => {
                  void stop();
                }}
              >
                {t.t('ui.visibility.stop')}
              </button>
            ) : (
              <button
                type="submit"
                class="button button--primary"
                disabled={stage.kind === 'estimating'}
              >
                {t.t('ui.visibility.estimate')}
              </button>
            )}
          </div>
        </form>
      ) : null}

      {shown === null ? null : (
        <VisibilityReport record={shown}>
          {saveFailed && !history.includes(shown) && (
            <p class="callout" role="alert">
              {t.t('ui.visibility.history.full')}
            </p>
          )}
          <div class="actions">
            {history.includes(shown) ? (
              <span role="status">{t.t('ui.visibility.history.saved')}</span>
            ) : (
              <button
                type="button"
                class="button button--primary"
                onClick={() => {
                  const kept = keepCheck(shown);
                  setHistory(kept);
                  setSaveFailed(!kept.includes(shown));
                }}
              >
                {t.t('ui.visibility.history.save')}
              </button>
            )}
            <button
              type="button"
              class="button"
              onClick={() => {
                downloadText(
                  `${fileStem(shown)}.json`,
                  serializeVisibilityRecord(shown),
                  'application/json',
                );
              }}
            >
              {t.t('ui.visibility.download.json')}
            </button>
            {plan?.reportDownloads === true ? (
              <button
                type="button"
                class="button"
                onClick={() => {
                  // The byte order mark tells spreadsheets the file is UTF-8, so letters such as ş
                  // and ı read right.
                  downloadText(
                    `${fileStem(shown)}.csv`,
                    `\uFEFF${recordToCsv(shown)}`,
                    'text/csv;charset=utf-8',
                  );
                }}
              >
                {t.t('ui.visibility.download.csv')}
              </button>
            ) : null}
            {plan?.reportDownloads === true ? (
              <button
                type="button"
                class="button"
                onClick={() => {
                  window.print();
                }}
              >
                {t.t('ui.visibility.download.pdf')}
              </button>
            ) : null}
          </div>
        </VisibilityReport>
      )}

      {history.length === 0 ? null : (
        <section class="panel" aria-labelledby={`${id}-history`}>
          <h2 id={`${id}-history`}>{t.t('ui.visibility.history')}</h2>
          <DataTable
            caption={t.t('ui.visibility.history')}
            captionHidden
            columns={[
              { label: t.t('ui.visibility.col.date') },
              { label: t.t('ui.visibility.col.site') },
              { label: t.t('ui.visibility.col.appears'), numeric: true },
              { label: <span class="visually-hidden">{t.t('ui.visibility.history.show')}</span> },
            ]}
            rows={[...history].reverse().map((record) => {
              const presence = ownPresence(record);
              return [
                t.value(dateTime(record.startedAt)),
                <bdi dir="ltr">{record.plan.brand.site}</bdi>,
                presence === null ? '—' : t.value(percent(presence)),
                <button
                  type="button"
                  class="button button--small"
                  aria-current={record === shown ? 'true' : undefined}
                  onClick={() => {
                    setShown(record);
                    focusResults();
                  }}
                >
                  {t.t('ui.visibility.history.show')}
                </button>,
              ];
            })}
          />
          <VisibilityTrend records={history} />
        </section>
      )}

      <section class="panel visibility-plans" aria-labelledby={`${id}-plans`}>
        <h2 tabIndex={-1} id={`${id}-plans`}>
          {t.t('ui.visibility.plans')}
        </h2>
        <p class="plan-disclosure">{t.t('ui.visibility.plans.soon')}</p>
        <p>{t.t('ui.visibility.plans.lead')}</p>
        <PlanFinder />
        <PlansTable />
      </section>
    </>
  );
}

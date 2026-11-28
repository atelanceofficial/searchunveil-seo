/**
 * Asks one AI one question through OpenRouter with the server's own provider, to confirm that
 * the key, the request and the reading of the answer work, and what a call really costs. It makes
 * one paid call, and only with --yes: without it, it shows the request it would send and stops.
 *
 * Usage:
 *   OPENROUTER_API_KEY=… node apps/server/scripts/try-openrouter.ts \
 *     --engine claude-haiku-5.5 --question "en iyi koşu ayakkabısı" --country TR --language tr --yes
 *
 * It prints the answer's text, its sources, the cost OpenRouter reports, and the shape of the
 * response (its parts' types, never their content), so the reader can be checked against it.
 */
import { parseArgs } from 'node:util';
import type { AnswerRequest } from '@searchunveil/core';
import {
  DEFAULT_MAX_COST_PER_CALL,
  OPENROUTER_API,
  OPENROUTER_MODELS,
  OpenRouterProvider,
  openRouterRequest,
  readOpenRouterResponse,
} from '../src/visibility/openrouter.ts';

const { values } = parseArgs({
  options: {
    engine: { type: 'string', default: 'perplexity-sonar' },
    question: { type: 'string' },
    country: { type: 'string', default: 'US' },
    language: { type: 'string', default: 'en' },
    basic: { type: 'boolean', default: false },
    yes: { type: 'boolean', default: false },
  },
});

const out = (text: string) => process.stdout.write(`${text}\n`);
const question = values.question?.trim() ?? '';
const model = OPENROUTER_MODELS.find((entry) => entry.id === values.engine);
if (question === '' || model === undefined) {
  process.stderr.write(
    `Give a question with --question, and an engine with --engine: ${OPENROUTER_MODELS.map((entry) => entry.id).join(', ')}.\n`,
  );
  process.exit(1);
}
const request: AnswerRequest = {
  engine: model.id,
  question,
  country: values.country.toUpperCase(),
  language: values.language,
  attempt: 1,
  ...(values.basic ? { level: 'basic' as const } : {}),
};
const limits = { maxTokens: 3000, maxSearches: 2, maxCost: DEFAULT_MAX_COST_PER_CALL };
out(`POST ${OPENROUTER_API}/chat/completions`);
out(JSON.stringify(openRouterRequest(request, model, limits), null, 2));

const key = process.env['OPENROUTER_API_KEY']?.trim() ?? '';
if (!values.yes) {
  out('\nNothing was sent. Add --yes to send this one paid request.');
  process.exit(0);
}
if (key === '') {
  process.stderr.write('Set OPENROUTER_API_KEY first.\n');
  process.exit(1);
}

/** The response's shape: its parts' types and field names, never their content. */
function shape(value: unknown, depth = 0): unknown {
  if (Array.isArray(value)) return value.length === 0 ? [] : [shape(value[0], depth + 1)];
  if (typeof value !== 'object' || value === null) return typeof value;
  if (depth > 4) return 'object';
  return Object.fromEntries(
    Object.entries(value).map(([field, inner]) => [
      field,
      field === 'type' && typeof inner === 'string' ? inner : shape(inner, depth + 1),
    ]),
  );
}

let raw: unknown = null;
const provider = new OpenRouterProvider({
  apiKey: key,
  models: [model.id],
  fetch: async (url, init) => {
    const response = await fetch(url, init);
    out(`\nHTTP ${String(response.status)}`);
    raw = await response
      .clone()
      .json()
      .catch(() => null);
    return response;
  },
});
const answer = await provider.ask(request, new AbortController().signal);
out(`\nShape of the response:\n${JSON.stringify(shape(raw), null, 2)}`);
if (!answer.ok) {
  out(`\nNo answer: ${answer.failure}`);
  process.exit(1);
}
out(`\nAnswer (first 600 characters):\n${answer.text.slice(0, 600)}`);
out(`\nSources (${String(answer.sources.length)}):`);
for (const [index, source] of answer.sources.entries()) out(`  ${String(index + 1)}. ${source}`);
const read = readOpenRouterResponse(raw);
out(
  `\nReported cost: ${read?.cost === null || read === null ? 'not reported' : `$${String(read.cost)}`}`,
);

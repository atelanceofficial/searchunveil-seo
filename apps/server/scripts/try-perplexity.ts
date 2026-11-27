/**
 * Asks Perplexity one question with the server's own provider, to confirm that the key, the
 * request and the reading of the answer work. It makes one paid call, and only with --yes:
 * without it, it shows the request it would send and stops.
 *
 * Usage:
 *   PERPLEXITY_API_KEY=… node apps/server/scripts/try-perplexity.ts \
 *     --question "en iyi koşu ayakkabısı" --country TR --language tr [--model sonar] --yes
 *
 * It prints the answer's text, its sources, the cost Perplexity reports, and the shape of the
 * response (its parts' types, never their content), so the reader can be checked against it.
 */
import { parseArgs } from 'node:util';
import type { AnswerRequest } from '@searchunveil/core';
import {
  PERPLEXITY_API,
  PerplexityProvider,
  perplexityRequest,
  readPerplexityResponse,
} from '../src/visibility/perplexity.ts';

const { values } = parseArgs({
  options: {
    question: { type: 'string' },
    country: { type: 'string', default: 'US' },
    language: { type: 'string', default: 'en' },
    model: { type: 'string', default: 'sonar' },
    yes: { type: 'boolean', default: false },
  },
});

const out = (text: string) => process.stdout.write(`${text}\n`);
const question = values.question?.trim() ?? '';
if (question === '') {
  process.stderr.write('Give a question with --question.\n');
  process.exit(1);
}
const request: AnswerRequest = {
  engine: `perplexity-${values.model}`,
  question,
  country: values.country.toUpperCase(),
  language: values.language,
  attempt: 1,
};
out(`POST ${PERPLEXITY_API}/v1/responses`);
out(JSON.stringify(perplexityRequest(request, values.model, 1500), null, 2));

const key = process.env['PERPLEXITY_API_KEY']?.trim() ?? '';
if (!values.yes) {
  out('\nNothing was sent. Add --yes to send this one paid request.');
  process.exit(0);
}
if (key === '') {
  process.stderr.write('Set PERPLEXITY_API_KEY first.\n');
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
const provider = new PerplexityProvider({
  apiKey: key,
  models: [values.model],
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
const read = readPerplexityResponse(raw);
out(
  `\nReported cost: ${read?.cost === null || read === null ? 'not reported' : `$${String(read.cost)}`}`,
);

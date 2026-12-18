import {
  createVisibilityRecord,
  type RecordedAnswer,
  type VisibilityRecord,
} from '@searchunveil/core';
import type { AppTranslator } from '../lib/i18n.tsx';
import { defaultCountry } from '../lib/visibility-form.ts';
import { addDays, localToday } from '../lib/dates.ts';

const engines = ['ChatGPT', 'Claude', 'Gemini', 'Perplexity'].map((label) => ({
  id: label.toLowerCase(),
  family: label.toLowerCase(),
  label,
  pricePerCall: null,
}));

/** Fictional inputs, never precomputed percentages or provider calls. Both reports
 * pass through the same matcher as imported data. They are kept out of history. */
export function exampleChecks(t: AppTranslator, today = localToday()): VisibilityRecord[] {
  const questions = [t.t('ui.pair.returns'), t.t('ui.pair.shipping')];
  const create = (later: boolean) => {
    const day = addDays(today, later ? -1 : -29);
    const answers: RecordedAnswer[] = [];
    for (const q of [0, 1]) {
      for (const [i, engine] of engines.entries()) {
        const cited = q === 0 ? later && (i === 0 || i === 3) : i === 3;
        const named = q === 0 && i === 1;
        const own = cited || named;
        const text =
          q === 0
            ? t.t(own ? 'ui.pair.returnsOwn' : 'ui.pair.returnsElse')
            : t.t(own ? 'ui.pair.shippingOwn' : 'ui.pair.shippingElse');
        const sources = cited
          ? [q === 0 ? 'https://example.com/returns' : 'https://example.com/orders']
          : named
            ? []
            : [i === 1 ? 'https://support.example/guide' : 'https://shop.example/help'];
        answers.push({
          question: q,
          engine: engine.id,
          attempt: 1,
          answer: { ok: true, text, sources },
        });
      }
    }
    return createVisibilityRecord({
      level: 'full',
      startedAt: day + 'T09:00:00.000Z',
      finishedAt: day + 'T09:01:00.000Z',
      provider: {
        id: 'searchunveil-example',
        label: t.t('ui.visibility.example.demo'),
        currency: 'USD',
        chargesFailedCalls: false,
      },
      engines,
      answers,
      plan: {
        brand: { name: 'Example Outdoor', site: 'example.com' },
        competitors: [],
        questions,
        engines: engines.map((e) => e.id),
        repeats: 1,
        language: t.locale,
        country: defaultCountry(t.locale),
      },
    });
  };
  return [create(true), create(false)];
}

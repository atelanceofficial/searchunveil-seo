import { brandMatcher, siteKey, type BrandMatch } from './match.ts';
import type { Brand } from './plan.ts';
import type { VisibilityRecord } from './record.ts';

interface Observations {
  readonly question: string;
  readonly assistant: string;
  readonly model: string;
  /** Positions in the source record. Never duplicate raw reply text in a summary. */
  readonly evidence: (BrandMatch & { readonly index: number })[];
  answers: number;
  present: number;
  links: number;
}

export interface MatchedReplies {
  readonly earlier: Readonly<Observations>;
  readonly later: Readonly<Observations>;
}

export interface MeasuredVisibility {
  readonly startedAt: string;
  /** Fresh, successful replies on the common pairs only. */
  readonly answers: number;
  /** Simple mean of each pair's rate so that one extra repeat cannot change the mix. */
  readonly presence: number;
  readonly citations: number | null;
}

export type PairedVisibility =
  | { readonly kind: 'scope' | 'same' | 'empty' }
  | {
      readonly kind: 'matched';
      readonly earlier: MeasuredVisibility;
      readonly later: MeasuredVisibility;
      readonly pairs: number;
      /** Largest changes by absolute link rate first and then by presence. */
      readonly changes: readonly MatchedReplies[];
    };

function observed(record: VisibilityRecord, brand: Brand) {
  const matcher = brandMatcher(brand);
  const engines = new Map(record.engines.map((engine) => [engine.id, engine]));
  const entries = new Map<string, Observations>();
  for (const [index, { engine, question, answer }] of record.answers.entries()) {
    if (!answer.ok || answer.cachedAt !== undefined) continue;
    const ai = engines.get(engine);
    const prompt = record.plan.questions[question];
    if (!ai || !prompt) continue;
    // Preserve case and accents. Two different product names or numbers must not
    // be made equivalent by the looser matching used for brand mentions.
    const model = ai.model?.trim() ?? '';
    const key = JSON.stringify([
      prompt.normalize('NFC').trim().replace(/\s+/g, ' '),
      ai.family,
      model.length > 0 ? model : ai.id,
    ]);
    const item: Observations = entries.get(key) ?? {
      question: prompt,
      assistant: ai.label,
      model,
      evidence: [],
      answers: 0,
      present: 0,
      links: 0,
    };
    const found = matcher(record.level === 'full' ? answer : { text: answer.text, sources: [] });
    item.evidence.push({ index, ...found });
    item.answers++;
    if (found.presence !== 'absent') item.present++;
    if (found.presence === 'cited') item.links++;
    entries.set(key, item);
  }
  return entries;
}

function measure(record: VisibilityRecord, entries: readonly Observations[]): MeasuredVisibility {
  let answers = 0,
    presence = 0,
    citations = 0;
  for (const row of entries) {
    answers += row.answers;
    presence += row.present / row.answers;
    citations += row.links / row.answers;
  }
  return {
    startedAt: record.startedAt,
    answers,
    presence: presence / entries.length,
    citations: record.level === 'full' ? citations / entries.length : null,
  };
}

function change(pair: MatchedReplies, key: 'links' | 'present'): number {
  return Math.abs(pair.later[key] / pair.later.answers - pair.earlier[key] / pair.earlier.answers);
}

/** Compare like with like. Read both answer sets using the more recent brand definition.
 * Matching pairs may have different repeat counts. Never fill a missing answer with zero. */
export function pairedVisibility(a: VisibilityRecord, b: VisibilityRecord): PairedVisibility {
  const [before, after] = Date.parse(a.startedAt) < Date.parse(b.startedAt) ? [a, b] : [b, a];
  const own = siteKey(after.plan.brand.site);
  if (
    !own ||
    siteKey(before.plan.brand.site) !== own ||
    before.plan.country.toLowerCase() !== after.plan.country.toLowerCase() ||
    before.plan.language.toLowerCase() !== after.plan.language.toLowerCase() ||
    before.level !== after.level ||
    before.provider.id !== after.provider.id
  )
    return { kind: 'scope' };
  if (Date.parse(before.startedAt) === Date.parse(after.startedAt)) return { kind: 'same' };
  const previous = observed(before, after.plan.brand);
  const pairs: MatchedReplies[] = [];
  for (const [key, later] of observed(after, after.plan.brand)) {
    const earlier = previous.get(key);
    if (earlier) pairs.push({ earlier, later });
  }
  if (!pairs.length) return { kind: 'empty' };
  const changes = pairs
    .filter((p) => change(p, 'links') > 0 || change(p, 'present') > 0)
    .sort(
      (a, b) =>
        change(b, 'links') - change(a, 'links') || change(b, 'present') - change(a, 'present'),
    )
    .slice(0, 3);
  return {
    kind: 'matched',
    pairs: pairs.length,
    changes,
    earlier: measure(
      before,
      pairs.map((p) => p.earlier),
    ),
    later: measure(
      after,
      pairs.map((p) => p.later),
    ),
  };
}

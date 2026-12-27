import { detectLanguage, isStopword, tokenize } from '../analyst/language.ts';
import { fold } from '../text/fold.ts';

/**
 * Groups searches by a word or two-word phrase they share, such as "sleeping bag". Anyone can see
 * why a search is in its group, because the group is named after that word.
 *
 * A good set of groups covers many searches and still says something: "hiking" fits half of a
 * hiking shop, "hiking boots" fewer searches, but better. So every phrase is worth more the rarer
 * it is, and the groups are picked one after the other, always the one that adds the most.
 */

export interface TopicGroup {
  /** The shared word or phrase, spelled the way most of these searches spell it. */
  readonly label: string;
  /** Positions of the searches in the list, in order. */
  readonly members: readonly number[];
}

export interface TopicGroups {
  /** The groups that are seen most first. */
  readonly groups: readonly TopicGroup[];
  /** Searches that share nothing telling with others. */
  readonly rest: readonly number[];
}

export const TOPIC_RULES = Object.freeze({
  limit: 8,
  minMembers: 2,
  /** No phrase is worth more than this, however rare: `ln(20)`, one search in twenty. */
  maxWorth: 3,
  /** Two words say a little more than one of them alone. */
  phraseBonus: 1.12,
});

/** Words that say what someone wants to do, not what it is about. Compared after folding. */
const INTENT = new Set(
  [
    'best top good great cheap vs versus near nearby guide price prices cost buy online free sale',
    'review reviews ideas tips new old way ways need without what when why make making use using',
    'iyi ucuz fiyat fiyati fiyatlari satin al almak yapilir nedir nasil hangi kac tl yeni eski',
    'gunstig kaufen beste besten bester bestes preis preise test wie neu',
    'mejor mejores precio precios comprar barato baratos hacer nuevo',
    'meilleur meilleure meilleurs prix acheter pas cher avis faire nouveau',
    'افضل سعر اسعار شراء كيف',
    '最好 价格 多少 怎么 什么 如何 哪个 推荐',
  ]
    .join(' ')
    .split(' ')
    .map(fold),
);

interface Word {
  /** What words are compared by: folded, and without an ending other searches do without. */
  readonly stem: string;
  readonly written: string;
  /** Whether it directly follows the word before it, as in a phrase. */
  readonly follows: boolean;
}

interface Topic {
  readonly key: string;
  readonly isPhrase: boolean;
  readonly members: Set<number>;
  readonly spellings: Map<string, number>;
}

/**
 * Sorts searches into at most `limit` groups. Every search ends up in one group or in `rest`.
 * Words that contain one of `exclude`, such as the site's own name, name no group.
 */
export function groupTopics(
  searches: readonly { readonly key: string; readonly weight: number }[],
  options: { readonly limit?: number; readonly exclude?: readonly string[] } = {},
): TopicGroups {
  const { limit = TOPIC_RULES.limit, exclude = [] } = options;
  const topics = topicsIn(
    searches.map((search) => search.key),
    exclude,
  );
  const worth = new Map(topics.map((topic) => [topic, worthOf(topic, searches.length)]));
  // A search seen 10,000 times matters more than one seen 100 times, but not 100 times as much.
  const weight = searches.map((search) => Math.sqrt(Math.max(1, search.weight)));

  /** The best topic of each search so far. */
  const chosen = searches.map((): Topic | null => null);
  const worthAt = (index: number) => {
    const topic = chosen[index];
    return topic === null || topic === undefined ? 0 : (worth.get(topic) ?? 0);
  };
  const open = new Set(topics);
  for (let round = 0; round < limit; round++) {
    let best: Topic | null = null;
    let most = 0;
    for (const topic of open) {
      const value = worth.get(topic) ?? 0;
      let gain = 0;
      for (const index of topic.members) {
        gain += (weight[index] ?? 0) * Math.max(0, value - worthAt(index));
      }
      // `open` is sorted by its text, so that a tie never depends on the order of the export.
      if (gain > most * (1 + 1e-9)) {
        best = topic;
        most = gain;
      }
    }
    if (best === null) break;
    open.delete(best);
    for (const index of best.members) {
      if ((worth.get(best) ?? 0) > worthAt(index)) chosen[index] = best;
    }
  }

  const found = new Map<Topic, number[]>();
  chosen.forEach((topic, index) => {
    if (topic !== null) found.set(topic, [...(found.get(topic) ?? []), index]);
  });
  const total = (members: readonly number[]) =>
    members.reduce((sum, index) => sum + (searches[index]?.weight ?? 0), 0);
  const groups = [...found]
    // A better topic may have taken all but one search from an earlier one.
    .filter(([, members]) => members.length >= TOPIC_RULES.minMembers)
    .map(([topic, members]) => ({ label: labelOf(topic), members }))
    .sort((a, b) => total(b.members) - total(a.members) || (a.label < b.label ? -1 : 1));
  const grouped = new Set(groups.flatMap((group) => group.members));
  return { groups, rest: searches.flatMap((_, index) => (grouped.has(index) ? [] : [index])) };
}

function worthOf({ members, isPhrase }: Topic, searches: number): number {
  const rarity = Math.min(TOPIC_RULES.maxWorth, Math.log(searches / members.size));
  // A word in every search tells them apart as little as none, but is better than no group.
  return Math.max(0.05, rarity) * (isPhrase ? TOPIC_RULES.phraseBonus : 1);
}

/** The spelling most searches use. */
function labelOf({ spellings }: Topic): string {
  const [most] = [...spellings].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  return most?.[0] ?? '';
}

/** All words and phrases that at least two searches share, in the order of their text. */
function topicsIn(keys: readonly string[], exclude: readonly string[]): readonly Topic[] {
  const topics = new Map<string, Topic>();
  const add = (key: string, isPhrase: boolean, index: number, written: string) => {
    let topic = topics.get(key);
    if (topic === undefined) {
      topic = { key, isPhrase, members: new Set(), spellings: new Map() };
      topics.set(key, topic);
    }
    topic.members.add(index);
    topic.spellings.set(written, (topic.spellings.get(written) ?? 0) + 1);
  };
  wordsOf(keys, exclude).forEach((words, index) => {
    words.forEach((word, i) => {
      add(word.stem, false, index, word.written);
      const before = words[i - 1];
      if (!word.follows || before === undefined || before.stem === word.stem) return;
      const gap = /^\p{Script=Han}/u.test(word.stem) ? '' : ' ';
      add(`${before.stem} ${word.stem}`, true, index, `${before.written}${gap}${word.written}`);
    });
  });
  return [...topics.values()]
    .filter((topic) => topic.members.size >= TOPIC_RULES.minMembers)
    .sort((a, b) => (a.key < b.key ? -1 : 1));
}

/** The telling words of each search. */
function wordsOf(
  keys: readonly string[],
  exclude: readonly string[],
): readonly (readonly Word[])[] {
  const language = detectLanguage(keys.join('\n'))?.code ?? null;
  const split = keys.map((key) => {
    let follows = false;
    return tokenize(key, language).flatMap(({ norm, breakBefore }) => {
      const folded = fold(norm);
      const telling =
        Array.from(folded).length > 1 &&
        !/^\p{N}+$/u.test(folded) &&
        !INTENT.has(folded) &&
        !isStopword(norm, language) &&
        !isStopword(norm, 'en') &&
        !exclude.some((name) => name !== '' && folded.startsWith(name));
      const word = { folded, written: norm, follows: follows && !breakBefore };
      follows = telling;
      return telling ? [word] : [];
    });
  });
  const known = new Set(split.flatMap((words) => words.map((word) => word.folded)));
  return split.map((words) =>
    words.map(({ folded, written, follows }) => ({
      stem: stemOf(folded, known),
      written,
      follows,
    })),
  );
}

/**
 * The shortest word in the export that this one only adds an ending to: "boots" is "boot" if
 * someone searched for "boot" too. Needs no rules of any language, and leaves "backpack" apart
 * from "back", because an ending is shorter than the word it belongs to.
 */
function stemOf(word: string, known: ReadonlySet<string>): string {
  const bare = word.startsWith('ال') && word.length > 4 ? word.slice(2) : word;
  const letters = bare.length;
  for (let length = 3; length < letters; length++) {
    const ending = letters - length;
    const fits =
      length === 3 ? bare.endsWith('s') && ending === 1 : ending <= Math.max(3, length / 2);
    if (fits && known.has(bare.slice(0, length))) return bare.slice(0, length);
  }
  return bare;
}

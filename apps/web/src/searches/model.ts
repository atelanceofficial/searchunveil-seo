import {
  brandTerms,
  compareWithUsual,
  containsWords,
  findTable,
  fitClickCurve,
  groupTopics,
  isBrandSearch,
  isQuestion,
  type MetricRow,
  type Metrics,
  type NoComparison,
  type NoCurve,
  type SearchConsoleExport,
  type UsualComparison,
} from '@searchunveil/core';

/** One search of the export, with what the page says about it. Counted, never estimated. */
export interface Search {
  readonly key: string;
  readonly clicks: number;
  readonly impressions: number;
  /** Clicks divided by impressions, from 0 to 1. */
  readonly rate: number;
  /** Average position in Google, where 1 is the top. */
  readonly position: number;
  /** The same search in the period the export compares with. */
  readonly earlier: Metrics | null;
  /** Index of its topic. */
  readonly topic: number;
  readonly question: boolean;
  /** Its click rate next to the usual one at its position. */
  readonly usual: UsualComparison | null;
  /** Why this search has no comparison, if others in the export have one. */
  readonly gap: Gap | null;
}

/** `own`: people who search for the site by name click it far more often than others do. */
export type Gap = NoComparison | 'own';

/** Searches with the site's own name, with a shared word, or with neither. */
export interface Topic {
  readonly kind: 'own' | 'word' | 'rest';
  /** The shared word. Empty for the other two kinds, which the page names itself. */
  readonly label: string;
  readonly members: readonly number[];
}

export interface Searches {
  /** Most often seen first. */
  readonly list: readonly Search[];
  readonly topics: readonly Topic[];
  /** Why the export tells nothing about what is usual; `null` when it does. */
  readonly gap: NoCurve | null;
  /** Searches without an average position in this period: they have no place in the chart. */
  readonly unplaced: number;
}

type PlacedRow = MetricRow & { readonly primary: { readonly position: number } };

const isPlaced = (row: MetricRow): row is PlacedRow =>
  row.primary.position !== null && row.primary.position > 0 && row.primary.impressions > 0;

/** Reads the searches of an export. `null` when it lists none with a position. */
export function readSearches(data: SearchConsoleExport): Searches | null {
  const table = findTable(data, 'query');
  if (table === undefined) return null;
  const rows = table.rows
    .filter(isPlaced)
    .sort(
      (a, b) =>
        b.primary.impressions - a.primary.impressions ||
        b.primary.clicks - a.primary.clicks ||
        (a.key < b.key ? -1 : 1),
    );
  if (rows.length === 0) return null;

  const names = brandTerms((findTable(data, 'page')?.rows ?? []).map((row) => row.key));
  const own = rows.map((row) => isBrandSearch(row.key, names));
  const compared = comparisonsOf(rows, own);
  const gap = typeof compared === 'string' ? compared : null;
  const topics = topicsOf(rows, own, names);
  const topicAt = new Map(topics.flatMap(({ members }, i) => members.map((m) => [m, i] as const)));

  const list = rows.map((row, index): Search => {
    const { clicks, impressions, position } = row.primary;
    const usual = typeof compared === 'string' ? null : (compared[index] ?? null);
    return {
      key: row.key,
      clicks,
      impressions,
      rate: clicks / impressions,
      position,
      earlier: row.comparison,
      topic: topicAt.get(index) ?? 0,
      question: isQuestion(row.key),
      usual: typeof usual === 'string' ? null : usual,
      gap: typeof usual === 'string' ? usual : null,
    };
  });
  return { list, topics, gap, unplaced: table.rows.length - rows.length };
}

/**
 * How every search compares with the others, or why none can. Searches with the site's own name
 * are measured by no one else's standard and set none for the others; only an export that holds
 * nothing else compares them, with each other.
 */
function comparisonsOf(
  rows: readonly PlacedRow[],
  own: readonly boolean[],
): NoCurve | readonly (UsualComparison | Gap)[] {
  const onlyOwn = own.every((is) => is);
  const learnedFrom = rows.flatMap((row, i) => (onlyOwn || own[i] !== true ? [row.primary] : []));
  const curve = fitClickCurve(learnedFrom);
  if (typeof curve === 'string') return curve;
  const compare = compareWithUsual(curve, learnedFrom);
  const compared = rows.map((row, i) =>
    onlyOwn || own[i] !== true ? compare(row.primary) : 'own',
  );
  // Searches so far apart that none is near enough others: the same as too few of them.
  return compared.every((each) => typeof each === 'string') ? 'few' : compared;
}

function topicsOf(
  rows: readonly PlacedRow[],
  own: readonly boolean[],
  names: readonly string[],
): readonly Topic[] {
  const others = rows.flatMap((row, index) =>
    own[index] === true ? [] : [{ index, key: row.key, weight: row.primary.impressions }],
  );
  const found = groupTopics(others, { exclude: names });
  const back = (members: readonly number[]) =>
    members.flatMap((member) => others[member]?.index ?? []);
  const named = rows.flatMap((_, i) => (own[i] === true ? [i] : []));
  const topics: readonly Topic[] = [
    { kind: 'own', label: '', members: named },
    ...found.groups.map(({ label, members }): Topic => ({
      kind: 'word',
      label,
      members: back(members),
    })),
    { kind: 'rest', label: '', members: back(found.rest) },
  ];
  return topics.filter((topic) => topic.members.length > 0);
}

/** Longest list of places to start: more would be no start. */
export const START = 5;

/** Searches that got clearly fewer clicks than usual at their position, most missing first. */
export function startWith({ list }: Searches): readonly { index: number; missing: number }[] {
  return list
    .flatMap(({ usual }, index) =>
      usual?.standing === 'less' ? [{ index, missing: Math.round(-usual.difference) }] : [],
    )
    .sort((a, b) => b.missing - a.missing || a.index - b.index)
    .slice(0, START);
}

export interface Period {
  readonly start: string;
  readonly end: string;
}

/** The days an export covers, if it lists them. */
export function periodOf(data: SearchConsoleExport): Period | null {
  const days = (findTable(data, 'date')?.rows ?? []).map((row) => row.key).sort();
  const [start] = days;
  const end = days.at(-1);
  return start === undefined || end === undefined ? null : { start, end };
}

/** The site an export belongs to, read from the addresses of its pages; else the file's name. */
export function sourceOf(data: SearchConsoleExport): string {
  const hosts = new Map<string, number>();
  for (const { key, primary } of findTable(data, 'page')?.rows ?? []) {
    const host = /^https?:\/\/(?:www\.)?([^/?#:@\s]+)/i.exec(key)?.[1]?.toLowerCase();
    if (host !== undefined) hosts.set(host, (hosts.get(host) ?? 0) + primary.impressions);
  }
  const [most] = [...hosts].sort((a, b) => b[1] - a[1]);
  return most?.[0] ?? findTable(data, 'query')?.file ?? data.files[0] ?? '';
}

export const CHOICES = ['all', 'page-one', 'page-two', 'less', 'questions'] as const;
export type Choice = (typeof CHOICES)[number];

export interface Filter {
  readonly text: string;
  readonly topic: number | null;
  readonly choice: Choice;
}

export const NO_FILTER: Filter = { text: '', topic: null, choice: 'all' };

function fits(search: Search, choice: Choice): boolean {
  switch (choice) {
    case 'all':
      return true;
    case 'page-one':
      return search.position <= 10;
    case 'page-two':
      return search.position > 10 && search.position <= 20;
    case 'less':
      return search.usual?.standing === 'less';
    case 'questions':
      return search.question;
  }
}

/** The searches a filter keeps, in the order of the list. */
export function matching({ list }: Searches, { text, topic, choice }: Filter): readonly number[] {
  return list.flatMap((search, index) =>
    (topic === null || search.topic === topic) &&
    fits(search, choice) &&
    containsWords(search.key, text)
      ? [index]
      : [],
  );
}

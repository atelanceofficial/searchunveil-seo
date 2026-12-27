import { formatCsv, type CsvCell, type InputFile, type Locale } from '@searchunveil/core';
import { addDays, localToday } from '../lib/dates.ts';

/**
 * Fictional sample data for example.com, a domain reserved for examples (RFC 2606).
 *
 * The sample tells the story SearchUnveil was designed around: over the last four weeks the
 * site appeared in search about a quarter more often, while clicks stayed level. It also holds
 * a few opportunities. Values are generated from a fixed seed, so the story never changes;
 * only the dates follow the calendar, and the searches are in the reader's language. The files go
 * through the same import as real exports.
 */

const encoder = new TextEncoder();

function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function csvFile(name: string, rows: readonly (readonly CsvCell[])[]): InputFile {
  return { name, bytes: encoder.encode(formatCsv(rows)) };
}

const percentText = (clicks: number, impressions: number) =>
  `${impressions === 0 ? '0' : ((clicks / impressions) * 100).toFixed(2)}%`;

const QUERIES: readonly (readonly [string, number, number, number])[] = [
  ['example outdoor', 1450, 4100, 1.1],
  ['trail running shoes guide', 640, 2900, 2.3],
  ['waterproof hiking boots', 520, 2600, 2.8],
  ['how to choose a sleeping bag', 410, 1700, 1.9],
  ['tent footprint size', 300, 1350, 2.6],
  ['best hiking socks', 60, 2400, 2.4],
  ['ultralight backpack', 210, 2600, 4.4],
  ['rain jacket layering', 180, 2300, 5.1],
  ['trekking poles height', 150, 1900, 4.8],
  ['camping stove fuel', 140, 1700, 5.6],
  ['hiking boots break in', 120, 1500, 5.9],
  ['merino base layer', 12, 1900, 4.9],
  ['headlamp lumens', 70, 1600, 7.8],
  ['water filter hiking', 64, 1400, 8.4],
  ['hiking first aid kit', 52, 1300, 9.2],
  ['bivy vs tent', 40, 1100, 9.7],
  ['trail shoes vs boots', 36, 900, 8.9],
  ['lightweight camping chair', 22, 1800, 11.6],
  ['how to waterproof a tent', 18, 1500, 12.8],
  ['winter hiking checklist', 14, 1300, 14.2],
  ['gaiters for hiking', 9, 800, 16.5],
  ['packable down jacket', 7, 950, 18.9],
  ['mountain weather forecast', 2, 700, 34],
  ['hiking near me', 1, 600, 41.2],
];

/**
 * The long tail: many searches that bring a few visits each, as every real site has. Their
 * numbers are drawn from a click curve with some luck, so their chart has a true shape.
 */
const RARE_QUERIES: readonly string[] = [
  ...['lightweight hiking boots', 'hiking boots for wide feet', 'hiking boots vs trail runners'],
  ...['best hiking boots for beginners', 'how to clean hiking boots', 'hiking boots size guide'],
  ...['resole hiking boots', 'vegan hiking boots', 'hiking boots ankle support'],
  ...['leather hiking boots care', 'hiking boots for flat feet', 'winter hiking boots'],
  ...['how tight should hiking boots be', 'hiking boots blisters', 'hiking boots weight'],
  ...['2 person tent', 'tent pole repair', 'how to clean a tent', 'tent condensation'],
  ...['best tent for wind', 'tent seam sealer', 'tunnel tent vs dome tent', 'tent pegs for sand'],
  ...['how to fold a tent', 'freestanding tent', 'tent storage', 'family tent 4 person'],
  ...['tent guy lines', 'tent repair patch', 'how to stay warm in a tent', 'tent without poles'],
  ...['sleeping bag temperature rating', 'down vs synthetic sleeping bag', 'sleeping bag liner'],
  ...['how to wash a sleeping bag', 'sleeping bag for side sleepers', 'summer sleeping bag'],
  ...['sleeping bag compression sack', 'sleeping bag length', 'quilt vs sleeping bag'],
  ...['winter sleeping bag', 'sleeping bag storage', 'sleeping pad r value', 'sleeping pad repair'],
  ...['how to pack a backpack', 'backpack size guide', '40 liter backpack', 'backpack rain cover'],
  ...['backpack hip belt fit', 'day hike backpack', 'how heavy should a backpack be'],
  ...['backpack torso length', 'frameless backpack', 'hydration backpack', 'carry on backpack'],
  ...['trail running shoes wide', 'trail running socks', 'trail running for beginners'],
  ...['trail running vest', 'trail running shoes drop', 'trail running in rain'],
  ...[
    'how often to replace trail running shoes',
    'trail running downhill',
    'zero drop trail shoes',
  ],
  ...['rain jacket vs shell', 'how to reproof a rain jacket', 'softshell vs hardshell jacket'],
  ...['down jacket washing', 'best rain jacket for hiking', 'fleece jacket weight'],
  ...['rain jacket breathability', 'poncho vs rain jacket', 'jacket pit zips', 'windproof jacket'],
  ...['gas vs alcohol camping stove', 'camping stove wind', 'camping stove wood', 'camping coffee'],
  ...['how long does a camping gas canister last', 'camping cookware set', 'camping lantern'],
  ...['how to cook rice camping', 'winter camping tips', 'hammock camping', 'camping with kids'],
  ...['water filter vs purifier', 'how much water for hiking', 'water bladder cleaning'],
  ...['squeeze water filter', 'water purification tablets', 'insulated water bottle'],
  ...['trekking poles carbon vs aluminium', 'how to use trekking poles', 'folding trekking poles'],
  ...['trekking poles tips', 'trekking poles knees', 'trekking poles for women'],
  ...['example outdoor returns', 'example outdoor boots', 'example outdoor store'],
  ...['how to read a topographic map', 'offline hiking maps', 'compass declination'],
  ...['microspikes vs crampons', 'snowshoe size chart', 'altitude sickness signs'],
  ...['leave no trace principles', 'blister treatment', 'sun hat hiking', 'dog hiking gear'],
  ...['best hiking snacks', 'headlamp batteries', 'waterproof socks', 'merino socks'],
];

/** Every search of the sample. The other languages list theirs in the same order. */
export const SAMPLE_SEARCHES: readonly string[] = [
  ...QUERIES.map(([query]) => query),
  ...RARE_QUERIES,
];

/** What the same people would type in another language. Each becomes its own chunk. */
async function searchesIn(locale: Locale): Promise<readonly string[]> {
  switch (locale) {
    case 'en':
      return SAMPLE_SEARCHES;
    case 'es':
      return (await import('./searches/es.ts')).searchesEs;
    case 'de':
      return (await import('./searches/de.ts')).searchesDe;
    case 'fr':
      return (await import('./searches/fr.ts')).searchesFr;
    case 'tr':
      return (await import('./searches/tr.ts')).searchesTr;
    case 'zh-CN':
      return (await import('./searches/zh-CN.ts')).searchesZhCN;
    case 'ar':
      return (await import('./searches/ar.ts')).searchesAr;
  }
}

/** Shares of all visits, in percent, with the average place there. */
const COUNTRIES: readonly (readonly [string, number, number, number])[] = [
  ['United States', 38, 36, 9.4],
  ['United Kingdom', 15.5, 12.4, 7.9],
  ['Canada', 9.6, 8.1, 8.6],
  ['Germany', 3.1, 9.2, 12.6],
  ['Australia', 7.4, 6.2, 8.8],
  ['Netherlands', 3.9, 3.6, 9.9],
  ['Ireland', 3.4, 2.4, 7.4],
  ['New Zealand', 3.2, 2.2, 7.8],
  ['Sweden', 2.6, 2.7, 10.8],
  ['Norway', 2.4, 2.1, 9.7],
  ['Switzerland', 1.7, 2.1, 11.2],
  ['France', 1.3, 2.9, 14.1],
  ['Austria', 1.2, 1.7, 11.9],
  ['Denmark', 1.2, 1.3, 10.4],
  ['India', 1, 2.4, 17.3],
  ['Spain', 0.9, 1.3, 13.6],
  ['Italy', 0.8, 1.2, 14.8],
  ['South Africa', 0.8, 0.7, 10.1],
  ['Japan', 0.6, 0.7, 15.2],
  ['Türkiye', 0.5, 0.4, 12.2],
  ['Chile', 0.5, 0.2, 11],
  ['Brazil', 0.4, 0.2, 18.4],
];

const DEVICES: readonly (readonly [string, number, number, number])[] = [
  ['Mobile', 54, 63, 9.1],
  ['Desktop', 42.5, 33.5, 10.3],
  ['Tablet', 3.5, 3.5, 9.6],
];

const PAGES: readonly (readonly [string, number, number, number])[] = [
  ['https://example.com/', 1500, 4200, 1.2],
  ['https://example.com/guides/trail-running-shoes', 700, 3500, 2.6],
  ['https://example.com/guides/hiking-boots', 640, 4300, 3.5],
  ['https://example.com/guides/sleeping-bags', 430, 2000, 2.1],
  ['https://example.com/guides/tents', 330, 3000, 4.2],
  ['https://example.com/guides/layering', 260, 4400, 5.2],
  ['https://example.com/guides/backpacks', 230, 2900, 4.6],
  ['https://example.com/guides/stoves', 150, 1800, 5.7],
  ['https://example.com/guides/first-aid', 60, 1500, 9],
  ['https://example.com/guides/camp-chairs', 0, 1900, 11.8],
  ['https://example.com/blog/winter-checklist', 0, 1300, 14],
];

/** Draws the numbers of the long tail, the most frequent search first. */
function rareQueries(): readonly (readonly [string, number, number, number])[] {
  const random = mulberry32(1_707);
  const mixed = RARE_QUERIES.map((query) => ({ query, at: random() })).sort((a, b) => a.at - b.at);
  return mixed.map(({ query }, i) => {
    const impressions = Math.round((620 / (i + 1.4) ** 0.62) * (0.8 + random() * 0.4));
    const own = query.startsWith('example');
    const place = own ? 1 + random() * 0.3 : 1.3 * 44 ** (random() ** 0.9);
    const position = Math.round(place * 10) / 10;
    const usual = own ? 0.44 : 0.44 / position ** 1.2;
    const clicks = Math.round(impressions * usual * 2 ** ((random() + random() - 1) * 1.5));
    return [query, clicks, impressions, position];
  });
}

/** The sample in the reader's language: the same numbers in each. */
export async function sampleSearchConsoleFiles(
  locale: Locale,
  today = localToday(),
): Promise<InputFile[]> {
  // Should the words of a language not arrive, the English ones tell the same story.
  const words = await searchesIn(locale).catch(() => SAMPLE_SEARCHES);
  const inLanguage = new Map(SAMPLE_SEARCHES.map((query, i) => [query, words[i] ?? query]));
  const random = mulberry32(20_261_123);
  const days = 90;
  const recentDays = 28;
  // Search Console data arrives a few days late.
  const end = addDays(today, -3);
  const start = addDays(end, -(days - 1));

  const dates: CsvCell[][] = [];
  let allClicks = 0;
  let allImpressions = 0;
  for (let i = 0; i < days; i++) {
    const date = addDays(start, i);
    const weekday = new Date(Date.parse(date)).getUTCDay();
    const rhythm = weekday === 0 || weekday === 6 ? 0.72 : 1.11;
    const recent = i >= days - recentDays;
    const impressions = Math.round(1800 * rhythm * (0.92 + random() * 0.16) * (recent ? 1.24 : 1));
    const clicks = Math.round(62 * rhythm * (0.92 + random() * 0.16));
    const position = Math.round((recent ? 10 : 9.3) * (0.97 + random() * 0.06) * 10) / 10;
    dates.push([date, clicks, impressions, percentText(clicks, impressions), position]);
    allClicks += clicks;
    allImpressions += impressions;
  }
  /** Splits the totals of all days; rounding leftovers go to the first row. */
  const shares = (
    rows: readonly (readonly [string, number, number, number])[],
  ): readonly (readonly [string, number, number, number])[] => {
    const part = (total: number, share: number) => Math.round((total * share) / 100);
    const rest = (total: number, column: 1 | 2) =>
      total - rows.slice(1).reduce((sum, row) => sum + part(total, row[column]), 0);
    return rows.map(([name, clicks, impressions, position], i) => [
      name,
      i === 0 ? rest(allClicks, 1) : part(allClicks, clicks),
      i === 0 ? rest(allImpressions, 2) : part(allImpressions, impressions),
      position,
    ]);
  };
  const metricFile = (
    file: string,
    header: string,
    rows: readonly (readonly [string, number, number, number])[],
  ) =>
    csvFile(file, [
      [header, 'Clicks', 'Impressions', 'CTR', 'Position'],
      ...rows.map(([key, clicks, impressions, position]) => [
        key,
        clicks,
        impressions,
        percentText(clicks, impressions),
        position,
      ]),
    ]);

  return [
    // Search Console lists the newest day first.
    csvFile('Dates.csv', [
      ['Date', 'Clicks', 'Impressions', 'CTR', 'Position'],
      ...dates.reverse(),
    ]),
    metricFile(
      'Queries.csv',
      'Top queries',
      [...QUERIES, ...rareQueries()].map(([query, clicks, impressions, position]) => [
        inLanguage.get(query) ?? query,
        clicks,
        impressions,
        position,
      ]),
    ),
    metricFile('Pages.csv', 'Top pages', PAGES),
    metricFile('Countries.csv', 'Country', shares(COUNTRIES)),
    metricFile('Devices.csv', 'Device', shares(DEVICES)),
    csvFile('Filters.csv', [
      ['Filter', 'Value'],
      ['Search type', 'Web'],
      ['Date', 'Last 3 months'],
    ]),
  ];
}

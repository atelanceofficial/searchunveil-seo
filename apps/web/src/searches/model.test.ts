import { importSearchConsole, type SearchConsoleExport } from '@searchunveil/core';
import { beforeAll, describe, expect, it } from 'vitest';
import { sampleSearchConsoleFiles } from '../samples/search-console.ts';
import {
  matching,
  NO_FILTER,
  periodOf,
  readSearches,
  sourceOf,
  START,
  startWith,
  type Searches,
} from './model.ts';

async function open(files: Parameters<typeof importSearchConsole>[0]) {
  const imported = await importSearchConsole(files);
  if (!imported.ok) throw new Error('The export could not be read.');
  return imported.value;
}

const csv = (name: string, lines: readonly string[]) => ({
  name,
  blob: new Blob([lines.join('\n')]),
});

const HEAD = 'Top queries,Clicks,Impressions,CTR,Position';

type Row = readonly [key: string, clicks: number, impressions: number, position: number];

/** Reads an export of these searches, with pages of the site `acme.com`. */
async function searchesOf(rows: readonly Row[]): Promise<Searches> {
  const line = ([key, clicks, impressions, position]: Row) =>
    `${key},${String(clicks)},${String(impressions)},${((100 * clicks) / impressions).toFixed(2)}%,${String(position)}`;
  const read = readSearches(
    await open([
      csv('Queries.csv', [HEAD, ...rows.map(line)]),
      csv('Pages.csv', [
        'Top pages,Clicks,Impressions,CTR,Position',
        'https://acme.com/,9,90,10%,2',
      ]),
    ]),
  );
  if (read === null) throw new Error('These rows hold no searches.');
  return read;
}

const gapOf = ({ list }: Searches, key: string) => list.find((search) => search.key === key)?.gap;

let data: SearchConsoleExport;
let searches: Searches;

beforeAll(async () => {
  data = await open(await sampleSearchConsoleFiles('en', '2026-07-30'));
  const read = readSearches(data);
  if (read === null) throw new Error('The sample lists no searches.');
  searches = read;
});

const named = (key: string) => searches.list.findIndex((search) => search.key === key);

describe('readSearches', () => {
  it('keeps every search of the export, the most seen first', () => {
    expect(searches.list).toHaveLength(138);
    expect(searches.unplaced).toBe(0);
    const seen = searches.list.map((search) => search.impressions);
    expect(seen).toEqual([...seen].sort((a, b) => b - a));
  });

  it('puts every search into exactly one topic', () => {
    const members = searches.topics.flatMap((topic) => topic.members);
    expect([...members].sort((a, b) => a - b)).toEqual(searches.list.map((_, index) => index));
    searches.list.forEach((search, index) => {
      expect(searches.topics[search.topic]?.members).toContain(index);
    });
  });

  it('counts the click rate from clicks and impressions', () => {
    const search = searches.list[named('best hiking socks')];
    expect(search).toMatchObject({ clicks: 60, impressions: 2400, rate: 0.025, position: 2.4 });
    expect(search?.usual?.standing).toBe('less');
  });

  it('compares nothing when the export has too few clicks', async () => {
    const small = readSearches(await open([csv('Queries.csv', [HEAD, 'tent,1,40,2.5%,6.1'])]));
    expect(small?.gap).toBe('few');
    expect(small?.list[0]?.usual).toBeNull();
    expect(small === null ? null : startWith(small)).toEqual([]);
  });

  it('answers null when there are no searches to show', async () => {
    const devices = csv('Devices.csv', [
      'Device,Clicks,Impressions,CTR,Position',
      'Mobile,5,90,5.6%,7',
    ]);
    expect(readSearches(await open([devices]))).toBeNull();
  });
});

describe('what a search is compared with', () => {
  const own: readonly Row[] = [
    ['acme', 600, 1000, 1.1],
    ['acme shoes', 110, 200, 1.2],
    ['acme store', 90, 160, 1.3],
    ['acme returns', 60, 110, 1.4],
    ['acme boots', 50, 90, 1.5],
    ['acme coats', 40, 80, 1.6],
  ];
  const ordinary = ['buy shoes', 'red boots', 'rain coat', 'wool hat', 'sun hat', 'belt', 'scarf'];

  it('is never the standard of the site’s own name', async () => {
    const few = await searchesOf([
      ...own,
      ...ordinary.map((key, i): Row => [key, 3 + i, 400, 2 + i]),
    ]);
    expect(few.gap).toBe('few');
    expect(startWith(few)).toEqual([]);

    const more = await searchesOf([
      ...own,
      ...[...ordinary, 'gloves', 'socks', 'bags'].map((key, i): Row => {
        const position = 1 + i / 2;
        return [key, Math.round(60 / position), 1000, position];
      }),
    ]);
    expect(more.gap).toBeNull();
    expect(gapOf(more, 'acme')).toBe('own');
    expect(startWith(more)).toEqual([]);
  });

  it('is the own name only where the export holds nothing else', async () => {
    const only = await searchesOf(
      Array.from({ length: 24 }, (_, i): Row => {
        const position = 1 + i / 10;
        return [`acme ${String(i)}`, Math.round(500 / position), 1000, position];
      }),
    );
    expect(only.gap).toBeNull();
    expect(only.list.every((search) => search.usual !== null)).toBe(true);
  });

  it('is nothing where the export shows no other searches nearby', async () => {
    const far = Array.from({ length: 30 }, (_, i): Row => {
      const position = 12 + i;
      return [`far ${String(i)}`, Math.round(360 / position), 1000, position];
    });
    const read = await searchesOf([...far, ['top one', 20, 1000, 1]]);
    expect(read.gap).toBeNull();
    expect(gapOf(read, 'top one')).toBe('alone');
    expect(gapOf(read, 'far 15')).toBeNull();
    expect(startWith(read)).toEqual([]);
  });

  it('is nothing when all searches have the same position, however many clicks', async () => {
    const same = await searchesOf(
      Array.from({ length: 60 }, (_, i): Row => [`same ${String(i)}`, 300, 900, 1 + (i % 3) / 10]),
    );
    expect(same.gap).toBe('alike');
    expect(same.list.every((search) => search.usual === null && search.gap === null)).toBe(true);
  });

  it('leaves out a search whose counts cannot be true', async () => {
    const rows = Array.from({ length: 12 }, (_, i): Row => {
      const position = 1 + i / 2;
      return [`search ${String(i)}`, Math.round(300 / position), 1000, position];
    });
    const read = await searchesOf([...rows, ['odd', 5, 3, 2]]);
    expect(gapOf(read, 'odd')).toBe('wrong');
  });
});

describe('startWith', () => {
  it('lists few searches, the largest difference first', () => {
    const first = startWith(searches);
    expect(first.length).toBeGreaterThan(1);
    expect(first.length).toBeLessThanOrEqual(START);
    expect(first[0]?.index).toBe(named('best hiking socks'));
    const missing = first.map((each) => each.missing);
    expect(missing).toEqual([...missing].sort((a, b) => b - a));
  });

  it('lists only searches with clearly fewer clicks than usual, by the measured difference', () => {
    for (const { index, missing } of startWith(searches)) {
      const search = searches.list[index];
      expect(search?.usual?.standing).toBe('less');
      const usualClicks = (search?.usual?.rate ?? 0) * (search?.impressions ?? 0);
      expect(missing).toBe(Math.round(usualClicks - (search?.clicks ?? 0)));
    }
  });
});

describe('matching', () => {
  const keys = (filter: Partial<typeof NO_FILTER>) =>
    matching(searches, { ...NO_FILTER, ...filter }).map((index) => searches.list[index]);

  it('keeps everything without a filter', () => {
    expect(keys({})).toHaveLength(138);
  });

  it('separates the first and the second page', () => {
    expect(keys({ choice: 'page-one' }).every((search) => (search?.position ?? 99) <= 10)).toBe(
      true,
    );
    const second = keys({ choice: 'page-two' });
    expect(second.length).toBeGreaterThan(0);
    expect(second.every((s) => (s?.position ?? 0) > 10 && (s?.position ?? 99) <= 20)).toBe(true);
  });

  it('combines words, topic and choice', () => {
    const topic = searches.list[named('best hiking socks')]?.topic ?? null;
    const found = keys({ text: 'HIKING socks', topic, choice: 'less' });
    expect(found.map((search) => search?.key)).toEqual(['best hiking socks']);
    expect(keys({ text: 'no such search' })).toEqual([]);
  });

  it('finds questions', () => {
    const questions = keys({ choice: 'questions' }).map((search) => search?.key);
    expect(questions).toContain('how to waterproof a tent');
    expect(questions).not.toContain('best hiking socks');
  });
});

describe('what the page says about the export', () => {
  it('names the site and the days', () => {
    expect(sourceOf(data)).toBe('example.com');
    expect(periodOf(data)).toEqual({ start: '2026-04-29', end: '2026-07-27' });
  });

  it('names the file when no page tells the site', async () => {
    const alone = await open([csv('Queries.csv', [HEAD, 'tent,1,40,2.5%,6.1'])]);
    expect(sourceOf(alone)).toBe('Queries.csv');
    expect(periodOf(alone)).toBeNull();
  });
});

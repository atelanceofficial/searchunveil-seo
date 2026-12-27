import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { groupTopics } from './topics.ts';

const equal = (keys: readonly string[]) => keys.map((key) => ({ key, weight: 100 }));

/** The groups by name, with the searches themselves instead of their positions. */
function named(keys: readonly string[], options?: Parameters<typeof groupTopics>[1]) {
  const { groups, rest } = groupTopics(equal(keys), options);
  return {
    ...Object.fromEntries(
      groups.map(({ label, members }) => [label, members.map((index) => keys[index])]),
    ),
    rest: rest.map((index) => keys[index]),
  };
}

describe('groupTopics', () => {
  it('names groups after the word or phrase their searches share', () => {
    expect(
      named([
        'sleeping bag liner',
        'tent pole repair',
        'how to wash a sleeping bag',
        'best tent for wind',
        'headlamp',
        'winter sleeping bag',
        'tent',
      ]),
    ).toEqual({
      'sleeping bag': ['sleeping bag liner', 'how to wash a sleeping bag', 'winter sleeping bag'],
      tent: ['tent pole repair', 'best tent for wind', 'tent'],
      rest: ['headlamp'],
    });
  });

  it('lets a narrower topic stand next to a broad one', () => {
    const { rest, ...groups } = named([
      ...['hiking boots', 'waterproof hiking boots', 'hiking boots care', 'vegan hiking boots'],
      ...['hiking near me', 'hiking snacks', 'dog hiking gear'],
      ...['rain jacket', 'camping stove', 'compass', 'water filter', 'snowshoes', 'headlamp'],
    ]);
    expect(Object.keys(groups).sort()).toEqual(['hiking', 'hiking boots']);
    expect(groups).toHaveProperty(['hiking boots', 'length'], 4);
    expect(rest).toHaveLength(6);
  });

  it('puts the group that is seen most first', () => {
    const { groups } = groupTopics([
      { key: 'green tea', weight: 10 },
      { key: 'tea pot', weight: 10 },
      { key: 'coffee beans', weight: 500 },
      { key: 'coffee mill', weight: 5 },
      { key: 'sugar', weight: 9 },
    ]);
    expect(groups.map((group) => group.label)).toEqual(['coffee', 'tea']);
  });

  it('joins a word with its endings, spelled as most people write it', () => {
    expect(
      named(['boots men', 'boots women', 'boot', 'kettle', 'lamp', 'chair', 'table']),
    ).toMatchObject({ boots: ['boots men', 'boots women', 'boot'] });
    expect(
      named(['kahve', 'kahvesi taze', 'kahveler', 'çay', 'fincan', 'şeker', 'süt için']),
    ).toMatchObject({ kahve: ['kahve', 'kahvesi taze', 'kahveler'] });
    expect(
      named(['Kaffeemühle test', 'kaffeemühlen vergleich', 'Tasse', 'Löffel', 'Kanne', 'Filter']),
    ).toMatchObject({ kaffeemühle: ['Kaffeemühle test', 'kaffeemühlen vergleich'] });
  });

  it('keeps words apart that only begin alike', () => {
    const { rest, ...groups } = named(['back pain', 'backpack', 'water', 'waterproof', 'head']);
    expect(groups).toEqual({});
    expect(rest).toHaveLength(5);
  });

  it('ignores what says nothing about the topic', () => {
    const { rest, ...groups } = named([
      'best price for tea',
      'best price for sugar',
      'how to buy milk',
      'how to buy bread',
      '2024 cups',
      '2024 plates',
    ]);
    expect(groups).toEqual({});
    expect(rest).toHaveLength(6);
  });

  it('names no group after the site itself', () => {
    const keys = ['acme lamp', 'acme chair', 'acme sofa', 'lamp', 'table'];
    expect(named(keys, { exclude: ['acme'] })).toEqual({
      lamp: ['acme lamp', 'lamp'],
      rest: ['acme chair', 'acme sofa', 'table'],
    });
  });

  it('reads languages without spaces, and the Arabic article', () => {
    expect(named(['咖啡豆保存', '咖啡豆推荐', '帐篷推荐', '帐篷怎么搭', '睡袋'])).toEqual({
      咖啡豆: ['咖啡豆保存', '咖啡豆推荐'],
      帐篷: ['帐篷推荐', '帐篷怎么搭'],
      rest: ['睡袋'],
    });
    expect(named(['القهوة العربية', 'قهوة عربية', 'خيمة'])).toMatchObject({ rest: ['خيمة'] });
  });

  it('still groups when all searches share one word', () => {
    expect(named(['tent pole', 'tent rope', 'tent light'])).toEqual({
      tent: ['tent pole', 'tent rope', 'tent light'],
      rest: [],
    });
  });

  it('makes no more groups than asked for', () => {
    const keys = ['red tea', 'tea pot', 'red wine', 'wine glass', 'oak desk', 'desk lamp'];
    expect(groupTopics(equal(keys), { limit: 2 }).groups).toHaveLength(2);
    expect(groupTopics(equal(keys), { limit: 0 })).toEqual({
      groups: [],
      rest: [0, 1, 2, 3, 4, 5],
    });
    expect(groupTopics([])).toEqual({ groups: [], rest: [] });
  });

  it('puts every search in exactly one place, whatever the order of the export', () => {
    const word = fc.constantFrom('tent', 'tents', 'pole', 'rain', 'jacket', 'boots', 'for', '咖啡');
    const search = fc.array(word, { minLength: 1, maxLength: 4 }).map((words) => words.join(' '));
    const list = fc.uniqueArray(
      fc.record({ key: search, weight: fc.integer({ min: 0, max: 5000 }) }),
      { selector: (row) => row.key, maxLength: 40 },
    );
    fc.assert(
      fc.property(list, fc.integer({ min: 0, max: 9 }), (rows, limit) => {
        const { groups, rest } = groupTopics(rows, { limit });
        const all = [...groups.flatMap((group) => group.members), ...rest];
        expect([...all].sort((a, b) => a - b)).toEqual(rows.map((_, index) => index));
        expect(groups.length).toBeLessThanOrEqual(limit);
        for (const { label, members } of groups) {
          expect(label).not.toBe('');
          expect(members.length).toBeGreaterThanOrEqual(2);
        }

        const mixed = [...rows].reverse();
        const other = groupTopics(mixed, { limit });
        const names = (found: typeof other, list: typeof rows) =>
          found.groups.map(({ label, members }) => [
            label,
            members.map((index) => list[index]?.key).sort(),
          ]);
        expect(names(other, mixed)).toEqual(names({ groups, rest }, rows));
      }),
    );
  });
});

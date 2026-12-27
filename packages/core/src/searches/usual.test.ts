import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { fitClickCurve, type ClickCurve } from './curve.ts';
import type { CurveRow } from './types.ts';
import { compareWithUsual, USUAL_RULES } from './usual.ts';

/** A curve that is known exactly: 40% at the top, half as much at twice the position. */
const exact: ClickCurve = {
  rateRange: (position) => ({
    value: 0.4 / position,
    low: 0.4 / position,
    high: 0.4 / position,
  }),
};

/** Enough other searches at every position from 1 to 100. */
const everywhere: readonly CurveRow[] = Array.from({ length: 100 }, (_, i) =>
  Array.from({ length: 5 }, () => ({ clicks: 0, impressions: 1000, position: i + 1 })),
).flat();

const compare = (row: CurveRow, curve = exact, others = everywhere) => {
  const result = compareWithUsual(curve, others)(row);
  if (typeof result === 'string') throw new Error(`Not compared: ${result}`);
  return result;
};
const at = (clicks: number, impressions: number, position: number) =>
  compare({ clicks, impressions, position });

describe('compareWithUsual', () => {
  it('counts the clicks that are missing or extra', () => {
    expect(at(30, 1000, 4)).toEqual({ rate: 0.1, difference: -70, standing: 'less' });
    expect(at(100, 1000, 4)).toEqual({ rate: 0.1, difference: 0, standing: 'usual' });
    expect(at(200, 1000, 4)).toEqual({ rate: 0.1, difference: 100, standing: 'more' });
  });

  it('names no difference that chance explains', () => {
    // Usual would be 3 clicks: none at all happens often enough.
    expect(at(0, 30, 4).standing).toBe('usual');
    expect(at(0, 300, 4).standing).toBe('less');
    // Nine times the usual rate, but two clicks are two clicks.
    expect(at(2, 3, 5).standing).toBe('usual');
  });

  it('names no difference that is small, however sure it is', () => {
    expect(at(85_000, 1_000_000, 4).standing).toBe('usual');
    expect(at(79_000, 1_000_000, 4).standing).toBe('less');
    expect(at(120_000, 1_000_000, 4).standing).toBe('usual');
  });

  it('names no difference when the curve itself is unsure', () => {
    const unsure: ClickCurve = {
      ...exact,
      rateRange: (position) => ({
        value: 0.4 / position,
        low: 0.1 / position,
        high: 1.6 / position,
      }),
    };
    const row = { clicks: 40, impressions: 1000, position: 4 };
    expect(compare(row, exact).standing).toBe('less');
    expect(compare(row, unsure).standing).toBe('usual');
  });

  it('says when a position or the counts cannot be true', () => {
    for (const row of [
      { clicks: 5, impressions: 100, position: null },
      { clicks: 0, impressions: 0, position: 4 },
      { clicks: 200, impressions: 100, position: 4 },
    ]) {
      expect(compareWithUsual(exact, everywhere)(row)).toBe('wrong');
    }
  });

  it('compares only where the export shows enough other searches', () => {
    const row = { clicks: 30, impressions: 1000, position: 4 };
    const others = (count: number, position: number, impressions = 1000) =>
      Array.from({ length: count }, () => ({ clicks: 9, impressions, position }));
    expect(compareWithUsual(exact, [])(row)).toBe('alone');
    expect(compareWithUsual(exact, others(4, 4))(row)).toBe('alone');
    // The search itself is no other search.
    expect(compareWithUsual(exact, [...others(4, 4), row])(row)).toBe('alone');
    expect(compare(row, exact, others(5, 4)).standing).toBe('less');
    expect(compare(row, exact, others(5, 6)).standing).toBe('less');
    expect(compareWithUsual(exact, others(500, 6.1))(row)).toBe('alone');
    expect(compareWithUsual(exact, others(500, 2.6))(row)).toBe('alone');
    // Many searches that hardly anyone saw tell no click rate either.
    expect(compareWithUsual(exact, others(5, 4, 9))(row)).toBe('alone');
  });

  it('counts the searches nearby just as a look at each of them would', () => {
    const row = fc.record({
      clicks: fc.constant(0),
      impressions: fc.integer({ min: 0, max: 50 }),
      position: fc.option(fc.integer({ min: 0, max: 60 }).map((tenths) => tenths / 10)),
    });
    fc.assert(
      fc.property(fc.array(row, { maxLength: 40 }), (rows) => {
        const compared = rows.map(compareWithUsual(exact, rows));
        rows.forEach((one, i) => {
          const place = (position: number | null) => Math.max(1, position ?? 0);
          const near = rows.filter(
            (other) =>
              other !== one &&
              other.position !== null &&
              other.impressions > 0 &&
              Math.max(place(other.position), place(one.position)) <=
                Math.min(place(other.position), place(one.position)) * USUAL_RULES.near,
          );
          const clicks =
            (0.4 / (one.position ?? 1)) * near.reduce((sum, other) => sum + other.impressions, 0);
          const wrong = one.position === null || one.impressions === 0;
          const alone = near.length < USUAL_RULES.minNear || clicks < USUAL_RULES.minClicks;
          if (wrong) expect(compared[i]).toBe('wrong');
          else if (alone) expect(compared[i]).toBe('alone');
          else expect(compared[i]).toBeTypeOf('object');
        });
      }),
    );
  });

  it('rarely blames chance on a search that is clicked as usual', () => {
    // Clicks drawn at exactly the usual rate: hardly any of them may be called unusual.
    let state = 7;
    const random = () => {
      state = (Math.imul(state, 1_103_515_245) + 12_345) & 0x7fffffff;
      return state / 0x7fffffff;
    };
    let named = 0;
    const searches = 2000;
    for (let i = 0; i < searches; i++) {
      const impressions = 50 + Math.floor(random() * 400);
      const position = 1 + random() * 14;
      let clicks = 0;
      for (let seen = 0; seen < impressions; seen++) if (random() < 0.4 / position) clicks++;
      if (at(clicks, impressions, position).standing !== 'usual') named++;
    }
    expect(named / searches).toBeLessThan(0.01);
  });

  it('agrees with itself for every search and every learned curve', () => {
    const rows = [1, 1.5, 2, 3, 4, 6, 8, 11, 15, 22].map((position) => ({
      clicks: Math.round(700 / position),
      impressions: 2000,
      position,
    }));
    const curve = fitClickCurve(rows);
    if (typeof curve === 'string') throw new Error('Nothing could be learned from these rows');
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 1e6 }),
        fc.double({ min: 0, max: 1, noNaN: true }),
        fc.double({ min: 1, max: 100, noNaN: true }),
        (impressions, share, position) => {
          const clicks = Math.floor(impressions * share);
          const result = compare({ clicks, impressions, position }, curve);
          expect(result.difference).toBeCloseTo(clicks - impressions * result.rate, 6);
          if (result.standing === 'usual') return;
          expect(Math.abs(result.difference)).toBeGreaterThanOrEqual(USUAL_RULES.minClicks);
          expect(result.difference > 0).toBe(result.standing === 'more');
        },
      ),
    );
  });
});

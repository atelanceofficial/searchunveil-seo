import { createTranslator, type UsualComparison } from '@searchunveil/core';
import { describe, expect, it } from 'vitest';
import { loadCatalogs } from '../lib/i18n.tsx';
import type { Gap, Search } from './model.ts';
import { comparisonText, nextText, readSearch } from './words.ts';

const plain = (text: string | null) =>
  (text ?? '').replace(/[\u2066-\u2069]/g, '').replace(/\u00a0/g, ' ');

const catalogs = await loadCatalogs('en');
const t = createTranslator('en', { ...catalogs.core, ...catalogs.ui });

const search = (
  position: number,
  usual: UsualComparison | null,
  gap: Gap | null = null,
): Search => ({
  key: 'best hiking socks',
  clicks: 60,
  impressions: 2400,
  rate: 0.025,
  position,
  earlier: null,
  topic: 0,
  question: false,
  usual,
  gap,
});
const less: UsualComparison = { rate: 0.17, difference: -348, standing: 'less' };
const usual: UsualComparison = { rate: 0.026, difference: -2, standing: 'usual' };

describe('comparisonText', () => {
  it('says how the click rate compares with what is usual at the position', () => {
    expect(plain(comparisonText(search(2.4, less), t))).toBe(
      'Clicked less than usual. Your searches at this position typically have a click-through rate of 17%.',
    );
    expect(plain(comparisonText(search(2.4, usual), t))).toMatch(
      /^No clear difference from usual\./,
    );
    expect(plain(comparisonText(search(2.4, { ...less, standing: 'more' }), t))).toMatch(
      /^Clicked more than usual\./,
    );
  });

  it('gives the true reason when one search cannot be compared', () => {
    expect(comparisonText(search(1.1, null, 'own'), t)).toMatch(/your site’s name/);
    expect(comparisonText(search(1, null, 'alone'), t)).toMatch(/too few, or were seen too rarely/);
    expect(comparisonText(search(3, null, 'wrong'), t)).toMatch(/more clicks than impressions/);
  });

  it('leaves the reason to the page when no search can be compared', () => {
    expect(comparisonText(search(2.4, null), t)).toBeNull();
  });
});

describe('nextText', () => {
  const many = [search(1, usual), search(9, usual)];
  const next = (one: Search, list: readonly Search[] = many) => nextText(one, { list }, t);

  it('starts with the title when a well-placed search is passed over', () => {
    expect(next(search(2.4, less))).toMatch(/title and description/);
  });

  it('starts with the page when the search is past the first page', () => {
    expect(next(search(14, usual))).toMatch(/first lines/);
    expect(next(search(34, less))).toMatch(/first lines/);
  });

  it('looks at the pages above, or sends the reader on', () => {
    expect(next(search(6, usual))).toMatch(/above yours/);
    expect(next(search(1.4, usual))).toMatch(/Nothing stands out/);
  });

  it('says nothing near the top that it does not know', () => {
    expect(next(search(1.4, null, 'own'))).toBeNull();
    expect(next(search(1.4, null))).toBeNull();
    expect(next(search(1.4, { ...usual, standing: 'more' }))).toBeNull();
    // There is no other search to look at.
    const only = search(1.4, usual);
    expect(next(only, [only])).toBeNull();
  });
});

describe('readSearch', () => {
  it('says in words what the chart shows by place, size and color', () => {
    expect(plain(readSearch(search(2.4, less), t))).toBe(
      'best hiking socks: position 2.4, 2,400 impressions, 60 clicks. Click-through rate: Less than usual',
    );
  });
});

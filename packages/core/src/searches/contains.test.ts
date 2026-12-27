import { describe, expect, it } from 'vitest';
import { containsWords } from './contains.ts';

describe('containsWords', () => {
  it('finds words in any order, and while they are being typed', () => {
    expect(containsWords('best tent for wind', 'wind tent')).toBe(true);
    expect(containsWords('best tent for wind', 'ten')).toBe(true);
    expect(containsWords('best tent for wind', 'tent rain')).toBe(false);
  });

  it('ignores case, accents and punctuation', () => {
    expect(containsWords('IŞIKLI ÇADIR', 'ışıklı çadır')).toBe(true);
    expect(containsWords('café à emporter', 'CAFE')).toBe(true);
    expect(containsWords('2-person tent', '2 person')).toBe(true);
    expect(containsWords('徒步靴推荐', '靴')).toBe(true);
  });

  it('keeps every search while nothing is typed', () => {
    expect(containsWords('tent', '')).toBe(true);
    expect(containsWords('tent', ' - ')).toBe(true);
  });
});

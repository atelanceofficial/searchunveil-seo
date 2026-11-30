import { describe, expect, it } from 'vitest';
import { addDays, localToday, msUntilNextLocalDay } from './dates.ts';

describe('the person’s calendar', () => {
  it('reads today from the local clock', () => {
    expect(localToday(new Date(2026, 10, 30, 23, 59, 59))).toBe('2026-11-30');
    expect(localToday(new Date(2026, 11, 1, 0, 0, 0))).toBe('2026-12-01');
  });

  it('knows how long until the next day begins', () => {
    expect(msUntilNextLocalDay(new Date(2026, 10, 30, 23, 59, 0))).toBe(60_000);
    expect(msUntilNextLocalDay(new Date(2026, 11, 31, 23, 59, 59, 500))).toBe(500);
    // At midnight the whole day lies ahead, however long daylight saving time makes it.
    const midnight = new Date(2026, 11, 1);
    expect(msUntilNextLocalDay(midnight)).toBe(
      new Date(2026, 11, 2).getTime() - midnight.getTime(),
    );
  });

  it('counts days across months, years and leap days', () => {
    expect(addDays('2026-11-30', -3)).toBe('2026-11-27');
    expect(addDays('2027-01-02', -3)).toBe('2026-12-30');
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29');
  });
});

import { describe, expect, it } from 'vitest';
import { firstLook, sunAt, wrapDegrees } from './sun.ts';

const at = (time: string) => sunAt(new Date(time));

describe('sunAt', () => {
  it('stands over the equator at the equinoxes and over the tropics at the solstices', () => {
    // Moments published by the U.S. Naval Observatory for 2026.
    expect(at('2026-03-20T14:46:00Z').latitude).toBeCloseTo(0, 1);
    expect(at('2026-06-21T08:25:00Z').latitude).toBeCloseTo(23.44, 1);
    expect(at('2026-09-23T00:05:00Z').latitude).toBeCloseTo(0, 1);
    expect(at('2026-12-21T20:50:00Z').latitude).toBeCloseTo(-23.44, 1);
  });

  it('passes Greenwich before noon in November and after noon in February, as sundials do', () => {
    // The sundial is 16.4 minutes ahead of the clock in early November and 14.2 behind in
    // mid-February. The sun moves one degree in four minutes.
    expect(at('2026-11-03T12:00:00Z').longitude).toBeCloseTo(-16.4 / 4, 1);
    expect(at('2026-02-11T12:00:00Z').longitude).toBeCloseTo(14.2 / 4, 1);
  });

  it('moves west by fifteen degrees an hour', () => {
    const noon = at('2026-05-05T12:00:00Z').longitude;
    expect(wrapDegrees(at('2026-05-05T13:00:00Z').longitude - noon)).toBeCloseTo(-15, 1);
    expect(wrapDegrees(at('2026-05-06T12:00:00Z').longitude - noon)).toBeCloseTo(0, 1);
  });
});

describe('firstLook', () => {
  it('shows mostly daylight at every hour in every time zone', () => {
    for (let hour = 0; hour < 24; hour++) {
      const now = new Date(Date.UTC(2026, 11, 26, hour));
      for (let zone = -12; zone <= 14; zone++) {
        const away = Math.abs(
          wrapDegrees(firstLook(now, zone * 60).longitude - sunAt(now).longitude),
        );
        expect(away).toBeGreaterThanOrEqual(33.9);
        expect(away).toBeLessThanOrEqual(56.1);
      }
    }
  });

  it('looks at the part of the world the reader is in when the sun is there', () => {
    // Early afternoon in Istanbul, three hours ahead of UTC and 29 degrees east.
    const look = firstLook(new Date('2026-06-15T12:00:00Z'), 180);
    expect(Math.abs(wrapDegrees(look.longitude - 29))).toBeLessThan(20);
  });
});

describe('wrapDegrees', () => {
  it('keeps angles between -180 and 180', () => {
    expect(wrapDegrees(190)).toBe(-170);
    expect(wrapDegrees(-190)).toBe(170);
    expect(wrapDegrees(720)).toBe(0);
  });
});

import { analyzeSearchConsole, importSearchConsole } from '@searchunveil/core';
import { describe, expect, it } from 'vitest';
import { sampleSearchConsoleFiles } from '../samples/search-console.ts';
import { connect } from './routes.ts';
import { cloudPeriod, cloudRay, ringPeriod, ringRay } from './saturn.ts';
import { dailyMarks } from './signal.ts';

describe('Saturn in the photographic frame', () => {
  it('occludes only the far side of the rings where the planet is in front', () => {
    expect(ringRay(0, -110)).toBeNull();
    expect(ringRay(0, 110)?.weight).toBeCloseTo(1);
    expect(ringRay(320, -80)?.weight).toBeCloseTo(1);
    expect(ringRay(0, 12)).toBeNull();
    expect(ringRay(550, 0)).toBeNull();
    expect(ringRay(544, 0)?.weight).toBeCloseTo(0);
  });

  it('keeps reflected ice light off both shoulders of the enlarged disc', () => {
    expect(ringRay(232, -50)).toBeNull();
    expect(ringRay(-229, -66)).toBeNull();
    expect(ringRay(242, -50)?.weight).toBeGreaterThan(0);
    expect(ringRay(232, 50)?.weight).toBeGreaterThan(0);
  });

  it('follows the ring arc and lets clouds drift in the southern crescent', () => {
    // Across one scan line the centre is hidden while both sides are visible.
    expect(cloudRay(0, 0.68)).toBeNull();
    expect(cloudRay(-0.61, 0.68)?.weight).toBeGreaterThan(0);
    expect(cloudRay(0.61, 0.68)?.weight).toBeGreaterThan(0);
    const south = cloudRay(0, 0.81);
    expect(south?.weight).toBeGreaterThan(0);
    expect(south?.weight).toBeLessThan(0.5);
    expect(south?.row).toBeGreaterThan(0);
    expect(cloudRay(0, 1)).toBeNull();
  });

  it('uses one speed per orbit even when viewed nearly edge on', () => {
    const sameOrbit = 0.8;
    expect(ringRay(544 * sameOrbit, 0)?.period).toBeCloseTo(
      ringRay(0, 142.4 * sameOrbit)?.period ?? 0,
    );
    expect(ringPeriod(0.6)).toBeGreaterThan(120);
    expect(ringPeriod(0.6) / ringPeriod(0.9)).toBeCloseTo((0.6 / 0.9) ** 1.5);
  });

  it('carries clouds around a sphere with a faster equatorial belt and fixed limb', () => {
    expect(cloudRay(1, 0)).toBeNull();
    expect(cloudRay(0, 0.6)).toBeNull();
    expect(cloudRay(0.999, 0)?.weight).toBeLessThan(0.001);
    expect(cloudRay(0, 0)?.weight).toBe(1);
    const left = cloudRay(-0.55, 0.2);
    const right = cloudRay(0.55, 0.2);
    if (!left || !right) throw new Error('Cloud belt missing from the visible disc');
    expect(left.period).toBeCloseTo(right.period);
    expect(left.angle).toBeCloseTo(-right.angle);
    expect(cloudPeriod(0)).toBeLessThan(cloudPeriod(0.7));
    expect(cloudPeriod(0)).toBeGreaterThan(200);
  });
});

describe('connections above Earth', () => {
  it('preserves the endpoints and covers equal distances across the surface', () => {
    const { arc, span } = connect([1, 0, 0], [0, 1, 0], 0.12);
    expect(span).toBeCloseTo(Math.PI / 2);
    for (const [i, [x, y, z]] of arc.entries()) {
      const t = i / (arc.length - 1);
      expect(Math.atan2(y, x)).toBeCloseTo(t * span, 8);
      expect(z).toBe(0);
      expect(Math.hypot(x, y, z)).toBeCloseTo(1 + 4 * 0.12 * t * (1 - t), 8);
    }
  });

  it('keeps nearby connections low over the globe', () => {
    const { arc } = connect([1, 0, 0], [Math.cos(0.08), Math.sin(0.08), 0], 0.2);
    expect(Math.max(...arc.map((point) => Math.hypot(...point)))).toBeLessThan(1.014);
  });
});

describe('the two halves of the sample comparison', () => {
  it('uses one tick per day in the current period with independent metric scales', async () => {
    const input = await importSearchConsole(sampleSearchConsoleFiles('2026-12-18'));
    if (!input.ok) throw new Error('Invalid sample');
    const report = analyzeSearchConsole(input.value);
    const data = report.series.slice(-28);
    const [impressions, clicks] = dailyMarks(report);
    const peakImpressions = Math.max(...data.map((d) => d.impressions));
    const peakClicks = Math.max(...data.map((d) => d.clicks));
    expect(impressions).toEqual(data.map((d) => d.impressions / peakImpressions));
    expect(clicks).toEqual(data.map((d) => d.clicks / peakClicks));
    expect(dailyMarks({ ...report, comparison: null })).toEqual([[], []]);
    const zeros = report.series.map((d) => ({ ...d, clicks: 0 }));
    expect(dailyMarks({ ...report, series: zeros })[1]).toEqual(data.map(() => 0));
  });
});

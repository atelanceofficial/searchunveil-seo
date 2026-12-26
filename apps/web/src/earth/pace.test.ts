import { describe, expect, it } from 'vitest';
import { createPace } from './pace.ts';

/** Runs a pretend device until the resolution stops changing. */
function run(cost: (density: number) => number, frames = 1500) {
  const pace = createPace();
  let state = { density: 1, hopeless: false };
  for (let i = 0; i < frames && !state.hopeless; i++) state = pace.frame(cost(state.density));
  return state;
}

describe('createPace', () => {
  it('leaves a fast device at full resolution', () => {
    expect(run(() => 8.3)).toEqual({ density: 1, hopeless: false });
    expect(run(() => 16.7)).toEqual({ density: 1, hopeless: false });
  });

  it('draws fewer pixels until motion is smooth', () => {
    // 40 ms at full size, shrinking with the number of pixels, on a 60 Hz screen.
    const state = run((density) => Math.max(16.7, 40 * density * density));
    expect(state.hopeless).toBe(false);
    expect(state.density).toBeLessThan(0.75);
    expect(state.density).toBeGreaterThan(0.5);
  });

  it('keeps the resolution when the screen itself is slow', () => {
    expect(run(() => 33.4)).toEqual({ density: 1, hopeless: false });
  });

  it('gives up only when even small pictures take far too long', () => {
    expect(run(() => 300).hopeless).toBe(true);
    expect(run((density) => 900 * density).hopeless).toBe(true);
  });

  it('ignores the pause while the page was in the background', () => {
    const pace = createPace();
    for (let i = 0; i < 30; i++) pace.frame(16.7);
    expect(pace.frame(60_000)).toEqual({ density: 1, hopeless: false });
    for (let i = 0; i < 200; i++) pace.frame(16.7);
    expect(pace.frame(16.7)).toEqual({ density: 1, hopeless: false });
  });
});

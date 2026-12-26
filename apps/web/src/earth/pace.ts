/**
 * Keeps motion smooth by drawing fewer pixels when a device cannot keep up. It learns from
 * the time between frames, and notices when the screen itself is slow, as phones are while
 * saving power: then a smaller picture would only be blurrier.
 */

const FRAMES = 40;
/** Milliseconds per frame that still feel smooth. */
const SMOOTH = 21;
const STEP = 0.78;
/** Longer pauses mean the page was in the background, not that drawing is slow. */
const AWAY = 400;

export interface Pace {
  /** Share of the device's best resolution to draw at, from `lowest` to 1. */
  readonly density: number;
  /** Too slow to be worth showing, even at the lowest resolution. */
  readonly hopeless: boolean;
}

export function createPace(lowest = 0.45): { readonly frame: (milliseconds: number) => Pace } {
  let density = 1;
  let hopeless = false;
  let settled = false;
  let sum = 0;
  let frames = 0;
  let before: { readonly mean: number; readonly density: number } | undefined;
  return {
    frame: (milliseconds) => {
      if (settled || milliseconds > AWAY) {
        // One very slow frame says nothing; a hundred of them would.
        if (!settled) hopeless = ++frames > 12 && sum === 0;
        return { density, hopeless };
      }
      sum += milliseconds;
      if (++frames < FRAMES) return { density, hopeless };
      const mean = sum / frames;
      sum = 0;
      frames = 0;
      if (mean <= SMOOTH) {
        // Fast enough twice in a row: stop measuring.
        settled = before?.mean === 0;
        before = { mean: 0, density };
      } else if (before !== undefined && before.mean > 0 && mean > before.mean * 0.88) {
        // Fewer pixels did not help, so something else sets the pace.
        if (mean > 110) hopeless = true;
        else density = before.density;
        settled = true;
      } else if (density <= lowest) {
        hopeless = mean > 110;
        settled = true;
      } else {
        before = { mean, density };
        density = Math.max(lowest, density * STEP);
      }
      return { density, hopeless };
    },
  };
}

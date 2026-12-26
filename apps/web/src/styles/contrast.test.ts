import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * Reads the color tokens straight from app.css and checks WCAG 2.2 contrast,
 * so a palette change cannot quietly make text unreadable.
 */

const css = readFileSync(new URL('./app.css', import.meta.url), 'utf8');

/** The declarations of the first rule written exactly as `selector {`. */
function block(selector: string): string {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`app.css has no rule for ${selector}`);
  return css.slice(start, css.indexOf('}', start));
}

function hexTokens(source: string): Map<string, string> {
  const result = new Map<string, string>();
  for (const match of source.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/gi)) {
    result.set(match[1] ?? '', match[2] ?? '');
  }
  return result;
}

const palette = hexTokens(block(':root'));

describe('screen palette', () => {
  it('uses the same dark ground for every system setting', () => {
    expect(palette.get('color-canvas')).toBe('#060b13');
    expect(css).not.toMatch(/prefers-color-scheme|data-theme/);
  });

  it('uses dark native controls even before JavaScript loads', () => {
    for (const template of ['../../index.html', '../../live/index.html']) {
      expect(readFileSync(new URL(template, import.meta.url), 'utf8')).toContain(
        '<meta name="color-scheme" content="dark"',
      );
    }
    expect(css).toMatch(/:root\s*\{\s*color-scheme:\s*dark;/);
  });
});

function luminance(hex: string): number {
  const channel = (offset: number) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

export function contrast(a: string, b: string): number {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (high + 0.05) / (low + 0.05);
}

/** [foreground, background, minimum ratio]: 4.5 for text, 3 for icons, borders and focus. */
const PAIRS: readonly (readonly [string, string, number])[] = [
  ['color-text', 'color-canvas', 4.5],
  ['color-text', 'color-surface', 4.5],
  ['color-text', 'color-surface-sunken', 4.5],
  ['color-text-soft', 'color-canvas', 4.5],
  ['color-text-soft', 'color-surface', 4.5],
  ['color-text-muted', 'color-canvas', 4.5],
  ['color-text-muted', 'color-surface', 4.5],
  ['color-text-muted', 'color-surface-sunken', 4.5],
  // Placeholders are lighter than typed text but are still text.
  ['color-text-faint', 'color-canvas', 4.5],
  ['color-text-faint', 'color-surface', 4.5],
  ['color-text-faint', 'color-surface-sunken', 4.5],
  ['color-accent', 'color-canvas', 4.5],
  ['color-accent', 'color-surface', 4.5],
  ['color-text', 'color-accent-soft', 4.5],
  ['color-on-primary', 'color-primary', 4.5],
  ['color-primary', 'color-canvas', 3],
  ['color-focus', 'color-canvas', 3],
  ['color-focus', 'color-surface', 3],
  ['color-border-strong', 'color-surface', 3],
  ['color-border-strong', 'color-canvas', 3],
  ['color-attention', 'color-surface', 4.5],
  ['color-review', 'color-surface', 4.5],
  ['color-good', 'color-surface', 4.5],
  ['color-info', 'color-surface', 4.5],
  ['color-text', 'color-attention-soft', 4.5],
  ['color-text', 'color-review-soft', 4.5],
  ['color-text', 'color-good-soft', 4.5],
  ['color-text', 'color-info-soft', 4.5],
  // Metric changes are written in these colors on their tints, so they must read as text.
  ['color-attention', 'color-attention-soft', 4.5],
  ['color-review', 'color-review-soft', 3],
  ['color-good', 'color-good-soft', 4.5],
  ['color-info', 'color-info-soft', 3],
  ['color-chart', 'color-surface', 3],
  ['color-mist', 'color-surface', 3],
  ['color-chart-daily', 'color-surface', 3],
  ['color-clicked-less', 'color-canvas', 3],
  ['color-clicked-less', 'color-surface', 3],
  ['color-clicked-usual', 'color-canvas', 3],
  ['color-clicked-usual', 'color-surface', 3],
  ['color-clicked-more', 'color-canvas', 3],
  ['color-clicked-more', 'color-surface', 3],
  ['color-text-muted', 'color-band-previous', 4.5],
  ['color-text-muted', 'color-band-recent', 4.5],
];

describe('dark palette', () => {
  it('defines every token the checks need', () => {
    for (const [foreground, background] of PAIRS) {
      expect(palette.has(foreground), foreground).toBe(true);
      expect(palette.has(background), background).toBe(true);
    }
  });

  it.each(PAIRS)('%s on %s reaches %d:1', (foreground, background, minimum) => {
    const ratio = contrast(palette.get(foreground) ?? '', palette.get(background) ?? '');
    expect(ratio).toBeGreaterThanOrEqual(minimum);
  });
});

describe('paper', () => {
  const print = css.slice(css.indexOf('@media print {'));
  const ink = hexTokens(print.slice(0, print.indexOf('}')));

  it('has its own value for every color of the screen', () => {
    expect([...palette.keys()].filter((name) => !ink.has(name))).toEqual([]);
  });

  it.each(PAIRS)('%s on %s reaches %d:1', (foreground, background, minimum) => {
    const ratio = contrast(ink.get(foreground) ?? '', ink.get(background) ?? '');
    expect(ratio).toBeGreaterThanOrEqual(minimum);
  });
});

describe('words on the relief', () => {
  const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
  const relief = read('./relief.css');
  /** The last step of the colors in the script that draws the mountains. */
  const brightest = /\((\d+), (\d+), (\d+)\)\),\n\]/
    .exec(read('../../../../scripts/everest-relief.py'))
    ?.slice(1)
    .map(Number);
  const hex = (channels: readonly number[]) =>
    '#' + channels.map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('');
  /** The brightest edge of the mountains, seen through a shade of the page's own ground. */
  const edgeThrough = (shade: RegExp) => {
    const [percent = Number.NaN, ...ground] = [4, 1, 2, 3].map((part) =>
      Number(shade.exec(relief)?.[part]),
    );
    expect(brightest).toHaveLength(3);
    expect(hex(ground)).toBe(palette.get('color-canvas'));
    return hex(
      ground.map(
        (channel, part) => channel + ((brightest?.[part] ?? 0) - channel) * (1 - percent / 100),
      ),
    );
  };

  it.each(['color-text', 'color-text-soft', 'color-accent'])(
    '%s stays readable in the title of a page',
    (foreground) => {
      const edge = edgeThrough(/--shade: rgb\((\d+) (\d+) (\d+) \/ (\d+)%\)/);
      expect(contrast(palette.get(foreground) ?? '', edge)).toBeGreaterThanOrEqual(4.5);
    },
  );

  it.each([
    'color-text',
    'color-text-soft',
    'color-text-muted',
    'color-text-faint',
    'color-accent',
  ])('%s stays readable above the results', (foreground) => {
    const edge = edgeThrough(/linear-gradient\(rgb\((\d+) (\d+) (\d+) \/ (\d+)%\) 25%, var/);
    expect(contrast(palette.get(foreground) ?? '', edge)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('contrast', () => {
  it('matches the WCAG reference values', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrast('#777777', '#ffffff')).toBeCloseTo(4.48, 2);
  });
});

describe('dark-only surfaces', () => {
  it.each([
    ['color-text', 4.5],
    ['color-text-muted', 4.5],
    ['color-gold', 3],
  ] as const)('%s on the footer band reaches %d:1', (foreground, minimum) => {
    expect(
      contrast(palette.get(foreground) ?? '', palette.get('color-band') ?? ''),
    ).toBeGreaterThanOrEqual(minimum);
  });
});

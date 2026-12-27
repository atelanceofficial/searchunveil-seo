import { MARK_HEIGHT, MARK_LINE, MARK_LINES, MARK_WIDTH } from '../art/mark.ts';

/** The S of the name, drawn as three even lines that follow one bend. It stands still. */
function BrandMark() {
  return (
    <svg
      class="brand-mark"
      viewBox={`0 0 ${MARK_WIDTH} ${MARK_HEIGHT}`}
      stroke-width={MARK_LINE}
      aria-hidden="true"
      focusable="false"
    >
      {MARK_LINES.map((line) => (
        <path key={line} d={line} />
      ))}
    </svg>
  );
}

/** Only the drawn S is visible. Keep the entire product name selectable as text. */
export function Wordmark() {
  return (
    <span class="brand__name" dir="ltr" role="img" aria-label="SearchUnveil">
      <BrandMark />
      <span class="visually-hidden">S</span>earch<span class="brand__accent">Unveil</span>
    </span>
  );
}

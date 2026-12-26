import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { useI18n } from '../lib/i18n.tsx';
import {
  impressionAxis,
  logScale,
  nearestDot,
  overlap,
  placeChosen,
  placeLabels,
  positionAxis,
  radiusScale,
  readableTicks,
  type Dot,
} from './chart.ts';
import type { Search, Searches } from './model.ts';
import { StandingMark } from './Standing.tsx';
import { positionText, readSearch } from './words.ts';

/** Below this width only the chosen search has its name in the chart. */
const ROOM_FOR_NAMES = 520;
/** Among the most seen searches, those with free space around them get a name, up to a limit. */
const CANDIDATES = 16;
const NAMES = 7;
/** Longer names are cut short in the chart, in pixels. */
const LONGEST = 260;
/** How far from a circle a pointer or finger still means it, in pixels. */
const REACH = 24;
/** About the width of a digit at the size of the axes. */
const DIGIT = 7.5;

/** A text of the chart, on as many lines as it needs. */
interface Lines {
  readonly words: readonly string[];
  /** Width of the longest line. */
  readonly width: number;
}
const NO_LINES: Lines = { words: [], width: 0 };

/** The words of a text on two lines of about the same length. */
function onTwoLines(text: string): readonly string[] {
  const spaces = [...text.matchAll(/\s/g)].map((match) => match.index);
  const middle = (at: number) => Math.abs(at - text.length / 2);
  const [split] = spaces.sort((a, b) => middle(a) - middle(b));
  return split === undefined ? [text] : [text.slice(0, split), text.slice(split + 1)];
}

/** The width of the drawing, and how much larger than normal the reader's text is. */
function useSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 760, zoom: 1 });
  useLayoutEffect(() => {
    const element = ref.current;
    if (element === null) return undefined;
    const measure = () => {
      const width = Math.max(200, Math.round(element.getBoundingClientRect().width));
      const root = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
      const zoom = Math.min(2, Math.max(1, root / 16));
      setSize((size) => (size.width === width && size.zoom === zoom ? size : { width, zoom }));
    };
    measure();
    // One frame later: a new width can change the height, which must not happen while observing.
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);
  return { ref, ...size };
}

/** Every search as a circle: position across, impressions up, clicks as its area. */
export function PositionChart(props: {
  readonly searches: Searches;
  /** The searches the filter keeps. The others stay where they are, but fade. */
  readonly shown: readonly number[];
  /** `null` when the filter keeps no search. */
  readonly chosen: number | null;
  readonly onChoose: (index: number) => void;
}) {
  const { t, locale } = useI18n();
  const { ref, width, zoom } = useSize();
  const slider = useRef<HTMLInputElement>(null);
  const ruler = useRef<SVGTextElement>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [keyboard, setKeyboard] = useState(false);
  const [widths, setWidths] = useState<ReadonlyMap<number, number>>(new Map());
  const [note, setNote] = useState(NO_LINES);
  const [axis, setAxis] = useState(NO_LINES);
  const { searches, shown, chosen, onChoose } = props;
  const { list } = searches;

  const pageOne = t.t('ui.searches.chart.page-one');
  const position = t.t('metric.position');
  const narrow = width < ROOM_FOR_NAMES;
  const line = 18 * zoom;
  const x = useMemo(() => positionAxis(list.map((search) => search.position)), [list]);
  const y = useMemo(() => impressionAxis(list.map((search) => search.impressions)), [list]);
  const number = useMemo(
    () =>
      new Intl.NumberFormat(
        locale,
        (y.ticks.at(-1) ?? 0) >= 10_000 ? { notation: 'compact', maximumFractionDigits: 1 } : {},
      ),
    [locale, y],
  );
  const tickNames = y.ticks.map((tick) => number.format(tick));
  const longest = Math.max(1, ...tickNames.map((name) => name.length));
  const { area, pageEnd, noteFits, xAt } = useMemo(() => {
    const left = Math.round((longest * DIGIT + 12) * zoom);
    const right = width - 8;
    // The first position stands clear of the axis, so the largest circle is never cut there.
    const xAt = logScale([1, x.end], [left + (narrow ? 14 : 26), right - 10]);
    const pageEnd = xAt(10);
    // The name of the line is beside it if there is room, else above it on lines of its own.
    const noteFits = pageEnd + 8 + note.width <= width;
    const top = Math.round(38 * zoom + (noteFits ? 0 : line * (note.words.length - 1) + 6));
    // Larger text takes its room around the drawing, never from it.
    return {
      area: { left, right, top, bottom: top + (narrow ? 290 : 330) },
      pageEnd,
      noteFits,
      xAt,
    };
  }, [longest, width, zoom, line, narrow, x, note]);
  const height = area.bottom + Math.round(52 * zoom + line * Math.max(0, axis.words.length - 1));
  const xTicks = readableTicks(x.ticks, xAt, (tick) => String(tick).length * DIGIT * zoom);

  const largest = narrow ? 17 : 24;
  const { dots, yAt } = useMemo(() => {
    const yAt = logScale(y.domain, [area.bottom, area.top]);
    const radius = radiusScale(Math.max(...list.map((search) => search.clicks)), largest);
    const dots = list.map((search, index): Dot => ({
      index,
      x: xAt(search.position),
      y: yAt(search.impressions),
      r: radius(search.clicks),
    }));
    return { dots, yAt };
  }, [list, xAt, y, area, largest]);

  const kept = useMemo(() => new Set(shown), [shown]);
  const reachable = useMemo(() => dots.filter((dot) => kept.has(dot.index)), [dots, kept]);
  /** The path of the arrow keys: from the best position down. */
  const order = useMemo(
    () => [...shown].sort((a, b) => (list[a]?.position ?? 0) - (list[b]?.position ?? 0) || a - b),
    [shown, list],
  );

  const wanted = useMemo(() => (narrow ? [] : shown.slice(0, CANDIDATES)), [narrow, shown]);
  useLayoutEffect(() => {
    const measure = () => {
      const text = ruler.current;
      if (text === null) return;
      const widthOf = (words: string) => {
        text.textContent = words;
        return text.getComputedTextLength();
      };
      setWidths(
        new Map(
          [...wanted, ...(chosen === null ? [] : [chosen])].map((index) => [
            index,
            widthOf(list[index]?.key ?? ''),
          ]),
        ),
      );
      const linesOf = (whole: string): Lines => {
        const words = widthOf(whole) > width ? onTwoLines(whole) : [whole];
        return { words, width: Math.max(...words.map(widthOf)) };
      };
      setNote(linesOf(pageOne));
      setAxis(linesOf(position));
      text.textContent = '';
    };
    measure();
    let current = true;
    void document.fonts.ready.then(() => {
      if (current) measure();
    });
    return () => {
      current = false;
    };
  }, [wanted, chosen, list, zoom, width, pageOne, position]);
  const pageLine = { left: pageEnd - 3, right: pageEnd + 3, top: 0, bottom: height };
  const names = useMemo(
    () =>
      placeLabels(
        wanted.flatMap((index) => {
          const dot = dots[index];
          const width = widths.get(index);
          return dot === undefined || width === undefined || width === 0 || width > LONGEST
            ? []
            : [{ dot, width }];
        }),
        reachable,
        area,
        [{ left: pageEnd - 3, right: pageEnd + 3, top: 0, bottom: height }],
        line,
      ).slice(0, NAMES),
    [wanted, widths, dots, reachable, area, pageEnd, height, line],
  );

  // Hovering only moves the tooltip: the circles are drawn once for every filter and size.
  const circles = useMemo(
    () =>
      [...dots]
        .sort((a, b) => b.r - a.r)
        .map((dot) => (
          <circle
            key={dot.index}
            class="dot"
            data-standing={list[dot.index]?.usual?.standing ?? 'usual'}
            data-faded={!kept.has(dot.index)}
            cx={dot.x.toFixed(1)}
            cy={dot.y.toFixed(1)}
            r={dot.r.toFixed(1)}
          />
        )),
    [dots, kept, list],
  );

  // A filter can take the hovered circle away.
  useEffect(() => {
    setHovered(null);
  }, [shown]);

  const place = chosen === null ? 0 : Math.max(0, order.indexOf(chosen));
  const pointed = hovered ?? (keyboard ? chosen : null);
  const search = chosen === null ? undefined : list[chosen];
  // The chosen circle always has its name, except while the tooltip says it. The other names stay
  // where they are, whatever is chosen; one that is in the way gives room.
  const dot = chosen === null || chosen === pointed ? undefined : dots[chosen];
  const nameWidth = chosen === null ? undefined : widths.get(chosen);
  const tag =
    dot === undefined || nameWidth === undefined
      ? null
      : placeChosen(
          dot,
          Math.min(Math.ceil(nameWidth) + 18 * zoom, LONGEST + 18 * zoom, area.right - area.left),
          reachable,
          area,
          [pageLine, ...names.filter((name) => name.index !== chosen).map((name) => name.box)],
          26 * zoom,
        );
  const at = (event: { readonly clientX: number; readonly clientY: number }) => {
    const bounds = ref.current?.getBoundingClientRect();
    if (bounds === undefined) return null;
    return nearestDot(reachable, event.clientX - bounds.left, event.clientY - bounds.top, REACH);
  };

  return (
    <div
      ref={ref}
      class="position-chart"
      dir="ltr"
      data-pointed={hovered !== null}
      onPointerMove={(event) => {
        if (event.pointerType === 'mouse') setHovered(at(event));
      }}
      onPointerLeave={() => {
        setHovered(null);
      }}
      onMouseDown={(event) => {
        // A click chooses a circle; it must not start selecting the names beside it.
        event.preventDefault();
      }}
      onClick={(event) => {
        const index = at(event);
        if (index === null) return;
        slider.current?.focus({ preventScroll: true });
        setKeyboard(false);
        onChoose(index);
      }}
    >
      <input
        ref={slider}
        type="range"
        min={0}
        max={Math.max(0, order.length - 1)}
        step={1}
        value={place}
        disabled={order.length === 0}
        aria-label={t.t('ui.searches.chart.choose')}
        aria-valuetext={search === undefined ? '' : readSearch(search, t)}
        onInput={(event) => {
          const index = order[event.currentTarget.valueAsNumber];
          if (index !== undefined) onChoose(index);
        }}
        onKeyDown={(event) => {
          setHovered(null);
          setKeyboard(event.key !== 'Escape');
        }}
        onFocus={(event) => {
          setKeyboard(event.currentTarget.matches(':focus-visible'));
        }}
        onBlur={() => {
          setKeyboard(false);
        }}
      />
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${String(width)} ${String(height)}`}
        aria-hidden="true"
      >
        {y.ticks.map((tick, i) => (
          <g key={tick} class="position-chart__line">
            <line x1={area.left} x2={area.right} y1={yAt(tick)} y2={yAt(tick)} />
            <text x={area.left - 10} y={yAt(tick)} dy="0.32em" text-anchor="end">
              {tickNames[i]}
            </text>
          </g>
        ))}
        {xTicks.map((tick) => (
          <text
            key={tick}
            class="position-chart__tick"
            x={xAt(tick)}
            y={area.bottom + line * 1.15}
            text-anchor="middle"
          >
            {t.value(tick)}
          </text>
        ))}
        <text class="position-chart__axis" x={0} y={line * 0.75}>
          {t.t('metric.impressions')}
        </text>
        {axis.words.map((words, i) => (
          <text
            key={i}
            class="position-chart__axis"
            x={area.right}
            y={area.bottom + line * (2.4 + i)}
            text-anchor="end"
          >
            {words}
          </text>
        ))}
        <line
          class="position-chart__page"
          x1={pageEnd}
          x2={pageEnd}
          y1={noteFits ? line * 0.2 : line * (note.words.length + 1)}
          y2={area.bottom}
        />
        {note.words.map((words, i) => (
          <text
            key={i}
            class="position-chart__axis"
            x={
              noteFits
                ? pageEnd + 8
                : Math.max(note.width / 2, Math.min(width - note.width / 2, pageEnd))
            }
            y={line * (noteFits ? 0.75 : 1.75 + i)}
            text-anchor={noteFits ? 'start' : 'middle'}
          >
            {words}
          </text>
        ))}
        {circles}
        {[hovered === chosen ? null : hovered, chosen].map((index, i) => {
          const dot = index === null ? undefined : dots[index];
          return dot === undefined ? null : (
            <circle
              key={i}
              class={i === 0 ? 'ring' : 'ring ring--chosen'}
              cx={dot.x}
              cy={dot.y}
              r={dot.r + 4}
            />
          );
        })}
        {names
          .filter(({ index, box }) => tag === null || (index !== chosen && !overlap(box, tag)))
          .map((name) => (
            <text key={name.index} class="position-chart__name" x={name.x} y={name.y} dy="0.32em">
              {list[name.index]?.key}
            </text>
          ))}
        <text ref={ruler} class="position-chart__name" visibility="hidden" />
      </svg>
      {tag === null || search === undefined ? null : (
        <div
          class="position-chart__chosen"
          aria-hidden="true"
          style={{
            left: `${tag.left.toFixed(1)}px`,
            top: `${tag.top.toFixed(1)}px`,
            width: `${(tag.right - tag.left).toFixed(1)}px`,
            height: `${(tag.bottom - tag.top).toFixed(1)}px`,
          }}
        >
          <span dir="auto">{search.key}</span>
        </div>
      )}
      <Tooltip
        search={pointed === null ? undefined : list[pointed]}
        dot={pointed === null ? undefined : dots[pointed]}
        width={width}
      />
    </div>
  );
}

function Tooltip(props: {
  readonly search: Search | undefined;
  readonly dot: Dot | undefined;
  readonly width: number;
}) {
  const { t } = useI18n();
  const { search, dot, width } = props;
  if (search === undefined || dot === undefined) return null;
  const below = dot.y - dot.r < 120;
  // Sliding with the circle from one side to the other keeps it inside the chart everywhere.
  const slide = `${((-100 * dot.x) / width).toFixed(1)}%`;
  return (
    <div
      class="position-chart__tip"
      dir={t.dir}
      aria-hidden="true"
      style={{
        left: `${dot.x.toFixed(1)}px`,
        top: `${(below ? dot.y + dot.r + 12 : dot.y - dot.r - 12).toFixed(1)}px`,
        transform: `translate(${slide}, ${below ? '0' : '-100%'})`,
      }}
    >
      <strong>
        <bdi>{search.key}</bdi>
      </strong>
      <span>
        {t.t('ui.searches.tip', {
          impressions: search.impressions,
          clicks: search.clicks,
          position: positionText(search.position),
        })}
      </span>
      {search.usual === null ? null : <StandingMark standing={search.usual.standing} />}
    </div>
  );
}

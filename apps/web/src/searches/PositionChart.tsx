import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { useI18n } from '../lib/i18n.tsx';
import '../styles/position-chart.css';
import {
  layStream,
  logScale,
  nameBank,
  nearestDot,
  overlap,
  placeLabels,
  positionAxis,
  readableTicks,
  type Box,
  type Dot,
  type Name,
  type Pebble,
} from './chart.ts';
import type { Search, Searches } from './model.ts';
import { StandingMark } from './Standing.tsx';
import { positionText, readSearch } from './words.ts';

/** Where a search lies in the stream, by how often it is clicked compared with usual. */
const BANKS = { less: 'lower', usual: 'middle', more: 'upper' } as const;

/** Below this width the circles are smaller and fewer of them have a name. */
const WIDE = 520;
/** Among the most seen searches, those with free ground around them get a name. */
const CANDIDATES = 16;
/** How far from a circle a pointer or finger still means it, in pixels. */
const REACH = 24;
/** About the width of a digit at the size of the axis. */
const DIGIT = 7.5;

/** A name of a search as the chart writes it, and its width. */
interface Words {
  readonly text: string;
  readonly width: number;
}

/**
 * Names are as wide as their letters; what would not fit into the chart is cut short. Each is
 * measured once, so that choosing a search does not write all the others anew.
 */
function useWords(
  ruler: { readonly current: SVGTextElement | null },
  list: readonly Search[],
  wanted: ReadonlySet<number>,
  size: string,
  room: number,
): ReadonlyMap<number, Words> {
  const [fonts, setFonts] = useState(false);
  useEffect(() => {
    let current = true;
    void document.fonts.ready.then(() => {
      if (current) setFonts(true);
    });
    return () => {
      current = false;
    };
  }, []);
  const [known, setKnown] = useState<{
    readonly of: readonly unknown[];
    readonly words: ReadonlyMap<number, Words>;
  }>({ of: [], words: new Map() });
  useLayoutEffect(() => {
    const text = ruler.current;
    if (text === null) return;
    const of = [list, size, fonts];
    const kept = of.every((each, i) => each === known.of[i]) ? known.words : new Map();
    const missing = [...wanted].filter((index) => !kept.has(index));
    if (missing.length === 0) return;
    const widthOf = (words: string) => {
      text.textContent = words;
      return Math.ceil(text.getComputedTextLength());
    };
    const wordsOf = (index: number): Words => {
      const whole = list[index]?.key ?? '';
      let [name, own] = [whole, widthOf(whole)];
      for (let length = Array.from(whole).length; own > room && length > 1;) {
        length = Math.min(length - 1, Math.floor((length * room) / own));
        name = `${Array.from(whole).slice(0, length).join('').trimEnd()}…`;
        own = widthOf(name);
      }
      return { text: name, width: own };
    };
    const found = missing.map((index): [number, Words] => [index, wordsOf(index)]);
    text.textContent = '';
    setKnown({ of, words: new Map([...kept, ...found]) });
  }, [ruler, list, wanted, size, fonts, room, known]);
  return known.words;
}

/** Upside down, for the names on the upper bank. */
const flipped = <T extends { readonly y: number }>(dot: T): T => ({ ...dot, y: -dot.y });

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

/** The searches as a stream: the position from left to right, the area of a circle its impressions. */
function useStream(list: readonly Search[], width: number, wide: boolean) {
  return useMemo(() => {
    const axis = positionAxis(list.map((search) => search.position));
    const largest = Math.min(36, 11 + 0.031 * width);
    const most = Math.max(...list.map((search) => search.impressions));
    const share = (search: Search) => search.impressions / most;
    // Position 1 leaves room for the largest circle, the far end for whatever lies there.
    const along = logScale([1, axis.end], [0, 1]);
    const right = Math.min(
      width - 6,
      ...list.map((search) => {
        const [at, r] = [along(search.position), largest * Math.sqrt(share(search))];
        return at === 0 ? width : largest + (width - r - largest) / at;
      }),
    );
    const xAt = logScale([1, axis.end], [largest, right]);
    const stream = layStream(
      list.map((search, index): Pebble => ({
        index,
        x: xAt(search.position),
        share: share(search),
        bank: BANKS[search.usual?.standing ?? 'usual'],
        weight: Math.abs(search.usual?.difference ?? 0),
      })),
      { largest, room: wide ? 340 : 280 },
    );
    return { ...stream, ticks: axis.ticks, xAt };
  }, [list, width, wide]);
}

/**
 * Every search as a circle, like pebbles in a stream: further left is a better position, larger is
 * seen more often. What is clicked less than usual lies on the lower bank, with its name.
 */
export function PositionChart(props: {
  readonly searches: Searches;
  /** The searches the filter keeps. The others stay where they are, but fade. */
  readonly shown: readonly number[];
  /** `null` when nothing is chosen yet, or the filter keeps no search. */
  readonly chosen: number | null;
  readonly onChoose: (index: number) => void;
}) {
  const { t } = useI18n();
  const { ref, width, zoom } = useSize();
  const slider = useRef<HTMLInputElement>(null);
  const ruler = useRef<SVGTextElement>(null);
  const [pointed, setPointed] = useState<number | null>(null);
  const [keyboard, setKeyboard] = useState(false);
  /** Whether a click brought the focus here: only the keyboard needs a frame to find it. */
  const [clicked, setClicked] = useState(false);
  const stone = useId();
  const { searches, shown, chosen, onChoose } = props;
  const { list } = searches;

  const wide = width >= WIDE;
  const stream = useStream(list, width, wide);
  const { xAt, dots } = stream;
  const line = 18 * zoom;
  const dotOf = useMemo(() => new Map(dots.map((dot) => [dot.index, dot])), [dots]);
  /** The first page ends here, on a whole pixel: the line is drawn in two parts. */
  const pageEnd = Math.round(xAt(10));
  const tickWidth = (tick: number) => String(tick).length * DIGIT * zoom;
  /** The middle of a number on the axis; that of the last position of a page is beside its line. */
  const tickAt = (tick: number) =>
    tick === 10
      ? pageEnd - tickWidth(tick) / 2 - 6
      : Math.min(width - tickWidth(tick) / 2, xAt(tick));
  const ticks = readableTicks(stream.ticks, tickAt, tickWidth);

  const kept = useMemo(() => new Set(shown), [shown]);
  const reachable = useMemo(() => dots.filter((dot) => kept.has(dot.index)), [dots, kept]);
  /** The path of the arrow keys: from the best position down. */
  const order = useMemo(
    () => [...shown].sort((a, b) => (list[a]?.position ?? 0) - (list[b]?.position ?? 0) || a - b),
    [shown, list],
  );
  /** The searches clicked less than usual, those with the most clicks missing first. */
  const less = useMemo(
    () =>
      list
        .flatMap(({ usual }, index) => (usual?.standing === 'less' ? [{ index, usual }] : []))
        .sort((a, b) => a.usual.difference - b.usual.difference)
        .slice(0, CANDIDATES)
        .map(({ index }) => index),
    [list],
  );

  /** Every name that may be written, however the filter is set, and the one that is chosen. */
  const spoken = useMemo(() => {
    const seen = list.slice(0, CANDIDATES).map((_, index) => index);
    const picked = [...shown.slice(0, CANDIDATES), ...(chosen === null ? [] : [chosen])];
    return new Set([...less, ...seen, ...picked]);
  }, [less, list, shown, chosen]);
  const words = useWords(ruler, list, spoken, `${String(width)} ${String(zoom)}`, width);

  const measured = (indexes: readonly number[]) =>
    indexes.flatMap((index) => {
      const [dot, name] = [dotOf.get(index), words.get(index)];
      return dot === undefined || name === undefined ? [] : [{ dot, width: name.width }];
    });
  // The names on the banks do not depend on the filter, so that nothing moves with it: under the
  // stream what is clicked less than usual, above it what is seen most.
  const banks = useMemo(() => {
    const lower = nameBank(measured(less), dots, {
      width,
      line,
      most: wide ? 5 : 3,
      page: { x: pageEnd, end: stream.bottom + 10 },
    });
    const others = list.flatMap(({ usual }, index) => (usual?.standing === 'less' ? [] : [index]));
    const upper = nameBank(
      measured(others.slice(0, CANDIDATES)).map((each) => ({ ...each, dot: flipped(each.dot) })),
      dots.map(flipped),
      {
        width,
        line,
        most: Math.max(2, Math.floor(width / 205)),
        page: { x: pageEnd, end: Infinity },
      },
    ).map(({ index, box, line }): Name => ({
      index,
      box: { ...box, top: -box.bottom, bottom: -box.top },
      line: line && { x: line.x, from: -line.from, to: -line.to },
    }));
    return [...lower, ...upper];
  }, [words, less, list, dots, width, line, wide, pageEnd, stream]);
  const top = Math.min(stream.top, ...banks.map(({ box }) => box.top));
  const bottom = Math.max(stream.bottom, ...banks.map(({ box }) => box.bottom));
  // The numbers of the axis, a row for the name of the chosen search, then the stream.
  const row = line * 1.4;
  const middle = Math.round(line + row + 10 - top);
  const height = Math.round(middle + bottom + 2);
  const beside = useMemo(() => {
    const named = banks.filter(({ index }) => kept.has(index));
    return placeLabels(
      measured(
        shown.slice(0, CANDIDATES).filter((index) => !named.some((name) => name.index === index)),
      ),
      reachable,
      { left: 0, right: width, top, bottom },
      [
        { left: pageEnd - 3, right: pageEnd + 3, top, bottom },
        ...named.flatMap(({ box, line }): readonly Box[] =>
          line === null
            ? [box]
            : [
                box,
                {
                  left: line.x - 4,
                  right: line.x + 4,
                  top: Math.min(line.from, line.to),
                  bottom: Math.max(line.from, line.to),
                },
              ],
        ),
      ],
      line,
    );
  }, [words, banks, kept, shown, reachable, width, top, bottom, pageEnd, line]);

  // Pointing only moves the tooltip: the circles are drawn once for every filter and size.
  const circles = useMemo(
    () =>
      dots.map((dot) => {
        const standing = list[dot.index]?.usual?.standing ?? 'usual';
        return (
          <circle
            key={dot.index}
            class="dot"
            data-standing={standing}
            data-faded={!kept.has(dot.index)}
            cx={dot.x.toFixed(1)}
            cy={dot.y.toFixed(1)}
            fill={`url(#${stone}-${standing})`}
            r={(standing === 'more' ? Math.max(1.4, dot.r - 1) : dot.r).toFixed(1)}
          />
        );
      }),
    [dots, kept, list, stone],
  );

  // A filter can take the circle away that was pointed at. A finger leaves its tooltip behind.
  useEffect(() => {
    setPointed(null);
  }, [shown]);
  useEffect(() => {
    if (pointed === null) return undefined;
    const leave = (event: PointerEvent) => {
      if (event.target instanceof Node && ref.current?.contains(event.target) !== true)
        setPointed(null);
    };
    document.addEventListener('pointerdown', leave);
    return () => {
      document.removeEventListener('pointerdown', leave);
    };
  }, [pointed, ref]);

  const current = chosen ?? order[0];
  const tipped = pointed ?? (keyboard ? (current ?? null) : null);
  const search = current === undefined ? undefined : list[current];
  // The chosen search always has its name: under the stream, or in the row above with a line down
  // to its circle. Only the tooltip says it instead. Other names that are in the way give room.
  const chosenDot = chosen === null || chosen === tipped ? undefined : dotOf.get(chosen);
  const chosenWords = chosen === null ? undefined : words.get(chosen);
  const named = banks.some(({ index }) => index === chosen);
  const tag = (() => {
    if (chosenDot === undefined || chosenWords === undefined || named) return null;
    const own = Math.min(width, chosenWords.width + 18 * zoom);
    const left = Math.max(0, Math.min(width - own, chosenDot.x - own / 2));
    return { left, right: left + own, top: top - 6 - row, bottom: top - 6 };
  })();
  const inTheWay = (box: Box) =>
    tag !== null &&
    chosenDot !== undefined &&
    (overlap(box, tag) ||
      overlap(box, { ...tag, left: chosenDot.x - 4, right: chosenDot.x + 4, bottom: chosenDot.y }));

  const at = (event: { readonly clientX: number; readonly clientY: number }) => {
    const bounds = ref.current?.getBoundingClientRect();
    if (bounds === undefined) return null;
    const [x, y] = [event.clientX - bounds.left, event.clientY - bounds.top - middle];
    const name = [...banks, ...beside].find(
      ({ index, box }) =>
        kept.has(index) && overlap(box, { left: x - 6, right: x + 6, top: y - 3, bottom: y + 3 }),
    );
    return name?.index ?? nearestDot(reachable, x, y, REACH);
  };

  return (
    <div class="position-chart" dir="ltr" data-wide={wide}>
      <div class="position-chart__plot" data-clicked={clicked}>
        <div
          class="position-chart__heads"
          aria-hidden="true"
          style={{ gridTemplateColumns: `${String(pageEnd)}px minmax(0, 1fr)` }}
        >
          <span dir={t.dir}>{t.t('ui.searches.chart.page-one')}</span>
          <span dir={t.dir}>{t.t('ui.searches.chart.later')}</span>
        </div>
        <div
          ref={ref}
          class="position-chart__drawing"
          data-pointed={pointed !== null}
          onPointerMove={(event) => {
            if (event.pointerType === 'mouse') setPointed(at(event));
          }}
          onPointerLeave={(event) => {
            if (event.pointerType === 'mouse') setPointed(null);
          }}
          onMouseDown={(event) => {
            // A click chooses a circle; it must not start selecting the names beside it.
            event.preventDefault();
          }}
          onClick={(event) => {
            const index = at(event);
            setPointed(index);
            if (index === null) return;
            slider.current?.focus({ preventScroll: true });
            setKeyboard(false);
            setClicked(true);
            onChoose(index);
          }}
        >
          <input
            ref={slider}
            type="range"
            min={0}
            max={Math.max(0, order.length - 1)}
            step={1}
            value={current === undefined ? 0 : Math.max(0, order.indexOf(current))}
            disabled={order.length === 0}
            aria-label={t.t('ui.searches.chart.choose')}
            aria-valuetext={search === undefined ? '' : readSearch(search, t)}
            onInput={(event) => {
              const index = order[event.currentTarget.valueAsNumber];
              if (index !== undefined) onChoose(index);
            }}
            onKeyDown={(event) => {
              setPointed(null);
              setKeyboard(event.key !== 'Escape');
              setClicked(false);
            }}
            onFocus={(event) => {
              setKeyboard(event.currentTarget.matches(':focus-visible'));
            }}
            onBlur={() => {
              setKeyboard(false);
              setClicked(false);
            }}
          />
          <svg
            width={width}
            height={height}
            viewBox={`0 0 ${String(width)} ${String(height)}`}
            aria-hidden="true"
          >
            <defs>
              {(['usual', 'less'] as const).map((standing) => (
                <linearGradient
                  key={standing}
                  id={`${stone}-${standing}`}
                  class="stone"
                  data-standing={standing}
                  x1="0.15"
                  y1="0.05"
                  x2="0.85"
                  y2="0.95"
                >
                  <stop offset="0" />
                  <stop offset="1" />
                </linearGradient>
              ))}
            </defs>
            <line
              class="position-chart__page"
              x1={pageEnd + 0.5}
              x2={pageEnd + 0.5}
              y1={0}
              y2={middle + stream.bottom + 6}
            />
            {ticks.map((tick) => (
              <text
                key={tick}
                class="position-chart__tick"
                x={tickAt(tick)}
                y={line * 0.8}
                text-anchor="middle"
              >
                {t.value(tick)}
              </text>
            ))}
            <g transform={`translate(0 ${String(middle)})`}>
              {circles}
              {[...banks, ...beside]
                .filter(({ index, box }) => kept.has(index) && (index === chosen || !inTheWay(box)))
                .map(({ index, box, line }) => (
                  <g
                    key={index}
                    class="search-label"
                    data-standing={list[index]?.usual?.standing ?? 'usual'}
                    data-chosen={index === chosen}
                  >
                    {line === null ? null : (
                      <line x1={line.x} x2={line.x} y1={line.from} y2={line.to} />
                    )}
                    <text x={box.left} y={(box.top + box.bottom) / 2} dy="0.34em">
                      {words.get(index)?.text}
                    </text>
                  </g>
                ))}
              {tag === null || chosenDot === undefined ? null : (
                <line
                  class="position-chart__plumb"
                  x1={chosenDot.x}
                  x2={chosenDot.x}
                  y1={tag.bottom}
                  y2={chosenDot.y - chosenDot.r - 4}
                />
              )}
              {[pointed === chosen ? null : pointed, chosen].map((index, i) => {
                const dot = index === null ? undefined : dotOf.get(index);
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
            </g>
            <text ref={ruler} class="search-label__ruler" visibility="hidden" />
          </svg>
          {tag === null ? null : (
            <div
              class="position-chart__chosen"
              aria-hidden="true"
              style={{
                left: `${tag.left.toFixed(1)}px`,
                top: `${(middle + tag.top).toFixed(1)}px`,
                width: `${(tag.right - tag.left).toFixed(1)}px`,
                height: `${(tag.bottom - tag.top).toFixed(1)}px`,
              }}
            >
              <span dir="auto">{search?.key}</span>
            </div>
          )}
          <Tooltip
            search={tipped === null ? undefined : list[tipped]}
            dot={tipped === null ? undefined : dotOf.get(tipped)}
            middle={middle}
            width={width}
          />
        </div>
      </div>
      {searches.gap === null ? (
        <p class="search-legend" dir={t.dir}>
          <StandingMark standing="less" text="ui.searches.chart.less" />
          <StandingMark standing="more" text="ui.searches.chart.more" />
        </p>
      ) : null}
    </div>
  );
}

function Tooltip(props: {
  readonly search: Search | undefined;
  readonly dot: Dot | undefined;
  readonly middle: number;
  readonly width: number;
}) {
  const { t } = useI18n();
  const { search, dot, width } = props;
  if (search === undefined || dot === undefined) return null;
  const y = props.middle + dot.y;
  const below = y - dot.r < 120;
  // Sliding with the circle from one side to the other keeps it inside the chart everywhere.
  const slide = `${((-100 * dot.x) / width).toFixed(1)}%`;
  return (
    <div
      class="position-chart__tip"
      dir={t.dir}
      aria-hidden="true"
      style={{
        left: `${dot.x.toFixed(1)}px`,
        top: `${(below ? y + dot.r + 12 : y - dot.r - 12).toFixed(1)}px`,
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

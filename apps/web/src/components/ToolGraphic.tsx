import { useLayoutEffect, useRef } from 'preact/hooks';
import { animateGraphic, type GraphicKind } from '../art/tool-motion.ts';
import { useArtPaused, useReducedMotion } from '../lib/motion.ts';
import { useI18n } from '../lib/i18n.tsx';
import { useSceneImages } from '../lib/scene-images.ts';
import { AssistantThought, type SourceKey } from './AssistantThought.tsx';
import { MentionCards, mentionExample } from './MentionCards.tsx';
import { PageInspection } from './PageInspection.tsx';
import { Icon } from './Icon.tsx';
import '../styles/tool-graphic.css';

function useDrawing(kind: GraphicKind, paused: boolean, reduced: boolean, poster: boolean) {
  const ref = useRef<SVGSVGElement>(null);
  const elapsed = useRef(0);
  const layers = useSceneImages(ref);
  const state = !layers ? 'waiting' : layers.every(Boolean) ? 'ready' : 'fallback';
  // Cancel the next frame in the same render that changes the play button.
  useLayoutEffect(() => {
    const svg = ref.current;
    if (!svg || state !== 'ready') return;
    const draw = animateGraphic(svg, kind);
    // Let each masthead settle after one short pass. Only the tool
    // shelf loops, with a shared play / pause control.
    const limit = poster ? 4.2 : Infinity;
    draw(reduced ? 0 : elapsed.current);
    if (reduced || paused || elapsed.current >= limit) return;

    let last = 0;
    let visible = false;
    let frame = 0;
    const advance = (now: number) => {
      if (now - last >= 1000 / 30 - 1) {
        if (last) {
          const step = (now - last) / 1000;
          elapsed.current = Math.min(
            limit,
            elapsed.current + (poster ? step : Math.min(0.08, step)),
          );
        }
        draw(elapsed.current);
        last = now;
      }
      if (elapsed.current < limit) frame = requestAnimationFrame(advance);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !document.hidden && elapsed.current < limit)
        frame = requestAnimationFrame(advance);
    };
    const view = new IntersectionObserver((entries) => {
      visible = entries.at(-1)?.isIntersecting ?? false;
      update();
    });
    document.addEventListener('visibilitychange', update);
    view.observe(svg);
    return () => {
      view.disconnect();
      document.removeEventListener('visibilitychange', update);
      cancelAnimationFrame(frame);
    };
  }, [paused, reduced, kind, poster, state]);
  return { ref, state } as const;
}

export function ToolGraphic({
  kind,
  poster = false,
  selected,
}: {
  readonly kind: GraphicKind;
  readonly poster?: boolean;
  readonly selected?: SourceKey;
}) {
  const { t } = useI18n();
  const [paused, setPaused] = useArtPaused('tool');
  const reduced = useReducedMotion();
  const { ref, state } = useDrawing(kind, paused, reduced, poster);
  const label = t.t(paused ? 'ui.home.tool.play' : 'ui.home.tool.pause');
  if (state === 'fallback') {
    return (
      <div class="tool-graphic" data-art={state} data-kind={kind} aria-hidden="true">
        <Icon name={kind === 'review' ? 'scan' : kind === 'visibility' ? 'assistant' : 'quote'} />
      </div>
    );
  }
  const description =
    kind === 'visibility'
      ? 'ChatGPT, Claude, Gemini, Perplexity'
      : kind === 'mentions'
        ? [
            t.t('ui.mentions.sample'),
            mentionExample.assistant,
            t.t('ui.visibility.col.brand') + ' ' + mentionExample.brand,
            t.t('ui.mentions.source') + ' ' + mentionExample.source,
          ].join(' · ')
        : undefined;
  return (
    <>
      <svg
        ref={ref}
        class="tool-graphic"
        data-kind={kind}
        data-art={state}
        data-paused={paused}
        width="100%"
        height="100%"
        viewBox="-300 -150 600 300"
        fill="none"
        role={description ? 'img' : undefined}
        aria-label={description}
        aria-hidden={description ? undefined : true}
        focusable="false"
      >
        <Starlight />
        {kind === 'review' ? (
          <PageInspection />
        ) : kind === 'visibility' ? (
          <AssistantThought selected={selected} />
        ) : (
          <MentionCards />
        )}
      </svg>
      {reduced || poster || state !== 'ready' ? null : (
        <button
          class="motion-toggle"
          type="button"
          aria-label={label}
          title={label}
          onClick={() => {
            setPaused(!paused);
          }}
        >
          <Icon name={paused ? 'play' : 'pause'} />
        </button>
      )}
    </>
  );
}

// The same fixed points keep the studio scenes visually connected.
function Starlight() {
  return (
    <g>
      {Array.from({ length: 68 }, (_, i) => (
        <circle
          key={i}
          cx={Math.sin(i * 143) * 268 + Math.sin(22 * i) * 20}
          cy={Math.sin(i * 107) * 120 - 19}
          r={i % 5 === 0 ? 1.07 : 0.65}
          fill={i % 4 === 0 ? '#ffe0ae' : '#c5e6ff'}
          opacity={0.16 + (i % 5) * 0.078}
        />
      ))}
    </g>
  );
}

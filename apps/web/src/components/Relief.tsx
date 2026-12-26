import { useEffect, useRef, useState } from 'preact/hooks';
import { useI18n } from '../lib/i18n.tsx';
import { useMedia } from '../lib/motion.ts';
import everest from '../relief/everest.avif';
import everestRight from '../relief/everest-right.avif';
import everestRtl from '../relief/everest-rtl.avif';
import everestRtlRight from '../relief/everest-rtl-right.avif';
import everestRtlTop from '../relief/everest-rtl-top.avif';
import everestSmall from '../relief/everest-small.avif';
import everestTop from '../relief/everest-top.avif';
import '../styles/relief.css';

/**
 * The summit stands beside the words: on the right, or on the left where a page reads from the
 * right. Each cut is lit from the upper left, from the top and from the upper right.
 */
const CUTS = {
  ltr: [everest, everestTop, everestRight],
  rtl: [everestRtl, everestRtlTop, everestRtlRight],
} as const;

/** On a phone the summit stands above the words. The standalone file has no extra cut for that. */
const PHONE = '(max-width: 47rem)';
const PHONE_CUT = import.meta.env.MODE === 'standalone' ? everest : everestSmall;

/** A mouse can carry the light, unless the person has asked for less motion. */
const LAMP =
  '(min-width: 47.01rem) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

/** The license of the heights asks for these words. They are also in src/photos/credits.txt. */
const NOTICE =
  'Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved';

/** Mount Everest and the Himalayas pressed into the page, drawn by scripts/everest-relief.py. */
export function Relief() {
  const { dir } = useI18n().t;
  // The other reading direction starts anew: its own cut has to arrive first.
  return <Mountains key={dir} cut={CUTS[dir]} />;
}

/**
 * The light comes from the upper left. With a mouse it goes where the pointer goes: in the middle
 * of the window it comes from the top, on the right from the upper right. Each of the two is a
 * picture of its own that fades in over the one before. Left and right alone would cancel each
 * other out in the middle, and the mountains would look flat.
 */
function Mountains({ cut: [first, ...others] }: { readonly cut: (typeof CUTS)['ltr' | 'rtl'] }) {
  const { t } = useI18n();
  const [arrived, setArrived] = useState(false);
  const lights = useRef<HTMLDivElement>(null);
  const wanders = useMedia(LAMP) && arrived;

  useEffect(() => {
    if (!wanders || lights.current === null) return undefined;
    const pictures = [...lights.current.querySelectorAll('img')];
    const gone = new AbortController();
    const follow = (event: PointerEvent) => {
      // A finger on a laptop's screen scrolls the page. The light is for the mouse.
      if (event.pointerType === 'touch') return;
      const place = (event.clientX / window.innerWidth) * pictures.length;
      for (const [before, picture] of pictures.entries())
        picture.style.opacity = Math.min(1, Math.max(0, place - before)).toFixed(2);
    };
    // The light waits until both pictures can be painted. If one is missing, it stays where it is.
    void Promise.all(pictures.map((picture) => picture.decode())).then(
      () => {
        window.addEventListener('pointermove', follow, { passive: true, signal: gone.signal });
      },
      () => undefined,
    );
    return () => {
      gone.abort();
    };
  }, [wanders]);

  return (
    <figure class="relief" data-arrived={arrived ? '' : undefined}>
      <picture>
        <source media={PHONE} srcset={PHONE_CUT} />
        <img
          src={first}
          width="2400"
          height="1500"
          alt=""
          decoding="async"
          onLoad={() => {
            setArrived(true);
          }}
        />
      </picture>
      {wanders ? (
        <div class="relief__lights" ref={lights}>
          {others.map((picture) => (
            <img key={picture} src={picture} width="2400" height="1500" alt="" decoding="async" />
          ))}
        </div>
      ) : null}
      <figcaption>
        <span>{t.t('ui.relief.everest')}</span>{' '}
        <a
          href="https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM"
          target="_blank"
          rel="noopener noreferrer"
          title={NOTICE}
          lang="en"
        >
          Copernicus
        </a>
      </figcaption>
    </figure>
  );
}

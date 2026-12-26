import { useEffect, useRef, useState } from 'preact/hooks';
import { useI18n } from '../lib/i18n.tsx';
import { useReducedMotion } from '../lib/motion.ts';
import everest from '../relief/everest.avif';
import litFromRight from '../relief/everest-right.avif';
import smallEverest from '../relief/everest-small.avif';
import '../styles/relief.css';

/** Phones fetch a smaller cut. The standalone file carries the large one alone. */
const PHONE = '(max-width: 47rem)';
const SMALL = import.meta.env.MODE === 'standalone' ? undefined : smallEverest;
/** A mouse can carry the light. */
const LAMP = '(min-width: 47.01rem) and (hover: hover) and (pointer: fine)';

/** The license of the heights asks for these words. They are also in src/photos/credits.txt. */
const NOTICE =
  'Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved';

/**
 * Mount Everest and the Himalayas pressed into the page, drawn from measured heights by
 * scripts/everest-relief.py. The light comes from the upper left. With a mouse it wanders to the
 * side the pointer is on: the same relief, lit from the upper right, lies over the first picture
 * and shows as much as the pointer is to the right.
 */
export function Relief() {
  const { t } = useI18n();
  const still = useReducedMotion();
  const [arrived, setArrived] = useState(false);
  const otherLight = useRef<HTMLImageElement>(null);
  const wanders = arrived && !still && window.matchMedia(LAMP).matches;

  useEffect(() => {
    if (!wanders) return undefined;
    const follow = (event: PointerEvent) => {
      const picture = otherLight.current;
      if (picture?.complete !== true) return;
      picture.style.opacity = (event.clientX / window.innerWidth).toFixed(2);
    };
    window.addEventListener('pointermove', follow, { passive: true });
    return () => {
      window.removeEventListener('pointermove', follow);
    };
  }, [wanders]);

  return (
    <figure class="relief" data-arrived={arrived ? '' : undefined}>
      <picture>
        {SMALL === undefined ? null : (
          <source media={PHONE} srcset={SMALL} width="1080" height="1320" />
        )}
        <img
          src={everest}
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
        <img
          ref={otherLight}
          class="relief__other-light"
          src={litFromRight}
          width="2400"
          height="1500"
          alt=""
          decoding="async"
        />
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

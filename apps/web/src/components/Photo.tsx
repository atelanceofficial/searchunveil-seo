import type { MessageKey } from '../lib/i18n.tsx';
import { useI18n } from '../lib/i18n.tsx';
import atoll from '../photos/atoll.webp';
import bridge from '../photos/bridge.webp';
import city from '../photos/city.webp';
import coast from '../photos/coast.webp';
import crater from '../photos/crater.webp';
import delta from '../photos/delta.webp';
import dunes from '../photos/dunes.webp';
import horizon from '../photos/horizon.webp';
import peaks from '../photos/peaks.webp';
import strait from '../photos/strait.webp';
import '../styles/photo.css';

/** Photographs of the Earth taken from orbit. Only cropped: see src/photos/credits.txt. */
const PHOTOS = {
  atoll: { src: atoll, place: 'ui.photo.atoll', id: 'GSFC_20171208_Archive_e000110' },
  bridge: { src: bridge, place: 'ui.photo.bridge', id: 'iss068e053710' },
  city: { src: city, place: 'ui.photo.city', id: 'iss065e030820' },
  coast: { src: coast, place: 'ui.photo.coast', id: 'sts093-716-065', size: [1440, 960] },
  crater: { src: crater, place: 'ui.photo.crater', id: 'iss018e010206' },
  delta: { src: delta, place: 'ui.photo.delta', id: 'sts087-707-092' },
  dunes: { src: dunes, place: 'ui.photo.dunes', id: 'iss022e005258' },
  horizon: { src: horizon, place: 'ui.photo.horizon', id: 'iss072e838362', size: [1920, 384] },
  peaks: { src: peaks, place: 'ui.photo.peaks', id: 'sts066-208-025' },
  strait: { src: strait, place: 'ui.photo.strait', id: 'iss008e21752' },
} as const satisfies Record<
  string,
  { src: string; place: MessageKey; id: string; size?: readonly [number, number] }
>;
/** The size of the pictures beside the titles, in pixels. */
const SIZE = [1040, 650] as const;

export type PhotoName = keyof typeof PHOTOS;

/** The real place in the picture and where the picture comes from, always together. */
export function Photo({
  name,
  class: extra,
  eager = false,
}: {
  readonly name: PhotoName;
  readonly class?: string;
  readonly eager?: boolean;
}) {
  const { t } = useI18n();
  const photo = PHOTOS[name];
  // The size keeps the picture's place while it loads.
  const [width, height] = 'size' in photo ? photo.size : SIZE;
  return (
    <figure class={extra === undefined ? 'photo' : `photo ${extra}`} data-photo={name}>
      <img
        src={photo.src}
        width={width}
        height={height}
        alt=""
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
      <figcaption>
        <span>{t.t(photo.place)}</span>{' '}
        <a
          href={`https://images.nasa.gov/details/${photo.id}`}
          target="_blank"
          rel="noopener noreferrer"
          lang="en"
        >
          NASA
        </a>
      </figcaption>
    </figure>
  );
}

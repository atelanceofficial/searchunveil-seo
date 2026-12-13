import { useI18n } from '../lib/i18n.tsx';
import { Icon, type IconName } from './Icon.tsx';

/** A single engraved orbit around the tool's mark. It only animates on entry. */
function Orbit({ icon }: { readonly icon: IconName }) {
  return (
    <div class="page-orbit" aria-hidden="true">
      <svg viewBox="-195 -118 390 236" focusable="false" fill="none">
        <defs>
          <linearGradient id="orbit-shade" x1="0" y1="0" x2="1" y2="1">
            <stop stop-color="var(--color-accent)" />
            <stop offset=".42" stop-color="var(--color-accent)" stop-opacity=".17" />
            <stop offset=".59" stop-color="var(--color-mist)" stop-opacity=".22" />
            <stop offset="1" stop-color="var(--color-mist)" />
          </linearGradient>
        </defs>
        <g stroke="url(#orbit-shade)" stroke-width=".82">
          {Array.from({ length: 27 }, (_, i) => (
            <ellipse
              key={i}
              rx={149 - i * 1.2}
              ry={46 + 0.6 * i}
              transform={`rotate(${i * 2 - 26})`}
            />
          ))}
        </g>
        <ellipse
          rx="181"
          ry="64"
          transform="rotate(-20)"
          stroke="currentColor"
          stroke-dasharray="1 6"
          opacity=".5"
        />
        <circle r="95" stroke="currentColor" opacity=".16" />
        <g fill="currentColor">
          <circle cx="-95" r="2.5" />
          <circle cx="90" cy="-31" r="3" />
          <path d="M-99 -63q1 10 11 11-10 1-11 11-1-10-11-11 10-1 11-11M116 43q1 7 8 8-7 1-8 8-1-7-8-8 7-1 8-8" />
        </g>
      </svg>
      <Icon name={icon} />
    </div>
  );
}

/**
 * The page's single h1. It can receive focus, so that after navigating, keyboard and screen
 * reader users start at the top of the new page instead of somewhere in the old one.
 * The privacy promise sits above it on every page; a ruler is drawn beneath it.
 */
export function PageHeading(props: {
  readonly children: string;
  readonly icon?: IconName;
  readonly lead?: string;
  /** The privacy note above the heading, for a page that does not stay on the device. */
  readonly note?: string;
}) {
  const { t } = useI18n();
  return (
    <div class="page-heading">
      {props.icon === undefined ? null : <Orbit icon={props.icon} />}
      <p class="local-note">
        <Icon name="lock" />
        {props.note ?? t.t('ui.app.local')}
      </p>
      <h1 tabIndex={-1} data-page-heading>
        {props.children}
      </h1>
      {props.lead === undefined ? null : <p class="lead">{props.lead}</p>}
    </div>
  );
}

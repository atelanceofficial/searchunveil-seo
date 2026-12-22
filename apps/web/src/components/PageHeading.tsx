import { useI18n } from '../lib/i18n.tsx';
import { Icon } from './Icon.tsx';
import { ToolGraphic } from './ToolGraphic.tsx';
import { ReportIllustration } from './ReportIllustration.tsx';
import '../styles/workbench.css';

type Illustration = 'review' | 'visibility' | 'mentions' | 'search' | 'privacy';

/** The title receives focus on navigation. Artwork settles once so a report stays still while reading. */
export function PageHeading(props: {
  readonly children: string;
  readonly illustration?: Illustration;
  readonly lead?: string | undefined;
  readonly note?: string;
}) {
  const { t } = useI18n();
  const art = props.illustration;
  return (
    <div class="page-heading">
      <div class="page-heading__text">
        <p class="local-note">
          <Icon name={props.note ? 'globe' : 'shield'} />
          {props.note ?? t.t(art === 'mentions' ? 'ui.mentions.local' : 'ui.app.local')}
        </p>
        <h1 tabIndex={-1} data-page-heading>
          {props.children}
        </h1>
        {props.lead === undefined ? null : <p class="lead">{props.lead}</p>}
      </div>
      {art && (
        <div class="page-heading__art" aria-hidden="true">
          {art === 'privacy' || art === 'search' ? (
            <ReportIllustration privacy={art === 'privacy'} />
          ) : (
            <ToolGraphic kind={art} poster />
          )}
        </div>
      )}
    </div>
  );
}

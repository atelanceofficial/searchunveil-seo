import { useI18n } from '../lib/i18n.tsx';
import { Icon } from './Icon.tsx';
import { Photo, type PhotoName } from './Photo.tsx';
import '../styles/workbench.css';

/** The title receives focus on navigation. */
export function PageHeading(props: {
  readonly children: string;
  readonly lead?: string | undefined;
  /** What to say about privacy in place of "Your files stay on this device". */
  readonly note?: string;
  readonly online?: boolean;
  /** Leave it out once there are results: they need the room. */
  readonly photo?: PhotoName | undefined;
}) {
  const { t } = useI18n();
  return (
    <div class="page-heading">
      <div class="page-heading__text">
        <h1 tabIndex={-1} data-page-heading>
          {props.children}
        </h1>
        {props.lead === undefined ? null : <p class="lead">{props.lead}</p>}
        <p class="local-note">
          <Icon name={props.online === true ? 'globe' : 'shield'} />
          {props.note ?? t.t('ui.app.local')}
        </p>
      </div>
      {props.photo === undefined ? null : (
        <Photo name={props.photo} class="page-heading__photo" eager />
      )}
    </div>
  );
}

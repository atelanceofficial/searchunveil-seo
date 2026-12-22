import { HAS_LIVE_SEARCH } from '../components/LiveSearchLink.tsx';
import { useState } from 'preact/hooks';
import { ConfirmDialog } from '../components/ConfirmDialog.tsx';
import { Icon } from '../components/Icon.tsx';
import { PageHeading } from '../components/PageHeading.tsx';
import { useAnnounce } from '../lib/announce.tsx';
import { DATA_MODE } from '../lib/data-mode.ts';
import { useI18n } from '../lib/i18n.tsx';
import { clearStored } from '../lib/storage.ts';

export function PrivacyView({
  onPreferencesCleared,
}: {
  readonly onPreferencesCleared: () => void;
}) {
  const { t } = useI18n();
  const announce = useAnnounce();
  const mode = DATA_MODE;
  const [confirming, setConfirming] = useState(false);
  const [cleared, setCleared] = useState(false);

  return (
    <>
      <PageHeading
        illustration="privacy"
        lead={t.t(mode === 'server' ? 'ui.privacy.lead.server' : 'ui.privacy.lead')}
      >
        {t.t('ui.privacy.title')}
      </PageHeading>
      <div class="panel privacy-panel">
        <ul class="privacy-list" role="list">
          <li>
            <Icon name="lock" />
            {t.t('ui.privacy.files')}
          </li>
          <li>
            <Icon name="assistant" />
            {t.t('ui.inspect.privacy')}
          </li>
          {HAS_LIVE_SEARCH && (
            <li>
              <Icon name="review" />
              {t.t('ui.live.privacy')}
            </li>
          )}
          {mode === 'server' ? (
            <li>
              <Icon name="globe" />
              {t.t('ui.privacy.address')}
            </li>
          ) : null}
          {mode === 'server' ? (
            <li>
              <Icon name="assistant" />
              {t.t('ui.privacy.visibility')}
            </li>
          ) : null}
          <li>
            <Icon name="info" />
            {t.t('ui.privacy.stored')}
          </li>
          <li>
            <Icon name="good" />
            {t.t(mode === 'server' ? 'ui.privacy.network.server' : 'ui.privacy.network')}
          </li>
          <li>
            <Icon name="good" />
            {t.t('ui.privacy.tracking')}
          </li>
        </ul>
        <p>
          <button
            type="button"
            class="button button--danger"
            onClick={() => {
              setConfirming(true);
            }}
          >
            <Icon name="trash" />
            {t.t('ui.privacy.clear')}
          </button>
        </p>
        {cleared ? (
          <p class="callout" role="status">
            {t.t('ui.privacy.cleared')}
          </p>
        ) : null}
      </div>
      <ConfirmDialog
        open={confirming}
        message={t.t('ui.privacy.clear.confirm')}
        confirmLabel={t.t('ui.privacy.clear')}
        onCancel={() => {
          setConfirming(false);
        }}
        onConfirm={() => {
          clearStored();
          onPreferencesCleared();
          setConfirming(false);
          setCleared(true);
          announce(t.t('ui.privacy.cleared'));
        }}
      />
    </>
  );
}

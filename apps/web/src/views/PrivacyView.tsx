import { useState } from 'preact/hooks';
import { ConfirmDialog } from '../components/ConfirmDialog.tsx';
import { Icon } from '../components/Icon.tsx';
import { HAS_LIVE_SEARCH } from '../components/LiveSearchLink.tsx';
import { PageHeading } from '../components/PageHeading.tsx';
import { useAnnounce } from '../lib/announce.tsx';
import { DATA_MODE } from '../lib/data-mode.ts';
import { useI18n } from '../lib/i18n.tsx';
import { OPERATOR_NOTICE } from '../lib/operator-notice.ts';
import { ONLINE_URL } from '../lib/server-api.ts';
import { clearStored } from '../lib/storage.ts';

export function PrivacyView() {
  const { t } = useI18n();
  const announce = useAnnounce();
  const server = DATA_MODE === 'server';
  const [confirming, setConfirming] = useState(false);
  const [cleared, setCleared] = useState<boolean | null>(null);
  const sites = location.hostname.endsWith('.chatgpt.site');
  return (
    <>
      <PageHeading
        illustration="privacy"
        lead={t.t(server ? 'ui.privacy.lead.server' : 'ui.privacy.lead')}
      >
        {t.t('ui.privacy.title')}
      </PageHeading>
      <div class="panel privacy-panel">
        <h2>{t.t('ui.privacy.local')}</h2>
        <ul class="privacy-list" role="list">
          <li>
            <Icon name="lock" />
            {t.t('ui.privacy.files')}
          </li>
          <li>
            <Icon name="assistant" />
            {t.t('ui.inspect.privacy')}
          </li>
          <li>
            <Icon name="info" />
            {t.t('ui.privacy.stored')}
          </li>
          <li>
            <Icon name="shield" />
            {t.t('ui.privacy.tracking')}
          </li>
        </ul>
        <div class="privacy-actions">
          <p>{t.t('ui.privacy.scope')}</p>
          <button
            type="button"
            class="button button--danger"
            onClick={() => {
              setCleared(null);
              setConfirming(true);
            }}
          >
            <Icon name="trash" />
            {t.t('ui.privacy.clear')}
          </button>
          {cleared !== null && (
            <p class={cleared ? 'callout' : 'field-error'} role={cleared ? 'status' : 'alert'}>
              {t.t(cleared ? 'ui.privacy.cleared' : 'ui.privacy.failed')}
            </p>
          )}
        </div>
        <section class="privacy-section">
          <h2>{t.t('ui.privacy.online')}</h2>
          {HAS_LIVE_SEARCH && (
            <>
              <h3>{t.t('ui.live.open')}</h3>
              <p>{t.t('ui.live.privacy')}</p>
              <div class="privacy-links">
                <a href="https://exa.ai/privacy-policy" rel="noopener noreferrer" target="_blank">
                  {t.t('ui.privacy.exa')}
                </a>
                <a href="https://exa.ai/terms" rel="noopener noreferrer" target="_blank">
                  {t.t('ui.privacy.exa-terms')}
                </a>
              </div>
              <h3>{t.t('ui.privacy.host-title')}</h3>
              <p>{t.t('ui.privacy.host')}</p>
              {sites && (
                <p>
                  <a
                    href="https://openai.com/policies/privacy-policy/"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {t.t('ui.privacy.sites')}
                  </a>
                </p>
              )}
            </>
          )}
          {(server || ONLINE_URL !== null) && (
            <>
              <h3>{t.t('ui.nav.page-review')}</h3>
              <p>{t.t(server ? 'ui.privacy.address' : 'ui.privacy.network')}</p>
            </>
          )}
          {server && (
            <>
              <h3>{t.t('ui.nav.visibility')}</h3>
              <p>{t.t('ui.privacy.visibility')}</p>
              <p>{t.t('ui.privacy.network.server')}</p>
              <p>
                <a href="https://openrouter.ai/privacy" rel="noopener noreferrer" target="_blank">
                  {t.t('ui.privacy.router')}
                </a>
              </p>
            </>
          )}
          <p>{t.t('ui.privacy.services')}</p>
        </section>
        <section class="privacy-section">
          <h2>{t.t('ui.privacy.rights')}</h2>
          {OPERATOR_NOTICE ? (
            <p>
              <a href={OPERATOR_NOTICE} target="_blank" rel="noopener noreferrer">
                {t.t('ui.privacy.contact')}
              </a>
            </p>
          ) : HAS_LIVE_SEARCH ? (
            <p>{t.t('ui.privacy.preview')}</p>
          ) : null}
          <p>{t.t('ui.privacy.kvkk')}</p>
          <p>{t.t('ui.privacy.apply')}</p>
          <div class="privacy-links">
            <a
              href="https://www.kvkk.gov.tr/Icerik/2036/Ilgili-Kisinin-Haklari"
              rel="noopener noreferrer"
              target="_blank"
            >
              {t.t('ui.privacy.rights-link')}
            </a>
            <a
              href="https://www.kvkk.gov.tr/Icerik/2063/Sikayet-Hakki"
              rel="noopener noreferrer"
              target="_blank"
            >
              {t.t('ui.privacy.complaint')}
            </a>
          </div>
        </section>
        <section class="privacy-section">
          <h2>{t.t('ui.privacy.usage')}</h2>
          <p>{t.t('ui.privacy.responsibility')}</p>
          <p>{t.t('ui.visibility.plans.soon')}</p>
        </section>
      </div>
      <ConfirmDialog
        open={confirming}
        message={t.t('ui.privacy.clear.confirm')}
        confirmLabel={t.t('ui.privacy.clear')}
        onCancel={() => {
          setConfirming(false);
        }}
        onConfirm={() => {
          const success = clearStored();
          setConfirming(false);
          setCleared(success);
          announce(t.t(success ? 'ui.privacy.cleared' : 'ui.privacy.failed'));
        }}
      />
    </>
  );
}

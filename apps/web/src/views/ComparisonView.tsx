import { PageHeading } from '../components/PageHeading.tsx';
import { SavedVisibility } from '../components/SavedVisibility.tsx';
import { useI18n } from '../lib/i18n.tsx';
import { href } from '../lib/router.ts';
import '../styles/insights.css';

export function ComparisonView() {
  const { t } = useI18n();
  return (
    <>
      <PageHeading illustration="visibility" lead={t.t('ui.pair.intro')}>
        {t.t('ui.pair.heading')}
      </PageHeading>
      <SavedVisibility example />
      <div class="actions">
        <a class="button" href={href('visibility')}>
          {t.t('ui.nav.visibility')}
        </a>
      </div>
    </>
  );
}

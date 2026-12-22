import { useI18n } from '../lib/i18n.tsx';
import { ROOT_LOCALE } from '../seo/site.ts';
import { Icon } from './Icon.tsx';

/** The standalone file stays self-contained. A language URL can be hosted in a subfolder. */
export const HAS_LIVE_SEARCH = import.meta.env.MODE !== 'standalone';

export function LiveSearchLink({
  placement = 'button',
  from,
}: {
  readonly placement?: 'button' | 'menu' | 'cover';
  readonly from?: 'ai-check' | 'setup' | 'tools/visibility';
}) {
  const { locale, t } = useI18n();
  if (!HAS_LIVE_SEARCH) return null;
  const menu = placement === 'menu';
  const cover = placement === 'cover';
  const back = cover ? '#home' : from ? `#${from}` : '';
  const root =
    locale === ROOT_LOCALE || (import.meta.env.DEV && !import.meta.env.SSR) ? './' : '../';
  return (
    <a
      class={
        menu ? 'live-link' : cover ? 'cover-search live-link' : 'button button--primary live-link'
      }
      href={`${root}live/?lang=${locale}${back}`}
    >
      <Icon name="review" class={menu ? 'site-nav__icon' : ''} />
      {t.t('ui.live.open')}
      {cover && <Icon name="arrow" class="icon--directional" />}
    </a>
  );
}

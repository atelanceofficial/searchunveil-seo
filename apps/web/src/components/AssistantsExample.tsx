import { useI18n } from '../lib/i18n.tsx';
import { ASSISTANTS, type AssistantKey } from './assistants.ts';
import { AssistantMark } from './AssistantMark.tsx';
import '../styles/assistants-example.css';

// Made-up answers, ten per assistant. An answer that links to the site also shows the brand.
const ANSWERS = 10;
const EXAMPLE = {
  openai: { visible: 8, linked: 5, page: 'guide' },
  claude: { visible: 7, linked: 4, page: 'about' },
  gemini: { visible: 9, linked: 6, page: 'blog' },
  perplexity: { visible: 8, linked: 7, page: 'faq' },
} as const satisfies Record<AssistantKey, { visible: number; linked: number; page: string }>;

/**
 * Four assistants and their answers, one square each: linked to the site, named the brand only,
 * or neither. The columns after the squares give the same counts in numbers.
 */
export function AssistantsExample({ pages = false }: { readonly pages?: boolean }) {
  const { t } = useI18n();
  const share = (value: number) => (
    <bdi dir="ltr">
      {t.value(value)}
      <span class="assistants-example__of"> / {t.value(ANSWERS)}</span>
    </bdi>
  );
  return (
    <div class="assistants-example">
      <table>
        <caption class="visually-hidden">{t.t('ui.visibility.example.compare')}</caption>
        <thead>
          <tr>
            <th scope="col">{t.t('ui.visibility.col.ai')}</th>
            <td class="assistants-example__answers">
              {t.t('ui.visibility.example.answers', { count: ANSWERS })}
            </td>
            <th scope="col">{t.t('ui.visibility.example.brand')}</th>
            <th scope="col">{t.t('ui.visibility.example.links')}</th>
            {pages && <th scope="col">{t.t('ui.visibility.metric.page')}</th>}
          </tr>
        </thead>
        <tbody>
          {ASSISTANTS.map(({ key, name }) => {
            const { visible, linked, page } = EXAMPLE[key];
            return (
              <tr key={key}>
                <th scope="row">
                  <AssistantMark name={name} />
                  <bdi>{name}</bdi>
                </th>
                <td class="assistants-example__answers" aria-hidden="true">
                  <span class="answer-row">
                    {Array.from({ length: ANSWERS }, (_, i) => (
                      <i
                        key={i}
                        data-answer={i < linked ? 'link' : i < visible ? 'name' : 'none'}
                      />
                    ))}
                  </span>
                </td>
                <td>{share(visible)}</td>
                <td>{share(linked)}</td>
                {pages && (
                  <td>
                    <bdi dir="ltr">example.com/{page}</bdi>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
      <ul class="answer-key" role="list" aria-hidden="true">
        <li>
          <i data-answer="link" />
          {t.t('mentions.kind.citation')}
        </li>
        <li>
          <i data-answer="name" />
          {t.t('mentions.kind.mention')}
        </li>
      </ul>
    </div>
  );
}

import { useI18n } from '../lib/i18n.tsx';
import { addDays } from '../lib/dates.ts';
import { useLocalToday } from '../lib/today.ts';
import { SAMPLE_PAGE_FINDINGS } from '../samples/page-findings.ts';
import { AssistantMark } from './AssistantMark.tsx';
import { AssistantsExample } from './AssistantsExample.tsx';
import { StatusBadge } from './StatusBadge.tsx';
import '../styles/tool-preview.css';

/** The sample page as the review shows it: its place in Google's results, then what to fix. */
export function PagePreview() {
  const { t } = useI18n();
  return (
    <div class="tool-preview">
      <p class="tool-preview__label">{t.t('ui.overview.serp')}</p>
      <div class="serp__result" dir="ltr">
        <p class="serp__site">
          <span class="serp__host">example.com</span>
          <span class="serp__path"> › guides › trail-running-shoes</span>
        </p>
        <p class="serp__title" lang="en">
          Trail running shoes: how to choose
        </p>
      </div>
      <ul class="tool-preview__findings" role="list">
        {SAMPLE_PAGE_FINDINGS.map(({ status, title }) => (
          <li key={title.key}>
            <StatusBadge status={status} />
            <span>{t.message(title)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Four assistants, ten made-up answers each. */
export function AnswersPreview() {
  const { t } = useI18n();
  return (
    <div class="tool-preview">
      <p class="tool-preview__label">{t.t('ui.visibility.example.demo')}</p>
      <AssistantsExample />
    </div>
  );
}

const RECORDS = [
  { assistant: 'ChatGPT', kind: 'citation', question: 'ui.pair.returns', daysAgo: 2 },
  { assistant: 'Perplexity', kind: 'citation', question: 'ui.pair.shipping', daysAgo: 9 },
  { assistant: 'Claude', kind: 'mention', question: 'ui.pair.returns', daysAgo: 16 },
] as const;

/** A log with three made-up records, as the page of saved answers lists them. */
export function RecordsPreview() {
  const { t } = useI18n();
  const today = useLocalToday();
  return (
    <div class="tool-preview">
      <p class="tool-preview__label">{t.t('ui.mentions.sample')}</p>
      <ul class="tool-preview__records" role="list">
        {RECORDS.map(({ assistant, kind, question, daysAgo }) => (
          <li key={assistant}>
            <strong>
              <AssistantMark name={assistant} />
              <bdi>{assistant}</bdi>
            </strong>
            <span class="muted">{t.value({ kind: 'date', value: addDays(today, -daysAgo) })}</span>
            <span class="tool-preview__question">{t.t(question)}</span>
            <span class="tag">{t.t(`mentions.kind.${kind}`)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

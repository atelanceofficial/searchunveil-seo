import { useId, useRef, useState } from 'preact/hooks';
import { useI18n } from '../lib/i18n.tsx';
import type { sources } from './AssistantThought.tsx';
import { Icon } from './Icon.tsx';

const links = {
  openai: 'https://chatgpt.com/',
  claude: 'https://claude.ai/new',
  gemini: 'https://gemini.google.com/app',
  perplexity: 'https://www.perplexity.ai/',
};

/** Opening an assistant never includes user input in the URL. Users decide
 * when to copy, paste and send their question in the service of their choice. */
export function AskAssistant({ selected }: { readonly selected: (typeof sources)[number] }) {
  const { t } = useI18n();
  const id = useId();
  const [question, setQuestion] = useState(t.t('ui.trial.ask'));
  const [feedback, setFeedback] = useState<'copied' | 'select' | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(question.trim());
      setFeedback('copied');
    } catch {
      field.current?.focus();
      field.current?.select();
      setFeedback('select');
    }
  };
  return (
    <details class="ask-assistant">
      <summary>{t.t('ui.trial.need')}</summary>
      <div>
        <label for={id}>{t.t('ui.trial.write')}</label>
        <textarea
          rows={4}
          id={id}
          maxLength={650}
          value={question}
          ref={field}
          dir="auto"
          onInput={(event) => {
            setFeedback(null);
            setQuestion(event.currentTarget.value);
          }}
        />
        <div class="actions">
          <button
            type="button"
            class="button"
            disabled={!question.trim()}
            onClick={() => void copy()}
          >
            <Icon name="page" />
            {t.t('ui.trial.copy')}
          </button>
          <a class="button" href={links[selected.key]} target="_blank" rel="noopener noreferrer">
            <Icon name="external" />
            {t.t('ui.trial.visit', { app: selected.name })}
          </a>
        </div>
        <span role="status">
          {feedback === 'copied'
            ? t.t('ui.trial.copied')
            : feedback === 'select'
              ? t.t('ui.trial.manual')
              : ''}
        </span>
        <p class="hint">{t.t('ui.trial.return')}</p>
      </div>
    </details>
  );
}

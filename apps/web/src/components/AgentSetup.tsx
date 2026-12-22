import { HAS_LIVE_SEARCH, LiveSearchLink } from './LiveSearchLink.tsx';
import { SKILL_CLIENTS } from '@searchunveil/core';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { brandMarks } from '../art/brand-marks.ts';
import { useI18n } from '../lib/i18n.tsx';
import { href } from '../lib/router.ts';
import { skillUrl } from '../lib/skill-url.ts';
import {
  addToProject,
  projectArchive,
  type Client,
  type InstallResult,
  type SkillFile,
} from '../lib/project-skill.ts';
import '../styles/agent-setup.css';
import { Icon } from './Icon.tsx';

type PickerWindow = Window & {
  showDirectoryPicker?: (options: {
    mode: 'readwrite';
    id: string;
  }) => Promise<FileSystemDirectoryHandle>;
};
type Step = 'idle' | 'picking' | 'confirm' | 'writing' | 'denied' | 'failed' | InstallResult;

function AgentName({ client }: { readonly client: Client }) {
  return (
    <span class="agent-name" dir="ltr">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill={client.id === 'claude' ? '#e8855e' : 'currentColor'}
      >
        <path d={brandMarks[client.id === 'codex' ? 'openai' : client.id]} />
      </svg>
      {client.name}
    </span>
  );
}

function StarterPrompt({ client }: { readonly client: Client }) {
  const { t } = useI18n();
  const text = t.t('ui.setup.prompt');
  const quote = useRef<HTMLQuoteElement>(null);
  const [result, setResult] = useState<'copied' | 'select' | null>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setResult('copied');
    } catch {
      if (quote.current) window.getSelection()?.selectAllChildren(quote.current);
      setResult('select');
    }
  };
  return (
    <div class="setup-prompt">
      <p>{t.t('ui.setup.try', { app: client.name })}</p>
      <blockquote ref={quote}>{text}</blockquote>
      <button type="button" class="button" onClick={() => void copy()}>
        <Icon name="page" />
        {t.t('ui.setup.copy')}
      </button>
      <span role="status">
        {result === 'copied'
          ? t.t('ui.setup.copied')
          : result === 'select'
            ? t.t('ui.setup.manual')
            : ''}
      </span>
    </div>
  );
}

function ZipSteps({ client }: { readonly client: Client }) {
  const { t } = useI18n();
  return (
    <div class="zip-guide">
      <ol class="zip-steps">
        <li>{t.t('ui.setup.unzip', { folder: client.folder })}</li>
        <li>{t.t('ui.setup.paste')}</li>
      </ol>
      <p class="zip-example">
        <span>{t.t('ui.setup.location')}</span>
        <span class="zip-path" dir="ltr">
          <Icon name="folder" />
          <bdi>{t.t('ui.setup.site')}</bdi>
          <span aria-hidden="true">›</span>
          <bdi>{client.folder}</bdi>
        </span>
      </p>
      <p class="zip-protect">
        <Icon name="shield" />
        <span>{t.t('ui.setup.protect')}</span>
      </p>
      <details class="zip-help">
        <summary>{t.t('ui.setup.find')}</summary>
        <p>{t.t('ui.setup.hidden')}</p>
        <ul>
          <li>{t.t('ui.setup.windows')}</li>
          <li>{t.t('ui.setup.mac')}</li>
          <li>{t.t('ui.setup.linux')}</li>
        </ul>
      </details>
    </div>
  );
}

function ProjectSetup({ client }: { readonly client: Client }) {
  const { t } = useI18n();
  const canPick =
    typeof (window as PickerWindow).showDirectoryPicker === 'function' && window.isSecureContext;
  const [step, setStep] = useState<Step>('idle');
  const [folder, setFolder] = useState<FileSystemDirectoryHandle | null>(null);
  const [pack, setPack] = useState<{ url: string; files: SkillFile[] } | null>(null);
  const [original, setOriginal] = useState('');
  const packError = original !== '';
  useEffect(() => {
    let url: string | undefined;
    let current = true;
    let fallback = skillUrl;
    void import('../lib/embedded-skill.ts')
      .then(({ release, skillFiles }) => {
        fallback ||= release;
        return skillFiles(release);
      })
      .then((files) => {
        if (!current) return;
        url = URL.createObjectURL(
          new Blob([projectArchive(client, files)], { type: 'application/zip' }),
        );
        setPack({ url, files });
      })
      .catch(() => {
        if (current) setOriginal(fallback);
      });
    return () => {
      current = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [client]);
  const pick = async () => {
    setFolder(null);
    setStep('picking');
    try {
      const selected = await (window as PickerWindow).showDirectoryPicker?.({
        mode: 'readwrite',
        id: 'searchunveil',
      });
      if (!selected) {
        setStep('denied');
        return;
      }
      setFolder(selected);
      setStep('confirm');
    } catch (error) {
      setStep(error instanceof DOMException && error.name === 'AbortError' ? 'idle' : 'denied');
    }
  };
  const install = async () => {
    if (!folder || !pack || step !== 'confirm') return;
    setStep('writing');
    try {
      setStep(await addToProject(folder, client, pack.files));
    } catch {
      setStep('failed');
    }
  };
  const done = step === 'installed' || step === 'existing';
  const busy = step === 'picking' || step === 'writing';
  const fallback = !canPick || step === 'denied' || step === 'failed' || packError;
  const download = pack ? (
    <a class="button" href={pack.url} download={`SearchUnveil-${client.id}.zip`}>
      <Icon name="download" />
      {t.t('ui.setup.zip', { app: client.name })}
    </a>
  ) : packError ? (
    <a class="button" href={original} download="searchunveil-skill.zip">
      <Icon name="download" />
      {t.t('ui.setup.original')}
    </a>
  ) : (
    <p role="status">{t.t('ui.app.loading')}</p>
  );
  const zipSetup = (
    <div class="setup-download">
      {packError && <p>{t.t('ui.setup.original-note', { app: client.name })}</p>}
      {download}
      {pack && <ZipSteps client={client} />}
    </div>
  );
  return (
    <div class="setup-project">
      <div class="setup-message" role="status" aria-atomic="true">
        {done ? (
          <>
            <Icon name="good" />
            <strong>{t.t(`ui.setup.${step}`)}</strong>
          </>
        ) : step === 'conflict' || step === 'failed' || step === 'denied' ? (
          <>
            <Icon name="attention" />
            <span>{t.t(`ui.setup.${step}`)}</span>
          </>
        ) : step === 'writing' ? (
          <span>{t.t('ui.setup.writing')}</span>
        ) : null}
      </div>
      {canPick && !packError && (
        <>
          {step === 'confirm' && folder ? (
            <div class="setup-confirm">
              <p>{t.t('ui.setup.confirm', { app: client.name })}</p>
              <bdi dir="auto">
                <Icon name="shield" />
                {folder.name}
              </bdi>
              <div class="actions">
                <button
                  class="button button--primary"
                  type="button"
                  disabled={!pack}
                  onClick={() => void install()}
                >
                  {t.t('ui.setup.add')}
                </button>
                <button
                  class="button"
                  type="button"
                  onClick={() => {
                    setFolder(null);
                    setStep('idle');
                  }}
                >
                  {t.t('ui.setup.cancel')}
                </button>
              </div>
            </div>
          ) : (
            <>
              {step === 'idle' && <p>{t.t('ui.setup.pick-note', { app: client.name })}</p>}
              {!done && step !== 'writing' && (
                <button
                  type="button"
                  class={fallback ? 'button' : 'button button--primary'}
                  disabled={busy}
                  onClick={() => void pick()}
                >
                  <Icon name="page" />
                  {step === 'conflict' ? t.t('ui.setup.another') : t.t('ui.setup.pick')}
                </button>
              )}
            </>
          )}
        </>
      )}
      {fallback && zipSetup}
      {step !== 'conflict' && !busy && step !== 'confirm' && <StarterPrompt client={client} />}
      {!fallback && !busy && step !== 'confirm' && (
        <details>
          <summary>{t.t('ui.setup.alternative')}</summary>
          {zipSetup}
        </details>
      )}
      <p class="agent-dialog__note">
        <Icon name="info" />
        <span>
          {t.t('ui.setup.node')}{' '}
          <a href="https://nodejs.org/en/download" target="_blank" rel="noopener noreferrer">
            Node.js 20.19+
          </a>
        </span>
      </p>
    </div>
  );
}

export function AgentSetup({ startOpen }: { readonly startOpen: boolean }) {
  const { t } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
  const [choice, select] = useState<Client | 'web' | null>(startOpen ? 'web' : null);
  const open = choice !== null;
  useLayoutEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);
  const close = () => dialog.current?.close();
  return (
    <div class="agent-setup">
      <span class="agent-setup__label">{t.t('ui.setup.works')}</span>
      <div class="agent-setup__tools">
        {SKILL_CLIENTS.map((client) => (
          <button
            key={client.id}
            type="button"
            aria-haspopup="dialog"
            onClick={() => {
              select(client);
            }}
          >
            <AgentName client={client} />
          </button>
        ))}
      </div>
      <button
        class="agent-setup__install"
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          select('web');
        }}
      >
        <Icon name="tools" />
        {t.t('ui.setup.open')}
      </button>
      <dialog
        ref={dialog}
        class="agent-dialog"
        aria-labelledby="agent-title"
        onClose={() => {
          select(null);
          if (startOpen && /^#\/?setup\/?$/.test(window.location.hash)) {
            window.location.replace(href('home'));
          }
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        {choice && (
          <div class="agent-dialog__content">
            <header>
              <h2 id="agent-title">{t.t('ui.setup.open')}</h2>
              <button type="button" aria-label={t.t('ui.setup.close')} onClick={close}>
                <Icon name="close" />
              </button>
            </header>
            <div class="agent-dialog__tools" role="group" aria-label={t.t('ui.setup.choose')}>
              <button
                type="button"
                aria-pressed={choice === 'web'}
                onClick={() => {
                  select('web');
                }}
              >
                <Icon name="globe" />
                {t.t('ui.setup.web')}
              </button>
              {SKILL_CLIENTS.map((client) => (
                <button
                  key={client.id}
                  type="button"
                  aria-pressed={choice === client}
                  onClick={() => {
                    select(client);
                  }}
                >
                  <AgentName client={client} />
                </button>
              ))}
            </div>
            {choice === 'web' ? (
              <div class="setup-browser">
                <h3>{t.t('ui.setup.immediate')}</h3>
                <p>{t.t('ui.setup.start')}</p>
                <div class="setup-choices">
                  <LiveSearchLink from="setup" />
                  <a
                    class={HAS_LIVE_SEARCH ? 'button' : 'button button--primary'}
                    href={href('ai-check')}
                    onClick={close}
                  >
                    <Icon name="assistant" />
                    {t.t('ui.trial.open')}
                  </a>
                  <a class="button" href={href('sample')} onClick={close}>
                    <Icon name="chart" />
                    {t.t('ui.home.demo')}
                  </a>
                  <a class="button" href={href('page-review')} onClick={close}>
                    <Icon name="scan" />
                    {t.t('ui.home.audit')}
                  </a>
                </div>
                <p class="agent-dialog__note">
                  <Icon name="shield" />
                  {t.t('ui.app.local')}
                </p>
              </div>
            ) : (
              <ProjectSetup key={choice.id} client={choice} />
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}

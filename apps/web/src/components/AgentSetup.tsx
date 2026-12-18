import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { brandMarks } from '../art/brand-marks.ts';
import { useI18n } from '../lib/i18n.tsx';
import { skillUrl } from '../lib/skill-url.ts';
import { agentSetupText } from '../messages/agent-setup.ts';
import '../styles/agent-setup.css';
import { Icon } from './Icon.tsx';

const agents = ['claude', 'cursor', 'codex'] as const;
type Agent = (typeof agents)[number];
const names = { claude: 'Claude Code', cursor: 'Cursor', codex: 'Codex' };

function AgentName({ agent }: { readonly agent: Agent }) {
  return (
    <span class="agent-name" dir="ltr">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill={agent === 'claude' ? '#e8855e' : 'currentColor'}
      >
        <path d={brandMarks[agent === 'codex' ? 'openai' : agent]} />
      </svg>
      {names[agent]}
    </span>
  );
}

function CopySnippet(props: {
  readonly text: string;
  readonly label: string;
  readonly command?: boolean;
}) {
  const { locale } = useI18n();
  const words = agentSetupText[locale];
  const source = useRef<HTMLElement>(null);
  const [notice, setNotice] = useState<'copied' | 'select' | null>(null);
  useEffect(() => {
    if (notice === null) return;
    const timer = window.setTimeout(
      () => {
        setNotice(null);
      },
      notice === 'copied' ? 2200 : 7500,
    );
    return () => {
      window.clearTimeout(timer);
    };
  }, [notice]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(props.text);
      setNotice('copied');
    } catch {
      // Local files and some embedded browsers do not grant clipboard access.
      const selection = window.getSelection();
      if (!selection || !source.current) return;
      selection.selectAllChildren(source.current);
      setNotice('select');
    }
  };

  return (
    <div class="agent-snippet" data-command={props.command}>
      <code ref={source} dir={props.command ? 'ltr' : 'auto'}>
        {props.command
          ? props.text.split(/(\/|--project|--agent)/).map((token, i) => {
              if (token === '/')
                return (
                  <span key={i}>
                    /<wbr />
                  </span>
                );
              if (token === '--project' || token === '--agent')
                return (
                  <span key={i} class="agent-snippet__option">
                    {token}
                  </span>
                );
              return token;
            })
          : props.text}
      </code>
      <button
        type="button"
        aria-label={props.label}
        title={props.label}
        onClick={() => void copy()}
      >
        {notice === 'copied' ? (
          <Icon name="good" />
        ) : (
          <svg class="icon" aria-hidden="true" viewBox="0 0 24 24">
            <rect x="8" y="8" width="12" height="13" rx="2.5" />
            <path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2" />
          </svg>
        )}
      </button>
      <span role="status" data-result={notice}>
        {notice && words[notice]}
      </span>
    </div>
  );
}

export function AgentSetup() {
  const { locale } = useI18n();
  const words = agentSetupText[locale];
  const dialog = useRef<HTMLDialogElement>(null);
  const [agent, select] = useState<Agent | null>(null);
  // Changing the selected agent must never reopen a dialog just closed with Escape.
  const open = agent !== null;
  useLayoutEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  return (
    <div class="agent-setup">
      <span class="agent-setup__label">{words.works}</span>
      <div class="agent-setup__tools">
        {agents.map((id) => (
          <button
            type="button"
            key={id}
            aria-haspopup="dialog"
            onClick={() => {
              select(id);
            }}
          >
            <AgentName agent={id} />
          </button>
        ))}
      </div>
      <button
        class="agent-setup__install"
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          select('claude');
        }}
      >
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m4 5 7 7-7 7m9 0h7" />
        </svg>
        {words.install}
      </button>

      <dialog
        ref={dialog}
        class="agent-dialog"
        aria-labelledby="agent-title"
        onClose={() => {
          select(null);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        {agent && (
          <div class="agent-dialog__content">
            <header>
              <h2 id="agent-title">{words.title}</h2>
              <button
                type="button"
                aria-label={words.close}
                onClick={() => dialog.current?.close()}
              >
                <Icon name="close" />
              </button>
            </header>
            <div class="agent-dialog__tools" role="group" aria-label={words.agent}>
              {agents.map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={agent === id}
                  onClick={() => {
                    select(id);
                  }}
                >
                  <AgentName agent={id} />
                </button>
              ))}
            </div>
            <div class="agent-dialog__download">
              <a class="button button--primary" href={skillUrl} download="searchunveil-skill.zip">
                <Icon name="download" />
                {words.download}
              </a>
              <bdi dir="ltr">Node.js 20.19+</bdi>
            </div>
            <p>{words.setup}</p>
            <CopySnippet
              key={agent + '-command'}
              command
              label={words.copyInstall}
              text={`node searchunveil/scripts/searchunveil.mjs install --project "../my-site" --agent ${agent}`}
            />
            <p>{words.tryIt}</p>
            <CopySnippet
              key={agent + '-prompt'}
              label={words.copyPrompt}
              text={`${agent === 'codex' ? '$' : '/'}searchunveil ${words.prompt}`}
            />
            <p class="agent-dialog__note">
              <Icon name="lock" />
              {words.privacy}
            </p>
          </div>
        )}
      </dialog>
    </div>
  );
}

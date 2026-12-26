import { brandMarks } from '../art/brand-marks.ts';
import { ASSISTANTS } from './assistants.ts';
import { Icon } from './Icon.tsx';
import '../styles/journal.css';

export function AssistantMark({ name }: { readonly name: string }) {
  const source = ASSISTANTS.find((item) => item.name.toLowerCase() === name.trim().toLowerCase());
  return source ? (
    <svg
      class="assistant-mark"
      data-logo={source.key}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d={brandMarks[source.key]} />
    </svg>
  ) : (
    <Icon name="assistant" />
  );
}

import type { MentionKind } from '@searchunveil/core';
import { href } from './router.ts';

// A deliberate one-way handoff. No pasted reply in history, URLs or persistent storage.
// The user reviews a draft before the normal save action can store anything.
interface Handoff {
  readonly assistant: string;
  readonly kind: MentionKind;
  readonly citedUrl: string;
  readonly certainty: 'uncertain';
}
let pending: Handoff | null = null;
export function openDraft(assistant: string, link: string | undefined): void {
  pending = {
    assistant,
    kind: link === undefined ? 'mention' : 'citation',
    citedUrl: link ?? '',
    certainty: 'uncertain',
  };
  window.location.hash = href('mentions');
}
export function takeDraft(): Handoff | null {
  const value = pending;
  pending = null;
  return value;
}

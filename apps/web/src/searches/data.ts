import type { Diagnostic, SearchConsoleExport } from '@searchunveil/core';

/** The export opened last, so that both Search Console pages share it without asking twice. */
export interface OpenExport {
  readonly data: SearchConsoleExport;
  /** What there was to say about its files. */
  readonly diagnostics: readonly Diagnostic[];
  /** Fictional data, always labelled as such. */
  readonly sample: boolean;
}

/** Kept in this tab's memory only: closing or reloading the page forgets it. */
let opened: OpenExport | null = null;

/** Keeps an export, or forgets the last one when the reader wants to open another. */
export function keepExport(next: OpenExport | null): void {
  opened = next;
}

export function keptExport(): OpenExport | null {
  return opened;
}

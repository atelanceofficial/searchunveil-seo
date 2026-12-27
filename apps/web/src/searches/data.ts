import {
  importSearchConsole,
  type Diagnostic,
  type Locale,
  type SearchConsoleExport,
} from '@searchunveil/core';
import { useEffect } from 'preact/hooks';
import { useI18n } from '../lib/i18n.tsx';
import { sampleSearchConsoleFiles } from '../samples/search-console.ts';

/** The export opened last, so that both Search Console pages share it without asking twice. */
export interface OpenExport {
  readonly data: SearchConsoleExport;
  /** What there was to say about its files. */
  readonly diagnostics: readonly Diagnostic[];
  /** The language of the sample: fictional data, always labelled as such. `null` for real data. */
  readonly sample: Locale | null;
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

/**
 * The sample speaks the reader's language. When they choose another one, `show` gets the same
 * data in it; what is open stays on the screen until then.
 */
export function useSampleInLanguage(open: Locale | null, show: (open: OpenExport) => void): void {
  const { locale } = useI18n();
  useEffect(() => {
    if (open === null || open === locale) return undefined;
    let current = true;
    void sampleSearchConsoleFiles(locale)
      .then((files) => importSearchConsole(files))
      .then((imported) => {
        if (!current || !imported.ok) return;
        const next = { data: imported.value, diagnostics: imported.diagnostics, sample: locale };
        keepExport(next);
        show(next);
      });
    return () => {
      current = false;
    };
  }, [open, locale]);
}

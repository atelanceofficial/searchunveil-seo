import type { Locale } from '@searchunveil/core';
import { htmlAttributes } from './head.ts';

/**
 * Turns the built index.html into one language's page: the overview already written into it in
 * that language, with the head that describes it. Search engines and AI assistants read the page
 * as it arrives, without running its script; people see it until the app takes over.
 */

/** The parts of a language's page that differ from the built index.html. */
export interface PageParts {
  readonly locale: Locale;
  /** Whether this is the site's root page, the one a first visit opens. */
  readonly root: boolean;
  /** The head elements that describe the page (see head.ts). */
  readonly head: string;
  /** The app's own markup, rendered in the page's language. */
  readonly body: string;
  /** What to say when JavaScript is off, in the page's language. */
  readonly noscript: string;
}

/** The script that opens a first visit to the root in the visitor's language (public/language.js). */
export const LANGUAGE_SCRIPT = '<script src="./language.js"></script>';

const escapeText = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Replaces exactly one match, so a change to index.html can't quietly leave a page half made. */
function replaceOnce(
  html: string,
  pattern: RegExp,
  replacement: (match: string) => string,
  name: string,
): string {
  const count = html.match(new RegExp(pattern.source, `${pattern.flags}g`))?.length ?? 0;
  if (count !== 1) {
    throw new Error(`index.html must contain ${name} exactly once to build the language pages.`);
  }
  return html.replace(pattern, replacement);
}

export function pageDocument(template: string, page: PageParts): string {
  let html = template;
  // Pages in a language's folder reach the shared files one level up.
  if (!page.root) html = html.replace(/(\s(?:href|src))="\.\//g, '$1="../');
  html = replaceOnce(
    html,
    /<html\b[^>]*>/,
    () => `<html ${htmlAttributes(page.locale)}>`,
    '<html>',
  );
  html = replaceOnce(html, /\n\s*<meta\s+name="description"[^>]*>/, () => '', 'a description');
  html = replaceOnce(html, /<title>[^<]*<\/title>/, () => page.head, '<title>');
  if (page.root) {
    // First thing after the security policy, so a redirect happens before anything is drawn.
    html = replaceOnce(
      html,
      /<meta http-equiv="Content-Security-Policy"[^>]*>/,
      (policy) => `${policy}\n    ${LANGUAGE_SCRIPT}`,
      'the security policy',
    );
  }
  html = replaceOnce(
    html,
    /<div id="app"><\/div>/,
    () => `<div id="app">${page.body}</div>`,
    '#app',
  );
  html = replaceOnce(
    html,
    /<p class="noscript">[\s\S]*?<\/p>/,
    () => `<p class="noscript">${escapeText(page.noscript)}</p>`,
    'the noscript note',
  );
  return html;
}

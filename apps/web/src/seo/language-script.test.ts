import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { LOCALES, matchLocale } from '@searchunveil/core';
import { describe, expect, it } from 'vitest';

/** public/language.js, which the root page runs before it is drawn. */
const SCRIPT = readFileSync(new URL('../../public/language.js', import.meta.url), 'utf8');

/**
 * Opens the root at `href` with a browser that prefers `languages` and has `saved` stored as its
 * language; returns where the script sends the visitor, or null when it leaves them on the root.
 */
function visit(
  href: string,
  languages: readonly string[],
  saved: string | null | Error = null,
): string | null {
  let target: string | null = null;
  const location = new URL(href);
  const window = {
    location: {
      href: location.href,
      search: location.search,
      hash: location.hash,
      replace: (next: string) => {
        target = next;
      },
    },
    localStorage: {
      getItem: (key: string) => {
        if (saved instanceof Error) throw saved;
        return key === 'searchunveil:v1:locale' ? saved : null;
      },
    },
  };
  runInNewContext(SCRIPT, {
    window,
    navigator: { languages, language: languages[0] },
    URL,
    URLSearchParams,
  });
  return target;
}

const ROOT = 'https://searchunveil.example/';

describe('the language script', () => {
  it('leaves visitors who prefer English on the root', () => {
    expect(visit(ROOT, ['en-US', 'en'])).toBeNull();
    expect(visit(ROOT, [])).toBeNull();
  });

  it('opens the visitor’s language, keeping the rest of the address', () => {
    expect(visit(`${ROOT}?address=example.com#page-review`, ['tr-TR', 'en'])).toBe(
      `${ROOT}tr/?address=example.com#page-review`,
    );
    expect(visit('https://example.com/tools/index.html', ['de'])).toBe(
      'https://example.com/tools/de/',
    );
  });

  it('follows a saved choice first, and the browser when storage is blocked', () => {
    expect(visit(ROOT, ['tr'], 'fr')).toBe(`${ROOT}fr/`);
    expect(visit(ROOT, ['tr'], 'en')).toBeNull();
    expect(visit(ROOT, ['tr'], 'klingon')).toBe(`${ROOT}tr/`);
    expect(visit(ROOT, ['ar'], new Error('blocked'))).toBe(`${ROOT}ar/`);
  });

  it('leaves a ?lang= link to the app', () => {
    expect(visit(`${ROOT}?lang=de`, ['tr'])).toBeNull();
  });

  it('chooses as the app does, Chinese scripts included', () => {
    for (const languages of [
      ['zh'],
      ['zh-Hans-SG'],
      ['zh-TW', 'fr-CA'],
      ['zh-Hant', 'ja'],
      ['pt-BR', 'es-419'],
      ['not a tag', 'ar-EG'],
      ['de-AT', 'tr'],
      ['nl', 'en-GB', 'tr'],
    ]) {
      const expected = matchLocale(languages);
      const target = visit(ROOT, languages);
      expect(target, languages.join()).toBe(expected === 'en' ? null : `${ROOT}${expected}/`);
    }
  });

  it('knows the same languages as the app', () => {
    const list = /const LOCALES = (\[[^\]]*\])/.exec(SCRIPT)?.[1];
    expect(JSON.parse(list?.replaceAll("'", '"') ?? '[]')).toEqual([...LOCALES]);
  });
});

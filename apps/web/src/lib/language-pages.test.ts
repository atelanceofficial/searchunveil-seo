import { describe, expect, it } from 'vitest';
import { languagePageUrl } from './language-pages.ts';

describe('languagePageUrl', () => {
  it('moves between the root and the languages’ folders, keeping the route and the query', () => {
    const root = new URL('https://searchunveil.example/?address=example.com#page-review');
    expect(languagePageUrl('tr', 'en', root)).toBe(
      'https://searchunveil.example/tr/?address=example.com#page-review',
    );
    const turkish = new URL('https://searchunveil.example/tr/#mentions');
    expect(languagePageUrl('en', 'tr', turkish)).toBe('https://searchunveil.example/#mentions');
    expect(languagePageUrl('zh-CN', 'tr', turkish)).toBe(
      'https://searchunveil.example/zh-CN/#mentions',
    );
  });

  it('drops a ?lang= link’s choice, which the address now carries', () => {
    const link = new URL('https://searchunveil.example/?lang=de&address=a.com#/');
    expect(languagePageUrl('de', 'en', link)).toBe(
      'https://searchunveil.example/de/?address=a.com#/',
    );
    expect(languagePageUrl('de', 'en', new URL('https://searchunveil.example/?lang=de'))).toBe(
      'https://searchunveil.example/de/',
    );
  });

  it('works for a copy served from a folder of its own', () => {
    expect(
      languagePageUrl('ar', 'en', new URL('https://example.com/tools/searchunveil/index.html')),
    ).toBe('https://example.com/tools/searchunveil/ar/');
    expect(languagePageUrl('en', 'ar', new URL('https://example.com/tools/searchunveil/ar/'))).toBe(
      'https://example.com/tools/searchunveil/',
    );
  });
});

import { expect, it } from 'vitest';
import { hasPrivateInput } from './private-input.ts';

it.each([
  'Contact demo@example.org now',
  'https://example.com/?email=demo%40example.org',
  '+90 (555) 000 00 00',
  'ID 10000000000',
  '0000 0000 0000 0000',
  'su_test_notareallicense',
  'https://example.com/?token=demo',
  'https://user:pass@example.org/',
  'API_KEY=sample',
  '20% demo%40example.org',
  'demo＠example.org',
  'demo%EF%BC%A0example.org',
])('keeps illustrative private input on the device (%#)', (text) => {
  expect(hasPrivateInput(text)).toBe(true);
});

it('handles long public paths without backtracking over the whole string', () => {
  expect(hasPrivateInput('https://example.org/' + 'a'.repeat(100000))).toBe(false);
});

it.each([
  'Example.com için 7 günlük ziyaret sayısı nedir?',
  'What is a 404 error?',
  'API key rotation best practices',
  'https://example.org/blog?lang=tr&year=2026',
  'Search Console gösterim ve tıklama farkı %20',
  'ما الفرق بين النقرات ومرات الظهور؟',
])('allows an ordinary public search (%#)', (text) => {
  expect(hasPrivateInput(text)).toBe(false);
});

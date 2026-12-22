import { expect, it } from 'vitest';
import { noticeUrl } from './operator-notice.ts';

it('keeps the path of a public operator notice', () => {
  expect(noticeUrl(' https://example.org/privacy.html ')).toBe('https://example.org/privacy.html');
});

it.each([
  undefined,
  '',
  'invalid',
  '/contact',
  'http://example.org',
  'javascript:alert(1)',
  'https://user:pass@example.org',
  'https://example.org/?key=demo',
  'https://example.org/#secret',
])('does not render an unsafe or missing contact link (%#)', (raw) => {
  expect(noticeUrl(raw)).toBeNull();
});

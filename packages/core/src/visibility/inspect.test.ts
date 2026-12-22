import { describe, it, expect } from 'vitest';
import { inspectAnswer } from './inspect.ts';
import { mentionsSite } from './match.ts';
import { ANSWER_LIMITS } from './record.ts';

const brand = { site: 'ornekspor.com', name: 'Örnek Spor', aliases: ['İzmir Koşu'] };
describe('inspectAnswer', () => {
  it('retains balanced parentheses and the first sanitized page, dropping tracking and repeats', () => {
    const input =
      '[reçete](https://www.ornekspor.com/a_(one)?session=xyz#sec). https://ornekspor.com/a_(one) https://shop.ornekspor.com/b, https://third.party/private?a=secret https://third.party/other';
    expect(inspectAnswer(brand, input)).toEqual({
      presence: 'cited',
      ownLinks: ['https://www.ornekspor.com/a_(one)', 'https://shop.ornekspor.com/b'],
      otherSites: ['third.party'],
      truncated: false,
    });
  });
  it.each([
    'ÖRNEK SPOR önerilir',
    'IzmirKosu',
    'ornekspor.com',
    'info@ornekspor.com',
    '[Örnek Spor](https://rival.example/)',
  ])('recognizes a visible name or address in %s, without turning it into a citation', (input) => {
    expect(inspectAnswer(brand, input).presence).toBe('named');
  });
  it.each([
    'https://notornekspor.com/a',
    'https://ornekspor.com.bad.net/a',
    'https://rival.example/ornekspor?ref=https://ornekspor.com',
    'rival.example/ornekspor.com',
    'https://ornekspor.com@bad.example/',
    'https://u:p@ornekspor.com',
    'ftp://ornekspor.com/a',
    'ornekspor.com.fake',
  ])('excludes names hidden in addresses %s', (input) => {
    expect(mentionsSite(input, brand.site)).toBe(false);
    expect(inspectAnswer(brand, input).presence).toBe('absent');
  });
  it('separates punctuation, adjacent Markdown links and domains at the end of sentences', () => {
    expect(inspectAnswer(brand, 'Try ornekspor.com.').presence).toBe('named');
    expect(inspectAnswer(brand, '[other.example](https://ornekspor.com/a).').ownLinks).toEqual([
      'https://ornekspor.com/a',
    ]);
    expect(inspectAnswer(brand, 'bad.example, OrnekSpor').presence).toBe('named');
    expect(
      inspectAnswer(brand, 'https://a.example/path, https://ornekspor.com/ok.').ownLinks,
    ).toEqual(['https://ornekspor.com/ok']);
  });

  it('supports international punctuation and hosts', () => {
    expect(
      inspectAnswer({ name: '', site: 'örnek.com' }, '参考 https://örnek.com/abc。谢谢').ownLinks,
    ).toEqual(['https://xn--rnek-4qa.com/abc']);
    expect(
      inspectAnswer({ name: '苹果', site: 'apple.com' }, '我推荐苹果公司的产品。').presence,
    ).toBe('named');
  });
  it('bounds long inputs and source lists and rejects invalid sites', () => {
    expect(inspectAnswer(brand, 'a'.repeat(ANSWER_LIMITS.textLength + 1)).truncated).toBe(true);
    expect(
      inspectAnswer(
        brand,
        Array.from({ length: 101 }, (_, i) => `https://other.example/${i}`).join(' '),
      ).truncated,
    ).toBe(true);
    expect(() => inspectAnswer({ name: '', site: 'not a host' }, '')).toThrow(RangeError);
  });
});

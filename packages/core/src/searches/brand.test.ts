import { describe, expect, it } from 'vitest';
import { brandTerms, isBrandSearch } from './brand.ts';

const nameIn = (address: string) => brandTerms([address])[0];

describe('brandTerms', () => {
  it.each([
    ['https://example.com/', 'example'],
    ['https://www.acme-coffee.com/shop', 'acmecoffee'],
    ['http://blog.hepsiburada.com/kampanya?x=1', 'hepsiburada'],
    ['https://www.acme.com.tr/tr/', 'acme'],
    ['https://shop.bbc.co.uk/', 'bbc'],
    ['https://www.dm.de/', 'dm'],
    ['https://m.uni-koeln.ac.at', 'unikoeln'],
    ['https://nordlicht.myshopify.com/products/lampe', 'nordlicht'],
    ['https://someone.github.io/notes/', 'someone'],
    ['https://news.kahve.example.org/', 'example'],
    ['https://ÇİÇEKÇİ.com.tr/', 'cicekci'],
    ['https://example.com:8080/a', 'example'],
    ['https://www.xnview.com/', 'xnview'],
  ])('reads the name in %s', (address, name) => {
    expect(nameIn(address)).toBe(name);
  });

  it.each([
    '',
    'not an address',
    '/only/a/path',
    'http://192.168.0.1/',
    'http://localhost/',
    'https://xn--kln-sna.de/',
  ])('finds none in %j', (address) => {
    expect(brandTerms([address])).toEqual([]);
  });

  it('uses the host most pages have, whatever the order', () => {
    const pages = [
      'https://partner.example.net/',
      'https://acme.com/a',
      'broken',
      'https://acme.com/b',
    ];
    expect(brandTerms(pages)).toEqual(['acme']);
    expect(brandTerms([...pages].reverse())).toEqual(['acme']);
    expect(brandTerms([])).toEqual([]);
  });
});

describe('isBrandSearch', () => {
  it.each([
    'acme coffee',
    'ACME COFFEE',
    'acmecoffee',
    'acme-coffee shop',
    'best acme coffee beans',
  ])('recognizes the name in %j', (query) => {
    expect(isBrandSearch(query, ['acmecoffee'])).toBe(true);
  });

  it.each(['coffee', 'acme', 'coffee acme', 'acne coffee', 'pacme coffee', ''])(
    'does not see it in %j',
    (query) => {
      expect(isBrandSearch(query, ['acmecoffee'])).toBe(false);
    },
  );

  it('accepts endings and accents people add', () => {
    expect(isBrandSearch('hepsiburada’da indirim', ['hepsiburada'])).toBe(true);
    expect(isBrandSearch('hepsiburadada indirim', ['hepsiburada'])).toBe(true);
    expect(isBrandSearch('Çiçekçi istanbul', ['cicekci'])).toBe(true);
    expect(isBrandSearch('ÇIÇEKÇI', ['cicekci'])).toBe(true);
  });

  it('takes short names only as whole words', () => {
    expect(isBrandSearch('dm shampoo', ['dm'])).toBe(true);
    expect(isBrandSearch('admin login', ['dm'])).toBe(false);
    expect(isBrandSearch('dmitri', ['dm'])).toBe(false);
    expect(isBrandSearch('forest walks', ['rest'])).toBe(false);
    expect(isBrandSearch('restaurant', ['rest'])).toBe(false);
  });

  it('knows no brand without one', () => {
    expect(isBrandSearch('anything', [])).toBe(false);
    expect(isBrandSearch('anything', [''])).toBe(false);
  });
});

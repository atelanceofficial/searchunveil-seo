import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { parseRobots, ROBOTS_MAX_CHARS, robotsAllows, robotsRule } from './robots.ts';

describe('parseRobots', () => {
  it('groups consecutive user-agent lines and collects sitemaps', () => {
    const robots = parseRobots(
      [
        '# Shop rules',
        'User-agent: Googlebot',
        'User-agent: Bingbot # both crawlers',
        'Disallow: /cart',
        'Allow: /cart/help',
        '',
        'user-agent: *',
        'disallow:',
        'Disallow: /admin',
        'Sitemap: https://example.com/sitemap.xml',
        'Crawl-delay: 10',
        'not a rule',
      ].join('\r\n'),
    );
    expect(robots.groups).toEqual([
      {
        agents: ['googlebot', 'bingbot'],
        rules: [
          { allow: false, path: '/cart' },
          { allow: true, path: '/cart/help' },
        ],
      },
      { agents: ['*'], rules: [{ allow: false, path: '/admin' }] },
    ]);
    expect(robots.sitemaps).toEqual(['https://example.com/sitemap.xml']);
  });

  it('starts a new group when a user-agent line follows rules', () => {
    const robots = parseRobots('User-agent: a\nDisallow: /x\nUser-agent: b\nDisallow: /y');
    expect(robots.groups.map((g) => g.agents)).toEqual([['a'], ['b']]);
  });

  it('ignores rules before any group and reads only the first 500 KiB', () => {
    expect(parseRobots('Disallow: /\n').groups).toEqual([]);
    const padded = `User-agent: *\n${'#'.repeat(ROBOTS_MAX_CHARS)}\nDisallow: /`;
    expect(parseRobots(padded).groups[0]?.rules).toEqual([]);
  });
});

describe('robotsAllows', () => {
  const robots = parseRobots(
    [
      'User-agent: *',
      'Disallow: /private',
      'Allow: /private/press',
      'Disallow: /*.pdf$',
      'Disallow: /search?',
      '',
      'User-agent: Googlebot-Image',
      'Disallow: /',
    ].join('\n'),
  );

  it('names the rule that decided', () => {
    expect(robotsRule(robots, 'Googlebot', '/private/press/a')).toEqual({
      allow: true,
      path: '/private/press',
    });
    expect(robotsRule(robots, 'Googlebot', '/')).toBeNull();
  });

  it('follows the longest matching rule', () => {
    expect(robotsAllows(robots, 'Googlebot', '/')).toBe(true);
    expect(robotsAllows(robots, 'Googlebot', '/private/plans')).toBe(false);
    expect(robotsAllows(robots, 'Googlebot', '/private/press/2026')).toBe(true);
  });

  it('understands * and a final $', () => {
    expect(robotsAllows(robots, 'Googlebot', '/files/report.pdf')).toBe(false);
    expect(robotsAllows(robots, 'Googlebot', '/files/report.pdf?v=2')).toBe(true);
    expect(robotsAllows(robots, 'Googlebot', '/search?q=shoes')).toBe(false);
    expect(robotsAllows(robots, 'Googlebot', '/search-tips')).toBe(true);
  });

  it('places the parts between several * in order, without using a letter twice', () => {
    const allows = (rule: string, path: string) =>
      robotsAllows(parseRobots(`User-agent: *\nDisallow: ${rule}`), 'Googlebot', path);
    expect(allows('/a*b*c', '/a1b2c3')).toBe(false);
    expect(allows('/a*b*c', '/a1c2b3')).toBe(true);
    expect(allows('/*ab*ab$', '/xab')).toBe(true);
    expect(allows('/*ab*ab$', '/xabab')).toBe(false);
    expect(allows('/a$', '/a')).toBe(false);
    expect(allows('/a$', '/ab')).toBe(true);
    expect(allows('/a*$', '/ab')).toBe(false);
    expect(allows('*.pdf$', '/file.pdf')).toBe(false);
    expect(allows('/file.pdf', '/fileXpdf')).toBe(true);
  });

  it('answers at once however the file is written', () => {
    // Read as regular expressions, these took minutes or more: whoever owns a site could have
    // stopped the server for everyone with its robots.txt.
    const path = `/${'a'.repeat(2000)}`;
    const started = performance.now();
    expect(
      robotsAllows(parseRobots(`User-agent: *\nDisallow: /${'*a'.repeat(900)}*b`), 'Bot', path),
    ).toBe(true);
    const hashes = '#'.repeat(ROBOTS_MAX_CHARS - 10);
    expect(parseRobots(`${hashes}\u2028`).groups).toEqual([]);
    expect(performance.now() - started).toBeLessThan(2000);
  });

  it('gives up on a file of rules made to be slow, instead of stopping for seconds', () => {
    const path = `/${'a'.repeat(4000)}`;
    const slow = parseRobots(`User-agent: *\n${'Allow:*ab\n'.repeat(50_000)}`);
    const started = performance.now();
    expect(() => robotsRule(slow, 'Bot', path)).toThrow(RangeError);
    expect(performance.now() - started).toBeLessThan(1000);
    // A large honest file is read to its end.
    const shop = Array.from(
      { length: 8000 },
      (_, i) => `Disallow: /shop/item-${String(i)}/*?sort=`,
    );
    const honest = parseRobots(`User-agent: *\n${shop.join('\n')}`);
    expect(robotsRule(honest, 'Bot', '/shop/item-7999/a?sort=price')?.allow).toBe(false);
    expect(robotsRule(honest, 'Bot', `/blog/${'long-title-'.repeat(20)}`)).toBeNull();
  });

  it('uses a crawler’s own group instead of the * group', () => {
    expect(robotsAllows(robots, 'Googlebot-Image', '/photos/a.jpg')).toBe(false);
    expect(robotsAllows(robots, 'googlebot-image', '/')).toBe(false);
  });

  it('lets Allow win a tie and allows everything without rules', () => {
    const tie = parseRobots('User-agent: *\nDisallow: /page\nAllow: /page');
    expect(robotsAllows(tie, 'Googlebot', '/page')).toBe(true);
    expect(robotsAllows(parseRobots(''), 'Googlebot', '/anything')).toBe(true);
  });

  it('compares decoded paths, so encoded addresses match their rules', () => {
    const encoded = parseRobots('User-agent: *\nDisallow: /ürün');
    expect(robotsAllows(encoded, 'Googlebot', '/%C3%BCr%C3%BCn/1')).toBe(false);
    expect(robotsAllows(encoded, 'Googlebot', '/%E0%A4%A')).toBe(true);
    const encodedRule = parseRobots('User-agent: *\nDisallow: /%C3%BCr%C3%BCn');
    expect(robotsAllows(encodedRule, 'Googlebot', '/ürün/1')).toBe(false);
  });

  it('never throws, whatever the file and path', () => {
    fc.assert(
      fc.property(fc.string(), fc.string(), (text, path) => {
        const allowed = robotsAllows(parseRobots(text), 'Googlebot', `/${path}`);
        expect(typeof allowed).toBe('boolean');
      }),
    );
  });
});

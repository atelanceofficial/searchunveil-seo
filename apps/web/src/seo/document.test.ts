import { describe, expect, it } from 'vitest';
import { LANGUAGE_SCRIPT, pageDocument, type PageParts } from './document.ts';

/** index.html as Vite builds it. */
const TEMPLATE = `<!doctype html>
<html lang="en" dir="ltr">
  <head>
    <meta charset="utf-8" />
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta
      name="description"
      content="Before."
    />
    <title>SearchUnveil</title>
    <link rel="icon" href="./favicon.svg" type="image/svg+xml" />
    <script type="module" crossorigin src="./assets/index-1a2b.js"></script>
    <link rel="stylesheet" crossorigin href="./assets/index-3c4d.css">
  </head>
  <body>
    <div id="app"></div>
    <noscript>
      <p class="noscript">
        Before.
      </p>
    </noscript>
  </body>
</html>
`;

const PARTS: PageParts = {
  locale: 'en',
  root: true,
  head: '<title>After</title>',
  body: '<main><h1>See how your website gets found</h1><p>$& and $1 stay as written.</p></main>',
  noscript: 'Needs <JavaScript> & a browser.',
};

describe('pageDocument', () => {
  it('writes the root page: its language, its head, the app and the language script', () => {
    const html = pageDocument(TEMPLATE, PARTS);
    expect(html).toContain('<html lang="en" dir="ltr" data-page-locale="en">');
    expect(html).toContain(
      `<meta http-equiv="Content-Security-Policy" content="default-src 'none'" />\n    ${LANGUAGE_SCRIPT}\n`,
    );
    expect(html).toContain('<title>After</title>');
    expect(html).not.toContain('<title>SearchUnveil</title>');
    expect(html).not.toContain('Before.');
    expect(html).toContain(`<div id="app">${PARTS.body}</div>`);
    expect(html).toContain('<p class="noscript">Needs &lt;JavaScript&gt; &amp; a browser.</p>');
    expect(html).toContain('src="./assets/index-1a2b.js"');
  });

  it('writes a language’s page, which reaches the shared files one folder up', () => {
    const html = pageDocument(TEMPLATE, { ...PARTS, locale: 'ar', root: false });
    expect(html).toContain('<html lang="ar" dir="rtl" data-page-locale="ar">');
    expect(html).not.toContain(LANGUAGE_SCRIPT);
    expect(html).toContain('href="../favicon.svg"');
    expect(html).toContain('src="../assets/index-1a2b.js"');
    expect(html).toContain('href="../assets/index-3c4d.css"');
    expect(html).not.toMatch(/(?:href|src)="\.\//);
  });

  it('refuses an index.html it can’t fill completely', () => {
    expect(() => pageDocument(TEMPLATE.replace('<div id="app"></div>', ''), PARTS)).toThrow(
      /#app exactly once/,
    );
    expect(() =>
      pageDocument(TEMPLATE.replace('</head>', '<title>Again</title></head>'), PARTS),
    ).toThrow(/<title> exactly once/);
    expect(() => pageDocument(TEMPLATE.replace(/<meta http-equiv[^>]*>/, ''), PARTS)).toThrow(
      /security policy/,
    );
  });
});

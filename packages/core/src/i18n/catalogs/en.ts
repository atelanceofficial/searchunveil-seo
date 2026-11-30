import type { DiagnosticCode } from '../../diagnostics.ts';

/**
 * English messages for the analysis engine: findings, metrics and diagnostics.
 *
 * English is the source catalog: its keys define `CoreMessageKey`, and every other catalog
 * must provide exactly the same keys (enforced by the compiler) and the same placeholders
 * (enforced by tests). Messages use ICU MessageFormat; write apostrophes as ’ in prose.
 *
 * Writing rules (docs/DESIGN-PRINCIPLES.md): lead with the answer, one idea per sentence,
 * familiar words first, and say what the data cannot tell.
 */
const messages = {
  // Statuses
  'status.attention': 'Needs attention',
  'status.review': 'Worth a look',
  'status.good': 'Looks good',
  'status.info': 'Good to know',

  // Metrics
  'metric.clicks': 'Clicks',
  'metric.impressions': 'Impressions',
  'metric.ctr': 'Click-through rate',
  'metric.position': 'Average position',
  'metric.clicks.help': 'How many times people clicked through to your site from Google Search.',
  'metric.impressions.help':
    'How many times a link to your site appeared in search results someone saw.',
  'metric.ctr.help':
    'Out of every 100 times your site appeared in search results, how many times someone clicked.',
  'metric.position.help':
    'Where your site usually appeared in results. A lower number is better: 1 is the very top.',

  // Evidence and tables
  'evidence.recent-period': 'Recent period',
  'evidence.previous-period': 'Previous period',
  'evidence.period': '{range}',
  'evidence.change': 'Change',
  'evidence.first-day': 'First day',
  'evidence.last-day': 'Last day',
  'evidence.impressions-on': 'Impressions on {day}',
  'evidence.typical-impressions': 'Typical day',
  'evidence.head-breaker': 'Out-of-place element',
  'evidence.title': 'Page title',
  'evidence.description': 'Description for search results',
  'evidence.viewport': 'Phone setting (viewport)',
  'evidence.canonical': 'Main-address tag (canonical)',
  'evidence.heading': 'Heading',
  'evidence.heading-level': 'h{level}',
  'evidence.status': 'Server’s answer code',
  'evidence.final-address': 'Final address',
  'evidence.redirect': 'Redirects',
  'evidence.header': 'Server instruction',
  'evidence.robots-rule': 'robots.txt rule',
  'evidence.response-time': 'Response time (seconds)',
  'table.query': 'Query',
  'table.page': 'Page',
  'table.text': '{text}',
  'table.typical-ctr': 'Typical for your site',
  'table.primary-period': 'Main period',
  'table.comparison-period': 'Compared period',
  'table.tag': 'Tag',
  'table.image': 'Image',
  'table.link': 'Link',

  // References
  'ref.gsc-metrics': 'Search Console Help: what impressions, position and clicks mean',
  'ref.gsc-performance': 'Search Console Help: Performance report',
  'ref.title-links': 'Google Search Central: influencing title links',
  'ref.snippets': 'Google Search Central: snippets and meta descriptions',
  'ref.robots-meta': 'Google Search Central: robots meta tag',
  'ref.canonical': 'Google Search Central: canonical URLs',
  'ref.hreflang': 'Google Search Central: localized versions of pages',
  'ref.structured-data': 'Google Search Central: introduction to structured data',
  'ref.rich-results-test': 'Google Rich Results Test',
  'ref.images': 'Google Search Central: image best practices',
  'ref.valid-metadata': 'Google Search Central: use valid page metadata',
  'ref.crawlable-links': 'Google Search Central: make links crawlable',
  'ref.wcag-language': 'WCAG 2.2: Language of Page (3.1.1)',
  'ref.wcag-non-text': 'WCAG 2.2: Non-text Content (1.1.1)',
  'ref.wcag-resize': 'WCAG 2.2: Resize Text (1.4.4)',
  'ref.wcag-link-purpose': 'WCAG 2.2: Link Purpose (2.4.4)',
  'ref.wcag-structure': 'WCAG 2.2: Info and Relationships (1.3.1)',
  'ref.viewport': 'MDN: the viewport meta tag',
  'ref.open-graph': 'The Open Graph protocol',
  'ref.robots-txt': 'Google Search Central: introduction to robots.txt',
  'ref.http-status': 'Google Search Central: HTTP status codes and network errors',
  'ref.https': 'web.dev: why HTTPS matters',

  // Search Console: headline
  'gsc.headline.method':
    'We compared {current} with {previous}, matching each day with the same weekday.',
  'gsc.headline.up-up': 'More people found your pages and visited them.',
  'gsc.headline.up-flat': 'More people clicked through, while your pages appeared about as often.',
  'gsc.headline.up-down': 'Clicks rose even though your pages appeared less often.',
  'gsc.headline.flat-up':
    'Your pages appeared in search more often, but clicks stayed about the same.',
  'gsc.headline.flat-flat':
    'Your pages appeared about as often as before, and got about as many clicks.',
  'gsc.headline.flat-down': 'Your pages appeared less often, but clicks stayed about the same.',
  'gsc.headline.down-up': 'Your pages appeared more often, but fewer people clicked.',
  'gsc.headline.down-flat': 'Fewer people clicked, while your pages appeared about as often.',
  'gsc.headline.down-down': 'Your pages appeared less often and received fewer clicks.',
  'gsc.headline.impressions-up':
    'Your pages appeared in search more often. There are too few clicks to compare yet.',
  'gsc.headline.impressions-flat':
    'Your pages appeared about as often as before. There are too few clicks to compare yet.',
  'gsc.headline.impressions-down':
    'Your pages appeared in search less often. There are too few clicks to compare yet.',
  'gsc.headline.insufficient': 'There isn’t enough search data yet to compare periods reliably.',

  // Search Console: suggested checks
  'gsc.check.growth-drivers':
    'Find the pages and searches (queries) behind the growth, and keep those pages accurate and up to date.',
  'gsc.check.queries-gained':
    'Compare the searches (queries) of the two periods: which ones made your pages appear more often, and do they match what your pages offer?',
  'gsc.check.titles':
    'Review the titles and descriptions of the pages involved. They are what people read before deciding to click.',
  'gsc.check.position-shift':
    'Look at the average position. When your pages start to appear in new searches, they usually show up far down the results, where few people click. If the number went up, from 8 to 12 for example, that is probably why your pages appeared more often without getting more clicks.',
  'gsc.check.lost-visibility':
    'Find the pages and searches (queries) that lost impressions. Check that those pages still open, and that nothing tells search engines to leave them out.',
  'gsc.check.site-changes':
    'Think about recent changes to the site, such as a redesign, moved or deleted pages, or new rules in your robots.txt file.',
  'gsc.check.seasonality':
    'Compare with the same weeks a year earlier. Interest in many topics rises and falls with the seasons.',
  'gsc.check.serp-features':
    'Search for your main queries yourself. Ads, videos or AI-generated answers on the results page can draw clicks away.',
  'gsc.check.opportunities':
    'See the opportunities below for queries and pages that could earn more clicks.',
  'gsc.check.export-longer':
    'Export a longer date range from Search Console, ideally the last 3 months, for a clearer picture.',
  'gsc.check.focused-page':
    'Make sure one clear, up-to-date page answers each query, and link to it from related pages.',
  'gsc.check.search-intent':
    'Search for the queries these pages appear for, and check whether the pages answer what people want.',

  // Search Console: changes between periods
  'gsc.change.clicks.up': 'Clicks rose {change}, to {current}.',
  'gsc.change.clicks.down': 'Clicks fell {change}, to {current}.',
  'gsc.change.clicks.flat': 'Clicks stayed about the same, at {current}.',
  'gsc.change.clicks.started': 'Clicks went from none to {current}.',
  'gsc.change.impressions.up': 'Impressions rose {change}, to {current}.',
  'gsc.change.impressions.down': 'Impressions fell {change}, to {current}.',
  'gsc.change.impressions.flat': 'Impressions stayed about the same, at {current}.',
  'gsc.change.impressions.started': 'Impressions went from none to {current}.',
  'gsc.change.ctr.up': 'Click-through rate rose from {previous} to {current}.',
  'gsc.change.ctr.down': 'Click-through rate fell from {previous} to {current}.',
  'gsc.change.ctr.flat': 'Click-through rate stayed about the same, at {current}.',
  'gsc.change.position.better': 'Average position improved from {previous} to {current}.',
  'gsc.change.position.worse': 'Average position slipped from {previous} to {current}.',
  'gsc.change.position.flat': 'Average position stayed about the same, at {current}.',
  'gsc.daybyday.higher':
    'The value was higher on {count} of {days} days than on the same weekday of the previous period.',
  'gsc.daybyday.lower':
    'The value was lower on {count} of {days} days than on the same weekday of the previous period.',
  'gsc.daybyday.uneven':
    'Day by day, the change was uneven ({higher} days higher, {lower} days lower), so a few days may explain most of it.',

  // Search Console: limitations
  'gsc.limit.weekday-matching':
    'Each period covers whole weeks, so weekday and weekend patterns don’t distort the comparison.',
  'gsc.limit.ctr-features':
    'Click-through rate also depends on what else the results page shows, such as ads, videos or AI-generated answers.',
  'gsc.limit.position-mix':
    'Average position also changes when the mix of searches changes, not only when rankings move.',
  'gsc.limit.position-average':
    'Average position summarizes many searches. In individual searches, a page can appear higher or lower.',

  // Search Console: opportunities
  'gsc.opportunity.low-ctr.query':
    '{count, plural, one {# query gets} other {# queries get}} fewer clicks than similar results',
  'gsc.opportunity.low-ctr.page':
    '{count, plural, one {# page gets} other {# pages get}} fewer clicks than similar results',
  'gsc.opportunity.low-ctr.summary':
    'They appear among the top ten results, but their click-through rate is below {share} of what your other results at a similar position get.',
  'gsc.opportunity.near-top.query':
    '{count, plural, one {# query ranks} other {# queries rank}} just below the top ten',
  'gsc.opportunity.near-top.page':
    '{count, plural, one {# page ranks} other {# pages rank}} just below the top ten',
  'gsc.opportunity.near-top.summary':
    'Their average position is between {from} and {to}, and people search for them often. Improving the page that answers them could bring it into the top ten, where most clicks happen.',
  'gsc.opportunity.zero-click-pages':
    '{count, plural, one {# page is seen but never clicked} other {# pages are seen but never clicked}}',
  'gsc.opportunity.zero-click-pages.summary':
    'Each appeared in search results at least {min} times without a single click.',
  'gsc.movers.gains':
    '{kind, select, page {Pages} other {Queries}} with the biggest gains in clicks',
  'gsc.movers.losses':
    '{kind, select, page {Pages} other {Queries}} with the biggest losses in clicks',

  // Search Console: notes
  'gsc.note.no-dates': 'This export has no daily data, so trends can’t be shown.',
  'gsc.note.short-range':
    'This export covers {days, plural, one {# day} other {# days}}: too short to compare two periods.',
  'gsc.note.missing-days': '{count, plural, one {# day has no data} other {# days have no data}}',
  'gsc.note.missing-days.summary':
    'Days without a row usually had no impressions. We counted them as zero.',
  'gsc.note.incomplete-days':
    '{count, plural, one {The last day looks incomplete} other {The last # days look incomplete}}',
  'gsc.note.incomplete-days.summary':
    'Search Console may still be processing recent data. We left {count, plural, one {this day} other {these days}} out of the comparison.',
  'gsc.note.anonymized-queries': 'The Queries table accounts for {share} of all clicks',
  'gsc.note.anonymized-queries.summary':
    'Search Console doesn’t list rare queries, to protect searchers’ privacy, and exports at most {limit} rows. Totals from the Queries table are therefore lower than the chart totals.',
  'gsc.note.row-limit':
    '{kind, select, query {The Queries table} page {The Pages table} country {The Countries table} other {A table}} reached {limit} rows',
  'gsc.note.row-limit.summary':
    'That is Search Console’s export limit, so less frequent {kind, select, query {queries} page {pages} country {countries} other {rows}} may be missing.',
  'gsc.note.partial-totals':
    'Totals come from the {kind, select, query {Queries} page {Pages} country {Countries} device {Devices} other {exported}} table',
  'gsc.note.partial-totals.summary':
    '{kind, select, query {Rare queries are hidden for privacy, so these totals are lower than your site’s real totals.} page {When several of your pages appear in the same search, each one counts, so these totals can differ from your site’s totals.} other {They can differ from your site’s totals. Include the Dates table for complete totals.}}',
  'gsc.note.comparison-export': 'This export compares “{primary}” with “{comparison}”.',
  'gsc.note.comparison-export.unlabeled': 'This export compares two date ranges.',
  'gsc.note.filters': 'Export settings',

  // Page review
  'page.limit.source':
    'We reviewed the page code you gave us. Text that a program (JavaScript) adds after the page opens isn’t included.',
  'page.limit.scope':
    'Your server’s settings, your robots.txt file, speed and links from other sites also matter for search. They aren’t part of this review.',
  'page.limit.width':
    'Search results measure length in pixels, not characters, so this is an estimate.',
  'page.head.ok': 'The important tags are all in place, at the top of the page’s code',
  'page.head.broken':
    '{count, plural, one {# important tag is} other {# important tags are}} in the wrong part of the page’s code',
  'page.head.broken.summary':
    'The top of the page’s code, the <head> section, holds the tags meant for search engines. Something that belongs to the visible page appears there before {count, plural, one {this tag} other {these tags}}, so browsers end the <head> early, and search engines ignore {count, plural, one {it} other {them}}.',
  'page.head.noscript':
    '{count, plural, one {# tag may be ignored} other {# tags may be ignored}} because of a noscript block',
  'page.head.noscript.summary':
    'A noscript block (content for browsers that don’t run programs) holds an image or similar element in the <head> section. Tools that don’t run JavaScript stop reading the <head> there. Ordinary browsers aren’t affected.',
  'page.check.head':
    'Move the out-of-place element down into the visible page (the <body>), or move these tags above it.',
  'page.check.noscript':
    'Move the noscript block to the end of the <head> section, after the important tags.',
  'page.robots.noindex': 'The page asks search engines not to show it in results',
  'page.robots.noindex.summary':
    'Pages with a noindex tag never appear in search results. That’s right for private or duplicate pages, and a costly mistake anywhere else.',
  'page.check.robots':
    'If this page should appear in search, remove noindex from the robots tag in its <head> section, or turn off “hide from search engines” in your site’s settings.',
  'page.robots.nofollow': 'The page asks search engines not to follow its links',
  'page.robots.nofollow.summary':
    'Search engines won’t use the links on this page to find your other pages.',
  'page.robots.limited': 'The page limits how search engines may show it',
  'page.robots.limited.summary':
    'Rules such as nosnippet or max-snippet change how much of the page appears in search results.',
  'page.robots.indexable': 'Nothing in the page’s code hides it from search',
  'page.robots.indexable.summary':
    'We found no noindex tag. Such an instruction can also come from your server’s settings or your robots.txt file, which the page’s code doesn’t show.',
  'page.title.why':
    'The title is the blue link people click in search results, and the page’s name on the browser tab.',
  'page.check.title':
    'Write a short title that says what the page offers, with the most important words first. Give every page its own title.',
  'page.title.missing': 'The page has no title',
  'page.title.empty': 'The page’s title is empty',
  'page.title.multiple': 'The page has {count} titles',
  'page.title.multiple.summary':
    'Browsers use the first one, and search engines may pick either. Keep exactly one.',
  'page.title.short': 'The title is very short',
  'page.title.short.summary': 'A title such as “Home” doesn’t tell people what the page offers.',
  'page.title.long': 'The title may be cut off in search results',
  'page.title.long.summary':
    'It is about {length} characters long. Search results usually show about {fit} before cutting it off.',
  'page.title.ok': 'The title is present and a sensible length',
  'page.description.why':
    'This is the short text under the blue link in search results. It’s optional, and Google often writes its own, but a good one helps people choose your page.',
  'page.check.description':
    'Write one or two sentences that tell someone in search results why your page is worth a click.',
  'page.description.missing': 'The page has no description for search results (meta description)',
  'page.description.empty': 'The description for search results is empty',
  'page.description.multiple': 'The page has {count} descriptions for search results',
  'page.description.multiple.summary': 'Keep exactly one, so it’s clear which one to use.',
  'page.description.long': 'The description may be cut off in search results',
  'page.description.long.summary':
    'It is about {length} characters long. About {fit} usually fit under the link.',
  'page.description.ok': 'The page has a description for search results',
  'page.lang.missing': 'The page doesn’t say what language it is in',
  'page.lang.invalid': 'The language code {value} isn’t valid',
  'page.lang.why':
    'Screen readers use it to read the text aloud with the right pronunciation, and browsers use it to offer a translation.',
  'page.check.lang':
    'Add the language to the first tag of the page’s code: <html lang="en"> for English or <html lang="tr"> for Turkish, for example.',
  'page.lang.ok': 'The page declares its language: {value}',
  'page.viewport.missing': 'The page isn’t set up for phones',
  'page.viewport.why':
    'Without the phone setting (the viewport tag), phones show the page zoomed out, like a tiny desktop page. Google mostly looks at the phone version of pages.',
  'page.check.viewport':
    'Add this line to the <head> section at the top of the page’s code: <meta name="viewport" content="width=device-width, initial-scale=1">',
  'page.viewport.zoom-blocked': 'The page stops visitors from zooming in',
  'page.viewport.zoom-blocked.summary':
    'People with low vision zoom in to read, and this page stops them.',
  'page.check.zoom':
    'In the phone setting (the viewport tag), remove user-scalable=no and any maximum-scale below 2.',
  'page.viewport.ok': 'The page is set up for phones',
  'page.canonical.missing': 'The page has no main-address tag (canonical)',
  'page.canonical.missing.summary':
    'That’s fine for most pages. If the same page opens at several addresses, this tag tells search engines which one is the real one.',
  'page.canonical.multiple': 'The page has {count} main-address tags (canonical) that disagree',
  'page.canonical.multiple.summary':
    'When these tags point to different addresses, search engines may ignore all of them.',
  'page.canonical.invalid':
    'The main-address tag (canonical) holds {href}, which isn’t a valid address',
  'page.canonical.relative': 'The main-address tag (canonical) holds a partial address',
  'page.canonical.relative.summary':
    'A partial address works, but a full one starting with https:// avoids mistakes, and Google recommends it.',
  'page.canonical.other-site': 'The main-address tag (canonical) points to another website: {host}',
  'page.canonical.other-site.summary':
    'Search engines may show that site’s page instead of yours. That’s only right if this page is a copy of it.',
  'page.canonical.other-page': 'The main-address tag (canonical) points to a different page',
  'page.canonical.other-page.summary':
    'Search engines may treat this page as a copy and show the other page instead.',
  'page.canonical.self': 'The main-address tag (canonical) points to this page',
  'page.canonical.present': 'The page has one main-address tag (canonical)',
  'page.h1.missing': 'The page has no main heading (h1)',
  'page.h1.why':
    'The main heading tells every visitor, including people using screen readers, what the page is about.',
  'page.h1.multiple': 'The page has {count} main headings (h1)',
  'page.h1.multiple.summary':
    'That’s allowed, but one main heading usually makes the page clearer.',
  'page.headings.skipped': 'The headings skip a level: from h{from} to h{to}',
  'page.headings.skipped.summary':
    'Many people who use screen readers move through a page by its headings, as in a table of contents. A skipped level makes it look as if something is missing.',
  'page.headings.empty': '{count, plural, one {# heading is} other {# headings are}} empty',
  'page.headings.empty.summary': 'Screen readers announce these headings, but they say nothing.',
  'page.headings.ok':
    '{count, plural, one {The heading forms} other {The # headings form}} a clear outline',
  'page.images.missing-alt':
    '{count, plural, one {# image has} other {# images have}} no description (alt text)',
  'page.images.missing-alt.summary':
    'People who can’t see the images, and search engines, don’t know what they show.',
  'page.check.alt':
    'Describe each image in a few words in its alt text. Leave it empty for images that are only decoration.',
  'page.images.ok':
    '{count, plural, one {The image has} other {All # images have}} a description (alt text)',
  'page.links.unnamed': '{count, plural, one {# link has} other {# links have}} no text',
  'page.links.unnamed.summary': 'Screen readers announce these links without saying where they go.',
  'page.check.link-names':
    'Give each link a few visible words. If a link is only an icon, give it a hidden name (aria-label).',
  'page.links.javascript':
    '{count, plural, one {# link runs} other {# links run}} a program instead of pointing to an address',
  'page.links.javascript.summary':
    'Search engines can’t follow these links, so they may not find the pages behind them.',
  'page.check.links-javascript':
    'Put a real address in each of these links, for example href="/contact".',
  'page.links.summary':
    '{total, plural, =0 {The page has no links} one {The page links to # address: {internal} on this site and {external} elsewhere} other {The page links to # addresses: {internal} on this site and {external} elsewhere}}',
  'page.links.nofollow':
    '{count, plural, one {# link is} other {# links are}} marked nofollow: search engines are asked not to follow {count, plural, one {it} other {them}}.',
  'page.structured-data.invalid':
    '{count, plural, one {# block of structured data can’t be read} other {# blocks of structured data can’t be read}}',
  'page.structured-data.invalid.summary':
    'Structured data is code that describes your page to search engines, and they ignore it when it has mistakes. Google’s Rich Results Test shows the mistakes.',
  'page.structured-data.found': 'The page has structured data: {types}',
  'page.structured-data.untyped': 'The page has structured data that doesn’t say what it describes',
  'page.structured-data.found.summary':
    'We checked that it can be read. Google’s Rich Results Test shows whether it can add extras, such as stars or prices, to your search result.',
  'page.hreflang.invalid': 'Some language tags (hreflang) use invalid codes: {values}',
  'page.hreflang.invalid.summary':
    'Search engines ignore language tags with codes they don’t know. The code for the United Kingdom is GB, not UK.',
  'page.hreflang.no-self': 'The language tags (hreflang) don’t include this page',
  'page.hreflang.no-self.summary':
    'Each language version should list itself as well as the others.',
  'page.hreflang.ok':
    'The page lists {count, plural, one {# language version} other {# language versions}}',
  'page.hreflang.limit':
    'We can only check this page. Each page it lists must list this page in return, or search engines ignore the tags.',
  'page.charset.missing': 'The page doesn’t say how its letters are encoded',
  'page.charset.missing.summary':
    'Unless your server says it, browsers may guess wrong and show letters such as é or ü as odd symbols.',
  'page.check.charset':
    'Add <meta charset="utf-8"> as the first line of the <head> section at the top of the page’s code.',
  'page.charset.legacy': 'The page uses the older {value} encoding for its letters',
  'page.charset.legacy.summary':
    'UTF-8 is the standard on the web: it covers the letters of every language.',
  'page.charset.ok': 'The page uses UTF-8, so its letters show correctly',
  'page.social.missing': 'Shared links may look incomplete: {tags} missing',
  'page.social.missing.summary':
    'WhatsApp, social networks and chat apps build link previews from these tags (Open Graph): a title, a short text and an image. They don’t affect your position in search results.',
  'page.social.ok': 'The page has tags for link previews',
  'page.limit.fetched':
    'We reviewed the page code your server sent for this address. Text that a program (JavaScript) adds after the page opens isn’t included.',
  'page.limit.scope.fetched':
    'Loading speed and links from other sites also matter for search. They aren’t part of this review.',

  // Server response (pages fetched by address)
  'http.status': 'The server answered with code {status} instead of the page',
  'http.status.summary':
    'Search engines only show pages that open normally (code 200). Error codes, such as 404 “not found”, and redirects keep this address out of search results.',
  'http.check.status':
    'Open the address in your browser. If the page doesn’t appear, check your website’s settings for this address, or ask your hosting company.',
  'http.https': 'The page isn’t on a secure connection (HTTPS)',
  'http.https.summary':
    'Browsers show “Not secure” next to pages without HTTPS, and search engines prefer the secure version of a page.',
  'http.check.https':
    'Turn on an SSL certificate in your hosting panel (often free), and make every http:// address open its https:// version automatically.',
  'http.x-robots-tag': 'The server tells search engines not to show the page in results',
  'http.x-robots-tag.summary':
    'Your server sends this instruction along with the page in a hidden header (X-Robots-Tag), so it doesn’t show in the page’s code and is easy to miss.',
  'http.check.x-robots-tag':
    'If this page should appear in search, remove noindex from the X-Robots-Tag setting in your server, hosting or CDN settings, or ask the person who manages them.',
  'http.robots-txt': 'Your robots.txt file stops search engines from reading this page',
  'http.robots-txt.summary':
    'robots.txt is the file that tells search engines which pages they may visit. Google doesn’t read the pages it blocks, so it can’t see this page’s content.',
  'http.check.robots-txt':
    'If this page should appear in search, delete the rule from robots.txt, or change it so it blocks only what you want to hide.',
  'http.robots-txt.unreadable': 'We couldn’t open your site’s robots.txt file',
  'http.robots-txt.unreadable.summary':
    'When robots.txt shows a server error, Google stops reading your whole site until it can open the file again. Check that it opens.',
  'http.redirects':
    '{count, plural, one {The address sends visitors on once} other {The address sends visitors on # times}} before the page opens',
  'http.redirects.summary':
    'Each redirect is an extra step that slows the page down for visitors and search engines. Link straight to the final address.',
  'http.ok': 'The server delivers the page without problems',
  'http.ok.summary':
    'It opens normally on a secure connection (HTTPS), and neither your robots.txt file nor your server’s settings keep search engines away.',

  // SearchUnveil Analyst
  'analyst.do.status': 'Make this address open the page',
  'analyst.do.status.how':
    'When we opened this address, the server answered with code {status} instead of the page.\n1. If the page has moved, send visitors from the old address to the new one with a permanent redirect (301).\n2. If the page was deleted by mistake, put it back.\n3. If the server shows an error, ask your hosting company to look into it.',
  'analyst.do.https': 'Put the site on a secure connection (HTTPS)',
  'analyst.do.https.how':
    '1. Turn on an SSL certificate in your hosting panel. Many hosting companies give one for free (Let’s Encrypt).\n2. Make every http:// address open its https:// version automatically (a 301 redirect).\n3. Use the secure address in your sitemap and in the page’s main-address tag (canonical): {url}',
  'analyst.do.header-noindex': 'Stop the server from hiding the page from search',
  'analyst.do.header-noindex.how':
    'The instruction your server sends is: {header}.\n1. Find it in your server, hosting or CDN settings (a CDN is a service such as Cloudflare), or ask the person who manages them.\n2. Remove the word noindex from it.\n3. Review the page here again to check.',
  'analyst.do.robots-txt': 'Let search engines read this page',
  'analyst.do.robots-txt.how':
    'The rule {rule} in your robots.txt file blocks {path}.\n1. Open the file robots.txt at the root of your site, or the matching setting in your site’s SEO options.\n2. Delete that line, or change it so it blocks only the pages you really want to hide.',
  'analyst.do.robots-txt-error': 'Make your robots.txt file open without errors',
  'analyst.do.robots-txt-error.how':
    'Open {url} in your browser.\n1. It should open quickly and show a short list of rules.\n2. If you need no rules, a “not found” page (404) is fine too.\n3. It must never show a server error. If it does, ask your hosting company to fix it.',
  'analyst.do.redirects': 'Link straight to the final address',
  'analyst.do.redirects.how':
    '1. In your menus, links, sitemap and the page’s main-address tag (canonical), use the final address: {url}\n2. Make each old address go straight to it, in one step.',
  'analyst.do.noindex': 'Let search engines show the page',
  'analyst.do.noindex.how':
    '1. Find the robots tag in the `<head>` section at the top of the page’s code, or the option “hide from search engines” in your site’s settings.\n2. Change the tag to {snippet}, or turn the option off.',
  'analyst.do.nofollow': 'Decide whether search engines should follow this page’s links',
  'analyst.do.nofollow.how':
    'If you want search engines to follow this page’s links, remove nofollow from the robots tag in the `<head>` section at the top of the page’s code.',
  'analyst.do.head': 'Move the key tags back to the top of the page’s code',
  'analyst.do.head.how':
    '1. Find the element named in the evidence below.\n2. Move it out of the `<head>` and into the visible page (the `<body>`), below the title, meta and link tags.',
  'analyst.do.title-missing': 'Give the page a title',
  'analyst.do.title-missing.how':
    '1. Add this line to the `<head>` section at the top of the page’s code, or type it into the “title” field of your site’s settings: {snippet}\n2. {suggested, select, yes {Change the words so they sound like you.} other {In place of …, write what the page offers, in under about 60 characters.}}',
  'analyst.do.title': 'Rewrite the page title',
  'analyst.do.title.how':
    '1. Start with what the page offers, and put your brand at the end.\n2. Keep it under about 60 characters, or it gets cut off in search results.{suggested, select, yes {\nFor example: {snippet}} other {}}',
  'analyst.do.description': 'Write a short description for search results',
  'analyst.do.description.how':
    '1. Add this line to the `<head>` section at the top of the page’s code, or type it into the “description” field of your site’s settings: {snippet}\n2. {suggested, select, yes {Change the words so they sound like you.} other {In place of …, write one or two sentences that tell people why the page is worth a click.}}',
  'analyst.do.lang': 'Tell browsers what language the page is in',
  'analyst.do.lang.how':
    'Make the first tag of the page’s code {snippet}. Many website builders call this the “site language” setting.',
  'analyst.do.language-mismatch': 'Tell browsers the language the text is really in',
  'analyst.do.language-mismatch.how':
    'The page says it is in {declaredLanguage}, but its text is in {detectedLanguage}. Change the first tag of the page’s code to {snippet}.',
  'analyst.do.viewport': 'Make the page fit phone screens',
  'analyst.do.viewport.how':
    '1. In the `<head>` section at the top of the page’s code, find the line that begins with `<meta name="viewport"`. If there is none, add this one: {snippet}\n2. If that line says user-scalable=no, or gives a maximum-scale below 2, remove that part so visitors can zoom in.',
  'analyst.do.zoom': 'Let visitors zoom in',
  'analyst.do.canonical': 'Fix the main-address tag (canonical)',
  'analyst.do.canonical.how':
    'When a page opens at more than one address, this tag tells search engines which address is the real one.\n1. Keep exactly one such tag in the `<head>` section at the top of the page’s code.\n2. Put in it the full address you want people to see in search results: {snippet}',
  'analyst.do.h1': 'Give the page one main heading',
  'analyst.do.h1.how':
    'The main heading is the big title at the top of the page; in the code it is called h1.\nAdd one near the top that says what the page offers, for example {snippet}.',
  'analyst.do.generic-heading': 'Make the main heading say what the page offers',
  'analyst.do.generic-heading.how':
    '“{heading}” could be the heading of any website. Write what this page is about instead, for example {snippet}.',
  'analyst.do.heading-order': 'Put the headings in order',
  'analyst.do.heading-order.how':
    'Headings work like a table of contents: first the main heading (h1), then section headings (h2), then sub-headings inside a section (h3).\nGive each section an h2 and each part of a section an h3, without skipping a level.',
  'analyst.do.heading-empty': 'Fill in or remove empty headings',
  'analyst.do.heading-empty.how':
    'Write a few words in each empty heading, or delete it if it is only there to add space.',
  'analyst.do.alt': 'Describe the images that matter',
  'analyst.do.alt.how':
    '{count, plural, one {# image needs} other {# images need}} a description (alt text).\n1. For each image, write a few words saying what it shows, for example “red running shoes, side view”.\n2. If an image is only decoration, leave its description empty.\nStart with {examples}.',
  'analyst.do.link-names': 'Give every link a name',
  'analyst.do.link-names.how':
    '{count, plural, one {# link needs} other {# links need}} a name.\n1. Give each link a few visible words, for example “See our prices”.\n2. If a link is only an icon, give it a hidden name for screen readers, for example `aria-label="Instagram"`.\nStart with {examples}.',
  'analyst.do.crawlable': 'Use real addresses in links',
  'analyst.do.crawlable.how':
    'These links run a small program (javascript:) instead of pointing to an address.\nChange each one into a normal link that holds the address of the page it opens, for example `href="/contact"`.',
  'analyst.do.structured-data': 'Fix the structured data',
  'analyst.do.structured-data.how':
    '1. Open Google’s Rich Results Test: search.google.com/test/rich-results\n2. Enter the page’s address, and fix the errors it lists.\n3. Test again until no errors are left.',
  'analyst.do.hreflang': 'Connect the language versions of your page',
  'analyst.do.hreflang.how':
    'Language tags (hreflang) tell search engines which version of your page to show to people who speak each language.\n1. Use standard codes: en for English, en-GB for British English, tr for Turkish.\n2. In the `<head>` section of each version, list every version, including the page itself.\n3. Put the same list on every page in it, so the versions point to each other.',
  'analyst.do.charset': 'Make sure letters show correctly (UTF-8)',
  'analyst.do.charset.how':
    'Make this the first line of the `<head>` section at the top of the page’s code: {snippet}',
  'analyst.do.social': 'Add tags for link previews',
  'analyst.do.social.how':
    'Add these lines to the `<head>` section at the top of the page’s code, then put your own title, text and image address in them: {snippet}',
  'analyst.do.thin': 'Say more about what you offer',
  'analyst.do.thin.how':
    'In your own words, add:\n1. What you offer.\n2. Who it is for.\n3. Where you are, if that matters.\n4. What the visitor should do next: call, book or buy, for example.',
  'analyst.why.language-mismatch':
    'Screen readers read the text aloud in the language the page names, and browsers use it to offer a translation.',
  'analyst.why.generic-heading':
    'The main heading tells visitors and search engines what the page is about. A greeting such as “Welcome” tells them nothing.',
  'analyst.why.generic-title':
    '“{title}” could be the title of any page, and the title is the first thing people read in search results.',
  'analyst.why.thin':
    'Search engines and visitors understand a page from its words. With very little text, they can’t tell what you offer.',
  'analyst.evidence.declared': 'Declared language',
  'analyst.evidence.detected': 'Text reads as',
  'analyst.evidence.words': 'Number of words',
  'analyst.note.topic-title':
    'The page talks most about “{topic}”, but its title doesn’t mention it. Consider adding it.',
  'analyst.note.topic-h1': 'The main heading doesn’t mention “{topic}”, the page’s main subject.',
  'analyst.note.topic-description': 'The description for search results doesn’t mention “{topic}”.',
  'analyst.note.brand':
    'The title doesn’t include your brand, “{brand}”. Adding it at the end helps people recognize you in search results.',
  'analyst.note.thin':
    'The text is fairly short ({words} words). Make sure it answers the questions your customers ask.',
  'analyst.note.long-sentences':
    'Sentences average {average} words. Shorter sentences are easier to read, especially on phones.',
  'analyst.note.same-title-description':
    'The title and the description say the same thing. Use the description to add detail, such as prices, places or what makes you different.',
  'analyst.note.description-short':
    'The description is short ({count} characters). There’s room for one more sentence that makes people want to click.',
  'analyst.note.headings-few':
    'The page has no section headings. Headings let visitors scan the page, and show search engines how it is organized.',
  'analyst.note.internal-links':
    'The page links to no other page on your site. Links to related pages help visitors and search engines find them.',
  'analyst.note.contact':
    'The page shows contact details. Structured data of the type LocalBusiness or Organization can describe your business to search engines: its name, address, phone number and opening hours.',
  'analyst.note.prices':
    'The page mentions prices. Structured data of the type Product or Offer can describe them to search engines, and they can then appear in search results.',
  'analyst.note.slow':
    'The server took {seconds} seconds to send the page. Aim for well under a second: ask your hosting company about caching or faster hosting.',
  'analyst.note.compression':
    'The page’s code ({kilobytes} KB) is sent uncompressed. Turning on compression (gzip or Brotli) on the server makes it smaller and faster; your hosting company can do this.',
  'analyst.note.heavy':
    'The page’s code alone is {kilobytes} KB, and large pages open slowly on phones. Look for data or scripts written into the page that could live in separate files.',
  'analyst.note.hsts':
    'The secure connection (HTTPS) works, but the server doesn’t tell browsers to always use it. Your hosting company can turn on this setting (HSTS).',
  'analyst.note.sitemap':
    'Your robots.txt file doesn’t say where your sitemap is (the list of all your pages). Add a line such as “Sitemap: https://example.com/sitemap.xml” with your own address, so search engines find every page.',
  'analyst.caveat.scope':
    'This analysis reads only this page. It can’t see your rankings, your competitors, links from other sites, or how fast the page feels on a phone.',
  'analyst.caveat.pasted':
    'Because you pasted the page’s code, we couldn’t check how your server answers, or your robots.txt file.',
  'analyst.caveat.little-text':
    'The page’s code holds very little text. If the text is added later by a program (JavaScript), search engines may see less than your visitors do.',
  'analyst.caveat.no-language':
    'We couldn’t tell the page’s language from its text, so we skipped the checks that read its words.',
  'analyst.caveat.ideas':
    'The title and description ideas are made from the page’s own words. Adjust them so they sound like you.',
  'analyst.summary.strong':
    'The page is in good shape: nothing we found keeps it out of search, and the basics are in place.',
  'analyst.summary.fair':
    'The page can be found, but {count, plural, one {# issue holds} other {# issues hold}} it back.',
  'analyst.summary.weak':
    '{count, plural, one {# serious issue} other {# serious issues}} may stop people from finding or using this page.',
  'analyst.summary.blocked':
    'Right now, search engines are told not to show this page, or can’t reach it.',
  'analyst.summary.topic': 'Its text is mainly about “{topic}”.',
  'analyst.summary.start': 'Start with this: {action}.',
  'analyst.summary.done':
    'Nothing urgent is left. Keep the text up to date, and review the page again after you change it.',

  // AI mention log
  'mentions.kind.citation': 'Cited with a link',
  'mentions.kind.mention': 'Named without a link',
  'mentions.method.own-check': 'I asked the assistant myself',
  'mentions.method.shared-with-me': 'Someone shared it with me',
  'mentions.method.screenshot': 'From a screenshot',
  'mentions.method.other': 'Another way',
  'mentions.certainty.confirmed': 'Confirmed',
  'mentions.certainty.uncertain': 'Uncertain',
  'mentions.error.required': 'This is required.',
  'mentions.error.too-long': 'Use at most {max} characters.',
  'mentions.error.invalid-url': 'Enter a full web address that starts with https:// or http://.',
  'mentions.error.invalid-date': 'Enter a valid date.',
  'mentions.error.future-date': 'The date can’t be in the future.',
  'mentions.error.invalid-choice': 'Choose one of the options.',
  'mentions.limit.scope':
    'These are the mentions you recorded. They show where you have seen your site, not how often AI assistants mention it overall.',

  // AI visibility check
  'visibility.approximate': 'Approximate visibility',
  'visibility.approximate.why':
    'We ask the questions through a program, not in the apps people use, so the answers can differ from what people see. Answers also change from one day to the next. Read these results as an estimate, not a measurement.',
  'visibility.paid-tools': 'This check uses paid tools on {provider}.',
  'visibility.cost.calls':
    '{questions, plural, one {# question} other {# questions}} × {engines, plural, one {# AI} other {# AIs}} × {repeats, plural, one {# time} other {# times}} = {calls, plural, one {# call} other {# calls}}',
  'visibility.cost.estimate':
    'Estimated cost: {calls, plural, one {# call} other {# calls}}, about {amount}.',
  'visibility.cost.unpriced':
    '{calls, plural, one {# call has no stated price, so the estimate leaves it out.} other {# calls have no stated price, so the estimate leaves them out.}}',
  'visibility.cost.billing':
    '{billing, select, account {This fee is not included in your SearchUnveil subscription or {trialDays}-day free trial and is charged to your own {provider} account.} other {This fee is not included in your SearchUnveil subscription or {trialDays}-day free trial and is charged to your {provider} balance.}}',
  'visibility.cost.failed-free': 'Failed calls are not charged.',
  'visibility.cost.confirm': 'Do you want to continue?',
  'visibility.cost.reduce':
    'To pay less, ask fewer questions, choose fewer AIs or repeat each question fewer times. Competitors cost nothing extra.',
  'visibility.cost.actual':
    'This check made {calls, plural, one {# call} other {# calls}} and cost about {amount}.',
  'visibility.cost.actual.unpriced':
    '{calls, plural, one {# billed call had no stated price and is not included.} other {# billed calls had no stated price and are not included.}}',
  'visibility.cost.interrupted':
    '{calls, plural, one {# call was cut off when you stopped the check; {provider} may still charge for it.} other {# calls were cut off when you stopped the check; {provider} may still charge for them.}}',
  'visibility.cell.cited': 'Cited',
  'visibility.cell.position': 'source {position}',
  'visibility.cell.named': 'Named, no link',
  'visibility.cell.absent': 'Not there',
  'visibility.cell.no-answer': 'No answer',
  'visibility.cell.rate': '{count} of {answers}',
  'visibility.summary':
    'You appear in {present} of {answers, plural, one {# answer} other {# answers}}.',
  'visibility.summary.competitor':
    '{name} appears in {present} of {answers, plural, one {# answer} other {# answers}}.',
  'visibility.summary.none': 'No answer came back, so there is nothing to compare yet.',
  'visibility.stopped':
    'You stopped the check, so these results cover only the answers received before then.',
  'visibility.other-sources': 'Sites cited instead of yours',
  'visibility.failure':
    '{reason, select, unavailable {The AI was unavailable} rate-limited {Too many requests at once} refused {The AI declined to answer} no-balance {Not enough balance} timeout {No answer in time} stopped {Stopped by you} other {Something went wrong}}',
  'visibility.cost.failed-charged': 'Failed calls are charged too.',
  'visibility.cost.failed-free-count':
    '{calls, plural, one {# call failed and was not charged.} other {# calls failed and were not charged.}}',
  'visibility.engine.unavailable':
    '{count, plural, one {{products} can’t be checked on {provider}: it offers no tool for it.} other {{products} can’t be checked on {provider}: it offers no tools for them.}}',
  'visibility.engine.price': '{price} per call, about {cost} for this check',
  'visibility.engine.unpriced': 'No stated price',
  'visibility.engine.cheapest': 'Cheapest',
  'visibility.engine.chosen': 'Chosen',
  'visibility.column.question': 'Question',
  'visibility.source.count': '{site}: cited in {count, plural, one {# answer} other {# answers}}',
  'visibility.calls.failed':
    '{count, plural, one {# call brought no answer} other {# calls brought no answer}}: {reasons}.',
  'visibility.heading.engines': 'AI engines and models you can choose',
  'visibility.heading.cost': 'Cost',
  'visibility.trend.title': 'Change over time',
  'visibility.trend.point': '{date}: {present} of {answers}',
  'visibility.trend.basis':
    'We compare only what every check has in common: {questions, plural, one {# question} other {# questions}} and {products}.',
  'visibility.trend.skipped':
    '{count, plural, one {# check for another site, country or language was left out.} other {# checks for another site, country or language were left out.}}',
  'visibility.trend.not-checked': 'Not looked for',

  // Pricing
  'pricing.trial':
    'Your {trialDays}-day free trial covers the SearchUnveil subscription only. The AI visibility check uses paid tools on {provider}, and their fees are charged to your {provider} balance during the trial too.',

  // AI visibility check: plans and quotas
  'plan.name':
    '{plan, select, starter {Starter} pro {Pro} agency {Agency} unlimited {Unlimited} trial {Free trial} other {Plan}}',
  'visibility.level.full': 'Full check: the AIs search the web, and their sources are checked.',
  'visibility.level.basic':
    'Basic check, without web search: it shows whether the AI knows your brand from what it has learned. Sources are not checked.',
  'visibility.quota.uses':
    'This check will use {questions, plural, one {# question} other {# questions}}.',
  'visibility.quota.cached':
    '{cached, plural, one {# of its questions was answered by every AI in the last 24 hours, so it doesn’t count.} other {# of its questions were answered by every AI in the last 24 hours, so they don’t count.}}',
  'visibility.quota.remaining':
    'You have {remaining, plural, one {# question} other {# questions}} left this month.',
  'visibility.quota.remaining.trial':
    'You have {remaining, plural, one {# question} other {# questions}} left in your free trial.',
  'visibility.quota.not-enough':
    'That’s more than you have left, so the check can’t start. You can:',
  'visibility.quota.trial-ended': 'Your free trial has ended. Choose a plan to keep checking:',
  'visibility.quota.option.questions':
    'Ask {count, plural, one {# question} other {# questions}} at most',
  'visibility.quota.option.repeats':
    '{count, plural, one {Ask each question once} other {Ask each question # times at most}}',
  'visibility.quota.option.upgrade':
    '{plan, select, starter {Move to Starter} pro {Move to Pro} agency {Move to Agency} unlimited {Move to Unlimited} other {Choose a plan}}: {questions, plural, one {# question} other {# questions}} a month, up to {perDay} a day',
  'visibility.quota.option.extra-pack': 'Buy an extra pack of questions',
  'visibility.quota.option.wait': 'Wait until {date}, when your questions renew',
  'visibility.trial.once':
    'The free trial includes one question, asked of every AI. It is given once per person and payment method, and not again to another account of the same person.',
  'visibility.quota.unlimited': 'Your plan has no monthly limit.',
  'visibility.quota.remaining.day':
    '{remaining, plural, =0 {You can’t ask any more questions today} one {You can ask # more question today} other {You can ask # more questions today}}, out of {limit, plural, one {# question} other {# questions}} a day.',
  'visibility.quota.option.upgrade.unlimited':
    '{plan, select, starter {Move to Starter} pro {Move to Pro} agency {Move to Agency} unlimited {Move to Unlimited} other {Choose a plan}}: no monthly limit, up to {perDay, plural, one {# question} other {# questions}} a day',
  'visibility.quota.option.wait.day': 'Wait until {time}, when your daily limit renews',
  'visibility.quota.basic-not-in-trial':
    'Basic checks aren’t part of the free trial. Every plan includes them:',
  'visibility.trial.models':
    'On the free trial, each AI answers with its standard model, and models can’t be chosen. When you buy a plan, you can choose the model for each AI.',
  'visibility.trial.model-choice':
    'Models can’t be chosen on the free trial, so this check can’t start with the model you chose. Leave the model choice out, and each AI answers with its standard model. When you buy a plan, you can choose the model for each AI.',
  'visibility.engines.one-per-ai':
    'Choose one model for each AI: a question counts once, so each AI answers it once.',
  'visibility.paused': 'AI checks are paused for now. Please try again later.',
  'visibility.daily-limit.subscriber':
    'You can’t run this check right now, because your account has reached today’s limit on AI checks. Every account has a daily limit, so that a leaked license key or a runaway script can’t use up your questions in a single day. Nothing has been taken from your questions.',
  'visibility.daily-limit.server':
    'You can’t run this check right now, because today’s AI capacity for all SearchUnveil users is used up. This limit keeps the service’s costs in check. Nothing is wrong with your account, and nothing has been taken from your questions.',
  'visibility.daily-limit.renews': 'You can check again from {time}.',
  'visibility.trial.daily-limit':
    'You can’t ask your free question right now, because today’s free trial questions are used up. To keep the free trial open to everyone, we set aside a limited number of questions each day, shared by all free trials. Nothing is wrong with your account.',
  'visibility.trial.daily-limit.kept':
    'Your free question hasn’t been used, and it’s kept for you. You can ask it from {time}.',
  'visibility.trial.daily-limit.ends':
    'Your free trial ends on {time}, before new trial questions are added. So your free question can no longer be asked during the trial.',
  'visibility.trial.daily-limit.meanwhile':
    'You can keep using page review and Search Console analysis. Plans aren’t affected by this limit, so with a plan you can check right away.',
  'visibility.reused':
    '{count, plural, one {# answer from the last 24 hours was reused.} other {# answers from the last 24 hours were reused.}}',
  'visibility.license.invalid': 'This license key isn’t valid. Check it, or ask for a new one.',

  // Diagnostics: files
  'diagnostic.input.empty': 'This file is empty.',
  'diagnostic.input.binary':
    'This isn’t a text file. Choose a CSV file, or the ZIP file Search Console downloads.',
  'diagnostic.input.spreadsheet':
    'This is a spreadsheet workbook. Save it as CSV, or use the original ZIP file from Search Console.',
  'diagnostic.input.unsupported-type': 'This type of file isn’t supported.',
  'diagnostic.encoding.legacy-fallback':
    'This file isn’t saved as UTF-8, so we read it as {encoding}. If letters look wrong, export the file again from Search Console without opening it in a spreadsheet first.',
  'diagnostic.encoding.utf16-without-bom':
    'This file uses {encoding} text. We detected it automatically.',
  'diagnostic.csv.no-header':
    'This file has no header row, the first row that names the columns (such as Clicks and Impressions). Export the file again from Search Console.',
  'diagnostic.csv.unterminated-quote':
    'A value starts with a quotation mark that never closes, so the file may be cut off. Export it again from Search Console.',
  'diagnostic.csv.stray-quote': 'A quotation mark appears inside a value. We kept it as written.',
  'diagnostic.csv.text-after-quote':
    'Text follows a closing quotation mark. We kept it as part of the value.',
  'diagnostic.csv.field-count':
    'This row has {actual} values, but the first row names {expected} columns.',
  'diagnostic.csv.too-many-rows': 'This file has more than {limit} rows, the most we can read.',
  'diagnostic.csv.too-many-columns': 'A row has more than {limit} columns, the most we can read.',
  'diagnostic.csv.field-too-long':
    'A value is longer than {limit} characters, the most we can read.',
  'diagnostic.zip.invalid': 'This ZIP file is damaged or incomplete. Try downloading it again.',
  'diagnostic.zip.multi-disk':
    'This ZIP file is split into several parts. Choose a ZIP file in one piece, such as the one Search Console downloads.',
  'diagnostic.zip.encrypted':
    'This ZIP file is password-protected. Use an export without a password.',
  'diagnostic.zip.unsupported-method':
    '“{entry}” in this ZIP file is packed in a way we can’t read. Unzip the file on your computer, and choose the CSV files instead.',
  'diagnostic.zip.too-many-entries': 'This ZIP file contains more than {limit} files.',
  'diagnostic.zip.entry-too-large':
    '“{entry}” in this ZIP file is larger than {megabytes} MB when unpacked.',
  'diagnostic.zip.suspicious-ratio':
    '“{entry}” in this ZIP file is compressed so much that unpacking it may be unsafe, so we stopped.',
  'diagnostic.zip.overlapping-entries':
    'The files in this ZIP archive overlap, a sign of a damaged or unsafe archive, so we stopped.',
  'diagnostic.zip.corrupt-entry': '“{entry}” in this ZIP file is damaged.',
  'diagnostic.zip.checksum-mismatch':
    '“{entry}” in this ZIP file didn’t arrive intact. Try downloading the ZIP file again.',
  'diagnostic.zip.no-csv':
    'This ZIP file contains no CSV files. Choose the ZIP file Search Console downloads from its Performance report.',
  'diagnostic.zip.website':
    'This ZIP file holds a website ({pages, plural, one {# web page} other {# web pages}} among {files, plural, one {# file} other {# files}}), not a Search Console export. Page review can check every page in it.',

  // Diagnostics: Search Console exports
  'diagnostic.gsc.no-tables':
    'We couldn’t find Search Console data in the files you chose. In Search Console, open the Performance report and export it as CSV.',
  'diagnostic.gsc.unrecognized-table':
    'This file doesn’t look like a Search Console performance export.',
  'diagnostic.gsc.duplicate-table':
    'You chose more than one {kind, select, date {Dates} query {Queries} page {Pages} country {Countries} device {Devices} searchAppearance {Search appearance} other {matching}} table. We used the first.',
  'diagnostic.gsc.columns-inferred':
    'We didn’t recognize the column names, so we matched the columns by Search Console’s standard order and checked their values.',
  'diagnostic.gsc.dimension-inferred':
    'We didn’t recognize the first column’s name. {kind, select, date {Its values are dates.} page {Its values are page addresses.} other {We show its values as they are.}}',
  'diagnostic.gsc.missing-columns':
    'This table has no {metric, select, clicks {Clicks} impressions {Impressions} ctr {CTR} position {Position} other {{metric}}} column.',
  'diagnostic.gsc.invalid-number': '“{value}” isn’t a valid number.',
  'diagnostic.gsc.invalid-date': '“{value}” isn’t a valid date.',
  'diagnostic.gsc.ambiguous-dates':
    'We can’t tell whether these dates start with the day or the month. Export the file again from Search Console without editing it.',
  'diagnostic.gsc.mixed-decimal-separators':
    'The column “{column}” mixes decimal points and decimal commas, as in 2.5 and 2,5. Export the file again from Search Console without opening it in a spreadsheet first.',
  'diagnostic.gsc.decimal-comma':
    'The column “{column}” uses a comma for decimals, as in 2,5. We read it correctly.',
  'diagnostic.gsc.ctr-as-fraction': 'The column “{column}” gives CTR as a fraction: 0.05 means 5%.',
  'diagnostic.gsc.clicks-exceed-impressions':
    'This row has more clicks ({clicks}) than impressions ({impressions}), which Search Console never reports.',
  'diagnostic.gsc.columns-swapped':
    'Most rows have more clicks than impressions. The two columns may be swapped, so we didn’t use this table.',
  'diagnostic.gsc.ctr-mismatch':
    'On {rows, plural, one {# row} other {# rows}}, CTR doesn’t match clicks divided by impressions. The file may have been edited.',
  'diagnostic.gsc.position-out-of-range':
    '“{value}” isn’t a valid average position. Positions start at 1.',
  'diagnostic.gsc.duplicate-key': '“{key}” appears more than once. We used the first row.',
  'diagnostic.gsc.empty-key': 'This row’s first column is empty, so we skipped it.',
  'diagnostic.gsc.empty-table': 'This table has no rows we could use.',

  // Diagnostics: AI mention logs
  'diagnostic.mentions.invalid-json':
    'We can’t read this file. Choose a mention log you saved from SearchUnveil.',
  'diagnostic.mentions.invalid-format': 'This file isn’t a SearchUnveil mention log.',
  'diagnostic.mentions.unsupported-version':
    'This mention log was made by a newer version of SearchUnveil (format {version}).',
  'diagnostic.mentions.too-many': 'This log has more than {limit} mentions, the most we can read.',
  'diagnostic.mentions.invalid-field': 'Entry {index}: “{field}” is missing or invalid.',
  'diagnostic.mentions.duplicate-id': 'Entry {index} repeats an earlier entry. We kept the first.',

  // Diagnostics: saved AI visibility checks
  'diagnostic.visibility.invalid-json':
    'We can’t read this file. Choose an AI visibility check you saved from SearchUnveil.',
  'diagnostic.visibility.invalid-format':
    'This file isn’t a saved SearchUnveil AI visibility check.',
  'diagnostic.visibility.unsupported-version':
    'This check was saved by a newer version of SearchUnveil (format {version}).',
  'diagnostic.visibility.invalid-field':
    'This saved check is damaged: “{field}” is missing or invalid.',
  'diagnostic.visibility.invalid-answer': 'Answer {index} is damaged, so we left it out.',
  'diagnostic.visibility.duplicate-answer':
    'Answer {index} repeats an earlier one. We kept the first.',

  // Diagnostics: page review
  'diagnostic.page.empty': 'Paste a page’s HTML, or choose an HTML file, to review it.',
  'diagnostic.page.too-large':
    'This HTML is longer than {limit} characters, the most we can review.',
  'diagnostic.page.not-html':
    'This doesn’t look like HTML. Paste the page’s source code, not its address.',
  'diagnostic.page.invalid-url':
    '“{value}” isn’t a full web address, such as https://example.com/page, so we skipped the checks that need one.',
  'diagnostic.site.no-pages': 'None of the files you chose is a web page (an .html or .htm file).',

  'diagnostic.diagnostic.more':
    '…and {count, plural, one {# more like this} other {# more like this}}.',
};

export const en = messages satisfies Readonly<Record<`diagnostic.${DiagnosticCode}`, string>> &
  Readonly<Record<string, string>>;

export type CoreMessageKey = keyof typeof en;

export type CoreCatalog = Readonly<Record<CoreMessageKey, string>>;

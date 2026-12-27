# Finding rules

This page is for anyone who wants to check a result: it lists every rule SearchUnveil applies, when it applies and why. The rules may still change. Developers find the exact limits in `packages/core`, as `SEARCH_CONSOLE_THRESHOLDS`, `CURVE_RULES`, `USUAL_RULES` and `PAGE_THRESHOLDS`, and tests hold them in place.

Each finding names its rule, so anyone can trace a statement back to this page.

## Search Console exports

### How periods are compared

| Step | What happens | Why |
| :--- | :--- | :--- |
| Daily series | The daily table becomes one point per calendar day. The chart gives absent dates a flagged zero placeholder. A missing day inside either comparison window suppresses the comparison. | A missing row cannot establish that a page had no impressions. |
| Incomplete days | The last one or two days are left out when their impressions are below 50% of the median of the two weeks before them (only when that median is at least 20). | Recent data can still be processing; a half-counted day would look like a drop. |
| Period length | 28 days when 56 complete days exist; otherwise the most whole weeks that fit twice. Fewer than 14 days: no comparison. | Whole weeks line up each day with the same weekday, so weekend dips cannot pose as change. |
| Totals | Clicks and impressions are summed. CTR is total clicks ÷ total impressions. Position is weighted by impressions. | Averaging daily CTRs or positions would give quiet days the same weight as busy ones. |
| Direction | A metric is "up" or "down" when it moved at least 5%; otherwise "about the same". Clicks need at least 30 across both periods; impressions, CTR and position need at least 300 impressions. | Small numbers move a lot by chance. |
| Position | Changes smaller than 0.3, or 5% of the previous value, count as "about the same". A lower number is better. | Position is an average over many searches. |
| Day by day | For clicks and impressions, matching days are compared. An exact two-sided sign test below 0.05 makes the change "steady"; otherwise it is called "uneven". | It answers, in plain words, whether most days moved together or a few days explain the change. |

### How the change in clicks is explained

Both windows must be complete. Daily and total counts must be safe whole numbers, with clicks between zero and impressions. We need at least 100 impressions in each window, 300 impressions overall and 30 clicks in total.

1. Apply the previous click rate to the new impressions, rounding the result once to the nearest click. For example, 400 clicks on 10,000 impressions gives 500 clicks on 12,500 impressions at the old rate.
2. Subtract the previous count from that estimate to get the contribution from impressions (+100).
3. Subtract the estimate from the actual new count to get the contribution from rate (−100 if clicks stayed at 400).

The contributions add up exactly to the observed difference. Changing the order can change the split. This calculation cannot determine why the rate changed. The slider holds recent impressions fixed and shows a hypothetical count. Its values stay out of exported observations.

The report shows up to three weekday pairs with the largest absolute changes. For a material rise or fall, it checks every pair separately. If leaving out one pair would cancel or reverse the net difference, the report names the largest such pair.

### Which row to inspect first

The short list considers queries and pages separately. Each table gets at most one suggestion. Among rows flagged for low click rate, compare the upper Wilson bound for the row with the lower bound for the other results in its position group (`z = 1.96`). Rank positive gaps by gap times impressions. If none qualify, take the highest-impression eligible row with zero clicks or a position just outside the top ten. Thresholds are given below.

The bounds are a conservative ranking aid. Search impressions can be correlated. A gap cannot establish a traffic gain or identify which query led to a page. The row tables describe the exported range, which can differ from the daily comparison windows.

### Rules

| Rule | Appears when | Status |
| :--- | :--- | :--- |
| `gsc.headline` | Two periods can be compared. One of nine sentences from the direction of clicks and impressions, a variant when clicks are too few, or a statement that data is insufficient. | Clicks up, or impressions up when clicks are too few: looks good. Impressions up while clicks hold: worth a look. Clicks down, or impressions down when clicks are too few: needs attention. Otherwise: good to know. |
| `gsc.change.clicks`, `gsc.change.impressions` | The metric has enough data. States the change and the day-by-day pattern. | Up: looks good. Clicks down: needs attention. Impressions down: worth a look. |
| `gsc.change.ctr` | Enough clicks and impressions. | Up: looks good. Down: worth a look, with title and snippet checks. |
| `gsc.change.position` | Enough impressions and a position column. Always notes that the mix of searches moves the average. | Better: looks good. Worse: worth a look. |
| `gsc.opportunity.low-ctr.query`, `.page` | A row with average position ≤ 10 and at least 100 impressions has less than half the CTR of the site's other results in its position group. Positions are grouped as 1–3, 4–6 and 7–10 after rounding. Each benchmark needs at least 5 other rows with 1,000 impressions in total. It divides their combined clicks by their combined impressions, excluding rows with no impressions or more clicks than impressions. | Worth a look |
| `gsc.opportunity.near-top.query`, `.page` | Average position above 10 and at most 20, with at least 50 impressions. | Worth a look |
| `gsc.opportunity.zero-click-pages` | A page has at least 100 impressions and no clicks. | Worth a look |
| `gsc.movers.gains`, `gsc.movers.losses` | A comparison export: rows whose clicks changed by at least 5, the five largest each way. Period labels are shown exactly as exported. | Gains: looks good. Losses: worth a look. |

Lists show at most ten rows.

### What is usual at a position

**All searches** compares each search with the other searches in the same file.

| Step | What happens | Why |
| :--- | :--- | :--- |
| Usual rate | The click-through rate that is usual at each position is worked out from the searches in the file. This needs at least 8 searches and 20 clicks, at different positions. Where the file says little, the result leans on a general pattern: at twice the position, about half the clicks. | Sites differ, so the file itself is the best guide. |
| Your own name | Searches with the site's own name are left out, unless the file has no others. | People who type a name click that site almost every time. |
| One big search | No search counts for more than 15% of the impressions; its clicks shrink with them. If less than one click is left in all after that, nothing is compared. | One search must not decide what is usual. |
| Comparison | A search is compared when at least 5 others are near it (neither position more than 1.5 times the other) and those others add up to at least 5 clicks at the usual rate. Otherwise the page says why it can't tell. | A comparison needs something to compare with. |
| Less or more | "Less than usual" needs at least 5 clicks fewer than the usual rate gives, and a rate that is clearly below 80% of it. "More than usual" needs at least 5 clicks more, and a rate clearly above 125% of it. Clearly means: even at the near end of the 95% range that chance allows, and outside the 80% range of the usual rate itself. | Small numbers move a lot by chance. |
| Where to start | Up to five searches that got less than usual, those with the most missing clicks first. | A short list gets done. |

### Notes about the data

| Rule | Appears when |
| :--- | :--- |
| `gsc.note.no-dates` | The export has no daily table, so no trend can be shown. |
| `gsc.note.short-range` | The daily table is too short to compare two periods. |
| `gsc.note.unreliable` | At least one of the two comparison windows includes missing, incomplete or inconsistent counts. Both the period comparison and the click breakdown are withheld. |
| `gsc.note.missing-days` | Days inside the range had no row. |
| `gsc.note.incomplete-days` | Final days were left out as incomplete. |
| `gsc.note.anonymized-queries` | The Queries table holds less than 99% of the daily table's clicks. Search Console hides rare queries and exports at most 1,000 rows. |
| `gsc.note.row-limit` | A table reached 1,000 rows, Search Console's export limit. |
| `gsc.note.partial-totals` | Totals had to come from a table other than the daily one. |
| `gsc.note.comparison-export` | The export compares two date ranges. |
| `gsc.note.filters` | The export's `Filters.csv` settings, shown as written. |

## Page review

The review sees only the HTML it is given. Every report states that content added by JavaScript, speed and links from other sites are outside its scope, and so are HTTP headers and robots.txt unless the page was fetched by its address.

Every report also lists **what search engines see**: a sketch of the search result (title, address and description, which Google may rewrite), the facts the rules read (language, canonical address, robots rules, words, headings, images, links, structured data, link preview, language versions), the heading outline and, for pages fetched by address, the server's answer.

A **site review** applies exactly these rules to every web page in a ZIP of the site's files (a backup or a static export, of any size) or in several HTML files. It adds no rules of its own: it groups the findings that need attention or a closer look by rule and wording, and shows on how many pages each appears, with an example. When the site's address is given, each page's address follows from its path, and `index.html` stands for its folder, as web servers serve it.

| Rule | What it checks | Status when it fails |
| :--- | :--- | :--- |
| `page.head` | Important tags (title, description, robots, viewport, canonical, hreflang) that the HTML parser moved out of `<head>` because something invalid came first. | Needs attention; worth a look when a `<noscript>` block caused it, because only tools without JavaScript are affected. |
| `page.robots.noindex` | A `robots`, `googlebot`, `googlebot-news` or `bingbot` meta tag with `noindex` or `none`. [Google also reads robots tags in the body](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag), so the first three count even when the browser closes the head early. | Needs attention |
| `page.robots.indexable` | No blocking robots meta tag. For a fetched page, this positive finding also requires a successful server check. The finding describes the HTML only and cannot confirm that a search engine indexed the page. | Looks good |
| `page.robots.nofollow` | The same tags with `nofollow` or `none`. | Worth a look |
| `page.robots.limited` | `nosnippet`, `noimageindex`, `notranslate`, `max-snippet:0` or `unavailable_after`. | Good to know |
| `page.title` | Exactly one non-empty title in `<head>` (SVG titles are ignored). Shorter than 10 or wider than 60 display units is flagged; wide characters such as Chinese count double. | Missing or empty: needs attention. Several, short or long: worth a look. |
| `page.description` | One non-empty meta description; wider than 160 display units may be shortened. | Missing, empty or several: worth a look. Long: good to know. |
| `page.lang` | A valid language tag on `<html>`. `UK` is rejected as a region: the code is `GB`. | Needs attention |
| `page.viewport` | A viewport meta tag that does not block zoom (`user-scalable=no`, or `maximum-scale` below 2). | Needs attention |
| `page.canonical` | Canonical links in `<head>`: agreement, validity, absolute addresses, and whether they point to this page, another page or another site (with or without `www` is the same site). | Disagreeing or invalid: needs attention. Relative or another site: worth a look. Missing or another page: good to know. |
| `page.headings.h1`, `.order`, `.empty` | One main heading, no skipped levels, no empty headings. | Missing h1, skipped level or empty heading: worth a look. Several h1: good to know. |
| `page.images.alt` | Every perceivable image has an `alt` attribute. Exempt are images hidden from assistive technology or by their own style, and tracking pixels in a hidden place. Images in a closed tab or on a later slide count: visitors will see them. An empty `alt` is correct for decoration. | Needs attention |
| `page.links.name` | Every link has an accessible name. | Needs attention |
| `page.links.crawlable` | Links with `javascript:` addresses. | Worth a look |
| `page.links.summary` | With the page address given: links on this site (with or without `www`), elsewhere, and marked nofollow. | Good to know |
| `page.structured-data.valid`, `.types` | JSON-LD blocks parse; the types found, including inside `@graph`. Eligibility for rich results is left to Google's own test. | Unreadable block: needs attention. |
| `page.hreflang` | Valid language codes or `x-default`, and that the page lists itself. Return links can't be checked from one page, and the finding says so. | Invalid code: needs attention. Missing self-reference: worth a look. |
| `page.charset` | A declared character encoding, preferably UTF-8. | Missing: worth a look. Legacy: good to know. |
| `page.social` | `og:title`, `og:description` and `og:image` for link previews. Stated plainly: they do not affect rankings. | Good to know |

### Comparing two HTML versions

Use **Compare with my next edit** on a single review, or `review revised.html --before original.html`. Both reviews must use the same address or both omit it. A comparison groups warnings by rule and condition. The same warning with a different count stays in the remaining group. Server responses are excluded because editing HTML alone cannot establish a change to headers or robots.txt. A disappearing warning may mean the element was removed. Inspect the edit before calling it a fix.

### Server response

These rules run only when the [optional server](adr/0005-optional-server-for-addresses-and-ai.md) fetched the page by its address. The robots.txt check uses the first 500 KiB and combines all [groups for Googlebot](https://developers.google.com/search/docs/crawling-indexing/robots/robots_txt), falling back to `*` when none match. A sitemap or an unsupported field between crawler names leaves them in the same group. The longest matching path wins, with `Allow` winning a tie. Patterns support `*` and a final `$`, and an encoded `%2A` matches a literal asterisk ([RFC 9309](https://www.rfc-editor.org/rfc/rfc9309)).

| Rule | What it checks | Status when it fails |
| :--- | :--- | :--- |
| `http.status` | The final answer, after redirects, is a success (2xx). | Needs attention |
| `http.https` | The final address uses HTTPS. | Needs attention |
| `http.x-robots-tag` | The `X-Robots-Tag` header carries `noindex` or `none`, for all crawlers or one. | Needs attention |
| `http.robots-txt` | robots.txt lets Googlebot crawl the page; the deciding rule is shown. A missing file (4xx) allows everything. | Needs attention |
| `http.robots-txt.unreadable` | robots.txt answered with a server error or 429, or not at all. Google then stops crawling the site until it can read the file. | Worth a look |
| `http.redirects` | Two or more redirects before the page; each one is listed. | Worth a look |
| `http.ok` | All of the above pass. Shows the status and the time the page took to arrive. | Looks good |

## SearchUnveil Analyst

The analyst turns a finished review into a ranked plan, on the device ([ADR 0006](adr/0006-built-in-analyst.md)). Thresholds live in code as `ANALYST_THRESHOLDS`.

**Finding an answer on the page.** For a single page, ask a question of up to 300 characters in the page’s language. SearchUnveil ranks passages from up to 80,000 characters of HTML text. Navigation, forms, scripts and explicitly hidden sections are excluded. The text reflects the supplied HTML. Client-side changes and CSS visibility are outside this check.

The local search combines BM25 term weights, coverage, word order and nearby headings. Some English and Turkish word endings are recognized. A candidate needs at least half the retained terms. The report shows up to three original excerpts, each up to 440 characters, and points out missing terms. A match establishes relevance only. A question about refunds may match a policy that never states a deadline.

If the browser reports an already available on-device model, a separate button lets the user request a second reading. The input contains the question and the candidate passages with their headings. Only a valid candidate number or a choice of none is accepted. An unavailable model, timeout or invalid response leaves the original excerpts intact. This step requires no download, account or remote service.

**Reading the page.** The text's language is told from its writing system (Arabic, Chinese, Japanese, Korean, Cyrillic, Greek, Hebrew, Thai, Devanagari) or, for Latin letters, from the share of each language's most common words (English, Turkish, German, Spanish, French, Italian, Portuguese, Dutch). Words and sentences are divided by `Intl.Segmenter`; Turkish endings after an apostrophe and French elisions are set aside. Key phrases are counted with weights (title, main heading and link-preview title 3 or 2, section headings 2, description 2, text 1); phrases of two or three words count 1.6 and 2 times as much as their words, and must appear twice unless a title or heading uses them.

**Actions.** Each finding that needs attention or a closer look becomes an action with an impact and an effort. Indexing blocks come first. Actions are then ranked by impact and lower effort. At most seven are shown. The analyst adds its own:

| Action | When | Impact · effort |
| :--- | :--- | :--- |
| `language-mismatch` | The declared language differs from the text's language, detected with at least 0.6 confidence. | Medium · low |
| `generic-heading` | The main heading is a greeting or a word such as "Home" in any of the supported languages. | Medium · low |
| `title` | The title is such a generic word. | High · low |
| `thin` | Fewer than 150 words of text. | Medium · medium |

**Ideas.** A title idea names the subject (the main heading when it says something, else the top phrase), a place when the page writes one as a place (after "in", "à", "en"…, or with a Turkish locative ending) in its first two sentences or twice, and the brand when the page names it (`og:site_name`, or a title part that matches the address). Ideas stay within 60 display units. A description idea is a sentence from the page's lead that mentions its main phrases, joined with the next one while under 110 units; ideas stay within 155 units, and sentences with phone numbers or boilerplate are left out.

**Notes.** The main phrase missing from the title, main heading or description; a brand missing from the title; 150 to 299 words; sentences averaging more than 25 words; title and description identical, or a description under 70 characters; no section headings on a page of 300 words or more; no internal links; contact details without LocalBusiness or Organization data; prices without Product or Offer data; and, for fetched pages, HTML taking more than 1.5 seconds, uncompressed HTML over 30 KB, HTML over 1 MB, HTTPS without HSTS, and a robots.txt without a sitemap.

**Verdict.** Weak when the page is kept out of search (noindex, a blocking robots.txt rule or header, an error status) or has three or more findings that need attention; fair with one or more, or with three findings worth a look; otherwise strong.

## AI mention log

The log records observations; it does not measure anything.

- **Required:** the date seen (not in the future, in the person's own calendar), the assistant's name, the type, how it was seen and how sure the person is. A citation also requires the cited page.
- **Addresses** must be complete `http` or `https` URLs without embedded credentials.
- **Limits:** assistant 80 characters; prompt and notes 2,000; excerpt 5,000; addresses 2,048; at most 10,000 mentions per log.
- **Summaries** count what was recorded: totals, citations, uncertain entries, by assistant, by month and by cited page. There is deliberately no share, rate or score, because a personal log cannot measure how often AI assistants mention a site overall.

---

**SearchUnveil · An Atelance project**  
Return to the [project overview](../README.md).

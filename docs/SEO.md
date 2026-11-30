# How SearchUnveil's own site is found

SearchUnveil explains how websites get found, so its own site should be easy to find, quote and preview: by search engines, by AI assistants that answer with sources, and by the apps where people share a link. This guide describes what the hosted copies publish for them, and how to check it.

## What crawlers receive

The app draws itself with JavaScript, but crawlers and AI assistants often read a page as it arrives, without running its script. So every hosted build writes its overview into the HTML ahead of time, once per language, from the app itself:

| Address | Language |
| :--- | :--- |
| `/` | English, also the page shown when no other language fits (`x-default`) |
| `/es/`, `/de/`, `/fr/`, `/tr/`, `/zh-CN/`, `/ar/` | Spanish, German, French, Turkish, Simplified Chinese, Arabic |

Each page arrives with:

- the overview's words in its language: the title, the three tools, how SearchUnveil works and the questions people ask, with their answers;
- a title and a description written for search results (`ui.meta.*` in the interface catalogs);
- its own address as the canonical one, and the address of every other language (`hreflang`), so search engines show each person the page in their language;
- a link preview: Open Graph and X card tags, with a 1200 × 630 picture in its language (`/social/searchunveil-<language>.jpg`);
- structured data (schema.org, as JSON-LD) naming the product, its maker, its tools, the page and its questions and answers, in the same words the page shows;
- `lang` and `dir` on the `<html>` element, right to left for Arabic.

Next to the pages, at the site's root:

| File | For |
| :--- | :--- |
| `robots.txt` | Lets every crawler, search engines and AI assistants alike (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended and others), read every page but the API, and names the sitemap. |
| `sitemap.xml` | Lists every language's page, each with the addresses of the others and the day it was built. |
| `llms.txt` | A plain summary for AI assistants ([llmstxt.org](https://llmstxt.org)): what SearchUnveil is, its tools, its answers to common questions and its languages. |

The tools themselves open by fragment (`/#search-console`), so the overview is the page each language publishes; the tools' words reach crawlers through it, its questions and `llms.txt`.

## What people see

A page arrives already drawn, so it shows before its script has loaded, and it can be read and its questions opened with JavaScript off. Once the script runs, the app takes the page's place in the same language.

The root sends a first visit to the visitor's language before anything is drawn: their saved choice, else the first of their browser's languages SearchUnveil speaks (`public/language.js`, which chooses as the app does). A link with `?lang=` is left to the app. Choosing another language in the menu moves to that language's address without reloading, so a link people share or bookmark opens in it; the choice is saved, and the root then opens in it. Crawlers usually ask for English, so they read the root as it is and find the other languages through its links.

## How the pages are made

`npm run build` and `npm run build:server` run `apps/web/scripts/prerender.ts` after Vite has built the app. It loads `src/prerender.tsx` through Vite, renders the overview in each language in a document made for it (jsdom), and writes each page from the built `index.html` (`src/seo/document.ts`): the head (`src/seo/head.ts`), the app's markup, and the files at the root (`src/seo/files.ts`). The build stops if `index.html` changes in a way the pages can't follow. The standalone file has a single page and none of this.

The pages name their address as `https://searchunveil-seo.onrender.com`. A copy published elsewhere names its own when it is built:

```sh
SITE_URL=https://searchunveil.example npm run build:server
```

The pages and the sitemap carry the day they were built; `SOURCE_DATE_EPOCH` (seconds) fixes it for a reproducible build.

The server serves a language's folder at its address with a slash (`/tr/`) and sends the address without one (`/tr`) there. Link preview pictures may be shown by other sites; everything else stays same-origin.

## Change what the pages say

- **Title and description in results.** `ui.meta.title` and `ui.meta.description` in `apps/web/src/messages/*.ts`. Keep the title within about 60 characters and the description within about 155, so results show them whole.
- **Questions and answers.** `ui.faq.*` in the same catalogs; their order is in `src/seo/faq.ts`. The page and its structured data use the same words, which search engines require. Answer in the first sentence, in words that stand on their own when an AI assistant quotes them.
- **Link preview pictures.** After changing the cover or its words, run `npm run social --workspace @searchunveil/web` and commit the pictures it writes to `apps/web/public/social/`. It photographs the cover in each language with `scripts/social-card.css`.

Word everything as the [writing guide](WRITING.md) describes. Like everything SearchUnveil says about AI, answers about AI visibility say the results are approximate.

## Check it

After a deploy:

1. Open `view-source:` on `/` and `/tr/`: the overview's words, the title, the canonical address and the `hreflang` links are in the HTML.
2. Test a page in Google's [Rich Results Test](https://search.google.com/test/rich-results) and the [Schema Markup Validator](https://validator.schema.org): the structured data reads without errors.
3. In [Google Search Console](https://search.google.com/search-console), add the site, submit `sitemap.xml`, and inspect `/` and `/tr/` with the URL Inspection tool. In [Bing Webmaster Tools](https://www.bing.com/webmasters), import the site from Search Console; Bing's index also serves Microsoft Copilot.
4. Paste a page's address in a message to see its preview, or use the [Open Graph debugger](https://developers.facebook.com/tools/debug/) and [LinkedIn's Post Inspector](https://www.linkedin.com/post-inspector/).

The browser tests (`npm run test:e2e`) check the pages' HTML, the files at the root, the language redirect, the language switch and the overview without JavaScript; unit tests cover the head, the files, the page template and the language script.

---

**SearchUnveil · An Atelance project**  
Return to the [project overview](../README.md).

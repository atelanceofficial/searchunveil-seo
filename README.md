<p align="center"><strong>English</strong> · <a href="README.tr.md">Türkçe</a></p>

<img src="assets/searchunveil-overview.jpg" width="100%" alt="SearchUnveil. SEO audits, Search Console and AI visibility in your browser, Claude Code, Cursor and Codex.">

<p align="center">
  <strong>See what changed in search and what to fix first.</strong><br>
  <a href="#try-it">Try without code</a> · <a href="#install-the-skill">Add to your assistant</a> · <a href="docs/FINDINGS.md">How findings work</a>
</p>

**SearchUnveil** turns Google Search Console exports, HTML and AI answers into a short list of things to check. See which page needs attention, find the exact passage that answers a customer’s question and verify a change before you publish. Run it locally in your browser, Claude Code, Cursor or Codex.

> **25% more impressions. Why are clicks flat?**<br>
> Imagine 10,000 impressions at a 4% click rate. That’s **400 clicks**. At 12,500 impressions and a 3.2% rate, it’s still **400**. Holding the old rate fixed, the extra impressions add **100** clicks. The lower rate offsets **100**. SearchUnveil shows both numbers and the queries worth checking.

## Try it

**Open SearchUnveil and choose Quick start → Browser.** There’s nothing to install. Local checks need no account or API key.

- **Live AI search** opens a web search with [Exa](docs/AI-VISIBILITY.md#live-web-search). Enter a question or run the example in one tap. Open the source behind the excerpt and optionally check your site and brand. No API key is needed.
- **Try the AI answer check** to compare mentions and links in four fictional replies. Remove a link to see which count changes.
- **Analyze my own replies** lets you enter your domain and paste one or more answers. If you need an answer, copy a customer question and send it to your chosen assistant yourself.
- **View sample report** opens a Search Console report without asking for files.

**To work offline**, open the `SearchUnveil.html` file you received on your computer. To get a copy from GitHub, sign in, choose a successful Atelance build under [CI](https://github.com/atelanceofficial/searchunveil-seo/actions/workflows/ci.yml), and download **Artifacts → SearchUnveil**. Extract the ZIP and double-click the HTML file.

| Start with | What you get |
| --- | --- |
| Search Console ZIP or CSV | Separate the effects of impressions and click rate. Spot a day that changes the trend and a page worth reviewing. |
| A page or a site ZIP | Find indexing blocks and missing information. On a single page, ask a question and read the matching passages. |
| Two HTML versions | See which warnings appeared, disappeared or remain after an edit. |
| AI answers or saved checks | Compare mentions and links across four assistants. Open two reports to see what changed for the same questions and models. |

## Install the skill

**To use SearchUnveil in Claude Code, Cursor or Codex**

1. On your computer, open **Quick start** and select your assistant.
2. Pick **Choose project folder**, check the folder name and select **Add to project**. SearchUnveil verifies the files and leaves existing installations untouched.
3. Open that project in your assistant. Start a new chat and ask this question.

> Review my home page with SearchUnveil. What should I fix first and why?

**If you don’t see Choose project folder**, download the ZIP for your assistant.

1. Open the ZIP on your computer. Copy the folder inside it. Look for `.claude` for Claude Code, `.cursor` for Cursor or `.agents` for Codex.
2. Open the folder that holds your website files and paste the copied folder there. For example, if your project is called **My site** and you use Claude Code, you should see **My site → .claude**.

If asked to replace a file or folder, choose **Cancel**. If the folder is hidden, open **Can’t find the folder?** in **Quick start**.

Running the skill in a coding assistant requires [Node.js 20.19 or later](https://nodejs.org/en/download). You can skip this step for browser checks.

[Setup help](docs/AGENT-SETUP.md) · [Skill instructions](apps/skill/skill/SKILL.md)

## Privacy and limits

Local checks run in your browser or terminal. Your coding assistant may share its context, including report text, with its provider. For a public URL, the server or CLI requests the page and its robots.txt. Page checks read the delivered HTML without running its JavaScript.

**Page questions** use local text search. When a compatible model is already installed in your browser, you can ask it to select a passage. You always see the page’s own words.

**Live web search** sends your question and search language to US-based Exa when you submit. Exa sees your IP address and [may use queries for model training](https://exa.ai/privacy-policy). Leave out personal and confidential information. Site and brand fields stay on your device. Exa limits free searches. The offline HTML does not send searches.

**AI visibility** lets you [try fictional examples](docs/AI-VISIBILITY.md#the-screen), paste real answers or open saved checks locally. A link in pasted text alone cannot verify a citation. Asking ChatGPT, Claude, Gemini and Perplexity directly requires a separately configured server. Prices are estimates and subscriptions are not yet on sale.

Use **Your data** to delete this browser’s records. The server edition saves reports and a license key in your browser only on request. See the [launch checklist for Türkiye](docs/TURKIYE-YAYIN-KONTROLU.md) in Turkish.

<details>
<summary><strong>Developer builds and documentation</strong></summary>

To run from source, use Node.js 24.15+ or at least 22.22.2 on the 22.x line. In the repository root, run `npm ci` followed by `npm run dev`.

| Command | Result |
| --- | --- |
| `npm run build:standalone` | One offline file at `apps/web/dist-standalone/searchunveil.html`, including the skill ZIP |
| `npm run serve` | Local server with URL reviews at http://127.0.0.1:8787 |
| `npm run build:skill` | `apps/skill/dist/searchunveil-skill.zip` for Node.js 20.19+ |
| `npm run check` | Source, formatting, lint, type and coverage checks |

The interface and reports support English, Turkish, German, Spanish, French, Arabic and Simplified Chinese.

[Development](docs/DEVELOPMENT.md) · [Architecture](docs/ARCHITECTURE.md) · [Design](docs/DESIGN-PRINCIPLES.md) · [Search and sharing](docs/SEO.md)

The globe uses [NASA Earth Observatory imagery and a three.js cloud map](apps/web/src/art/earth/credits.txt).

</details>

## Availability and license

SearchUnveil is a development preview by **Atelance**. No open-source license has been granted. [Report an issue](https://github.com/atelanceofficial/searchunveil-seo/issues/new) without sharing private data or keys.

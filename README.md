<p align="center"><strong>English</strong> · <a href="README.tr.md">Türkçe</a></p>

<img src="assets/searchunveil-overview.jpg" width="100%" alt="SearchUnveil. SEO audits, Search Console and AI visibility in your browser, Claude Code, Cursor and Codex.">

<p align="center">
  <strong>See what changed in search and what to fix first.</strong><br>
  <a href="#try-it">Run the app</a> · <a href="#install-the-skill">Install the skill</a> · <a href="docs/FINDINGS.md">How findings work</a>
</p>

**SearchUnveil** turns Google Search Console exports, HTML and AI answers into a short list of things to check. See which page needs attention, find the exact passage that answers a customer’s question and verify a change before you publish. Run it locally in your browser, Claude Code, Cursor or Codex.

> **25% more impressions. Why are clicks flat?**<br>
> Imagine 10,000 impressions at a 4% click rate. That’s **400 clicks**. At 12,500 impressions and a 3.2% rate, it’s still **400**. Holding the old rate fixed, the extra impressions add **100** clicks. The lower rate offsets **100**. SearchUnveil shows both numbers and the queries worth checking.

## Try it

Use [Node.js](https://nodejs.org/) 24.15+ or 22.22.2+ on the 22.x line. From the repository root, run

```sh
npm ci
npm run dev
```

Open the local link and choose **View sample report**. Select **Open my own files** to switch to your export. Local analysis runs on your device without an account or API key.

Open **AI visibility → Compare two sample reports** to see which answers changed. The demo uses fictional data.

| Start with | What you get |
| --- | --- |
| Search Console ZIP or CSV | Separate the effects of impressions and click rate. Spot a day that changes the trend and a page worth reviewing. |
| A page or a site ZIP | Find indexing blocks and missing information. On a single page, ask a question and read the matching passages. |
| Two HTML versions | See which warnings appeared, disappeared or remain after an edit. |
| AI answers or saved checks | Compare mentions and links across four assistants. Open two reports to see what changed for the same questions and models. |

## Install the skill

Choose **Install skill** in the app to download the ZIP and see instructions for your editor. With the source checked out and dependencies installed, you can also run

```sh
npm run skill:install -- --project "../my-site" --agent all
```

Replace `../my-site` with an existing project folder. Use `claude`, `cursor` or `codex` instead of `all` for one editor. Add `--dry-run` to preview the paths.

| In your editor | Ask in a new chat |
| --- | --- |
| Claude Code or Cursor | `/searchunveil Review index.html and show the most important SEO fix with evidence.` |
| Codex | `$searchunveil Compare clicks and impressions in export.zip. Which page should I check first?` |

[ZIP setup and troubleshooting](docs/AGENT-SETUP.md) · [Skill instructions](apps/skill/skill/SKILL.md)

## Privacy and limits

Local checks run in your browser or terminal. Your coding assistant may share its context, including report text, with its provider. For a public URL, the server or CLI requests the page and its robots.txt. Page checks read the delivered HTML without running its JavaScript.

**Page questions** use local text search. When a compatible model is already installed in your browser, you can ask it to select a passage. You always see the page’s own words.

**AI visibility** lets you [try fictional examples](docs/AI-VISIBILITY.md#the-screen), paste real answers or open saved checks locally. A link in pasted text alone cannot verify a citation. Live checks require a configured server. Prices are estimates and subscriptions are not yet on sale.

<details>
<summary><strong>Builds and documentation</strong></summary>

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

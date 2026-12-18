<p align="center"><strong>English</strong> · <a href="README.tr.md">Türkçe</a></p>

<img src="assets/searchunveil-overview.jpg" width="100%" alt="SearchUnveil. SEO audits, Search Console and AI visibility in your browser, Claude Code, Cursor and Codex.">

<p align="center">
  <strong>See what changed in search and what to fix first.</strong><br>
  <a href="#try-it">Run the app</a> · <a href="#install-the-skill">Install the skill</a> · <a href="docs/FINDINGS.md">How findings work</a>
</p>

**SearchUnveil** shows how people find your site and which SEO fixes to make first. Open a Google Search Console export or review a page’s HTML. Each finding points to the numbers or code behind it. You can also keep a record of where AI assistants mention your brand and cite your pages.

> **Why did impressions rise while clicks stayed flat?**<br>
> In the sample report, your pages appear in about a quarter more searches. Select **Impressions**, inspect a date and compare it with the seven-day average. Then check which searches brought the extra visibility and whether your page titles answer those searches.
>
> The example.com data is fictional. The dates and values update with the calendar.

## Try it

Use [Node.js](https://nodejs.org/) 24.15+ or 22.22.2+ on the 22.x line. From the repository root, run

```sh
npm ci
npm run dev
```

Open the local link and choose **View sample report**. Select **Open my own files** to switch to your export. Local analysis runs on your device without an account or API key.

| Start with | What you get |
| --- | --- |
| Search Console ZIP or CSV | Compare clicks, impressions, click rate and position across two 28-day periods when the data allows. |
| A page or a site ZIP | Find indexing issues, unclear titles and missing image descriptions. Review the suggested fixes in order. |
| AI answers you’ve seen | Keep a browser log of brand mentions and citations by assistant, month and linked page. |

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

**AI visibility** includes a [sample report](docs/AI-VISIBILITY.md#the-screen) for ChatGPT, Claude, Gemini and Perplexity. Pick a logo to see how often the brand appeared and which page received the most citations. The sample runs locally. Live checks require a configured server. Prices are estimates and subscriptions are not yet on sale.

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

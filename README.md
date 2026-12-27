<p align="center"><strong>English</strong> · <a href="README.tr.md">Türkçe</a></p>

<img src="assets/searchunveil-overview.jpg" width="100%" alt="The name SearchUnveil beside the Earth, seen from space.">

**SearchUnveil shows how your website does on Google, whether AI assistants mention it, and what to fix first.**

The files you open stay on your computer. SearchUnveil itself needs no account, but downloading it from GitHub does.

## What it does

- **Do I get more visitors from Google, or fewer?**<br>
  Open a report from Search Console, Google’s free service for website owners. You see how your clicks changed, and whether that is because your site was shown or clicked more or less often.
- **Which searches show my site?**<br>
  **All searches** puts every search in that report in one chart and one table: position, times shown (impressions), clicks, and which get fewer clicks than usual for their position.
- **Is something wrong with my page?**<br>
  Type your page’s address, or open a saved page or a ZIP file of your site. You see each problem, the proof and what to do about it.
- **Did my change fix it?**<br>
  Open the old page and the new one. You see which problems are gone, still there or new.
- **Do AI assistants mention me?**<br>
  Paste answers from ChatGPT, Gemini, Claude or Perplexity. You see which ones name you and which link to your site.

## Try it

1. On a computer, sign in to GitHub, open the [list of tested versions](https://github.com/atelanceofficial/searchunveil-seo/actions/workflows/ci.yml?query=branch%3Amain+is%3Asuccess) and choose the first one.
2. Under **Artifacts**, download **SearchUnveil** and unzip it.
3. Double-click `searchunveil.html`. It opens in your browser, even without internet.
4. Choose **View sample report**. Its numbers are made up.

For your own numbers, open **Performance** in [Search Console](https://search.google.com/search-console) and keep the last 3 months. Choose **Export**, then **Download CSV**. You get a ZIP file. Open it in SearchUnveil without unzipping it.

## Use it with an assistant

SearchUnveil also works inside Claude Code, Cursor and Codex. In `searchunveil.html`, choose **Quick start**, then your assistant, and follow the steps.

Then open your website’s folder in the assistant and ask:

> Use SearchUnveil to review my home page. What should I fix first, and why?

Your computer needs [Node.js](https://nodejs.org/en/download) 20.19 or later for this. [Setup help](docs/AGENT-SETUP.md)

## Your data

SearchUnveil reads your files on your computer and never uploads them. These can leave your computer:

- **A page address you type in the app.** Our online version opens to check it, and our server fetches the page.
- **A question you ask live AI search**, a [web search](docs/AI-VISIBILITY.md#live-web-search) in the online version. It goes to Exa, a US search company, with its language and your IP address. Exa may use it to train AI.
- **What your assistant reads**, if you use one. It may go to the company behind it.

<details>
<summary><strong>For developers</strong></summary>

You need Node.js 24.15 or later, or a 22.x version from 22.22.2.

```bash
npm ci                      # install
npm run dev                 # open the app at http://localhost:5173
npm run check               # check text, format, code, types and tests
npm run build:standalone    # make the offline file
npm run serve               # run the version that opens web addresses
```

The offline file is written to `apps/web/dist-standalone/searchunveil.html`.

To add SearchUnveil to an assistant with a command, give your website’s folder and `claude`, `cursor` or `codex`:

```bash
npm run skill:install -- --project "../my-site" --agent claude
```

- [Development](docs/DEVELOPMENT.md): run, test and publish it
- [Architecture](docs/ARCHITECTURE.md): how the parts fit together
- [Findings](docs/FINDINGS.md): the rule behind every result
- [AI visibility](docs/AI-VISIBILITY.md): how AI answers are read
- [Design](docs/DESIGN-PRINCIPLES.md) and [writing](docs/WRITING.md): how it looks and speaks

The app speaks English, Turkish, German, Spanish, French, Arabic and Simplified Chinese.

The Earth and the photographs come from NASA, the heights of Mount Everest and the Ganges Delta from Copernicus: [picture credits](apps/web/src/photos/credits.txt).

</details>

## Availability and license

SearchUnveil is an early preview by **Atelance**. It has no open-source license yet: please ask before reusing the code.

Something wrong? [Report a problem](https://github.com/atelanceofficial/searchunveil-seo/issues/new) without private data or passwords.

# Development guide

This page helps developers run, test, change and publish SearchUnveil. Terms for using the code or contributing to it have not been published yet; see the [project overview](../README.md#availability-and-license).

## Requirements

- Node.js 22.22.2 or later 22.x, or 24.15 or later (`.nvmrc` names the recommended version).
- npm 10 or later.

## Get started

```sh
npm ci          # install exact, locked versions (install scripts are disabled)
npm run dev     # start the app at http://localhost:5173
```

Choose **Try sample data** on the Search Console page, or **Try a sample page** on the page review, to see the prototype with fictional data.

To try the production build, including its Content Security Policy:

```sh
npm run build
npm run preview # serves apps/web/dist at http://localhost:4173
```

The build is a folder of static files with relative paths; it can be served from any host or subfolder.

## Run the server version

The server version reviews pages by their address ([ADR 0005](adr/0005-optional-server-for-addresses-and-ai.md)). It needs no API key ([ADR 0007](adr/0007-no-api-keys.md)).

```sh
npm run serve   # builds apps/web/dist-server, then serves it at http://127.0.0.1:8787
```

| Variable | Default | What it does |
| :--- | :--- | :--- |
| `PORT` | `8787` | The port to listen on. |
| `HOST` | `127.0.0.1` | The interface to listen on; `0.0.0.0` accepts connections from other machines, as most hosts need. |
| `TRUST_PROXY` | off | Set to `1` behind a reverse proxy that sets `X-Forwarded-For`, so limits apply per visitor rather than per proxy. |

### Put it online

Reviews by address work wherever the server runs. The repository's `Dockerfile` builds the server version into one image, and hosts that build a Dockerfile from a GitHub repository (Render, Railway, Fly.io, Google Cloud Run and others) need only:

- the repository and the branch to deploy;
- the port: the server listens on `PORT`, 8080 in the image unless the host sets its own;
- a health check at `/api/health`;
- `TRUST_PROXY=1`, because such hosts put a proxy in front of the app.

On Render, the repository's `render.yaml` sets all of this up:

1. In Render, choose **New**, then **Blueprint**, and connect this repository.
2. Choose the branch to deploy, then **Apply**. Render asks for `OPENROUTER_API_KEY`; leave it empty unless the AI visibility check should be on.
3. Once the service is live, open the address Render gives it. Reviews by address work there, on phones too. Every push to the branch deploys again.

SearchUnveil's own preview was set up by hand with the same settings, from the branch `claude/repo-analysis-coding-86seva`, before this file existed. A Blueprint doesn't take over a service made by hand: applying it would add a second one. Its settings are changed in Render instead, under the service's **Settings**, such as **Instance Type** for the plan.

The Blueprint asks for Render's smallest paid instance, Starter, which stays on: the free plan sleeps after 15 minutes without visits, and the next visit then waits about a minute for it to wake. Render shows the price before **Apply**; to try the app for free anyway, change `plan: starter` to `plan: free`. For the service made by hand, choose **Settings**, then **Instance Type**, then **Starter**. The AI visibility check's subscribers also need a disk, added to the service once the check is sold.

The server sends text compressed (Brotli, or gzip for browsers without it), prepared once as it starts, so a first visit downloads about a quarter of the app's code; built files are cached for a year, and the page itself is checked on every visit.

A copy without a server, such as the standalone file, can hand reviews by address over to the online version. Built with that version's address, its page review offers to open the address there, in a new tab, where the review runs at once. The standalone file hands over to SearchUnveil online (its address is set in `apps/web/vite.config.ts`); another address can be given when building:

```sh
VITE_ONLINE_URL=https://searchunveil.example npm run build:standalone
```

### Operator contact and privacy notice

For a hosted edition, set `VITE_OPERATOR_NOTICE_URL` at build time to the reviewed, publicly readable HTTPS page with the operator's legal contact details, applicable privacy notice and request channel. Provide a direct link without credentials, query parameters or a fragment. The option is public. The browser does not load that page until someone follows the link. The footer and **Your data** both link to it. With no valid URL, the hosted private preview explicitly says the controller's details have not been published.

Confirm the displayed identity, hosting provider, basis for each processing purpose, vendors, cross-border arrangements and request handling before opening access. Verify the link on the rendered page. See [Türkiye launch checks](TURKIYE-YAYIN-KONTROLU.md) for the Turkish operator checklist.

On any machine with Docker:

```sh
docker build -t searchunveil .
docker run -p 8080:8080 searchunveil   # then open http://localhost:8080
```

Without Docker, run `npm ci`, `npm run build:server` and `node apps/server/src/main.ts` on a host with one of the Node.js versions named above, behind HTTPS.

The pages name SearchUnveil's own address, set in `apps/web/src/seo/site.ts`, as theirs, for search engines and link previews. A copy published at another address sets `SITE_URL` when it is built, as [SEO](SEO.md) describes.

Without a provider key, the server needs no API key, keeps no data and calls no paid service. CI builds the image, starts it and checks that it answers on every change.

## AI visibility check on the server

The check runs on the server with SearchUnveil's own keys for the AI services. It is off until a provider key is set. [AI-VISIBILITY.md](AI-VISIBILITY.md) describes how it works, and [ADR 0011](adr/0011-ai-visibility-on-our-server.md) explains why.

### Settings

Set these in the host's environment, never in the repository, the browser or the skill:

| Variable | What it does | Default |
| :--- | :--- | :--- |
| `OPENROUTER_API_KEY` | Turns the check on, with the four AIs: Perplexity, OpenAI, Claude and Gemini, through OpenRouter. | Not set: the check is off, unless `PERPLEXITY_API_KEY` is set. |
| `OPENROUTER_MODELS` | Engines offered, by id, from `OPENROUTER_MODELS` in `openrouter.ts`; any other stops the server from starting. | All of them |
| `OPENROUTER_MAX_COST_PER_CALL` | The cost, in dollars, at which a call's tool loop stops searching; a call that costs more is reported in the log. | `0.10` |
| `PERPLEXITY_API_KEY` | Perplexity alone, with its own key; used only without `OPENROUTER_API_KEY`. | Not set |
| `PERPLEXITY_MODELS` | Models offered, cheapest first; the first is the default. Only `sonar` and `sonar-pro`: the plans are priced for their worst case, and any other model stops the server from starting. | `sonar,sonar-pro` |
| `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY` | Not used: these AIs are asked through OpenRouter. | |
| `AI_CALLS_DISABLED` | The emergency switch: `1` stops every AI call at once, even during a check. | Off |
| `VISIBILITY_STORE_FILE` | Subscribers, usage and daily totals, as JSON. Put it on a disk that survives deploys. | `data/visibility-store.json` |
| `PRICING_FILE` | A JSON file of overrides for plans, the trial and quotas, such as `{"trial": {"questions": 2}}` or `{"plans": {"unlimited": {"dailyQuestions": 150}}}`. Each plan's fair-use limit of questions a day is set here. | The defaults in `packages/core/src/pricing.ts` |
| `VISIBILITY_GLOBAL_DAILY_CALLS` | Calls to the AI services the whole server may make in a UTC day. | 2000 |
| `VISIBILITY_TRIAL_DAILY_QUESTIONS` | Free-trial questions all trials together may use in a UTC day. | 100 |
| `VISIBILITY_MAX_CALLS_PER_CHECK` | The most calls one check may make (questions × AIs × repeats). | 100 |
| `VISIBILITY_CONCURRENCY` | Calls a check makes at once. | 4 |

### Spending limits

The server's limits count calls. Each provider's own console is the last line of defense, so set a monthly spending limit and an alert there before the first real call:

- **Perplexity:** use a prepaid credit balance, with automatic top-up off or capped. The API settings page shows the usage.
- **OpenAI:** set a monthly budget and usage alerts for the project that holds the key.
- **Anthropic:** set a monthly spend limit and notifications for the workspace that holds the key.
- **Google (Gemini API):** set a budget with alerts on the billing account, and quotas on the project.

Give each key only to the server, one key per environment, and rotate a key at once if it may have leaked. `AI_CALLS_DISABLED=1` stops all calls while you investigate.

### Subscribers and license keys

Until payments are wired in, the operator gives keys out with `apps/server/scripts/subscribers.ts`. It uses the same store as the server, through `VISIBILITY_STORE_FILE`:

```sh
node apps/server/scripts/subscribers.ts create --plan pro --note "first customer"
node apps/server/scripts/subscribers.ts create --trial
node apps/server/scripts/subscribers.ts list
node apps/server/scripts/subscribers.ts plan <id> agency
node apps/server/scripts/subscribers.ts revoke <id>
node apps/server/scripts/subscribers.ts day 2026-11-27   # calls, free-trial questions and reported spend that day
```

A new key is printed once and never stored, only its hash. A client sends it as `Authorization: Bearer <key>`.

### One test question, with the owner's approval

Tests never call an AI service: they use fake providers. A real question costs money. Ask one only when the owner has approved it, to confirm the key, the shape of the response and the real cost. With OpenRouter, ask each AI once:

```sh
OPENROUTER_API_KEY=… node apps/server/scripts/try-openrouter.ts \
  --engine claude-haiku-5.5 --question "en iyi koşu ayakkabısı" --country TR --language tr --yes
```

The engines are `perplexity-sonar`, `openai-gpt-6-luna`, `claude-haiku-5.5` and `gemini-3.8-flash`, and the other models in `OPENROUTER_MODELS`; `--basic` asks without web search. For Perplexity alone with its own key, `apps/server/scripts/try-perplexity.ts` takes `PERPLEXITY_API_KEY` and the same options.

Without `--yes`, a script prints the request it would send and stops. With it, it sends that one request and prints:

- the answer's text and its sources;
- the cost the service reports;
- the shape of the response: its parts' types, never their content.

## Install the skill

The app's **Install skill** dialog downloads a self-contained ZIP for Claude Code, Cursor or Codex. See [installation and updates](AGENT-SETUP.md). The web dev and build scripts prepare the package before Vite runs. Hosted builds serve it as a hashed asset. The offline HTML embeds it as a data URL. Rebuild after changing the skill or analysis engine to refresh the packaged copy.

## Build the skill package

```sh
npm run build:skill
```

It bundles the skill's command line (`apps/skill/src`) with the engine, the HTML parser and the interface words into one readable file, `apps/skill/dist/searchunveil/scripts/searchunveil.mjs`, next to `SKILL.md` and its reference. Then it writes `apps/skill/dist/searchunveil-skill.zip` for a skill marketplace. The build fails if the package breaks the marketplace's limits (text files only, 5 MB zipped, 200 files besides `SKILL.md`, 6 million characters) or holds invisible characters, and it reads the ZIP back before keeping it.

Try the command line without building: `node apps/skill/src/main.ts --help`. [ADR 0010](adr/0010-skill-package.md) records why the skill is built this way.

## Commands

| Command | What it does |
| :--- | :--- |
| `npm run check` | Everything CI checks: hidden characters, formatting, lint, types, and unit tests with coverage thresholds. |
| `npm test` | Unit tests for the engine and the app. |
| `npm run test:watch` | Unit tests in watch mode. |
| `npm run test:coverage` | Unit tests with coverage (at least 90% of lines, statements and functions, 85% of branches). |
| `npm run test:e2e` | Browser tests against the production build. Run `npx playwright install chromium` in `apps/web` once first. |
| `npm run lint` / `npm run typecheck` | Type-aware ESLint / TypeScript for every project. |
| `npm run format` | Format code with Prettier (Markdown is formatted by hand). |
| `npm run build:standalone` | One self-contained file, `apps/web/dist-standalone/searchunveil.html`, that opens in a browser without a server. |
| `npm run build:server` / `npm run serve` | The server build (`apps/web/dist-server`, allowed to connect to its own server only) / build it and start the server. |
| `npm run build` | The static build (`apps/web/dist`). Like the server build, it writes the separate [live search page](AI-VISIBILITY.md#live-web-search) and one overview per language with `robots.txt`, `sitemap.xml` and `llms.txt` ([SEO](SEO.md)). |
| `npm run social --workspace @searchunveil/web` | Draw each language's link preview picture again, into `apps/web/public/social/`. |
| `npm run build:skill` | The skill package for AI assistants: `apps/skill/dist/searchunveil-skill.zip`. |
| `npm run check:links` | Check that every cited source still resolves (needs network access). |

## Project layout

| Path | Contents |
| :--- | :--- |
| `packages/core/src/csv`, `zip`, `text` | File reading: CSV, ZIP and text encodings. |
| `packages/core/src/gsc` | Search Console import (`import.ts`, `columns.ts`, `values.ts`) and analysis (`analyze.ts`). |
| `packages/core/src/analysis` | Daily series, period comparison and statistics. |
| `packages/core/src/audit` | Page snapshot, review rules, page facts, server-answer rules and robots.txt. |
| `packages/core/src/mentions` | The AI mention log. |
| `packages/core/src/i18n` | Message format, locales and the seven engine catalogs. |
| `packages/core/src/references.ts` | Every external source the findings cite. |
| `apps/web/src/views` | One component per page of the app. |
| `apps/web/src/messages` | Interface text in seven languages. |
| `apps/web/src/styles/app.css` | Design tokens and styles; contrast is tested in `contrast.test.ts`. |
| `apps/web/e2e` | Browser tests with Playwright and axe-core. |
| `apps/web/src/seo`, `apps/web/scripts` | What the hosted pages tell search engines, AI assistants and link previews, and the build step that writes each language's page ([SEO](SEO.md)). |
| `packages/core/src/analyst` | SearchUnveil Analyst: language detection, key phrases, ideas and the ranked plan. |
| `apps/server/src` | The optional server: page fetching (`fetch-page.ts`, `network.ts`) and the HTTP endpoints (`server.ts`, `http.ts`). |
| `apps/server/src/visibility` | The AI visibility check on the server: the OpenRouter and Perplexity providers, license keys, the store, the answer cache, the service and its endpoints. |
| `apps/server/scripts` | Operator tools: subscribers and keys, and one approved test query. |
| `packages/core/src/visibility` | The AI visibility check: plans, costs and notices, quotas (`quota.ts`), the answer cache (`cache.ts`), matching, reports, saved checks and trends. |
| `packages/core/src/pricing.ts` | The plans, the free trial and the quotas, in one place. |
| `apps/skill/skill` | The skill's `SKILL.md` and its reference, as they ship. |
| `apps/skill/src` | The skill's command line: page review with a small DOM over parse5 (`dom.ts`), Search Console, and the AI visibility check (`visibility.ts`). |

## Common changes

### Change interface or engine text

1. Edit the English source catalog: `apps/web/src/messages/en.ts` for interface text, `packages/core/src/i18n/catalogs/en.ts` for findings and diagnostics.
2. Run `npm run typecheck`: it lists every language that lacks the key.
3. Add the translation to each catalog, keeping placeholders such as `{count}` exactly as in English. Use ICU plural forms where nouns follow numbers.
4. Run `npm test`: catalog tests check placeholders and render every message in every language.

The searches of the sample report are listed in `apps/web/src/samples/searches`, one file for each language. Keep them in the order of the English list in `samples/search-console.ts`: the same line has the same numbers in every language.

Word new text as the [writing guide](WRITING.md) describes, and use its glossary for technical terms. Write apostrophes in prose as ’ so that they never act as ICU quoting characters. Translations are drafts until a native speaker reviews them.

### Add or change a finding rule

1. Implement it in `packages/core` with its thresholds in the module's threshold constant.
2. Add its message keys to all seven engine catalogs.
3. Cite sources through `references.ts` only.
4. Test it with realistic inputs, including the cases where it must stay silent.
5. Document it in [FINDINGS.md](FINDINGS.md).

### Change the Earth, the relief, a photograph or the logo

| What | Where | How to update it |
| --- | --- | --- |
| The live Earth | `apps/web/src/earth`: `sun.ts` works out where the sun stands and where to look first, `shader.ts` and `renderer.ts` draw one frame with WebGL 2, and `pace.ts` draws fewer pixels on slow devices. `components/Globe.tsx` starts, turns and stops it. | Open the home page and drag the Earth. Tests for the sun and the pace are beside the code. |
| Its maps | `day`, `night` and `clouds` in the same folder, each in two sizes | `python scripts/earth-pictures.py` downloads NASA's originals and makes all six files. |
| Its still picture | `poster.webp`, shown until the live Earth is ready and on devices without WebGL 2 | `node apps/web/scripts/earth-poster.ts` draws it with the app's own renderer. |
| Photographs | `apps/web/src/photos` and `components/Photo.tsx` | Take one from [images.nasa.gov](https://images.nasa.gov), crop it and leave its content and colors as they are. Add its place in every language and its entry in `credits.txt`. |
| The reliefs of Mount Everest and the Ganges Delta | `apps/web/src/relief`, `components/Relief.tsx` and `styles/relief.css` | `python scripts/earth-reliefs.py` downloads the measured heights and draws all the pictures: each cut once for every direction of the light, and one for phones. Its license asks for the notice in `credits.txt`, so keep it there. |
| The logo | `scripts/brand/mark.ts` | `node scripts/brand/mark.ts` writes `apps/web/src/art/mark.ts` and `apps/web/public/favicon.svg`. `mark.test.ts` checks that the lines stay even, end level and leave room at small sizes. |

A device without WebGL 2, or one that is too slow, keeps the still picture. Test both: Playwright's Chromium draws WebGL in software only with `--enable-unsafe-swiftshader`. The Earth honors reduced motion and rests while it is off screen.

Pictures never carry meaning on their own. None of them is printed, and the Earth and the relief also disappear in forced colors and when more contrast is requested. After changing one, run `npm run test:e2e`, then draw the link previews and the repository cover again as described in the [design principles](DESIGN-PRINCIPLES.md#pictures-outside-the-app).

### Change what search results and link previews show

The title, description and questions the hosted pages publish are interface text (`ui.meta.*`, `ui.faq.*`): change them as above. After changing the cover or its words, draw the link preview pictures again with `npm run social --workspace @searchunveil/web` and commit them. [SEO](SEO.md) explains what each page carries and how to check it after a deploy.

### Update dependencies

Follow [ADR 0004](adr/0004-dependency-and-supply-chain-policy.md): pick versions at least 14 days old (security fixes excepted), install with `--save-exact`, review the changes, and run `npm run check` and `npm run test:e2e`. Keep `@playwright/test` and the `playwright-core` override in step.

---

**SearchUnveil · An Atelance project**  
Return to the [project overview](../README.md).

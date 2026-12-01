**English** · [Türkçe](README.tr.md)

# SearchUnveil

Shows, in plain words, how your website is found in Google Search and in the answers of AI assistants.

<picture>
  <source media="(max-width: 720px) and (prefers-reduced-motion: reduce)" srcset="assets/searchunveil-cover-mobile-still.png">
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/searchunveil-cover-still.png">
  <source media="(max-width: 720px)" srcset="assets/searchunveil-cover-mobile.png">
  <img src="assets/searchunveil-cover.png" width="100%" alt="SearchUnveil in gold on a dark background, with fine curved lines engraved inside each letter.">
</picture>

[View the still cover](assets/searchunveil-cover-still.png)

**[Open the early preview](https://searchunveil-seo.onrender.com)** · [Run it yourself](#try-it) · [How it is built](docs/ARCHITECTURE.md)

> [!IMPORTANT]
> **In development.** SearchUnveil is a project we are building, not a finished product. An early preview runs online, in seven languages, for review. It is not a public release: its features, results and plans can still change.

## What SearchUnveil does

**SearchUnveil** is a project by Atelance. It has four tools, and every result they give says **what happened, what it means, and what to check next**, with the evidence it rests on.

| Tool | What it tells you |
| :--- | :--- |
| **Search Console** | Google Search Console is Google's free report on how a site does in Google Search. Download your data from it, as a ZIP or CSV file of any size, and open it here: you see how often your site appeared in Google and how many clicks it got over the last four weeks, compared with the four before; what may explain the change; and which searches and pages could earn more clicks. |
| **Page review** | Enter a page's address, paste its code, or open a ZIP of your whole site. You see what makes a page hard to find in search or hard to use, from the title and description people see in Google to its headings, image descriptions and link names, each with the evidence and the steps to fix it. SearchUnveil Analyst, our own engine, then puts the fixes in order and suggests clearer titles and descriptions, on your device, with no account. |
| **AI visibility** | You write the questions your customers might ask an AI assistant, such as "best running shoes for beginners". SearchUnveil asks them of OpenAI, Google Gemini, Anthropic Claude and Perplexity, through the official connections these companies offer, and shows how often the answers name your brand or link to your site, next to your competitors. The results are approximate: answers vary from one day and one person to the next. This tool opens with the [plans](#planned-pricing). |
| **AI mentions** | When you see an AI assistant such as ChatGPT, Gemini or Perplexity name your site or link to it in an answer, write it down here: which assistant, the date, what was asked, which of your pages it linked to, and if you like, a link to the answer and a note. SearchUnveil sums your entries up by assistant, by month and by page. They stay in your browser, and you can download them. |

We do not claim to measure every AI answer, predict rankings, or guarantee search traffic.

### A simple example

Open the sample Search Console export, and its first finding reads:

> **Your pages appeared in search more often, but clicks stayed about the same.**

Beside it are the numbers it rests on, what may explain it, and what to check next. *The sample is fictional data for example.com, analyzed in your browser like any file you choose. Its dates move with the calendar, as a real export's do.*

## How it works

You start with one source of information: a Search Console export, a page, the questions you want AI assistants to answer, or an AI answer you saw. You don't need all of them.

```mermaid
flowchart TD
    accTitle: How SearchUnveil turns what you give it into explained findings
    accDescr: You give SearchUnveil a Search Console export, a page or a site, questions for AI assistants, or an AI mention. Files and pages are read on your device; a page's address is fetched by SearchUnveil's server, and questions are asked of the AIs from it. Each input is checked with documented rules, and the findings are explained in your language with their evidence, charts and a ranked plan of what to do next.

    A["A Search Console export"]
    B["A page, a site's ZIP or an address"]
    C["Questions for AI assistants"]
    D["An AI answer you saw"]
    E["Read on your device"]
    F["Fetched or asked by SearchUnveil's server"]
    G["Checked with documented rules"]
    H["Explained in your language, with evidence, charts and next steps"]

    A --> E
    B --> E
    B --> F
    C --> F
    D --> E
    E --> G
    F --> G
    G --> H
```

- **On your device.** Search Console exports, pasted code and HTML files are read in your browser and never uploaded. There are no cookies, analytics or trackers.
- **Pages by address.** To review a page by its address, SearchUnveil's server downloads that public page and its robots.txt for you, and keeps nothing. The review itself runs in your browser.
- **Evidence and limits.** Every finding shows the numbers or the code it rests on, what to check next, and what the data can't tell you.
- **Plain words, seven languages.** English, Turkish, German, Spanish, French, Arabic (right to left) and Simplified Chinese, in the interface and in every explanation.
- **Accessible.** Every change is checked in the browser against WCAG 2.2 A and AA rules, in light and dark themes, on desktop and on phones; manual reviews are pending.

Read the [design principles](docs/DESIGN-PRINCIPLES.md) and the [writing guide](docs/WRITING.md) for how SearchUnveil looks and speaks; the [architecture](docs/ARCHITECTURE.md), the [technical direction](docs/TECHNICAL-DIRECTION.md) and the [finding rules](docs/FINDINGS.md) for how it works; and [SEO](docs/SEO.md) for what its own site publishes for search engines, AI assistants and link previews.

## Where the project stands

| Part | Where it stands |
| :--- | :--- |
| Search Console analysis | **Early preview**, online and in this repository |
| Page and site review, with SearchUnveil Analyst | **Early preview**, online and in this repository. Reviews by address run on the server version |
| AI mention log | **Early preview**, online and in this repository |
| AI visibility check: are you cited in AI answers? | **Built and tested, not offered yet**. It asks the four AIs from our own server, so you need no account with them; it counts questions against the plans below and the free trial; and it reports by AI and by question, with changes from one check to the next and CSV and PDF downloads. Before a check starts, you see how many questions it will use. It has been tested without real AI calls ([how it works](docs/AI-VISIBILITY.md)) |
| SearchUnveil skill for AI assistants | **Draft** in this repository: an add-on that lets an AI assistant such as Claude Code run SearchUnveil's page reviews, Search Console analysis and AI visibility check for you ([SKILL.md](apps/skill/skill/SKILL.md)). Its AI visibility check is planned to move to our server |
| Found by search engines and AI assistants | **In place**: a page in each language with its words already in the HTML, structured data, a sitemap and `llms.txt` ([SEO](docs/SEO.md)) |
| Accessibility, language, and security checks | **Automated checks on every change**; manual and native-language reviews pending |
| Public release | Planned between late November and late December 2026 |

This roadmap can change. We plan the first release between late November and late December 2026, but the date is not fixed. The [architecture](docs/ARCHITECTURE.md#release-gates-where-the-prototype-stands) lists where the prototype stands against each release gate.

## Planned pricing

SearchUnveil is planned as four monthly plans, with a 14-day free trial for each person. The plans limit only the AI visibility check: page reviews and Search Console analysis use no AI service, are unlimited on every plan and count against no quota. Nothing is sold yet, and prices and quotas can still change.

| | Starter | Pro | Agency | Unlimited |
| :--- | :--- | :--- | :--- | :--- |
| Price a month | $10 | $29 | $75 | $1,149 |
| AI visibility questions a month | 25 | 75 | 200 | No monthly limit |
| AI visibility questions a day, at most | 10 | 25 | 100 | 100 |
| Choose the model for each AI | Yes | Yes | Yes | Yes |
| Sites followed | 1 | 3 | 10 | No limit |
| History kept | 1 month | 3 months | 12 months | 24 months |
| Weekly tracking | No | No | Yes | Yes |
| PDF and CSV reports | No | Yes | Yes | Yes |

- **A question** counts once, however many AIs it is asked of. One question asked of OpenAI, Claude, Gemini and Perplexity is one question, and each AI answers it with one model. Each repeat counts as another question: 10 questions asked twice are 20.
- **Questions a day:** a day holds one typical check: 10 questions on Starter, 25 on Pro (the most one check can hold when it asks all four AIs), and 100 on Agency and Unlimited. So a month lasts at least a few days, and a leaked license key or a runaway script can't use it up at once. On Unlimited, it is the only limit.
- **Full checks** search the web and check the sources. **Basic checks** answer without web search. Both use the plan's questions.
- **Models:** on every plan, you choose the model each AI answers with.
- **The free trial** lasts 14 days from the day you start it. Page reviews and Search Console analysis are unlimited during the trial. The AI visibility check includes one free question, asked of every AI with its standard model. Models can't be chosen during the trial, and basic checks come with the plans.
- **One trial per person.** The free trial is given once per person and payment method, and not again to another account of the same person.
- **No other fees.** The checks run on our server with our own keys for the AI services, so you need no API key and pay nothing per question.
- **Before every check**, you see how many questions it will use and how many you have left. Nothing is asked until you agree.
- **A question no AI could answer** is not counted.

## Try it

**Online.** Open the early preview at [searchunveil-seo.onrender.com](https://searchunveil-seo.onrender.com), then choose **Try sample data** on the Search Console page, or enter one of your pages' addresses on the Page review page. It opens in your browser's language, and you can switch to any of the seven.

**On your computer.** Every review happens in your browser, and your files are never uploaded. Files of any size work: archives are read from their table of contents, and only what an analysis needs is read. You need [Node.js](https://nodejs.org/) 22.22 or later.

```sh
npm ci
npm run dev
```

Open the address it prints, then choose **Try sample data** on the Search Console page. The sample is fictional data for example.com. The [development guide](docs/DEVELOPMENT.md) covers tests and the production build.

To share the prototype as a single file, run `npm run build:standalone`. It writes `apps/web/dist-standalone/searchunveil.html`, which opens in any current browser without a server or a network connection.

To review pages by typing only their address, run the server version. It needs no API key:

```sh
npm run serve   # then open http://127.0.0.1:8787
```

The server downloads the page you name and its robots.txt, and keeps nothing; the review and SearchUnveil Analyst's plan run in your browser. To put it online, any host that runs a Dockerfile will do, or Docker on your own machine:

```sh
docker build -t searchunveil .
docker run -p 8080:8080 searchunveil   # then open http://localhost:8080
```

The [development guide](docs/DEVELOPMENT.md#put-it-online) lists the settings.

AI assistants can read a plain summary of SearchUnveil at [`/llms.txt`](https://searchunveil-seo.onrender.com/llms.txt). To use SearchUnveil inside an AI assistant such as Claude Code, build the skill:

```sh
npm run build:skill   # writes apps/skill/dist/searchunveil-skill.zip
```

The ZIP holds `SKILL.md`, its reference and one command-line file that runs on Node.js 20 or later, with nothing to install. The [development guide](docs/DEVELOPMENT.md#build-the-skill-package) explains what it contains.

## Follow along

This repository is the public home for SearchUnveil's development.

**[Follow the repository](https://github.com/atelanceofficial/searchunveil-seo)** to watch progress, or **[share an idea](https://github.com/atelanceofficial/searchunveil-seo/issues/new)** through GitHub Issues.

Please do not include passwords, API keys, or private website information in a public issue.

## Availability and license

SearchUnveil has **no public release** yet. The online preview and the code in this repository are an early prototype for development and review, not a product to rely on.

This repository does not currently include a software license. Public access does **not** mean the code is offered under an open source license. Usage and contribution terms will be clarified before a wider code release.

---

<p align="center"><strong>SearchUnveil</strong> · Built by Atelance</p>
<p align="center"><em>See how your website gets found.</em></p>

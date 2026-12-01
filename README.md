**English** · [Türkçe](README.tr.md)

# SearchUnveil

Shows, in plain words, how your website is found in Google Search and in the answers of AI assistants.

*In development, a project by Atelance. Try the early preview at [searchunveil-seo.onrender.com](https://searchunveil-seo.onrender.com).*

<picture>
  <source media="(max-width: 720px) and (prefers-reduced-motion: reduce)" srcset="assets/searchunveil-cover-mobile-still.png">
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/searchunveil-cover-still.png">
  <source media="(max-width: 720px)" srcset="assets/searchunveil-cover-mobile.png">
  <img src="assets/searchunveil-cover.png" width="100%" alt="SearchUnveil in gold on a dark background, with fine curved lines engraved inside each letter.">
</picture>

[View the still cover](assets/searchunveil-cover-still.png)

## What SearchUnveil does

- **Understand your Google Search data.** Google Search Console is Google’s free tool that shows how your site does in Google Search. Download your data from it as a ZIP or CSV file and open it in SearchUnveil. You see how often your site appeared in Google and how many clicks it got in the last four weeks, compared with the four before; what may explain the change; and which searches and pages could earn more clicks.
- **Review a page.** Enter a page’s address, paste its code, or open a ZIP of your whole site. You see what makes the page hard to find in search or hard to use, from the title and description people see in Google to its headings, image descriptions and link names, each with its evidence and the steps to fix it. Then the fixes are put in order, and clearer titles and descriptions are suggested.
- **See whether AI assistants mention you** *(opens with the plans)*. Write the questions your customers might ask an AI assistant, such as “best running shoes for beginners”. SearchUnveil asks them of OpenAI, Google Gemini, Anthropic Claude and Perplexity, and shows how often the answers name your brand or link to your site, next to your competitors. The results are approximate: answers vary from one day and one person to the next.
- **Keep a record of AI answers that mention you.** When you see an AI assistant such as ChatGPT, Gemini or Perplexity mention your site or link to it in an answer, note it here: which assistant, the date, what was asked and which of your pages it linked to. Add a link to the answer and a note of your own if you like. SearchUnveil sums your entries up by assistant, month and page; they stay in your browser, and you can download them.

Your files stay on your device: Search Console files, pasted code and HTML files are read in your browser. When you review a page by its address, SearchUnveil’s server downloads that public page for you and keeps nothing. There are no cookies, analytics or trackers.

### Example

Open the sample Search Console data, and its first finding reads:

> **Your pages appeared in search more often, but clicks stayed about the same.**

Beside it are the numbers it rests on, what may explain it, and what to check next. The sample is fictional data for example.com.

## Planned pricing

Four monthly plans are planned, with a 14-day free trial once per person. The plans limit only the AI visibility check: page reviews and Search Console analysis are unlimited on every plan and count against no quota. Nothing is sold yet, and prices and quotas can still change.

| | Starter | Pro | Agency | Unlimited |
| :--- | :--- | :--- | :--- | :--- |
| Price a month | $10 | $29 | $75 | $1,149 |
| AI visibility questions a month | 25 | 75 | 200 | No monthly limit |
| Questions a day, at most | 10 | 25 | 100 | 100 |
| Choose each AI’s model | Yes | Yes | Yes | Yes |
| Sites followed | 1 | 3 | 10 | No limit |
| History kept | 1 month | 3 months | 12 months | 24 months |
| Weekly tracking | No | No | Yes | Yes |
| PDF and CSV reports | No | Yes | Yes | Yes |

- **A question** counts once, however many AIs it is asked of: one question asked of OpenAI, Claude, Gemini and Perplexity is one question.
- **The free trial** lasts 14 days from the day you start it, once per person and payment method. During the trial, page reviews and Search Console analysis are unlimited, and the AI visibility check includes one free question, which every AI answers with its standard model.
- **No other fees:** the checks run on our own server with our own keys for the AI services, so you need no API key and pay nothing per question.
- **Before every check**, you see how many questions it will use and how many you have left; nothing is asked until you agree.

## Project details

The first public release is planned between late November and late December 2026; the date is not fixed. The interface and every explanation come in seven languages: English, Turkish, German, Spanish, French, Arabic and Simplified Chinese. Read the [technical plan](docs/TECHNICAL-DIRECTION.md) and [design principles](docs/DESIGN-PRINCIPLES.md).

Have a question or an idea? [Open an issue](https://github.com/atelanceofficial/searchunveil-seo/issues).

This repository has no software license yet. Atelance plans to publish usage and contribution terms before releasing the code more widely.

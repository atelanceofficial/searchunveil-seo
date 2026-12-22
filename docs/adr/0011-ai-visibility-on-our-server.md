# 0011. AI visibility checks on our own server, with plans and quotas

**Status:** Proposed · **Date:** 2026-11-27 · **Amends:** [0001](0001-local-first-processing.md), [0007](0007-no-api-keys.md), [0009](0009-ai-visibility-check.md), [0010](0010-skill-package.md)

## Context

[ADR 0009](0009-ai-visibility-check.md) built the engine of the AI visibility check. Asking the AI engines was left to a swappable provider. Its cost notice speaks of money, because the provider was expected to bill people itself, through a marketplace balance or their own accounts.

The owner has decided otherwise:

- **Who pays.** Checks run with SearchUnveil's own API keys, on its own server. People pay a monthly subscription, never a fee per question, and never need an API key.
- **Official APIs only.** Automating or scraping the ChatGPT, Claude or Perplexity apps would break their terms.
- **Order of providers.** Perplexity comes first, since its answers come with their sources. OpenAI with web search, Claude with web search and Gemini with Google Search grounding follow.
- **No AI Overviews.** A grounded Gemini answer is not Google AI Overviews and is never labelled as one. AI Overviews has no official API.

Perplexity ended support for Sonar Chat Completions on 27 September 2026. Its Agent API (`POST /v1/responses`, in the OpenAI Responses format) took over, and Sonar models are still named there.

## Decision

1. **Keys stay on the server.** `OPENROUTER_API_KEY` (or `PERPLEXITY_API_KEY` alone) lives only in the server's environment. They are never sent to the browser, the skill or the repository.
2. **Two levels.**
   - **Full checks** search the web, and their sources are checked. They count against the plan's monthly quota and its fair-use limit each day.
   - **Basic checks** answer from what the model learned, without web search, and the report says so. They use the same questions as full checks, and are not part of the free trial.

   This first phase offers full checks with Perplexity.
3. **Quotas count questions.** A question counts once, however many AIs it is asked of: 10 questions asked of 4 AIs are 10 questions. So a check asks each AI with one model: two models of one AI would be two answers for one question. Each repeat is another question. An earlier draft counted each AI's answer separately (40 for that example); that made the plans hard to understand, and was dropped.
4. **Four plans and a trial.** They are defined once, in `packages/core/src/pricing.ts`, and a server can override any of them with `PRICING_FILE`.

   | | Starter | Pro | Agency | Unlimited |
   | :--- | :--- | :--- | :--- | :--- |
   | Price a month | $10 | $29 | $75 | $1,149 |
   | Full-check questions a month | 25 | 75 | 200 | No monthly limit |
   | Questions a day, at most | 10 | 25 | 100 | 100 |
   | Choose the model for each AI | Yes | Yes | Yes | Yes |
   | Sites followed | 1 | 3 | 10 | No limit |
   | History kept | 1 month | 3 months | 12 months | 24 months |
   | Weekly tracking | No | No | Yes | Yes |
   | PDF and CSV reports | No | Yes | Yes | Yes |
   | When the quota runs out | Pro or Agency | Agency or Unlimited | Unlimited, or an extra pack | Wait for the next day |

   **Prices are set for the worst case,** not the usual one: every question of the plan used, each AI answering with the most expensive model the server offers and the longest answer it allows, every search billed. Even then a plan leaves a profit after the payment provider's fees. The server therefore offers only the models in its catalogue (point 13), each with a cap on its answer and its searches, enforced at start-up, and a model is added only after the prices are checked against it. Basic checks share the plan's questions for the same reason.

   Every plan has a limit of questions a day, never more than its month, and a day holds one typical check: 10 questions on Starter, the usual size of a check; 25 on Pro, the most one check can hold when it asks all four AIs; 100 on Agency and Unlimited. So a month lasts at least three days on Starter and Pro, and a leaked key or a runaway script can't use it up at once. The daily limit is also what bounds Unlimited, since a plan with no limit at all would leave the cost of one subscriber unbounded. "Unlimited" is always shown with its daily limit. An earlier draft gave every plan 100 a day, more than Starter's and Pro's months, which read as a contradiction; the next let their whole month go in one day, which also let a leaked key take it all. The upgrade options name each plan's day as well as its month.

   The trial is per person: 14 days from its own start, with unlimited page reviews and Search Console analysis and one full-check question, asked of every AI with its standard model, the least costly the server offers. Models can't be chosen on the trial, and basic checks are not part of it; the notice says both come with the plans. It is given once per person and payment method, and not again to another account of the same person, and the notice says so. The payment provider checks the payment method (phase 5); there is no device fingerprinting. All trials together have a daily budget of 100 questions, a ceiling on their cost: a total for everyone on the trial, not a limit per person. When it is used up, the next person on the trial is told why before agreeing to anything, that their question is kept, and when they can ask it, in their own time zone. Launch offers, if any, are price campaigns, not bigger trials.
5. **No check starts without enough quota.** The person sees how many questions the check uses and how many are left. When that is not enough, nothing is called. The person sees the ways to make the check fit: fewer questions or fewer repeats, a bigger plan, or waiting for the quota to renew. Quotas renew on the first day of each month, in UTC.
6. **The server sets questions aside before any call.** It reserves a check's questions and calls before calling anything, so two checks at once can't overspend. It then gives back what the check did not use. A question counts when at least one AI answered it; a question no AI answered is not counted, and a check never counts more than the person agreed to.
7. **Answers are cached for 24 hours.** The key is the normalized question, the AI and its model, the country, the language, the level and which repeat it is. The site is not part of the key. Estimates and answers are both scoped to the subscriber. Matching a different site in that account can still reuse a result. A setting decides whether reused answers count against the quota; by default they don't. The cache is in memory for now, and its keys are hashed.
8. **Every request needs a license key.** Each subscriber has one, and the server keeps only its SHA-256 hash. The skill's files can be copied, so no request is answered without a valid key.
9. **Protection against abuse.**
   - Rate limits per address and per subscriber.
   - A daily limit on calls to the AI services for the whole server, and each plan's fair-use limit of questions a day.
   - A daily budget of free-trial questions, for all trials together.
   - A largest check, in calls.
   - An emergency switch, `AI_CALLS_DISABLED`, that stops every AI call.
   - Spending limits set in each provider's own console.
10. **Privacy.** Only the question goes to an AI service, with the country, the language and the model. The person's site and brand are never sent. Through OpenRouter, providers that keep or train on data are excluded; Perplexity's own API is asked not to store the response.

    The server keeps subscribers, usage counts, daily totals and the 24-hour cache. It keeps no log of questions and returns the check's record without keeping a copy.
11. **The notice counts questions.** "This check will use 10 questions. You have 15 questions left this month. Do you want to continue?", in seven languages. The money notices remain for providers that people pay themselves.
12. **Results stay approximate**, as before.
13. **One key, through OpenRouter.** The four AIs are asked through OpenRouter with one key, one balance and one spending limit, rather than four accounts with four keys and four balances. The answers still come from each company's official API, with its own web search: requests may go only to the providers that run that search, with no fallback to another engine, and Perplexity, which searches by itself, gets no added search tool. The models offered are listed in one catalogue, and the plans are priced for its worst case.

## How this changes earlier decisions

- **[0001](0001-local-first-processing.md):** For this one feature, data leaves the person's device: their questions go to SearchUnveil's server, and from there to AI services. Their sites, brands and results do not. Results come back to the browser. The person can save up to ten reports and separately choose to store a license key. Both choices start off. Local records can be removed under **Your data**. The separate live search page has its own [data flow](../AI-VISIBILITY.md#live-web-search).
- **[0007](0007-no-api-keys.md):** People still never need an API key, and page reviews need none at all. The server now holds keys for the AI services in its environment, and it checks subscribers' license keys.
- **[0009](0009-ai-visibility-check.md):** The provider is SearchUnveil's server, combining one provider per AI service. The question notice replaces the money notice for these checks.
- **[0010](0010-skill-package.md):** In the skill, the assistant now asks AI engines through a marketplace's tools. That part will call these endpoints instead, which is planned as phase 4. Until then the skill package remains a draft.

## Consequences

- **We carry the cost of every question.** The prices cover the worst case, so a plan earns more than it can cost; usual use costs far less. OpenRouter reports each call's cost, and the server adds these up by day for the operator. One approved test question for each AI measures the real cost before use.
- **OpenRouter sits between us and the AIs.** It sees the questions (never sites or brands), charges a fee on credits, and is a single point of failure: when it is down, all four AIs are. The direct Perplexity provider remains, for Perplexity alone without OpenRouter.
- **One server process for now.** The store is a JSON file, so running more than one process needs a database. Free hosts often lose their disk on every deploy; the store needs a persistent one.
- **Not built yet.** History kept per plan, the limit on sites followed, weekly tracking, extra packs, payments, and the check that a payment method gets the trial only once.
- **More to protect.** The server now holds secrets and personal usage counts: its keys, its store and its logs need the same care as any service that bills people.

---

Return to the [decision records](README.md).

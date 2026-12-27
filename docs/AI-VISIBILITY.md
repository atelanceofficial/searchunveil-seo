# AI visibility check

This page is for anyone who wants to know whether AI assistants mention their site. It explains how SearchUnveil reads an answer: does it link to your site, name you without a link, or leave you out?

**Try it locally.** Open **Quick start → Browser → Try the AI answer check** or go to `#ai-check`. Four fictional replies include three mentions of Atlas Outdoor and two links to its site. Remove either link. The same analyzer that reads pasted replies now finds three mentions and one link. Restore it to repeat the test. This exercise never requests an AI answer, consumes quota or creates a saved record.

**Check a real answer.** Choose **Analyze my own replies** and enter your site. Select the assistant that answered. If you need a question, open **Need an answer to check?** and edit the example. Copy the question and open the assistant. You decide what to send. Return with the full response and its links, paste it and choose **Analyze replies**. Opening an assistant sends no prompt or site data in the link. If the clipboard also contains a formatted answer, the app can suggest missing link destinations. Review and add them before analyzing. Without your confirmation, only the plain text counts.

**Ask multiple assistants.** The server build checks availability before showing license entry. It requires [a configured provider](DEVELOPMENT.md#ai-visibility-check-on-the-server) and a license with remaining quota. If the service is unavailable, you can use the local form or retry. A server returning `503 not-configured` has no active provider. Keep provider credentials on the server. The browser-only builds make no API requests. The provider integrations are tested with recorded responses. The [roadmap](#roadmap) lists the remaining launch work.

[ADR 0009](adr/0009-ai-visibility-check.md) and [ADR 0011](adr/0011-ai-visibility-on-our-server.md) record the decisions.

## Live web search

On the web, choose **Live AI search** on the cover or in **Quick start → Browser**. Enter a question and choose **Search live**, or tap **Try this search** to run the example immediately. There is no sign-in or API key for this search.

The browser calls [Exa’s search tool](https://exa.ai/docs/reference/exa-mcp) when you submit. [Exa](https://exa.ai/docs/reference/how-exa-works) retrieves relevant web pages. SearchUnveil selects complete sentences from the returned highlights and links each short answer to its source. If the excerpts do not contain a usable answer, inspect the listed pages directly. Check original sources for context and freshness.

- The live page sends the question, a fixed instruction for the selected language and a request for up to six results. As with any direct web request, Exa sees network information such as the visitor’s IP address. [Exa’s privacy policy](https://exa.ai/privacy-policy) describes use of queries for model training. Leave private data out of the question. Local checks stop some common contact details and tokens before transmission. They cannot catch all personal or confidential data.
- **Check my site and brand** runs in the browser. A site match uses the host or a subdomain. The separate brand count covers visible titles and quoted excerpts. Each matching result counts once per measure. Editing either field needs no new request. These results tell you what Exa found for this question. They cannot establish what any individual assistant cited.
- The browser keeps the result in memory. **Copy results** includes the question, evidence and public source links. The local site and brand fields are excluded.
- The preview uses Exa’s documented keyless access, subject to free rate limits. There is no background search, automatic retry or paid fallback. Cancel stops waiting in the browser. It cannot undo a request already received by Exa. For public, high-volume service, arrange provider access before scaling and keep any private credentials on a server.
- The standalone HTML remains offline. The separate four-assistant workflow below still uses the configured provider and its own quotas.

## Start locally

Paste one answer per assistant to the same question. The browser can compare ChatGPT, Claude, Gemini and Perplexity without sending a prompt. The command `visibility inspect --site example.com --brand "Example Outdoor" --answers reply.txt` reads one saved text file.

- An explicit HTTP or HTTPS link to your site counts as a link. A name or bare domain alone counts as a mention. A link in copied prose does not prove that a model consulted the page.
- Repeated paths are counted once per answer. Query strings and fragments are removed from the displayed links. Only the host is shown for another site. Links are never fetched. A brand buried in the path or query of an unrelated address does not count.
- You can download a summary without the raw replies. Opening a draft in the mention log lets you verify the date, assistant and source before saving. Nothing is saved to that log automatically.
- You can also open one or two saved SearchUnveil JSON checks, up to 8 MiB each, in the browser. They are read in memory. See [how the comparison works](#saving-checks-and-following-them-over-time).

## What the person gives

| Input | Example | Notes |
| :--- | :--- | :--- |
| Their site | `ornekspor.com` | Written any way: `https://www.ornekspor.com/` is the same site. |
| Their brand name | Örnek Spor | Optional. Answers sometimes name a brand without linking to it. Other spellings can be added as aliases. |
| Questions | "en iyi koşu ayakkabısı" | 1 to 50, as people would ask them. Repeated questions are dropped. |
| Competitors | `rakip.com.tr`, Rakip | Optional, up to 5. They cost nothing: no call is made for them. |
| AI engines | Perplexity | Chosen from what the server offers, one model for each AI. Each AI's standard model, its least costly, is chosen by default; on the free trial it is the only one. |
| Repeats | 1 | 1 to 5 times per question and AI. Answers vary, so repeats turn results into rates. Each repeat is another question. |
| Country and language | `TR`, `tr` | Answers change with both. Ask as the site's audience would. |

## On SearchUnveil's server

A configured server holds the provider credentials. Users supply a SearchUnveil license key. The plan calculator previews proposed monthly prices. Subscriptions are not yet on sale.

### Two levels

| Level | What the AIs do | Counts against |
| :--- | :--- | :--- |
| **Full check** | Search the web; the answers' sources are checked. | The plan's monthly quota, and its fair-use limit each day. |
| **Basic check** | Answer from what the model learned, without web search. This shows whether it knows the brand at all. The report says that sources were not checked. | The same questions as full checks. Not part of the free trial. |

The server asks Perplexity, OpenAI, Claude and Gemini through OpenRouter. Basic checks are offered by OpenAI, Claude and Gemini; Perplexity always searches the web. A Gemini answer grounded in Google Search is not Google AI Overviews and is never labelled as one. AI Overviews has no official API.

### Plans and quotas

Quotas count **questions**. A question counts once, however many AIs it is asked of: 10 questions asked of 4 AIs are 10 questions. Each AI is asked with one model, since a question counts once. Each repeat is another question: 10 questions asked twice are 20. The plans are planned as follows, defined in one place (`packages/core/src/pricing.ts`). A server can change any of them with `PRICING_FILE`, without a change of code.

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
| When the quota runs out | Pro or Agency | Agency or Unlimited | Unlimited, or an extra pack of questions | Wait for the next day |

- **Prices are set for the worst case:** every question of the plan used, each AI answering with the most expensive model the server offers and the longest answer it allows, every search billed. Even then a plan leaves a profit after the payment provider's fees. The server offers only the models in [its catalogue](#through-openrouter-the-four-ais-with-one-key), each with a cap on its answer and its searches, so the worst case is bounded. A new model is added only after the prices are checked against it.
- **Questions a day:** each plan sets how many questions a subscriber may ask in a UTC day (`dailyQuestions`), never more than its month. A day holds one typical check: 10 questions on Starter, the usual size of a check; 25 on Pro, the most one check can hold when it asks all four AIs; 100 on Agency and Unlimited. So a month lasts at least three days on Starter and Pro, and two on Agency: a leaked license key or a runaway script can't use it up at once. On Unlimited, which has no monthly limit, the day is what bounds the cost. A server's pricing can't put a day above its month: the smaller of the two is the day's limit. When today's limit leaves fewer questions than the month, today's is the one that counts, and the notice and the page say what it leaves.
- **Free trial:** per person, 14 days from its own start. Page reviews and Search Console analysis are unlimited; the AI visibility check includes one full-check question, asked of every AI with its standard model. Models can't be chosen on the trial, and basic checks are not part of it: both come with the plans, and the notice says so. The trial is given once per person and payment method, and not again to another account of the same person; the notice says so before the trial's check. The payment method is checked by the payment provider, planned in phase 5. No device fingerprinting is used.
- **Daily trial budget:** all free trials together may use 100 questions a UTC day (`VISIBILITY_TRIAL_DAILY_QUESTIONS`), a ceiling on what free trials can cost. It is a total for everyone on the trial, not a limit per person. Plans are not held back by it. When today's budget is used up, the next person on the trial is told before agreeing to anything, as shown below. Their free question is not spent, and they can ask it when the budget renews at midnight UTC.
- **Basic checks** use the same questions as full checks, a month and a day, and are not part of the free trial. A free allowance of their own would leave the worst case of the smallest plan unbounded.
- **Launch offers**, if any, are price campaigns on the plans, not longer or bigger trials.

**How a quota is kept.**

- **Before anything is called:** `estimateQuestions` (`quota.ts`) counts the questions and compares them with what the month and today leave.
- **When the quota is enough:** `quotaNotice` shows the count and asks the person.
- **When it is not:** the check does not start, and nothing is called. The notice says why and offers ways to make the check fit: fewer questions or fewer repeats, a bigger plan, or waiting until the quota renews. Choosing fewer AIs does not help, since a question counts once. When today's fair-use limit is what stops the check, neither a pack nor a plan with the same daily limit helps: the notice offers fewer questions, or waiting until the limit renews at midnight UTC, shown in the person's own time zone.
- **Renewal:** monthly quotas renew on the first day of each month, in UTC. The trial's quota does not renew; the trial ends.
- **On the server:** a check's questions and calls are set aside before any AI is called, so two checks at once can't overspend. Whatever the check did not use is given back. A question counts when at least one AI answered it; a question no AI answered is not counted, and a check never counts more questions than the person agreed to.

In English, the notice reads:

> This check will use 10 questions. You have 15 questions left this month. Do you want to continue?

In Turkish:

> Bu kontrol 10 soru kullanacak. Bu ay 15 soru hakkınız kaldı. Devam etmek istiyor musunuz?

When the quota is not enough:

> This check will use 10 questions. You have 5 questions left this month. That's more than you have left, so the check can't start. You can: Ask 5 questions at most · Move to Pro: 75 questions a month, up to 25 a day · Move to Agency: 200 questions a month, up to 100 a day · Wait until Dec 1, 2026, when your questions renew

On Unlimited:

> This check will use 10 questions. Your plan has no monthly limit. You can ask 85 more questions today, out of 100 questions a day. Do you want to continue?

On the free trial, the notice adds:

> The free trial includes one question, asked of every AI. It is given once per person and payment method, and not again to another account of the same person. On the free trial, each AI answers with its standard model, and models can't be chosen. When you buy a plan, you can choose the model for each AI.

A check on the trial that chooses a model doesn't start, and says why:

> Models can't be chosen on the free trial, so this check can't start with the model you chose. Leave the model choice out, and each AI answers with its standard model. When you buy a plan, you can choose the model for each AI.

On any plan, a check that chooses two models of one AI is refused: "Choose one model for each AI: a question counts once, so each AI answers it once."

When today's trial budget is used up, the person reads why they can't ask, that their question is kept, and when they can ask it, in their own time zone. In English, read in Istanbul, where the UTC day starts at 03:00:

> You can't ask your free question right now, because today's free trial questions are used up. To keep the free trial open to everyone, we set aside a limited number of questions each day, shared by all free trials. Nothing is wrong with your account. Your free question hasn't been used, and it's kept for you. You can ask it from Nov 28, 2026, 3:00 AM. You can keep using page review and Search Console analysis. Plans aren't affected by this limit, so with a plan you can check right away.

In Turkish:

> Ücretsiz sorunuzu şu anda soramazsınız, çünkü ücretsiz denemelerin bugünkü kontenjanı doldu. Ücretsiz denemeyi herkese sunabilmek için her gün tüm denemelere ortak, sınırlı sayıda soru ayırıyoruz. Hesabınızda bir sorun yok. Ücretsiz sorunuz kullanılmadı, sizin için saklanıyor. 28 Kas 2026 03:00 itibarıyla sorabilirsiniz. Sayfa incelemesini ve Search Console analizini kullanmaya devam edebilirsiniz. Paketler bu sınırdan etkilenmez; bir paketle hemen kontrol yapabilirsiniz.

When the person's trial ends before the budget renews, the middle sentences say so instead: "Your free trial ends on {time}, before new trial questions are added. So your free question can no longer be asked during the trial." A trial on its last day can't skip the budget: otherwise accounts left unused until their last day would get around it.

The other two daily limits explain themselves the same way, each followed by when the person can check again, in their own time zone ("You can check again from Nov 28, 2026, 3:00 AM."):

- **The account's daily limit:** "You can't run this check right now, because your account has reached today's limit on AI checks. Every account has a daily limit, so that a leaked license key or a runaway script can't use up your questions in a single day. Nothing has been taken from your questions."
- **The server's daily limit:** "You can't run this check right now, because today's AI capacity for all SearchUnveil users is used up. This limit keeps the service's costs in check. Nothing is wrong with your account, and nothing has been taken from your questions."

Every daily limit is checked when the check is estimated, so the person reads why before agreeing to anything, and again when the check starts.

Every message is written in all seven languages.

### Answers kept for 24 hours

An answer depends on the question, the AI and its model, the country and the language, and not on whose site is checked against it.

- **What makes the key:** `answerCacheKey` (`cache.ts`) builds it from the normalized question (case, accents, punctuation and spacing ignored), the AI and model, the country, the language, the level, and which repeat it is. Repeats exist because answers vary, so a second asking reuses an earlier second asking, never the first.
- **Who it serves:** each subscriber has a separate scope for estimates and checks. Only a repeat within that account can reuse an answer. The server applies the account boundary before looking up the hashed key.
- **Counting:** whether reused answers count against the quota is a setting, `cachedAnswersCount`. They don't count by default.
- **Where it lives:** in server memory with hashed keys. An expiry timer also clears idle entries. Restarting clears all entries.

### License keys

Each subscriber has a license key, `su_…`, shown once when it is created. The server keeps only its SHA-256 hash and checks it on every request. The skill's files can be copied, so no request is answered without a valid key.

### Endpoints

| Endpoint | What it does |
| :--- | :--- |
| `GET /api/visibility/engines` | The AI engines and models offered, the levels they answer at, and the defaults. |
| `GET /api/visibility/quota` | The subscriber's plan or trial, and for each level the limit (`null` for no monthly limit), what is used, what is left, and whether the level is included. For full checks on a plan, also today's fair-use limit, what today used and what it leaves. |
| `POST /api/visibility/estimate` | `{plan, level?}`: the questions the check uses, the calls it may make, how many questions every chosen AI answered in the cache, what is left, the options and the notice as messages to translate. `dailyLimit` says when a daily limit stops the check (the account's, the server's, or on the free trial the budget all trials share), and the notice then says why instead. |
| `POST /api/visibility/check` | `{plan, level?, agreedQuestions}`: runs the check and returns its record, with the questions counted and what is left. |
| `POST /api/visibility/stop` | `{}`: stops the subscriber's running checks. No new call is made, the calls already made finish, and each check still answers with the record of what it asked, marked as stopped. Only questions some AI answered count. |

Every request needs `Authorization: Bearer <license key>`. The endpoints keep the server's other protections: JSON only, a size limit, the same-origin rule and rate limits.

| Status | Meaning |
| :--- | :--- |
| 401 | No valid license key. |
| 400 | The plan is not valid (`invalid-plan`, with `errors`), it chooses two models of one AI (`one-model-per-ai`), or the check needs more calls than one run allows (`check-too-large`, with `max`). The estimate already says a check is too large, before anyone agrees to it. Naming no engines asks each AI's standard model; an empty list of engines is not valid. |
| 402 | The quota is not enough (`quota`), the trial has ended (`trial-ended`), the level is not part of the trial (`not-included`), or the trial chose a model (`model-choice-needs-plan`). The body carries the notice, and for the quota the estimate and its options. |
| 409 | The client agreed to fewer questions than the check counts. |
| 429 | A rate limit or a daily limit was reached. Today's fair-use limit (`daily-quota`) carries the estimate, its options and the notice. Another daily limit's body says which (`scope`: `trial`, `subscriber` or `server`), when it renews (`renews`), and the notice to show. `Retry-After` gives the seconds until the limit renews. This comes before any agreement is asked for. |
| 503 | The emergency switch is on, or no AI service is set up. |

### Through OpenRouter: the four AIs with one key

`OpenRouterProvider` (`apps/server/src/visibility/openrouter.ts`) asks Perplexity, OpenAI, Claude and Gemini through OpenRouter, with the server's one key (`OPENROUTER_API_KEY`). The answers come from each company's official API; OpenRouter passes the request on and bills it from one balance. Requests go to `POST https://openrouter.ai/api/v1/chat/completions`.

What is measured is what each AI answers with its own web search, so the request is built for that:

- **OpenAI, Claude and Gemini** get OpenRouter's web search tool with the `native` engine, which runs the AI's built-in search. Each request may go only to the providers that run that search (`provider.only`, no fallbacks): OpenAI's own endpoints, Anthropic's own, and Google AI Studio. Elsewhere, OpenRouter would quietly search with another engine, and the answer would no longer be that AI's.
- **Perplexity** searches by itself, so it gets no search tool, which would add another engine's search; only the country to search from.
- **Basic checks** send no search at all. Perplexity always searches, so it offers full checks only.
- **Only the question is sent,** with the country to search from. Providers that keep or train on data are excluded (`data_collection: deny`).
- **Each call is capped:** the answer's length (2,000 tokens, any thinking included, with little thinking asked for), Claude's searches (2 for its standard model, 1 for the other; other AIs have no such setting), and the tool loop's cost (`stop_server_tools_when`, `OPENROUTER_MAX_COST_PER_CALL`). A call that costs more than that is reported to the operator.
- **Cost:** what OpenRouter reports a call cost (`usage.cost`) is added up by day for the operator and taken out of the record the subscriber gets.

For full checks, OpenRouter source parsing prefers URL citation annotations, then explicit citations, then numbered references to search results. Basic checks ignore source lists even when a saved file contains them.

The models that can be offered are listed in `OPENROUTER_MODELS`, each AI's standard model first. The first is the one a check starts with, and the only one on the free trial. The plans are priced for the worst case of these, so any other model stops the server from starting.

| AI | Standard model | The other model a plan can choose |
| :--- | :--- | :--- |
| Perplexity | `perplexity/sonar` | `perplexity/sonar-pro` |
| OpenAI | `openai/gpt-6-luna` | `openai/gpt-6.1-terra` |
| Claude | `anthropic/claude-haiku-5.5` | `anthropic/claude-sonnet-5.5` |
| Gemini | `google/gemini-3.8-flash` | `google/gemini-4-hydrogen` |

These are answers from the AIs' APIs, not from their consumer apps: an app may answer the same question with another model or other instructions. A Gemini answer is not Google AI Overviews and is never labelled as one.

One approved test question for each AI confirms the request and the reading of its answer before real use (see the [development guide](DEVELOPMENT.md#one-test-question-with-the-owners-approval)). Without `OPENROUTER_API_KEY`, the server can still ask Perplexity alone with its own key, as below.

### Perplexity directly

`PerplexityProvider` (`apps/server/src/visibility/perplexity.ts`) asks Perplexity's Agent API, `POST https://api.perplexity.ai/v1/responses`. That API took over from Sonar Chat Completions on 27 September 2026.

- **Request:** each one carries the model (`sonar` by default; `sonar-pro` can be chosen), the question, a `web_search` tool with the country (`user_location.country`), and the language (`language_preference`). It also carries `store: false`, so Perplexity does not keep the response. Nothing else is sent.
- **Answer:** the text comes from the response's `output_text` parts. Only results with numbered references in the answer, such as `[1, 3]` or `【2】`, count as sources. The parser uses result IDs when present. Without a numbered match it tries citation annotations, explicit citations and then referenced top-level results. Unreferenced search candidates are excluded.
- **Cost:** what Perplexity reports a call cost (`usage.cost.total_cost`) is added up by day for the operator. It is taken out of the record the subscriber gets.
- **Failures:**
  - 401 and 403 mean the server's key is not accepted.
  - 402 means the account's balance ran out.
  - 429 means too many requests.
  - 5xx means the service is unavailable.
  - A timeout is reported as such.

The field names follow the types in Perplexity's official SDK, `@perplexity-ai/perplexity_ai` 0.45.0, without depending on it. Its documentation could not be read from where this was written. One approved test query (see the [development guide](DEVELOPMENT.md#ai-visibility-check-on-the-server)) confirms the response's shape before real use.

### Protection against abuse and runaway costs

- **Rate limits:** per client address (60 requests a minute, before the key is checked) and per subscriber (6 checks a minute).
- **Daily limits:** 2,000 calls to the AI services for the whole server, configurable, and each plan's questions a day (never more than its month, and 100 at most), set in the pricing.
- **Daily trial budget:** 100 free-trial questions a day, for all trials together, configurable.
- **Largest check:** 100 calls (questions × AIs × repeats), so that a check finishes within one request.
- **Emergency switch:** `AI_CALLS_DISABLED=1` stops every AI call, even during a check.
- **Spending limits:** set in each provider's own console, as the [development guide](DEVELOPMENT.md#ai-visibility-check-on-the-server) describes.

### Privacy

- **Sent to an AI service:** the OpenRouter request contains the question and the selected model. Web searches also include the search country. The separate site and brand fields stay with SearchUnveil for matching. Anything typed into a question travels with it.
- **Kept by the server:** subscribers (with hashed keys), how many questions each used in each period, daily totals of calls and reported spending, and answers for 24 hours.
- **Not kept:** the server keeps no log of questions and no copy of the check's record. The record goes back to the subscriber.
- **Kept in the browser:** only the last ten checks explicitly saved in this browser. Remembering the license key is a separate choice, off by default. **Your data → Delete local data** clears both and checks whether removal succeeded.
- **The static dashboard** analyzes files locally. A separate [live page](#live-web-search) contacts Exa on request. [ADR 0011](adr/0011-ai-visibility-on-our-server.md) explains how this changes [ADR 0001](adr/0001-local-first-processing.md) for this one feature.

## How answers are read

Each answer has text and a list of sources. For each brand, an answer is one of:

| Result | Meaning |
| :--- | :--- |
| **Cited** | The site is among the answer's sources, at a given place (1 is the first source). |
| **Named, no link** | The text names the brand or writes its address, but the site is not a source. |
| **Not there** | Neither. |
| **No answer** | Every call for this question and engine failed. |

Matching rules (`match.ts`):

- **Sites:** compared by host without `www.`.
  - Subdomains belong to the site, and paths are ignored: `shop.example.com` is example.com.
  - Look-alikes do not match: `notexample.com` is not example.com.
  - International addresses match in either form: `örnek.com` is `xn--rnek-4qa.com`.
- **Names:** matched as whole words, ignoring case, accents and the Turkish dotted and dotless i.
  - "ÖRNEK SPOR", "Ornek Spor" and "örnek spor" are one name.
  - A name written together ("OrnekSpor") or split at its capitals matches too.
  - "Örnek" is not found in "Örnekler".
  - In scripts written without spaces, such as Chinese, a name is found anywhere in the text.
- **Addresses written in the text** count as naming the brand, e-mail addresses included.

## The report

`visibilityReport` turns a finished check into:

- a **question × engine table** for each brand, with how many answers cited it, named it or left it out, and its best and average place among the sources;
- **totals** for each brand, and totals by engine and by question, such as "You appear in 4 of 6 answers; Rakip appears in 5";
- the **sites cited instead**: the sites other than the brands that the answers cite most, counted once per answer;
- up to three **questions where other sites were cited** in a full check. A miss is a successful answer with at least one valid source and none on the tracked site. Each such answer counts once, including answers that mention the brand without citing it. The denominator is all successful answers to the question. The most frequent outside host is counted once per missed answer. Inspect the original reply before deciding to update your page.
- **calls**: planned, made, answered, reused from the last 24 hours, failed and cut off, with the reasons for failure;
- the check's **level**, so a basic check always says that the AIs did not search the web.

Every report is marked **approximate**. Answers fetched by a program can differ from what people see in the apps, and they change from day to day. A rate describes only these questions, engines and repeats. It is never a market-wide visibility score.

Commentary, such as why a competitor appears and what to add, is not part of the engine. Where the check runs inside an AI assistant, the assistant can write it from the report at no extra cost.

## Saving checks and following them over time

A check is kept as a **record**, a versioned JSON format (`searchunveil.ai-visibility`, version 1).

- **What it holds:** the plan, the level, the engines, and every answer as it came, marked when it was reused from the cache.
- **What is derived:** reports and trends are always worked out from the record and never stored in its place, so improved matching can read old checks again.
- **Reading one back:** `parseVisibilityRecord` refuses a file whose plan is damaged. It leaves out damaged or repeated answers, and says which.

`visibilityTrend` follows each brand from check to check, such as week by week. It compares checks only on what they share: the questions every check asked, and the AI products every check asked them of. Checks for another site, country, language or level than the latest one are left out and counted.

For **two files**, the browser and `visibility trend earlier.json later.json` also calculate a stricter comparison. The site, country, language, provider and check level must match. The start times must differ. The comparison uses the newer brand name and aliases to read both checks.

1. Match questions after Unicode and whitespace normalization, retaining case and accents. Require the same AI family and model, falling back to engine ID if no model is recorded.
2. Keep only question and model combinations with a fresh successful reply in each file. Failed, missing and cached answers are excluded.
3. Calculate the rate for each combination separately and average the rates with equal weight. An extra repeat of one question cannot give that question more influence.
4. Show up to three changes, ordered first by the absolute change in citation rate, then by presence. Basic checks compare presence only.

The result describes the shared sample. It can differ from totals that include repeated or cached answers, or from a longer historical series grouped by product.

## Who asks the questions

Asking is a separate, swappable part: an `AnswerProvider`.

```ts
interface AnswerProvider {
  id: string;
  label: string; // who answers and bills, as people know it
  currency: string; // ISO 4217, such as USD
  engines: AnswerEngine[]; // what it can ask: each with an AI product (family), a model and a price
  chargesFailedCalls: boolean;
  ask(request: AnswerRequest, signal: AbortSignal): Promise<Answer>;
}
```

On the server, `combineProviders` puts one provider per AI service behind a single one, and `cachingProvider` answers from the cache first. The runner treats every provider as untrusted:

- A rejection becomes a failed answer.
- A malformed answer becomes a failed answer.
- Text is cut to 100,000 characters and sources to 100 entries.
- Calls run a few at a time. Every question is asked once before any is repeated.
- Failed calls are recorded and never retried by the runner, since retrying costs money.
- Stopping lets no new call start and keeps every answer received so far.

### When people pay a provider themselves

Some providers bill people directly: a marketplace's paid tools, or their own account with an AI service. For those, the engine keeps the money-based notices.

- `estimateCost` and `costNotice` give the estimated cost and the notice, sentence by sentence.
- `actualCostNotice` says what the check actually cost.
- `trialNotice` warns at the start of a free trial that the trial does not cover those fees.
- `engineOptions` prices each model.
- `unavailableProducts` names the AI products that cannot be checked there.

An example in English:

> This check uses paid tools on {provider}. Estimated cost: 90 calls, about $0.468. This fee is not included in your SearchUnveil subscription or 14-day free trial and is charged to your {provider} balance. Failed calls are not charged. Do you want to continue?

## The screen

Every build includes [local answer analysis and saved reports](#start-locally). Hosted builds also include [live web search](#live-web-search). A configured server adds the multi-assistant comparison described below.

1. **The license key.** The person enters it and may choose to remember it on the device. The page shows the plan, what is left this month and today, and when a free trial ends.
2. **The check.** The site, the brand's name, the questions, competitors, the kind of check, the AIs to ask (with the model of each on a plan), the country, the language, and how many times each question is asked. On the free trial, each AI answers with its standard model, and the page says that models and basic checks come with the plans.
3. **What it uses, before anything is asked.** The page first checks the plan itself: the site's address, the questions, at least one AI, the country and the language. It lists every problem at once, in the person's language, and marks each field. Then "See what it uses" asks the server for the estimate and shows its notice; a check too large for one run is refused there, with how many questions fit. The fields are locked while the notice is shown. The check starts only with "Run the check", which sends the number of questions agreed to.
4. **Stopping.** "Stop" asks the server to make no new call. The answers already received are shown, and only their questions count.
5. **The report.** How often the brand appeared, by AI and by question, how competitors fared, which sites were cited instead, and how many answers came back, were reused or failed, and why they failed. It is always marked approximate.
6. **Downloads.** Every check as JSON. On plans with reports, also every answer as CSV and the report saved as PDF. The CSV has one row per call, with each brand's presence in that very answer, and cells a spreadsheet can't run as formulas. The PDF is the browser's own "save as PDF", with print styles that keep the report alone.
7. **Earlier checks and changes over time.** Choose **Save in this browser** after a check to keep it on this device. The history holds up to ten saved reports. If storage is unavailable, download the result instead. Once two checks of the same site, country and language can be compared, a table shows how each brand's presence changed, on the questions and AIs they share.
8. **Plans.** The four plans side by side, read from the same pricing the server enforces.

In the static and offline builds, `#tools/visibility` previews the four assistants. `#visibility` opens an interactive sample with ten fictional answers per assistant. Select a logo by touch, mouse or arrow key. Home and End select the first and last assistants. Expand the comparison to see all four together. The sample stays outside account history and never uses a provider, quota or subscription.

Use `#compare` for a second, independent demonstration. Two fictional reports, 28 days apart, each contain two questions and four assistants. Eight matching pairs give equal weight to each combination. Open a change to see the contributing replies side by side. Uploaded files replace the examples. Selecting a saved report or opening the demo does not put it into account history.

The comparison download includes the dates, sample size, rates and most changed questions, without the original answer text. It marks fictional results as examples. A viewer can expand the original text in the browser, where it is shown as plain text. A source label omits query strings and fragments. The original text may still contain personal information, so check it before sharing a screen or screenshot.

Both the sample and the report show the number of answers featuring the brand and the number citing its site. The first count includes the second. Unanswered requests are excluded. One segment represents one answer for up to twelve answers. A continuous bar represents larger sets. Basic checks omit the citation gauge.

The most cited page counts each path once per answer on the brand’s domain and subdomains. The display removes `www.`, query strings and fragments. When pages tie, the first one cited appears. These display labels are plain text. The original sources remain in the check file.

## The skill

The [SearchUnveil skill](../apps/skill/skill/SKILL.md) runs the check inside an AI assistant. Today the assistant asks the AI engines with the paid tools connected to it, and the skill's command line plans, prices and reports ([ADR 0010](adr/0010-skill-package.md)). Phase 4 moves it to the server's endpoints, behind one remote MCP server.

## Roadmap

1. **Phase 1, built:**
   - the server provider for Perplexity;
   - plans, quotas, the 24-hour cache, license keys;
   - the emergency switch and limits;
   - the question notice in seven languages.
2. **Phase 2, built:** OpenAI, Claude and Gemini through OpenRouter, each with its own web search, and basic checks without web search, all with one key. Still to do: one approved test question for each AI, to confirm the request, the reading of the answer and the real cost per question against the prices.
3. **Phase 3, built:** [the screen](#the-screen): the plan and what is left, the notice before a check, stopping, the report, CSV and PDF reports, earlier checks and changes over time.
4. **Phase 4:** one remote MCP server over the same endpoints, for the Claude directory, ChatGPT apps and Apify. Also a ZIP with SKILL.md at its root for Agensi, saying plainly how a check runs, which tools it calls and what the buyer gets.
5. **Phase 5:** payments and licenses. Each channel bills in its own way (a monthly card subscription, use-based billing, a store's own billing), so a central subscriber system will issue and revoke keys. The payment provider also checks that a payment method gets the free trial only once.

## What it does not do yet

- **Not yet tried for real.** The four AIs are built and tested against recorded responses; one approved test question for each confirms them before use.
- **Some plan features are not enforced yet:** history kept, sites followed, weekly tracking, extra packs.
- **Keys are given out by the operator** until payments are wired in.
- **One server process.** The subscriber store is a JSON file: more than one server process needs a database, and the store needs a disk that survives deploys.

---

**SearchUnveil · An Atelance project**  
Return to the [architecture](ARCHITECTURE.md) or the [project overview](../README.md).

# Design principles

> **Design direction · Work in progress**
>
> These principles guide SearchUnveil's identity and intended interface. The cover art in this repository is real; the product UI described below is not yet released.

## The idea

**Make complex information feel clear.**

A user should be able to understand what SearchUnveil is for, what a chart shows, and what to do next without reading a manual.

## What the experience should feel like

| Principle | What it means |
| :--- | :--- |
| **Clarity** | Use short sentences, familiar words, and descriptive headings. |
| **Calm confidence** | Prioritize useful information over decoration or loud claims. |
| **Visual order** | Make the most important action and finding easy to spot. |
| **Honest feedback** | Explain loading, errors, missing data, and uncertainty. |
| **Accessibility** | Never rely on color alone; support keyboard and screen reader users. |
| **Respect for attention** | Avoid unnecessary motion, popups, and crowded dashboards. What moves, moves slowly, can be paused, and stays still when less motion is asked for. |

## Visual direction

The cover uses the letter shapes and engraved lines of the original gold SearchUnveil wordmark. The outlines stay still while the pattern moves inside the letters. The phone layout gives the wordmark room to read at a glance. Both layouts show a still image when a reader prefers reduced motion. [Original animation](../assets/searchunveil-approved-wordmark.gif) · [Cover rendering script](../scripts/render_cover.py)

| Role | Reference tone | Hex |
| :--- | :--- | :--- |
| Dark canvas | Deep blue-black | `#0B1319` |
| Main text on dark | Soft ivory | `#F7F6F0` |
| Accent | Warm champagne | `#D6C49E` |
| Secondary detail | Mist green | `#A5D5CF` |

These are **brand references**, not final app color tokens. Interactive interface colors must be tested for contrast in every state. A good visual impression does not replace accessibility tests.

### How the prototype uses it

The interface is an observing instrument at night: the cover's deep blue-black, brass for what matters, mist green for data. In the light theme, pages sit on a warm ivory ground with white surfaces; the cover, the sample section, the headline finding and the footer stay night blue.

One family, Instrument Sans, sets every Latin word, using its width axis the way an editorial magazine uses its cuts. It is bundled with the app under the SIL Open Font License, so every device renders the same letters:

| Voice | Setting | Where |
| :--- | :--- | :--- |
| **Display** | Condensed (78–86% width), close-set, tighter as it grows | The home title, page and section titles, card titles and large figures. |
| **Emphasis** | Condensed italic in brass | The one word the home title turns on ("found", "bulunduğunu"), marked in each language's message. |
| **Text** | Full width, weight 430 | Everything people read: sentences, buttons, form fields, chart labels. |
| **Label** | 13 px capitals, spaced 0.1 em | Short names engraved like an instrument's scale: tool names, metric names, column headings. |
| **Code** | IBM Plex Mono | HTML, addresses and other values people may copy. |

Typography rules:

- Nothing people need to read is smaller than 13 pixels or lighter than the text weight. Spaced capitals are kept for short names; a sentence is never set in them.
- Every text colour reaches 4.5:1 against what is really behind it, including placeholders and unavailable buttons, which use quieter colours instead of transparency.
- The home title is sized to its own column, so whole phrases stay together on any screen.
- Figures in tables and readouts are tabular, so they line up; large figures are proportional.
- The page's ground, text colour and colour scheme sit outside the stylesheet's cascade layers. A page that wraps the app with its own reset, as the artifact preview does, therefore cannot turn text black on the dark theme; a browser test checks this.
- Arabic and Chinese keep their own system typefaces at every level, without condensed widths, negative spacing, capitals or italics; the home title's word stands out in brass alone.

| Element | Where it appears | What it is for |
| :--- | :--- | :--- |
| **Mark** | Header, footer, favicon | Three fine gold threads running together as one S, unbroken from end to end; the gaps between them let the ground show through. In the header, the name's S is Instrument Sans's own S split into the same three threads, in the text's colour, and drawn heavier so that with its gaps it is as dark as the rest of the name; its top end sweeps out like its bottom end (`scripts/brand/initial-s.py` draws it). Where a screen has fewer than about one and a half device pixels to the CSS pixel, threads that fine would blur, so the plain S stands in. "Built by Atelance" sits beneath the name, in English in every language, as part of the logo. The mark moves as the cover's ribbons do (`apps/web/src/art/mark.ts`): when it first comes into view, after each move to another page, and when the pointer or the keyboard comes to it, a half-turn rolls down the S, its threads drawing together into one point, crossing and opening out again, with a soft light riding on the turn; the name's S beside it, and the footer's great S when the footer's mark plays, catch the light after it. Each play is over in under two seconds, nothing repeats on its own, and nothing moves for anyone who asks for less motion. At rest the mark is as it has always been. |
| **Threads** | The home page's cover, the sample section's far corner | Six ribbons of fine threads, painted at the screen's own resolution so every line stays sharp (`apps/web/src/art/threads.ts`): a brass one that curls once beside the title; a wave of sea-green light, turquoise where it comes in and paling to sea foam, that rises from the lower left, passes behind the curl and up through it, crosses over its far side and leaves at the top; its warm answer, a wave of rose light, coral in the curl and lilac as it runs away, that comes in at the top, passes behind the curl's crown into it and under the sea-green wave, crosses over its near side and steps down to leave at the right, each wave with a slow swell travelling along it; a slender ray of pale light that comes down from the left and threads through the curl, behind its far side and in front of its near side, as wide as the brass over the golden ratio squared, with 8 strands to the brass's 21 and the mist's 13; a narrower mist one that crosses them; and a faint violet one far behind. Each ribbon turns about itself, so its strands gather into a bright point and open out again; strands on the near side of a turn are brighter and a little heavier. They never pass behind words, and fade before the page's edge. On the cover they are drawn in as the page opens, a spark at each strand's tip, then move slowly: the turns roll along the ribbons, the bands breathe and sway, and now and then a soft light runs along them. A small brass ring in the art's corner pauses and plays them; they stop while off screen, and stay still, with no button, for anyone who asks their device for less motion. The sample section's corner shows the curl still. |
| **Wordmark** | The foot of every page | The whole name, as wide as the page's column, its S drawn in threads at a size every screen can show. Its box is trimmed to the capitals and the baseline, and it rests on a margin that grows with the letters, so it is never cut by the page's edge. Decorative: the line above it names the product. |
| **Header** | Every page | Stays at the top of the screen as the page scrolls, with the way to every page and the language and theme choices always at hand. Once the page has moved, a soft shadow sets it apart; its ground stays solid. Whatever the page scrolls to, or moves the focus to, comes to rest below it, and on a phone its open menu scrolls within the screen. |
| **Ruler** | Under the cover and every page title, along the footer | Marks where content begins, like the scale on an instrument. |
| **Graph paper** | The drop zone | A sheet for data to land on, with a heavier line every fifth square. |
| **Hatching** | The chart's earlier period, the sample data label | Tells the two periods apart without relying on colour. |
| **Dark plates** | The cover, the sample section, the headline finding, the footer | These stay dark in both themes, so the threads always shine on night blue. |

Rules for every decorative element:

- Decoration stays behind content and never carries meaning on its own.
- Status is always an icon and words, then colour; the chart's periods also have labels and hatching.
- No glows, gradients on text, glass effects, accent rails on cards or looping motion. The one light allowed is the soft one that runs along the threads now and then, on the cover and through the logo's S.
- Text colours are tested for contrast in both themes and on the dark plates.
- Decoration disappears in forced-colour modes, when more contrast is requested, and in print.

Figures use tabular numbers so that columns line up, and a metric's number shrinks to fit its tile rather than wrapping.

## Writing rules

1. Lead with the answer, not the method.
2. Keep one main idea per sentence.
3. Use familiar terms before introducing technical terms.
4. Explain the meaning of metrics near the metric itself.
5. Say *planned*, *experimental*, or *available* precisely.
6. Describe a limitation before it can mislead someone.

**Prefer:** “Your pages appeared in search more often.”

**Avoid:** “A significant increase in cumulative search engine impression volume has been detected.”

The [writing guide](WRITING.md) shows how findings and steps are worded, with the words we use for technical terms in every language.

## Charts and data

Each chart should include:

- A title that describes the question it answers.
- Clear axis labels, units, and date range.
- The source and update date when known.
- An accessible text summary or table.
- A visible empty state for missing or incomplete data.

Use progressive disclosure: show the important point first, with deeper detail available on demand.

## Responsive experience

Start design reviews with a narrow mobile viewport, then test larger screens. Avoid large diagram labels and horizontal scrolling for basic reading. Keep touch targets comfortable and visible focus indicators intact.

## Language and localization

Seven languages are planned: English, Spanish, German, French, Turkish, Simplified Chinese, and Arabic.

- Translate meaning, not just individual words.
- Review headings, buttons, and error messages in context.
- Leave enough room for longer text.
- Design Arabic screens with proper right-to-left flow.
- Format dates, numbers, and units for each locale.

## Quality checklist

Before approving a screen, ask:

- Can a first-time visitor explain it after one read?
- Is the next action obvious?
- Are claims and status accurate?
- Is it usable with a keyboard?
- Does it work on a narrow screen?
- Does its color contrast remain readable?
- Can the same information be understood without the chart?

If the answer is no, simplify and test again.

---

**SearchUnveil · An Atelance project**  
Return to the [project overview](../README.md).

# Design principles

> **Design direction · Work in progress**
>
> These principles guide SearchUnveil's identity and intended interface. The interface is available as a development preview.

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

The GitHub cover uses the same globe, mark, type and editor logos as the app. Run `node scripts/brand/github-cover.js` after the standalone build with Playwright Chromium installed to update it. The [original animated wordmark](../assets/searchunveil-cover.png) and [its renderer](../scripts/render_cover.py) remain part of the identity.

| Role | Reference tone | Hex |
| :--- | :--- | :--- |
| Dark canvas | Deep blue-black | `#0B1319` |
| Main text on dark | Soft ivory | `#F7F6F0` |
| Accent | Warm champagne | `#D6C49E` |
| Secondary detail | Mist green | `#A5D5CF` |

These are **brand references**, not final app color tokens. Interactive interface colors must be tested for contrast in every state. A good visual impression does not replace accessibility tests.

### How the prototype uses it

The interface uses blue-black for the night sky, brass for emphasis and mist green for data. In the light theme, pages sit on a warm ivory ground with white surfaces; the cover, tool previews, sample report, headline finding, galaxy and footer stay dark.

Instrument Sans is the main typeface. Newsreader italic emphasizes the key phrase on the cover. Both are bundled locally under the SIL Open Font License.

| Voice | Setting | Where |
| :--- | :--- | :--- |
| **Display** | Near full width with close spacing for large type | The home title, page and section titles, card titles and large figures. |
| **Emphasis** | Newsreader italic in gold | The one word the home title turns on ("found", "bulunduğunu"), marked in each language's message. |
| **Text** | Full width, weight 430 | Everything people read: sentences, buttons, form fields, chart labels. |
| **Label** | 14 px capitals, spaced 0.1 em | Short names engraved like an instrument's scale: tool names, metric names, column headings. |
| **Code** | IBM Plex Mono | HTML, addresses and other values people may copy. |

Typography rules:

- Body copy starts at 16 pixels. Smaller text is reserved for labels, controls and metadata. Spaced capitals are kept for short names; a sentence is never set in them.
- Every text colour reaches 4.5:1 against what is really behind it, including placeholders and unavailable buttons, which use quieter colours instead of transparency.
- The home title is sized to its own column, so whole phrases stay together on any screen.
- Figures in tables and readouts are tabular, so they line up; large figures are proportional.
- The page's ground, text colour and colour scheme sit outside the stylesheet's cascade layers. A page that wraps the app with its own reset, as the artifact preview does, therefore cannot turn text black on the dark theme; a browser test checks this.
- Arabic and Chinese keep their own system typefaces at every level, without condensed widths, negative spacing, capitals or italics; the home title's word stands out in brass alone.

| Element | Where it appears | What it is for |
| :--- | :--- | :--- |
| **Mark** | Header, footer, favicon | A single S drawn with three gold threads is the initial of SearchUnveil. The rest of Search is gold, and Unveil is solid white at every size. The two bends of the S have matching tangents, and the view box leaves room for the full stroke through every frame. A light follows the fixed drawing unless the person prefers reduced motion. |
| **Globe** | Home | [The renderer](../apps/web/src/art/globe.ts) projects NASA Blue Marble and Black Marble imagery onto a tilted sphere. The atmosphere and sunlight are simulated. A separate cloud texture moves slightly faster. The arcs connect fixed cities for illustration and carry no traffic data. Drag horizontally or use the arrow keys to turn the planet. Vertical swipes still scroll the page. [Imagery credits](../apps/web/src/art/earth/credits.txt) travel with every build. |
| **Waves** | Sample report | Fine gold and muted blue lines follow three overlapping swells. The waves are decorative. The charts below use actual results from the sample export. The globe, waves and galaxy each pause off screen and have independent controls. Reduced motion shows a static composition. |
| **Tool list** | After the cover | Select a tool to see its preview, description and action together. The Search Console preview compares two 28-day periods. Its blue line shows daily clicks or impressions and the gold line shows the trailing seven-day average. Select a date by pointer, touch or keyboard to inspect both values. The AI visibility preview (`#tools/visibility`) connects the four assistant logos to a thought bubble. All three animated illustrations have a shared pause setting and stop off screen. On narrow screens the chosen preview appears below its button. |
| **NGC 1300** | How SearchUnveil works | [Hubble’s photograph](https://science.nasa.gov/asset/hubble/barred-spiral-galaxy-ngc-1300/) sits behind the text with a gently moving camera and two simulated foreground star layers. The NASA/Hubble label links to the 2005 release. Full credits travel with the HTML. |
| **Agent setup** | Below the cover | The three marks open the installer with a matching command and example prompt. Icons from Simple Icons are bundled locally. |
| **Wordmark** | The foot of every page | The large footer uses the same wordmark as the header. The text above it also names the product, so assistive technology can skip the decorative repetition. |
| **Header** | Every page | Stays at the top of the screen as the page scrolls, with the way to every page and the language and theme choices always at hand. Once the page has moved, a soft shadow sets it apart; its ground stays solid. Whatever the page scrolls to, or moves the focus to, comes to rest below it, and on a phone its open menu scrolls within the screen. |
| **Ruler** | Under tool page titles and along the footer | Marks where content begins, like the scale on an instrument. |
| **Graph paper** | The drop zone | A sheet for data to land on, with a heavier line every fifth square. |
| **Hatching** | The chart's earlier period, the sample data label | Tells the two periods apart without relying on colour. |
| **Dark plates** | The cover, the sample section, the headline finding, the footer | These stay dark in both themes, so the threads always shine on night blue. |

Rules for every decorative element:

- Decoration stays behind content and never carries meaning on its own.
- Status is always an icon and words, then colour; the chart's periods also have labels and hatching.
- Keep motion away from evidence. Use light and motion in the globe, waves, galaxy and mark. Never hide readable content while an animation finishes.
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

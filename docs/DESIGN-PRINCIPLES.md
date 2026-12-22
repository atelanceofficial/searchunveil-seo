# Design principles

SearchUnveil helps readers see what changed, check the evidence and choose one next step. Its visual identity comes from a three-line S, a gold and ivory wordmark and the changing light over Earth.

## Reading order

1. Start with a question a site owner would ask. Offer a page audit and a sample report on the first screen.
2. Keep each tool’s preview, explanation and action together. On a phone, expand the preview directly below its control.
3. Give the finding before the details. Name the selected metric, period, daily value and rolling average. Keep the full table available.
4. Identify fictional data, planned prices and limits on AI coverage where readers encounter them.

## Visual direction

The GitHub cover and seven sharing cards reuse the app's fonts, artwork and localized headings. Build the sharing cards with `npm run social --workspace @searchunveil/web`, then run `node scripts/brand/github-cover.js` with Playwright Chromium installed. Both use the standalone HTML file and work without a preview server.

| Role | Reference | Use |
| --- | --- | --- |
| Sky | `#050A12` | The dark side of the cover, underneath the copy |
| Ivory | `#FDFAF4` | Primary text on the cover |
| Gold | `#F2CC8C` | One phrase in the main heading, the selected tool and the rolling average |
| Silver blue | `#C1CAD7` | Supporting text on dark surfaces |

Use the theme tokens in the app. Check actual foreground and background combinations in light and dark modes, including text over artwork.

### Type and spacing

| Role | Setting |
| --- | --- |
| Page and section titles | Upright Newsreader with a gold phrase on the cover. Size titles to the available column. |
| Controls and explanations | Instrument Sans. Reserve spaced capitals for short labels. |
| Figures | Tabular digits in columns and daily readings. Scale long numbers inside their tiles. |
| Code | IBM Plex Mono. Soft wrap long paths without changing copied commands. |

Bundle the fonts locally. Arabic and Simplified Chinese use system typefaces and natural spacing. Keep the application background and foreground explicit when the page runs inside a wrapper.

| Element | Where it appears | What it is for |
| :--- | :--- | :--- |
| **Mark** | Header, footer, favicon | A single S drawn with three gold threads is the initial of SearchUnveil. The rest of Search is gold, and Unveil is solid white at every size. The two bends of the S have matching tangents, and the view box leaves room for the full stroke through every frame. A light follows the fixed drawing unless the person prefers reduced motion. |
| **Globe** | Home | [The renderer](../apps/web/src/art/globe.ts) projects NASA Blue Marble and Black Marble imagery onto a tilted sphere. The atmosphere and sunlight are simulated. A separate cloud texture moves slightly faster. The sky includes simulated interstellar dust. Optional city links follow great circles, fade at the horizon and carry no traffic data. Readers can hide them even on a paused globe. Drag horizontally or use the arrow keys to turn the planet. Vertical swipes still scroll the page. [Imagery credits](../apps/web/src/art/earth/credits.txt) travel with every build. |
| **Sample comparison** | Sample report | The gold and blue halves of the ring show impressions and clicks. Each tick represents one day in the current period, scaled to the peak for that metric. Read the changes as text beside the illustration and the dates in the report. Only the light and particles move. |
| **Engraved leaves** | Tool list, explainer, FAQ and work areas | One acanthus illustration casts a fine highlight along the edge of each leaf. Keep the pattern out of the globe, sample report and footer. Omit it in print and when someone requests higher contrast. |
| **Tool list** | After the cover | Open a tool to see its preview, description and action together. Press the same button again to close it. The plus and minus signs stay visible on every screen size. The Search Console preview compares two 28-day periods. Its blue line shows daily clicks or impressions and the gold line shows the trailing seven-day average. Select a date by pointer, touch or keyboard to inspect both values. The page inspection (`#tools/page-review`) follows a scan across a miniature of the site. The AI visibility preview (`#tools/visibility`) connects the four assistants to the same example source. The mention log (`#tools/mentions`) shows a sample entry with the assistant, brand and source clearly labeled. All three animated illustrations have a shared pause setting and stop off screen. On narrow screens the chosen preview appears below its button. |
| **NGC 1300** | How SearchUnveil works | [Hubble’s photograph](https://science.nasa.gov/asset/hubble/barred-spiral-galaxy-ngc-1300/) moves gently behind the section. A dedicated portrait crop keeps its bright core above the text on phones. The NASA/Hubble label links to the 2005 release. Full credits travel with the HTML. |
| **Search lens** | Live AI search | A spiral galaxy sits inside a ring of starlight. Each theme has a complete, locally rendered illustration. The browser loads the selected image first and reserves its height so that the input stays still. Light follows the two streams briefly on arrival and during a search. Reduced motion keeps the scene still. |
| **Agent setup** | Below the cover | The three marks open the installer with a matching command and example prompt. Icons from Simple Icons are bundled locally. |
| **Wordmark** | The foot of every page | The large footer uses the same wordmark as the header. The text above it also names the product, so assistive technology can skip the decorative repetition. |
| **Header** | Every page | Keep the active route visible. Leave room below the fixed navigation for keyboard focus, anchor links and dialogs. |
| **Page illustrations** | Work areas | Keep the Search Console bars and gold curve. The page scan, assistant connections and light on the sample entry settle within 4.2 seconds of visible time. The static AI visibility page turns the four logos into keyboard-accessible tabs for a clearly labeled, fictional report. Keep file instructions and the drop area together. On wide screens they sit side by side. |
| **Periods** | The report chart | A diagonal pattern and labels distinguish the earlier period. Dates and values also appear in the table. |
| **Saturn** | Footer | [Hubble’s 2019 cloud bands](https://science.nasa.gov/asset/hubble/saturn-2019/) fill the globe inside [Cassini’s backlit rings](https://images.nasa.gov/details/PIA08329). A single elliptical edge follows the disc above and below the foreground rings. Both exposures appear together once decoded. Keep both ends of the rings in frame. The camera follows the scroll and sunlight glints once. Moving light suggests atmospheric winds and the quicker orbits of the inner rings. Keep the outline and direction of sunlight fixed as the bands drift. Both image credits travel with the HTML. |

### Motion and access

- Readers can pause the globe, sample comparison, galaxy and animated tool previews independently. Keep the Saturn illustration free of overlay controls. Suspend work outside the viewport.
- Respect reduced motion from the first frame. Keep manual rotation, route selection and chart inspection available.
- Use words and symbols as well as color for status. Keep decoration separate from values and supporting evidence.
- Check text, focus, print and forced colors with illustrations hidden. Each result should still be understandable.

## Writing rules

1. Lead with the answer. Explain the method close to the supporting evidence.
2. Keep one main idea per sentence.
3. Use familiar terms before introducing technical terms.
4. Explain the meaning of metrics near the metric itself.
5. Say *planned*, *experimental*, or *available* precisely.
6. Describe a limitation before it can mislead someone.

**Prefer** “Your pages appeared in search more often.”

**Avoid** “A significant increase in cumulative search engine impression volume has been detected.”

The [writing guide](WRITING.md) shows how findings and steps are worded, with the words we use for technical terms in every language.

## Charts and data

The tool preview covers two 28-day periods. The full report covers all available days. The demo has 90 days, including both comparison periods. Selecting a metric changes the series, description, range control and table together.

A useful chart includes the following information.

- A title that describes the question it answers.
- Clear axis labels, units, and date range.
- The source and update date when known.
- An accessible text summary or table.
- A visible empty state for missing or incomplete data.

Readers can tap or hover over a date, use the arrow keys, jump with Home and End, or read every row in the table.

## Responsive experience

Start design reviews with a narrow mobile viewport, then test larger screens. Avoid large diagram labels and horizontal scrolling for basic reading. Keep touch targets comfortable and visible focus indicators intact.

## Language and localization

The app supports English, Spanish, German, French, Turkish, Simplified Chinese and Arabic.

- Preserve the meaning of each full sentence.
- Review headings, buttons, and error messages in context.
- Leave enough room for longer text.
- Design Arabic screens with proper right-to-left flow.
- Format dates, numbers, and units for each locale.

## Quality checklist

Review each screen against these questions.

- Can a first-time visitor explain it after one read?
- Is the next action obvious?
- Are claims and status accurate?
- Is it usable with a keyboard?
- Does it work on a narrow screen?
- Does its color contrast remain readable?
- Can the same information be understood without the chart?

If the answer is no, simplify and test again.

---

**SearchUnveil · An Atelance project**<br>
Return to the [project overview](../README.md).

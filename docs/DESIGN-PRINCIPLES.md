# Design principles

SearchUnveil helps readers see what changed, check the evidence and choose one next step. One idea holds its look together: the Earth as it really looks. The pictures come from satellites and from cameras in orbit, the surfaces are plain, and every result on a page was measured.

## Reading order

1. Start with a question a site owner would ask. Offer a page audit and a sample report on the first screen.
2. Keep each tool’s preview, explanation and action together. On a phone, expand the preview directly below its control.
3. Give the finding before the details. Name the selected metric, period, daily value and rolling average. Keep the full table available.
4. Identify fictional data, planned prices and limits on AI coverage where readers encounter them.

## Visual direction

### Keep it natural

- Use real pictures. Crop, scale and compress them, and leave everything in them as it was. Name the place and the source beside each one.
- Leave out rings, crystal balls, star maps, glows, metallic gradients and drawn 3D scenes. They look artificial, and a crystal ball promises a look into the future.
- Show what was measured. Don't forecast, and say so when there is too little data to tell.
- Let one thing stand out on each screen. Remove whatever nobody would miss.

### Color

The app has one dark palette, also on devices that prefer light. The names are the tokens in [`app.css`](../apps/web/src/styles/app.css).

| Color | Token | Use |
| --- | --- | --- |
| `#060B13` | `canvas` | The page, as dark as the sky around the Earth |
| `#101925` | `surface` | Panels, cards and fields |
| `#F7F7F5` | `text` | Titles and results |
| `#B8BFC9` | `text-muted` | Explanations |
| `#F3D39A` | `accent` | One phrase in a title, the main button, the chosen item and the seven-day average |
| `#8FD0C6` | `focus` | The outline of whatever the keyboard has reached |
| `#E67C64` | `clicked-less` | A search clicked less than usual for its place |
| `#4FA3E0` | `clicked-more` | A search clicked more than usual for its place |

Contrast is tested in `contrast.test.ts`, also for words on the relief. Check text that lies on a photograph by eye as well. Forced colors, higher contrast and print each have their own rules.

### Type and spacing

| Role | Setting |
| --- | --- |
| Page and section titles | Upright Newsreader with one gold phrase. Size titles to the available column. |
| Controls and explanations | Instrument Sans in sentence case. Don't set labels in spaced capitals. |
| Figures | Tabular digits in columns and daily readings. Scale long numbers inside their tiles. |
| Code | IBM Plex Mono. Soft wrap long paths without changing copied commands. |

Bundle the fonts locally. Arabic and Simplified Chinese use system typefaces and natural spacing. Take every distance from the spacing tokens, which are steps of 4 pixels.

### What each part is for

| Element | Where it appears | What it is for |
| :--- | :--- | :--- |
| **Mark** | Header, footer, browser tab | The S of SearchUnveil, drawn as three even gold lines that follow one bend of a river seen from above. The lines end on a level cut, and the upper half is a little smaller so that the letter stands steady. Below 28 pixels the lines would run together, so the browser tab shows the same S as a single stroke. It never moves. |
| **Wordmark** | Header, foot of every page | The mark, then “earch” in gold and “Unveil” in white. At the foot of the page it runs from margin to margin in front of a sunrise photographed from orbit. Assistive technology hears the name once. |
| **Earth** | Home | The planet in the light of this moment: the sun stands where it stands now, and the cities on the night side are lit. Land, sea, clouds and city lights are NASA satellite pictures from other days, so the weather is not today's. It turns slowly. Drag it or use the arrow keys to turn it, and stop it with the button beside it. A still picture takes its place on slow devices, and a vertical swipe still scrolls the page. |
| **Photographs** | Top of each tool without a relief, the principles on the home page, foot of every page | Each of these has a photograph of a place that suits it, taken by an astronaut or a satellite. The caption names the place and links to the original at NASA. Once there are results, the photograph makes room for them. |
| **Relief** | Search Console, All searches | The Ganges Delta and Mount Everest, pressed into the page from their measured heights. The only color is the page's own dark: light and shadow come from the slopes. In the delta the water keeps that dark, and the forest rises out of it. The relief runs from edge to edge behind the title, darker where there are words, and stays there, quieter, behind the results. The summit and the place where the rivers meet lie beside the words, or above them on a phone. The light follows a mouse slowly, from the left over the top to the right. It stays still for people who asked for less motion. |
| **Sample report** | Home | A made-up shop as an example: what changed from one 28-day period to the next, with the figures behind it. It is labeled as a sample and opens the full report. |
| **Tool list** | Home, after the sample | Open a tool to see its preview, its description and its button together. Press the same row again to close it. On narrow screens the preview opens below its row. |
| **All searches** | Home and its own page | One circle for each search, laid side by side like pebbles in a stream. Further left means a better place on Google, and a line marks the end of the first page. Larger means seen more often. Color and shape show only one thing: a filled orange circle is clicked less than usual for its place and lies below the others with its name, an open blue ring is clicked more and lies above them. Gray is everything else. |
| **Assistants** | AI visibility | A made-up report that shows what the check measures, with each assistant's own mark. |
| **Agent setup** | Below the cover | The marks of Claude Code, Cursor and Codex open the installer with a matching command and example prompt. Simple Icons provided the marks, and they are part of the app's own files. |
| **Live AI search** | Search page | Start with the heading and question field. The search button should be visible without scrolling on phones. |
| **Header** | Every page | Keep the current page marked. Leave room below the header for keyboard focus, links to sections and dialogs. |
| **Periods** | The report chart | A diagonal pattern and labels tell the earlier period apart. Dates and values also appear in the table. |

Every build carries the [picture credits](../apps/web/src/photos/credits.txt).

### Pictures outside the app

The GitHub cover and the seven sharing cards show the app itself, with its own fonts, Earth and headings. Draw the sharing cards with `npm run social --workspace @searchunveil/web`, then the cover with `node scripts/brand/github-cover.js`. Both need Playwright's Chromium and read the standalone file, so no server has to run.

### Motion and access

- Only the Earth on the home page moves by itself. Readers can stop it, and it rests while it is off screen.
- Respect reduced motion from the first frame. Turning the Earth by hand and reading the charts still work.
- Use words and symbols as well as color for status. Keep decoration separate from values and supporting evidence.
- Check text, focus, print and forced colors with the pictures hidden. Each result should still be understandable.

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

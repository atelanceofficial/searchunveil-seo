# 0001. Process data on the person's device

**Status:** Proposed · **Date:** 2026-11-23 · **Amended by:** [0005](0005-optional-server-for-addresses-and-ai.md), [0011](0011-ai-visibility-on-our-server.md)

## Context

The technical direction left open where uploaded data is processed and whether any data is stored. Search Console exports describe a business's search performance; they can be sensitive. A server would mean handling, securing and eventually deleting other people's data, and it would add accounts, retention rules and attack surface before the product has proven its value.

## Decision

- All analysis runs in the browser. Files are read in memory and never uploaded.
- The static dashboard and standalone file carry a Content Security Policy with `connect-src 'none'`, so the page cannot open network connections after it loads. The separate [live search page](../AI-VISIBILITY.md#live-web-search) uses its own policy allowing only Exa’s search endpoint.
- The only stored data is the AI mention log and the chosen language, kept in the browser's local storage, with one control to delete everything.
- Page reviews work on HTML the person pastes or chooses. Fetching pages needs a server with request-forgery protections; [ADR 0005](0005-optional-server-for-addresses-and-ai.md) adds one as a separate, optional build, and leaves this decision in force for the static app.

## Consequences

- No accounts, no backend and no data retention to manage; the app is a set of static files that can be hosted anywhere.
- Large analyses are bounded by the device; explicit input limits keep them predictable.
- Mention logs do not sync between devices. People keep copies with the JSON and CSV exports.
- A live Search Console connection, page fetching and shared reports would each need a new decision.

---

Return to the [decision records](README.md).

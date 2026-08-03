# Stadium data is FROZEN (13 Jul 2026)

The `<key>-blocks.json` captures in this directory are locked — they are the
verified source geometry for all 21 stadium maps on the Onera site, signed off
ground-by-ground against footballticketnet.com.

**Do not re-run extraction** (`batch-extract.mjs` / `extract-ftn-blocks.mjs`)
against these files unless the user explicitly asks for a re-trace. FTN colours
blocks by live availability, so a re-extraction can silently change zone
groupings and fills even when the geometry is unchanged.

Safe to re-run any time (pure transforms of this frozen data):
- `finalize-zonemaps.mjs` (zone names, labels, nudges, overrides)
- `bundle-onera.mjs` (regenerates onera-tickets/js/traced-stadiums.js)

## Sixth stadium added post-freeze: Como / Sinigaglia (3 Aug 2026)

`sinigaglia-blocks.json` was added after the freeze date above — Como
1907 qualified for the Champions League for the first time in 2025/26
and had no prior stadium map. Same pipeline, same frozen-data rule now
applies to this file too. One difference worth knowing: by this date
footballticketnet.com blocks headless Puppeteer with a Cloudflare
challenge, AND had redesigned its seating-map markup (no more
`.stadium_view` / `.svg-pan-zoom_viewport` — now `<svg
data-ftn-seating-map>` with `data-category` attributes). The original
`extract-ftn-blocks.mjs` (v3, live scrape) can't handle either issue.
`extract-ftn-blocks-local.mjs` (v4) works around both: point it at a
manually-saved-complete FTN page instead of a live URL. If you need a
7th stadium, try v3 live first — if FTN still blocks headless browsers,
fall back to saving the page by hand and use v4.

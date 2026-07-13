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

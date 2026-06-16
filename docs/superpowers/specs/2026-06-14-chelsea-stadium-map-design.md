---
name: chelsea-stadium-map
description: "Stamford Bridge interactive block-level SVG map for event.html (Chelsea home fixtures) plus site-wide removal of Club/Suite tiers — all packages simplified to Standard only, no prices shown yet."
metadata:
  type: project
---

# Chelsea Stadium Map + Site-Wide Standard-Only Remap — Design Spec

**Supersedes:** `2026-05-30-stadium-maps-v2-design.md` for the Chelsea implementation.  
**Scope:** Chelsea home fixtures only. Other clubs get their own map files in future iterations.

---

## Overview

Two tightly related changes shipped together:

1. **Stamford Bridge interactive map** — a new `js/stamford-bridge-map.js` that replaces the simple 9-section SVG for Chelsea fixtures with a block-level footballticketnet-style interactive map. Stand filter tabs, hover tooltips, click info panel, conditional away sections.

2. **Site-wide Standard-only remap** — Club and Suite tiers are removed from the entire Onera website. All fixtures, package cards, stadium map colours, and UI labels are simplified to a single Standard tier. Prices are not shown anywhere until the user populates them.

---

## Part 1 — Stamford Bridge Interactive Map

### 1.1 File Architecture

New file: `onera-tickets/js/stamford-bridge-map.js`

- Loaded only on `event.html` when the fixture's `homeShort === 'CHE'`
- `stadium-maps.js` is left completely untouched — continues serving all 17 other clubs with the simple map
- `event.html` checks club key and calls `buildStamfordMap(fixture)` instead of `buildStadiumSVG('che')` when the new file is loaded
- Graceful fallback: if the file is not loaded (e.g. on another club's fixture), the existing `buildStadiumSVG()` runs as normal

Exports two functions:
- `buildStamfordMap(fixture)` — renders full SVG + filter tabs + legend into the map container on `event.html`
- `stamfordClick(blockId)` — handles block clicks, populates the info panel

### 1.2 Complete Block Data (exact from footballticketnet.com)

Stadium orientation in the SVG: **West Stand at top, East Stand at bottom, Shed End left, Matthew Harding right** — matching the footballticketnet map exactly.

#### West Stand (top — deepest stand, 3 tiers)

| Sub-section | Blocks | Tier |
|---|---|---|
| Westview (top tier) | WESTVIEW 1, WESTVIEW 2, WESTVIEW 3, WESTVIEW 4, WESTVIEW 5, WESTVIEW 6, WESTVIEW 7, WESTVIEW 8 | Standard |
| West Club Boxes (middle tier, named hospitality) | UTB, TAMBLING, CLARKE, HARRIS, DIRECTORS, DRAKE, BONETTI, HOLLINS, UTB | Suite — removed, treated as Standard |
| West Lower (pitch-side tier) | WL1, WL2, WL3, WL4, WL5, WL6, WL7 | Standard |

Note: In the simplified Standard-only model, Westview and West Club Boxes still display as distinct visual rows (matching the footballticketnet layout) but share the same Standard colour and package.

#### Shed End (left side — goal end, 2 tiers, vertical layout)

| Sub-section | Blocks | Notes |
|---|---|---|
| Shed Upper | SU8, SU7, SU6, SU5, SU4, SU3, SU2, SU1 | SU1–SU3 = away allocation |
| Shed Lower | SL8, SL7, SL6, SL5, SL4, SL3, SL2, SL1 | SL1–SL3 = away allocation |

#### Matthew Harding Stand (right side — goal end, 2 tiers, vertical layout)

| Sub-section | Blocks |
|---|---|
| MH Lower (inner) | L08, L09, L10, L11, L12, L13, L14, L15, L16 |
| MH Upper (outer) | U08, U09, U10, U11, U12, U13, U14, U15, U16 |

#### East Stand (bottom — 2 tiers)

| Sub-section | Blocks |
|---|---|
| East Upper | EU1, EU3, EU5, EU7 |
| East Club Boxes (named) | CAPTAINS, CANOVILLE, CANALETTOS, EXEC CLUB, OSSES, TAMBLING, MANAGERS |

Note: East Club Boxes treated as Standard (no suite distinction in simplified model).

#### Away Sections

| Blocks | Stand | Behaviour |
|---|---|---|
| SL1, SL2, SL3 | Shed End Lower | Away allocation — see §1.5 |
| SU1, SU2, SU3 | Shed End Upper | Away allocation — see §1.5 |

### 1.3 SVG Shape

ViewBox: `0 0 600 440` (landscape, matching footballticketnet proportions)

Key shape constraints:
- West Stand occupies roughly top 22% of viewBox height — noticeably deeper than East Stand (~14%)
- Shed End (left) and Matthew Harding (right) are shallower goal ends (~20% of viewBox width each)
- All four corners are filled/enclosed — no open gaps
- Pitch sits centrally with standard markings (halfway line, centre circle, penalty areas, 6-yard boxes, spots)
- ONERA HOSPITALITY watermark centred on pitch at low opacity

All block polygons drawn with accurate relative proportions. Within each stand the blocks are equally-spaced subdivisions of that stand's polygon area.

### 1.4 Stand Filter Tabs (footballticketnet style)

Tab strip sits above the map:

```
[ All ]  [ West Stand ]  [ Shed End ]  [ Matthew Harding ]  [ East Stand ]
```

Behaviour:
- **All** is active by default — all blocks at full opacity
- Clicking a stand tab → blocks in that stand stay full opacity, all other stand blocks dim to `opacity: 0.25`
- Clicking the active tab again → resets to All
- Active tab has a bottom border in Onera accent colour (`#E8612E`)
- On mobile, tab strip scrolls horizontally (no wrapping)

### 1.5 Colour Scheme (all Standard model)

All blocks share a single Standard colour. No Club/Suite distinction.

| State | Colour |
|---|---|
| Standard — resting | `#2d6b4a` |
| Standard — hover | `#3d8b60` |
| Standard — active (clicked) | `#4aab74` |
| Away Section — bookable (resting) | `#6b4a10` |
| Away Section — bookable (hover) | `#c98020` |
| Away Section — not bookable (resting) | `#2a2a2a` |
| Away Section — not bookable (label) | `rgba(200,197,190,0.35)` |

Legend below the map:
```
● Standard seat    ● Away section (where available)    ◌ Away allocation (not for sale)
```

### 1.6 Info Panel

Appears to the **right of the map** on desktop (≥768px), **below the map** on mobile. Map always remains fully visible.

Panel is hidden by default. On block click it populates in place (no page scroll, no overlay).

**Standard block panel:**
```
WEST STAND · WL3

West Stand Lower
Prime longside seat close to the pitch.
Enquire for availability and pricing.

[ Make an enquiry → ]
```

- Stand name + block ID in monospace uppercase
- Stand full name (human-readable)
- Short description (from `standMap` in the file)
- No price shown until populated
- CTA: `<a href="enquiry.html?club=che&block=WL3">Make an enquiry →</a>`

**Away section panel — when bookable:**
```
SHED END · SL2             [AWAY SECTION]

Shed End Lower — Away Allocation
Away supporter seating for this fixture.
Subject to away club confirmation.

[ Enquire about away section → ]
```

**Away section panel — when not bookable:**
Block is non-interactive (no click). Hovering shows tooltip: "Away allocation — not available for this fixture."

### 1.7 Away Section Conditional Logic

A fixture is considered to have away sections for sale when it carries `awaySectionAvailable: true` in its `data.js` entry (new field to add).

- When `true`: SL1–SL3 and SU1–SU3 render in amber, are clickable, and show the away enquiry panel
- When `false` or absent: those 6 blocks render in dark grey (`#2a2a2a`) with a small "AWAY" label and are non-interactive
- All other fixtures default to `awaySectionAvailable: false` (no change needed unless explicitly enabled)

### 1.8 Integration with event.html

Additions to `event.html`:
1. Conditional script load: `if (clubKey === 'che') { /* load stamford-bridge-map.js */ }`
2. Replace `buildStadiumSVG('che')` call with `buildStamfordMap(fixture)`
3. Add `id="stamford-section-panel"` container div beside the map for the info panel
4. Filter tab strip inserted above the map container

No other changes to `event.html` for non-Chelsea fixtures — they continue using `buildStadiumSVG()` unchanged.

---

## Part 2 — Site-Wide Standard-Only Remap

All Club and Suite tier references are removed from the website. The site operates on a single Standard tier until pricing tiers are reintroduced.

### 2.1 data.js

**Current structure per fixture (to be removed):**
```js
pkgs: {
  standard: { price: 150, ... },
  club:     { price: 350, ... },   // REMOVE
  suite:    { price: 800, ... },   // REMOVE
}
```

**New structure:**
```js
pkgs: {
  standard: { price: null, stripeLink: '' },
}
```

`price: null` — no price displayed anywhere on the site until set. The UI should display "Enquire for pricing" where a price would otherwise appear.

Same change applied to `intl-data.js`.

New field added per applicable fixture:
```js
awaySectionAvailable: false,  // default; set true on fixtures where away seats are sold
```

### 2.2 event.html

- Remove the Club Level package card (`pkg-club`)
- Remove the Executive Suite package card (`pkg-suite`)
- Single Standard package card remains, with price shown as "Enquire for pricing" when `price === null`
- Remove `pkgOrder` logic that filtered to 3 tiers — simplify to always show the one Standard card
- Remove `#pkg-club` and `#pkg-suite` anchor targets
- `highlightPkg()` in stadium-maps.js simplified — only `standard` is a valid key

### 2.3 stadium-maps.js

- All `tier: 'club'` and `tier: 'suite'` values on every section changed to `tier: 'std'`
- `_fill()` and `_hov()` helper functions simplified — always return Standard colours
- `STAD_COLORS.club`, `STAD_COLORS.clubHov`, `STAD_COLORS.suite`, `STAD_COLORS.suiteHov` entries can be retained in the object for future reuse but are no longer referenced by any section
- `stadClick()` panel: remove tier label logic (`Club Level` / `Executive Suite` strings); always show `Standard Seat`
- `highlightPkg()` always calls `pkg-standard`

### 2.4 browse.html

- Remove any Club/Suite tier filter pills or badges
- Fixture cards: remove `pkg-mode-badge--club` and `pkg-mode-badge--suite` badge variants
- Price display: show "Enquire" where `price === null`

### 2.5 All Club Pages (chelsea.html, arsenal.html, mancity.html, manutd.html, liverpool.html, tottenham.html)

- Remove any copy referencing "Club Level", "Executive Suite", "3-course dining", "hosted bar", "private box" from the package description sections
- Package section simplified to a single Standard card per page (if any static package cards exist)

### 2.6 onera.css

- Retain `.pkg-mode-badge--club` and `.pkg-mode-badge--suite` class definitions (no deletion) — they may be re-used when tiers are reintroduced
- Remove any layout rules that specifically depend on 3-column/3-card tier layouts

---

## Out of Scope (this spec)

- Other clubs' block-level maps (Arsenal, Man City, Man Utd, Liverpool, Tottenham) — each gets its own dedicated file when ready
- Re-introducing Club/Suite tiers — deferred until pricing is confirmed
- Populating actual prices in data.js — deferred until user is ready
- Stripe payment links — deferred
- Mobile pinch-to-zoom on the SVG map — deferred

---

## Implementation Order

1. Site-wide Standard-only remap (Part 2) — do first so event.html is clean before the new map lands
2. Build `stamford-bridge-map.js` with SVG geometry, filter tabs, info panel, away logic
3. Wire into event.html — conditional load for Chelsea fixtures
4. Test on at least 3 Chelsea home fixtures to verify map renders and info panel works

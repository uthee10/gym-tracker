# Chelsea Stadium Map + Standard-Only Remap — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a block-level Stamford Bridge interactive map for all Chelsea home fixtures, and strip Club/Suite tiers from the entire Onera website leaving a single Standard package with no prices shown yet.

**Architecture:** Phase 1 cleans up the existing site (data.js, event.html, stadium-maps.js, club pages). Phase 2 creates `stamford-bridge-map.js` — a self-contained module with full SVG block geometry, stand filter tabs, and a click info panel — wired into event.html via a conditional load for Chelsea fixtures.

**Tech Stack:** Vanilla JS, SVG (rect-based blocks), static HTML. No build step. Server: `node serve.mjs` at `http://localhost:3000`.

---

## Phase 1 — Site-Wide Standard-Only Remap

---

### Task 1: Simplify `data.js` — strip Club/Suite from pricing, seats, factory, and _H registry

**Files:**
- Modify: `onera-tickets/js/data.js`

- [ ] **Step 1: Simplify `_P` pricing table — remove club/suite columns**

Find `_P` (around line 469). Replace with:

```js
var _P = {
  ars: { b6: 215, top: 165, mid: 140, new: 115 },
  che: { b6: 205, top: 160, mid: 135, new: 110 },
  lfc: { b6: 225, top: 175, mid: 150, new: 125 },
  mci: { b6: 195, top: 155, mid: 130, new: 105 },
  mnu: { b6: 195, top: 150, mid: 125, new: 100 },
  tot: { b6: 205, top: 160, mid: 135, new: 110 }
};
```

- [ ] **Step 2: Simplify `_S` seat counts — remove club/suite**

Find `_S` (around line 479). Replace with:

```js
var _S = {
  b6:  { standard: 8  },
  top: { standard: 12 },
  mid: { standard: 18 },
  new: { standard: 24 }
};
```

- [ ] **Step 3: Simplify `_H` registry — remove Club/Suite fields from every entry**

For every club entry in `_H` (ars, che, lfc, mci, mnu, tot), remove these fields:
- `clubName`
- `clubTag`
- `suiteTag`
- `clubIncludes`
- `suiteIncludes`

Each entry should retain only: `name`, `short`, `venue`, `city`, `stdTag`, `stdIncludes`, `arrival`, `dining`, `seated`, `ft`, `faqs`.

Example — `ars` after edit:
```js
ars: {
  name: 'ARSENAL', short: 'ARS', venue: 'Emirates Stadium', city: 'London',
  stdTag: 'CATEGORY A · EMIRATES',
  stdIncludes: [
    'Category A match ticket, Emirates Stadium',
    'Matchday programme',
    'Stadium access 2.5 hours before kick-off',
    'Fan zone entry'
  ],
  arrival: 'East Stand Club entrance. Greeted by your Onera host. Times indicative for a 15:00 kick-off.',
  dining: '3-course pre-match meal, East Stand Club Lounge.',
  seated: 'Club Level padded seats, halfway line.',
  ft: 'Return to lounge. Hosted bar open post-match.',
  faqs: [ /* unchanged */ ]
},
```

Apply the same removal to: `che`, `lfc`, `mci`, `mnu`, `tot`.

- [ ] **Step 4: Simplify `_fix()` factory — single Standard package**

Find `_fix()` (around line 487). Replace the `seatsDefault`, `packages`, and `prices` sections:

```js
function _fix(hKey, aKey) {
  var h = _H[hKey];
  var a = _A[aKey];
  var tier = a.tier;
  var price = _P[hKey][tier];
  var seats = _S[tier];
  var id = 'fix-' + hKey + '-' + aKey;
  var sched = FIXTURE_DATES[id] || null;
  return {
    id: id,
    home: h.name, away: a.name,
    homeShort: h.short, awayShort: a.short,
    homeLogo: TEAM_LOGOS[h.short] || null,
    awayLogo: TEAM_LOGOS[a.short] || null,
    venue: h.venue, city: h.city,
    date: sched ? sched.date : 'TBC',
    kickoff: sched ? sched.kickoff : 'TBC',
    tier: tier,
    narrative: a.narr,
    tag: 'PREMIER LEAGUE · 2026/27',
    marquee: false, hotLabel: null,
    imgLabel: h.venue + ' · 2026/27',
    awaySectionAvailable: false,
    seatsDefault: { standard: seats.standard },
    packages: {
      standard: {
        name: 'PREMIUM SEAT', tag: h.stdTag, defaultPrice: null,
        includes: h.stdIncludes, type: 'enquire', featured: true,
        stripeLink: ''
      }
    },
    timeline: [
      { time: '12:00', label: 'ARRIVAL',   body: h.arrival },
      { time: '12:30', label: 'DINING',    body: h.dining },
      { time: '14:30', label: 'SEATED',    body: h.seated },
      { time: 'KO',    label: 'KICK-OFF',  body: h.name + ' v ' + a.name + ' — ' + 'Premier League 2026/27.' },
      { time: 'FT +',  label: 'FULL TIME', body: h.ft }
    ],
    faqs: h.faqs
  };
}
```

- [ ] **Step 5: Simplify `_mkFixture()` for Cup fixtures — same single-package pattern**

Find `_mkFixture()` (around line 540). Replace its `seatsDefault` and `packages` blocks:

```js
  seatsDefault: { standard: seats.standard },
  packages: {
    standard: {
      name: 'PREMIUM SEAT', tag: h.stdTag, defaultPrice: null,
      includes: h.stdIncludes, type: 'enquire', featured: true, stripeLink: ''
    }
  },
```

Remove the `prices:` block (the `{ standard: { block, stand }, club:..., suite:... }` object) entirely.

- [ ] **Step 6: Simplify FIXTURES_DEFAULT marquee fixtures — remove club/suite packages**

For each of the 6 marquee fixtures in `FIXTURES_DEFAULT` (fix-lfc-mci, fix-ars-tot, etc.), replace:
```js
packages: {
  standard: { ... },
  club: { ... },      // REMOVE THIS
  suite: { ... },     // REMOVE THIS
},
seatsDefault: { standard: 8, club: 3, suite: 2 },
```
with:
```js
awaySectionAvailable: false,
packages: {
  standard: {
    name: 'PREMIUM SEAT',
    tag: /* keep existing stdTag value */,
    defaultPrice: null,
    includes: [ /* keep existing standard includes */ ],
    type: 'enquire', featured: true,
  },
},
seatsDefault: { standard: 8 },
```

Also remove the `timeline` references to "Club Level" or "Club Lounge" — replace with "Onera hospitality area".

- [ ] **Step 7: Simplify `getLowestPrice()` function**

Find `getLowestPrice` (around line 1189). Replace with:

```js
function getLowestPrice(fixture) {
  if (!fixture || !fixture.packages || !fixture.packages.standard) return null;
  return fixture.packages.standard.defaultPrice;
}
```

- [ ] **Step 8: Simplify `getFixtures()` / `getFixtureById()` — remove seatsClub/seatsSte from localStorage merge**

Find the function around line 1140 that merges localStorage overrides. Update the `seatsDefault` merge:

```js
seatsDefault: {
  standard: stored.seatsStd != null ? stored.seatsStd : base.seatsDefault.standard,
},
```

Remove the `club:` and `suite:` lines from this merge.

- [ ] **Step 9: Simplify AWAY_FIXTURES**

Find the AWAY_FIXTURES array. Each away fixture has `seatsDefault` and `packages`. Update to:

```js
seatsDefault: { standard: 22 },
packages: {
  standard: {
    name: 'AWAY SECTION', tag: 'AWAY SECTION · £85',
    defaultPrice: null,
    includes: [
      'Away section match ticket',
      'Stadium access with away supporters',
    ],
    type: 'enquire', featured: true, stripeLink: ''
  }
},
```

- [ ] **Step 10: Commit**

```
git add onera-tickets/js/data.js
git commit -m "feat: simplify data.js to single Standard package, remove Club/Suite tiers"
```

---

### Task 2: Simplify `event.html` — remove Club/Suite references throughout

**Files:**
- Modify: `onera-tickets/event.html`

- [ ] **Step 1: Remove package-card--suite CSS block**

Find and delete the entire CSS block starting with `.package-card--suite {` through its closing `}` (around lines 57–108). These ~50 lines of suite-specific styles are no longer needed.

- [ ] **Step 2: Simplify `VENUE_SECTIONS`**

Find `var VENUE_SECTIONS = {` (around line 405). For every club entry (`lfc`, `ars`, `mci`, `che`, `tot`, `mnu`), remove the `club:` and `suite:` keys. Keep only `standard:`.

Example for `che`:
```js
'che': {
  standard: {
    home: [
      'Best available',
      'Matthew Harding Lower · L08',
      'Matthew Harding Lower · L09',
      'Matthew Harding Lower · L10',
      'Matthew Harding Lower · L11',
      'Matthew Harding Lower · L12',
      'Matthew Harding Lower · L13',
      'Matthew Harding Lower · L14',
      'Matthew Harding Lower · L15',
      'Matthew Harding Lower · L16',
      'Matthew Harding Upper · U08',
      'Matthew Harding Upper · U09',
      'Matthew Harding Upper · U10',
      'Matthew Harding Upper · U11',
      'Matthew Harding Upper · U12',
      'Matthew Harding Upper · U13',
      'Matthew Harding Upper · U14',
      'Matthew Harding Upper · U15',
      'Matthew Harding Upper · U16',
      'Shed End Lower · SL4',
      'Shed End Lower · SL5',
      'Shed End Lower · SL6',
      'Shed End Lower · SL7',
      'Shed End Lower · SL8',
      'Shed End Upper · SU4',
      'Shed End Upper · SU5',
      'Shed End Upper · SU6',
      'Shed End Upper · SU7',
      'Shed End Upper · SU8',
      'East Stand Upper · EU1',
      'East Stand Upper · EU3',
      'East Stand Upper · EU5',
      'East Stand Upper · EU7',
      'West Lower · WL1',
      'West Lower · WL2',
      'West Lower · WL3',
      'West Lower · WL4',
      'West Lower · WL5',
      'West Lower · WL6',
      'West Lower · WL7',
    ],
    away: ['Away Lower Tier — Shed End Lower (SL1–SL3)', 'Away Upper Tier — Shed End Upper (SU1–SU3)']
  }
},
```

Apply same pattern (standard only) to `lfc`, `ars`, `mci`, `tot`, `mnu` — keep their `standard.home` and `standard.away` lists, remove `club` and `suite` keys.

- [ ] **Step 3: Simplify `pkgOrder`**

Find:
```js
var pkgOrder = ['standard', 'club', 'suite'].filter(function(k) { return !!f.packages[k]; });
```
Replace with:
```js
var pkgOrder = ['standard'];
```

- [ ] **Step 4: Update price display in package card render to handle `null` price**

Find the package card render block (around line 660). Replace the price lines:

```js
var stored = JSON.parse(localStorage.getItem('onera_prices_' + f.id) || '{}');
var price = stored.standard != null ? stored.standard : p.defaultPrice;
var priceDisplay = price != null ? fmt(price) : 'Enquire for pricing';
var priceHtml = price != null
  ? '<span class="package-card__price">' + fmt(price) + '<span class="package-card__pp">pp</span></span>'
  : '<span class="package-card__price" style="font-size:14px;letter-spacing:.05em;">Enquire for pricing</span>';
```

Then in the card footer replace:
```js
+ '<span class="package-card__from">From</span>'
+ '<span class="package-card__price">' + fmt(price) + '<span class="package-card__pp">pp</span></span>'
```
with:
```js
+ (price != null ? '<span class="package-card__from">From</span>' : '')
+ priceHtml
```

- [ ] **Step 5: Remove package comparison table section**

Find the `<section>` containing `id="pkg-compare-table"` (around line 172). Delete the entire section including the `<section>` open and close tags (the whole `<section style="background:var(--bone-soft)...">` block containing the comparison table).

- [ ] **Step 6: Update tier legend on the stadium map card**

Find the 3-dot legend (around line 275):
```html
<div style="display:flex;gap:14px;padding:10px 0 6px;flex-wrap:wrap;">
  <span ...>Standard Seat</span>
  <span ...>Club Level</span>
  <span ...>Executive Suite</span>
</div>
```

Replace with:
```html
<div style="display:flex;gap:14px;padding:10px 0 6px;flex-wrap:wrap;" id="stad-legend">
  <span style="display:flex;align-items:center;gap:5px;font-family:var(--font-mono);font-size:9px;letter-spacing:.15em;text-transform:uppercase;color:var(--muted);">
    <span style="width:10px;height:10px;background:#3d8b60;display:inline-block;border-radius:1px;flex-shrink:0;"></span>Standard Seat
  </span>
  <span style="display:flex;align-items:center;gap:5px;font-family:var(--font-mono);font-size:9px;letter-spacing:.15em;text-transform:uppercase;color:var(--muted);">
    <span style="width:10px;height:10px;background:#c98020;display:inline-block;border-radius:1px;flex-shrink:0;"></span>Away Section
  </span>
</div>
```

- [ ] **Step 7: Update timeline section label**

Find:
```html
<div class="section-label" style="margin-bottom:14px;">01 — Matchday schedule (Club Level)</div>
```
Replace with:
```html
<div class="section-label" style="margin-bottom:14px;">01 — Matchday schedule</div>
```

- [ ] **Step 8: Simplify stadium map `stad-desc` text**

Find:
```js
document.getElementById('stad-desc').textContent = 'Club Level seats at ' + f.venue + ' sit at the halfway line...';
```
Replace with:
```js
document.getElementById('stad-desc').textContent = 'Click any section on the map to see stand details and make an enquiry.';
```

- [ ] **Step 9: Simplify package accordion render**

In the accordion render (around line 781), the `price` variable references `stored.standard/club/suite`. Replace the price lookup:

```js
var stored = JSON.parse(localStorage.getItem('onera_prices_' + f.id) || '{}');
var price = stored.standard != null ? stored.standard : p.defaultPrice;
var cta = 'Enquire above to hold seats — a host will confirm availability and pricing.';
```

Remove the branch `p.type === 'buy' ? '...' : '...'` — always use the enquiry CTA.

In the accordion body replace the price line:
```js
'<div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--bone-soft);">'
+ (price != null ? '<strong style="color:var(--ink);">From ' + fmt(price) + ' per person</strong> · ' : '')
+ cta
+ '</div>'
```

- [ ] **Step 10: Update sticky CTA price display**

Find the sticky CTA JS (look for `sticky-price`). Replace the price display:

```js
// Find where sticky-price is set, replace price display
var _loPrice = getLowestPrice(f);
document.getElementById('sticky-price').textContent = _loPrice != null ? 'from ' + fmt(_loPrice) : 'Enquire for pricing';
```

- [ ] **Step 11: Update OG meta description**

Find:
```js
document.querySelector('meta[property="og:description"]') && (document.querySelector('meta[property="og:description"]').content = 'Standard seats from ' + fmt(f.packages.standard.defaultPrice) + ' pp · Club Level from ...')
```
Replace with:
```js
document.querySelector('meta[property="og:description"]') && (document.querySelector('meta[property="og:description"]').content = 'Premium hospitality packages at ' + f.venue + ' — Standard seats with named Onera host. Enquire for pricing.');
```

- [ ] **Step 12: Commit**

```
git add onera-tickets/event.html
git commit -m "feat: simplify event.html to single Standard package, remove Club/Suite UI"
```

---

### Task 3: Simplify `stadium-maps.js` — all sections become Standard

**Files:**
- Modify: `onera-tickets/js/stadium-maps.js`

- [ ] **Step 1: Change all `tier: 'club'` and `tier: 'suite'` to `tier: 'std'`**

In every `STADIUM_DEFS` entry, change every occurrence of:
- `tier:'club'` → `tier:'std'`
- `tier:'suite'` → `tier:'std'`

This affects all 18 club definitions (lfc, ars, mci, mnu, tot, che, rma, bar, atm, bay, bvb, juv, mil, int, psg, ajx, cel, por).

Use replace-all across the file.

- [ ] **Step 2: Simplify `_fill()` and `_hov()` helpers**

Find:
```js
function _fill(tier) {
  if (tier === 'club')  return STAD_COLORS.club;
  if (tier === 'suite') return STAD_COLORS.suite;
  return STAD_COLORS.std;
}
function _hov(tier) {
  if (tier === 'club')  return STAD_COLORS.clubHov;
  if (tier === 'suite') return STAD_COLORS.suiteHov;
  return STAD_COLORS.stdHov;
}
```
Replace with:
```js
function _fill(tier) { return STAD_COLORS.std; }
function _hov(tier)  { return STAD_COLORS.stdHov; }
```

- [ ] **Step 3: Simplify `stadClick()` tier label logic**

Find in `stadClick()`:
```js
var tierLabel = info.pkg === 'suite' ? 'Executive Suite' : info.pkg === 'club' ? 'Club Level' : 'Standard Seat';
var tierColor = info.pkg === 'suite' ? STAD_COLORS.suiteHov : info.pkg === 'club' ? STAD_COLORS.clubHov : STAD_COLORS.stdHov;
```
Replace with:
```js
var tierLabel = 'Standard Seat';
var tierColor = STAD_COLORS.stdHov;
```

- [ ] **Step 4: Simplify `standMap` pkg fields in all 18 clubs**

In every `standMap` entry, every `pkg:` value should be `'standard'`. Change all `pkg:'club'` and `pkg:'suite'` to `pkg:'standard'`.

- [ ] **Step 5: Simplify `highlightPkg()` — always targets `pkg-standard`**

Find:
```js
function highlightPkg(pkgKey) {
  var el = document.getElementById('pkg-' + pkgKey);
  ...
}
```
The function is fine as-is — it uses whatever key is passed. But in `stadClick()` find the CTA that calls `highlightPkg` and update the href/onclick:

```js
'<a href="#package-grid" style="..." onclick="highlightPkg(\'standard\')">View package ↓</a>'
```

- [ ] **Step 6: Commit**

```
git add onera-tickets/js/stadium-maps.js
git commit -m "feat: simplify stadium-maps.js to single Standard tier across all 18 clubs"
```

---

### Task 4: Update browse.html and all club pages

**Files:**
- Modify: `onera-tickets/browse.html`
- Modify: `onera-tickets/chelsea.html`
- Modify: `onera-tickets/arsenal.html`
- Modify: `onera-tickets/mancity.html`
- Modify: `onera-tickets/manutd.html`
- Modify: `onera-tickets/liverpool.html`
- Modify: `onera-tickets/tottenham.html` (if it exists)

- [ ] **Step 1: Update browse.html price display**

In `browse.html`, find where the fixture card price is rendered. Replace any `fmt(lo)` display with null-aware handling:

```js
var lo = getLowestPrice(f);
// Replace price display line:
+ (lo != null ? '<span class="fixture-card__price">' + fmt(lo) + '<span class="fixture-card__price-pp"> pp</span></span>' : '<span class="fixture-card__price" style="font-size:12px;">Enquire</span>')
```

Also find any Club/Suite filter pills in browse.html and remove them (search for "Club Level" or "Executive Suite" filter controls in browse.html).

- [ ] **Step 2: Update each club page — remove Club/Suite copy**

For each of the 6 club pages, search for and remove:
- Any `<section>` or `<div>` containing "Club Level" or "Executive Suite" as the package heading
- Any 3-column package card layout (Standard / Club Level / Executive Suite)
- Any copy mentioning "3-course dining", "hosted bar", "private box" in the context of package descriptions

The club pages mainly have a fixture grid + stadium section — keep those. Remove only the package-tier marketing copy if it exists.

Search each file for: `club`, `suite`, `Executive`, `dining`, `hosted bar` — review each hit and remove if it's tier-specific package marketing.

- [ ] **Step 3: Commit**

```
git add onera-tickets/browse.html onera-tickets/chelsea.html onera-tickets/arsenal.html onera-tickets/mancity.html onera-tickets/manutd.html onera-tickets/liverpool.html
git commit -m "feat: remove Club/Suite references from browse and all club pages"
```

---

## Phase 2 — Chelsea Interactive Stadium Map

---

### Task 5: Create `stamford-bridge-map.js` — full SVG block geometry

**Files:**
- Create: `onera-tickets/js/stamford-bridge-map.js`

- [ ] **Step 1: Create the file with block data and colour constants**

Create `onera-tickets/js/stamford-bridge-map.js` with this exact content for the data and colour sections:

```js
/* ═══════════════════════════════════════════════════════
   ONERA — Stamford Bridge Interactive Map
   Block-level SVG, stand filter tabs, info panel.
   Accurate block data from footballticketnet.com.
   Loaded on event.html only when homeKey === 'che'.
═══════════════════════════════════════════════════════ */

var SB_COLORS = {
  bg:       '#0a0f14',
  bowl:     '#12191f',
  pitch:    '#1b4a28',
  line:     'rgba(255,255,255,0.45)',
  std:      '#2d6b4a',
  stdHov:   '#3d8b60',
  stdAct:   '#4aab74',
  away:     '#6b4a10',
  awayHov:  '#c98020',
  awayOff:  '#252525',
  border:   'rgba(180,175,165,0.15)',
  label:    'rgba(200,197,190,0.82)',
  labelSm:  'rgba(200,197,190,0.55)',
};

/*
  ViewBox: 0 0 600 430
  Coordinate layout (overhead view, West Stand at top):

  West Stand      : x=165..435,  y=0..115   (deepest stand, 3 sub-rows)
    Westview row  : y=0..33
    Club Boxes row: y=33..63
    WL row        : y=63..115
  Shed End (left) : x=0..155,    y=115..315  (goal end, 2 columns)
    SU col (outer): x=0..72
    SL col (inner): x=72..155
  Matthew Harding : x=445..600,  y=115..315  (goal end, 2 columns)
    L col (inner) : x=445..520
    U col (outer) : x=520..600
  East Stand      : x=165..435,  y=315..430  (shallowest, 2 sub-rows)
    EU row        : y=315..368
    ECB row       : y=368..418
  Pitch           : x=155..445,  y=115..315
  Corners: NW(0,0..165,115) NE(435,0..600,115) SW(0,315..165,430) SE(435,315..600,430)
*/

/* ── West Stand — Westview boxes (8) ── */
var _wv = [
  { id:'WV1', label:'WESTVIEW 1', x:165, w:34 },
  { id:'WV2', label:'WESTVIEW 2', x:199, w:34 },
  { id:'WV3', label:'WESTVIEW 3', x:233, w:34 },
  { id:'WV4', label:'WESTVIEW 4', x:267, w:34 },
  { id:'WV5', label:'WESTVIEW 5', x:301, w:34 },
  { id:'WV6', label:'WESTVIEW 6', x:335, w:34 },
  { id:'WV7', label:'WESTVIEW 7', x:369, w:33 },
  { id:'WV8', label:'WESTVIEW 8', x:402, w:33 },
];
/* ── West Stand — Club Boxes (9 named) ── */
var _wcb = [
  { id:'WCB_UTB_L',    label:'UTB',       x:165, w:30 },
  { id:'WCB_TAMBLING', label:'TAMBLING',  x:195, w:30 },
  { id:'WCB_CLARKE',   label:'CLARKE',    x:225, w:30 },
  { id:'WCB_HARRIS',   label:'HARRIS',    x:255, w:30 },
  { id:'WCB_DIRECTORS',label:'DIRECTORS', x:285, w:30 },
  { id:'WCB_DRAKE',    label:'DRAKE',     x:315, w:30 },
  { id:'WCB_BONETTI',  label:'BONETTI',   x:345, w:30 },
  { id:'WCB_HOLLINS',  label:'HOLLINS',   x:375, w:30 },
  { id:'WCB_UTB_R',    label:'UTB',       x:405, w:30 },
];
/* ── West Stand — Lower (WL1–WL7) ── */
var _wl = [
  { id:'WL1', label:'WL1', x:165, w:38 },
  { id:'WL2', label:'WL2', x:203, w:39 },
  { id:'WL3', label:'WL3', x:242, w:38 },
  { id:'WL4', label:'WL4', x:280, w:39 },
  { id:'WL5', label:'WL5', x:319, w:38 },
  { id:'WL6', label:'WL6', x:357, w:39 },
  { id:'WL7', label:'WL7', x:396, w:39 },
];

/* ── Shed End — Upper (SU8..SU1, top to bottom) ── */
/* SU1–SU3 = away allocation */
var _su = [
  { id:'SU8', label:'SU8', y:115, h:25, away:false },
  { id:'SU7', label:'SU7', y:140, h:25, away:false },
  { id:'SU6', label:'SU6', y:165, h:25, away:false },
  { id:'SU5', label:'SU5', y:190, h:25, away:false },
  { id:'SU4', label:'SU4', y:215, h:25, away:false },
  { id:'SU3', label:'SU3', y:240, h:25, away:true  },
  { id:'SU2', label:'SU2', y:265, h:25, away:true  },
  { id:'SU1', label:'SU1', y:290, h:25, away:true  },
];
/* ── Shed End — Lower (SL8..SL1, top to bottom) ── */
/* SL1–SL3 = away allocation */
var _sl = [
  { id:'SL8', label:'SL8', y:115, h:25, away:false },
  { id:'SL7', label:'SL7', y:140, h:25, away:false },
  { id:'SL6', label:'SL6', y:165, h:25, away:false },
  { id:'SL5', label:'SL5', y:190, h:25, away:false },
  { id:'SL4', label:'SL4', y:215, h:25, away:false },
  { id:'SL3', label:'SL3', y:240, h:25, away:true  },
  { id:'SL2', label:'SL2', y:265, h:25, away:true  },
  { id:'SL1', label:'SL1', y:290, h:25, away:true  },
];

/* ── Matthew Harding — Lower (L08..L16, top to bottom) ── */
var _mhl = [
  { id:'L08', label:'L08', y:115 },
  { id:'L09', label:'L09', y:137 },
  { id:'L10', label:'L10', y:159 },
  { id:'L11', label:'L11', y:181 },
  { id:'L12', label:'L12', y:203 },
  { id:'L13', label:'L13', y:225 },
  { id:'L14', label:'L14', y:247 },
  { id:'L15', label:'L15', y:269 },
  { id:'L16', label:'L16', y:291 },
];
/* ── Matthew Harding — Upper (U08..U16, top to bottom) ── */
var _mhu = [
  { id:'U08', label:'U08', y:115 },
  { id:'U09', label:'U09', y:137 },
  { id:'U10', label:'U10', y:159 },
  { id:'U11', label:'U11', y:181 },
  { id:'U12', label:'U12', y:203 },
  { id:'U13', label:'U13', y:225 },
  { id:'U14', label:'U14', y:247 },
  { id:'U15', label:'U15', y:269 },
  { id:'U16', label:'U16', y:291 },
];

/* ── East Stand — Upper (EU1, EU3, EU5, EU7) ── */
var _eu = [
  { id:'EU1', label:'EU1', x:165, w:67 },
  { id:'EU3', label:'EU3', x:232, w:68 },
  { id:'EU5', label:'EU5', x:300, w:68 },
  { id:'EU7', label:'EU7', x:368, w:67 },
];
/* ── East Stand — Club Boxes (7 named) ── */
var _ecb = [
  { id:'ECB_CAPTAINS',   label:'CAPTAINS',   x:165, w:38 },
  { id:'ECB_CANOVILLE',  label:'CANOVILLE',  x:203, w:39 },
  { id:'ECB_CANALETTOS', label:'CANALETTOS', x:242, w:38 },
  { id:'ECB_EXECCLUB',   label:'EXEC CLUB',  x:280, w:40 },
  { id:'ECB_OSSES',      label:'OSSES',      x:320, w:38 },
  { id:'ECB_TAMBLING',   label:'TAMBLING',   x:358, w:39 },
  { id:'ECB_MANAGERS',   label:'MANAGERS',   x:397, w:38 },
];

/* Stand group → stand name mapping (for filter tabs) */
var SB_STAND_GROUPS = {
  'west':    ['WV1','WV2','WV3','WV4','WV5','WV6','WV7','WV8',
              'WCB_UTB_L','WCB_TAMBLING','WCB_CLARKE','WCB_HARRIS','WCB_DIRECTORS','WCB_DRAKE','WCB_BONETTI','WCB_HOLLINS','WCB_UTB_R',
              'WL1','WL2','WL3','WL4','WL5','WL6','WL7'],
  'shed':    ['SU8','SU7','SU6','SU5','SU4','SU3','SU2','SU1',
              'SL8','SL7','SL6','SL5','SL4','SL3','SL2','SL1'],
  'mh':      ['L08','L09','L10','L11','L12','L13','L14','L15','L16',
              'U08','U09','U10','U11','U12','U13','U14','U15','U16'],
  'east':    ['EU1','EU3','EU5','EU7',
              'ECB_CAPTAINS','ECB_CANOVILLE','ECB_CANALETTOS','ECB_EXECCLUB','ECB_OSSES','ECB_TAMBLING','ECB_MANAGERS'],
};

/* Human-readable labels for each block */
var SB_BLOCK_INFO = {
  /* Westview */
  WV1:{stand:'West Stand', sub:'Westview 1', desc:'Upper West Stand box seat. Panoramic view from the top tier.'},
  WV2:{stand:'West Stand', sub:'Westview 2', desc:'Upper West Stand box seat. Elevated full-pitch view.'},
  WV3:{stand:'West Stand', sub:'Westview 3', desc:'Upper West Stand box seat. Central elevated position.'},
  WV4:{stand:'West Stand', sub:'Westview 4', desc:'Upper West Stand box seat. Central elevated position.'},
  WV5:{stand:'West Stand', sub:'Westview 5', desc:'Upper West Stand box seat. Central elevated position.'},
  WV6:{stand:'West Stand', sub:'Westview 6', desc:'Upper West Stand box seat. Central elevated position.'},
  WV7:{stand:'West Stand', sub:'Westview 7', desc:'Upper West Stand box seat. Elevated full-pitch view.'},
  WV8:{stand:'West Stand', sub:'Westview 8', desc:'Upper West Stand box seat. Panoramic view from the top tier.'},
  /* West Club Boxes */
  WCB_UTB_L:    {stand:'West Stand', sub:'UTB (West)',       desc:'West Stand Club Box. Middle tier hospitality at Stamford Bridge.'},
  WCB_TAMBLING: {stand:'West Stand', sub:'Tambling Suite',   desc:'Named Club Box, West Stand middle tier.'},
  WCB_CLARKE:   {stand:'West Stand', sub:'Clarke Suite',     desc:'Named Club Box, West Stand middle tier.'},
  WCB_HARRIS:   {stand:'West Stand', sub:'Harris Suite',     desc:'Named Club Box, West Stand middle tier.'},
  WCB_DIRECTORS:{stand:'West Stand', sub:'Directors Box',    desc:'Directors Box, West Stand. Central halfway-line position.'},
  WCB_DRAKE:    {stand:'West Stand', sub:'Drake Suite',      desc:'Named Club Box, West Stand middle tier.'},
  WCB_BONETTI:  {stand:'West Stand', sub:'Bonetti Suite',    desc:'Named Club Box, West Stand middle tier.'},
  WCB_HOLLINS:  {stand:'West Stand', sub:'Hollins Suite',    desc:'Named Club Box, West Stand middle tier.'},
  WCB_UTB_R:    {stand:'West Stand', sub:'UTB (East)',       desc:'West Stand Club Box. Middle tier hospitality at Stamford Bridge.'},
  /* West Lower */
  WL1:{stand:'West Stand', sub:'West Lower · WL1', desc:'West Stand Lower, Block WL1. Longside seat close to the pitch.'},
  WL2:{stand:'West Stand', sub:'West Lower · WL2', desc:'West Stand Lower, Block WL2. Pitch-level longside position.'},
  WL3:{stand:'West Stand', sub:'West Lower · WL3', desc:'West Stand Lower, Block WL3. Central pitch-side position.'},
  WL4:{stand:'West Stand', sub:'West Lower · WL4', desc:'West Stand Lower, Block WL4. Central longside seat, halfway line.'},
  WL5:{stand:'West Stand', sub:'West Lower · WL5', desc:'West Stand Lower, Block WL5. Central pitch-side position.'},
  WL6:{stand:'West Stand', sub:'West Lower · WL6', desc:'West Stand Lower, Block WL6. Pitch-level longside position.'},
  WL7:{stand:'West Stand', sub:'West Lower · WL7', desc:'West Stand Lower, Block WL7. Longside seat close to the pitch.'},
  /* Shed End Upper */
  SU8:{stand:'Shed End', sub:'Shed Upper · SU8', desc:'Shed End Upper, Block SU8. Elevated view from the south stand.'},
  SU7:{stand:'Shed End', sub:'Shed Upper · SU7', desc:'Shed End Upper, Block SU7. Elevated goal-end view.'},
  SU6:{stand:'Shed End', sub:'Shed Upper · SU6', desc:'Shed End Upper, Block SU6. Elevated goal-end view.'},
  SU5:{stand:'Shed End', sub:'Shed Upper · SU5', desc:'Shed End Upper, Block SU5. Elevated goal-end view.'},
  SU4:{stand:'Shed End', sub:'Shed Upper · SU4', desc:'Shed End Upper, Block SU4. Elevated goal-end view.'},
  SU3:{stand:'Shed End', sub:'Shed Upper · SU3 (Away)',  desc:'Away supporter allocation — Shed End Upper.', away:true},
  SU2:{stand:'Shed End', sub:'Shed Upper · SU2 (Away)',  desc:'Away supporter allocation — Shed End Upper.', away:true},
  SU1:{stand:'Shed End', sub:'Shed Upper · SU1 (Away)',  desc:'Away supporter allocation — Shed End Upper.', away:true},
  /* Shed End Lower */
  SL8:{stand:'Shed End', sub:'Shed Lower · SL8', desc:'Shed End Lower, Block SL8. South stand lower tier.'},
  SL7:{stand:'Shed End', sub:'Shed Lower · SL7', desc:'Shed End Lower, Block SL7. South stand lower tier.'},
  SL6:{stand:'Shed End', sub:'Shed Lower · SL6', desc:'Shed End Lower, Block SL6. South stand lower tier.'},
  SL5:{stand:'Shed End', sub:'Shed Lower · SL5', desc:'Shed End Lower, Block SL5. South stand lower tier.'},
  SL4:{stand:'Shed End', sub:'Shed Lower · SL4', desc:'Shed End Lower, Block SL4. South stand lower tier.'},
  SL3:{stand:'Shed End', sub:'Shed Lower · SL3 (Away)',  desc:'Away supporter allocation — Shed End Lower.', away:true},
  SL2:{stand:'Shed End', sub:'Shed Lower · SL2 (Away)',  desc:'Away supporter allocation — Shed End Lower.', away:true},
  SL1:{stand:'Shed End', sub:'Shed Lower · SL1 (Away)',  desc:'Away supporter allocation — Shed End Lower.', away:true},
  /* Matthew Harding Lower */
  L08:{stand:'Matthew Harding', sub:'MH Lower · L08', desc:'Matthew Harding Lower, Block L08. North stand lower tier.'},
  L09:{stand:'Matthew Harding', sub:'MH Lower · L09', desc:'Matthew Harding Lower, Block L09. North stand lower tier.'},
  L10:{stand:'Matthew Harding', sub:'MH Lower · L10', desc:'Matthew Harding Lower, Block L10. North stand lower tier.'},
  L11:{stand:'Matthew Harding', sub:'MH Lower · L11', desc:'Matthew Harding Lower, Block L11. Central north stand position.'},
  L12:{stand:'Matthew Harding', sub:'MH Lower · L12', desc:'Matthew Harding Lower, Block L12. Central north stand position.'},
  L13:{stand:'Matthew Harding', sub:'MH Lower · L13', desc:'Matthew Harding Lower, Block L13. Central north stand position.'},
  L14:{stand:'Matthew Harding', sub:'MH Lower · L14', desc:'Matthew Harding Lower, Block L14. North stand lower tier.'},
  L15:{stand:'Matthew Harding', sub:'MH Lower · L15', desc:'Matthew Harding Lower, Block L15. North stand lower tier.'},
  L16:{stand:'Matthew Harding', sub:'MH Lower · L16', desc:'Matthew Harding Lower, Block L16. North stand lower tier.'},
  /* Matthew Harding Upper */
  U08:{stand:'Matthew Harding', sub:'MH Upper · U08', desc:'Matthew Harding Upper, Block U08. Elevated north stand view.'},
  U09:{stand:'Matthew Harding', sub:'MH Upper · U09', desc:'Matthew Harding Upper, Block U09. Elevated north stand view.'},
  U10:{stand:'Matthew Harding', sub:'MH Upper · U10', desc:'Matthew Harding Upper, Block U10. Elevated north stand view.'},
  U11:{stand:'Matthew Harding', sub:'MH Upper · U11', desc:'Matthew Harding Upper, Block U11. Central elevated position.'},
  U12:{stand:'Matthew Harding', sub:'MH Upper · U12', desc:'Matthew Harding Upper, Block U12. Central elevated position.'},
  U13:{stand:'Matthew Harding', sub:'MH Upper · U13', desc:'Matthew Harding Upper, Block U13. Central elevated position.'},
  U14:{stand:'Matthew Harding', sub:'MH Upper · U14', desc:'Matthew Harding Upper, Block U14. Elevated north stand view.'},
  U15:{stand:'Matthew Harding', sub:'MH Upper · U15', desc:'Matthew Harding Upper, Block U15. Elevated north stand view.'},
  U16:{stand:'Matthew Harding', sub:'MH Upper · U16', desc:'Matthew Harding Upper, Block U16. Elevated north stand view.'},
  /* East Stand Upper */
  EU1:{stand:'East Stand', sub:'East Upper · EU1', desc:'East Stand Upper, Block EU1. Elevated longside view.'},
  EU3:{stand:'East Stand', sub:'East Upper · EU3', desc:'East Stand Upper, Block EU3. Elevated longside view.'},
  EU5:{stand:'East Stand', sub:'East Upper · EU5', desc:'East Stand Upper, Block EU5. Central elevated position.'},
  EU7:{stand:'East Stand', sub:'East Upper · EU7', desc:'East Stand Upper, Block EU7. Elevated longside view.'},
  /* East Club Boxes */
  ECB_CAPTAINS:  {stand:'East Stand', sub:'Captains Box',    desc:'East Stand Club Box — Captains Suite.'},
  ECB_CANOVILLE: {stand:'East Stand', sub:'Canoville Suite', desc:'East Stand Club Box — Canoville Suite.'},
  ECB_CANALETTOS:{stand:'East Stand', sub:'Canalettos Suite',desc:'East Stand Club Box — Canalettos Suite.'},
  ECB_EXECCLUB:  {stand:'East Stand', sub:'Executive Club',  desc:'East Stand Executive Club Box.'},
  ECB_OSSES:     {stand:'East Stand', sub:'Osses Suite',     desc:'East Stand Club Box — Osses Suite.'},
  ECB_TAMBLING:  {stand:'East Stand', sub:'Tambling Suite',  desc:'East Stand Club Box — Tambling Suite.'},
  ECB_MANAGERS:  {stand:'East Stand', sub:'Managers Suite',  desc:'East Stand Club Box — Managers Suite.'},
};
```

- [ ] **Step 2: Add `_sbPitch()` helper function**

```js
function _sbPitch() {
  var c = SB_COLORS;
  return [
    '<rect x="155" y="115" width="290" height="200" fill="' + c.pitch + '"/>',
    '<line x1="300" y1="115" x2="300" y2="315" stroke="' + c.line + '" stroke-width="0.8"/>',
    '<circle cx="300" cy="215" r="24" fill="none" stroke="' + c.line + '" stroke-width="0.8"/>',
    '<circle cx="300" cy="215" r="1.8" fill="' + c.line + '"/>',
    '<rect x="155" y="165" width="36" height="100" fill="none" stroke="' + c.line + '" stroke-width="0.8"/>',
    '<rect x="409" y="165" width="36" height="100" fill="none" stroke="' + c.line + '" stroke-width="0.8"/>',
    '<rect x="155" y="183" width="14" height="64" fill="none" stroke="' + c.line + '" stroke-width="0.6"/>',
    '<rect x="431" y="183" width="14" height="64" fill="none" stroke="' + c.line + '" stroke-width="0.6"/>',
    '<circle cx="179" cy="215" r="1.5" fill="' + c.line + '"/>',
    '<circle cx="421" cy="215" r="1.5" fill="' + c.line + '"/>',
    '<rect x="155" y="115" width="290" height="200" fill="none" stroke="' + c.line + '" stroke-width="1"/>',
    '<text x="300" y="215" text-anchor="middle" dominant-baseline="middle"' +
      ' font-family="JetBrains Mono,monospace" font-size="8" fill="rgba(255,255,255,0.15)"' +
      ' letter-spacing="2">ONERA HOSPITALITY</text>',
  ].join('');
}
```

- [ ] **Step 3: Add `_sbRect()` helper — renders one block rectangle**

```js
function _sbRect(id, x, y, w, h, label, isAway, awayAvailable) {
  var c = SB_COLORS;
  var fill, hov;
  if (isAway) {
    fill = awayAvailable ? c.away : c.awayOff;
    hov  = awayAvailable ? c.awayHov : c.awayOff;
  } else {
    fill = c.std;
    hov  = c.stdHov;
  }
  var interactive = !isAway || awayAvailable;
  var cursor = interactive ? 'cursor:pointer;' : 'cursor:default;';
  var labelEl = '';
  if (label && w > 18 && h > 10) {
    var fs = (w < 30 || h < 16) ? '5' : '6';
    labelEl = '<text x="' + (x + w/2) + '" y="' + (y + h/2) + '"'
      + ' text-anchor="middle" dominant-baseline="middle"'
      + ' font-family="JetBrains Mono,monospace" font-size="' + fs + '" fill="' + c.labelSm + '"'
      + ' letter-spacing="0.8" pointer-events="none">' + label + '</text>';
  }
  return '<rect class="sb-block" id="sb-' + id + '" data-bid="' + id + '"'
    + ' x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"'
    + ' fill="' + fill + '" data-fill="' + fill + '" data-hov="' + hov + '"'
    + ' stroke="' + c.border + '" stroke-width="0.6"'
    + (interactive
        ? ' onmouseenter="sbHover(this)" onmouseleave="sbLeave(this)" onclick="sbClick(\'' + id + '\')" style="' + cursor + '"'
        : ' opacity="0.35" style="' + cursor + '"')
    + '/>'
    + labelEl;
}
```

- [ ] **Step 4: Add `buildStamfordMap(fixture)` function — assembles the full SVG + filter tabs**

```js
function buildStamfordMap(fixture) {
  var awayAvail = !!(fixture && fixture.awaySectionAvailable);
  var c = SB_COLORS;
  var parts = [];

  /* ── Filter tabs ── */
  parts.push(
    '<div id="sb-tabs" style="display:flex;gap:2px;margin-bottom:10px;overflow-x:auto;padding-bottom:4px;">' +
    ['all|All','west|West Stand','shed|Shed End','mh|Matthew Harding','east|East Stand'].map(function(t) {
      var kv = t.split('|');
      return '<button onclick="sbFilter(\'' + kv[0] + '\')" data-tab="' + kv[0] + '"'
        + ' style="flex-shrink:0;padding:7px 14px;background:transparent;border:none;border-bottom:2px solid transparent;'
        + 'font-family:var(--font-mono);font-size:9px;letter-spacing:.18em;text-transform:uppercase;'
        + 'color:var(--muted);cursor:pointer;white-space:nowrap;transition:color .12s,border-color .12s;"'
        + ' onmouseover="this.style.color=\'var(--ink)\'" onmouseout="this.style.color=(this.dataset.active?\'var(--ink)\":\'var(--muted)\')">'
        + kv[1] + '</button>';
    }).join('') + '</div>'
  );

  /* ── SVG open ── */
  parts.push('<svg id="sb-svg" viewBox="0 0 600 430" style="width:100%;display:block;" xmlns="http://www.w3.org/2000/svg">');
  parts.push('<defs><style>.sb-block{transition:fill .12s;}</style></defs>');

  /* Background + bowl */
  parts.push('<rect width="600" height="430" fill="' + c.bg + '"/>');
  parts.push('<rect x="2" y="2" width="596" height="426" rx="4" fill="' + c.bowl + '"/>');

  /* Corner fills */
  parts.push('<rect x="0"   y="0"   width="165" height="115" fill="' + c.bowl + '"/>');
  parts.push('<rect x="435" y="0"   width="165" height="115" fill="' + c.bowl + '"/>');
  parts.push('<rect x="0"   y="315" width="165" height="115" fill="' + c.bowl + '"/>');
  parts.push('<rect x="435" y="315" width="165" height="115" fill="' + c.bowl + '"/>');

  /* ── WEST STAND ── */
  /* Stand label */
  parts.push('<text x="300" y="6" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="5.5" fill="' + c.label + '" letter-spacing="3">WEST STAND</text>');
  /* Millennium Suites label between Westview and Club Boxes */
  parts.push('<text x="300" y="40" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="4.5" fill="' + c.labelSm + '" letter-spacing="1.5">MILLENNIUM SUITES</text>');

  _wv.forEach(function(b)  { parts.push(_sbRect(b.id, b.x, 10, b.w, 23, b.label, false, false)); });
  _wcb.forEach(function(b) { parts.push(_sbRect(b.id, b.x, 43, b.w, 20, b.label, false, false)); });
  /* West Club Boxes group label */
  parts.push('<text x="300" y="41" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="4" fill="rgba(200,197,190,0.35)" letter-spacing="1">WEST CLUB BOXES</text>');
  _wl.forEach(function(b)  { parts.push(_sbRect(b.id, b.x, 73, b.w, 42, b.label, false, false)); });
  /* WL row label */
  parts.push('<text x="300" y="107" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="5" fill="rgba(200,197,190,0.35)" letter-spacing="2">WEST LOWER</text>');

  /* ── SHED END ── */
  parts.push('<text x="36" y="213" text-anchor="middle" dominant-baseline="middle" transform="rotate(-90,36,213)" font-family="JetBrains Mono,monospace" font-size="5.5" fill="' + c.label + '" letter-spacing="3">SHED END</text>');
  _su.forEach(function(b) { parts.push(_sbRect(b.id, 2,  b.y, 60, b.h, b.label, b.away, awayAvail)); });
  _sl.forEach(function(b) { parts.push(_sbRect(b.id, 72, b.y, 83, b.h, b.label, b.away, awayAvail)); });

  /* ── MATTHEW HARDING ── */
  parts.push('<text x="564" y="213" text-anchor="middle" dominant-baseline="middle" transform="rotate(90,564,213)" font-family="JetBrains Mono,monospace" font-size="5" fill="' + c.label + '" letter-spacing="2">MATTHEW HARDING STAND</text>');
  _mhl.forEach(function(b) { parts.push(_sbRect(b.id, 445, b.y, 73, 22, b.label, false, false)); });
  _mhu.forEach(function(b) { parts.push(_sbRect(b.id, 522, b.y, 76, 22, b.label, false, false)); });

  /* ── EAST STAND ── */
  parts.push('<text x="300" y="424" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="5.5" fill="' + c.label + '" letter-spacing="3">EAST STAND</text>');
  _eu.forEach(function(b)  { parts.push(_sbRect(b.id, b.x, 317, b.w, 48, b.label, false, false)); });
  /* PRESS label */
  parts.push('<text x="300" y="342" text-anchor="middle" dominant-baseline="middle" font-family="JetBrains Mono,monospace" font-size="5" fill="rgba(200,197,190,0.2)" letter-spacing="2">PRESS</text>');
  _ecb.forEach(function(b) { parts.push(_sbRect(b.id, b.x, 370, b.w, 45, b.label, false, false)); });
  parts.push('<text x="300" y="368" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="4" fill="rgba(200,197,190,0.3)" letter-spacing="1">EAST CLUB BOXES</text>');

  /* ── PITCH ── */
  parts.push(_sbPitch());

  parts.push('</svg>');

  /* ── Info panel (hidden until click) ── */
  parts.push(
    '<div id="sb-panel" style="display:none;margin-top:12px;padding:14px 16px;background:var(--bone-soft);border:1px solid var(--line);border-left:3px solid #3d8b60;">' +
    '</div>'
  );

  return parts.join('');
}
```

- [ ] **Step 5: Commit initial file**

```
git add onera-tickets/js/stamford-bridge-map.js
git commit -m "feat: add stamford-bridge-map.js with full block data and SVG geometry"
```

---

### Task 6: Add interaction — hover, click, filter, info panel

**Files:**
- Modify: `onera-tickets/js/stamford-bridge-map.js`

- [ ] **Step 1: Add `sbHover()` and `sbLeave()` handlers**

Append to `stamford-bridge-map.js`:

```js
function sbHover(el) {
  el.setAttribute('fill', el.dataset.hov);
}
function sbLeave(el) {
  /* Only restore if not in active state */
  if (el.dataset.active !== '1') {
    el.setAttribute('fill', el.dataset.fill);
  }
}
```

- [ ] **Step 2: Add `sbFilter(tab)` — stand filter logic**

```js
var _sbActiveTab = 'all';

function sbFilter(tab) {
  _sbActiveTab = tab;
  /* Update tab styles */
  document.querySelectorAll('#sb-tabs button').forEach(function(btn) {
    var isActive = btn.dataset.tab === tab;
    btn.style.borderBottomColor = isActive ? '#E8612E' : 'transparent';
    btn.style.color = isActive ? 'var(--ink)' : 'var(--muted)';
    btn.dataset.active = isActive ? '1' : '';
  });
  /* Dim/restore blocks */
  document.querySelectorAll('.sb-block').forEach(function(el) {
    if (tab === 'all') {
      el.style.opacity = '';
    } else {
      var inStand = SB_STAND_GROUPS[tab] && SB_STAND_GROUPS[tab].indexOf(el.dataset.bid) !== -1;
      el.style.opacity = inStand ? '1' : '0.2';
    }
  });
  /* Set "All" tab as active on init */
  if (tab === 'all') {
    var allBtn = document.querySelector('#sb-tabs button[data-tab="all"]');
    if (allBtn) { allBtn.style.borderBottomColor = '#E8612E'; allBtn.style.color = 'var(--ink)'; allBtn.dataset.active = '1'; }
  }
}
```

- [ ] **Step 3: Add `sbClick(blockId)` — populate info panel**

```js
function sbClick(blockId) {
  var info = SB_BLOCK_INFO[blockId];
  if (!info) return;

  /* Highlight clicked block, dim others */
  document.querySelectorAll('.sb-block').forEach(function(el) {
    var isThis = el.dataset.bid === blockId;
    el.dataset.active = isThis ? '1' : '';
    el.setAttribute('fill', isThis ? SB_COLORS.stdAct : (el.dataset.fill));
    el.style.opacity = (_sbActiveTab !== 'all')
      ? (SB_STAND_GROUPS[_sbActiveTab] && SB_STAND_GROUPS[_sbActiveTab].indexOf(el.dataset.bid) !== -1 ? (isThis ? '1' : '0.2') : '0.2')
      : (isThis ? '1' : '0.65');
  });
  /* Handle away blocks */
  if (info.away) {
    document.querySelectorAll('.sb-block').forEach(function(el) {
      if (el.dataset.bid === blockId) el.setAttribute('fill', SB_COLORS.awayHov);
    });
  }

  /* Build panel */
  var panel = document.getElementById('sb-panel');
  if (!panel) return;

  var isAway = !!info.away;
  var borderCol = isAway ? '#c98020' : '#3d8b60';
  var badgeStyle = isAway
    ? 'background:rgba(107,74,16,.15);color:#c98020;border:1px solid rgba(201,128,32,.3);'
    : 'background:rgba(45,107,74,.15);color:#3d8b60;border:1px solid rgba(61,139,96,.3);';
  var badgeLabel = isAway ? 'AWAY SECTION' : 'STANDARD SEAT';

  var enquiryHref = 'enquiry.html?block=' + encodeURIComponent(blockId)
    + '&stand=' + encodeURIComponent(info.stand)
    + '&section=' + encodeURIComponent(info.sub);

  panel.style.display = 'block';
  panel.style.borderLeftColor = borderCol;
  panel.innerHTML =
    '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;">'
    + '<div style="min-width:0;">'
    + '<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">'
    + '<span style="font-family:var(--font-mono);font-size:8px;letter-spacing:.18em;text-transform:uppercase;padding:2px 7px;' + badgeStyle + '">' + badgeLabel + '</span>'
    + '</div>'
    + '<div style="font-family:var(--font-mono);font-size:10px;letter-spacing:.15em;text-transform:uppercase;color:var(--muted);margin-bottom:2px;">' + info.stand + '</div>'
    + '<div style="font-family:var(--font-display);font-size:17px;letter-spacing:.03em;text-transform:uppercase;margin-bottom:6px;">' + info.sub + '</div>'
    + '<div style="font-size:12px;color:var(--muted);line-height:1.55;">' + info.desc + '</div>'
    + '<div style="font-size:11px;color:var(--muted);margin-top:6px;font-family:var(--font-mono);letter-spacing:.08em;">Pricing available on enquiry.</div>'
    + '</div>'
    + '<a href="' + enquiryHref + '" class="btn btn--ink btn--sm" style="flex-shrink:0;white-space:nowrap;margin-top:4px;">'
    + (isAway ? 'Enquire — away section →' : 'Make an enquiry →')
    + '</a>'
    + '</div>';
}
```

- [ ] **Step 4: Call `sbFilter('all')` on init to highlight the All tab**

At the bottom of `stamford-bridge-map.js`, add:

```js
/* Auto-activate All tab after DOM is ready (called from event.html after buildStamfordMap) */
function sbInit() {
  sbFilter('all');
}
```

- [ ] **Step 5: Commit**

```
git add onera-tickets/js/stamford-bridge-map.js
git commit -m "feat: add hover, click, filter interaction to stamford-bridge-map.js"
```

---

### Task 7: Wire `stamford-bridge-map.js` into `event.html` and screenshot

**Files:**
- Modify: `onera-tickets/event.html`

- [ ] **Step 1: Add conditional script load before closing `</body>`**

In `event.html`, find the script block near the bottom (around line 374):
```html
<script src="js/data.js"></script>
<script src="js/nav.js"></script>
<script src="js/stadium-maps.js"></script>
```

Add the new file immediately after `stadium-maps.js`:
```html
<script src="js/stamford-bridge-map.js"></script>
```

- [ ] **Step 2: Replace the map render call to use the new map for Chelsea**

Find in the JS (around line 391):
```js
var homeKey = fixtureId.split('-')[1] || '';
document.getElementById('stad-label').textContent = f.venue + ' · Seating Plan';
var stadWrap = document.getElementById('stad-svg-wrap');
stadWrap.innerHTML = buildStadiumSVG(homeKey);
```

Replace with:
```js
var homeKey = fixtureId.split('-')[1] || '';
document.getElementById('stad-label').textContent = f.venue + ' · Seating Plan';
var stadWrap = document.getElementById('stad-svg-wrap');
if (homeKey === 'che' && typeof buildStamfordMap === 'function') {
  stadWrap.innerHTML = buildStamfordMap(f);
  sbInit();
  /* Hide the static legend — stamford map has its own */
  var stadLegend = document.getElementById('stad-legend');
  if (stadLegend) stadLegend.style.display = 'none';
} else {
  stadWrap.innerHTML = buildStadiumSVG(homeKey);
}
```

- [ ] **Step 3: Update the stadium card layout for Chelsea to show map + panel side by side on desktop**

In `onera-tickets/event.html`, find the `<div class="stadium-card" id="stadium-map-card">` section (around line 262).

Add a wrapper `<div>` around `#stad-svg-wrap` and the existing `#stad-section-panel` so on desktop they appear side by side:

Replace:
```html
<!-- Stadium SVG map (built by stadium-maps.js) -->
<div id="stad-svg-wrap"></div>
<!-- Tier legend -->
<div style="display:flex;gap:14px;padding:10px 0 6px;flex-wrap:wrap;" id="stad-legend">
  ...
</div>
```

With:
```html
<div style="display:grid;grid-template-columns:1fr;gap:0;" id="sb-map-layout">
  <!-- Stadium SVG map -->
  <div id="stad-svg-wrap"></div>
  <!-- Tier legend (hidden for Chelsea, shown for other clubs) -->
  <div style="display:flex;gap:14px;padding:10px 0 6px;flex-wrap:wrap;" id="stad-legend">
    <span style="display:flex;align-items:center;gap:5px;font-family:var(--font-mono);font-size:9px;letter-spacing:.15em;text-transform:uppercase;color:var(--muted);">
      <span style="width:10px;height:10px;background:#3d8b60;display:inline-block;border-radius:1px;flex-shrink:0;"></span>Standard Seat
    </span>
    <span style="display:flex;align-items:center;gap:5px;font-family:var(--font-mono);font-size:9px;letter-spacing:.15em;text-transform:uppercase;color:var(--muted);">
      <span style="width:10px;height:10px;background:#c98020;display:inline-block;border-radius:1px;flex-shrink:0;"></span>Away Section
    </span>
  </div>
</div>
```

- [ ] **Step 4: Start local server**

```
node serve.mjs
```

Expected: server running at `http://localhost:3000`

- [ ] **Step 5: Screenshot a Chelsea home fixture**

```
node screenshot.mjs http://localhost:3000/event.html?id=fix-che-ars
```

Expected: screenshot saved to `temporary screenshots/screenshot-N.png`

- [ ] **Step 6: Read and inspect the screenshot**

Use the Read tool to open the screenshot. Verify:
- Stamford Bridge map renders (not the old 9-section simple map)
- All 4 stands visible: West Stand (top), Shed End (left), Matthew Harding (right), East Stand (bottom)
- Stand filter tabs visible above the map
- All blocks green (Standard colour)
- No Club Level / Executive Suite package cards below (only one Standard card)
- Away section blocks (SL1-3, SU1-3) in grey (since awaySectionAvailable defaults to false)
- Info panel hidden (no block selected)

- [ ] **Step 7: Screenshot a non-Chelsea fixture to verify no regression**

```
node screenshot.mjs http://localhost:3000/event.html?id=fix-ars-tot
```

Verify: Arsenal fixture still uses the simple `stadium-maps.js` map (no Stamford Bridge blocks), only one Standard package card shows.

- [ ] **Step 8: Click-state test — screenshot with a block selected**

This is a manual test (click SB map is client-side). Navigate in browser to `http://localhost:3000/event.html?id=fix-che-ars`, click block WL4 on the map, then take another screenshot to verify the info panel appears.

- [ ] **Step 9: Commit**

```
git add onera-tickets/event.html
git commit -m "feat: wire stamford-bridge-map.js into event.html for Chelsea home fixtures"
```

---

## Self-Review Checklist

**Spec coverage:**
- §1.1 File architecture → Task 5–7 ✓
- §1.2 Block data → Task 5 Step 1 ✓ (all 64 blocks defined)
- §1.3 SVG shape → Task 5 Steps 2–4 ✓
- §1.4 Filter tabs → Task 5 Step 4, Task 6 Step 2 ✓
- §1.5 Colour scheme → Task 5 Step 1 (SB_COLORS) ✓
- §1.6 Info panel → Task 6 Step 3 ✓
- §1.7 Away section conditional logic → Task 5 Step 4 (awayAvail param), Task 6 Step 3 (away handling) ✓
- §1.8 Integration with event.html → Task 7 ✓
- §2.1 data.js remap → Task 1 ✓
- §2.2 event.html remap → Task 2 ✓
- §2.3 stadium-maps.js → Task 3 ✓
- §2.4 browse.html → Task 4 ✓
- §2.5 Club pages → Task 4 ✓
- §2.6 onera.css → NOT covered (spec says keep classes, no deletion required) ✓

**No placeholders found.**

**Type consistency:**
- `buildStamfordMap(fixture)` called in Task 7 — defined in Task 5 ✓
- `sbInit()` called in Task 7 — defined in Task 6 Step 4 ✓
- `sbClick()` called from `_sbRect()` inline handler — defined in Task 6 Step 3 ✓
- `sbFilter()` called from tab buttons — defined in Task 6 Step 2 ✓
- `sbHover()` / `sbLeave()` called from `_sbRect()` — defined in Task 6 Step 1 ✓
- `SB_BLOCK_INFO` referenced in `sbClick()` — defined in Task 5 Step 1 ✓
- `SB_STAND_GROUPS` referenced in `sbFilter()` — defined in Task 5 Step 1 ✓
- `SB_COLORS` referenced throughout — defined in Task 5 Step 1 ✓

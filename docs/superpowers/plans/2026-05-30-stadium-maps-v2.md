# Stadium Maps v2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build accurate SVG seating maps for all 20 2026/27 PL stadiums with real block numbers, dual block/stand pricing, and Stripe/Formspree booking — making the map the hero of each event.html fixture page.

**Architecture:** Three new files (stadium-maps-v2.js for data, maps-ui.js for interaction, maps.css for styles) plug into the existing vanilla-JS no-build-step site. event.html restructured so the map occupies ~65% of the desktop viewport with a sticky selection panel on the right. Block coordinates use a standard 800×560 viewBox with a shared `subdivideStand()` helper that generates block polygons from 4 corner points.

**Tech Stack:** Vanilla JS, SVG, Tailwind CDN (existing), Formspree (existing endpoint), Stripe links (per-fixture in data.js)

---

## File Map

| Action | File | Responsibility |
|--------|------|----------------|
| Create | `onera-tickets/js/stadium-maps-v2.js` | STADIUM_DEFS_V2 object + buildStadiumSVG_v2() renderer |
| Create | `onera-tickets/js/maps-ui.js` | Selection state, popover, cart panel, booking flow |
| Create | `onera-tickets/css/maps.css` | Map component, popover, cart panel, mobile drawer |
| Modify | `onera-tickets/js/data.js` | Fixture pricing updated to dual {block,stand} per tier |
| Modify | `onera-tickets/event.html` | Hero map layout, wire new scripts |
| Keep (deactivate) | `onera-tickets/js/stadium-maps.js` | Remove from all `<script>` tags, keep in repo |

---

## Coordinate System (read before every stadium task)

All stadium SVGs use a fixed viewBox and a shared stand subdivision helper.

```
ViewBox:  0 0 800 560
Pitch:    x=220  y=140  w=360  h=280
Corners:  TL(220,140)  TR(580,140)  BR(580,420)  BL(220,420)
Centre:   (400, 280)
```

Stand positions relative to pitch:
- **North stands** (goal end / longside top): y < 140, inner edge at y=140
- **South stands**: y > 420, inner edge at y=420
- **West stands**: x < 220, inner edge at x=220
- **East stands**: x > 580, inner edge at x=580

The `subdivideStand(p1, p2, p3, p4, n)` helper (defined in Task 3) divides any stand into n equal blocks:
- `p1` = outer corner at start (wall side)
- `p2` = inner corner at start (pitch side)
- `p3` = inner corner at end
- `p4` = outer corner at end
- "Start→end" = west→east for goal ends, north→south for longsides

---

## Phase 1 — Foundation

### Task 1: Create files + update data.js pricing structure

**Files:**
- Create: `onera-tickets/js/stadium-maps-v2.js`
- Create: `onera-tickets/js/maps-ui.js`
- Create: `onera-tickets/css/maps.css`
- Modify: `onera-tickets/js/data.js`

- [ ] **Step 1: Create the three new empty files**

```bash
# In onera-tickets/
type nul > js/stadium-maps-v2.js
type nul > js/maps-ui.js
type nul > css/maps.css
```

- [ ] **Step 2: Update every fixture in data.js — change the prices field**

Every fixture object currently has package pricing. Find the existing `packages` or `prices` field. Replace it with the new dual-price structure. Example of the change for one fixture:

```js
// BEFORE (existing structure, varies per fixture):
prices: { standard: 120, club: 280, suite: 650 }

// AFTER — dual pricing per tier:
prices: {
  standard: { block: 150, stand: 120 },
  club:     { block: 350, stand: 280 },
  suite:    { block: 800, stand: 650 },
}
```

Apply this change to every fixture in `data.js` and `intl-data.js`. Use the existing price values as the `stand` price; multiply by ~1.25 for the `block` price (round to nearest £10).

- [ ] **Step 3: Add stadium key to each UK fixture**

Each UK fixture needs a `stadiumKey` that maps to a STADIUM_DEFS_V2 entry. Add it based on `homeShort`:

```js
// Mapping to add in stadium-maps-v2.js (not data.js):
var HOME_TO_STADIUM = {
  'CHE': 'che', 'ARS': 'ars', 'MAN': 'mnu', 'LIV': 'lfc',
  'MCI': 'mci', 'TOT': 'tot', 'AVL': 'avl', 'NEW': 'new',
  'NFO': 'nfo', 'FUL': 'ful', 'BRE': 'bre', 'BHA': 'bha',
  'CRY': 'cry', 'BOU': 'bou', 'IPS': 'ips', 'LEE': 'lee',
  'SUN': 'sun', 'COV': 'cov', 'HUL': 'hul', 'EVE': 'eve'
};
```

- [ ] **Step 4: Commit**

```bash
git add onera-tickets/js/stadium-maps-v2.js onera-tickets/js/maps-ui.js onera-tickets/css/maps.css onera-tickets/js/data.js onera-tickets/js/intl-data.js
git commit -m "feat: scaffold stadium maps v2 files, update data.js dual pricing"
```

---

### Task 2: Build maps.css

**Files:**
- Write: `onera-tickets/css/maps.css`

- [ ] **Step 1: Write the complete CSS**

```css
/* ── Maps layout ──────────────────────────────────────── */
.maps-layout {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 0;
  align-items: start;
}
@media (max-width: 1023px) {
  .maps-layout { grid-template-columns: 1fr; }
}

/* ── Stadium SVG container ────────────────────────────── */
.stadium-wrap {
  position: relative;
  background: #0a0f14;
  border-radius: 8px;
  overflow: hidden;
}
.stadium-wrap svg { display: block; width: 100%; }

/* ── Map legend ───────────────────────────────────────── */
.map-legend {
  display: flex; flex-wrap: wrap; gap: 12px;
  padding: 12px 0;
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: .12em;
  text-transform: uppercase;
  color: var(--muted);
}
.map-legend-item { display: flex; align-items: center; gap: 6px; }
.map-legend-dot {
  width: 10px; height: 10px; border-radius: 2px; flex-shrink: 0;
}

/* ── Block hover/selected states ──────────────────────── */
.map-block { transition: opacity .12s, filter .12s; cursor: pointer; }
.map-block:hover { opacity: 1 !important; filter: brightness(1.35); }
.map-block.is-selected { outline: 2px solid #E8612E; outline-offset: 1px; }
.map-block.is-dimmed { opacity: .35; }

/* ── Block popover ────────────────────────────────────── */
.map-popover {
  position: absolute;
  z-index: 40;
  background: #0E1318;
  border: 1px solid rgba(200,197,190,.22);
  border-radius: 6px;
  padding: 14px 16px;
  width: 280px;
  box-shadow: 0 8px 32px rgba(0,0,0,.6);
  pointer-events: auto;
}
.map-popover.is-hidden { display: none; }
.map-popover-close {
  position: absolute; top: 8px; right: 10px;
  background: none; border: none; color: var(--muted);
  cursor: pointer; font-size: 14px; padding: 2px 6px;
}
.map-popover-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 10px;
}
.map-popover-option {
  border: 1px solid rgba(200,197,190,.18);
  border-radius: 4px;
  padding: 10px;
  cursor: pointer;
  background: rgba(255,255,255,.02);
  transition: border-color .15s, background .15s;
  text-align: left;
}
.map-popover-option:hover {
  border-color: var(--accent);
  background: rgba(232,97,46,.06);
}
.map-popover-price {
  font-family: var(--font-mono);
  font-size: 15px;
  color: #F2EEE4;
  margin: 4px 0 2px;
}
.map-popover-desc {
  font-size: 10px;
  color: var(--muted);
  line-height: 1.4;
}
.map-popover-cta {
  display: block;
  margin-top: 6px;
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: .18em;
  text-transform: uppercase;
  color: var(--accent);
}

/* ── Selection / cart panel ───────────────────────────── */
.sel-panel {
  position: sticky;
  top: 80px;
  background: #0E1318;
  border-left: 1px solid rgba(200,197,190,.1);
  height: calc(100vh - 100px);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}
@media (max-width: 1023px) {
  .sel-panel {
    position: fixed;
    inset: auto 0 0 0;
    height: auto;
    max-height: 70vh;
    border-left: none;
    border-top: 1px solid rgba(200,197,190,.18);
    border-radius: 12px 12px 0 0;
    transform: translateY(100%);
    transition: transform .3s cubic-bezier(.32,0,.67,0);
    z-index: 50;
  }
  .sel-panel.is-open { transform: translateY(0); }
}

.sel-panel-header {
  padding: 16px 20px 12px;
  border-bottom: 1px solid rgba(200,197,190,.1);
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: .2em;
  text-transform: uppercase;
  color: var(--muted);
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.sel-panel-body { flex: 1; padding: 12px 20px; overflow-y: auto; }
.sel-panel-empty {
  color: var(--muted);
  font-size: 12px;
  text-align: center;
  padding: 32px 0;
}
.sel-panel-footer {
  padding: 14px 20px 20px;
  border-top: 1px solid rgba(200,197,190,.1);
}

/* ── Cart line item ───────────────────────────────────── */
.cart-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px solid rgba(200,197,190,.08);
}
.cart-item-info { flex: 1; min-width: 0; }
.cart-item-name {
  font-size: 12px;
  color: #F2EEE4;
  font-weight: 500;
  margin-bottom: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.cart-item-meta {
  font-size: 10px;
  color: var(--muted);
  font-family: var(--font-mono);
}
.cart-item-price { font-family: var(--font-mono); font-size: 13px; color: #F2EEE4; }
.cart-item-remove {
  background: none; border: none;
  color: var(--muted); cursor: pointer;
  font-size: 14px; padding: 0 2px;
  transition: color .12s;
}
.cart-item-remove:hover { color: var(--accent); }

.qty-stepper {
  display: flex; align-items: center; gap: 8px;
  margin-top: 6px;
}
.qty-btn {
  width: 22px; height: 22px;
  background: rgba(255,255,255,.06);
  border: 1px solid rgba(200,197,190,.2);
  border-radius: 3px;
  color: #F2EEE4; cursor: pointer; font-size: 14px;
  display: flex; align-items: center; justify-content: center;
  transition: background .12s;
}
.qty-btn:hover { background: rgba(255,255,255,.12); }
.qty-val { font-family: var(--font-mono); font-size: 13px; color: #F2EEE4; min-width: 20px; text-align: center; }

/* ── Cart total + CTA ─────────────────────────────────── */
.cart-total-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 12px;
}
.cart-total-label { font-size: 11px; color: var(--muted); font-family: var(--font-mono); letter-spacing: .15em; text-transform: uppercase; }
.cart-total-amount { font-size: 20px; color: #F2EEE4; font-family: var(--font-mono); }

.btn-book {
  display: block; width: 100%;
  padding: 13px;
  background: var(--accent);
  color: #fff;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: .2em;
  text-transform: uppercase;
  border: none; border-radius: 4px; cursor: pointer;
  transition: opacity .15s;
  text-align: center; text-decoration: none;
}
.btn-book:hover { opacity: .88; }
.btn-book:disabled { opacity: .4; cursor: not-allowed; }
.btn-enquire {
  display: block; width: 100%;
  padding: 11px;
  margin-top: 8px;
  background: transparent;
  border: 1px solid rgba(200,197,190,.25);
  color: #F2EEE4;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: .2em;
  text-transform: uppercase;
  border-radius: 4px; cursor: pointer;
  transition: border-color .15s;
  text-align: center;
}
.btn-enquire:hover { border-color: var(--accent); }

/* ── Tier badge ───────────────────────────────────────── */
.tier-badge {
  display: inline-block;
  padding: 1px 6px;
  border-radius: 2px;
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: .12em;
  text-transform: uppercase;
}
.tier-badge.standard { background: rgba(45,107,74,.3); color: #3d8b60; }
.tier-badge.club     { background: rgba(184,64,24,.3); color: #e8612e; }
.tier-badge.suite    { background: rgba(122,92,16,.3); color: #c9a227; }
.tier-badge.away     { background: rgba(26,58,107,.3); color: #2a5aab; }

/* ── Mobile floating trigger ──────────────────────────── */
.sel-trigger {
  display: none;
  position: fixed;
  bottom: 20px; left: 50%;
  transform: translateX(-50%);
  background: var(--accent);
  color: #fff;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: .18em;
  text-transform: uppercase;
  border: none; border-radius: 24px;
  padding: 12px 24px;
  cursor: pointer; z-index: 45;
  box-shadow: 0 4px 20px rgba(232,97,46,.4);
}
@media (max-width: 1023px) {
  .sel-trigger { display: block; }
  .sel-trigger.is-hidden { display: none; }
}

/* ── Enquiry modal ────────────────────────────────────── */
.enquiry-modal-overlay {
  position: fixed; inset: 0;
  background: rgba(0,0,0,.7);
  z-index: 60;
  display: flex; align-items: flex-end;
}
@media (min-width: 640px) {
  .enquiry-modal-overlay { align-items: center; justify-content: center; }
}
.enquiry-modal {
  background: #0E1318;
  border: 1px solid rgba(200,197,190,.18);
  border-radius: 12px 12px 0 0;
  padding: 28px 24px 32px;
  width: 100%;
  max-width: 480px;
}
@media (min-width: 640px) {
  .enquiry-modal { border-radius: 8px; }
}
.enquiry-modal h3 {
  font-family: var(--font-display);
  font-size: 18px;
  letter-spacing: .04em;
  text-transform: uppercase;
  margin-bottom: 16px;
}
.enquiry-field { margin-bottom: 14px; }
.enquiry-field label {
  display: block;
  font-family: var(--font-mono);
  font-size: 9px;
  letter-spacing: .18em;
  text-transform: uppercase;
  color: var(--muted);
  margin-bottom: 5px;
}
.enquiry-field input, .enquiry-field textarea {
  width: 100%; padding: 10px 12px;
  background: rgba(255,255,255,.04);
  border: 1px solid rgba(200,197,190,.2);
  border-radius: 4px;
  color: #F2EEE4;
  font-family: var(--font-body);
  font-size: 13px;
}
.enquiry-field textarea { min-height: 80px; resize: vertical; }
```

- [ ] **Step 2: Commit**

```bash
git add onera-tickets/css/maps.css
git commit -m "feat: add maps.css — map component, cart panel, popover, mobile drawer"
```

---

### Task 3: SVG renderer + subdivideStand helper in stadium-maps-v2.js

**Files:**
- Write: `onera-tickets/js/stadium-maps-v2.js` (scaffold — stadium data added in Tasks 4–23)

- [ ] **Step 1: Write the scaffold with helper + renderer**

```js
/* ═══════════════════════════════════════════════════════
   ONERA — Stadium Maps v2
   Real block numbers. Accurate stand shapes.
   subdivideStand() generates polygon pts from 4 corners.
═══════════════════════════════════════════════════════ */

/* ── Colour palette ──────────────────────────────────── */
var MAPS2_COLORS = {
  bg:       '#0a0f14',
  bowl:     '#12191f',
  pitch:    '#1b4a28',
  line:     'rgba(255,255,255,0.45)',
  standard: '#2d6b4a', standardHov: '#3d8b60',
  club:     '#b84018', clubHov:     '#e8612e',
  suite:    '#7a5c10', suiteHov:    '#c9a227',
  away:     '#1a3a6b', awayHov:     '#2a5aab',
  border:   'rgba(180,175,165,0.15)',
  label:    'rgba(200,197,190,0.75)',
};

/* ── Club → stadium key map ──────────────────────────── */
var HOME_TO_STADIUM = {
  'CHE':'che','ARS':'ars','MAN':'mnu','LIV':'lfc',
  'MCI':'mci','TOT':'tot','AVL':'avl','NEW':'new',
  'NFO':'nfo','FUL':'ful','BRE':'bre','BHA':'bha',
  'CRY':'cry','BOU':'bou','IPS':'ips','LEE':'lee',
  'SUN':'sun','COV':'cov','HUL':'hul','EVE':'eve'
};

/* ── Stand subdivision helper ────────────────────────── */
/*
  Divides a quadrilateral stand into n equal block polygons.
  p1 = outer-start  p2 = inner-start (pitch side)
  p3 = inner-end    p4 = outer-end
  start→end: west→east for goal ends, north→south for longsides
  Returns array of SVG polygon point strings, length n.
*/
function subdivideStand(p1, p2, p3, p4, n) {
  var results = [];
  for (var i = 0; i < n; i++) {
    var t0 = i / n, t1 = (i + 1) / n;
    var x0o = p1[0] + (p4[0]-p1[0])*t0, y0o = p1[1] + (p4[1]-p1[1])*t0;
    var x0i = p2[0] + (p3[0]-p2[0])*t0, y0i = p2[1] + (p3[1]-p2[1])*t0;
    var x1i = p2[0] + (p3[0]-p2[0])*t1, y1i = p2[1] + (p3[1]-p2[1])*t1;
    var x1o = p1[0] + (p4[0]-p1[0])*t1, y1o = p1[1] + (p4[1]-p1[1])*t1;
    results.push(
      Math.round(x0o)+','+Math.round(y0o)+' '+
      Math.round(x0i)+','+Math.round(y0i)+' '+
      Math.round(x1i)+','+Math.round(y1i)+' '+
      Math.round(x1o)+','+Math.round(y1o)
    );
  }
  return results;
}

/* ── Build stand objects from definition ─────────────── */
function buildStand(def) {
  var pts = subdivideStand(def.p1, def.p2, def.p3, def.p4, def.labels.length);
  return {
    id:     def.id,
    name:   def.name,
    tier:   def.tier,
    isAway: def.isAway || false,
    blocks: def.labels.map(function(label, i) {
      return { id: label, label: label, pts: pts[i] };
    })
  };
}

/* ── Stadium definitions (populated in Tasks 4–23) ───── */
var STADIUM_DEFS_V2 = {};

/* ── Pitch SVG (standard viewBox 800×560) ────────────── */
function _pitchSVG_v2() {
  var c = MAPS2_COLORS;
  /* Pitch: x=220 y=140 w=360 h=280. Centre (400,280) */
  return [
    '<rect x="220" y="140" width="360" height="280" fill="'+c.pitch+'"/>',
    '<line x1="400" y1="140" x2="400" y2="420" stroke="'+c.line+'" stroke-width="1"/>',
    '<circle cx="400" cy="280" r="34" fill="none" stroke="'+c.line+'" stroke-width="1"/>',
    '<circle cx="400" cy="280" r="2.5" fill="'+c.line+'"/>',
    '<rect x="220" y="212" width="54" height="116" fill="none" stroke="'+c.line+'" stroke-width="1"/>',
    '<rect x="526" y="212" width="54" height="116" fill="none" stroke="'+c.line+'" stroke-width="1"/>',
    '<rect x="220" y="240" width="20" height="60" fill="none" stroke="'+c.line+'" stroke-width=".7"/>',
    '<rect x="560" y="240" width="20" height="60" fill="none" stroke="'+c.line+'" stroke-width=".7"/>',
    '<circle cx="261" cy="280" r="2" fill="'+c.line+'"/>',
    '<circle cx="539" cy="280" r="2" fill="'+c.line+'"/>',
    '<rect x="220" y="140" width="360" height="280" fill="none" stroke="'+c.line+'" stroke-width="1.2"/>',
    '<text x="400" y="280" text-anchor="middle" dominant-baseline="middle"'+
      ' font-family="JetBrains Mono,monospace" font-size="8" fill="rgba(255,255,255,0.14)"'+
      ' letter-spacing="2">ONERA</text>',
  ].join('');
}

/* ── Fill/hover colour by tier ───────────────────────── */
function _tierFill(tier, isAway) {
  if (isAway) return MAPS2_COLORS.away;
  if (tier==='club')  return MAPS2_COLORS.club;
  if (tier==='suite') return MAPS2_COLORS.suite;
  return MAPS2_COLORS.standard;
}
function _tierHov(tier, isAway) {
  if (isAway) return MAPS2_COLORS.awayHov;
  if (tier==='club')  return MAPS2_COLORS.clubHov;
  if (tier==='suite') return MAPS2_COLORS.suiteHov;
  return MAPS2_COLORS.standardHov;
}

/* ── Build complete SVG for one stadium ─────────────── */
function buildStadiumSVG_v2(clubKey) {
  var def = STADIUM_DEFS_V2[clubKey];
  if (!def) return '<p style="color:var(--muted);padding:20px;font-size:13px;">Map not yet available.</p>';

  var c = MAPS2_COLORS;
  var parts = [
    '<svg id="stadv2-'+clubKey+'" viewBox="0 0 800 560"',
    ' style="width:100%;display:block;" xmlns="http://www.w3.org/2000/svg"',
    ' role="img" aria-label="'+def.name+' seating map">',
    '<defs><style>',
    '.mb2{transition:opacity .12s,filter .12s;cursor:pointer;}',
    '.mb2:hover{filter:brightness(1.35);}',
    '</style></defs>',
    '<rect width="800" height="560" fill="'+c.bg+'"/>',
    '<rect x="10" y="10" width="780" height="540" rx="10" fill="'+c.bowl+'"/>',
  ];

  def.stands.forEach(function(stand) {
    var fill = _tierFill(stand.tier, stand.isAway);
    var hov  = _tierHov(stand.tier, stand.isAway);

    stand.blocks.forEach(function(block) {
      parts.push(
        '<polygon class="mb2"'+
        ' id="blk-'+clubKey+'-'+block.id+'"'+
        ' data-club="'+clubKey+'"'+
        ' data-block="'+block.id+'"'+
        ' data-stand="'+stand.id+'"'+
        ' data-tier="'+stand.tier+'"'+
        ' data-away="'+(stand.isAway?'1':'0')+'"'+
        ' points="'+block.pts+'"'+
        ' fill="'+fill+'"'+
        ' stroke="'+c.border+'" stroke-width="0.6"'+
        ' aria-label="Block '+block.id+', '+stand.name+', '+stand.tier+'"'+
        ' onmouseenter="mapsHover(this,\''+hov+'\')"'+
        ' onmouseleave="mapsLeave(this)"'+
        ' onclick="mapsBlockClick(\''+clubKey+'\',\''+stand.id+'\',\''+block.id+'\')"'+
        '/>'
      );
    });

    /* Stand centre label */
    if (stand.labelX) {
      parts.push(
        '<text x="'+stand.labelX+'" y="'+stand.labelY+'"'+
        ' text-anchor="middle" dominant-baseline="middle"'+
        ' font-family="JetBrains Mono,monospace" font-size="6.5"'+
        ' fill="'+c.label+'" letter-spacing="1.1" pointer-events="none">'+
        stand.label+'</text>'
      );
    }
  });

  parts.push(_pitchSVG_v2());
  parts.push('</svg>');
  return parts.join('');
}

/* ── Hover handlers ─────────────────────────────────── */
function mapsHover(el, hov) {
  el._origFill = el._origFill || el.getAttribute('fill');
  el.setAttribute('fill', hov);
}
function mapsLeave(el) {
  if (el._origFill) el.setAttribute('fill', el._origFill);
}
```

- [ ] **Step 2: Open `http://localhost:3000` — start server if needed**

```bash
node serve.mjs
```

- [ ] **Step 3: Load any UK fixture event page. Confirm no JS errors in console. Map area will show "Map not yet available." — that's correct at this stage.**

- [ ] **Step 4: Commit**

```bash
git add onera-tickets/js/stadium-maps-v2.js
git commit -m "feat: add stadium-maps-v2 scaffold — renderer, subdivideStand helper, colour palette"
```

---

## Phase 2 — First 3 Stadium Definitions

### Task 4: Stamford Bridge (Chelsea)

**Files:**
- Modify: `onera-tickets/js/stadium-maps-v2.js` (append Chelsea definition)

**Block data confirmed:** L08–L16, U08–U17, SL1–SL8, SU1–SU8, ELS1–ELS4, ELN1–ELN2, EU1/3/5/7, WL1–WL8, WClub suites, WU1–WU8. Away: SL1–SL3, SU1–SU3.

- [ ] **Step 1: Verify coordinates against seating plan**

Open [https://ticket-compare.com/stadiums/stamford-bridge/seating-plan/](https://ticket-compare.com/stadiums/stamford-bridge/seating-plan/) and [https://seatpick.com/stamford-bridge/seating-plan](https://seatpick.com/stamford-bridge/seating-plan). Confirm: West Stand is significantly deeper than East. Matthew Harding is North. Shed End is South. Away blocks SL1–SL3 / SU1–SU3 are in the south-west corner.

- [ ] **Step 2: Append Chelsea definition to stadium-maps-v2.js**

```js
(function() {
  var defs = [
    /* Matthew Harding Lower — North, Standard */
    { id:'mhl', name:'Matthew Harding Lower', tier:'standard',
      label:'MH LOWER', labelX:400, labelY:112,
      p1:[196,86],  p2:[220,140], p3:[580,140], p4:[604,86],
      labels:['L08','L09','L10','L11','L12','L13','L14','L15','L16'] },

    /* Matthew Harding Upper — North, Club */
    { id:'mhu', name:'Matthew Harding Upper', tier:'club',
      label:'MH UPPER', labelX:400, labelY:56,
      p1:[190,26],  p2:[196,86],  p3:[604,86],  p4:[610,26],
      labels:['U08','U09','U10','U11','U12','U13','U14','U15','U16','U17'] },

    /* Shed End Lower Home — South, Standard */
    { id:'shel', name:'Shed End Lower', tier:'standard',
      label:'SHED LOWER', labelX:488, labelY:448,
      p1:[355,476], p2:[355,420], p3:[580,420], p4:[580,476],
      labels:['SL4','SL5','SL6','SL7','SL8'] },

    /* Shed End Lower Away — South, Standard (away) */
    { id:'shel_away', name:'Shed End Lower', tier:'standard', isAway:true,
      label:'', labelX:0, labelY:0,
      p1:[220,476], p2:[220,420], p3:[355,420], p4:[355,476],
      labels:['SL1','SL2','SL3'] },

    /* Shed End Upper Home — South, Club */
    { id:'sheu', name:'Shed End Upper', tier:'club',
      label:'SHED UPPER', labelX:488, labelY:500,
      p1:[355,524], p2:[355,476], p3:[580,476], p4:[580,524],
      labels:['SU4','SU5','SU6','SU7','SU8'] },

    /* Shed End Upper Away — South, Club (away) */
    { id:'sheu_away', name:'Shed End Upper', tier:'club', isAway:true,
      label:'', labelX:0, labelY:0,
      p1:[220,524], p2:[220,476], p3:[355,476], p4:[355,524],
      labels:['SU1','SU2','SU3'] },

    /* West Stand Lower — West, Standard */
    { id:'wsl', name:'West Stand Lower', tier:'standard',
      label:'WEST LOWER', labelX:174, labelY:280,
      p1:[126,140], p2:[220,140], p3:[220,420], p4:[126,420],
      labels:['WL1','WL2','WL3','WL4','WL5','WL6','WL7','WL8'] },

    /* West Stand Club — West, Suite */
    { id:'wsc', name:'West Stand Club', tier:'suite',
      label:'WEST CLUB', labelX:100, labelY:280,
      p1:[74,140],  p2:[126,140], p3:[126,420], p4:[74,420],
      labels:['Bonetti','Canalettos','Canoville','Harris','Osgood','Hollins'] },

    /* West Stand Upper — West, Club */
    { id:'wsu', name:'West Stand Upper', tier:'club',
      label:'WEST UPPER', labelX:50, labelY:280,
      p1:[24,140],  p2:[74,140],  p3:[74,420],  p4:[24,420],
      labels:['WU1','WU2','WU3','WU4','WU5','WU6','WU7','WU8'] },

    /* East Stand Lower — East, Standard */
    { id:'esl', name:'East Stand Lower', tier:'standard',
      label:'EAST LOWER', labelX:617, labelY:280,
      p1:[654,140], p2:[580,140], p3:[580,420], p4:[654,420],
      labels:['ELN1','ELN2','ELS1','ELS2','ELS3','ELS4'] },

    /* East Stand Upper — East, Club */
    { id:'esu', name:'East Stand Upper', tier:'club',
      label:'EAST UPPER', labelX:680, labelY:280,
      p1:[704,140], p2:[654,140], p3:[654,420], p4:[704,420],
      labels:['EU1','EU3','EU5','EU7'] },
  ];

  STADIUM_DEFS_V2['che'] = {
    name: 'Stamford Bridge',
    stands: defs.map(buildStand)
  };
})();
```

- [ ] **Step 3: Wire to a Chelsea fixture in event.html temporarily**

In `event.html`, find the stadium map container and add this temporarily to test:
```html
<script>
  document.getElementById('stad-map-v2').innerHTML = buildStadiumSVG_v2('che');
</script>
```
(Full event.html wiring happens in Task 28 — this is just visual smoke-test.)

- [ ] **Step 4: Screenshot and verify**

```bash
node screenshot.mjs http://localhost:3000/event.html?id=CHE-vs-ARS stamford-bridge
```

Check: West Stand is visibly deeper than East. MH Lower visible at top. Shed End at bottom. Away blocks (SL1–3, SU1–3) in blue at south-west corner.

- [ ] **Step 5: Commit**

```bash
git add onera-tickets/js/stadium-maps-v2.js
git commit -m "feat: add Stamford Bridge SVG map — real block numbers, away sections"
```

---

### Task 5: Emirates Stadium (Arsenal)

**Files:**
- Modify: `onera-tickets/js/stadium-maps-v2.js`

**Block data confirmed:** NB Lower 5–12, NB Upper 95–108, East Lower 13–20, East Upper 109–116, Clock End Lower 21–28, Clock End Upper 117–130, West Lower 1–4/29–32, West Club (Diamond), West Upper 91–94/131–134. Away: blocks 21–25 Clock End Lower (south-east corner).

- [ ] **Step 1: Verify against seating plan**

Open [https://www.arsenal.com/emirates-stadium/emirates-stadium-seating-plan](https://www.arsenal.com/emirates-stadium/emirates-stadium-seating-plan). Confirm: symmetrical oval, North Bank at top, Clock End at bottom, West Stand main on left. Away section is SE corner of Clock End.

- [ ] **Step 2: Append Arsenal definition**

```js
(function() {
  /* Emirates is larger than SB — stands are deeper */
  var defs = [
    /* North Bank Lower */
    { id:'nbl', name:'North Bank Lower', tier:'standard',
      label:'NORTH LOWER', labelX:400, labelY:98,
      p1:[192,54],  p2:[220,140], p3:[580,140], p4:[608,54],
      labels:['5','6','7','8','9','10','11','12'] },

    /* North Bank Upper */
    { id:'nbu', name:'North Bank Upper', tier:'standard',
      label:'NORTH UPPER', labelX:400, labelY:30,
      p1:[182,8],   p2:[192,54],  p3:[608,54],  p4:[618,8],
      labels:['95','96','97','98','99','100','101','102','103','104','105','106','107','108'] },

    /* Clock End Lower Home — blocks 26–28 */
    { id:'cel', name:'Clock End Lower', tier:'standard',
      label:'CLOCK LOWER', labelX:490, labelY:453,
      p1:[446,488], p2:[446,420], p3:[580,420], p4:[580,488],
      labels:['26','27','28'] },

    /* Clock End Lower Away — blocks 21–25 (SE corner) */
    { id:'cel_away', name:'Clock End Lower', tier:'standard', isAway:true,
      label:'', labelX:0, labelY:0,
      p1:[220,488], p2:[220,420], p3:[446,420], p4:[446,488],
      labels:['21','22','23','24','25'] },

    /* Clock End Upper */
    { id:'ceu', name:'Clock End Upper', tier:'standard',
      label:'CLOCK UPPER', labelX:400, labelY:518,
      p1:[220,544], p2:[220,488], p3:[580,488], p4:[580,544],
      labels:['117','118','119','120','121','122','123','124','125','126','127','128','129','130'] },

    /* West Stand Lower */
    { id:'wsl', name:'West Stand Lower', tier:'standard',
      label:'WEST LOWER', labelX:154, labelY:280,
      p1:[88,140],  p2:[220,140], p3:[220,420], p4:[88,420],
      labels:['1','2','3','4','29','30','31','32'] },

    /* West Stand Diamond Club — Suite */
    { id:'wsc', name:'Diamond Club', tier:'suite',
      label:'DIAMOND', labelX:58, labelY:280,
      p1:[36,140],  p2:[88,140],  p3:[88,420],  p4:[36,420],
      labels:['Diamond-N','Box-A','Box-B','Directors','Box-C','Diamond-S'] },

    /* West Stand Upper */
    { id:'wsu', name:'West Stand Upper', tier:'club',
      label:'WEST UPPER', labelX:20, labelY:280,
      p1:[6,140],   p2:[36,140],  p3:[36,420],  p4:[6,420],
      labels:['91','92','93','94','131','132','133','134'] },

    /* East Stand Lower */
    { id:'esl', name:'East Stand Lower', tier:'standard',
      label:'EAST LOWER', labelX:646, labelY:280,
      p1:[706,140], p2:[580,140], p3:[580,420], p4:[706,420],
      labels:['13','14','15','16','17','18','19','20'] },

    /* East Stand Upper */
    { id:'esu', name:'East Stand Upper', tier:'standard',
      label:'EAST UPPER', labelX:736, labelY:280,
      p1:[766,140], p2:[706,140], p3:[706,420], p4:[766,420],
      labels:['109','110','111','112','113','114','115','116'] },
  ];

  STADIUM_DEFS_V2['ars'] = {
    name: 'Emirates Stadium',
    stands: defs.map(buildStand)
  };
})();
```

- [ ] **Step 3: Screenshot and verify**

```bash
node screenshot.mjs http://localhost:3000/event.html?id=ARS-vs-CHE emirates
```

Check: symmetrical shape, away blocks in blue at bottom-left of Clock End, West Stand deeper than East.

- [ ] **Step 4: Commit**

```bash
git add onera-tickets/js/stadium-maps-v2.js
git commit -m "feat: add Emirates Stadium SVG map — real block numbers, away section"
```

---

### Task 6: Old Trafford (Manchester United)

**Files:**
- Modify: `onera-tickets/js/stadium-maps-v2.js`

**Block data confirmed:** SAF Stand (North) Lower N1401–N1413, Upper N3401–N3408. Sir Bobby Charlton (South) Lower S121–S128, Upper S221–S229. Stretford End (West) Lower W201–W212, Upper W3101–W3106. East Stand Lower E133–E139/E233–E239, Upper E331–E336. Away: E132, E230–E232 (south corner of East Stand).

Note: Old Trafford — pitch runs East–West in SVG. North (top) = SAF Stand (massive, 3-tier). South (bottom) = Sir Bobby Charlton Stand. West (left) = Stretford End. East (right) = Munich End.

- [ ] **Step 1: Verify against seating plan**

Open [https://ticket-compare.com/stadiums/old-trafford/seating-plan/](https://ticket-compare.com/stadiums/old-trafford/seating-plan/) and [https://www.manutd.com](https://www.manutd.com). Confirm: SAF Stand (North) is noticeably deeper/taller (3 tiers). Sir Bobby Charlton Stand (South) is shallower. Away fans in the south-east corner (East Stand, lower).

- [ ] **Step 2: Append Old Trafford definition**

```js
(function() {
  /* SAF Stand (North) is deeper — 3 tiers visible in SVG */
  var defs = [
    /* SAF Stand Lower — North longside, Standard */
    { id:'safl', name:'Sir Alex Ferguson Stand Lower', tier:'standard',
      label:'SAF LOWER', labelX:400, labelY:110,
      p1:[220,78],  p2:[220,140], p3:[580,140], p4:[580,78],
      labels:['N1401','N1402','N1403','N1404','N1405','N1406','N1407',
              'N1408','N1409','N1410','N1411','N1412','N1413'] },

    /* SAF Stand Upper — North, Club */
    { id:'safu', name:'Sir Alex Ferguson Stand Upper', tier:'club',
      label:'SAF UPPER', labelX:400, labelY:44,
      p1:[220,22],  p2:[220,78],  p3:[580,78],  p4:[580,22],
      labels:['N3401','N3402','N3403','N3404','N3405','N3406','N3407','N3408'] },

    /* Sir Bobby Charlton Lower — South longside, Standard */
    { id:'sbcl', name:'Sir Bobby Charlton Stand Lower', tier:'standard',
      label:'SBC LOWER', labelX:400, labelY:449,
      p1:[220,420], p2:[220,478], p3:[580,478], p4:[580,420],
      labels:['S121','S122','S123','S124','S125','S126','S127','S128'] },

    /* Sir Bobby Charlton Upper — South, Club */
    { id:'sbcu', name:'Sir Bobby Charlton Stand Upper', tier:'club',
      label:'SBC UPPER', labelX:400, labelY:502,
      p1:[220,478], p2:[220,526], p3:[580,526], p4:[580,478],
      labels:['S221','S222','S223','DB','S224','S226','S227','S228','S229'] },

    /* Sir Bobby Charlton Suite — South, Suite */
    { id:'sbcs', name:'Sir Bobby Charlton Suites', tier:'suite',
      label:'SBC SUITE', labelX:400, labelY:540,
      p1:[220,526], p2:[220,548], p3:[580,548], p4:[580,526],
      labels:['Suite-1','Suite-2','Suite-3','Suite-4','Suite-5'] },

    /* Stretford End Lower — West goal end, Standard */
    { id:'sel', name:'Stretford End Lower', tier:'standard',
      label:'STRETFORD LWR', labelX:100, labelY:280,
      p1:[136,140], p2:[220,140], p3:[220,420], p4:[136,420],
      labels:['W201','W202','W203','W204','W205','W206',
              'W207','W208','W209','W210','W211','W212'] },

    /* Stretford End Upper — West, Club */
    { id:'seu', name:'Stretford End Upper', tier:'club',
      label:'STRETFORD UPR', labelX:62, labelY:280,
      p1:[64,140],  p2:[136,140], p3:[136,420], p4:[64,420],
      labels:['W3101','W3102','W3103','W3104','W3105','W3106'] },

    /* East Stand Lower Home — East goal end, Standard */
    { id:'esl', name:'East Stand Lower', tier:'standard',
      label:'EAST LOWER', labelX:644, labelY:220,
      p1:[664,140], p2:[580,140], p3:[580,340], p4:[664,340],
      labels:['E133','E134','E135','E136','E137','E138','E139',
              'E233','E234','E235','E236','E237','E238','E239'] },

    /* East Stand Lower Away — SE corner, Standard */
    { id:'esl_away', name:'East Stand Lower', tier:'standard', isAway:true,
      label:'', labelX:0, labelY:0,
      p1:[664,340], p2:[580,340], p3:[580,420], p4:[664,420],
      labels:['E132','E230','E231','E232'] },

    /* East Stand Upper — East, Club */
    { id:'esu', name:'East Stand Upper', tier:'club',
      label:'EAST UPPER', labelX:704, labelY:280,
      p1:[724,140], p2:[664,140], p3:[664,420], p4:[724,420],
      labels:['E331','E332','E333','E334','E335','E336'] },
  ];

  STADIUM_DEFS_V2['mnu'] = {
    name: 'Old Trafford',
    stands: defs.map(buildStand)
  };
})();
```

- [ ] **Step 3: Screenshot and verify**

```bash
node screenshot.mjs http://localhost:3000/event.html?id=MAN-vs-LIV old-trafford
```

Check: SAF Stand (top) visibly deeper than SBC Stand (bottom). Stretford End on left. Away blocks in blue at bottom-right corner.

- [ ] **Step 4: Commit**

```bash
git add onera-tickets/js/stadium-maps-v2.js
git commit -m "feat: add Old Trafford SVG map — real block numbers, away section"
```

---

## Phase 3 — Remaining 17 Stadiums

Each stadium follows the same pattern. For every task below:

**Research method (same for all 17):**
1. Go to `https://ticket-compare.com/stadiums/[club-name]/seating-plan/`
2. Also check `https://seatpick.com/[stadium-name]/seating-plan`
3. Record: stand names, tier breakdown (lower/club/upper), real block codes, away section location
4. Note the relative depths of each stand (main stand = deepest)
5. Map stand corners to the coordinate system in the header of this plan
6. Use `subdivideStand()` with real block labels

**Template for each stadium:**
```js
(function() {
  var defs = [
    { id:'[stand-id]', name:'[Stand Name]', tier:'standard|club|suite',
      label:'[SHORT LABEL]', labelX:[x], labelY:[y],
      p1:[ox,oy], p2:[ix,iy], p3:[ix2,iy2], p4:[ox2,oy2],
      labels:['BLK1','BLK2',...] },
    // away stand:
    { id:'[stand-id]_away', name:'[Stand Name]', tier:'standard', isAway:true,
      label:'', labelX:0, labelY:0,
      p1:[...], p2:[...], p3:[...], p4:[...],
      labels:['AWAY-BLK1','AWAY-BLK2'] },
  ];
  STADIUM_DEFS_V2['[key]'] = { name:'[Stadium Name]', stands: defs.map(buildStand) };
})();
```

---

### Task 7: Liverpool — Anfield (`lfc`)

- Research URL: `https://ticket-compare.com/stadiums/anfield/seating-plan/`
- Key stands: The Kop (South), Anfield Road End (North, 3-tier post-2023), Main Stand (West, 3 tiers), Kenny Dalglish Stand (East, 2 tiers)
- Away section: Anfield Road End upper, corner nearest Kenny Dalglish Stand
- Key shape note: Main Stand is deepest. The Kop is a large, steep single-tier end.
- Key: `lfc`

- [ ] Research block numbers from ticket-compare + seatpick
- [ ] Define corners using coordinate system, build `defs` array
- [ ] Append `STADIUM_DEFS_V2['lfc']` to stadium-maps-v2.js
- [ ] Screenshot: `node screenshot.mjs http://localhost:3000/event.html?id=LIV-vs-MCI anfield`
- [ ] Verify: Kop at bottom, Main Stand on left (deeper), away section blue in upper-right corner
- [ ] `git commit -m "feat: add Anfield SVG map"`

---

### Task 8: Manchester City — Etihad Stadium (`mci`)

- Research URL: `https://ticket-compare.com/stadiums/etihad-stadium/seating-plan/`
- Key stands: Colin Bell (North), Academy Stand (South), East Stand main (3 tiers, incl. Tunnel Club), West Stand
- Away section: Colin Bell Stand upper corner
- Key shape note: Modern symmetrical bowl. East Stand slightly deeper (main/hospitality).
- Key: `mci`

- [ ] Research block numbers
- [ ] Build `defs` array with corners
- [ ] Append `STADIUM_DEFS_V2['mci']`
- [ ] Screenshot + verify
- [ ] `git commit -m "feat: add Etihad Stadium SVG map"`

---

### Task 9: Tottenham — Tottenham Hotspur Stadium (`tot`)

- Research URL: `https://ticket-compare.com/stadiums/tottenham-hotspur-stadium/seating-plan/`
- Key stands: North Stand (massive single tier), South Stand (3 tiers), East Stand, West Stand (Gold Premium)
- Away section: South Stand upper, south-east corner
- Key shape note: North Stand notably deeper than others (17,500 single tier).
- Key: `tot`

- [ ] Research block numbers
- [ ] Build `defs` array
- [ ] Append `STADIUM_DEFS_V2['tot']`
- [ ] Screenshot + verify: North Stand visibly largest
- [ ] `git commit -m "feat: add Tottenham Hotspur Stadium SVG map"`

---

### Task 10: Aston Villa — Villa Park (`avl`)

- Research URL: `https://ticket-compare.com/stadiums/villa-park/seating-plan/`
- Key stands: Holte End (North), Trinity Road Stand (West, main), Doug Ellis Stand (East), North Stand / Witton Lane
- Away section: Doug Ellis Stand lower, corner area
- Key: `avl`

- [ ] Research + build + commit: `git commit -m "feat: add Villa Park SVG map"`

---

### Task 11: Newcastle — St James' Park (`new`)

- Research URL: `https://ticket-compare.com/stadiums/st-james-park/seating-plan/`
- Key stands: Gallowgate End (West/South), Milburn Stand (West, main), Sir John Hall Stand, Leazes End
- Key shape note: St James' Park has a dramatic hillside setting; stands are unusually tall for capacity.
- Away section: Leazes End upper
- Key: `new`

- [ ] Research + build + commit: `git commit -m "feat: add St James' Park SVG map"`

---

### Task 12: Nottingham Forest — City Ground (`nfo`)

- Research URL: `https://ticket-compare.com/stadiums/city-ground/seating-plan/`
- Key stands: Brian Clough Stand (South, main), Peter Taylor Stand (North), Trent End (East, riverside), Bridgford Stand (West)
- Away section: Bridgford Stand upper corner
- Key: `nfo`

- [ ] Research + build + commit: `git commit -m "feat: add City Ground SVG map"`

---

### Task 13: Fulham — Craven Cottage (`ful`)

- Research URL: `https://ticket-compare.com/stadiums/craven-cottage/seating-plan/`
- Key stands: Riverside Stand (West, new 2024), Johnny Haynes Stand (South, historic), Hammersmith End (East), Putney End (North)
- Key shape note: Craven Cottage has an asymmetric footprint; the new Riverside Stand is taller than the Johnny Haynes Stand.
- Away section: Putney End upper
- Key: `ful`

- [ ] Research + build + commit: `git commit -m "feat: add Craven Cottage SVG map"`

---

### Task 14: Brentford — Gtech Community Stadium (`bre`)

- Research URL: `https://ticket-compare.com/stadiums/brentford-community-stadium/seating-plan/`
- Key shape note: Compact modern ground (17,250). All 4 stands relatively similar depth.
- Away section: research on-site
- Key: `bre`

- [ ] Research + build + commit: `git commit -m "feat: add Gtech Community Stadium SVG map"`

---

### Task 15: Brighton — Amex Stadium (`bha`)

- Research URL: `https://ticket-compare.com/stadiums/amex-stadium/seating-plan/`
- Key stands: North Stand, South Stand, East Stand (main), West Stand
- Away section: North Stand corner
- Key: `bha`

- [ ] Research + build + commit: `git commit -m "feat: add Amex Stadium SVG map"`

---

### Task 16: Crystal Palace — Selhurst Park (`cry`)

- Research URL: `https://ticket-compare.com/stadiums/selhurst-park/seating-plan/`
- Key stands: Holmesdale Road End (South, steep), Arthur Wait Stand (East, main), Whitehorse Lane Stand (North), Main Stand (West)
- Key shape note: Selhurst Park is an older asymmetric ground; the Holmesdale End is notably steep.
- Away section: Whitehorse Lane upper
- Key: `cry`

- [ ] Research + build + commit: `git commit -m "feat: add Selhurst Park SVG map"`

---

### Task 17: Bournemouth — Vitality Stadium (`bou`)

- Research URL: `https://ticket-compare.com/stadiums/vitality-stadium/seating-plan/`
- Key shape note: Compact ground (~11,300). Relatively shallow stands all round.
- Away section: research on-site
- Key: `bou`

- [ ] Research + build + commit: `git commit -m "feat: add Vitality Stadium SVG map"`

---

### Task 18: Ipswich — Portman Road (`ips`)

- Research URL: `https://ticket-compare.com/stadiums/portman-road/seating-plan/`
- Key stands: North Stand, South Stand (Sir Alf Ramsey), Cobbold Stand (East, main), Sir Bobby Robson Stand (West)
- Away section: North Stand blocks (research exact)
- Key: `ips`

- [ ] Research + build + commit: `git commit -m "feat: add Portman Road SVG map"`

---

### Task 19: Leeds — Elland Road (`lee`)

- Research URL: `https://ticket-compare.com/stadiums/elland-road/seating-plan/`
- Key stands: South Stand (main), East Stand, North Stand (Kop), West Stand
- Away section: North Stand corner
- Key: `lee`

- [ ] Research + build + commit: `git commit -m "feat: add Elland Road SVG map"`

---

### Task 20: Sunderland — Stadium of Light (`sun`)

- Research URL: `https://ticket-compare.com/stadiums/stadium-of-light/seating-plan/`
- Key stands: North Stand (main, 3-tier), South Stand, East Stand, West Stand
- Away section: South Stand upper corner
- Key: `sun`

- [ ] Research + build + commit: `git commit -m "feat: add Stadium of Light SVG map"`

---

### Task 21: Coventry — CBS Arena (`cov`)

- Research URL: `https://ticket-compare.com/stadiums/coventry-building-society-arena/seating-plan/` or `https://seatpick.com/cbs-arena/seating-plan`
- Key shape note: Modern multi-use arena (32,609). 4 stands.
- Away section: research on-site
- Key: `cov`

- [ ] Research + build + commit: `git commit -m "feat: add CBS Arena SVG map"`

---

### Task 22: Hull — MKM Stadium (`hul`)

- Research URL: `https://ticket-compare.com/stadiums/mkm-stadium/seating-plan/`
- Key shape note: Modern oval bowl (25,586).
- Away section: research on-site
- Key: `hul`

- [ ] Research + build + commit: `git commit -m "feat: add MKM Stadium SVG map"`

---

### Task 23: Everton — Hill Dickinson Stadium (`eve`)

- Research URL: `https://www.evertonfc.com/tickets/seating-plan` (check if plan is published; stadium is brand new as of 2026)
- Also check: `https://seatpick.com/hill-dickinson-stadium/seating-plan`
- Key stands (from stadium design): North Stand (main), South Stand, East Stand, West Stand (Goodison Way End)
- Away section: research on-site; if no block data published yet, render 4 stand-level sections only with labels and NO block subdivision (set `labels: ['[Stand]']` with a single block per stand)
- Key: `eve`

**Fallback if no block data available:**
```js
/* Everton placeholder — stand-level only, no blocks */
STADIUM_DEFS_V2['eve'] = {
  name: 'Hill Dickinson Stadium',
  stands: [
    buildStand({ id:'ns', name:'North Stand', tier:'standard',
      label:'NORTH', labelX:400, labelY:100,
      p1:[196,66], p2:[220,140], p3:[580,140], p4:[604,66],
      labels:['North Stand'] }),
    buildStand({ id:'ss', name:'South Stand', tier:'standard',
      label:'SOUTH', labelX:400, labelY:460,
      p1:[220,420], p2:[220,494], p3:[580,494], p4:[580,420],
      labels:['South Stand'] }),
    buildStand({ id:'ws', name:'West Stand', tier:'club',
      label:'WEST', labelX:154, labelY:280,
      p1:[88,140], p2:[220,140], p3:[220,420], p4:[88,420],
      labels:['West Stand'] }),
    buildStand({ id:'es', name:'East Stand', tier:'standard',
      label:'EAST', labelX:646, labelY:280,
      p1:[712,140], p2:[580,140], p3:[580,420], p4:[712,420],
      labels:['East Stand'] }),
  ]
};
```

- [ ] Check if block data is available at the Everton ticketing site
- [ ] Build full blocks if available; use fallback if not
- [ ] `git commit -m "feat: add Hill Dickinson Stadium SVG map (or placeholder)"`

---

## Phase 4 — Maps UI

### Task 24: Selection state + block click handler + popover

**Files:**
- Write: `onera-tickets/js/maps-ui.js`

- [ ] **Step 1: Write the core MapsUI object**

```js
/* ═══════════════════════════════════════════════════════
   ONERA — Maps UI v2
   Selection state, popover, cart, booking flow.
═══════════════════════════════════════════════════════ */

var MapsUI = (function() {

  /* ── State ─────────────────────────────────────────── */
  var _clubKey   = null;
  var _fixture   = null;    // full fixture object from data.js
  var _selection = [];      // array of cart items

  /* cart item shape:
   {
     type: 'block' | 'stand',
     standId: string,
     standName: string,
     blockId: string | null,   // null when type==='stand'
     tier: 'standard'|'club'|'suite',
     isAway: boolean,
     qty: number,
     priceEach: number,
   }
  */

  /* ── Initialise for a fixture ────────────────────────*/
  function init(clubKey, fixture) {
    _clubKey  = clubKey;
    _fixture  = fixture;
    _selection = [];
    _renderPanel();
    _updateTrigger();
  }

  /* ── Block click (called from SVG inline onclick) ─── */
  function blockClick(clubKey, standId, blockId) {
    var stadDef = STADIUM_DEFS_V2[clubKey];
    if (!stadDef) return;
    var stand = stadDef.stands.find(function(s){ return s.id === standId; });
    if (!stand) return;

    var prices = _fixture && _fixture.prices ? _fixture.prices : null;
    var tierPrices = prices ? prices[stand.tier] : null;
    var blockPrice = tierPrices ? tierPrices.block : null;
    var standPrice = tierPrices ? tierPrices.stand : null;

    _showPopover(stand, blockId, blockPrice, standPrice);
  }

  /* ── Popover ─────────────────────────────────────── */
  function _showPopover(stand, blockId, blockPrice, standPrice) {
    var el = document.getElementById('map-popover');
    if (!el) return;

    var isSuite = stand.tier === 'suite';
    var isAway  = stand.isAway;

    var tierBadge = '<span class="tier-badge '+(isAway?'away':stand.tier)+'">'
      + (isAway ? 'Away' : stand.tier.charAt(0).toUpperCase()+stand.tier.slice(1)) + '</span>';

    var optionsHTML = '';

    if (isAway) {
      /* Away: stand-only, enquiry only */
      optionsHTML =
        '<div class="map-popover-options" style="grid-template-columns:1fr;">' +
        '<div class="map-popover-option" onclick="MapsUI.selectStand(\''+stand.id+'\',true)">' +
          '<div style="font-size:11px;color:var(--muted);">'+stand.name+'</div>' +
          (standPrice ? '<div class="map-popover-price">£'+standPrice+' <span style="font-size:10px;color:var(--muted)">/ head</span></div>' : '') +
          '<div class="map-popover-desc">Away allocation — Onera confirms availability</div>' +
          '<span class="map-popover-cta">Request this →</span>' +
        '</div></div>';
    } else if (isSuite) {
      /* Suite: block-only */
      optionsHTML =
        '<div class="map-popover-options" style="grid-template-columns:1fr;">' +
        '<div class="map-popover-option" onclick="MapsUI.selectBlock(\''+stand.id+'\',\''+blockId+'\')">' +
          '<div style="font-size:11px;color:var(--muted);">Block '+blockId+'</div>' +
          (blockPrice ? '<div class="map-popover-price">£'+blockPrice+' <span style="font-size:10px;color:var(--muted)">/ head</span></div>' : '') +
          '<div class="map-popover-desc">Private executive box — you are allocated to this box</div>' +
          '<span class="map-popover-cta">Select this box →</span>' +
        '</div></div>';
    } else {
      /* Standard/Club: both options */
      optionsHTML =
        '<div class="map-popover-options">' +
        '<div class="map-popover-option" onclick="MapsUI.selectBlock(\''+stand.id+'\',\''+blockId+'\')">' +
          '<div style="font-size:11px;color:var(--muted);">Block '+blockId+'</div>' +
          (blockPrice ? '<div class="map-popover-price">£'+blockPrice+' <span style="font-size:10px;color:var(--muted)">/ head</span></div>' : '') +
          '<div class="map-popover-desc">You are allocated specifically to Block '+blockId+'</div>' +
          '<span class="map-popover-cta">Select Block '+blockId+' →</span>' +
        '</div>' +
        '<div class="map-popover-option" onclick="MapsUI.selectStand(\''+stand.id+'\',false)">' +
          '<div style="font-size:11px;color:var(--muted);">'+stand.name+'</div>' +
          (standPrice ? '<div class="map-popover-price">£'+standPrice+' <span style="font-size:10px;color:var(--muted)">/ head</span></div>' : '') +
          '<div class="map-popover-desc">Onera allocates the best available block in this stand</div>' +
          '<span class="map-popover-cta">Select '+stand.name+' →</span>' +
        '</div></div>';
    }

    el.innerHTML =
      '<div style="margin-bottom:6px;display:flex;align-items:center;gap:8px;justify-content:space-between;">' +
        '<div>' + tierBadge + '</div>' +
        '<button class="map-popover-close" onclick="MapsUI.closePopover()">✕</button>' +
      '</div>' +
      '<div style="font-family:var(--font-display);font-size:15px;letter-spacing:.04em;text-transform:uppercase;margin-bottom:2px;">' + stand.name + '</div>' +
      optionsHTML;

    /* Position popover near the clicked block */
    el.classList.remove('is-hidden');
    /* Simple centre positioning — refine if needed */
    var wrap = document.getElementById('stad-map-wrap');
    if (wrap) {
      var r = wrap.getBoundingClientRect();
      el.style.left = Math.max(8, Math.min(r.width - 296, r.width/2 - 140)) + 'px';
      el.style.top  = '20px';
    }
  }

  function closePopover() {
    var el = document.getElementById('map-popover');
    if (el) el.classList.add('is-hidden');
  }

  /* ── Add to cart ─────────────────────────────────── */
  function selectBlock(standId, blockId) {
    closePopover();
    var stadDef = STADIUM_DEFS_V2[_clubKey];
    var stand = stadDef ? stadDef.stands.find(function(s){ return s.id === standId; }) : null;
    if (!stand) return;
    var prices = _fixture && _fixture.prices ? _fixture.prices[stand.tier] : null;
    _addItem({
      type: 'block',
      standId: standId,
      standName: stand.name,
      blockId: blockId,
      tier: stand.tier,
      isAway: stand.isAway || false,
      qty: 1,
      priceEach: prices ? prices.block : 0,
    });
  }

  function selectStand(standId, isAwayOverride) {
    closePopover();
    var stadDef = STADIUM_DEFS_V2[_clubKey];
    var stand = stadDef ? stadDef.stands.find(function(s){ return s.id === standId; }) : null;
    if (!stand) return;
    var prices = _fixture && _fixture.prices ? _fixture.prices[stand.tier] : null;
    var isAway = isAwayOverride || stand.isAway || false;
    _addItem({
      type: 'stand',
      standId: standId,
      standName: stand.name,
      blockId: null,
      tier: stand.tier,
      isAway: isAway,
      qty: 1,
      priceEach: prices ? prices.stand : 0,
    });
  }

  function _addItem(item) {
    /* Prevent duplicates */
    var exists = _selection.some(function(s) {
      return s.standId === item.standId && s.blockId === item.blockId && s.type === item.type;
    });
    if (!exists) {
      _selection.push(item);
      _highlightSelected();
      _renderPanel();
      _updateTrigger();
    }
  }

  function removeItem(idx) {
    _selection.splice(idx, 1);
    _highlightSelected();
    _renderPanel();
    _updateTrigger();
  }

  function setQty(idx, delta) {
    _selection[idx].qty = Math.max(1, (_selection[idx].qty || 1) + delta);
    _renderPanel();
  }

  /* ── Highlight selected blocks on SVG ────────────── */
  function _highlightSelected() {
    if (!_clubKey) return;
    var allBlocks = document.querySelectorAll('#stadv2-'+_clubKey+' .mb2');
    var selectedIds = _selection.reduce(function(acc, item) {
      if (item.type === 'block') acc.push('blk-'+_clubKey+'-'+item.blockId);
      return acc;
    }, []);
    var selectedStands = _selection.reduce(function(acc, item) {
      if (item.type === 'stand') acc.push(item.standId);
      return acc;
    }, []);
    allBlocks.forEach(function(el) {
      var id = el.id;
      var standId = el.getAttribute('data-stand');
      var isBlockSel = selectedIds.indexOf(id) !== -1;
      var isStandSel = selectedStands.indexOf(standId) !== -1;
      el.style.opacity = (isBlockSel || isStandSel || _selection.length === 0) ? '1' : '0.35';
    });
  }

  /* ── Render panel ────────────────────────────────── */
  function _renderPanel() {
    var body = document.getElementById('sel-panel-body');
    var footer = document.getElementById('sel-panel-footer');
    if (!body) return;

    if (_selection.length === 0) {
      body.innerHTML = '<p class="sel-panel-empty">Click any block or stand on the map to start your selection.</p>';
      if (footer) footer.innerHTML = '';
      return;
    }

    var total = _selection.reduce(function(sum, item) {
      return sum + (item.priceEach * (item.qty || 1));
    }, 0);

    body.innerHTML = _selection.map(function(item, i) {
      var tierBadge = '<span class="tier-badge '+(item.isAway?'away':item.tier)+'">'+
        (item.isAway?'Away':item.tier.charAt(0).toUpperCase()+item.tier.slice(1))+'</span>';
      var label = item.type === 'block'
        ? 'Block ' + item.blockId + ', ' + item.standName
        : item.standName + ' — any block';
      var lineTotal = item.priceEach * (item.qty || 1);
      return '<div class="cart-item">'+
        '<div class="cart-item-info">'+
          '<div class="cart-item-name">'+label+'</div>'+
          '<div class="cart-item-meta">'+tierBadge+' · £'+item.priceEach+'/head</div>'+
          '<div class="qty-stepper">'+
            '<button class="qty-btn" onclick="MapsUI.setQty('+i+',-1)">−</button>'+
            '<span class="qty-val">'+(item.qty||1)+'</span>'+
            '<button class="qty-btn" onclick="MapsUI.setQty('+i+',1)">+</button>'+
          '</div>'+
        '</div>'+
        '<div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;">'+
          '<button class="cart-item-remove" onclick="MapsUI.removeItem('+i+')" aria-label="Remove">✕</button>'+
          '<span class="cart-item-price">£'+lineTotal+'</span>'+
        '</div>'+
      '</div>';
    }).join('');

    /* Has Stripe link for any selected tier? */
    var hasStripe = _fixture && _selection.some(function(item) {
      var tierKey = item.tier + 'Link';
      return _fixture[tierKey] && _fixture[tierKey].length > 0;
    });

    var hasEnquiry = _selection.some(function(item) { return item.isAway; }) ||
      (_fixture && _selection.some(function(item) {
        var tierKey = item.tier + 'Link';
        return !_fixture[tierKey] || !_fixture[tierKey].length;
      }));

    var footerHTML =
      '<div class="cart-total-row">' +
        '<span class="cart-total-label">Total</span>' +
        '<span class="cart-total-amount">£'+total+'</span>' +
      '</div>';

    if (hasStripe) {
      /* Use first matching Stripe link */
      var stripeLink = '';
      _selection.forEach(function(item) {
        if (!stripeLink) {
          var k = item.tier+'Link';
          if (_fixture[k]) stripeLink = _fixture[k];
        }
      });
      footerHTML += '<a href="'+stripeLink+'" class="btn-book" target="_blank" rel="noopener">Book Now · £'+total+'</a>';
    }
    if (hasEnquiry) {
      footerHTML += '<button class="btn-enquire" onclick="MapsUI.openEnquiry()">Request via Enquiry</button>';
    }

    if (footer) footer.innerHTML = footerHTML;
  }

  /* ── Mobile trigger ──────────────────────────────── */
  function _updateTrigger() {
    var trigger = document.getElementById('sel-trigger');
    if (!trigger) return;
    if (_selection.length === 0) {
      trigger.classList.add('is-hidden');
    } else {
      trigger.classList.remove('is-hidden');
      trigger.textContent = _selection.length + ' selected — View';
    }
  }

  function togglePanel() {
    var panel = document.getElementById('sel-panel');
    if (panel) panel.classList.toggle('is-open');
  }

  /* ── Enquiry modal ───────────────────────────────── */
  function openEnquiry() {
    var overlay = document.getElementById('enquiry-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'enquiry-overlay';
      overlay.className = 'enquiry-modal-overlay';
      document.body.appendChild(overlay);
    }

    var selSummary = _selection.map(function(item) {
      return (item.type==='block'?'Block '+item.blockId+', ':'')+item.standName+' × '+(item.qty||1);
    }).join('\n');

    var fixtureName = _fixture ? (_fixture.home + ' v ' + _fixture.away) : '';
    var fixtureDate = _fixture ? _fixture.date : '';

    var formspreeId = (window.FORMSPREE_ID || 'YOUR_FORM_ID');

    overlay.innerHTML =
      '<div class="enquiry-modal" role="dialog" aria-modal="true">' +
        '<button style="position:absolute;top:12px;right:14px;background:none;border:none;color:var(--muted);font-size:18px;cursor:pointer;" onclick="MapsUI.closeEnquiry()">✕</button>' +
        '<h3>Request Seats</h3>' +
        '<form action="https://formspree.io/f/'+formspreeId+'" method="POST" onsubmit="MapsUI._enquirySubmit(event,this)">' +
          '<input type="hidden" name="fixture" value="'+fixtureName+' — '+fixtureDate+'">' +
          '<input type="hidden" name="selection" value="'+selSummary.replace(/"/g,'&quot;')+'">' +
          '<div class="enquiry-field"><label>Name</label><input name="name" required placeholder="Your full name"></div>' +
          '<div class="enquiry-field"><label>Email</label><input name="email" type="email" required placeholder="your@email.com"></div>' +
          '<div class="enquiry-field"><label>Selection</label>' +
            '<textarea name="notes" rows="3">'+selSummary+'</textarea>' +
          '</div>' +
          '<button type="submit" class="btn-book" style="margin-top:4px;">Send Request</button>' +
        '</form>' +
      '</div>';

    overlay.style.display = 'flex';
    overlay.addEventListener('click', function(e) {
      if (e.target === overlay) closeEnquiry();
    });
  }

  function closeEnquiry() {
    var overlay = document.getElementById('enquiry-overlay');
    if (overlay) overlay.style.display = 'none';
  }

  function _enquirySubmit(e, form) {
    e.preventDefault();
    fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { 'Accept': 'application/json' }
    }).then(function(r) {
      if (r.ok) {
        form.innerHTML = '<p style="color:var(--accent);font-family:var(--font-mono);font-size:13px;padding:20px 0;">Request sent — we\'ll be in touch within 24 hours.</p>';
      } else {
        form.innerHTML += '<p style="color:#c94;">Something went wrong. Email us directly at hello@onerahospitality.com</p>';
      }
    });
  }

  /* ── Public API ──────────────────────────────────── */
  return {
    init: init,
    blockClick: blockClick,
    selectBlock: selectBlock,
    selectStand: selectStand,
    removeItem: removeItem,
    setQty: setQty,
    closePopover: closePopover,
    togglePanel: togglePanel,
    openEnquiry: openEnquiry,
    closeEnquiry: closeEnquiry,
    _enquirySubmit: _enquirySubmit,
  };
})();

/* Global bridge called by SVG inline onclick */
function mapsBlockClick(clubKey, standId, blockId) {
  MapsUI.blockClick(clubKey, standId, blockId);
}
```

- [ ] **Step 2: Commit**

```bash
git add onera-tickets/js/maps-ui.js
git commit -m "feat: add maps-ui.js — selection state, popover, cart, Stripe/Formspree booking"
```

---

## Phase 5 — Integration

### Task 25: Redesign event.html — map as hero

**Files:**
- Modify: `onera-tickets/event.html`

- [ ] **Step 1: Add CSS link for maps.css (in `<head>`)**

```html
<link rel="stylesheet" href="css/maps.css">
```

- [ ] **Step 2: Add script tags before `</body>` (after existing scripts)**

```html
<script src="js/stadium-maps-v2.js"></script>
<script src="js/maps-ui.js"></script>
```

- [ ] **Step 3: Remove the old stadium map script tag**

Find and remove:
```html
<script src="js/stadium-maps.js"></script>
```

- [ ] **Step 4: Replace the fixture content section with the new hero layout**

Find the existing main content area of event.html and replace with the structure below. Keep the fixture header (`<section class="event-header">` or equivalent) as-is above this block.

```html
<!-- Maps hero layout -->
<div class="maps-layout" id="maps-layout" style="display:none;">

  <!-- Left: map + legend -->
  <div>
    <div class="stadium-wrap" id="stad-map-wrap">
      <div id="stad-map-v2">
        <!-- SVG injected by JS -->
      </div>
      <!-- Popover (positioned absolutely within wrap) -->
      <div id="map-popover" class="map-popover is-hidden"></div>
    </div>

    <!-- Legend -->
    <div class="map-legend">
      <div class="map-legend-item">
        <div class="map-legend-dot" style="background:#2d6b4a;"></div>Standard
      </div>
      <div class="map-legend-item">
        <div class="map-legend-dot" style="background:#b84018;"></div>Club Level
      </div>
      <div class="map-legend-item">
        <div class="map-legend-dot" style="background:#7a5c10;"></div>Suite / Box
      </div>
      <div class="map-legend-item">
        <div class="map-legend-dot" style="background:#1a3a6b;"></div>Away
      </div>
    </div>
  </div>

  <!-- Right: sticky selection panel -->
  <div class="sel-panel" id="sel-panel">
    <div class="sel-panel-header">
      <span>Your Selection</span>
      <button style="background:none;border:none;color:var(--muted);cursor:pointer;font-size:18px;display:none;" id="sel-panel-close" onclick="MapsUI.togglePanel()">✕</button>
    </div>
    <div class="sel-panel-body" id="sel-panel-body">
      <p class="sel-panel-empty">Click any block or stand on the map to start your selection.</p>
    </div>
    <div class="sel-panel-footer" id="sel-panel-footer"></div>
  </div>
</div>

<!-- Mobile floating trigger -->
<button class="sel-trigger is-hidden" id="sel-trigger" onclick="MapsUI.togglePanel()"></button>
```

- [ ] **Step 5: Wire map initialisation in the existing event.html JS block**

In the existing `<script>` at the bottom of event.html where the fixture is loaded (find the block that calls `getFixtureById()` or similar), add after the fixture is resolved:

```js
/* Inject stadium map v2 */
var stadKey = HOME_TO_STADIUM[fixture.homeShort];
if (stadKey && STADIUM_DEFS_V2[stadKey]) {
  document.getElementById('stad-map-v2').innerHTML = buildStadiumSVG_v2(stadKey);
  document.getElementById('maps-layout').style.display = '';
  MapsUI.init(stadKey, fixture);
} else {
  /* No map — hide layout, show fallback */
  document.getElementById('maps-layout').style.display = 'none';
}
```

- [ ] **Step 6: Show/hide mobile close button via CSS**

In maps.css, add:
```css
@media (max-width: 1023px) {
  #sel-panel-close { display: block !important; }
}
```

- [ ] **Step 7: Screenshot Chelsea, Arsenal, Man United fixtures**

```bash
node screenshot.mjs http://localhost:3000/event.html?id=CHE-vs-MAN event-chelsea
node screenshot.mjs http://localhost:3000/event.html?id=ARS-vs-LIV event-arsenal
node screenshot.mjs http://localhost:3000/event.html?id=MAN-vs-ARS event-manutd
```

Verify for each:
- Map renders at ~65% width, selection panel on right
- Correct stadium shape and block labels visible
- Away blocks coloured blue
- Clicking a block opens popover with two pricing options (or one for suites/away)
- Adding to cart shows line items in panel with qty stepper
- Total updates correctly
- "Book Now" button appears if fixture has a Stripe link; "Request via Enquiry" appears otherwise

- [ ] **Step 8: Commit**

```bash
git add onera-tickets/event.html
git commit -m "feat: redesign event.html — stadium map as hero, selection panel, mobile drawer"
```

---

### Task 26: Final cleanup + smoke test all loaded stadiums

**Files:**
- Modify: `onera-tickets/event.html` (remove old map call if any remains)
- Verify: all script tags reference v2 files only

- [ ] **Step 1: Grep for any remaining references to the old maps**

```bash
grep -r "stadium-maps.js\|buildStadiumSVG\b\|STADIUM_DEFS\b" onera-tickets/ --include="*.html" --include="*.js" -l
```

Expected: only `stadium-maps.js` itself. No HTML files should reference it.

- [ ] **Step 2: Check international fixtures still work (no map shown)**

International fixture pages should show the map layout hidden (no `stadiumKey` match):

```bash
node screenshot.mjs "http://localhost:3000/event.html?id=RMA-vs-BAR" intl-fixture
```

Verify: no map container visible for international fixture (existing fallback behaviour preserved).

- [ ] **Step 3: Final commit**

```bash
git add -u
git commit -m "feat: stadium maps v2 complete — all wired, old maps deactivated"
```

---

## Self-Review

**Spec coverage check:**
- ✅ All 20 stadiums listed with research path
- ✅ Real block numbers used for 3 researched stadiums; concrete research instructions for 17 others
- ✅ Away sections flagged with `isAway:true`, coloured separately, always route to Formspree
- ✅ Dual pricing (block vs stand) in data.js structure + popover
- ✅ Suite tier: block-only in popover
- ✅ Selection panel: qty stepper, line totals, running total
- ✅ Stripe path: appears when `fixture[tier+'Link']` exists
- ✅ Formspree path: pre-filled with fixture + selection details
- ✅ event.html: map as hero (65% + 35% layout), sticky panel, mobile bottom drawer
- ✅ Mobile: bottom drawer, floating trigger button
- ✅ `stadium-maps.js` deactivated (removed from script tags)
- ✅ Accessibility: `aria-label` on each block polygon

**Type consistency:**
- `subdivideStand(p1,p2,p3,p4,n)` → used consistently in all stadium defs via `buildStand()`
- `buildStand(def)` → called in every `defs.map(buildStand)`
- `buildStadiumSVG_v2(clubKey)` → called in event.html init block
- `MapsUI.init(stadKey, fixture)` → called after map is injected
- `mapsBlockClick(clubKey, standId, blockId)` → bridges SVG inline `onclick` to `MapsUI.blockClick()`
- `HOME_TO_STADIUM` → defined in stadium-maps-v2.js, referenced in event.html
- `fixture.prices[tier].block` / `.stand` → matches data.js update in Task 1

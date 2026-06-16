# Onera — UX Fixes, Content Cleanup & Animation Upgrade
**Date:** 2026-06-16  
**Scope:** Six coordinated improvements across the Onera Hospitality site

---

## 1. Concerts Page — Per-Date Enquiry Links

### Problem
Each artist accordion shows tour dates in a table, then tier buttons (Standard / VIP) at the bottom of the expanded body. There is no per-date action — a user must scroll past all dates to find the enquiry links, and cannot specify which date they want in the link.

### Design
Add a 4th column to every `.tour-date-row` containing a small `Enquire →` anchor. The link targets `enquiry.html?event={id}&tier=standard`.

**CSS change** — update `.tour-date-row` grid:
```css
.tour-date-row { grid-template-columns: 120px 1fr 120px auto; }
@media(max-width:640px) { .tour-date-row { grid-template-columns: 100px 1fr auto; } }
```
The region column hides on mobile (already `.tour-date-row__region { display:none }` at `<640px`). The enquire link stays visible.

**HTML change** — every inline `.tour-date-row` in `browse-concerts.html` gains:
```html
<a href="enquiry.html?event={artist-id}&tier=standard" class="tour-date-row__enquire">Enquire →</a>
```

**CSS for the new element:**
```css
.tour-date-row__enquire { font-family:var(--font-mono); font-size:9px; letter-spacing:.18em; text-transform:uppercase; color:var(--accent); text-decoration:none; white-space:nowrap; }
.tour-date-row__enquire:hover { text-decoration:underline; }
```

**JS change** — `renderConcertsData()` in `browse-concerts.html` adds the same element to each dynamically rendered date row.

---

## 2. Corporate — Minimum Group Size 3, Remove 30-Day Payment Terms

### Problem
The corporate section advertises 30-day payment terms (which are no longer offered) and lists a minimum group size of 6 (which should be 3).

### Edits

| File | What to change |
|------|---------------|
| `about.html` | Line ~269: "blocks of 6 to 50+" → "from 3 guests"; remove "30-day payment terms for established trade accounts" from the same sentence |
| `corporate.html` | Remove the entire `<div class="corp-stat">` block for "30-day / Payment terms" (stat block in the hero stats row) |
| `corporate.html` | Line ~307: Remove "30-day payment terms available for new corporate accounts on request." from the process card body |
| `corporate.html` | Remove the entire FAQ item: "Can you invoice on 30-day payment terms?" and its answer |
| `faq.html` | Remove the entire FAQ item: "Do you offer 30-day payment terms?" and its answer |
| `index.html` | Line ~354: Remove the sentence "30-day payment terms available for established accounts." |
| `data.js` | Line ~357: Remove "Corporate invoices can be arranged on 30-day terms for verified businesses." from the FAQ answer |

**Keep untouched:**
- `legal-terms.html`: "balance due no later than 30 days before the event date" — this is event-relative timing, not trade credit terms
- `legal-privacy.html`: "We will respond within 30 days" — statutory GDPR response window

---

## 3. WhatsApp FAB — Hide When Footer Is Visible

### Problem
The WhatsApp FAB (`#wa-fab`, `position:fixed;bottom:28px;right:28px`) overlaps the footer's social links when the user scrolls to the bottom of any page.

### Design
In `nav.js` `_injectWhatsApp()`, after the FAB is created, attach an `IntersectionObserver` on the `#site-footer` element. When footer visibility threshold is crossed (≥10% visible), fade the FAB out. When it exits, fade back in.

```js
// Added inside _injectWhatsApp() after FAB DOM creation
var _fabHideStyle = 'opacity:0;pointer-events:none;';
var _fabShowStyle = '';
var _footer = document.getElementById('site-footer');
if (_footer && window.IntersectionObserver) {
  var _fabObs = new IntersectionObserver(function(entries) {
    var fab = document.getElementById('wa-fab');
    if (!fab) return;
    fab.style.cssText += entries[0].isIntersecting ? _fabHideStyle : _fabShowStyle;
  }, { threshold: 0.1 });
  _fabObs.observe(_footer);
}
```

CSS addition to the FAB style block:
```css
#wa-fab { transition: transform .2s cubic-bezier(.34,1.56,.64,1), opacity .25s ease; }
```
(Adds `opacity` to the existing `transform` transition.)

---

## 4. International Browse — Club Pills Filter by Country

### Problem
On `browse-europe.html`, the "Clubs:" quick-link pill bar (lines 64–81) is hardcoded with all 12 international clubs and never changes when a country chip is selected. When a user selects Spain, they still see Bayern, PSG, etc. in the pill bar.

### Design
Replace the static pill bar HTML with an empty container `<div id="club-pills-bar"></div>` that is rendered dynamically by JS using `INTL_CLUBS` from `intl-data.js`.

**New function `updateClubPills(country)`:**
```js
var CLUB_PAGE_MAP = {
  RMA:'real-madrid', BAR:'barcelona', ATM:'atletico', BAY:'bayern',
  BVB:'dortmund', JUV:'juventus', MIL:'acmilan', INT:'inter',
  PSG:'psg', AJX:'ajax', CEL:'celtic', POR:'porto',
  RBL:'rb-leipzig', NAP:'napoli', ROM:'roma', ATA:'atletico', // ATA has no page yet — skip
  MON:'psg', PSV:'ajax', RAN:'celtic', SCP:'porto', BEN:'porto', // approximate — only show clubs with own pages
  ALN:null, ALH:null // no pages — exclude
};
```

Actually: only render clubs that have their own HTML page. The full mapping is:
```
RMA → real-madrid.html, BAR → barcelona.html, ATM → atletico.html,
BAY → bayern.html, BVB → dortmund.html, JUV → juventus.html,
MIL → acmilan.html, INT → inter.html, PSG → psg.html,
AJX → ajax.html, CEL → celtic.html, POR → porto.html
```
Additional clubs (RBL, NAP, ROM, ATA, MON, PSV, RAN, SCP, BEN, ALN, ALH) link to `browse-europe.html` as a fallback since they don't have dedicated pages.

**Filter logic:**
```js
function updateClubPills(country) {
  var bar = document.getElementById('club-pills-bar');
  if (!bar) return;
  var clubs = Object.entries(INTL_CLUBS).filter(function(pair) {
    return country === 'all' || pair[1].country === country;
  });
  bar.innerHTML = clubs.map(function(pair) {
    var key = pair[0], c = pair[1];
    var href = (CLUB_PAGE_MAP[key] || 'browse-europe') + '.html';
    var logo = c.logo ? '<img src="' + c.logo + '" width="30" height="30" style="object-fit:contain;" alt="' + c.name + '" />' : '';
    var label = c.name.split(' ').pop(); // last word of club name as short label
    return '<a href="' + href + '" class="club-pill">' + logo + '<span style="font-family:var(--font-mono);font-size:8.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink);">' + label + '</span></a>';
  }).join('');
}
```

Called in `filterCountry()` and once on page load with `'all'`.

---

## 5. Remove WhatsApp Ticket Delivery Mentions

### Problem
Two pages mention that tickets are delivered via WhatsApp, which is not the delivery method we want to advertise publicly.

### Edits

| File | Line | Before | After |
|------|------|--------|-------|
| `faq.html` | ~136 | "Digitally, via WhatsApp or email, typically 24–72 hours before the event." | "Digitally, typically 24–72 hours before the event." |
| `pending.html` | ~283 | "Digital tickets arrive 48 hours before kick-off via the stadium's official app. Your host pre-loads and sends them directly to you on WhatsApp." | "Digital tickets arrive 48 hours before kick-off via the stadium's official app." |

All other WhatsApp references (contact buttons, host availability, enquiry) are untouched.

---

## 6. Animations — Premium, Established-Brand Feel

All animation code lives in `nav.js` (`_injectScrollAnimations`) and `onera.css`. No per-page changes needed — the system applies globally.

### 6a. Stat counter animation
When `.stat-num`, `.sport-stat__num`, or `.corp-stat__num` elements enter the viewport, their numeric content counts up from 0 to the final value over 1.2s using an ease-out curve.

- Non-numeric suffixes (`+`, `%`, `★`, `-day`) are preserved and appended after the animated number
- Non-numeric values (`Global`, `Courtside`, `Paddock`, `World-title`) are skipped — just fade in normally
- Implementation: read `element.textContent`, extract numeric prefix, animate with `requestAnimationFrame`

```js
function _animateStat(el) {
  var text = el.textContent.trim();
  var num = parseFloat(text);
  if (isNaN(num)) return;
  var suffix = text.replace(/[\d.]+/, '');
  var duration = 1200, start = null;
  function step(ts) {
    if (!start) start = ts;
    var pct = Math.min((ts - start) / duration, 1);
    var eased = 1 - Math.pow(1 - pct, 3); // ease-out cubic
    el.textContent = (num % 1 === 0 ? Math.floor(eased * num) : (eased * num).toFixed(1)) + suffix;
    if (pct < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
```

Triggered by the existing `IntersectionObserver` when these elements get the `.revealed` class.

### 6b. Staggered card grid animation
`.fixture-card`, `.club-pill`, `.artist-item` elements inside a common parent get auto-staggered delays (0, 80ms, 160ms… up to 320ms max) applied via `style.transitionDelay` at observation time, before the `.revealed` class is added. This is computed dynamically so it works regardless of how many cards are on a page.

### 6c. Hero text clip reveal
Add `.reveal-clip` class support. When elements with this class enter the viewport:
```css
.reveal-clip { clip-path: inset(0 100% 0 0); transition: clip-path .7s cubic-bezier(.16,1,.3,1); }
.reveal-clip.revealed { clip-path: inset(0 0% 0 0); }
```
Apply `.reveal-clip` to main `h1` elements on hero sections (added to `browse-concerts.html`, `about.html` hero title, key browse page titles). Not applied to all headings — only the largest display text on landing sections.

### 6d. Fixture card hover lift
In `onera.css`:
```css
.fixture-card { transition: transform .2s cubic-bezier(.16,1,.3,1), box-shadow .2s; }
.fixture-card:hover { transform: translateY(-3px); box-shadow: 0 8px 32px rgba(14,19,24,.14), 0 2px 8px rgba(14,19,24,.08); }
```

### 6e. Line draw on section dividers
Decorative horizontal rules between major sections get a `scaleX` animation:
```css
.reveal-line { transform-origin: left; transform: scaleX(0); transition: transform .6s cubic-bezier(.16,1,.3,1); }
.reveal-line.revealed { transform: scaleX(1); }
```
Applied to `<hr>` or border elements in about.html and browse pages.

### Reduced motion
All new animations are wrapped in the existing `@media(prefers-reduced-motion:reduce)` block which sets `transition:none` on all `.reveal*` elements.

---

## Files Changed

| File | Change |
|------|--------|
| `onera-tickets/browse-concerts.html` | Per-date enquire links on all inline `.tour-date-row` rows + update `renderConcertsData()` + `.reveal-clip` on h1 |
| `onera-tickets/about.html` | Group size + remove 30-day text + `.reveal-clip` on hero h1 |
| `onera-tickets/corporate.html` | Remove 30-day stat block + FAQ item + process card text |
| `onera-tickets/faq.html` | Remove 30-day FAQ item + remove "via WhatsApp or email" from ticket delivery answer |
| `onera-tickets/index.html` | Remove 30-day sentence from corporate feature block |
| `onera-tickets/pending.html` | Remove WhatsApp delivery sentence |
| `onera-tickets/js/data.js` | Remove 30-day sentence from FAQ answer |
| `onera-tickets/browse-europe.html` | Replace static club pill bar with dynamic `#club-pills-bar` + `updateClubPills()` + call in `filterCountry()` |
| `onera-tickets/js/nav.js` | FAB hide on footer · stat counter animation · staggered card grids · `.reveal-clip` · `.reveal-line` |
| `onera-tickets/css/onera.css` | Fixture card hover lift · `.reveal-clip` · `.reveal-line` · FAB opacity transition |

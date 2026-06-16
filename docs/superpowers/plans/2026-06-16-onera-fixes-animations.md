# Onera — UX Fixes, Content Cleanup & Animation Upgrade Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix six issues on the Onera site: per-date enquiry links on concerts, remove 30-day payment terms + fix corporate min group size, hide WhatsApp FAB when footer is visible, make international club pills filter by country, remove WhatsApp delivery mentions, and add premium animation polish.

**Architecture:** All changes are to existing static HTML/JS/CSS files with no build system. Animation work is concentrated in `nav.js` (shared) and `onera.css` (shared). Content fixes are targeted edits to specific files. No new files are created.

**Tech Stack:** Vanilla HTML, vanilla JS (ES5-compatible), CSS, IntersectionObserver API, requestAnimationFrame.

---

## File Map

| File | Changes |
|------|---------|
| `onera-tickets/browse-concerts.html` | Per-date enquiry links on all inline `.tour-date-row` rows; update `renderConcertsData()`; add `.reveal-clip` to hero h1 |
| `onera-tickets/about.html` | "blocks of 6" → "from 3 guests"; remove 30-day payment terms text; add `.reveal-clip` to hero h1 |
| `onera-tickets/corporate.html` | "6+" stat → "3+"; remove 30-day stat block; remove 30-day FAQ item; update group size FAQ answer; update corp card body |
| `onera-tickets/faq.html` | Remove 30-day payment terms FAQ item; remove "via WhatsApp or email" from ticket delivery answer |
| `onera-tickets/index.html` | Remove 30-day sentence from corporate feature block |
| `onera-tickets/pending.html` | Remove WhatsApp delivery sentence |
| `onera-tickets/js/data.js` | Remove 30-day sentence from fixture FAQ answer |
| `onera-tickets/browse-europe.html` | Replace static club pill bar with `#club-pills-bar`; add `updateClubPills()`; wire to country chip click |
| `onera-tickets/js/nav.js` | FAB hide on footer IntersectionObserver; stat counter animation; staggered card animation; `.reveal-clip` + `.reveal-line` support |
| `onera-tickets/css/onera.css` | `.fixture-card` hover box-shadow; `.reveal-clip`; `.reveal-line` |

---

## Task 1: Concerts page — per-date enquiry links

**Files:**
- Modify: `onera-tickets/browse-concerts.html`

- [ ] **Step 1: Update `.tour-date-row` CSS to add 4th column**

In the `<style>` block, find:
```css
    .tour-date-row { display:grid; grid-template-columns:120px 1fr 180px; align-items:center; gap:16px; padding:14px 18px; border-bottom:1px solid var(--line); font-size:13px; }
```
Replace with:
```css
    .tour-date-row { display:grid; grid-template-columns:120px 1fr 120px auto; align-items:center; gap:16px; padding:14px 18px; border-bottom:1px solid var(--line); font-size:13px; }
```

Also find the mobile override (look for the `@media(max-width:640px)` block):
```css
      .tour-date-row { grid-template-columns:100px 1fr; }
```
Replace with:
```css
      .tour-date-row { grid-template-columns:100px 1fr auto; }
```

Also add the CSS for the new enquire link element — add inside the `<style>` block before `</style>`:
```css
    .tour-date-row__enquire { font-family:var(--font-mono); font-size:9px; letter-spacing:.18em; text-transform:uppercase; color:var(--accent); text-decoration:none; white-space:nowrap; }
    .tour-date-row__enquire:hover { text-decoration:underline; }
```

- [ ] **Step 2: Add enquire link to all 9 inline artists' date rows**

For each `.tour-date-row` inside every artist `.artist-item__body`, add `<a href="enquiry.html?event={id}&tier=standard" class="tour-date-row__enquire">Enquire →</a>` as a 4th child. The event IDs per artist:

- **Ed Sheeran**: `ed-sheeran-2026`
- **Taylor Swift**: `taylor-swift-eras-2026`
- **Beyoncé**: `beyonce-2026`
- **Coldplay**: `coldplay-2026`
- **BST Hyde Park**: `bst-hyde-park-2026`
- **Dua Lipa**: `dua-lipa-2026`
- **Chappell Roan**: `chappell-roan-2026`
- **Sabrina Carpenter**: `sabrina-carpenter-2026`
- **Bad Bunny**: `bad-bunny-2026`

Example — Ed Sheeran's first date row changes from:
```html
<div class="tour-date-row"><div class="tour-date-row__date">18 Jun 2026</div><div><div class="tour-date-row__venue">Wembley Stadium</div><div class="tour-date-row__city">London, England</div></div><div class="tour-date-row__region">🇬🇧 UK</div></div>
```
To:
```html
<div class="tour-date-row"><div class="tour-date-row__date">18 Jun 2026</div><div><div class="tour-date-row__venue">Wembley Stadium</div><div class="tour-date-row__city">London, England</div></div><div class="tour-date-row__region">🇬🇧 UK</div><a href="enquiry.html?event=ed-sheeran-2026&tier=standard" class="tour-date-row__enquire">Enquire →</a></div>
```

Repeat for every date row of every inline artist, using the correct ID for each artist.

- [ ] **Step 3: Update `renderConcertsData()` to include enquire link in each date row**

In the bottom `<script>` block, find the `datesHtml` template inside `renderConcertsData()`:
```js
      var datesHtml = a.dates.map(function(d) {
        return '<div class="tour-date-row">'
          + '<div class="tour-date-row__date">' + d.date + '</div>'
          + '<div><div class="tour-date-row__venue">' + d.venue + '</div>'
          + '<div class="tour-date-row__city">' + d.city + '</div></div>'
          + '<div class="tour-date-row__region">' + (REGION_FLAGS[d.region] || d.region) + '</div>'
          + '</div>';
      }).join('');
```
Replace with:
```js
      var datesHtml = a.dates.map(function(d) {
        return '<div class="tour-date-row">'
          + '<div class="tour-date-row__date">' + d.date + '</div>'
          + '<div><div class="tour-date-row__venue">' + d.venue + '</div>'
          + '<div class="tour-date-row__city">' + d.city + '</div></div>'
          + '<div class="tour-date-row__region">' + (REGION_FLAGS[d.region] || d.region) + '</div>'
          + '<a href="enquiry.html?event=' + a.id + '&amp;tier=standard" class="tour-date-row__enquire">Enquire →</a>'
          + '</div>';
      }).join('');
```

- [ ] **Step 4: Screenshot and verify**

```
node screenshot.mjs http://localhost:3000/onera-tickets/browse-concerts.html concerts-dates
```

Open the screenshot. Expand one artist accordion. Verify each date row has `Enquire →` at the right.

- [ ] **Step 5: Commit**

```bash
git add onera-tickets/browse-concerts.html
git commit -m "feat: add per-date enquiry links to concert tour date rows"
```

---

## Task 2: Corporate content — minimum group 3, remove all 30-day payment terms

**Files:**
- Modify: `onera-tickets/corporate.html`, `about.html`, `index.html`, `faq.html`, `js/data.js`

- [ ] **Step 1: Edit `corporate.html` — fix stat block group size**

Find:
```html
  <div class="corp-stat reveal">
    <div class="corp-stat__num">6<span>+</span></div>
    <div class="corp-stat__label">Minimum group size</div>
  </div>
```
Replace with:
```html
  <div class="corp-stat reveal">
    <div class="corp-stat__num">3<span>+</span></div>
    <div class="corp-stat__label">Minimum group size</div>
  </div>
```

- [ ] **Step 2: Edit `corporate.html` — remove 30-day payment terms stat block**

Find and delete this entire block:
```html
  <div class="corp-stat reveal reveal-delay-2">
    <div class="corp-stat__num">30<span>-day</span></div>
    <div class="corp-stat__label">Payment terms</div>
    <div class="corp-stat__desc">Available for established accounts</div>
  </div>
```

- [ ] **Step 3: Edit `corporate.html` — update corporate documentation card body**

Find:
```html
        <div class="corp-card__body">VAT invoice, expense-friendly breakdown. 30-day payment terms available for new corporate accounts on request.</div>
```
Replace with:
```html
        <div class="corp-card__body">VAT invoice, expense-friendly breakdown for every corporate booking.</div>
```

- [ ] **Step 4: Edit `corporate.html` — update group size FAQ answer**

Find:
```html
      <div class="faq-item__a">We work with groups from 6 upwards. For fewer than 6, our standard individual packages may be a better fit.</div>
```
Replace with:
```html
      <div class="faq-item__a">We work with groups from 3 upwards. For fewer than 3, our standard individual packages may be a better fit.</div>
```

- [ ] **Step 5: Edit `corporate.html` — remove 30-day payment terms FAQ item**

Find and delete this entire block:
```html
    <div class="faq-item">
      <button class="faq-item__q" onclick="toggleFaq(this)" aria-expanded="false">Can you invoice on 30-day payment terms? <span class="faq-item__arrow">&#x2193;</span></button>
      <div class="faq-item__a">Yes, for established business accounts. For first-time corporate bookings, payment is typically required on confirmation. Contact us to discuss setting up a corporate account.</div>
    </div>
```

- [ ] **Step 6: Edit `about.html` — fix corporate partner text**

Find:
```html
    <p style="font-size:15px;line-height:1.75;color:rgba(242,238,228,.65);max-width:560px;margin-bottom:32px;">Group football hospitality for your clients — blocks of 6 to 50+, guaranteed seating, dedicated host, VAT invoice, and 30-day payment terms for established trade accounts. One contact from enquiry to full time.</p>
```
Replace with:
```html
    <p style="font-size:15px;line-height:1.75;color:rgba(242,238,228,.65);max-width:560px;margin-bottom:32px;">Group football hospitality for your clients — from 3 guests, guaranteed seating, dedicated host, VAT invoice. One contact from enquiry to full time.</p>
```

- [ ] **Step 7: Edit `index.html` — remove 30-day sentence from corporate block**

Find:
```html
          <div style="font-size:13px;color:rgba(242,238,228,.5);line-height:1.55;">Single line-itemised invoice. 30-day payment terms available for established accounts.</div>
```
Replace with:
```html
          <div style="font-size:13px;color:rgba(242,238,228,.5);line-height:1.55;">Single line-itemised invoice.</div>
```

- [ ] **Step 8: Edit `faq.html` — remove 30-day payment terms FAQ item**

Find and delete this entire block:
```html
    <div class="faq-item">
      <button class="faq-item__q" onclick="toggleFaq(this)" aria-expanded="false">Do you offer 30-day payment terms? <span class="faq-item__arrow">&#x2193;</span></button>
      <div class="faq-item__a">Yes, for established business accounts. First-time corporate clients typically pay on confirmation. Contact us to discuss.</div>
    </div>
```

- [ ] **Step 9: Edit `js/data.js` — remove 30-day from fixture FAQ answer**

Find:
```js
      { q: 'When do I pay?', a: 'Standard tickets require full payment at the time of booking. For Gold Premium and Executive Box hospitality, a written confirmation is issued first and payment follows within 24 hours of that confirmation. Corporate invoices can be arranged on 30-day terms for verified businesses.' }
```
Replace with:
```js
      { q: 'When do I pay?', a: 'Standard tickets require full payment at the time of booking. For Gold Premium and Executive Box hospitality, a written confirmation is issued first and payment follows within 24 hours of that confirmation.' }
```

- [ ] **Step 10: Verify no remaining 30-day payment term references in public pages**

Run a search to confirm no `30-day` or `30 day` payment references remain in the public-facing files:
```bash
grep -ri "30.day" onera-tickets/ --include="*.html" --include="*.js" -l
```
Expected: only `legal-terms.html` (event-relative timing, kept) and `legal-privacy.html` (GDPR response window, kept) should appear.

- [ ] **Step 11: Commit**

```bash
git add onera-tickets/corporate.html onera-tickets/about.html onera-tickets/index.html onera-tickets/faq.html onera-tickets/js/data.js
git commit -m "fix: corporate min group size 3; remove all 30-day payment terms references"
```

---

## Task 3: WhatsApp FAB — hide when footer is visible

**Files:**
- Modify: `onera-tickets/js/nav.js`

- [ ] **Step 1: Add opacity transition to FAB CSS**

In `_injectWhatsApp()`, find the style block array. Find the line:
```js
    '#wa-fab{position:fixed;bottom:28px;right:28px;z-index:9000;display:flex;align-items:center;gap:10px;cursor:pointer;transition:transform .2s cubic-bezier(.34,1.56,.64,1);}',
```
Replace with:
```js
    '#wa-fab{position:fixed;bottom:28px;right:28px;z-index:9000;display:flex;align-items:center;gap:10px;cursor:pointer;transition:transform .2s cubic-bezier(.34,1.56,.64,1),opacity .25s ease;}',
```

- [ ] **Step 2: Add IntersectionObserver to hide FAB when footer is visible**

In `_injectWhatsApp()`, after the FAB element is appended to `document.body` (find `document.body.appendChild(fab)` or similar), add:

```js
  /* Hide FAB when footer is visible to prevent overlapping social links */
  if (window.IntersectionObserver) {
    var _fabFooterObs = new IntersectionObserver(function(entries) {
      var fab = document.getElementById('wa-fab');
      if (!fab) return;
      if (entries[0].isIntersecting) {
        fab.style.opacity = '0';
        fab.style.pointerEvents = 'none';
      } else {
        fab.style.opacity = '1';
        fab.style.pointerEvents = '';
      }
    }, { threshold: 0.1 });
    var _footerEl = document.getElementById('site-footer');
    if (_footerEl) _fabFooterObs.observe(_footerEl);
  }
```

The footer element exists (`<div id="site-footer">`) on every page, but it gets content injected by `renderFooter()`. The observer watches the container div itself, not its content — this is fine since the container is always in the DOM.

- [ ] **Step 3: Screenshot footer area to verify**

```
node screenshot.mjs http://localhost:3000/onera-tickets/index.html footer-fab
```

Read the screenshot. Scroll is not possible in a static screenshot — verify by checking in a real browser that the FAB disappears when you scroll to the footer. As a code check: confirm the IntersectionObserver block is present in nav.js by grepping:
```bash
grep -n "fabFooterObs\|site-footer.*observe\|isIntersecting.*fab" onera-tickets/js/nav.js
```
Expected: the three key lines are found.

- [ ] **Step 4: Commit**

```bash
git add onera-tickets/js/nav.js
git commit -m "fix: hide WhatsApp FAB when footer is visible to prevent covering social links"
```

---

## Task 4: International browse — dynamic club pills filter by country

**Files:**
- Modify: `onera-tickets/browse-europe.html`

- [ ] **Step 1: Replace static club pill bar with dynamic container**

Find the entire static "CLUB QUICK LINKS" section (lines 64–81):
```html
<!-- ── CLUB QUICK LINKS ───────────────────────────────── -->
<div style="background:var(--bone);border-bottom:1px solid var(--line);padding:18px var(--gutter,40px);overflow-x:auto;">
  <div style="display:flex;gap:10px;align-items:center;min-width:max-content;">
    <span style="font-family:var(--font-mono);font-size:9px;letter-spacing:.2em;text-transform:uppercase;color:var(--muted);flex-shrink:0;">Clubs:</span>
    <a href="real-madrid.html" class="club-pill">...</a>
    ... (all 12 static pills)
  </div>
</div>
```

Replace the entire block with:
```html
<!-- ── CLUB QUICK LINKS (dynamic — filters with country chip) ── -->
<div style="background:var(--bone);border-bottom:1px solid var(--line);padding:18px var(--gutter,40px);overflow-x:auto;">
  <div id="club-pills-bar" style="display:flex;gap:10px;align-items:center;min-width:max-content;">
    <span style="font-family:var(--font-mono);font-size:9px;letter-spacing:.2em;text-transform:uppercase;color:var(--muted);flex-shrink:0;">Clubs:</span>
  </div>
</div>
```

- [ ] **Step 2: Add `updateClubPills()` function and page mapping in the page script**

In the `<script>` block at the bottom of the file (after `var currentSort = 'date';`), add:

```js
  /* ── Club page mapping (club key → HTML filename without .html) ── */
  var CLUB_PAGE = {
    RMA: 'real-madrid', BAR: 'barcelona', ATM: 'atletico',
    BAY: 'bayern',      BVB: 'dortmund',  JUV: 'juventus',
    MIL: 'acmilan',     INT: 'inter',     PSG: 'psg',
    AJX: 'ajax',        CEL: 'celtic',    POR: 'porto',
    RBL: 'rb-leipzig',  NAP: 'napoli',    ROM: 'roma',
    /* No dedicated pages — fall back to browse-europe */
    ATA: 'browse-europe', MON: 'browse-europe', PSV: 'browse-europe',
    RAN: 'browse-europe', SCP: 'browse-europe', BEN: 'browse-europe',
    ALN: 'browse-europe', ALH: 'browse-europe'
  };

  function updateClubPills(country) {
    var bar = document.getElementById('club-pills-bar');
    if (!bar || typeof INTL_CLUBS === 'undefined') return;

    /* Always keep the "Clubs:" label as first child */
    var label = bar.querySelector('span');
    bar.innerHTML = '';
    if (label) bar.appendChild(label);

    Object.keys(INTL_CLUBS).forEach(function(key) {
      var club = INTL_CLUBS[key];
      if (country !== 'all' && club.country !== country) return;
      var page = (CLUB_PAGE[key] || 'browse-europe') + '.html';
      var a = document.createElement('a');
      a.href = page;
      a.className = 'club-pill';
      a.innerHTML = (club.logo
        ? '<img src="' + club.logo + '" width="30" height="30" style="object-fit:contain;" alt="' + club.name + '" onerror="this.remove()" />'
        : '') +
        '<span style="font-family:var(--font-mono);font-size:8.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink);">'
        + club.name.split(' ').slice(-1)[0] + '</span>';
      bar.appendChild(a);
    });
  }
```

- [ ] **Step 3: Wire `updateClubPills` to country chip clicks and initial load**

Find the country chip click handler:
```js
  /* Country chips */
  document.querySelectorAll('.country-chip').forEach(function(btn) {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.country-chip').forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');
      currentCountry = btn.dataset.country;
      render();
    });
  });
```
Replace with:
```js
  /* Country chips */
  document.querySelectorAll('.country-chip').forEach(function(btn) {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.country-chip').forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');
      currentCountry = btn.dataset.country;
      render();
      updateClubPills(currentCountry);
    });
  });
```

Also find the `render();` call at the very end of the script (just before `</script>`) and add the initial pills render after it:
```js
  render();
  updateClubPills('all');
```

- [ ] **Step 4: Screenshot and verify**

```
node screenshot.mjs http://localhost:3000/onera-tickets/browse-europe.html browse-europe-clubs
```

Read the screenshot. Verify the club pills bar shows all clubs on load. Then check in browser: clicking Spain should show only Real Madrid, Barcelona, Atlético pills.

- [ ] **Step 5: Commit**

```bash
git add onera-tickets/browse-europe.html
git commit -m "feat: international browse club pills now filter by selected country"
```

---

## Task 5: Remove WhatsApp ticket delivery mentions

**Files:**
- Modify: `onera-tickets/faq.html`, `onera-tickets/pending.html`

- [ ] **Step 1: Edit `faq.html` — remove WhatsApp from delivery answer**

Find:
```html
      <div class="faq-item__a">Digitally, via WhatsApp or email, typically 24&ndash;72 hours before the event.</div>
```
Replace with:
```html
      <div class="faq-item__a">Digitally, typically 24&ndash;72 hours before the event.</div>
```

- [ ] **Step 2: Edit `pending.html` — remove WhatsApp delivery sentence**

Find:
```html
        <div class="pnd-step-body">Digital tickets arrive 48 hours before kick-off via the stadium's official app. Your host pre-loads and sends them directly to you on WhatsApp.</div>
```
Replace with:
```html
        <div class="pnd-step-body">Digital tickets arrive 48 hours before kick-off via the stadium's official app.</div>
```

- [ ] **Step 3: Commit**

```bash
git add onera-tickets/faq.html onera-tickets/pending.html
git commit -m "fix: remove WhatsApp ticket delivery references from faq and pending pages"
```

---

## Task 6: Animation upgrade — stat counters, staggered cards, reveal-clip, reveal-line, card hover

**Files:**
- Modify: `onera-tickets/css/onera.css`, `onera-tickets/js/nav.js`
- Modify (class additions): `onera-tickets/browse-concerts.html`, `onera-tickets/about.html`

### Part A: CSS additions to `onera.css`

- [ ] **Step 1: Add fixture card hover shadow and new reveal classes**

At the end of `onera.css` (after all existing rules), add:

```css

/* ── Animation upgrades ─────────────────────────────── */

/* Fixture card hover lift — upgrade existing transform with shadow */
.fixture-card { transition: transform .2s cubic-bezier(.16,1,.3,1), box-shadow .2s cubic-bezier(.16,1,.3,1); }
.fixture-card:hover { transform: translateY(-3px); box-shadow: 0 8px 32px rgba(14,19,24,.12), 0 2px 8px rgba(14,19,24,.06); }

/* Hero text clip reveal */
.reveal-clip {
  clip-path: inset(0 100% 0 0);
  transition: clip-path .75s cubic-bezier(.16,1,.3,1);
}
.reveal-clip.revealed { clip-path: inset(0 0% 0 0); }
@media(prefers-reduced-motion:reduce) {
  .reveal-clip { clip-path: none !important; transition: none !important; }
}

/* Section divider line draw */
.reveal-line {
  transform-origin: left center;
  transform: scaleX(0);
  transition: transform .65s cubic-bezier(.16,1,.3,1);
  display: block;
}
.reveal-line.revealed { transform: scaleX(1); }
@media(prefers-reduced-motion:reduce) {
  .reveal-line { transform: none !important; transition: none !important; }
}
```

### Part B: JS additions to `nav.js`

- [ ] **Step 2: Add stat counter animation function before `_injectScrollAnimations`**

In `nav.js`, find `function _injectScrollAnimations()` and add the following function immediately before it:

```js
function _animateStat(el) {
  if (el.dataset.animated) return;
  el.dataset.animated = '1';
  var raw = el.textContent.trim();
  /* Extract leading number — support integers and one decimal place */
  var match = raw.match(/^([\d.]+)(.*)/);
  if (!match) return;
  var target = parseFloat(match[1]);
  var suffix = match[2];
  var isInt  = raw.indexOf('.') === -1;
  var duration = 1200;
  var start = null;
  function step(ts) {
    if (!start) start = ts;
    var pct    = Math.min((ts - start) / duration, 1);
    var eased  = 1 - Math.pow(1 - pct, 3);
    var value  = isInt ? Math.floor(eased * target) : (eased * target).toFixed(1);
    el.textContent = value + suffix;
    if (pct < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
```

- [ ] **Step 3: Upgrade `_injectScrollAnimations` with new animation capabilities**

Find the `_injectScrollAnimations` function. It currently has a `runObserver` function that creates one IntersectionObserver. Replace the entire `_injectScrollAnimations` function with the following:

```js
function _injectScrollAnimations() {
  if (document.getElementById('onera-scroll-anim-style')) return;
  var style = document.createElement('style');
  style.id = 'onera-scroll-anim-style';
  style.textContent = [
    '.reveal{opacity:0;transform:translateY(28px);transition:opacity .55s cubic-bezier(.16,1,.3,1),transform .55s cubic-bezier(.16,1,.3,1);}',
    '.reveal.revealed{opacity:1;transform:none;}',
    '.reveal-left{opacity:0;transform:translateX(-24px);transition:opacity .55s cubic-bezier(.16,1,.3,1),transform .55s cubic-bezier(.16,1,.3,1);}',
    '.reveal-left.revealed{opacity:1;transform:none;}',
    '.reveal-scale{opacity:0;transform:scale(.97);transition:opacity .5s cubic-bezier(.16,1,.3,1),transform .5s cubic-bezier(.16,1,.3,1);}',
    '.reveal-scale.revealed{opacity:1;transform:none;}',
    '.reveal-delay-1{transition-delay:.08s!important;}',
    '.reveal-delay-2{transition-delay:.16s!important;}',
    '.reveal-delay-3{transition-delay:.24s!important;}',
    '.reveal-delay-4{transition-delay:.32s!important;}',
    '@media(prefers-reduced-motion:reduce){.reveal,.reveal-left,.reveal-scale{opacity:1!important;transform:none!important;transition:none!important;}.reveal-delay-1,.reveal-delay-2,.reveal-delay-3,.reveal-delay-4{transition-delay:0s!important;}}',
  ].join('');
  document.head.appendChild(style);

  /* Stat selectors to animate on entry */
  var STAT_SEL = '.stat-num,.sport-stat__num,.corp-stat__num';

  /* Card selectors to stagger on entry */
  var CARD_SEL = '.fixture-card,.artist-item,.club-pill';

  function runObserver() {
    /* ── Reveal observer ── */
    var revEls = document.querySelectorAll('.reveal,.reveal-left,.reveal-scale,.reveal-clip,.reveal-line');
    if (revEls.length) {
      var revObs = new IntersectionObserver(function(entries) {
        entries.forEach(function(e) {
          if (e.isIntersecting) {
            e.target.classList.add('revealed');
            revObs.unobserve(e.target);
          }
        });
      }, { threshold: 0.08 });
      revEls.forEach(function(el) { revObs.observe(el); });
    }

    /* ── Stat counter observer ── */
    var statEls = document.querySelectorAll(STAT_SEL);
    if (statEls.length) {
      var statObs = new IntersectionObserver(function(entries) {
        entries.forEach(function(e) {
          if (e.isIntersecting) { _animateStat(e.target); statObs.unobserve(e.target); }
        });
      }, { threshold: 0.5 });
      statEls.forEach(function(el) { statObs.observe(el); });
    }

    /* ── Staggered card observer ── */
    /* Watch parent containers — when they enter, stagger their card children */
    var cardParents = new Set();
    document.querySelectorAll(CARD_SEL).forEach(function(card) {
      if (card.parentElement) cardParents.add(card.parentElement);
    });
    if (cardParents.size) {
      var cardObs = new IntersectionObserver(function(entries) {
        entries.forEach(function(e) {
          if (!e.isIntersecting) return;
          var cards = e.target.querySelectorAll(CARD_SEL);
          cards.forEach(function(card, idx) {
            /* Only apply auto-stagger if element has no explicit reveal-delay-* class */
            var hasDelay = card.classList.contains('reveal-delay-1') || card.classList.contains('reveal-delay-2')
              || card.classList.contains('reveal-delay-3') || card.classList.contains('reveal-delay-4');
            if (!hasDelay) {
              card.style.transitionDelay = Math.min(idx * 75, 300) + 'ms';
            }
            card.classList.add('reveal');
            /* Trigger reflow then reveal */
            void card.offsetHeight;
            card.classList.add('revealed');
          });
          cardObs.unobserve(e.target);
        });
      }, { threshold: 0.05 });
      cardParents.forEach(function(parent) { cardObs.observe(parent); });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runObserver);
  } else {
    setTimeout(runObserver, 100);
  }
}
```

### Part C: Apply `.reveal-clip` to hero headings

- [ ] **Step 4: Add `.reveal-clip` to concerts hero h1**

In `browse-concerts.html`, find:
```html
  <h1 class="sport-hero__title reveal reveal-delay-1">Concerts</h1>
```
Replace with:
```html
  <h1 class="sport-hero__title reveal-clip">Concerts</h1>
```
(`.reveal-clip` replaces `.reveal reveal-delay-1` since they are incompatible — clip reveal handles the entrance itself.)

- [ ] **Step 5: Add `.reveal-clip` to about hero h1**

In `about.html`, find:
```html
  <h1 class="about-title reveal reveal-delay-1">Every event,<br>handled.</h1>
```
Replace with:
```html
  <h1 class="about-title reveal-clip">Every event,<br>handled.</h1>
```

- [ ] **Step 6: Screenshot and verify animations**

```
node screenshot.mjs http://localhost:3000/onera-tickets/index.html final-animations
node screenshot.mjs http://localhost:3000/onera-tickets/about.html about-animations
node screenshot.mjs http://localhost:3000/onera-tickets/browse-concerts.html concerts-animations
```

Read each screenshot. The static screenshot captures the initial state — look for:
- About and concerts hero h1 should appear clipped (partially hidden) if loaded from the top, or revealed if the page was pre-scrolled
- Fixture cards should be visible with the correct layout

In a real browser: scroll each page and verify stat numbers count up on entry, fixture cards stagger in, hero text wipes in horizontally.

- [ ] **Step 7: Commit**

```bash
git add onera-tickets/css/onera.css onera-tickets/js/nav.js onera-tickets/browse-concerts.html onera-tickets/about.html
git commit -m "feat: animation upgrade — stat counters, staggered cards, clip reveal on hero text, reveal-line, card hover shadow"
```

---

## Self-Review Checklist

### Spec coverage
- ✅ Concerts per-date enquiry links — Task 1
- ✅ Corporate min group 3 — Task 2 Steps 1, 4, 6
- ✅ Remove 30-day payment terms — Task 2 Steps 2, 3, 5, 7, 8, 9
- ✅ WhatsApp FAB hides on footer — Task 3
- ✅ International club pills filter by country — Task 4
- ✅ Remove WhatsApp delivery mentions — Task 5
- ✅ Stat counter animation — Task 6 Step 2–3
- ✅ Staggered card animation — Task 6 Step 3
- ✅ Hero clip reveal — Task 6 Steps 4–5
- ✅ Card hover shadow — Task 6 Step 1
- ✅ reveal-line CSS — Task 6 Step 1 (CSS; not applied to specific elements per spec — it's a utility class available for future use)

### No placeholders: confirmed — all steps have exact code
### Type consistency: `_animateStat` defined in Task 6 Step 2, called in Task 6 Step 3. `updateClubPills` defined and called in Task 4. `CLUB_PAGE` object defined before use. All consistent.

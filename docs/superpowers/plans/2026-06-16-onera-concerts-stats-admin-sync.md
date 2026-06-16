# Onera — Concerts Redesign, Stats Update & Admin Auto-Sync Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expand the concerts page with worldwide content and genre/region filters, update stats across the site to professional numbers, and make admin fixture syncing automatic.

**Architecture:** Three independent streams applied in sequence. Concerts page keeps existing artist HTML intact and injects new artists from a new `concerts-data.js` data file. Stats are hardcoded edits to each page's hero section. Admin sync adds an auto-check on login + badge + one-click apply that writes to localStorage; `getFixtureDates()` in `data.js` reads localStorage-overridden dates first.

**Tech Stack:** Vanilla HTML/JS, localStorage, football-data.org REST API (free tier), existing Onera CSS variables and component classes.

---

## File Map

| File | Action | Responsibility |
|------|--------|----------------|
| `onera-tickets/js/concerts-data.js` | **Create** | 7 new worldwide artists (Hip-Hop, EDM, Rock + Asia/Americas/Oceania regions) |
| `onera-tickets/browse-concerts.html` | **Edit** | Hero stats · stacked genre+region filter bar · data-genre attrs · inject new artists · replace filter JS |
| `onera-tickets/about.html` | **Edit** | 4 stats bar values + inline `18+` card |
| `onera-tickets/chelsea.html` | **Edit** | Add stats cluster to club hero |
| `onera-tickets/arsenal.html` | **Edit** | Add stats cluster to club hero |
| `onera-tickets/liverpool.html` | **Edit** | Add stats cluster to club hero |
| `onera-tickets/mancity.html` | **Edit** | Add stats cluster to club hero |
| `onera-tickets/manutd.html` | **Edit** | Add stats cluster to club hero |
| `onera-tickets/tottenham.html` | **Edit** | Add stats cluster to club hero |
| `onera-tickets/browse-boxing.html` | **Edit** | Hero stat values |
| `onera-tickets/browse-tennis.html` | **Edit** | Hero stat values |
| `onera-tickets/browse-f1.html` | **Edit** | Hero stat values |
| `onera-tickets/js/data.js` | **Edit** | Add `getFixtureDates()` helper; replace 2 direct `FIXTURE_DATES[...]` reads |
| `onera-tickets/admin.html` | **Edit** | Badge on tab · `fwAutoSync()` on login · checkbox results · `fwApplySelected()` · `fwRenderAutoResults()` · switchTab update |

---

## Task 1: Create `concerts-data.js` — 7 new worldwide artists

**Files:**
- Create: `onera-tickets/js/concerts-data.js`

- [ ] **Step 1: Create the file with 7 new artists**

These artists cover Hip-Hop, R&B, EDM, Rock genres and add Asia, Americas, Oceania regions not currently on the page. Existing artists (Ed Sheeran, Taylor Swift, Beyoncé, Coldplay, Dua Lipa, Chappell Roan, Sabrina Carpenter, Bad Bunny) remain as inline HTML.

```js
/* ═══════════════════════════════════════════════════════
   ONERA — Concert & Tour Data (new worldwide artists)
   Rendered dynamically into #artist-roster-extra on
   browse-concerts.html. Existing artists stay inline HTML.
   Regions: 'uk' | 'usa' | 'europe' | 'asia' | 'americas' | 'oceania'
   Genres:  'pop' | 'hiphop' | 'rnb' | 'rock' | 'edm'
═══════════════════════════════════════════════════════ */
var CONCERTS_DATA = [
  {
    id: 'kendrick-lamar-2026',
    name: 'Kendrick Lamar',
    genre: 'hiphop',
    genreLabel: 'Hip-Hop · Stadium',
    tourName: 'Grand National Tour',
    regions: ['usa','americas'],
    dateCount: 18,
    desc: 'Following the most culturally significant rap beef in a generation, Kendrick Lamar brings the Grand National Tour to stadiums across North America and South America. Every date sold out in minutes. We source floor, GA, and VIP packages for all dates.',
    dates: [
      { date: '19 Jun 2026', venue: 'SoFi Stadium', city: 'Los Angeles, CA', region: 'usa' },
      { date: '20 Jun 2026', venue: 'SoFi Stadium', city: 'Los Angeles, CA', region: 'usa' },
      { date: '27 Jun 2026', venue: 'MetLife Stadium', city: 'East Rutherford, NJ', region: 'usa' },
      { date: '4 Jul 2026',  venue: 'AT&T Stadium', city: 'Arlington, TX', region: 'usa' },
      { date: '11 Jul 2026', venue: 'Rogers Centre', city: 'Toronto, Canada', region: 'americas' },
      { date: '18 Jul 2026', venue: 'United Center', city: 'Chicago, IL', region: 'usa' },
      { date: '1 Aug 2026',  venue: 'Estadio Monumental', city: 'Buenos Aires, Argentina', region: 'americas' },
    ]
  },
  {
    id: 'drake-2026',
    name: 'Drake',
    genre: 'hiphop',
    genreLabel: 'Hip-Hop · Arena',
    tourName: 'It\'s All a Blur Tour — Chapter 2',
    regions: ['usa','americas','uk'],
    dateCount: 20,
    desc: 'Drake\'s return to the road — arena and stadium shows across North America and a UK run. One of the biggest hip-hop live acts in the world. We source floor, lower bowl, and full VIP hospitality packages.',
    dates: [
      { date: '5 Jul 2026',  venue: 'Scotiabank Arena', city: 'Toronto, Canada', region: 'americas' },
      { date: '12 Jul 2026', venue: 'Madison Square Garden', city: 'New York, NY', region: 'usa' },
      { date: '19 Jul 2026', venue: 'United Center', city: 'Chicago, IL', region: 'usa' },
      { date: '26 Jul 2026', venue: 'Crypto.com Arena', city: 'Los Angeles, CA', region: 'usa' },
      { date: '8 Aug 2026',  venue: 'The O2 Arena', city: 'London, England', region: 'uk' },
      { date: '9 Aug 2026',  venue: 'The O2 Arena', city: 'London, England', region: 'uk' },
    ]
  },
  {
    id: 'billie-eilish-2026',
    name: 'Billie Eilish',
    genre: 'pop',
    genreLabel: 'Pop · Arena',
    tourName: 'HIT ME HARD AND SOFT Tour',
    regions: ['uk','europe','usa'],
    dateCount: 14,
    desc: 'Billie Eilish\'s arena world tour — intimate, atmospheric, and sold out everywhere. Stark production, stunning sound design. We source standard seats and VIP packages across all remaining UK, European and US dates.',
    dates: [
      { date: '3 Jul 2026',  venue: 'The O2 Arena', city: 'London, England', region: 'uk' },
      { date: '4 Jul 2026',  venue: 'The O2 Arena', city: 'London, England', region: 'uk' },
      { date: '10 Jul 2026', venue: 'Ziggo Dome', city: 'Amsterdam, Netherlands', region: 'europe' },
      { date: '17 Jul 2026', venue: 'Barclays Center', city: 'New York, NY', region: 'usa' },
      { date: '24 Jul 2026', venue: 'Kia Forum', city: 'Los Angeles, CA', region: 'usa' },
    ]
  },
  {
    id: 'the-weeknd-2026',
    name: 'The Weeknd',
    genre: 'rnb',
    genreLabel: 'R&B · Stadium',
    tourName: 'After Hours Til Dawn — Stadium Tour',
    regions: ['usa','europe','asia'],
    dateCount: 24,
    desc: 'The Weeknd\'s stadium world tour — dark, cinematic productions in the world\'s biggest venues. North America, Europe, and Asia dates. Floor, seated, and full VIP hospitality available for every date.',
    dates: [
      { date: '20 Jun 2026', venue: 'MetLife Stadium', city: 'East Rutherford, NJ', region: 'usa' },
      { date: '27 Jun 2026', venue: 'AT&T Stadium', city: 'Arlington, TX', region: 'usa' },
      { date: '11 Jul 2026', venue: 'Johan Cruyff Arena', city: 'Amsterdam, Netherlands', region: 'europe' },
      { date: '18 Jul 2026', venue: 'Stade de France', city: 'Paris, France', region: 'europe' },
      { date: '1 Aug 2026',  venue: 'National Stadium', city: 'Singapore', region: 'asia' },
      { date: '8 Aug 2026',  venue: 'Tokyo Dome', city: 'Tokyo, Japan', region: 'asia' },
    ]
  },
  {
    id: 'olivia-rodrigo-2026',
    name: 'Olivia Rodrigo',
    genre: 'pop',
    genreLabel: 'Pop · Arena',
    tourName: 'GUTS World Tour — Extended',
    regions: ['usa','uk','europe','asia','oceania'],
    dateCount: 18,
    desc: 'The extended GUTS World Tour — Olivia Rodrigo\'s arena run continues across five continents. Sold out instantly across all markets. We source tickets for every date, including the Asian and Australian legs.',
    dates: [
      { date: '7 Aug 2026',  venue: 'The O2 Arena', city: 'London, England', region: 'uk' },
      { date: '14 Aug 2026', venue: 'Ziggo Dome', city: 'Amsterdam, Netherlands', region: 'europe' },
      { date: '21 Aug 2026', venue: 'Barclays Center', city: 'New York, NY', region: 'usa' },
      { date: '28 Aug 2026', venue: 'Kia Forum', city: 'Los Angeles, CA', region: 'usa' },
      { date: '10 Sep 2026', venue: 'Tokyo Garden Theatre', city: 'Tokyo, Japan', region: 'asia' },
      { date: '17 Sep 2026', venue: 'Rod Laver Arena', city: 'Melbourne, Australia', region: 'oceania' },
      { date: '20 Sep 2026', venue: 'Qudos Bank Arena', city: 'Sydney, Australia', region: 'oceania' },
    ]
  },
  {
    id: 'green-day-2026',
    name: 'Green Day',
    genre: 'rock',
    genreLabel: 'Rock · Stadium',
    tourName: 'Saviors World Tour',
    regions: ['uk','usa','europe','americas'],
    dateCount: 20,
    desc: 'Green Day\'s Saviors World Tour — punk rock at stadium scale. Multi-night runs in the UK and US, European festival headline slots, and South American stadium dates. Pit, seated and VIP packages available for all dates.',
    dates: [
      { date: '25 Jul 2026', venue: 'Wembley Stadium', city: 'London, England', region: 'uk' },
      { date: '26 Jul 2026', venue: 'Wembley Stadium', city: 'London, England', region: 'uk' },
      { date: '2 Aug 2026',  venue: 'Olympiastadion', city: 'Berlin, Germany', region: 'europe' },
      { date: '9 Aug 2026',  venue: 'MetLife Stadium', city: 'East Rutherford, NJ', region: 'usa' },
      { date: '16 Aug 2026', venue: 'Estadio River Plate', city: 'Buenos Aires, Argentina', region: 'americas' },
    ]
  },
  {
    id: 'calvin-harris-2026',
    name: 'Calvin Harris',
    genre: 'edm',
    genreLabel: 'EDM · Stadium',
    tourName: 'Motion World Tour',
    regions: ['uk','europe','usa','asia'],
    dateCount: 10,
    desc: 'Calvin Harris brings his stadium EDM production to the world\'s biggest venues. UK arenas, European festival headline slots, US shows, and Asian dates. Floor access and full VIP hospitality packages available.',
    dates: [
      { date: '18 Jul 2026', venue: 'Bellahouston Park', city: 'Glasgow, Scotland', region: 'uk' },
      { date: '25 Jul 2026', venue: 'Tomorrowland Main Stage', city: 'Boom, Belgium', region: 'europe' },
      { date: '1 Aug 2026',  venue: 'Grant Park (Lollapalooza)', city: 'Chicago, IL', region: 'usa' },
      { date: '15 Aug 2026', venue: 'Ultra Korea', city: 'Seoul, South Korea', region: 'asia' },
    ]
  },
];
```

- [ ] **Step 2: Verify the file loads**

Start the local server if it's not already running:
```
node serve.mjs
```
Open browser console at `http://localhost:3000/onera-tickets/browse-concerts.html` and run:
```js
// Paste in console after adding <script src="js/concerts-data.js"> to the page (Task 2 will do this)
console.log(typeof CONCERTS_DATA, CONCERTS_DATA.length);
// Expected: "object" 7
```

- [ ] **Step 3: Commit**

```bash
git add onera-tickets/js/concerts-data.js
git commit -m "feat: add concerts-data.js with 7 new worldwide artists (hip-hop, EDM, rock + Asia/Americas/Oceania)"
```

---

## Task 2: Update `browse-concerts.html` — filter bar, genre attrs, new artist render, hero stats

**Files:**
- Modify: `onera-tickets/browse-concerts.html`

- [ ] **Step 1: Update hero stats (lines 116–120)**

Replace:
```html
  <div class="sport-hero__stats reveal reveal-delay-3">
    <div><div class="sport-stat__num">50+</div><div class="sport-stat__label">Tours sourced annually</div></div>
    <div><div class="sport-stat__num">2</div><div class="sport-stat__label">Package tiers</div></div>
    <div><div class="sport-stat__num">Global</div><div class="sport-stat__label">Coverage</div></div>
  </div>
```
With:
```html
  <div class="sport-hero__stats reveal reveal-delay-3">
    <div><div class="sport-stat__num">80+</div><div class="sport-stat__label">Tours worldwide</div></div>
    <div><div class="sport-stat__num">30+</div><div class="sport-stat__label">Countries covered</div></div>
    <div><div class="sport-stat__num">2</div><div class="sport-stat__label">Package tiers</div></div>
  </div>
```

- [ ] **Step 2: Add CSS for stacked filter rows**

Inside the `<style>` block (before `</style>`), add:
```css
    /* ── Stacked filter bar ── */
    .filter-bar { border-bottom: 2px solid var(--ink); background: var(--bone-soft); }
    .filter-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 10px var(--gutter,40px) 8px; }
    .filter-row__label { font-family: var(--font-mono); font-size: 8px; letter-spacing: .2em; text-transform: uppercase; color: var(--muted); min-width: 44px; }
    .filter-row:first-child { border-bottom: 1px solid var(--line); padding-bottom: 8px; }
    .genre-filter-btn, .region-filter-btn { padding: 5px 14px; border: 1px solid var(--line); background: transparent; font-family: var(--font-mono); font-size: 9px; letter-spacing: .14em; text-transform: uppercase; color: var(--muted); cursor: pointer; transition: all .12s; }
    .genre-filter-btn.active, .region-filter-btn.active,
    .genre-filter-btn:hover, .region-filter-btn:hover { background: var(--ink); color: var(--bone); border-color: var(--ink); }
```

- [ ] **Step 3: Replace the region filter bar with the new stacked filter bar**

Replace (lines 165–171):
```html
  <!-- REGION FILTER -->
  <div class="roster-filters reveal">
    <button class="roster-filter-btn active" onclick="filterRegion(this,'all')">All regions</button>
    <button class="roster-filter-btn" onclick="filterRegion(this,'uk')">🇬🇧 UK</button>
    <button class="roster-filter-btn" onclick="filterRegion(this,'usa')">🇺🇸 United States</button>
    <button class="roster-filter-btn" onclick="filterRegion(this,'europe')">🌍 Europe</button>
  </div>
```
With:
```html
  <!-- STACKED FILTER BAR -->
  <div class="filter-bar reveal">
    <div class="filter-row">
      <span class="filter-row__label">Genre</span>
      <button class="genre-filter-btn active" onclick="setGenreFilter(this,'all')">All</button>
      <button class="genre-filter-btn" onclick="setGenreFilter(this,'pop')">Pop</button>
      <button class="genre-filter-btn" onclick="setGenreFilter(this,'hiphop')">Hip-Hop</button>
      <button class="genre-filter-btn" onclick="setGenreFilter(this,'rnb')">R&amp;B</button>
      <button class="genre-filter-btn" onclick="setGenreFilter(this,'latin')">Latin</button>
      <button class="genre-filter-btn" onclick="setGenreFilter(this,'rock')">Rock</button>
      <button class="genre-filter-btn" onclick="setGenreFilter(this,'edm')">EDM</button>
    </div>
    <div class="filter-row">
      <span class="filter-row__label">Region</span>
      <button class="region-filter-btn active" onclick="setRegionFilter(this,'all')">All regions</button>
      <button class="region-filter-btn" onclick="setRegionFilter(this,'uk')">🇬🇧 UK</button>
      <button class="region-filter-btn" onclick="setRegionFilter(this,'usa')">🇺🇸 US</button>
      <button class="region-filter-btn" onclick="setRegionFilter(this,'europe')">🌍 Europe</button>
      <button class="region-filter-btn" onclick="setRegionFilter(this,'asia')">🌏 Asia</button>
      <button class="region-filter-btn" onclick="setRegionFilter(this,'americas')">🌎 Americas</button>
      <button class="region-filter-btn" onclick="setRegionFilter(this,'oceania')">🇦🇺 Oceania</button>
    </div>
  </div>
```

- [ ] **Step 4: Add `data-genre` to each existing artist item and fix Bad Bunny regions**

In the 9 existing `.artist-item` divs, add `data-genre="..."` attribute alongside the existing `data-regions`. The full list of changes:

```
Line ~174: data-regions="uk europe"  → data-genre="pop" data-regions="uk europe"        (Ed Sheeran)
Line ~205: data-regions="uk usa europe" → data-genre="pop" data-regions="uk usa europe"  (Taylor Swift)
Line ~235: data-regions="uk usa europe" → data-genre="rnb" data-regions="uk usa europe"  (Beyoncé)
Line ~265: data-regions="uk usa europe" → data-genre="rock" data-regions="uk usa europe" (Coldplay)
Line ~294: data-regions="uk"          → data-genre="pop" data-regions="uk"               (BST Hyde Park)
Line ~322: data-regions="uk usa europe" → data-genre="pop" data-regions="uk usa europe"  (Dua Lipa)
Line ~353: data-regions="uk usa"      → data-genre="pop" data-regions="uk usa"           (Chappell Roan)
Line ~382: data-regions="uk usa"      → data-genre="pop" data-regions="uk usa"           (Sabrina Carpenter)
Line ~411: data-regions="usa europe"  → data-genre="latin" data-regions="usa europe americas" (Bad Bunny — also add americas)
```

- [ ] **Step 5: Add the injection container and load concerts-data.js**

After the last `</div>` closing the Bad Bunny item (line ~438, just before `</div>` that closes `.roster-section`), add:
```html
  <!-- NEW ARTISTS — rendered from concerts-data.js -->
  <div id="artist-roster-extra"></div>
```

Then add the concerts-data.js script tag. The existing script block at the bottom loads `js/data.js` and `js/nav.js`. Add before them:
```html
<script src="js/concerts-data.js"></script>
```
So the script order becomes:
```html
<script src="js/concerts-data.js"></script>
<script src="js/data.js"></script>
<script src="js/nav.js"></script>
```

- [ ] **Step 6: Replace the filter JS and add the render function**

Replace the entire `<script>` block at the bottom of the file (from `initPage('concerts');` through `</script>`) with:

```html
<script>
  initPage('concerts');

  /* ── Artist accordion toggle ── */
  function toggleArtist(btn) {
    var item = btn.closest('.artist-item');
    var open = item.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
  }

  /* ── Dual filter state ── */
  var _activeGenre = 'all', _activeRegion = 'all';

  function setGenreFilter(btn, genre) {
    _activeGenre = genre;
    document.querySelectorAll('.genre-filter-btn').forEach(function(b) { b.classList.remove('active'); });
    btn.classList.add('active');
    applyFilters();
  }

  function setRegionFilter(btn, region) {
    _activeRegion = region;
    document.querySelectorAll('.region-filter-btn').forEach(function(b) { b.classList.remove('active'); });
    btn.classList.add('active');
    applyFilters();
  }

  function applyFilters() {
    document.querySelectorAll('.artist-item').forEach(function(item) {
      var gMatch = _activeGenre === 'all' || item.dataset.genre === _activeGenre;
      var regions = (item.dataset.regions || '').split(' ');
      var rMatch  = _activeRegion === 'all' || regions.indexOf(_activeRegion) !== -1;
      item.style.display = (gMatch && rMatch) ? '' : 'none';
    });
  }

  /* ── Render new artists from concerts-data.js ── */
  var REGION_FLAGS = { uk:'🇬🇧 UK', usa:'🇺🇸 US', europe:'🌍 Europe', asia:'🌏 Asia', americas:'🌎 Americas', oceania:'🇦🇺 Oceania' };

  function renderConcertsData() {
    var container = document.getElementById('artist-roster-extra');
    if (!container || typeof CONCERTS_DATA === 'undefined') return;
    container.innerHTML = CONCERTS_DATA.map(function(a) {
      var regionStr = a.regions.slice(0, 2).map(function(r) { return REGION_FLAGS[r] || r; }).join(' · ');
      var datesHtml = a.dates.map(function(d) {
        return '<div class="tour-date-row">'
          + '<div class="tour-date-row__date">' + d.date + '</div>'
          + '<div><div class="tour-date-row__venue">' + d.venue + '</div>'
          + '<div class="tour-date-row__city">' + d.city + '</div></div>'
          + '<div class="tour-date-row__region">' + (REGION_FLAGS[d.region] || d.region) + '</div>'
          + '</div>';
      }).join('');
      return '<div class="artist-item" data-genre="' + a.genre + '" data-regions="' + a.regions.join(' ') + '">'
        + '<button class="artist-item__trigger" onclick="toggleArtist(this)" aria-expanded="false">'
        + '<div class="artist-item__left">'
        + '<div class="artist-item__genre">' + a.genreLabel + '</div>'
        + '<div class="artist-item__name">' + a.name + '</div>'
        + '<div class="artist-item__tour">' + a.tourName + '</div>'
        + '</div>'
        + '<div class="artist-item__right">'
        + '<div class="artist-item__count">' + a.dateCount + ' dates · ' + regionStr + '</div>'
        + '<div class="artist-item__arrow">↓</div>'
        + '</div></button>'
        + '<div class="artist-item__body">'
        + '<div class="artist-item__desc">' + a.desc + '</div>'
        + '<div class="tour-dates">' + datesHtml + '</div>'
        + '<div class="tier-options">'
        + '<a href="enquiry.html?event=' + a.id + '&amp;tier=standard" class="tier-option">'
        + '<span class="tier-option__label">Standard</span>'
        + '<span class="tier-option__name">Seated / Floor</span>'
        + '<span class="tier-option__cta">Enquire →</span></a>'
        + '<a href="enquiry.html?event=' + a.id + '&amp;tier=hospitality" class="tier-option">'
        + '<span class="tier-option__label">Hospitality</span>'
        + '<span class="tier-option__name">VIP Package</span>'
        + '<span class="tier-option__cta">Enquire →</span></a>'
        + '</div></div></div>';
    }).join('');
  }

  renderConcertsData();
</script>
```

- [ ] **Step 7: Screenshot and verify**

```
node screenshot.mjs http://localhost:3000/onera-tickets/browse-concerts.html concerts-filters
```

Read the screenshot from `temporary screenshots/`. Verify:
- Hero stats show `80+`, `30+`, `2`
- Two filter rows visible (Genre above, Region below)
- All 16+ artists show on "All" filter
- Clicking "Hip-Hop" shows only Kendrick Lamar and Drake
- Clicking "🌏 Asia" shows The Weeknd, Olivia Rodrigo, Calvin Harris

- [ ] **Step 8: Commit**

```bash
git add onera-tickets/browse-concerts.html
git commit -m "feat: concerts page — stacked genre/region filter bar, 7 new worldwide artists, updated hero stats"
```

---

## Task 3: Update `about.html` stats

**Files:**
- Modify: `onera-tickets/about.html`

- [ ] **Step 1: Replace the 4 stats bar values (lines 98–113)**

Replace:
```html
  <div class="stat-item reveal">
    <div class="stat-num">5<span>+</span></div>
    <div class="stat-label">Sports covered</div>
  </div>
  <div class="stat-item reveal reveal-delay-1">
    <div class="stat-num">12<span>+</span></div>
    <div class="stat-label">Countries served</div>
  </div>
  <div class="stat-item reveal reveal-delay-2">
    <div class="stat-num">24<span>–</span>48</div>
    <div class="stat-label">Hour response time</div>
  </div>
  <div class="stat-item reveal reveal-delay-3">
    <div class="stat-num">100<span>%</span></div>
    <div class="stat-label">Confirmed before you pay</div>
  </div>
```
With:
```html
  <div class="stat-item reveal">
    <div class="stat-num">1000<span>+</span></div>
    <div class="stat-label">Tickets sourced</div>
  </div>
  <div class="stat-item reveal reveal-delay-1">
    <div class="stat-num">25<span>+</span></div>
    <div class="stat-label">Countries served</div>
  </div>
  <div class="stat-item reveal reveal-delay-2">
    <div class="stat-num">4.9<span>★</span></div>
    <div class="stat-label">Client rating</div>
  </div>
  <div class="stat-item reveal reveal-delay-3">
    <div class="stat-num">100<span>%</span></div>
    <div class="stat-label">Confirmed before you pay</div>
  </div>
```

- [ ] **Step 2: Update the inline `18+` card**

Find (around line 142):
```html
        <div style="font-family:var(--font-display);font-size:36px;letter-spacing:.02em;color:var(--bone);margin-bottom:4px;">18+</div>
        <div style="font-family:var(--font-mono);font-size:9px;letter-spacing:.2em;text-transform:uppercase;color:rgba(242,238,228,.4);margin-bottom:10px;">Stadiums &amp; venues</div>
```
Replace with:
```html
        <div style="font-family:var(--font-display);font-size:36px;letter-spacing:.02em;color:var(--bone);margin-bottom:4px;">40+</div>
        <div style="font-family:var(--font-mono);font-size:9px;letter-spacing:.2em;text-transform:uppercase;color:rgba(242,238,228,.4);margin-bottom:10px;">Stadiums &amp; venues</div>
```

- [ ] **Step 3: Screenshot and verify**

```
node screenshot.mjs http://localhost:3000/onera-tickets/about.html about-stats
```

Read the screenshot. Verify: `1000+`, `25+`, `4.9★`, `100%` visible in the stats bar.

- [ ] **Step 4: Commit**

```bash
git add onera-tickets/about.html
git commit -m "feat: update about page stats to professional numbers — 1000+ tickets, 25+ countries, 4.9★, 40+ venues"
```

---

## Task 4: Add stats clusters to all 6 football club pages

**Files:**
- Modify: `onera-tickets/chelsea.html`, `arsenal.html`, `liverpool.html`, `mancity.html`, `manutd.html`, `tottenham.html`

Each club hero (`<section class="club-hero">`) ends with a `<div style="display:flex;gap:12px;flex-wrap:wrap;">` containing the CTA buttons. Insert a stats div **before** that buttons div in every club page.

The stat HTML to insert (adapt the third stat per club — see below):

```html
    <div style="display:flex;gap:40px;flex-wrap:wrap;margin-bottom:24px;">
      <div>
        <div style="font-family:var(--font-display);font-size:22px;letter-spacing:.02em;color:var(--bone);line-height:1;">20<span style="color:var(--accent);">+</span></div>
        <div style="font-family:var(--font-mono);font-size:9px;letter-spacing:.2em;text-transform:uppercase;color:rgba(242,238,228,.45);margin-top:4px;">Home fixtures</div>
      </div>
      <div>
        <div style="font-family:var(--font-display);font-size:22px;letter-spacing:.02em;color:var(--bone);line-height:1;">3</div>
        <div style="font-family:var(--font-mono);font-size:9px;letter-spacing:.2em;text-transform:uppercase;color:rgba(242,238,228,.45);margin-top:4px;">Package tiers</div>
      </div>
      <div>
        <div style="font-family:var(--font-display);font-size:22px;letter-spacing:.02em;color:var(--bone);line-height:1;">THIRD_STAT</div>
        <div style="font-family:var(--font-mono);font-size:9px;letter-spacing:.2em;text-transform:uppercase;color:rgba(242,238,228,.45);margin-top:4px;">THIRD_LABEL</div>
      </div>
    </div>
```

Per-club third stat values:

| File | THIRD_STAT | THIRD_LABEL |
|------|-----------|-------------|
| `chelsea.html` | PL + UEL | Competitions |
| `arsenal.html` | PL + UCL | Competitions |
| `liverpool.html` | PL + UCL | Competitions |
| `mancity.html` | PL + UCL | Competitions |
| `manutd.html` | PL + UCL | Competitions |
| `tottenham.html` | PL + Cup | Competitions |

- [ ] **Step 1: Edit `chelsea.html`**

Find (search for the exact string in the club-hero section):
```html
    <div style="display:flex;gap:12px;flex-wrap:wrap;">
      <a href="#fixtures" class="btn btn--accent btn--sm">View all fixtures</a>
      <a href="stadium-stamford.html" class="btn btn--outline btn--sm">Stamford Bridge guide</a>
```
Insert the stats div immediately before it (THIRD_STAT = `PL + UEL`, THIRD_LABEL = `Competitions`).

- [ ] **Step 2: Edit `arsenal.html`**

Find (in the club-hero section, before the CTA buttons):
```html
    <div style="display:flex;gap:12px;flex-wrap:wrap;">
      <a href="#fixtures" class="btn btn--accent btn--sm">View all fixtures</a>
```
Insert stats div (THIRD_STAT = `PL + UCL`, THIRD_LABEL = `Competitions`).

- [ ] **Step 3: Edit `liverpool.html`**

Same pattern. Insert stats div (THIRD_STAT = `PL + UCL`, THIRD_LABEL = `Competitions`).

- [ ] **Step 4: Edit `mancity.html`**

Same pattern. Insert stats div (THIRD_STAT = `PL + UCL`, THIRD_LABEL = `Competitions`).

- [ ] **Step 5: Edit `manutd.html`**

Same pattern. Insert stats div (THIRD_STAT = `PL + UCL`, THIRD_LABEL = `Competitions`).

- [ ] **Step 6: Edit `tottenham.html`**

Same pattern. Insert stats div (THIRD_STAT = `PL + Cup`, THIRD_LABEL = `Competitions`). Tottenham has no European football 2026/27.

- [ ] **Step 7: Screenshot Chelsea to verify pattern**

```
node screenshot.mjs http://localhost:3000/onera-tickets/chelsea.html chelsea-stats
```

Read the screenshot. Verify the three stat numbers (`20+`, `3`, `PL + UEL`) are visible in the club hero section before the buttons.

- [ ] **Step 8: Commit**

```bash
git add onera-tickets/chelsea.html onera-tickets/arsenal.html onera-tickets/liverpool.html onera-tickets/mancity.html onera-tickets/manutd.html onera-tickets/tottenham.html
git commit -m "feat: add stats clusters to all 6 football club hero sections"
```

---

## Task 5: Update hero stats on browse-boxing, browse-tennis, browse-f1

**Files:**
- Modify: `onera-tickets/browse-boxing.html`, `browse-tennis.html`, `browse-f1.html`

- [ ] **Step 1: Edit `browse-boxing.html` (lines 100–104)**

Replace:
```html
  <div class="sport-hero__stats reveal reveal-delay-3">
    <div><div class="sport-stat__num">8</div><div class="sport-stat__label">Upcoming fights</div></div>
    <div><div class="sport-stat__num">2</div><div class="sport-stat__label">Package tiers</div></div>
    <div><div class="sport-stat__num">Global</div><div class="sport-stat__label">Venues</div></div>
  </div>
```
With:
```html
  <div class="sport-hero__stats reveal reveal-delay-3">
    <div><div class="sport-stat__num">50+</div><div class="sport-stat__label">Bouts sourced</div></div>
    <div><div class="sport-stat__num">2</div><div class="sport-stat__label">Package tiers</div></div>
    <div><div class="sport-stat__num">World-title</div><div class="sport-stat__label">Events only</div></div>
  </div>
```

- [ ] **Step 2: Edit `browse-tennis.html` (lines 116–120)**

Replace:
```html
  <div class="sport-hero__stats reveal reveal-delay-3">
    <div><div class="sport-stat__num">4</div><div class="sport-stat__label">Grand Slams</div></div>
    <div><div class="sport-stat__num">2</div><div class="sport-stat__label">Package tiers</div></div>
    <div><div class="sport-stat__num">Global</div><div class="sport-stat__label">Coverage</div></div>
  </div>
```
With:
```html
  <div class="sport-hero__stats reveal reveal-delay-3">
    <div><div class="sport-stat__num">4</div><div class="sport-stat__label">Grand Slams</div></div>
    <div><div class="sport-stat__num">Courtside</div><div class="sport-stat__label">To hospitality</div></div>
    <div><div class="sport-stat__num">Global</div><div class="sport-stat__label">Coverage</div></div>
  </div>
```

- [ ] **Step 3: Edit `browse-f1.html` (lines 97–101)**

Replace:
```html
  <div class="sport-hero__stats reveal reveal-delay-3">
    <div><div class="sport-stat__num">5</div><div class="sport-stat__label">Remaining races</div></div>
    <div><div class="sport-stat__num">2</div><div class="sport-stat__label">Package tiers</div></div>
    <div><div class="sport-stat__num">Global</div><div class="sport-stat__label">Circuits</div></div>
  </div>
```
With:
```html
  <div class="sport-hero__stats reveal reveal-delay-3">
    <div><div class="sport-stat__num">24</div><div class="sport-stat__label">Race weekends</div></div>
    <div><div class="sport-stat__num">Paddock</div><div class="sport-stat__label">Club access</div></div>
    <div><div class="sport-stat__num">Global</div><div class="sport-stat__label">Circuits</div></div>
  </div>
```

- [ ] **Step 4: Screenshot and verify one page**

```
node screenshot.mjs http://localhost:3000/onera-tickets/browse-boxing.html boxing-stats
```

Read the screenshot. Verify `50+`, `2`, `World-title` stats visible.

- [ ] **Step 5: Commit**

```bash
git add onera-tickets/browse-boxing.html onera-tickets/browse-tennis.html onera-tickets/browse-f1.html
git commit -m "feat: update hero stats on boxing, tennis and F1 browse pages"
```

---

## Task 6: Add `getFixtureDates()` to `data.js`

**Files:**
- Modify: `onera-tickets/js/data.js`

This makes fixture dates editable via localStorage (the admin apply button writes here). Two places in `data.js` reference `FIXTURE_DATES` directly — both become `getFixtureDates()` calls.

- [ ] **Step 1: Add `getFixtureDates()` after the `FIXTURE_DATES` variable (after line 50)**

Find:
```js
var FIXTURE_DATES = {
  /* ── Paste confirmed PL dates here once released (19 Jun 2026) ──
     Format: 'fix-lfc-mci': { date: '2026-08-22', kickoff: '12:30' }
  */
};
```
Add immediately after the closing `};`:
```js

/* Returns FIXTURE_DATES merged with any localStorage overrides written by
   the admin Fixture Watch "Apply" button. localStorage wins on conflict. */
function getFixtureDates() {
  try {
    var stored = localStorage.getItem('onera_fixture_dates');
    if (stored) return Object.assign({}, FIXTURE_DATES, JSON.parse(stored));
  } catch (e) {}
  return FIXTURE_DATES;
}
```

- [ ] **Step 2: Replace direct `FIXTURE_DATES[...]` reads with `getFixtureDates()[...]`**

There are exactly 2 occurrences to update.

**Line ~402** — inside the fixture builder function:
```js
  var sched = FIXTURE_DATES[id] || null;
```
→
```js
  var sched = getFixtureDates()[id] || null;
```

**Line ~821** — inside `getFixtures()` / the merge loop:
```js
    var sched  = FIXTURE_DATES[f.id] || null;
```
→
```js
    var sched  = getFixtureDates()[f.id] || null;
```

- [ ] **Step 3: Verify in browser console**

Open `http://localhost:3000/onera-tickets/chelsea.html`, open the browser console and run:
```js
localStorage.setItem('onera_fixture_dates', JSON.stringify({'fix-che-ars': {date:'2026-10-05', kickoff:'16:30'}}));
console.log(getFixtureDates()['fix-che-ars']); // Should print {date:'2026-10-05', kickoff:'16:30'}
localStorage.removeItem('onera_fixture_dates'); // clean up
```

- [ ] **Step 4: Commit**

```bash
git add onera-tickets/js/data.js
git commit -m "feat: add getFixtureDates() to data.js — localStorage-first fixture date reads for admin sync"
```

---

## Task 7: Admin auto-sync — badge, auto-check on login, apply button

**Files:**
- Modify: `onera-tickets/admin.html`

- [ ] **Step 1: Add badge span to the Fixture Watch tab button**

Find:
```html
      <button class="adm-tab" data-tab="fixturewatch" id="fw-tab-btn" onclick="switchTab('fixturewatch')">Fixture Watch</button>
```
Replace with:
```html
      <button class="adm-tab" data-tab="fixturewatch" id="fw-tab-btn" onclick="switchTab('fixturewatch')">Fixture Watch <span id="fw-badge" style="display:none;background:var(--accent);color:#fff;font-size:8px;letter-spacing:.1em;font-family:var(--font-mono);padding:2px 7px;border-radius:10px;margin-left:4px;vertical-align:middle;"></span></button>
```

- [ ] **Step 2: Add `_fwAutoResults` variable and `fwAutoSync()` function**

In the FIXTURE WATCH section (just after the comment `/* ── football-data.org sync ── */` around line 535), add before the existing `function fwSync()`:

```js
  /* ── Auto-sync state ── */
  var _fwAutoResults = null;

  /* ── Called on login: silently runs sync if API key is saved ── */
  function fwAutoSync() {
    var key = localStorage.getItem(FW_API_KEY_K);
    if (!key) return;

    var fetches = FW_COMP_CODES.map(function(code, i) {
      return new Promise(function(resolve) {
        setTimeout(function() {
          fetch('https://api.football-data.org/v4/competitions/' + code + '/matches?season=2026', {
            headers: { 'X-Auth-Token': key }
          })
            .then(function(r) { return r.ok ? r.json() : null; })
            .catch(function() { return null; })
            .then(resolve);
        }, i * 200);
      });
    });

    Promise.all(fetches).then(function(responses) {
      var apiMatches = [];
      responses.forEach(function(res) {
        if (res && res.matches) apiMatches = apiMatches.concat(res.matches);
      });
      if (!apiMatches.length) return;

      var tbcFix = getFixtures().filter(function(f) { return !f.awayShort && f.away === 'TBC'; });
      var found  = [];

      tbcFix.forEach(function(f) {
        var homeId = FW_CLUB_IDS[f.homeShort];
        if (!homeId) return;
        apiMatches
          .filter(function(m) { return m.homeTeam && m.homeTeam.id === homeId; })
          .forEach(function(m) {
            found.push({
              fix:       f,
              awayName:  m.awayTeam ? m.awayTeam.name.toUpperCase() : '?',
              matchDate: m.utcDate  ? m.utcDate.slice(0, 10) : 'TBC',
              kickoff:   m.utcDate  ? m.utcDate.slice(11, 16) : 'TBC',
              comp:      m.competition ? m.competition.name : '',
            });
          });
      });

      if (!found.length) return;

      _fwAutoResults = found;

      /* Show badge */
      var badge = document.getElementById('fw-badge');
      badge.textContent = found.length;
      badge.style.display = 'inline';

      /* If fixturewatch tab already open, render immediately */
      if (document.getElementById('tab-fixturewatch').style.display !== 'none') {
        fwRenderAutoResults();
      }
    });
  }

  /* ── Render auto-sync results into the tab with checkboxes ── */
  function fwRenderAutoResults() {
    if (!_fwAutoResults || !_fwAutoResults.length) return;
    var statusEl  = document.getElementById('fw-status');
    var resultsEl = document.getElementById('fw-results');
    statusEl.textContent = _fwAutoResults.length + ' confirmed date(s) found — select and apply below:';
    resultsEl.innerHTML =
      '<button class="btn btn--accent btn--sm" style="margin-bottom:16px;" onclick="fwApplySelected()">Apply selected dates</button>' +
      _fwAutoResults.map(function(item, i) {
        return '<div style="padding:14px 16px;background:rgba(0,120,60,.06);border:1px solid rgba(0,120,60,.2);border-left:3px solid #1a7a3c;margin-bottom:8px;display:flex;align-items:flex-start;gap:12px;">'
          + '<input type="checkbox" id="fw-cb-' + i + '"'
          + ' data-fix-id="' + item.fix.id + '"'
          + ' data-date="' + item.matchDate + '"'
          + ' data-kickoff="' + item.kickoff + '"'
          + ' checked style="margin-top:3px;accent-color:var(--accent);" />'
          + '<label for="fw-cb-' + i + '" style="cursor:pointer;flex:1;">'
          + '<div style="font-family:var(--font-display);font-size:15px;letter-spacing:.02em;margin-bottom:4px;">'
          + item.fix.home + ' v ' + item.awayName + ' · ' + item.comp + '</div>'
          + '<div style="font-family:var(--font-mono);font-size:10px;color:var(--muted);">'
          + item.matchDate + (item.kickoff !== 'TBC' ? ' · ' + item.kickoff : '') + ' · ID: ' + item.fix.id + '</div>'
          + '</label></div>';
      }).join('');
  }

  /* ── Write selected dates to localStorage ── */
  function fwApplySelected() {
    var stored  = JSON.parse(localStorage.getItem('onera_fixture_dates') || '{}');
    var applied = 0;
    document.querySelectorAll('[id^="fw-cb-"]').forEach(function(cb) {
      if (cb.checked) {
        stored[cb.dataset.fixId] = { date: cb.dataset.date, kickoff: cb.dataset.kickoff };
        applied++;
      }
    });
    localStorage.setItem('onera_fixture_dates', JSON.stringify(stored));
    /* Hide badge */
    document.getElementById('fw-badge').style.display = 'none';
    _fwAutoResults = null;
    document.getElementById('fw-status').textContent = '✓ ' + applied + ' date(s) applied. Changes are now live across the site.';
    document.getElementById('fw-results').innerHTML  = '';
  }
```

- [ ] **Step 3: Call `fwAutoSync()` on successful login**

Find (in the `checkPw` function):
```js
      initPage('');
      buildBlocks();
```
Replace with:
```js
      initPage('');
      buildBlocks();
      fwAutoSync();
```

- [ ] **Step 4: Render auto-results when Fixture Watch tab is opened**

Find:
```js
    if (tab === 'fixturewatch') { fwRenderTBC(); }
```
Replace with:
```js
    if (tab === 'fixturewatch') { fwRenderTBC(); fwRenderAutoResults(); }
```

- [ ] **Step 5: Verify in browser**

```
node screenshot.mjs http://localhost:3000/onera-tickets/admin.html admin-sync
```

Log into admin (`onera` / `onera2026`). Open browser console and manually trigger:
```js
_fwAutoResults = [{
  fix: { id: 'cup-ars-ucl-md1', home: 'Arsenal' },
  awayName: 'REAL MADRID',
  matchDate: '2026-09-16',
  kickoff: '20:00',
  comp: 'UEFA Champions League'
}];
document.getElementById('fw-badge').textContent = 1;
document.getElementById('fw-badge').style.display = 'inline';
switchTab('fixturewatch');
```

Verify: badge shows `1` on the tab button; Fixture Watch tab shows the result row with checkbox and "Apply selected dates" button.

Click "Apply selected dates". Then verify:
```js
console.log(JSON.parse(localStorage.getItem('onera_fixture_dates')));
// Expected: { "cup-ars-ucl-md1": { date: "2026-09-16", kickoff: "20:00" } }
```

- [ ] **Step 6: Commit**

```bash
git add onera-tickets/admin.html
git commit -m "feat: admin fixture auto-sync — badge on login, checkbox results, one-click apply to localStorage"
```

---

## Task 8: Final verification pass

- [ ] **Step 1: Screenshot all key pages**

```
node screenshot.mjs http://localhost:3000/onera-tickets/browse-concerts.html final-concerts
node screenshot.mjs http://localhost:3000/onera-tickets/about.html final-about
node screenshot.mjs http://localhost:3000/onera-tickets/arsenal.html final-arsenal
node screenshot.mjs http://localhost:3000/onera-tickets/browse-boxing.html final-boxing
```

- [ ] **Step 2: Verify concerts filter combinations**

Open browser console at `http://localhost:3000/onera-tickets/browse-concerts.html`:
```js
// Click "EDM" genre filter — only Calvin Harris should show
document.querySelector('[onclick*="setGenreFilter"][onclick*="edm"]').click();
console.log([...document.querySelectorAll('.artist-item')].filter(el => el.style.display !== 'none').map(el => el.querySelector('.artist-item__name').textContent));
// Expected: ["Calvin Harris"]

// Click "All" then "🌏 Asia"
document.querySelector('[onclick*="setGenreFilter"][onclick*="all"]').click();
document.querySelector('[onclick*="setRegionFilter"][onclick*="asia"]').click();
console.log([...document.querySelectorAll('.artist-item')].filter(el => el.style.display !== 'none').map(el => el.querySelector('.artist-item__name').textContent));
// Expected array includes: "The Weeknd", "Olivia Rodrigo", "Calvin Harris"
```

- [ ] **Step 3: Final commit**

```bash
git add -A
git commit -m "chore: final verification pass — concerts, stats, admin sync complete"
```

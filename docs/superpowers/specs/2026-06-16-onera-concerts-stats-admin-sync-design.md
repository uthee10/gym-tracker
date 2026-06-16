# Onera — Concerts Redesign, Stats Update & Admin Auto-Sync
**Date:** 2026-06-16  
**Scope:** Three coordinated improvements to the Onera Hospitality site

---

## 1. Concerts Page Redesign

### Goal
Expand `browse-concerts.html` from a thin UK/Europe-focused page to a professional worldwide roster with genre and region filtering.

### Data layer — `onera-tickets/js/concerts-data.js` (new file)
An array of artist objects rendered dynamically into the page. Each object:

```js
{
  id: 'lady-gaga-2026',
  name: 'Lady Gaga',
  genre: 'pop',           // 'pop' | 'hiphop' | 'rnb' | 'rock' | 'edm'
  tourName: 'The Mayhem Ball Tour',
  regions: ['uk','europe','usa','oceania'],  // controls filter visibility
  dateCount: 26,
  desc: '...',
  dates: [
    { date: '18 Jul 2026', venue: 'Wembley Stadium', city: 'London', country: 'England', region: 'uk' },
    // ...
  ]
}
```

~15 artists covering all six regions: Lady Gaga, Ed Sheeran, Beyoncé, Kendrick Lamar, Taylor Swift, Coldplay, Drake, Billie Eilish, The Weeknd, Bad Bunny, Sabrina Carpenter, Dua Lipa, Olivia Rodrigo, Green Day, Calvin Harris.

### Page structure (`browse-concerts.html` — rebuilt)

1. **Hero** — updated stats: `80+ Tours worldwide · 30+ Countries covered · 2 Package tiers`
2. **Featured block** — Lady Gaga dark panel (existing design, kept)
3. **Stacked filter bar:**
   - Row 1 (Genre): All · Pop · Hip-Hop · R&B · Rock · EDM
   - Row 2 (Region): All · 🇬🇧 UK · 🇺🇸 US · 🌍 Europe · 🌏 Asia · 🌎 Americas · 🇦🇺 Oceania
   - Both filters work simultaneously via JS — a `data-genre` and `data-regions` attribute on each accordion item, hidden/shown by matching active filter state
4. **Accordion roster** — rendered from `concerts-data.js`. Each row: genre tag · artist name · tour name on the left; date count + regions on the right. Expanding shows: description, date table (date · venue · city · region flag), Standard + VIP enquiry buttons linking to `enquiry.html?event={id}&tier=standard|hospitality`
5. **Enquiry band** — existing, unchanged

### Filter logic
```js
function filterRoster() {
  const genre = activeGenre;   // 'all' | 'pop' | 'hiphop' | ...
  const region = activeRegion; // 'all' | 'uk' | 'usa' | ...
  document.querySelectorAll('.artist-item').forEach(el => {
    const gMatch = genre  === 'all' || el.dataset.genre   === genre;
    const rMatch = region === 'all' || el.dataset.regions.split(',').includes(region);
    el.style.display = (gMatch && rMatch) ? '' : 'none';
  });
}
```

---

## 2. Stats Updates

### About page (`about.html`)
Replace the four stats bar values:

| Before | After |
|--------|-------|
| 5+ Sports covered | 1000+ Tickets sourced |
| 12+ Countries served | 25+ Countries served |
| 24–48 Hour response time | 4.9★ Client rating |
| 100% Confirmed before you pay | 100% Confirmed before you pay |

Also update the inline "Who we are" card: `18+ Stadiums & venues` → `40+ Stadiums & venues`.

### Sport hero pages
Tailored stat clusters per sport, replacing the generic placeholder numbers:

| Page | Stats |
|------|-------|
| All 6 football club pages | 20+ Home fixtures · 3 Package tiers · PL + Cup + Europe covered |
| `browse-boxing.html` | 50+ Bouts sourced · World-title events only · Floor to VIP |
| `browse-tennis.html` | 4 Grand Slams · Courtside to hospitality · Global coverage |
| `browse-f1.html` | 24 Race weekends · Paddock Club access · Global circuits |
| `browse-concerts.html` | 80+ Tours worldwide · 30+ Countries covered · 2 Package tiers |

---

## 3. Admin Auto-Sync (football-data.org)

### Goal
Make fixture date syncing work with minimal user action — auto-check on admin load, one-click apply.

### Behaviour
1. **On admin unlock** (after password gate passes): if a football-data.org API key exists in localStorage (`onera_fdorg_key`), silently fire the fixture check in the background.
2. **Fixture Watch tab badge**: if the check finds any confirmed dates that differ from current `FIXTURE_DATES` + localStorage overrides, show a count badge on the tab button: `Fixture Watch [4]`.
3. **Tab content**: pre-populated with results — no need to click "Check for updates" again. Each changed fixture is a row with a checkbox (checked by default).
4. **Apply button**: "Apply checked dates" writes selected fixtures into localStorage under key `onera_fixture_dates` as a flat object `{ 'fix-ars-mci': { date: '2026-09-12', kickoff: '20:00' }, ... }`.
5. **Reading order on sport pages**: `FIXTURE_DATES` in `data.js` is replaced by a `getFixtureDates()` helper that checks localStorage first, then falls back to the hardcoded object. No other page changes needed.
6. **Error handling**: if API key is missing, quota exceeded, or network fails — badge is suppressed, Fixture Watch tab shows the existing manual-check UI unchanged. No broken states.

### Key constraint
football-data.org free tier: 10 req/min. Sync fetches 5 competitions (PL, UCL for ARS/LFC/MCI/MNU, UEL for CHE). Requests staggered 200ms apart — total ~1s, well within rate limit.

---

## Files changed

| File | Change |
|------|--------|
| `onera-tickets/js/concerts-data.js` | **New** — artist/tour data array |
| `onera-tickets/browse-concerts.html` | **Rebuild** — new filter bar, dynamic render from concerts-data.js |
| `onera-tickets/about.html` | **Edit** — stat numbers |
| `onera-tickets/chelsea.html` | **Edit** — hero stats |
| `onera-tickets/arsenal.html` | **Edit** — hero stats |
| `onera-tickets/liverpool.html` | **Edit** — hero stats |
| `onera-tickets/mancity.html` | **Edit** — hero stats |
| `onera-tickets/manutd.html` | **Edit** — hero stats |
| `onera-tickets/tottenham.html` | **Edit** — hero stats |
| `onera-tickets/browse-boxing.html` | **Edit** — hero stats |
| `onera-tickets/browse-tennis.html` | **Edit** — hero stats |
| `onera-tickets/browse-f1.html` | **Edit** — hero stats |
| `onera-tickets/admin.html` | **Edit** — auto-check on load, badge, apply button, getFixtureDates helper |
| `onera-tickets/js/data.js` | **Edit** — replace FIXTURE_DATES object with getFixtureDates() helper |

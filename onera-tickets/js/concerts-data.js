/* ═══════════════════════════════════════════════════════
   ONERA — Concert & Tour Data
   Rendered dynamically into #artist-roster-extra on
   browse-concerts.html. Existing artists stay inline HTML.
   Regions: 'uk' | 'usa' | 'europe' | 'asia' | 'americas' | 'oceania'
   Genres:  'pop' | 'hiphop' | 'rnb' | 'rock' | 'edm'

   MAINTENANCE — dates are the whole point of this file.
   · Only list a date that is genuinely announced. Never pad a tour.
   · dateCount must equal dates.length. It used to be a marketing
     number (Kendrick claimed 18, listed 7) — that reads as a lie
     the moment anyone counts.
   · Past dates must be pruned. Anything already played is removed,
     and an artist with nothing left comes out of the file entirely
     rather than sitting here advertising a finished tour.
   Last pruned: 3 August 2026.
═══════════════════════════════════════════════════════ */
/* The full artist roster now lives inline in browse-concerts.html so
   there is a single source of truth — having it in both places rendered
   every artist twice. This array is the extension point: anything added
   here is appended to the inline roster by the renderer at the bottom of
   that page. Keep it empty unless you are adding an artist that is NOT
   already inline. */
var CONCERTS_DATA = [];

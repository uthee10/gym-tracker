/* ═══════════════════════════════════════════════════════
   ONERA HOSPITALITY — Live Kick-off Time Sync
   Source: Fantasy Premier League API (public, no key)
   Runs on page load and caches for 6 hours in localStorage.
   Updates the 'onera_fixture_dates' key that getFixtureDates()
   already merges with FIXTURE_DATES at render time.
═══════════════════════════════════════════════════════ */
(function() {
  var CACHE_KEY  = 'onera_fpl_sync';
  var CACHE_TTL  = 6 * 3600 * 1000; /* 6 hours */

  /* Check if cached data is still fresh */
  function isFresh() {
    try {
      var c = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
      return c.ts && (Date.now() - c.ts) < CACHE_TTL;
    } catch(e) { return false; }
  }

  if (isFresh()) return; /* skip fetch — cache still valid */

  /* Team name → our fixture key mapping (covers all 20 PL clubs 2026/27) */
  var NAME_TO_KEY = {
    'Arsenal': 'ars',
    'Chelsea': 'che',
    'Liverpool': 'lfc',
    'Manchester City': 'mci',
    'Manchester United': 'mnu',
    'Tottenham Hotspur': 'tot',
    'Aston Villa': 'avn',
    'Bournemouth': 'bou',
    'Brentford': 'bre',
    'Brighton & Hove Albion': 'bha',
    'Brighton and Hove Albion': 'bha',
    'Coventry City': 'cov',
    'Crystal Palace': 'cry',
    'Everton': 'eve',
    'Fulham': 'ful',
    'Hull City': 'hul',
    'Ipswich Town': 'ips',
    'Leeds United': 'lee',
    'Newcastle United': 'new',
    'Nottingham Forest': 'nfo',
    'Sunderland': 'sun',
  };

  var BIG_SIX = new Set(['ars', 'che', 'lfc', 'mci', 'mnu', 'tot']);

  /* Step 1: fetch bootstrap-static to build ID → team key map */
  fetch('https://fantasy.premierleague.com/api/bootstrap-static/')
    .then(function(r) { return r.json(); })
    .then(function(bs) {
      var idToKey = {};
      (bs.teams || []).forEach(function(t) {
        var key = NAME_TO_KEY[t.name];
        if (key) idToKey[t.id] = key;
      });

      /* Step 2: fetch all confirmed fixtures */
      return fetch('https://fantasy.premierleague.com/api/fixtures/')
        .then(function(r) { return r.json(); })
        .then(function(fixtures) {
          var updates = {};

          fixtures.forEach(function(f) {
            if (!f.kickoff_time) return; /* no confirmed time yet */
            var homeKey = idToKey[f.team_h];
            var awayKey = idToKey[f.team_a];
            if (!homeKey || !BIG_SIX.has(homeKey)) return; /* only Big Six home games */
            if (!awayKey) return;

            /* Convert UTC kickoff to BST (UTC+1 in summer, UTC in winter) */
            var ko = new Date(f.kickoff_time);
            var dateStr = ko.toISOString().slice(0, 10); /* YYYY-MM-DD */
            /* Format time in Europe/London timezone */
            var timeStr = ko.toLocaleTimeString('en-GB', {
              hour: '2-digit', minute: '2-digit', timeZone: 'Europe/London'
            });

            updates['fix-' + homeKey + '-' + awayKey] = { date: dateStr, kickoff: timeStr };
          });

          /* Merge into existing localStorage fixture dates */
          try {
            var existing = {};
            try { existing = JSON.parse(localStorage.getItem('onera_fixture_dates') || '{}'); } catch(e) {}
            var merged = Object.assign({}, existing, updates);
            localStorage.setItem('onera_fixture_dates', JSON.stringify(merged));
            localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now() }));
            /* Signal pages that data refreshed — they can re-render if needed */
            window.dispatchEvent(new CustomEvent('onera:fixtures-updated'));
          } catch(e) {}
        });
    })
    .catch(function(e) {
      /* Silent fail — static FIXTURE_DATES are used as fallback */
      console.warn('Onera FPL sync failed:', e);
    });
})();

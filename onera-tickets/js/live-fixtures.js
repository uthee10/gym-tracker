/* ═══════════════════════════════════════════════════════
   ONERA — Live Fixture Sync (zero-input)
   Pulls fixture dates/times from the openfootball community
   dataset (free, keyless, CORS-enabled via raw.githubusercontent)
   and applies them automatically:

   · existing PL fixtures → dates/kick-offs updated once a TV
                             broadcaster picks a slot for them
                             (covers all 20 Premier League clubs,
                             home and away, one page per match)
   · UCL draw fixtures     → the "UCL Opponent 1..4" placeholders
                             for our 5 Champions League clubs are
                             filled in with the real opponent, date
                             and kick-off once the league-phase
                             fixtures are published
   · unknown fixtures      → new home games (cup rounds, etc.) are
                             injected for our clubs automatically

   Results are cached in localStorage for 24h, applied synchronously
   on the next page view, and refreshed in the background. Admin
   Fixture Watch overrides always win over live data (see
   getFixtureDates() / getCupOverrides() in data.js).

   Coverage: PL, La Liga, Bundesliga, Serie A, Ligue 1, Eredivisie,
   Primeira Liga + Champions League when published. Competitions not
   in the dataset (FA Cup, Carabao Cup) still need the admin sync
   flow in admin.html → Fixture Watch (football-data.org key).
═══════════════════════════════════════════════════════ */

(function () {
  'use strict';
  var CACHE_KEY = 'onera_live_v1';
  var LIVE_DATES_KEY = 'onera_live_dates';        /* consumed by getFixtureDates() */
  var LIVE_CUP_KEY   = 'onera_live_cup_draws';    /* consumed by getCupOverrides() */
  var TTL_MS = 24 * 60 * 60 * 1000;
  var SEASON = '2026-27';
  var BASE = 'https://raw.githubusercontent.com/openfootball/football.json/master/' + SEASON + '/';

  var SOURCES = [
    { url: BASE + 'en.1.json', comp: 'Premier League' },
    { url: BASE + 'es.1.json', comp: 'La Liga' },
    { url: BASE + 'de.1.json', comp: 'Bundesliga' },
    { url: BASE + 'it.1.json', comp: 'Serie A' },
    { url: BASE + 'fr.1.json', comp: 'Ligue 1' },
    { url: BASE + 'nl.1.json', comp: 'Eredivisie' },
    { url: BASE + 'pt.1.json', comp: 'Primeira Liga' },
    { url: 'https://raw.githubusercontent.com/openfootball/champions-league/master/' + SEASON + '/cl.json', comp: 'Champions League' },
  ];

  /* normalise openfootball names → comparable tokens */
  function norm(n) {
    return (n || '').toLowerCase()
      .replace(/\b(fc|afc|cf|ac|as|ssc|sc|1\.|club|calcio|de|cp)\b/g, '')
      .replace(/[^a-z]/g, '');
  }

  /* ── All 20 Premier League clubs — symmetric: any of them can be
     the home or away side, and every match already has exactly one
     page (owned by the home club), so there is one id to update
     either way. ── */
  var PL_CLUBS = {
    ars: 'arsenal', che: 'chelsea', lfc: 'liverpool', mci: 'manchestercity',
    mnu: 'manchesterunited', tot: 'tottenhamhotspur',
    avl: 'astonvilla', bou: 'bournemouth', bre: 'brentford', bha: 'brightonhovealbion',
    cov: 'coventrycity', cry: 'crystalpalace', eve: 'everton', ful: 'fulham', hul: 'hullcity',
    ips: 'ipswichtown', lee: 'leedsunited', new: 'newcastleunited', nfo: 'nottinghamforest', sun: 'sunderland',
  };
  var PL_SHORT = {
    ars: 'ARS', che: 'CHE', lfc: 'LFC', mci: 'MCI', mnu: 'MNU', tot: 'TOT',
    avl: 'AVL', bou: 'BOU', bre: 'BRE', bha: 'BHA', cov: 'COV', cry: 'CRY',
    eve: 'EVE', ful: 'FUL', hul: 'HUL', ips: 'IPS', lee: 'LEE', new: 'NEW', nfo: 'NFO', sun: 'SUN',
  };
  var BIG_SIX_SHORT = ['ARS', 'CHE', 'LFC', 'MCI', 'MNU', 'TOT'];
  /* fix-<host>-<opp> ids use data.js's internal _A registry keys,
     which match the short code lowercased for every opponent except
     Aston Villa (registry key 'avn', short code 'AVL') */
  var FIX_OPP_KEY = { AVL: 'avn' };

  function plKeyFor(name) {
    var n = norm(name);
    for (var k in PL_CLUBS) if (n === PL_CLUBS[k] || n.indexOf(PL_CLUBS[k]) !== -1) return k;
    return null;
  }

  /* The one id every match already resolves to, home-club-owned */
  function fixtureIdFor(hostShort, oppShort) {
    var hostLower = hostShort.toLowerCase();
    if (BIG_SIX_SHORT.indexOf(hostShort) !== -1) {
      var oppKey = FIX_OPP_KEY[oppShort] || oppShort.toLowerCase();
      return 'fix-' + hostLower + '-' + oppKey;
    }
    return 'nh-' + hostLower + '-' + oppShort.toLowerCase();
  }

  function intlKeyFor(name) {
    if (typeof INTL_CLUBS === 'undefined') return null;
    var n = norm(name);
    for (var k in INTL_CLUBS) {
      var cn = norm(INTL_CLUBS[k].name);
      if (n === cn || n.indexOf(cn) !== -1 || cn.indexOf(n) !== -1) return k;
    }
    return null;
  }

  /* ── Champions League — our 5 qualified clubs (2025/26 finish:
     1-Arsenal, 2-Man City, 3-Man Utd, 4-Aston Villa, 5-Liverpool).
     Each plays 4 home league-phase games, launched as placeholder
     stubs (md1/md3/md5/md7). We don't get explicit matchday numbers
     from the feed, but a club's own home games sorted by date fall
     in matchday order by construction (MD1 kicks off before MD3,
     etc.), so date order safely maps onto the 4 stub slots. ── */
  var UCL_CLUBS = {
    ars: 'cup-ars-ucl-md', lfc: 'cup-lfc-ucl-md',
    mci: 'cup-mci-ucl-md', mnu: 'cup-mnu-ucl-md',
  };
  var UCL_MD_SLOTS = [1, 3, 5, 7];
  var UCL_AVL_IDS  = ['nh-avl-uc1', 'nh-avl-uc2', 'nh-avl-uc3', 'nh-avl-uc4'];

  /* ── APPLY (synchronous, from cache) ─────────────────── */
  function applyPayload(p) {
    if (!p) return;
    try {
      /* PL date/kick-off overrides — admin Fixture Watch still wins */
      if (p.ukDates) localStorage.setItem(LIVE_DATES_KEY, JSON.stringify(p.ukDates));
      /* Cup/European draw results — admin Fixture Watch still wins */
      if (p.cupOpponents) localStorage.setItem(LIVE_CUP_KEY, JSON.stringify(p.cupOpponents));
    } catch (e) {}

    /* intl date/kickoff updates — mutate in place before pages read */
    if (p.intlDates && typeof INTL_FIXTURES !== 'undefined') {
      INTL_FIXTURES.forEach(function (f) {
        var u = p.intlDates[f.id];
        if (u) { f.date = u.date; if (u.kickoff) f.kickoff = u.kickoff; }
      });
    }

    /* new (unknown) home games — cloned from an existing fixture of
       the same club so packages/timelines stay consistent */
    if (p.newUK && typeof FIXTURES_DEFAULT !== 'undefined') {
      p.newUK.forEach(function (nf) {
        if (FIXTURES_DEFAULT.some(function (f) { return f.id === nf.id; })) return;
        var proto = FIXTURES_DEFAULT.filter(function (f) { return f.id.indexOf('fix-' + nf.club + '-') === 0; })[0];
        if (!proto) return;
        var clone = JSON.parse(JSON.stringify(proto));
        clone.id = nf.id;
        clone.away = nf.away;
        clone.awayShort = nf.awayShort || null;
        clone.awayLogo = null;
        clone.date = nf.date; clone.kickoff = nf.kickoff || 'TBC';
        clone.competition = nf.comp;
        clone.tag = nf.comp.toUpperCase() + ' · 2026/27';
        clone.round = nf.round || '';
        clone.narrative = clone.home + ' v ' + nf.away + ' · ' + nf.comp;
        clone.marquee = false;
        FIXTURES_DEFAULT.push(clone);
      });
    }
    if (p.newIntl && typeof INTL_FIXTURES !== 'undefined' && typeof _mf === 'function') {
      p.newIntl.forEach(function (a) {
        if (INTL_FIXTURES.some(function (f) { return f.id === a[0]; })) return;
        INTL_FIXTURES.push(_mf.apply(null, a));
      });
    }
  }

  /* ── REFRESH (async, saves for next view) ────────────── */
  function refresh() {
    var payload = { ts: Date.now(), ukDates: {}, cupOpponents: {}, intlDates: {}, newUK: [], newIntl: [] };
    var uclHomeGames = {}; /* club key → [{date, kickoff, away, awayShort}] */

    var jobs = SOURCES.map(function (src) {
      return fetch(src.url).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
        .then(function (json) {
          if (!json || !json.matches) return;
          if (src.comp === 'Champions League') ingestUCL(json.matches, uclHomeGames);
          else ingest(json.matches, src.comp, payload);
        });
    });
    Promise.all(jobs).then(function () {
      assignUclSlots(uclHomeGames, payload);
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(payload)); } catch (e) {}
    });
  }

  function ingest(matches, comp, payload) {
    matches.forEach(function (m) {
      var date = m.date, ko = m.time || null;
      if (!date) return;

      /* Premier League — any of the 20 clubs, home or away, updates
         the one page that match already owns */
      if (comp === 'Premier League') {
        var hk = plKeyFor(m.team1), ak = plKeyFor(m.team2);
        if (hk && ak) {
          var id = fixtureIdFor(PL_SHORT[hk], PL_SHORT[ak]);
          payload.ukDates[id] = { date: date, kickoff: ko || '15:00' };
        }
        return;
      }

      /* UK — one of our clubs playing a competition we don't track
         a full schedule for (rare via this dataset; kept as a
         fallback) → inject as a new home fixture */
      var hk2 = plKeyFor(m.team1);
      if (hk2) {
        var newId = 'live-' + hk2 + '-' + norm(m.team2).slice(0, 8) + '-' + date;
        payload.newUK.push({ id: newId, club: hk2, away: m.team2, date: date, kickoff: ko, comp: comp, round: m.round || '' });
        return;
      }

      /* International clubs at home */
      var ik = intlKeyFor(m.team1);
      if (!ik || typeof INTL_FIXTURES === 'undefined') return;
      var existing = INTL_FIXTURES.filter(function (f) {
        return f.homeShort === ik && norm(f.away) && (norm(m.team2).indexOf(norm(f.away)) !== -1 || norm(f.away).indexOf(norm(m.team2)) !== -1);
      })[0];
      if (existing) {
        payload.intlDates[existing.id] = { date: date, kickoff: ko || existing.kickoff };
      } else {
        var lk = ik.toLowerCase();
        payload.newIntl.push(['live-' + lk + '-' + norm(m.team2).slice(0, 8) + '-' + date, ik, m.team2, null, date, ko || 'TBC', comp, m.round || 'TBC', comp + ' · 2026/27', false, [260, 600, 1500], [16, 9, 4]]);
      }
    });
  }

  /* Collect home Champions League games for our 5 qualified clubs;
     slot assignment happens once all matches are in, so they can be
     sorted by date first */
  function ingestUCL(matches, uclHomeGames) {
    matches.forEach(function (m) {
      if (!m.date) return;
      var hk = plKeyFor(m.team1);
      if (!hk || !(UCL_CLUBS[hk] || hk === 'avl')) return;
      /* opponent may be another PL club (rare) or an intl club */
      var awayName  = m.team2;
      var awayShort = null;
      var ik = intlKeyFor(m.team2);
      if (ik) awayShort = ik;
      (uclHomeGames[hk] = uclHomeGames[hk] || []).push({
        date: m.date, kickoff: m.time || null, away: awayName, awayShort: awayShort,
      });
    });
  }

  function assignUclSlots(uclHomeGames, payload) {
    Object.keys(uclHomeGames).forEach(function (hk) {
      var games = uclHomeGames[hk].sort(function (a, b) { return a.date < b.date ? -1 : 1; });
      if (hk === 'avl') {
        games.slice(0, 4).forEach(function (g, i) {
          payload.cupOpponents[UCL_AVL_IDS[i]] = {
            away: (g.away || '').toUpperCase(), awayShort: g.awayShort,
            date: g.date, kickoff: g.kickoff || '15:00',
          };
        });
        return;
      }
      var prefix = UCL_CLUBS[hk];
      if (!prefix) return;
      games.slice(0, 4).forEach(function (g, i) {
        payload.cupOpponents[prefix + UCL_MD_SLOTS[i]] = {
          away: (g.away || '').toUpperCase(), awayShort: g.awayShort,
          date: g.date, kickoff: g.kickoff || '20:00',
        };
      });
    });
  }

  /* ── boot ─────────────────────────────────────────────── */
  var cache = null;
  try { cache = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); } catch (e) {}
  applyPayload(cache);
  if (!cache || (Date.now() - cache.ts) > TTL_MS) {
    if (document.readyState === 'complete') refresh();
    else window.addEventListener('load', function () { setTimeout(refresh, 1500); });
  }
})();

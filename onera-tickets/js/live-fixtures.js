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

   SELF-MAINTAINING. Three things keep this working without edits:

     1. the season is DERIVED from the clock, never hardcoded, so
        2027-28 and 2028-29 resolve on their own;
     2. candidate seasons are probed newest-first, falling back one
        season when the new one is not published yet, so the site
        shows real data rather than nothing (the season actually
        used is recorded — we never pass old dates off as current);
     3. a 404 is NEGATIVELY CACHED, so a source openfootball has not
        published yet is skipped on subsequent page views instead of
        being re-requested on every single one. It is retried once
        the negative TTL lapses, so publication is picked up
        automatically within hours with no action from anyone.

   Coverage: PL, La Liga, Bundesliga, Serie A, Ligue 1, Eredivisie,
   Primeira Liga + Champions League when published. Competitions not
   in the dataset (FA Cup, Carabao Cup) still need the admin sync
   flow in admin.html → Fixture Watch (football-data.org key).
═══════════════════════════════════════════════════════ */

(function () {
  'use strict';
  var CACHE_KEY  = 'onera_live_v1';               /* success cache */
  var MISS_KEY   = 'onera_live_miss_v1';          /* negative cache: url → last-404 ts */
  var STATUS_KEY = 'onera_live_status_v1';        /* inspection only — never read by pages */
  var LIVE_DATES_KEY = 'onera_live_dates';        /* consumed by getFixtureDates() */
  var LIVE_CUP_KEY   = 'onera_live_cup_draws';    /* consumed by getCupOverrides() */
  var TTL_MS      = 24 * 60 * 60 * 1000;
  var MISS_TTL_MS = 8 * 60 * 60 * 1000;

  /* ── Season derivation ────────────────────────────────
     Football seasons run Aug–May, so any date from July onwards
     belongs to the season starting that calendar year. Computed from
     the clock — nothing here needs touching in future seasons. ── */
  function seasonStarting(y) {
    return y + '-' + ('0' + ((y + 1) % 100)).slice(-2);
  }
  function currentSeason(now) {
    var d = now || new Date();
    return seasonStarting(d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1);
  }
  /* newest first — the previous season is a fallback only */
  function candidateSeasons(now) {
    var cur = currentSeason(now);
    return [cur, seasonStarting(parseInt(cur.slice(0, 4), 10) - 1)];
  }
  function seasonLabel(season) {
    return season ? season.slice(0, 4) + '/' + season.slice(5) : '';
  }

  var SOURCE_DEFS = [
    { repo: 'football.json',    file: 'en.1.json', comp: 'Premier League' },
    { repo: 'football.json',    file: 'es.1.json', comp: 'La Liga' },
    { repo: 'football.json',    file: 'de.1.json', comp: 'Bundesliga' },
    { repo: 'football.json',    file: 'it.1.json', comp: 'Serie A' },
    { repo: 'football.json',    file: 'fr.1.json', comp: 'Ligue 1' },
    { repo: 'football.json',    file: 'nl.1.json', comp: 'Eredivisie' },
    { repo: 'football.json',    file: 'pt.1.json', comp: 'Primeira Liga' },
    { repo: 'champions-league', file: 'cl.json',   comp: 'Champions League' },
  ];

  function urlFor(def, season) {
    return 'https://raw.githubusercontent.com/openfootball/' + def.repo + '/master/' + season + '/' + def.file;
  }

  /* ── storage helpers — a corrupt entry must never throw ── */
  function readJSON(key, fallback) {
    try {
      var v = JSON.parse(localStorage.getItem(key) || 'null');
      return (v && typeof v === 'object') ? v : fallback;
    } catch (e) { return fallback; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  function isPlainObject(v) {
    return !!v && typeof v === 'object' && !(v instanceof Array);
  }
  function hasKeys(v) {
    if (!isPlainObject(v)) return false;
    for (var k in v) if (Object.prototype.hasOwnProperty.call(v, k)) return true;
    return false;
  }

  /* ── negative cache ───────────────────────────────────
     A URL that 404s is remembered for MISS_TTL_MS and skipped, so a
     visitor browsing ten pages costs one round of requests per cache
     window instead of ten. Entries expire, so the moment openfootball
     publishes the season the site picks it up on its own. ── */
  var misses = readJSON(MISS_KEY, {});
  function pruneMisses() {
    var now = Date.now(), changed = false;
    for (var u in misses) {
      if (!Object.prototype.hasOwnProperty.call(misses, u)) continue;
      if (typeof misses[u] !== 'number' || (now - misses[u]) >= MISS_TTL_MS) { delete misses[u]; changed = true; }
    }
    if (changed) writeJSON(MISS_KEY, misses);
  }
  function isMissed(url) {
    var t = misses[url];
    return typeof t === 'number' && (Date.now() - t) < MISS_TTL_MS;
  }
  function markMiss(url) { misses[url] = Date.now(); writeJSON(MISS_KEY, misses); }
  function clearMiss(url) {
    if (Object.prototype.hasOwnProperty.call(misses, url)) { delete misses[url]; writeJSON(MISS_KEY, misses); }
  }
  pruneMisses();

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
    if (!isPlainObject(p)) return;
    var label = seasonLabel(p.season || currentSeason());
    try {
      /* PL date/kick-off overrides — admin Fixture Watch still wins.
         Only written when there is something in them, so a partial or
         empty sync can never blank out a previously good result. */
      if (hasKeys(p.ukDates)) localStorage.setItem(LIVE_DATES_KEY, JSON.stringify(p.ukDates));
      /* Cup/European draw results — admin Fixture Watch still wins */
      if (hasKeys(p.cupOpponents)) localStorage.setItem(LIVE_CUP_KEY, JSON.stringify(p.cupOpponents));
    } catch (e) {}

    /* intl date/kickoff updates — mutate in place before pages read */
    try {
      if (isPlainObject(p.intlDates) && typeof INTL_FIXTURES !== 'undefined') {
        INTL_FIXTURES.forEach(function (f) {
          var u = p.intlDates[f.id];
          if (u && u.date) { f.date = u.date; if (u.kickoff) f.kickoff = u.kickoff; }
        });
      }
    } catch (e) {}

    /* new (unknown) home games — cloned from an existing fixture of
       the same club so packages/timelines stay consistent */
    try {
      if (p.newUK instanceof Array && typeof FIXTURES_DEFAULT !== 'undefined') {
        p.newUK.forEach(function (nf) {
          if (!nf || !nf.id || !nf.club || !nf.date) return;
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
          clone.tag = String(nf.comp || '').toUpperCase() + ' · ' + label;
          clone.round = nf.round || '';
          clone.narrative = clone.home + ' v ' + nf.away + ' · ' + nf.comp;
          clone.marquee = false;
          FIXTURES_DEFAULT.push(clone);
        });
      }
    } catch (e) {}

    try {
      if (p.newIntl instanceof Array && typeof INTL_FIXTURES !== 'undefined' && typeof _mf === 'function') {
        p.newIntl.forEach(function (a) {
          if (!(a instanceof Array) || !a.length) return;
          if (INTL_FIXTURES.some(function (f) { return f.id === a[0]; })) return;
          INTL_FIXTURES.push(_mf.apply(null, a));
        });
      }
    } catch (e) {}
  }

  /* ── REFRESH (async, saves for next view) ──────────────
     Every source is probed newest season first. A 404 (or a 200 that
     is not a usable fixture list) is negatively cached and the next
     candidate season is tried; a transport error is NOT cached,
     because it is usually transient. ── */
  function refresh() {
    var seasons = candidateSeasons();
    var status = {
      lastSyncAttempt: new Date().toISOString(),
      lastSyncSuccess: null,
      derivedSeason: seasons[0],
      candidates: seasons,
      season: null,
      fellBack: false,
      sources: {},
    };
    var payload = { ts: Date.now(), season: null, ukDates: {}, cupOpponents: {}, intlDates: {}, newUK: [], newIntl: [] };
    var uclHomeGames = {}; /* club key → [{date, kickoff, away, awayShort}] */

    function loadSource(def) {
      var entry = { season: null, status: 'unavailable', matches: 0, attempts: [] };
      status.sources[def.comp] = entry;
      var i = 0;

      function attempt() {
        if (i >= seasons.length) return Promise.resolve(null);
        var season = seasons[i++];
        var url = urlFor(def, season);

        if (isMissed(url)) {
          entry.attempts.push({ season: season, result: '404-cached' });
          return attempt();
        }
        return fetch(url).then(function (r) {
          if (!r.ok) return { ok: false, http: r.status };
          return r.text().then(function (t) { return { ok: true, body: t }; });
        }).catch(function () {
          return { ok: false, http: 0 };
        }).then(function (res) {
          var json = null;
          if (res.ok) { try { json = JSON.parse(res.body); } catch (e) { json = null; } }
          if (!json || !(json.matches instanceof Array) || !json.matches.length) {
            if (res.http !== 0) markMiss(url);
            entry.attempts.push({ season: season, result: res.ok ? 'unusable' : (res.http || 'error') });
            return attempt();
          }
          clearMiss(url);
          entry.season = season; entry.status = 'ok'; entry.matches = json.matches.length;
          entry.attempts.push({ season: season, result: 'ok' });
          return { comp: def.comp, season: season, matches: json.matches };
        });
      }
      return attempt();
    }

    Promise.all(SOURCE_DEFS.map(loadSource)).then(function (results) {
      var got = [], k;
      for (k = 0; k < results.length; k++) if (results[k]) got.push(results[k]);

      if (got.length) {
        /* the newest season anything actually served — recorded so a
           fallback is never mistaken for the current season */
        var served = got.map(function (g) { return g.season; }).sort();
        payload.season = served[served.length - 1];
        status.season = payload.season;
        status.fellBack = payload.season !== seasons[0];
        status.mixedSeasons = served[0] !== served[served.length - 1];
        status.lastSyncSuccess = new Date().toISOString();
      }

      got.forEach(function (g) {
        try {
          if (g.comp === 'Champions League') ingestUCL(g.matches, uclHomeGames);
          else ingest(g.matches, g.comp, payload);
        } catch (e) {}
      });
      try { assignUclSlots(uclHomeGames, payload); } catch (e) {}

      status.counts = {
        ukDates: Object.keys(payload.ukDates).length,
        cupOpponents: Object.keys(payload.cupOpponents).length,
        intlDates: Object.keys(payload.intlDates).length,
        newUK: payload.newUK.length,
        newIntl: payload.newIntl.length,
      };
      /* never overwrite a good cache with an empty result */
      if (got.length) writeJSON(CACHE_KEY, payload);
      writeJSON(STATUS_KEY, status);
    });
  }

  function ingest(matches, comp, payload) {
    var label = seasonLabel(payload.season || currentSeason());
    matches.forEach(function (m) {
      if (!m) return;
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
        payload.newIntl.push(['live-' + lk + '-' + norm(m.team2).slice(0, 8) + '-' + date, ik, m.team2, null, date, ko || 'TBC', comp, m.round || 'TBC', comp + ' · ' + label, false, [260, 600, 1500], [16, 9, 4]]);
      }
    });
  }

  /* Collect home Champions League games for our 5 qualified clubs;
     slot assignment happens once all matches are in, so they can be
     sorted by date first */
  function ingestUCL(matches, uclHomeGames) {
    matches.forEach(function (m) {
      if (!m || !m.date) return;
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

  /* ── inspection hook ──────────────────────────────────
     Nothing user-facing: admin.html renders this, and it can be
     called from the console on any page. ── */
  window.oneraSyncStatus = function () {
    var s = readJSON(STATUS_KEY, {});
    var c = readJSON(CACHE_KEY, null);
    var now = Date.now();
    var suppressed = [];
    for (var u in misses) {
      if (!Object.prototype.hasOwnProperty.call(misses, u)) continue;
      if (isMissed(u)) suppressed.push({ url: u, expiresInMs: MISS_TTL_MS - (now - misses[u]) });
    }
    return {
      derivedSeason: currentSeason(),
      candidates: candidateSeasons(),
      resolvedSeason: s.season || (c && c.season) || null,
      fellBack: !!s.fellBack,
      mixedSeasons: !!s.mixedSeasons,
      lastSyncAttempt: s.lastSyncAttempt || null,
      lastSyncSuccess: s.lastSyncSuccess || null,
      cacheAgeMs: (c && typeof c.ts === 'number') ? now - c.ts : null,
      cacheTtlMs: TTL_MS,
      negativeTtlMs: MISS_TTL_MS,
      counts: s.counts || null,
      sources: s.sources || {},
      suppressed: suppressed,
    };
  };

  /* ── boot ─────────────────────────────────────────────── */
  var cache = readJSON(CACHE_KEY, null);
  if (cache && typeof cache.ts !== 'number') cache = null;
  applyPayload(cache);
  if (!cache || (Date.now() - cache.ts) > TTL_MS) {
    if (document.readyState === 'complete') refresh();
    else window.addEventListener('load', function () { setTimeout(refresh, 1500); });
  }
})();

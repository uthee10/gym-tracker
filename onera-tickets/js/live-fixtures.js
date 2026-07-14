/* ═══════════════════════════════════════════════════════
   ONERA — Live Fixture Sync (zero-input)
   Pulls fixture dates/times from the openfootball community
   dataset (free, keyless, CORS-enabled via raw.githubusercontent)
   and applies them automatically:

   · existing fixtures  → dates/kick-offs updated when they change
   · unknown fixtures   → new home games (cup rounds, etc.) are
                          injected for our clubs automatically

   Results are cached in localStorage for 24h, applied synchronously
   on the next page view, and refreshed in the background. Admin
   Fixture Watch overrides always win over live data.

   Coverage: PL, La Liga, Bundesliga, Serie A, Ligue 1, Eredivisie,
   Primeira Liga + Champions League when published. Competitions not
   in the dataset (FA Cup, Carabao, Scottish Prem) still update via
   the admin sync flow.
═══════════════════════════════════════════════════════ */

(function () {
  'use strict';
  var CACHE_KEY = 'onera_live_v1';
  var LIVE_DATES_KEY = 'onera_live_dates';       /* consumed by getFixtureDates */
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

  /* our UK clubs + opponents (short codes from data.js tables) */
  var UK_CLUBS = { ars: 'arsenal', che: 'chelsea', lfc: 'liverpool', mci: 'manchestercity', mnu: 'manchesterunited', tot: 'tottenhamhotspur' };
  var UK_OPPS = {
    avl: 'astonvilla', bou: 'bournemouth', bre: 'brentford', bha: 'brightonhovealbion',
    cov: 'coventrycity', cry: 'crystalpalace', eve: 'everton', ful: 'fulham', hul: 'hullcity',
    ips: 'ipswichtown', lee: 'leedsunited', new: 'newcastleunited', nfo: 'nottinghamforest', sun: 'sunderland',
  };

  function ukKeyFor(name) {
    var n = norm(name);
    for (var k in UK_CLUBS) if (n === UK_CLUBS[k] || n.indexOf(UK_CLUBS[k]) !== -1) return { type: 'club', key: k };
    for (var o in UK_OPPS) if (n === UK_OPPS[o] || n.indexOf(UK_OPPS[o]) !== -1 || UK_OPPS[o].indexOf(n) !== -1) return { type: 'opp', key: o };
    return null;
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

  /* ── APPLY (synchronous, from cache) ─────────────────── */
  function applyPayload(p) {
    if (!p) return;
    try {
      /* UK date overrides — separate key; admin overrides still win */
      if (p.ukDates) localStorage.setItem(LIVE_DATES_KEY, JSON.stringify(p.ukDates));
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
    var payload = { ts: Date.now(), ukDates: {}, intlDates: {}, newUK: [], newIntl: [] };
    var jobs = SOURCES.map(function (src) {
      return fetch(src.url).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
        .then(function (json) { if (json && json.matches) ingest(json.matches, src.comp, payload); });
    });
    Promise.all(jobs).then(function () {
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(payload)); } catch (e) {}
    });
  }

  function ingest(matches, comp, payload) {
    matches.forEach(function (m) {
      var date = m.date, ko = m.time || null;
      if (!date) return;

      /* UK — home Big Six or Big Six away at a listed opponent */
      var h = ukKeyFor(m.team1), a = ukKeyFor(m.team2);
      if (h && h.type === 'club') {
        var id = null;
        if (a && a.type === 'club') id = 'fix-' + h.key + '-' + a.key;
        else if (a && a.type === 'opp') id = 'fix-' + h.key + '-' + a.key;
        if (id && typeof FIXTURES_DEFAULT !== 'undefined' &&
            FIXTURES_DEFAULT.some(function (f) { return f.id === id; })) {
          payload.ukDates[id] = { date: date, kickoff: ko || '15:00' };
        } else if (comp !== 'Premier League') {
          /* new cup home game for one of our clubs */
          payload.newUK.push({ id: 'live-' + h.key + '-' + norm(m.team2).slice(0, 8) + '-' + date, club: h.key, away: m.team2, date: date, kickoff: ko, comp: comp, round: m.round || '' });
        }
        return;
      }
      if (a && a.type === 'club' && h && h.type === 'opp') {
        var awayId = 'awh-' + h.key + '-' + a.key;
        payload.ukDates[awayId] = { date: date, kickoff: ko || '15:00' };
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

  /* ── boot ─────────────────────────────────────────────── */
  var cache = null;
  try { cache = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); } catch (e) {}
  applyPayload(cache);
  if (!cache || (Date.now() - cache.ts) > TTL_MS) {
    if (document.readyState === 'complete') refresh();
    else window.addEventListener('load', function () { setTimeout(refresh, 1500); });
  }
})();

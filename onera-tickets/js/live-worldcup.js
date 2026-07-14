/* ═══════════════════════════════════════════════════════
   ONERA — World Cup 2026 Live Sync (zero-input)
   Source: openfootball worldcup.json (keyless, CORS-enabled,
   community-updated with real results within hours).
   Updates WC_FIXTURES in place: real pairings as rounds
   resolve, kick-off dates/venues, and full-time scores.
   Cached 2h; a fresh result triggers one soft refresh so the
   page you're looking at repaints with the new bracket.
═══════════════════════════════════════════════════════ */

(function () {
  'use strict';
  var URL = 'https://raw.githubusercontent.com/openfootball/worldcup.json/master/2026/worldcup.json';
  var KEY = 'onera_wc_live_v1';
  var TTL = 2 * 60 * 60 * 1000; /* results move fast — 2h */

  var ROUNDS = {
    'Round of 16': 'r16', 'Quarter-final': 'qf', 'Semi-final': 'sf',
    'Match for third place': '3rd', 'Final': 'final',
  };

  var FLAGS = {
    'Canada': '🇨🇦', 'Morocco': '🇲🇦', 'Paraguay': '🇵🇾', 'France': '🇫🇷', 'Brazil': '🇧🇷',
    'Norway': '🇳🇴', 'Mexico': '🇲🇽', 'England': '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'Spain': '🇪🇸', 'Portugal': '🇵🇹',
    'USA': '🇺🇸', 'Belgium': '🇧🇪', 'Argentina': '🇦🇷', 'Egypt': '🇪🇬', 'Switzerland': '🇨🇭',
    'Colombia': '🇨🇴', 'Germany': '🇩🇪', 'Netherlands': '🇳🇱', 'Japan': '🇯🇵', 'Sweden': '🇸🇪',
    'Ivory Coast': '🇨🇮', 'Ecuador': '🇪🇨', 'DR Congo': '🇨🇩', 'Bosnia & Herzegovina': '🇧🇦',
    'Senegal': '🇸🇳', 'Croatia': '🇭🇷', 'Austria': '🇦🇹', 'Algeria': '🇩🇿', 'Cape Verde': '🇨🇻',
    'Ghana': '🇬🇭', 'Australia': '🇦🇺', 'South Africa': '🇿🇦', 'South Korea': '🇰🇷',
    'Czech Republic': '🇨🇿', 'Italy': '🇮🇹', 'Uruguay': '🇺🇾', 'Denmark': '🇩🇰', 'Poland': '🇵🇱',
    'Scotland': '🏴󠁧󠁢󠁳󠁣󠁴󠁿', 'Wales': '🏴󠁧󠁢󠁷󠁬󠁳󠁿', 'Serbia': '🇷🇸', 'Turkey': '🇹🇷', 'Ukraine': '🇺🇦',
    'Iran': '🇮🇷', 'Saudi Arabia': '🇸🇦', 'Qatar': '🇶🇦', 'Tunisia': '🇹🇳', 'Nigeria': '🇳🇬',
    'Cameroon': '🇨🇲', 'Panama': '🇵🇦', 'Costa Rica': '🇨🇷', 'Jordan': '🇯🇴', 'Uzbekistan': '🇺🇿',
    'New Zealand': '🇳🇿', 'Honduras': '🇭🇳', 'Curacao': '🇨🇼', 'Haiti': '🇭🇹',
  };

  /* openfootball ground name → venue | city | country */
  var VENUES = {
    'New York/New Jersey': 'MetLife Stadium|East Rutherford|USA',
    'Dallas': 'AT&T Stadium|Arlington|USA',
    'Houston': 'NRG Stadium|Houston|USA',
    'Mexico City': 'Estadio Azteca|Mexico City|Mexico',
    'Boston': 'Gillette Stadium|Foxborough|USA',
    'Los Angeles': 'SoFi Stadium|Los Angeles|USA',
    'Miami': 'Hard Rock Stadium|Miami Gardens|USA',
    'Kansas City': 'Arrowhead Stadium|Kansas City|USA',
    'Atlanta': 'Mercedes-Benz Stadium|Atlanta|USA',
    'Philadelphia': 'Lincoln Financial Field|Philadelphia|USA',
    'Seattle': 'Lumen Field|Seattle|USA',
    'Vancouver': 'BC Place|Vancouver|Canada',
    'Toronto': 'BMO Field|Toronto|Canada',
    'San Francisco Bay Area': "Levi's Stadium|Santa Clara|USA",
    'Monterrey': 'Estadio BBVA|Guadalupe|Mexico',
    'Guadalajara': 'Estadio Akron|Zapopan|Mexico',
  };

  function teamName(n) { return /^[WL]\d+$/.test(n) ? 'TBC' : (n || 'TBC'); }
  function baseGround(g) { return (g || '').replace(/\s*\(.*\)$/, ''); }

  function signature() {
    if (typeof WC_FIXTURES === 'undefined') return '';
    return WC_FIXTURES.map(function (f) { return f.home + f.away + (f.score1 != null ? f.score1 + '-' + f.score2 : ''); }).join('|');
  }

  function apply(matches) {
    if (!matches || typeof WC_FIXTURES === 'undefined') return;
    var buckets = {};
    matches.forEach(function (m) {
      var rk = ROUNDS[m.round];
      if (rk) (buckets[rk] = buckets[rk] || []).push(m);
    });
    for (var rk in buckets) {
      buckets[rk].sort(function (a, b) { return (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')); });
      var slots = WC_FIXTURES.filter(function (f) { return f.roundKey === rk; });
      buckets[rk].forEach(function (m, i) {
        var f = slots[i];
        if (!f) return;
        f.home = teamName(m.team1);
        f.away = teamName(m.team2);
        f.flag1 = FLAGS[f.home] || '';
        f.flag2 = FLAGS[f.away] || '';
        if (m.date) f.date = m.date;
        var t = m.time && String(m.time).match(/^(\d{1,2}:\d{2})/);
        if (t) f.kickoff = t[1];
        var v = VENUES[baseGround(m.ground)];
        if (v) { var p = v.split('|'); f.venue = p[0]; f.city = p[1]; f.country = p[2]; }
        var ft = m.score && m.score.ft;
        var nums = ft ? String(Array.isArray(ft) ? ft.join(' ') : ft).match(/\d+/g) : null;
        if (nums && nums.length >= 2) { f.score1 = +nums[0]; f.score2 = +nums[1]; f.played = true; }
      });
    }
  }

  /* boot: apply cached data synchronously so pages render current state */
  var cache = null;
  try { cache = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  if (cache) apply(cache.matches);

  if (!cache || (Date.now() - cache.ts) > TTL) {
    var before = signature();
    fetch(URL).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.matches) return;
      var ko = j.matches.filter(function (m) { return !/^Matchday/.test(m.round); });
      try { localStorage.setItem(KEY, JSON.stringify({ ts: Date.now(), matches: ko })); } catch (e) {}
      apply(ko);
      /* repaint once if the bracket actually changed under the visitor */
      if (signature() !== before && !sessionStorage.getItem('onera_wc_repaint')) {
        sessionStorage.setItem('onera_wc_repaint', '1');
        location.reload();
      }
    }).catch(function () {});
  } else {
    sessionStorage.removeItem('onera_wc_repaint');
  }
})();

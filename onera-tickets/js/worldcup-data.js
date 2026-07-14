/* ═══════════════════════════════════════════════════════
   ONERA HOSPITALITY — FIFA World Cup 2026 Data
   USA · Canada · Mexico  |  June 11 – July 19, 2026
   Knockout stage fixtures for Cat 1 / Cat 2 / Cat 3 enquiries.
   Update team names as each round's results confirm.
   Venues are official FIFA pre-assigned bracket positions.
═══════════════════════════════════════════════════════ */

var WC_CATEGORIES = [
  {
    cat: 1,
    label: 'Category 1',
    badge: 'CAT 1',
    desc: 'Premium lower-tier seating closest to the pitch. Best available sightlines and atmosphere.',
  },
  {
    cat: 2,
    label: 'Category 2',
    badge: 'CAT 2',
    desc: 'Mid-tier lower and upper level. Excellent views and full matchday experience.',
  },
  {
    cat: 3,
    label: 'Category 3',
    badge: 'CAT 3',
    desc: 'Upper tier seating. Outstanding atmosphere at the most accessible price point.',
  },
];

/* bracketPos: { side: 'L'|'R', qf: 1-4, sf: 1|2 } — drives the bracket UI */
var WC_FIXTURES = [

  /* ── ROUND OF 16 (July 4–7) ── */
  {
    id: 'wc-r16-1', round: 'Round of 16', roundKey: 'r16', bracketPos: { side: 'L', qf: 1 },
    home: 'Canada', away: 'Morocco',
    date: '2026-07-04', kickoff: '20:00',
    venue: 'SoFi Stadium', city: 'Los Angeles', country: 'USA',
    flag1: '🇨🇦', flag2: '🇲🇦',
  },
  {
    id: 'wc-r16-2', round: 'Round of 16', roundKey: 'r16', bracketPos: { side: 'L', qf: 2 },
    home: 'Paraguay', away: 'France',
    date: '2026-07-04', kickoff: '23:00',
    venue: 'AT&T Stadium', city: 'Arlington', country: 'USA',
    flag1: '🇵🇾', flag2: '🇫🇷',
  },
  {
    id: 'wc-r16-3', round: 'Round of 16', roundKey: 'r16', bracketPos: { side: 'L', qf: 3 },
    home: 'Brazil', away: 'Norway',
    date: '2026-07-05', kickoff: '20:00',
    venue: 'Levi\'s Stadium', city: 'Santa Clara', country: 'USA',
    flag1: '🇧🇷', flag2: '🇳🇴',
  },
  {
    id: 'wc-r16-4', round: 'Round of 16', roundKey: 'r16', bracketPos: { side: 'L', qf: 4 },
    home: 'Mexico', away: 'England',
    date: '2026-07-05', kickoff: '23:00',
    venue: 'Estadio Azteca', city: 'Mexico City', country: 'Mexico',
    flag1: '🇲🇽', flag2: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
  },
  {
    id: 'wc-r16-5', round: 'Round of 16', roundKey: 'r16', bracketPos: { side: 'R', qf: 1 },
    home: 'Spain', away: 'Portugal',
    date: '2026-07-06', kickoff: '20:00',
    venue: 'Rose Bowl', city: 'Pasadena', country: 'USA',
    flag1: '🇪🇸', flag2: '🇵🇹',
  },
  {
    id: 'wc-r16-6', round: 'Round of 16', roundKey: 'r16', bracketPos: { side: 'R', qf: 2 },
    home: 'USA', away: 'Belgium',
    date: '2026-07-06', kickoff: '23:00',
    venue: 'MetLife Stadium', city: 'East Rutherford', country: 'USA',
    flag1: '🇺🇸', flag2: '🇧🇪',
  },
  {
    id: 'wc-r16-7', round: 'Round of 16', roundKey: 'r16', bracketPos: { side: 'R', qf: 3 },
    home: 'TBC', away: 'TBC',
    date: '2026-07-07', kickoff: '20:00',
    venue: 'Hard Rock Stadium', city: 'Miami Gardens', country: 'USA',
    flag1: '', flag2: '',
  },
  {
    id: 'wc-r16-8', round: 'Round of 16', roundKey: 'r16', bracketPos: { side: 'R', qf: 4 },
    home: 'TBC', away: 'TBC',
    date: '2026-07-07', kickoff: '23:00',
    venue: 'Arrowhead Stadium', city: 'Kansas City', country: 'USA',
    flag1: '', flag2: '',
  },

  /* ── QUARTER-FINALS (July 9–11) ── */
  {
    id: 'wc-qf-1', round: 'Quarter-Final', roundKey: 'qf', bracketPos: { side: 'L', sf: 1 },
    home: 'TBC', away: 'TBC',
    date: '2026-07-09', kickoff: '23:00',
    venue: 'Gillette Stadium', city: 'Foxborough', country: 'USA',
    flag1: '', flag2: '',
  },
  {
    id: 'wc-qf-2', round: 'Quarter-Final', roundKey: 'qf', bracketPos: { side: 'L', sf: 1 },
    home: 'TBC', away: 'TBC',
    date: '2026-07-10', kickoff: '23:00',
    venue: 'SoFi Stadium', city: 'Los Angeles', country: 'USA',
    flag1: '', flag2: '',
  },
  {
    id: 'wc-qf-3', round: 'Quarter-Final', roundKey: 'qf', bracketPos: { side: 'R', sf: 2 },
    home: 'TBC', away: 'TBC',
    date: '2026-07-11', kickoff: '20:00',
    venue: 'Hard Rock Stadium', city: 'Miami Gardens', country: 'USA',
    flag1: '', flag2: '',
  },
  {
    id: 'wc-qf-4', round: 'Quarter-Final', roundKey: 'qf', bracketPos: { side: 'R', sf: 2 },
    home: 'TBC', away: 'TBC',
    date: '2026-07-11', kickoff: '23:00',
    venue: 'Arrowhead Stadium', city: 'Kansas City', country: 'USA',
    flag1: '', flag2: '',
  },

  /* ── SEMI-FINALS (July 14–15) ── */
  {
    id: 'wc-sf-1', round: 'Semi-Final', roundKey: 'sf', bracketPos: { side: 'L' },
    home: 'TBC', away: 'TBC',
    date: '2026-07-14', kickoff: '23:00',
    venue: 'AT&T Stadium', city: 'Dallas', country: 'USA',
    flag1: '', flag2: '', marquee: true,
  },
  {
    id: 'wc-sf-2', round: 'Semi-Final', roundKey: 'sf', bracketPos: { side: 'R' },
    home: 'TBC', away: 'TBC',
    date: '2026-07-15', kickoff: '23:00',
    venue: 'Mercedes-Benz Stadium', city: 'Atlanta', country: 'USA',
    flag1: '', flag2: '', marquee: true,
  },

  /* ── THIRD-PLACE PLAY-OFF (July 18) ── */
  {
    id: 'wc-3rd', round: 'Third-Place Play-off', roundKey: '3rd',
    home: 'TBC', away: 'TBC',
    date: '2026-07-18', kickoff: '23:00',
    venue: 'Hard Rock Stadium', city: 'Miami Gardens', country: 'USA',
    flag1: '', flag2: '',
  },

  /* ── FINAL (July 19) ── */
  {
    id: 'wc-final', round: 'World Cup Final', roundKey: 'final',
    home: 'TBC', away: 'TBC',
    date: '2026-07-19', kickoff: '23:00',
    venue: 'MetLife Stadium', city: 'East Rutherford', country: 'USA',
    flag1: '', flag2: '', marquee: true,
  },
];

/* ── LIVE DATA UPDATE ──────────────────────────────────────────
   Called with the parsed openfootball worldcup.json response.
   Resolves team names from completed rounds into future fixtures.
   Uses "Wnn" winner-reference notation to traverse the bracket.
══════════════════════════════════════════════════════════════ */
function updateWCFromLive(data) {
  if (!data || !data.rounds) return;

  /* Build match-number → { team1, team2, winner } map from all rounds */
  var matchMap = {}; /* num → { t1, t2, winner, score } */

  function resolveRef(name, map) {
    if (!name) return null;
    /* "W73" = winner of match 73, "L73" = loser */
    var m = name.match(/^([WL])(\d+)$/);
    if (!m) return name; /* already a real name */
    var ref = map[parseInt(m[2])];
    if (!ref) return null;
    return m[1] === 'W' ? ref.winner : ref.loser;
  }

  function extractWinner(m, t1, t2) {
    if (!m.score || !m.score.ft) return null;
    var s = m.score.ft;
    if (s[0] > s[1]) return t1;
    if (s[1] > s[0]) return t2;
    /* AET */
    if (m.score.et) {
      var et = m.score.et;
      if (et[0] > et[1]) return t1;
      if (et[1] > et[0]) return t2;
    }
    /* Penalties */
    if (m.score.p) {
      var p = m.score.p;
      if (p[0] > p[1]) return t1;
      if (p[1] > p[0]) return t2;
    }
    return null;
  }

  /* First pass — process rounds in order to build matchMap */
  data.rounds.forEach(function(r) {
    (r.matches || []).forEach(function(m) {
      if (!m.num) return;
      var rawT1 = m.team1 && m.team1.name ? m.team1.name : null;
      var rawT2 = m.team2 && m.team2.name ? m.team2.name : null;
      var t1 = resolveRef(rawT1, matchMap);
      var t2 = resolveRef(rawT2, matchMap);
      var winner = extractWinner(m, t1, t2);
      var loser  = winner === t1 ? t2 : winner === t2 ? t1 : null;
      matchMap[m.num] = { t1: t1, t2: t2, winner: winner, loser: loser };
    });
  });

  /* Map openfootball round names to our roundKey values */
  var ROUND_KEY_MAP = {};
  data.rounds.forEach(function(r) {
    var n = (r.name || '').toLowerCase();
    var key = n.includes('quarter') ? 'qf'
            : (n.includes('semi') && !n.includes('third')) ? 'sf'
            : n.includes('third') || n.includes('place') ? '3rd'
            : (n.includes('final') && !n.includes('semi') && !n.includes('quarter') && !n.includes('third')) ? 'final'
            : n.includes('round of 16') || n.includes('last 16') ? 'r16'
            : null;
    if (key) ROUND_KEY_MAP[key] = r.matches || [];
  });

  /* Update WC_FIXTURES in-place with resolved team names */
  Object.keys(ROUND_KEY_MAP).forEach(function(roundKey) {
    var liveMats = ROUND_KEY_MAP[roundKey];
    var fixtures = WC_FIXTURES.filter(function(f) { return f.roundKey === roundKey; });
    liveMats.forEach(function(m, i) {
      var f = fixtures[i];
      if (!f) return;
      var raw1 = m.team1 && m.team1.name;
      var raw2 = m.team2 && m.team2.name;
      var t1 = resolveRef(raw1, matchMap);
      var t2 = resolveRef(raw2, matchMap);
      if (t1 && t1 !== 'TBC') f.home = t1;
      if (t2 && t2 !== 'TBC') f.away = t2;
      /* Score for display */
      if (m.score && m.score.ft) {
        f._score = m.score.ft;
        if (m.score.et)  f._scoreET   = m.score.et;
        if (m.score.p)   f._scorePens = m.score.p;
      }
    });
  });
}

/* Returns only fixtures that haven't kicked off yet */
function getUpcomingWCFixtures() {
  var now = new Date();
  return WC_FIXTURES.filter(function(f) {
    if (!f.date || f.date === 'TBC') return true;
    var ko = (f.kickoff && f.kickoff !== 'TBC') ? f.kickoff : '23:59';
    return new Date(f.date + 'T' + ko + ':00') > now;
  });
}

/* Upcoming fixtures for a specific round */
function getWCFixturesByRound(roundKey) {
  return getUpcomingWCFixtures().filter(function(f) { return f.roundKey === roundKey; });
}

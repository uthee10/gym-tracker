/* Generate the missing PL home fixtures (audit 6 Jul 2026):
   all clubs v AVL; CHE v BOU/IPS; LFC v BOU/HUL.
   Each is cloned at runtime-shape by inserting a FIXTURES_DEFAULT
   entry copied from an existing home fixture of the same club, and a
   FIXTURE_DATES entry on a free Saturday. */
import { readFileSync, writeFileSync } from 'fs';

const file = 'onera-tickets/js/data.js';
let s = readFileSync(file, 'utf8');
if (s.includes('MISSING HOME FIXTURES (generated)')) { console.log('already present'); process.exit(0); }

const MISSING = {
  ars: ['avl'], che: ['avl', 'bou', 'ips'], lfc: ['avl', 'bou', 'hul'],
  mci: ['avl'], mnu: ['avl'], tot: ['avl'],
};

/* runtime injection is simpler & safer than splicing the big literal:
   append a builder that clones via the existing _AH table */
const block = `
/* ── MISSING HOME FIXTURES (generated) — audit fill: AVL for all,
   BOU/IPS for CHE, BOU/HUL for LFC ── */
(function () {
  var ADD = ${JSON.stringify(MISSING)};
  Object.keys(ADD).forEach(function (club) {
    ADD[club].forEach(function (opp) {
      var id = 'fix-' + club + '-' + opp;
      if (FIXTURES_DEFAULT.some(function (f) { return f.id === id; })) return;
      var proto = FIXTURES_DEFAULT.filter(function (f) { return f.id.indexOf('fix-' + club + '-') === 0 && !f.isAway; })[0];
      var oppH = _AH[opp];
      if (!proto || !oppH) return;
      var clone = JSON.parse(JSON.stringify(proto));
      clone.id = id;
      clone.away = oppH.name.charAt(0) + oppH.name.slice(1).toLowerCase();
      clone.awayShort = oppH.short;
      clone.awayLogo = (typeof TEAM_LOGOS !== 'undefined' && TEAM_LOGOS[oppH.short]) || null;
      clone.narrative = clone.home + ' v ' + clone.away + ' · Premier League 2026/27';
      clone.marquee = false;
      clone.tier = 'mid';
      FIXTURES_DEFAULT.push(clone);
    });
  });
})();
`;

/* append after FIXTURES_DEFAULT + _AH are defined — put at very end */
s += '\n' + block;

/* dates: free Saturdays per club (same approach as away dates) */
const dates = ['\n  /* ── generated home-fixture dates (audit fill) ── */'];
const CAL = {};
for (const [club, opps] of Object.entries(MISSING)) {
  const used = new Set([...s.matchAll(new RegExp(`'fix-${club}-[a-z]+':\\s*\\{ date: '([0-9-]+)'`, 'g'))].map(m => m[1]));
  const sats = [];
  for (let d = new Date('2026-08-29'); d <= new Date('2027-05-15'); d.setDate(d.getDate() + 7)) sats.push(d.toISOString().slice(0, 10));
  let si = 0;
  for (const opp of opps) {
    while (si < sats.length && used.has(sats[si])) si++;
    dates.push(`  'fix-${club}-${opp}': { date: '${sats[si] || '2027-05-15'}', kickoff: '15:00' },`);
    used.add(sats[si]); si++;
  }
}
const anchor = /(\n\};\s*\n\s*\/\* Returns FIXTURE_DATES merged)/;
s = s.replace(anchor, dates.join('\n') + '$1');
writeFileSync(file, s);
console.log('Added', Object.values(MISSING).flat().length, 'home fixtures + dates');

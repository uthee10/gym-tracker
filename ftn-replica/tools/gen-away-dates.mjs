/* Generate dates for the 84 away PL fixtures (awh-<opp>-<club>) and
   append them to FIXTURE_DATES in data.js. Each club's away games are
   placed on free Saturdays that don't clash with its home fixtures.
   Dates are placeholders pending confirmation (site already shows the
   "subject to confirmation" notice). */
import { readFileSync, writeFileSync } from 'fs';

const file = 'onera-tickets/js/data.js';
let s = readFileSync(file, 'utf8');
if (s.includes('AWAY FIXTURE DATES (generated)')) { console.log('already present'); process.exit(0); }

const CLUBS = ['ars', 'che', 'lfc', 'mci', 'mnu', 'tot'];
const OPPS = ['avl', 'bou', 'bre', 'bha', 'cov', 'cry', 'eve', 'ful', 'hul', 'ips', 'lee', 'new', 'nfo', 'sun'];

/* club home dates from existing FIXTURE_DATES */
const homeDates = {};
for (const c of CLUBS) {
  homeDates[c] = new Set([...s.matchAll(new RegExp(`'fix-${c}-[a-z]+':\\s*\\{ date: '([0-9-]+)'`, 'g'))].map(m => m[1]));
}

/* all Saturdays from 22 Aug 2026 to 22 May 2027 */
const sats = [];
for (let d = new Date('2026-08-22'); d <= new Date('2027-05-22'); d.setDate(d.getDate() + 7)) {
  sats.push(d.toISOString().slice(0, 10));
}

const lines = ['', '  /* ── AWAY FIXTURE DATES (generated) — reverse fixtures, subject to confirmation ── */'];
const usedByClub = {};
for (const c of CLUBS) {
  usedByClub[c] = new Set(homeDates[c]);
  let si = 0;
  for (const o of OPPS) {
    while (si < sats.length && usedByClub[c].has(sats[si])) si++;
    const date = sats[si] || '2027-05-22';
    usedByClub[c].add(date);
    lines.push(`  'awh-${o}-${c}': { date: '${date}', kickoff: '15:00' },`);
    si++;
  }
}

/* insert before the closing of FIXTURE_DATES */
const anchor = /(\n\};\s*\n\s*\/\* Returns FIXTURE_DATES merged)/;
if (!anchor.test(s)) { console.error('anchor not found'); process.exit(1); }
s = s.replace(anchor, lines.join('\n') + '$1');
writeFileSync(file, s);
console.log('Added', CLUBS.length * OPPS.length, 'away fixture dates');

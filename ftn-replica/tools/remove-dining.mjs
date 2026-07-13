/* Sitewide dining removal for onera-tickets (user request 5 Jul 2026):
   strip dining claims from copy; dining is only referenced via the
   single "hospitality" note on event pages. */
import { readFileSync, writeFileSync } from 'fs';

const EDITS = {
  'onera-tickets/js/data.js': [
    [/\{ time: '12:30', label: 'DINING',\s*body: h\.dining \}/g,
      "{ time: '12:30', label: 'HOSPITALITY', body: 'Pre-match dining applies only if you purchase a hospitality package — your host confirms details after booking.' }"],
    [/includes VAT, all dining, the hosted bar and programme/g, 'includes VAT, the hosted bar and programme'],
    [/pre-arranged dining coordination and a dedicated group host/g, 'and a dedicated group host'],
    [/reserved seating blocks, group dining and produce one clean invoice/g, 'reserved seating blocks and produce one clean invoice'],
    [/VAT, the Tunnel Club dining, hosted bar and programme/g, 'VAT, hosted bar and programme'],
    [/includes VAT, the 3-course pre-match dining, hosted bar throughout/g, 'includes VAT, hosted bar throughout'],
    [/includes VAT, your match ticket, pre-match dining, hosted bar/g, 'includes VAT, your match ticket, hosted bar'],
    [/include VAT, dining, bar and programme/g, 'include VAT, bar and programme'],
    [/All inclusive of VAT, dining, bar and programme/g, 'All inclusive of VAT, bar and programme'],
    [/Standard seats do not include pre-match dining — kiosks open 90 minutes before kick-off\./g, 'Kiosks open 90 minutes before kick-off.'],
    [/Standard seats do not include pre-match dining\./g, ''],
  ],
  'onera-tickets/js/stadium-maps.js': [
    [/ Includes 3-course dining & hosted bar\./g, ' Includes hosted bar.'],
    [/, 3-course dining, hosted bar/g, ', hosted bar'],
    [/ 3-course dining, hosted bar/g, ' hosted bar'],
    [/Pre-match dining, hosted bar, /g, 'Hosted bar, '],
    [/padded seats and 3-course dining/g, 'padded seats and hosted bar'],
    [/halfway line, 3-course dining\./g, 'halfway line.'],
    [/3-course dining, /g, ''],
    [/, 3-course dining/g, ''],
    [/Pre-match dining and hosted bar\./g, 'Hosted bar.'],
    [/3-course dining/g, 'hosted lounge'],
    [/Pre-match dining/g, 'Lounge access'],
    [/pre-match dining/g, 'lounge access'],
  ],
  'onera-tickets/event.html': [
    [/standard seats, club level dining and executive suites/g, 'standard seats, club level access and executive suites'],
  ],
};

/* generic pass for remaining pages */
const GENERIC = [
  'onera-tickets/browse-tennis.html', 'onera-tickets/browse-f1.html', 'onera-tickets/browse-boxing.html',
  'onera-tickets/tottenham.html', 'onera-tickets/manutd.html', 'onera-tickets/mancity.html',
  'onera-tickets/chelsea.html', 'onera-tickets/liverpool.html', 'onera-tickets/arsenal.html',
  'onera-tickets/faq.html', 'onera-tickets/brochure.html',
];
const GENERIC_RULES = [
  [/three-course dining/gi, 'hosted lounge access'],
  [/3-course dining/gi, 'hosted lounge access'],
  [/pre-match dining, /gi, ''],
  [/pre-match dining and /gi, ''],
  [/pre-match dining/gi, 'lounge access'],
  [/, dining, bar and programme/g, ', bar and programme'],
  [/ dining and /gi, ' lounge access and '],
  [/dining room/gi, 'lounge'],
  [/dining/gi, 'lounge access'],
];

for (const [file, rules] of Object.entries(EDITS)) {
  let s = readFileSync(file, 'utf8');
  const before = s;
  for (const [rx, rep] of rules) s = s.replace(rx, rep);
  if (s !== before) { writeFileSync(file, s); console.log('[edited]', file); }
  const left = (s.match(/dining/gi) || []).length;
  if (left) console.log('  still mentions dining ×' + left, '—', file);
}
for (const file of GENERIC) {
  let s;
  try { s = readFileSync(file, 'utf8'); } catch { continue; }
  const before = s;
  for (const [rx, rep] of GENERIC_RULES) s = s.replace(rx, rep);
  if (s !== before) { writeFileSync(file, s); console.log('[edited]', file); }
  const left = (s.match(/dining/gi) || []).length;
  if (left) console.log('  still mentions dining ×' + left, '—', file);
}
console.log('done');

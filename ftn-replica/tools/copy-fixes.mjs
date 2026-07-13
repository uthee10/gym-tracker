/* Sitewide copy fixes (user request 5 Jul 2026):
   - arrival 1h30 before KO (3h with hospitality)
   - remove all VAT references
   - remove valid/photo ID references
   - ticket delivery: club app → email + WhatsApp */
import { readFileSync, writeFileSync, existsSync } from 'fs';

const GENERIC = [
  /* arrival policy */
  [/Gates open 90 minutes before kick-off\./g, 'Arrive 1 hour 30 minutes before kick-off — 3 hours before if you have a hospitality package.'],
  /* app delivery → email + WhatsApp */
  [/All tickets are digital, sent via the Arsenal FC official app and confirmed via WhatsApp and email by your host/g, 'All tickets are digital, delivered via email and WhatsApp by your host'],
  [/Digital tickets via the [A-Za-z ]+ official app, confirmed by your (?:Onera )?host via WhatsApp and email/g, 'Tickets are delivered via email and WhatsApp by your host'],
  [/Digital tickets via the [A-Za-z ]+ official app, released 48 hours before kick-off\./g, 'Tickets are delivered via email and WhatsApp, released 48 hours before kick-off.'],
  [/Digital via (?:the )?[A-Za-z ]+ official app, released 48 hours before kick-off\./g, 'Delivered via email and WhatsApp, released 48 hours before kick-off.'],
  [/ If it's your first time using the app, your host walks you through it\./g, ''],
  [/ If it\\'s your first time using the app, your host walks you through it\./g, ''],
  [/The stadium is fully cashless and app-only — your host/g, 'The stadium is fully cashless — your host'],
  [/via the venue's official app or email/g, 'via email and WhatsApp'],
  [/via the relevant club's official app or email/g, 'via email and WhatsApp'],
  [/via the club's official app or email/g, 'via email and WhatsApp'],
  /* valid / photo ID */
  [/Your e-ticket \(on your phone\) and a valid photo ID\./g, 'Your e-ticket (on your phone).'],
  [/ and a valid photo ID/gi, ''],
  [/ and valid photo ID/gi, ''],
  /* VAT */
  [/VAT is included\.\s*/g, ''],
  [/All prices include VAT/g, 'No hidden fees'],
  [/All prices are per person and include VAT\./g, 'All prices are per person with no hidden fees.'],
  [/All prices in GBP · VAT inclusive/g, 'All prices in GBP · no hidden fees'],
  [/All prices are per person, include VAT, and carry no booking surcharges/g, 'All prices are per person and carry no booking surcharges'],
  [/All prices are per person, VAT-inclusive — no surcharges at checkout/g, 'All prices are per person — no surcharges at checkout'],
  [/All prices shown are per person, inclusive of VAT\./g, 'All prices shown are per person.'],
  [/A full VAT receipt is issued/g, 'A full receipt is issued'],
  [/displayed in GBP and are inclusive of VAT unless otherwise stated/g, 'displayed in GBP'],
  [/VAT, all hospitality, the full hosted bar and programme are included/g, 'All hospitality, the full hosted bar and programme are included'],
  [/VAT, hosted bar and programme are all in the price shown/g, 'Hosted bar and programme are all in the price shown'],
  [/All inclusive of VAT, bar and programme/g, 'All-inclusive — bar and programme'],
  [/includes VAT, hosted bar throughout/g, 'includes hosted bar throughout'],
  [/includes VAT, your match ticket/g, 'includes your match ticket'],
  [/include VAT, bar and programme/g, 'include bar and programme'],
  [/includes VAT, the hosted bar and programme/g, 'includes the hosted bar and programme'],
  [/The per-person price includes VAT, all hospitality/g, 'The per-person price includes all hospitality'],
  [/All prices include hospitality, hosted bar and programme/g, 'All prices include hospitality, hosted bar and programme'],
  [/All prices include VAT, hospitality, hosted bar and programme/g, 'All prices include hospitality, hosted bar and programme'],
];

const FILES = [
  'onera-tickets/js/data.js', 'onera-tickets/js/intl-data.js', 'onera-tickets/js/stadium-maps.js',
  'onera-tickets/event.html', 'onera-tickets/browse.html', 'onera-tickets/browse-europe.html',
  'onera-tickets/brochure.html', 'onera-tickets/pending.html', 'onera-tickets/enquiry.html',
  'onera-tickets/faq.html', 'onera-tickets/legal-terms.html', 'onera-tickets/checkout.html',
  'onera-tickets/index.html', 'onera-tickets/corporate.html', 'onera-tickets/gift-vouchers.html',
  'onera-tickets/chelsea.html', 'onera-tickets/arsenal.html', 'onera-tickets/liverpool.html',
  'onera-tickets/mancity.html', 'onera-tickets/manutd.html', 'onera-tickets/tottenham.html',
  'onera-tickets/js/anfield-map.js', 'onera-tickets/js/emirates-map.js',
  'onera-tickets/js/old-trafford-map.js', 'onera-tickets/js/stamford-bridge-map.js',
];

/* timeline: hospitality guests arrive first (12:00), standard 13:30 */
const DATA_RULES = [
  [/\{ time: '12:00', label: 'ARRIVAL',\s*body: h\.arrival \},\n(\s*)\{ time: '12:30', label: 'HOSPITALITY', body: '([^']+)' \},/g,
    "{ time: '12:00', label: 'HOSPITALITY', body: '$2' },\n$1{ time: '13:30', label: 'ARRIVAL',   body: h.arrival },"],
  [/\{ time: '13:00', label: 'ARRIVAL',/g, "{ time: '13:30', label: 'ARRIVAL',"],
];

for (const file of FILES) {
  if (!existsSync(file)) { console.log('[skip missing]', file); continue; }
  let s = readFileSync(file, 'utf8');
  const before = s;
  for (const [rx, rep] of GENERIC) s = s.replace(rx, rep);
  if (file.endsWith('data.js')) for (const [rx, rep] of DATA_RULES) s = s.replace(rx, rep);
  if (s !== before) { writeFileSync(file, s); console.log('[edited]', file); }
  const vat = (s.match(/VAT/g) || []).length;
  const app = (s.match(/official app/gi) || []).length;
  const id = (s.match(/valid (photo )?ID|photo ID/gi) || []).length;
  if (vat || app || id) console.log(`  leftovers in ${file}: VAT×${vat} app×${app} ID×${id}`);
}
console.log('done');

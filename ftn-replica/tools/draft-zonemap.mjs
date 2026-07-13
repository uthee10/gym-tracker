/* Auto-draft a zonemap config from an extracted blocks JSON.
   Groups blocks by fill and assigns semantic zones using FTN's
   template palette (verified on Stamford Bridge). Review the
   draft by eye against data/<key>-real.png before bundling.

   Usage: node tools/draft-zonemap.mjs <blocks.json> <key> "<Stadium Name>" "<Club>" "<capacity>" */
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { rgbToHex } from './lib-build.mjs';

const [jsonPath, key, name, club, capacity] = process.argv.slice(2);
const data = JSON.parse(readFileSync(jsonPath, 'utf8'));

/* FTN template palette → semantic zone (fills reused across stadiums) */
const KNOWN = {
  '#4040BF': ['ss-lower', 'Shortside Lower Level', 245],
  '#4545A1': ['ss-upper', 'Shortside Upper Level', 261],
  '#F63C3C': ['away',     'Away Section',          null],
  '#CA851C': ['ls-lower', 'Longside Lower Level',  252],
  '#70527A': ['ls-lower', 'Longside Lower Level',  252],
  '#7A5252': ['ls-lower', 'Longside Lower Level',  252],
  '#578547': ['ls-upper', 'Longside Upper Level',  282],
  '#5C7A52': ['ls-upper', 'Longside Upper Level',  282],
  '#506B47': ['premium',  'Premium Seats',         295],
  '#858547': ['vip',      'VIP Hospitality',       320],
  '#392E2E': ['boxes',    'Executive Club Boxes',  452],
  '#E6E6E6': ['press',    'Press',                 null],
  '#FFFFFF': ['press',    'Press',                 null],
};

const groups = {}; /* fill → ids */
const skip = [];
for (const b of data.blocks) {
  const rawId = b.id.replace(/^_0/, '');
  if (/logo|stadium|football_club|^(parts|ball|text|Media)$|^PRESS/i.test(rawId)) { skip.push(rawId); continue; }
  if (!b.shapes.length || !b.fill) { skip.push(rawId); continue; }
  const hex = rgbToHex(b.fill);
  (groups[hex] = groups[hex] || []).push(rawId);
}

const zones = [];        /* {id,name,from} deduped */
const zoneLines = [];    /* 'zone-id': [ids...] */
let extraN = 0;
const EXTRA_PRICES = [270, 280, 300, 310, 330];
for (const [hex, ids] of Object.entries(groups)) {
  let [zid, zname, from] = KNOWN[hex] || [];
  if (!zid) { extraN++; zid = 'zone-' + extraN; zname = 'TBD (' + hex + ')'; from = EXTRA_PRICES[(extraN - 1) % EXTRA_PRICES.length]; }
  if (!zones.find(z => z.id === zid)) zones.push({ id: zid, name: zname, from });
  zoneLines.push(`  '${zid}': [${ids.map(i => `'${i}'`).join(',')}], // ${hex}`);
}

const listings = zones.filter(z => z.from).map(z =>
  `    { zone: '${z.id}', price: ${Number(z.from).toFixed(2)}, notes: ['Up To 2 Seats Together', 'Adult Tickets', 'Clear View'] },`);

const out = `/* ${name} zone mapping — AUTO-DRAFTED from FTN fills; REVIEW against data/${key}-real.png */

const Z = {
${zoneLines.join('\n')}
};
const byId = {};
for (const [zone, ids] of Object.entries(Z)) ids.forEach(id => (byId[id] = zone));

export default {
  varName: '${key.toUpperCase().replace(/-/g, '_')}',
  meta: { name: '${name}', club: '${club}', capacity: '${capacity}' },
  skip: ${JSON.stringify(skip)},
  zoneOf: id => byId[id],
  label: id => id.replace(/^_/, '').replace(/-/g, ' '),
  rotate: () => 0,
  zones: [
${zones.map(z => `    { id: '${z.id}', name: '${z.name}', from: ${z.from ? `'${Number(z.from).toFixed(2)}'` : 'null'}${z.id === 'press' ? ', hidden: true' : ''} },`).join('\n')}
  ],
  listings: [
${listings.join('\n')}
  ],
};
`;

const outPath = `ftn-replica/tools/zonemap-${key}.mjs`;
if (existsSync(outPath) && !process.env.FORCE) { console.log('exists, skipping:', outPath); process.exit(0); }
writeFileSync(outPath, out);
console.log('Drafted', outPath, '—', zones.length, 'zones,', Object.values(groups).flat().length, 'blocks');
console.log('Zones:', zones.map(z => z.id + (z.name.startsWith('TBD') ? '(TBD)' : '')).join(', '));

/* Compact QC: per stadium, list auto zones with sample block ids +
   page categories, to finalize zone names. */
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { pathToFileURL } from 'url';

const KEYS = ['emirates','anfield','etihad','oldtrafford','tottenham','bernabeu','campnou','metropolitano','allianz','signal-iduna','leipzig','parc','juve','sansiro-milan','sansiro-inter','maradona','olimpico','cruijff','dragao','celtic-park'];

for (const key of KEYS) {
  const data = JSON.parse(readFileSync(`ftn-replica/data/${key}-blocks.json`, 'utf8'));
  const cfg = (await import(pathToFileURL(resolve(`ftn-replica/tools/zonemap-${key}.mjs`)).href)).default;
  const byZone = {};
  for (const b of data.blocks) {
    const id = b.id.replace(/^_0/, '');
    const z = cfg.zoneOf(id);
    if (!z) continue;
    (byZone[z] = byZone[z] || []).push(id);
  }
  const cats = (data.categories || []).map(c => c.split('\n')[0].trim()).filter(c => c.length > 2 && !/show all|next|^\d+$/i.test(c));
  console.log(`\n## ${key} — cats: ${[...new Set(cats)].join(' | ') || '(none scraped)'}`);
  for (const z of cfg.zones) {
    const ids = byZone[z.id] || [];
    console.log(`  ${z.id} (${z.name}) [${ids.length}]: ${ids.slice(0, 9).join(',')}${ids.length > 9 ? '…' : ''}`);
  }
}

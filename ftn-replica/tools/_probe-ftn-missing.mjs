/* Diff FTN's live map against our captured block ids: list seat-coloured
   shapes whose owning g[id] is absent from our data (extraction gaps).
   Usage: node ftn-replica/tools/_probe-ftn-missing.mjs <ftn-url> <blocks.json> */
import puppeteer from 'puppeteer';
import { readFileSync } from 'fs';

const [url, jsonPath] = process.argv.slice(2);
const ours = new Set(JSON.parse(readFileSync(jsonPath, 'utf8')).blocks.map(b => b.id));

const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1600 });
await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 2500));
await page.evaluate(() => {
  const hit = [...document.querySelectorAll('button, a')].find(b => /^accept/i.test(b.textContent.trim()));
  if (hit) hit.click();
});
await page.waitForSelector('.stadium_view svg', { timeout: 20000 });
const out = await page.evaluate(() => {
  const svg = document.querySelector('.stadium_view svg');
  const vp = svg.querySelector('.svg-pan-zoom_viewport') || svg;
  const res = {};
  for (const s of vp.querySelectorAll('path, polygon, rect')) {
    const f = getComputedStyle(s).fill;
    const m = (f || '').match(/\d+/g);
    if (!m) continue;
    const [r, g, b] = m.map(Number);
    /* skip greens (pitch), whites, near-black text */
    if (g > 80 && g > r * 1.15 && g > b * 1.15) continue;
    if (r > 240 && g > 240 && b > 240) continue;
    let el = s, gid = null;
    while (el && el !== vp) { if (el.tagName === 'g' && el.id) { gid = el.id; break; } el = el.parentElement; }
    const key = (gid || 'NO-GROUP') + ' | ' + f;
    if (!res[key]) { const bb = s.getBBox(); res[key] = { n: 0, w: Math.round(bb.width), h: Math.round(bb.height) }; }
    res[key].n++;
  }
  return res;
});
await browser.close();

const missing = Object.entries(out).filter(([k]) => {
  const gid = k.split(' | ')[0];
  return gid === 'NO-GROUP' || !ours.has(gid);
});
console.log('groups on FTN missing from our capture:');
missing.forEach(([k, v]) => console.log(' ', k, 'shapes:' + v.n, v.w + 'x' + v.h));
if (!missing.length) console.log('  none — capture is complete');

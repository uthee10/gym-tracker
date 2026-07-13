/* Verify zone-tag ↔ map highlighting on a traced fixture */
import puppeteer from 'puppeteer';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTDIR = join(__dirname, '..', '..', 'temporary screenshots');
const id = process.argv[2] || 'fix-mnu-che';

const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1360, height: 950 });
page.on('pageerror', e => console.log('PAGE ERROR:', e.message));
await page.goto('http://localhost:3000/onera-tickets/event.html?id=' + id, { waitUntil: 'networkidle2', timeout: 30000 });
await new Promise(r => setTimeout(r, 900));

const tags = await page.evaluate(() =>
  [...document.querySelectorAll('[data-zone-tag]')].map(e => e.getAttribute('data-zone-tag') + '|' + e.textContent));
console.log('Tags:', JSON.stringify(tags));

/* hover the first tag → other zones should dim */
const first = await page.$('[data-zone-tag]');
await first.hover();
await new Promise(r => setTimeout(r, 300));
const dimState = await page.evaluate(() => {
  const zid = document.querySelector('[data-zone-tag]').getAttribute('data-zone-tag');
  const dimmed = document.querySelectorAll('.tblk.dim').length;
  const lit = document.querySelectorAll('.tblk[data-zone="' + zid + '"]:not(.dim)').length;
  return { zid, dimmed, lit };
});
console.log('Hover tag →', JSON.stringify(dimState));

/* hover a map block → tag should get .tag-hl */
await page.evaluate(() => {
  const blk = [...document.querySelectorAll('.tblk')].find(b => !b.classList.contains('tblk--na'));
  blk.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
});
await new Promise(r => setTimeout(r, 200));
const tagHl = await page.evaluate(() => document.querySelectorAll('[data-zone-tag].tag-hl').length);
console.log('Hover map block → highlighted tags:', tagHl);

/* click a tag → zone selected */
await page.evaluate(() => document.querySelector('[data-zone-tag]').click());
await new Promise(r => setTimeout(r, 300));
const sel = await page.evaluate(() => ({
  selBlocks: document.querySelectorAll('.tblk.sel').length,
  label: document.getElementById('traced-sel-label').textContent,
  tagSel: document.querySelectorAll('[data-zone-tag].tag-sel').length,
}));
console.log('Click tag →', JSON.stringify(sel));

await page.evaluate(() => document.getElementById('stadium-map-card').scrollIntoView({ block: 'center' }));
await new Promise(r => setTimeout(r, 300));
await page.screenshot({ path: join(OUTDIR, 'e2e-tags-' + id + '.png') });
await browser.close();

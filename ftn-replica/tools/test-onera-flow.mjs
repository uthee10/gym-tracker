/* E2E: open Chelsea event page, switch to By Block, click a block,
   verify the reserve CTA appears, follow it to checkout, screenshot both. */
import puppeteer from 'puppeteer';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTDIR = join(__dirname, '..', '..', 'temporary screenshots');

const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1360, height: 950 });
page.on('pageerror', e => console.log('PAGE ERROR:', e.message));
await page.goto('http://localhost:3000/onera-tickets/event.html?id=fix-che-lfc', { waitUntil: 'networkidle2', timeout: 30000 });
await new Promise(r => setTimeout(r, 900));

/* switch to By Block, then click block WV1 (Westview 1) */
await page.click('#traced-mode-block');
await new Promise(r => setTimeout(r, 300));
await page.evaluate(() => {
  const blk = document.querySelector('.tblk[data-block="WESTVIEW-1"]');
  blk.dispatchEvent(new MouseEvent('click', { bubbles: true }));
});
await new Promise(r => setTimeout(r, 400));

const state = await page.evaluate(() => ({
  label: document.getElementById('traced-sel-label').textContent,
  ctaVisible: document.getElementById('traced-book-btn').style.display !== 'none',
  ctaHref: document.getElementById('traced-book-btn').getAttribute('href'),
  selBlocks: document.querySelectorAll('.tblk.sel').length,
}));
console.log('Selection state:', JSON.stringify(state, null, 1));

/* scroll map into view + screenshot */
await page.evaluate(() => document.getElementById('stadium-map-card').scrollIntoView({ block: 'center' }));
await new Promise(r => setTimeout(r, 400));
await page.screenshot({ path: join(OUTDIR, 'e2e-event-selected.png') });

/* follow CTA to checkout */
await page.goto('http://localhost:3000/onera-tickets/' + state.ctaHref, { waitUntil: 'networkidle2', timeout: 30000 });
await new Promise(r => setTimeout(r, 800));
const co = await page.evaluate(() => ({
  section: document.getElementById('std-section')?.textContent,
  fixture: document.getElementById('std-fixture-name')?.textContent,
  hiddenSection: document.getElementById('std-hidden-section')?.value,
}));
console.log('Checkout state:', JSON.stringify(co, null, 1));
await page.screenshot({ path: join(OUTDIR, 'e2e-checkout.png') });
await browser.close();

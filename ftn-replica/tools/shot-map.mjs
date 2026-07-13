/* Clipped hi-res screenshot of the replica's map card (dev aid) */
import puppeteer from 'puppeteer';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTDIR = join(__dirname, '..', '..', 'temporary screenshots');
const url = process.argv[2] || 'http://localhost:3000/ftn-replica/chelsea-brighton.html';
const label = process.argv[3] || 'replica-map';

const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1200, deviceScaleFactor: 2 });
await page.goto(url, { waitUntil: 'networkidle2', timeout: 20000 });
await new Promise(r => setTimeout(r, 700));
const rect = await page.evaluate(() => {
  const el = document.querySelector('.map-card');
  const r = el.getBoundingClientRect();
  return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height };
});
await page.screenshot({ path: join(OUTDIR, `${label}.png`), clip: rect });
console.log('Saved:', label + '.png');
await browser.close();

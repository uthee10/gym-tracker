/* Full-page screenshot (dev aid) */
import puppeteer from 'puppeteer';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTDIR = join(__dirname, '..', '..', 'temporary screenshots');
const url = process.argv[2];
const label = process.argv[3] || 'fullpage';

const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1500, height: 1000 });
await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
await new Promise(r => setTimeout(r, 1200));
await page.screenshot({ path: join(OUTDIR, `${label}.png`), fullPage: true });
console.log('Saved:', label + '.png');
await browser.close();

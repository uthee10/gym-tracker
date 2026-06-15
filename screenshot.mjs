import puppeteer from 'puppeteer';
import { mkdirSync, existsSync, readdirSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTDIR = join(__dirname, 'temporary screenshots');
if (!existsSync(OUTDIR)) mkdirSync(OUTDIR, { recursive: true });

const url   = process.argv[2] || 'http://localhost:3000';
const label = process.argv[3] || '';

// Auto-increment: find next N
const existing = existsSync(OUTDIR)
  ? readdirSync(OUTDIR).filter(f => f.endsWith('.png')).length
  : 0;
const n = existing + 1;
const fname = label ? `screenshot-${n}-${label}.png` : `screenshot-${n}.png`;
const outPath = join(OUTDIR, fname);

const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
const page    = await browser.newPage();
await page.setViewport({ width: 1280, height: 900 });
await page.goto(url, { waitUntil: 'networkidle2', timeout: 15000 });
await new Promise(r => setTimeout(r, 800));
await page.screenshot({ path: outPath, fullPage: false });
await browser.close();

console.log('Saved:', outPath);

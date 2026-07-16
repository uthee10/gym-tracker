/* Generate onera-tickets/sitemap.xml + robots.txt from the fixture data.
   Includes: quality static pages + every REAL fixture event URL (named
   opponent + confirmed date). Skips placeholders (TBC dates, "UCL
   Opponent"/"Home - Game" stubs) so the sitemap stays high-quality.
   Run from repo root: node onera-tickets/tools/build-sitemap.mjs */
import { readFileSync, writeFileSync, readdirSync } from 'fs';

const BASE = 'https://onera.co.uk';
const DIR = 'onera-tickets';

/* ── load fixture data (browser globals stubbed) ── */
globalThis.localStorage = { getItem: () => null, setItem: () => {} };
const load = (f) => (0, eval)(readFileSync(`${DIR}/js/${f}`, 'utf8'));
load('data.js');
load('intl-data.js');

const PLACEHOLDER = /Opponent|Home - Game|^TBC$/i;
const isReal = (f) => f && f.id && f.date && f.date !== 'TBC'
  && f.away && !PLACEHOLDER.test(f.away);

const fixtures = [];
try { getFixtures().forEach((f) => { if (isReal(f)) fixtures.push(f); }); } catch (e) {}
try { (typeof INTL_FIXTURES !== 'undefined' ? INTL_FIXTURES : []).forEach((f) => { if (isReal(f)) fixtures.push(f); }); } catch (e) {}

/* dedupe by id, newest lastmod = today */
const seen = new Set();
const fixtureUrls = [];
for (const f of fixtures) {
  if (seen.has(f.id)) continue;
  seen.add(f.id);
  fixtureUrls.push({ loc: `${BASE}/event.html?id=${encodeURIComponent(f.id)}`, priority: '0.7' });
}

/* ── quality static pages (exclude internal/util) ── */
const SKIP = /^(admin|section-editor|pending|track-notfound|track-order|404|checkout|enquiry|my-onera)\b|-real\.|_/;
const HIGH = new Set(['index.html', 'browse.html', 'browse-europe.html']);
const staticPages = readdirSync(DIR)
  .filter((f) => f.endsWith('.html') && !SKIP.test(f))
  .map((f) => ({
    loc: f === 'index.html' ? `${BASE}/` : `${BASE}/${f}`,
    priority: HIGH.has(f) ? '1.0' : /^(browse|corporate|guarantee|how-it-works)/.test(f) ? '0.9' : '0.8',
  }));

const today = new Date().toISOString().slice(0, 10);
const all = [...staticPages, ...fixtureUrls];
const xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
  + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + all.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${today}</lastmod><priority>${u.priority}</priority></url>`).join('\n')
  + '\n</urlset>\n';
writeFileSync(`${DIR}/sitemap.xml`, xml);

const robots = `User-agent: *\nAllow: /\nDisallow: /admin.html\nDisallow: /section-editor.html\nDisallow: /checkout.html\n\nSitemap: ${BASE}/sitemap.xml\n`;
writeFileSync(`${DIR}/robots.txt`, robots);

console.log(`sitemap.xml: ${staticPages.length} static + ${fixtureUrls.length} fixture URLs = ${all.length} total`);
console.log('robots.txt written');

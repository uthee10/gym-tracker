/* Probe FTN fixtures for an "Away Section" category and, when found,
   report the block ids FTN paints in the away colour.
   Usage: node ftn-replica/tools/_probe-away.mjs <url> [<url> ...] */
import puppeteer from 'puppeteer';

const urls = process.argv.slice(2);
const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1600 });

for (const url of urls) {
  const short = url.split('/').pop();
  try {
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
    await new Promise(r => setTimeout(r, 2500));
    await page.evaluate(() => {
      const hit = [...document.querySelectorAll('button, a')].find(b => /^accept/i.test(b.textContent.trim()));
      if (hit) hit.click();
    });
    await new Promise(r => setTimeout(r, 1200));
    const has = await page.$('.stadium_view svg');
    if (!has) { console.log(short, '→ NO MAP'); continue; }

    const r = await page.evaluate(() => {
      const txt = document.body.innerText;
      const hasAway = /Away Section/i.test(txt);
      const svg = document.querySelector('.stadium_view svg');
      const vp = svg.querySelector('.svg-pan-zoom_viewport') || svg;
      const rootBB = vp.getBBox();
      const cx = rootBB.x + rootBB.width / 2, cy = rootBB.y + rootBB.height / 2;
      /* group id-blocks by computed fill */
      const byFill = {};
      for (const g of vp.querySelectorAll('g[id]')) {
        if (g.querySelector('g[id]')) continue;
        const id = g.id.replace(/^_0/, '');
        if (/logo|stadium|guide|field|ftn|pattern|^ball$|^text$|seating|border/i.test(id)) continue;
        const shape = g.querySelector('path, polygon, rect');
        if (!shape) continue;
        let bb; try { bb = g.getBBox(); } catch (e) { continue; }
        if (!bb.width || !bb.height) continue;
        const f = getComputedStyle(shape).fill;
        if (!/^rgb/.test(f)) continue;
        (byFill[f] = byFill[f] || []).push({ id, x: bb.x + bb.width / 2, y: bb.y + bb.height / 2 });
      }
      const groups = Object.entries(byFill).map(([f, a]) => {
        const mx = a.reduce((s, p) => s + p.x, 0) / a.length;
        const my = a.reduce((s, p) => s + p.y, 0) / a.length;
        const dx = Math.abs(mx - cx) / (rootBB.width / 2), dy = Math.abs(my - cy) / (rootBB.height / 2);
        return { fill: f, n: a.length, corner: +(dx + dy).toFixed(2), ids: a.map(p => p.id) };
      }).filter(g => g.n <= 10).sort((a, b) => b.corner - a.corner);
      return { hasAway, top: groups.slice(0, 3) };
    });
    console.log(short, '→ AwaySection listed:', r.hasAway);
    r.top.forEach(g => console.log('   ', g.fill, 'n=' + g.n, 'corner=' + g.corner, '::', g.ids.join(',')));
  } catch (e) {
    console.log(short, '→ ERR', e.message.split('\n')[0].slice(0, 60));
  }
  await new Promise(r => setTimeout(r, 2000));
}
await browser.close();

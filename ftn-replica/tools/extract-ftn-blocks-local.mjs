/* FTN-REPLICA pipeline step 1, v4 — extract stadium map blocks from a
   LOCALLY SAVED footballticketnet.com page (Ctrl+S → "Webpage, Complete"),
   not a live scrape.

   Why this exists (3 Aug 2026): footballticketnet.com now (a) blocks
   headless Puppeteer with a Cloudflare "Just a moment..." challenge on
   every request — extract-ftn-blocks.mjs (v3, live scrape) times out
   waiting for `.stadium_view svg` — and (b) has redesigned the seating
   map markup itself, independent of the Cloudflare issue: there is no
   more `.stadium_view` wrapper or `.svg-pan-zoom_viewport` pan/zoom
   layer. The new markup is `<svg data-ftn-seating-map="1">` with plain
   `<g id="...">` blocks carrying `data-category="<id>"` (fill driven by
   an embedded <style> keyed on that category id). Real block ids are
   now readable stand names (e.g. Como's `_0TRIBUNA-COPERTA-1`,
   `_0CURVA-1`, `_0DISTINI-PARTERRE-1`) rather than opaque codes.

   Workaround: ask the user to open the club's home-fixture page in
   their own browser (past the Cloudflare check) and save it complete
   (HTML + a companion _files folder). Point this script at that local
   file instead of a URL. Everything downstream (finalize-zonemaps.mjs,
   bundle-onera.mjs) is unchanged — only this extraction step differs.

   If footballticketnet.com's markup changes AGAIN, update the NONBLOCK
   regex below (decorative group ids) and the svg-locate logic, same as
   this file updated v3's `.stadium_view` assumption.

   Usage: node tools/extract-ftn-blocks-local.mjs <saved.html> <out.json> [shot.png] */
import puppeteer from 'puppeteer';
import { writeFileSync } from 'fs';
import { resolve } from 'path';
import { pathToFileURL } from 'url';

const [localPath, outJson, outShot] = process.argv.slice(2);
const url = pathToFileURL(resolve(localPath)).href;

const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1600, deviceScaleFactor: 2 });
await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 1500));

const found = await page.evaluate(() => {
  const svg = document.querySelector('svg[data-ftn-seating-map]') || document.querySelector('.svg-pan-zoom_viewport')?.closest('svg');
  if (!svg) return { ok: false, reason: 'no seating-map svg found anywhere on page' };
  return { ok: true };
});
console.log('Locate map SVG:', JSON.stringify(found));
if (!found.ok) { await browser.close(); process.exit(1); }

const data = await page.evaluate(() => {
  const svg = document.querySelector('svg[data-ftn-seating-map]') || document.querySelector('.svg-pan-zoom_viewport').closest('svg');
  const vp = svg.querySelector('.svg-pan-zoom_viewport') || svg;
  const rootBB = vp.getBBox();
  const vpInv = vp.getScreenCTM().inverse();

  function relMatrix(el) {
    const m = vpInv.multiply(el.getScreenCTM());
    const r = v => +v.toFixed(4);
    if (Math.abs(m.a - 1) < 1e-4 && Math.abs(m.b) < 1e-4 && Math.abs(m.c) < 1e-4 &&
        Math.abs(m.d - 1) < 1e-4 && Math.abs(m.e) < 1e-2 && Math.abs(m.f) < 1e-2) return '';
    return `matrix(${r(m.a)} ${r(m.b)} ${r(m.c)} ${r(m.d)} ${r(m.e)} ${r(m.f)})`;
  }
  function shapeData(s) {
    return s.tagName === 'path' ? s.getAttribute('d')
      : s.tagName === 'polygon' ? 'POLY:' + s.getAttribute('points')
      : `RECT:${s.getAttribute('x')},${s.getAttribute('y')},${s.getAttribute('width')},${s.getAttribute('height')}`;
  }

  const NONBLOCK = /^(clip|linear|radial|svg-pan|viewport|Labels|Pitch|Col_|Stadium$|Seating_Plan$|LogoFTN|logo|ball|text|Football_Club|g\d+$)/i;
  const groups = [...vp.querySelectorAll('g[id]')].filter(g =>
    !NONBLOCK.test(g.id) && !g.querySelector('g[id]'));

  const bgGroups = [...vp.querySelectorAll('g[id]')].filter(g => {
    if (NONBLOCK.test(g.id) || !g.querySelector('g[id]')) return false;
    return [...g.children].some(c => /^(path|polygon|rect)$/i.test(c.tagName));
  });

  const blocks = groups.map(g => {
    const cands = [];
    const collect = (parent) => {
      for (const c of [...parent.children]) {
        if (/^(path|polygon|rect)$/i.test(c.tagName)) {
          let bb2;
          try { bb2 = c.getBBox(); } catch (e) { continue; }
          cands.push({ el: c, area: bb2.width * bb2.height });
        } else if (c.tagName === 'g') {
          for (const cc of [...c.children].filter(x => /^(path|polygon|rect)$/i.test(x.tagName))) {
            let bb3;
            try { bb3 = cc.getBBox(); } catch (e) { continue; }
            cands.push({ el: cc, area: bb3.width * bb3.height });
          }
        }
      }
    };
    collect(g);
    cands.sort((a, b) => b.area - a.area);
    const shapes = cands.map(c => c.el);
    const first = shapes[0];
    let bb = null;
    try { bb = first ? first.getBBox() : g.getBBox(); } catch (e) {}
    return {
      id: g.id,
      transform: first ? relMatrix(first) : relMatrix(g),
      fill: first ? getComputedStyle(first).fill : null,
      shapes: first ? [{ t: '', d: shapeData(first) }] : [],
      bbox: bb ? { x: +bb.x.toFixed(1), y: +bb.y.toFixed(1), w: +bb.width.toFixed(1), h: +bb.height.toFixed(1) } : null,
    };
  });

  for (const g of bgGroups) {
    const shapes = [...g.children].filter(c => /^(path|polygon|rect)$/i.test(c.tagName));
    const first = shapes[0];
    let bb = null;
    try { bb = first.getBBox(); } catch (e) {}
    blocks.push({
      id: g.id + '-BG',
      bg: true,
      transform: relMatrix(first),
      fill: getComputedStyle(first).fill,
      shapes: shapes.map(s => ({ t: '', d: shapeData(s) })),
      bbox: bb ? { x: +bb.x.toFixed(1), y: +bb.y.toFixed(1), w: +bb.width.toFixed(1), h: +bb.height.toFixed(1) } : null,
    });
  }

  function biggest(shapes) {
    let best = null, bestArea = 0;
    for (const s of shapes) {
      let b;
      try { b = s.getBBox(); } catch (e) { continue; }
      const area = b.width * b.height;
      if (area > bestArea) { bestArea = area; best = s; }
    }
    return best;
  }
  function isGreen(el) {
    const m = (getComputedStyle(el).fill || '').match(/\d+/g);
    if (!m) return false;
    const [r, g, b] = m.map(Number);
    return g > 80 && g > r * 1.15 && g > b * 1.15;
  }
  function captureGroup(group) {
    const out = [];
    for (const s of group.querySelectorAll('path, polygon, rect, circle, ellipse, line')) {
      let b;
      try { b = s.getBBox(); } catch (e) { continue; }
      const cs = getComputedStyle(s);
      const entry = {
        t: relMatrix(s),
        fill: cs.fill === 'none' ? 'none' : cs.fill,
        stroke: cs.stroke === 'none' ? '' : cs.stroke,
        sw: cs.strokeWidth || '',
        op: cs.fillOpacity !== '1' ? cs.fillOpacity : '',
      };
      if (s.tagName === 'circle') entry.d = `CIRC:${s.getAttribute('cx')},${s.getAttribute('cy')},${s.getAttribute('r')}`;
      else if (s.tagName === 'ellipse') entry.d = `ELLI:${s.getAttribute('cx')},${s.getAttribute('cy')},${s.getAttribute('rx')},${s.getAttribute('ry')}`;
      else if (s.tagName === 'line') entry.d = `LINE:${s.getAttribute('x1')},${s.getAttribute('y1')},${s.getAttribute('x2')},${s.getAttribute('y2')}`;
      else entry.d = shapeData(s);
      out.push(entry);
    }
    return out;
  }

  let pitch = null;
  const pg = vp.querySelector('g[id="Pitch" i], g[id*="pitch" i], g[id="Field" i], g[id*="field" i], g[id*="campo" i], g[id*="terrain" i], g[id*="rasen" i]');
  let container = pg;
  if (!container) {
    const best = biggest([...vp.querySelectorAll('path, polygon, rect')].filter(isGreen));
    if (best) container = best.parentElement;
  }
  if (container) {
    const shapes = captureGroup(container);
    let gb;
    try { gb = container.getBBox(); } catch (e) { gb = null; }
    if (shapes.length && gb) {
      pitch = {
        shapes,
        t: relMatrix(container),
        bbox: { x: +gb.x.toFixed(1), y: +gb.y.toFixed(1), w: +gb.width.toFixed(1), h: +gb.height.toFixed(1) },
      };
    }
  }

  const cats = [...new Set([...document.querySelectorAll('.category_name, [class*="category"] a, td a')]
    .map(e => e.textContent.trim()).filter(t => t && t.length < 50))];

  return {
    title: document.title, url: location.href,
    rootBB: { x: +rootBB.x.toFixed(1), y: +rootBB.y.toFixed(1), w: +rootBB.width.toFixed(1), h: +rootBB.height.toFixed(1) },
    categories: cats, pitch, nBlocks: blocks.length, blocks,
  };
});

writeFileSync(resolve(outJson), JSON.stringify(data, null, 1));
console.log('Wrote', outJson, '—', data.nBlocks, 'blocks —', data.title, '— pitch:', data.pitch ? 'yes' : 'MISSING');

if (outShot) {
  const rect = await page.evaluate(() => {
    const svg = document.querySelector('svg[data-ftn-seating-map]') || document.querySelector('.svg-pan-zoom_viewport').closest('svg');
    const el = svg.parentElement;
    const r = el.getBoundingClientRect();
    return { x: r.x + scrollX, y: r.y + scrollY, width: Math.max(r.width,50), height: Math.max(r.height,50) };
  });
  await page.screenshot({ path: resolve(outShot), clip: rect });
}
await browser.close();

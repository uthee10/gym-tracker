import puppeteer from 'puppeteer';
const key = process.argv[2];
const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.goto('http://localhost:3000/ftn-replica/compare.html?keys=' + key, { waitUntil: 'networkidle2' });
const out = await page.evaluate((key) => {
  const D = TRACED_STADIUMS[key];
  const svg = document.querySelector('.map svg');
  const vb = svg.getAttribute('viewBox').split(' ').map(Number);
  const cx = vb[0] + vb[2] / 2, cy = vb[1] + vb[3] / 2;
  const underlay = [...svg.querySelectorAll('rect')].filter(r => r.getAttribute('fill') === '#8CC63F')
    .map(r => ({ x: +r.getAttribute('x'), y: +r.getAttribute('y'), w: +r.getAttribute('width'), h: +r.getAttribute('height') }));
  /* transform-AWARE block bounds: getBBox() ignores rotation transforms
     on curved corner blocks — map the client rect back into viewBox
     units instead */
  const inv = svg.getScreenCTM().inverse();
  const toVB = (X, Y) => {
    const p = new DOMPoint(X, Y).matrixTransform(inv);
    return [p.x, p.y];
  };
  let left = -Infinity, right = Infinity, top = -Infinity, bottom = Infinity;
  for (const e of svg.querySelectorAll('[data-block]')) {
    const cr = e.getBoundingClientRect();
    if (cr.width < 2 || cr.height < 2) continue;
    const [x1, y1] = toVB(cr.left, cr.top);
    const [x2, y2] = toVB(cr.right, cr.bottom);
    const b = { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
    if (b.w < 8 || b.h < 8) continue;
    const midY = cy > b.y && cy < b.y + b.h, midX = cx > b.x && cx < b.x + b.w;
    if (midY) {
      if (b.x + b.w < cx) left = Math.max(left, b.x + b.w);
      if (b.x > cx) right = Math.min(right, b.x);
    }
    if (midX) {
      if (b.y + b.h < cy) top = Math.max(top, b.y + b.h);
      if (b.y > cy) bottom = Math.min(bottom, b.y);
    }
  }
  const r = v => Math.round(v * 10) / 10;
  return {
    surround: D.surround, pitchRect: D.pitchRect || null,
    gbox: D.pitch && D.pitch.gbox, pbbox: D.pitch && D.pitch.bbox,
    underlay,
    interior: { x1: r(left), y1: r(top), x2: r(right), y2: r(bottom), w: r(right - left), h: r(bottom - top) },
  };
}, key);
console.log(JSON.stringify(out, null, 1));
await browser.close();

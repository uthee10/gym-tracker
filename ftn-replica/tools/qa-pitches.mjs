/* Pitch QA across all stadiums:
   - OVERLAP: sample points just inside the pitch edge — hitting a .tblk
     means a stand block covers the pitch (bad).
   - GAP: step outward from each edge until the first .tblk — a large
     gap means the pitch isn't reaching the stands on that side. */
import puppeteer from 'puppeteer';

const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 1500, height: 1400 });

await page.goto('http://localhost:3000/ftn-replica/gallery.html', { waitUntil: 'networkidle2' });
const keys = await page.evaluate(() => Object.keys(TRACED_STADIUMS));

const results = [];
for (const key of keys) {
  await page.goto('http://localhost:3000/ftn-replica/gallery.html?only=' + key, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 500));
  const res = await page.evaluate(() => {
    const svg = document.querySelector('svg.traced-map');
    if (!svg) return { error: 'no svg' };
    const base = [...svg.querySelectorAll('rect,path,polygon')].filter(s => s.getAttribute('fill') === '#1B4A28')[0];
    if (!base) return { error: 'no pitch base' };
    const pr = base.getBoundingClientRect();
    const inset = 5, maxStep = 90, step = 5;
    function probe(x, y) {
      const el = document.elementFromPoint(x, y);
      return el && el.closest ? el.closest('.tblk') : null;
    }
    const sides = {
      left:   [...Array(5)].map((_, i) => [pr.left, pr.top + pr.height * (0.15 + 0.175 * i)]),
      right:  [...Array(5)].map((_, i) => [pr.right, pr.top + pr.height * (0.15 + 0.175 * i)]),
      top:    [...Array(5)].map((_, i) => [pr.left + pr.width * (0.15 + 0.175 * i), pr.top]),
      bottom: [...Array(5)].map((_, i) => [pr.left + pr.width * (0.15 + 0.175 * i), pr.bottom]),
    };
    const dir = { left: [-1, 0], right: [1, 0], top: [0, -1], bottom: [0, 1] };
    let overlaps = 0;
    const gaps = {};
    for (const [side, pts] of Object.entries(sides)) {
      const [dx, dy] = dir[side];
      const sideGaps = [];
      for (const [x, y] of pts) {
        /* inside check */
        if (probe(x - dx * inset, y - dy * inset)) overlaps++;
        /* outward gap */
        let d = inset;
        while (d <= maxStep && !probe(x + dx * d, y + dy * d)) d += step;
        sideGaps.push(d > maxStep ? maxStep : d);
      }
      gaps[side] = Math.round(sideGaps.reduce((a, b) => a + b, 0) / sideGaps.length);
    }
    return { overlaps, gaps, pitchW: Math.round(pr.width), pitchH: Math.round(pr.height) };
  });
  results.push({ key, ...res });
}
await browser.close();

console.log('stadium'.padEnd(16), 'overlap', 'gapL', 'gapR', 'gapT', 'gapB', ' pitch');
for (const r of results) {
  if (r.error) { console.log(r.key.padEnd(16), 'ERROR:', r.error); continue; }
  const flag = r.overlaps > 0 ? ' ⚠OVERLAP' : (Math.max(...Object.values(r.gaps)) >= 60 ? ' ⚠BIG-GAP' : ' ok');
  console.log(r.key.padEnd(16), String(r.overlaps).padEnd(7), String(r.gaps.left).padEnd(4), String(r.gaps.right).padEnd(4), String(r.gaps.top).padEnd(4), String(r.gaps.bottom).padEnd(4), (r.pitchW + 'x' + r.pitchH).padEnd(9) + flag);
}

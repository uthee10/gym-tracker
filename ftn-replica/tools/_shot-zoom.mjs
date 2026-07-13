import puppeteer from 'puppeteer';
const [key, part, label] = process.argv.slice(2); // part: top|bottom|left|right|all
const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 2200, height: 1800, deviceScaleFactor: 2 });
await page.goto('http://localhost:3000/ftn-replica/compare.html?keys=' + key, { waitUntil: 'networkidle2' });
await page.evaluate(() => {
  const m = document.querySelector('.map');
  m.style.width = '2000px';
  m.style.maxWidth = 'none';
  const svg = m.querySelector('svg');
  if (svg) { svg.style.width = '2000px'; svg.style.height = 'auto'; }
});
await new Promise(r => setTimeout(r, 600));
const rect = await page.evaluate((part) => {
  const r = document.querySelector('.map svg').getBoundingClientRect();
  let c = { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height };
  if (part === 'top') c = { x: c.x, y: c.y, width: c.width, height: c.height * 0.38 };
  if (part === 'bottom') c = { x: c.x, y: c.y + c.height * 0.62, width: c.width, height: c.height * 0.38 };
  if (part === 'left') c = { x: c.x, y: c.y, width: c.width * 0.38, height: c.height };
  if (part === 'right') c = { x: c.x + c.width * 0.62, y: c.y, width: c.width * 0.38, height: c.height };
  return c;
}, part || 'all');
const path = 'temporary screenshots/zoom-' + (label || key + '-' + part) + '.png';
await page.screenshot({ path, clip: rect });
console.log('Saved:', path);
await browser.close();

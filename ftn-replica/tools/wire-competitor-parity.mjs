/* Wire competitor-parity pieces:
   1. social-proof.js on index/browse/event
   2. team pages: '£'+lo.toLocaleString() → fmt(lo) so currency +
      price-mode apply everywhere */
import { readdirSync, readFileSync, writeFileSync } from 'fs';

const dir = 'onera-tickets';

/* 1 — social proof includes */
for (const f of ['index.html', 'browse.html', 'event.html']) {
  const p = dir + '/' + f;
  let s = readFileSync(p, 'utf8');
  if (s.includes('social-proof.js')) continue;
  s = s.replace('<script src="js/live-fixtures.js"></script>',
    '<script src="js/live-fixtures.js"></script><script src="js/social-proof.js"></script>');
  writeFileSync(p, s);
  console.log('[social-proof]', f);
}

/* 2 — central price formatter on team pages */
let n = 0;
for (const f of readdirSync(dir).filter(f => f.endsWith('.html'))) {
  const p = dir + '/' + f;
  let s = readFileSync(p, 'utf8');
  const before = s;
  s = s.split("'£'+lo.toLocaleString()").join('fmt(lo)');
  s = s.split("'£' + lo.toLocaleString()").join('fmt(lo)');
  if (s !== before) { writeFileSync(p, s); n++; }
}
console.log('fmt(lo) applied on', n, 'pages');

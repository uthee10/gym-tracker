/* Include js/live-fixtures.js after the last data script on every page
   that uses fixture data. */
import { readdirSync, readFileSync, writeFileSync } from 'fs';

const dir = 'onera-tickets';
let n = 0;
for (const f of readdirSync(dir).filter(f => f.endsWith('.html'))) {
  const path = dir + '/' + f;
  let s = readFileSync(path, 'utf8');
  if (s.includes('live-fixtures.js')) continue;
  if (!s.includes('js/data.js') && !s.includes('js/intl-data.js')) continue;
  const tag = '<script src="js/live-fixtures.js"></script>';
  if (s.includes('<script src="js/intl-data.js"></script>')) {
    s = s.replace('<script src="js/intl-data.js"></script>', '<script src="js/intl-data.js"></script>' + tag);
  } else {
    s = s.replace('<script src="js/data.js"></script>', '<script src="js/data.js"></script>' + tag);
  }
  writeFileSync(path, s);
  n++;
}
console.log('live-fixtures.js included on', n, 'pages');

/* Add data-country to the intl club-links strip in browse.html */
import { readFileSync, writeFileSync } from 'fs';

const MAP = {
  'real-madrid.html': 'Spain', 'barcelona.html': 'Spain', 'atletico.html': 'Spain',
  'bayern.html': 'Germany', 'dortmund.html': 'Germany', 'rb-leipzig.html': 'Germany',
  'juventus.html': 'Italy', 'acmilan.html': 'Italy', 'inter.html': 'Italy',
  'napoli.html': 'Italy', 'roma.html': 'Italy',
  'psg.html': 'France', 'ajax.html': 'Netherlands',
  'celtic.html': 'Scotland', 'porto.html': 'Portugal',
};

const file = 'onera-tickets/browse.html';
let s = readFileSync(file, 'utf8');
let n = 0;
for (const [href, country] of Object.entries(MAP)) {
  const rx = new RegExp('<a href="' + href.replace('.', '\\.') + '" (?!data-country)', 'g');
  s = s.replace(rx, m => { n++; return `<a href="${href}" data-country="${country}" `; });
}
writeFileSync(file, s);
console.log('Tagged', n, 'club links');

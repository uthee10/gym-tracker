/* Fill out international content:
   1. Full home league schedules for every intl club (dates TBC —
      league line-ups are best-effort 2026/27; adjust as confirmed).
   2. Team pages for clubs that lack one (cloned from napoli.html).
   3. browse.html: country chips + club-pages strip + club-name links. */
import { readFileSync, writeFileSync, existsSync } from 'fs';

/* ── league rosters (display names) ── */
const LEAGUES = {
  Spain:       { comp: 'La Liga', teams: ['Real Madrid', 'FC Barcelona', 'Atlético Madrid', 'Sevilla', 'Valencia', 'Villarreal', 'Real Betis', 'Athletic Club', 'Real Sociedad', 'Girona', 'Celta Vigo', 'Osasuna', 'Getafe', 'Rayo Vallecano', 'Mallorca', 'Alavés', 'Espanyol', 'Levante', 'Elche', 'Real Oviedo'] },
  Germany:     { comp: 'Bundesliga', teams: ['Bayern Munich', 'Borussia Dortmund', 'RB Leipzig', 'Bayer Leverkusen', 'VfB Stuttgart', 'Eintracht Frankfurt', 'SC Freiburg', 'VfL Wolfsburg', 'Borussia Mönchengladbach', 'Mainz 05', 'FC Augsburg', 'TSG Hoffenheim', 'Union Berlin', 'Werder Bremen', 'FC St. Pauli', '1. FC Heidenheim', '1. FC Köln', 'Hamburger SV'] },
  Italy:       { comp: 'Serie A', teams: ['Juventus', 'AC Milan', 'Inter Milan', 'Napoli', 'AS Roma', 'Atalanta', 'Lazio', 'Fiorentina', 'Bologna', 'Torino', 'Udinese', 'Genoa', 'Como', 'Cagliari', 'Parma', 'Lecce', 'Sassuolo', 'Cremonese', 'Pisa', 'Hellas Verona'] },
  France:      { comp: 'Ligue 1', teams: ['Paris Saint-Germain', 'AS Monaco', 'Lille OSC', 'Olympique Lyonnais', 'Olympique de Marseille', 'OGC Nice', 'RC Lens', 'Stade Rennais', 'RC Strasbourg', 'Toulouse FC', 'FC Nantes', 'Stade Brestois', 'Le Havre AC', 'AJ Auxerre', 'Angers SCO', 'FC Metz', 'FC Lorient', 'Paris FC'] },
  Netherlands: { comp: 'Eredivisie', teams: ['Ajax', 'PSV Eindhoven', 'Feyenoord', 'AZ Alkmaar', 'FC Twente', 'FC Utrecht', 'Sparta Rotterdam', 'SC Heerenveen', 'NEC Nijmegen', 'Go Ahead Eagles', 'Fortuna Sittard', 'PEC Zwolle', 'FC Groningen', 'Excelsior', 'FC Volendam', 'Telstar', 'NAC Breda', 'Heracles Almelo'] },
  Scotland:    { comp: 'Scottish Premiership', teams: ['Celtic', 'Rangers', 'Hearts', 'Hibernian', 'Aberdeen', 'Dundee', 'Dundee United', 'Motherwell', 'St Mirren', 'Kilmarnock', 'Livingston', 'Falkirk'] },
  Portugal:    { comp: 'Primeira Liga', teams: ['FC Porto', 'Benfica', 'Sporting CP', 'SC Braga', 'Vitória SC', 'Famalicão', 'Rio Ave', 'Casa Pia', 'Estoril Praia', 'Gil Vicente', 'Moreirense', 'Arouca', 'Santa Clara', 'Estrela da Amadora', 'Nacional', 'AVS', 'FC Alverca', 'Tondela'] },
};

const CLUBS = {
  RMA: ['rma', 'Real Madrid', 'Spain', 'big'],  BAR: ['bar', 'FC Barcelona', 'Spain', 'big'],  ATM: ['atm', 'Atlético Madrid', 'Spain', 'big'],
  BAY: ['bay', 'Bayern Munich', 'Germany', 'big'], BVB: ['bvb', 'Borussia Dortmund', 'Germany', 'big'], RBL: ['rbl', 'RB Leipzig', 'Germany', 'mid'],
  JUV: ['juv', 'Juventus', 'Italy', 'big'], MIL: ['mil', 'AC Milan', 'Italy', 'big'], INT: ['int', 'Inter Milan', 'Italy', 'big'],
  NAP: ['nap', 'Napoli', 'Italy', 'mid'], ROM: ['rom', 'AS Roma', 'Italy', 'mid'], ATA: ['ata', 'Atalanta', 'Italy', 'mid'], LAZ: ['laz', 'Lazio', 'Italy', 'mid'],
  PSG: ['psg', 'Paris Saint-Germain', 'France', 'big'], MON: ['mon', 'AS Monaco', 'France', 'mid'], LIL: ['lil', 'Lille OSC', 'France', 'mid'], LYO: ['lyo', 'Olympique Lyonnais', 'France', 'mid'],
  AJX: ['ajx', 'Ajax', 'Netherlands', 'mid'], PSV: ['psv', 'PSV Eindhoven', 'Netherlands', 'mid'],
  CEL: ['cel', 'Celtic', 'Scotland', 'mid'], RAN: ['ran', 'Rangers', 'Scotland', 'mid'],
  POR: ['por', 'FC Porto', 'Portugal', 'mid'], BEN: ['ben', 'Benfica', 'Portugal', 'mid'], SCP: ['scp', 'Sporting CP', 'Portugal', 'mid'],
};

/* ── 1. league fixtures into intl-data.js ── */
let s = readFileSync('onera-tickets/js/intl-data.js', 'utf8');
if (!s.includes('GENERATED LEAGUE FIXTURES')) {
  const idx = s.indexOf('var INTL_FIXTURES');
  const end = s.indexOf('\n];', idx);
  const lines = ['', '  /* ── GENERATED LEAGUE FIXTURES — full home league schedule, dates TBC ── */'];
  const usedKeys = new Set([...s.matchAll(/'([A-Z0-9]{2,4})'/g)].map(m => m[1]));
  function synthKey(name) {
    let base = name.replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 3) || 'XXX';
    let k = base, n = 2;
    while (usedKeys.has(k)) { k = base.slice(0, 2) + n; n++; }
    usedKeys.add(k);
    return k;
  }
  for (const [KEY, [lk, name, country, tier]] of Object.entries(CLUBS)) {
    const league = LEAGUES[country];
    /* rivals not already fixtured against at home */
    const existing = [...s.matchAll(new RegExp(`_mf\\('intl-${lk}-[^']*',\\s*'${KEY}',\\s*'([^']+)'`, 'g'))].map(m => m[1].toLowerCase());
    let n = 1;
    for (const rival of league.teams) {
      if (rival === name) continue;
      const rl = rival.toLowerCase();
      if (existing.some(e => e.includes(rl) || rl.includes(e))) continue;
      const prices = tier === 'big' ? '[300,  700, 1700]' : '[220,  520, 1300]';
      lines.push(`  _mf('intl-${lk}-lgx-${n}', '${KEY}', '${rival.replace(/'/g, "\\'")}', '${synthKey(rival)}', 'TBC', 'TBC', '${league.comp}', 'Matchday TBC', '${league.comp} · 2026/27', false, ${prices}, [16, 9, 4]),`);
      n++;
    }
    console.log(`[fixtures] ${name}: +${n - 1}`);
  }
  s = s.slice(0, end) + '\n' + lines.join('\n') + s.slice(end);
  writeFileSync('onera-tickets/js/intl-data.js', s);
}

/* ── 2. team pages for clubs without one ── */
const PAGES = {
  ATA: ['atalanta', 'Atalanta', 'Gewiss Stadium', 'Bergamo, Italy', 'Serie A', 102],
  LAZ: ['lazio', 'Lazio', 'Stadio Olimpico', 'Rome, Italy', 'Serie A', 110],
  MON: ['monaco', 'AS Monaco', 'Stade Louis II', 'Monaco', 'Ligue 1', 548],
  LIL: ['lille', 'Lille OSC', 'Stade Pierre-Mauroy', 'Lille, France', 'Ligue 1', 521],
  LYO: ['lyon', 'Olympique Lyonnais', 'Groupama Stadium', 'Lyon, France', 'Ligue 1', 523],
  PSV: ['psv', 'PSV Eindhoven', 'Philips Stadion', 'Eindhoven, Netherlands', 'Eredivisie', 674],
  RAN: ['rangers', 'Rangers', 'Ibrox Stadium', 'Glasgow, Scotland', 'Scottish Premiership', 0],
  BEN: ['benfica', 'Benfica', 'Estádio da Luz', 'Lisbon, Portugal', 'Primeira Liga', 1903],
  SCP: ['sporting', 'Sporting CP', 'Estádio José Alvalade', 'Lisbon, Portugal', 'Primeira Liga', 498],
};
const tpl = readFileSync('onera-tickets/napoli.html', 'utf8');
for (const [KEY, [slug, name, venue, cityCountry, league, crest]] of Object.entries(PAGES)) {
  const out = 'onera-tickets/' + slug + '.html';
  if (existsSync(out)) { console.log('[page exists]', out); continue; }
  const crestUrl = crest ? `https://crests.football-data.org/${crest}.png` : 'brand_assets/og-image.jpg';
  let p = tpl
    .replaceAll('https://crests.football-data.org/113.png', crestUrl)
    .replaceAll('Stadio Diego Armando Maradona', venue)
    .replaceAll('Serie A &amp; Champions League · 2026/27 · Naples, Italy', `${league} · 2026/27 · ${cityCountry}`)
    .replaceAll('Serie A and Champions League nights at the legendary Maradona Stadium. One of the greatest atmospheres in world football —', `${league} football at ${venue}. Every ${name} home fixture for 2026/27 —`)
    .replaceAll('napoli.html', slug + '.html')
    .replaceAll('Napoli crest', name + ' crest')
    .replaceAll("getIntlFixturesByClub('NAP')", `getIntlFixturesByClub('${KEY}')`)
    .replaceAll('enquiry.html?club=nap', 'enquiry.html?club=' + slug)
    .replaceAll('All Napoli', 'All ' + name)
    .replaceAll('Napoli Hospitality', name + ' Hospitality')
    .replaceAll('Premium Napoli hospitality', 'Premium ' + name + ' hospitality')
    .replaceAll('Napoli · 2026/27', name + ' · 2026/27')
    .replaceAll('>Napoli<br>', '>' + name + '<br>');
  writeFileSync(out, p);
  console.log('[page created]', out);
}

/* ── 3. browse.html chips + strip + club-name links ── */
let b = readFileSync('onera-tickets/browse.html', 'utf8');
if (!b.includes("{ label: 'Lazio', val: 'Lazio' }")) {
  b = b.replace("{ label: 'Atalanta', val: 'Atalanta' }", "{ label: 'Atalanta', val: 'Atalanta' },\n      { label: 'Lazio', val: 'Lazio' }");
  b = b.replace("{ label: 'All France', val: null },     { label: 'PSG', val: 'Paris Saint-Germain' }",
    "{ label: 'All France', val: null },     { label: 'PSG', val: 'Paris Saint-Germain' },\n      { label: 'Monaco', val: 'AS Monaco' }, { label: 'Lille', val: 'Lille OSC' }, { label: 'Lyon', val: 'Olympique Lyonnais' }");
  b = b.replace("{ label: 'All Netherlands', val: null }, { label: 'Ajax', val: 'Ajax' }",
    "{ label: 'All Netherlands', val: null }, { label: 'Ajax', val: 'Ajax' }, { label: 'PSV', val: 'PSV Eindhoven' }");
  b = b.replace("{ label: 'All Scotland', val: null },   { label: 'Celtic', val: 'Celtic' }",
    "{ label: 'All Scotland', val: null },   { label: 'Celtic', val: 'Celtic' }, { label: 'Rangers', val: 'Rangers' }");
  b = b.replace("{ label: 'All Portugal', val: null },   { label: 'Porto', val: 'FC Porto' }",
    "{ label: 'All Portugal', val: null },   { label: 'Porto', val: 'FC Porto' }, { label: 'Benfica', val: 'Benfica' }, { label: 'Sporting', val: 'Sporting CP' }");
  console.log('[chips updated]');
}
/* strip links */
if (!b.includes('data-country="Italy" href')) { /* placeholder guard, real guard below */ }
function stripLink(href, country, crest, label) {
  const img = crest ? `<img src="https://crests.football-data.org/${crest}.png" width="28" height="28" style="object-fit:contain;" alt="${label}" />` : `<span style="font-size:22px;line-height:28px;">🛡</span>`;
  return `<a href="${href}" data-country="${country}" style="display:flex;flex-direction:column;align-items:center;gap:5px;text-decoration:none;padding:8px 12px;border:1px solid var(--line);transition:border-color .12s,background .12s;" onmouseover="this.style.background='var(--bone-soft)';this.style.borderColor='var(--ink)'" onmouseout="this.style.background='';this.style.borderColor='var(--line)'">${img}<span style="font-family:var(--font-mono);font-size:8px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink);">${label}</span></a>`;
}
if (!b.includes('rangers.html" data-country')) {
  const newLinks = [
    stripLink('rb-leipzig.html', 'Germany', 721, 'Leipzig'),
    stripLink('napoli.html', 'Italy', 113, 'Napoli'),
    stripLink('roma.html', 'Italy', 100, 'Roma'),
    stripLink('atalanta.html', 'Italy', 102, 'Atalanta'),
    stripLink('lazio.html', 'Italy', 110, 'Lazio'),
    stripLink('monaco.html', 'France', 548, 'Monaco'),
    stripLink('lille.html', 'France', 521, 'Lille'),
    stripLink('lyon.html', 'France', 523, 'Lyon'),
    stripLink('psv.html', 'Netherlands', 674, 'PSV'),
    stripLink('rangers.html', 'Scotland', 0, 'Rangers'),
    stripLink('benfica.html', 'Portugal', 1903, 'Benfica'),
    stripLink('sporting.html', 'Portugal', 498, 'Sporting'),
  ].join('\n    ');
  /* insert before the closing of the strip's flex row */
  const anchor = b.indexOf('</div>', b.indexOf('id="intl-club-links"'));
  b = b.slice(0, anchor) + newLinks + '\n  ' + b.slice(anchor);
  console.log('[strip links added]');
}
/* club-name link map additions */
if (!b.includes("'lazio': 'lazio.html'")) {
  b = b.replace("'porto': 'porto.html',", "'porto': 'porto.html',\n    'lazio': 'lazio.html', 'atalanta': 'atalanta.html', 'monaco': 'monaco.html',\n    'lille': 'lille.html', 'lyon': 'lyon.html', 'lyonnais': 'lyon.html', 'psv': 'psv.html',\n    'rangers': 'rangers.html', 'benfica': 'benfica.html', 'sporting': 'sporting.html',");
  console.log('[club-name links added]');
}
writeFileSync('onera-tickets/browse.html', b);
console.log('done');

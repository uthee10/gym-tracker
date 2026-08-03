/* Generate competition hub pages (la-liga.html, bundesliga.html, etc.)
   from real club data in intl-data.js — mirrors premier-league.html.
   Run from repo root: node onera-tickets/tools/build-hubs.mjs */
import { readFileSync, writeFileSync } from 'fs';

const DIR = 'onera-tickets';
globalThis.localStorage = { getItem: () => null, setItem: () => {} };
(0, eval)(readFileSync(`${DIR}/js/data.js`, 'utf8'));
(0, eval)(readFileSync(`${DIR}/js/intl-data.js`, 'utf8'));

/* club key → its page filename */
const PAGE = {
  RMA: 'real-madrid', BAR: 'barcelona', ATM: 'atletico',
  BAY: 'bayern', BVB: 'dortmund', RBL: 'rb-leipzig',
  JUV: 'juventus', MIL: 'acmilan', INT: 'inter', NAP: 'napoli', ROM: 'roma', LAZ: 'lazio', ATA: 'atalanta',
  PSG: 'psg', MON: 'monaco', LIL: 'lille', LYO: 'lyon',
  AJX: 'ajax', PSV: 'psv', POR: 'porto', BEN: 'benfica', SCP: 'sporting',
  CEL: 'celtic', RAN: 'rangers',
  /* PL clubs (for the Champions League hub) */
  ARS: 'arsenal', CHE: 'chelsea', LFC: 'liverpool', MCI: 'mancity', MNU: 'manutd', TOT: 'tottenham', AVL: 'aston-villa',
};
const PL_LOGO = {
  ARS: 'https://crests.football-data.org/57.png', LFC: 'https://crests.football-data.org/64.png',
  MCI: 'https://crests.football-data.org/65.png', MNU: 'https://crests.football-data.org/66.png',
  AVL: 'https://crests.football-data.org/58.png',
};
const PL_NAME = { ARS: 'Arsenal', LFC: 'Liverpool', MCI: 'Manchester City', MNU: 'Manchester United', AVL: 'Aston Villa' };

/* clubs that actually have a Champions League fixture in our data */
const uclKeys = [...new Set(
  (typeof INTL_FIXTURES !== 'undefined' ? INTL_FIXTURES : [])
    .filter((f) => /Champions League/i.test(f.competition || ''))
    .map((f) => f.homeShort)
)];
/* PL UCL clubs (confirmed 2026/27 qualifiers) */
const uclPL = ['ARS', 'LFC', 'MCI', 'MNU', 'AVL'];

const club = (k) => ({
  key: k,
  name: (INTL_CLUBS[k] && INTL_CLUBS[k].name) || PL_NAME[k] || k,
  logo: (INTL_CLUBS[k] && INTL_CLUBS[k].logo) || PL_LOGO[k] || '',
  page: PAGE[k] + '.html',
});

const HUBS = [
  { file: 'la-liga.html', name: 'La Liga', accent: '#E4002B', country: 'Spain', keys: ['RMA', 'BAR', 'ATM'],
    tag: 'La Liga · 2026/27 · Spain',
    blurb: "Spain's biggest fixtures — El Clásico, the Madrid derby and every home game at the Bernabéu, Camp Nou and Metropolitano.",
    intro: "La Liga tickets are among the hardest in Europe to get through official channels — members and socios come first, and El Clásico sells out in moments. Onera sources seats and hospitality for Spain's top clubs, confirmed before you pay.",
    extra: '<p style="font-size:15px;line-height:1.75;color:var(--muted);">Chasing the big one? See our <a href="guide-el-clasico.html" style="color:var(--accent);">El Clásico 2026/27 guide</a> for dates, venues and how to get in.</p>' },
  { file: 'bundesliga.html', name: 'Bundesliga', accent: '#D20515', country: 'Germany', keys: ['BAY', 'BVB', 'RBL'],
    tag: 'Bundesliga · 2026/27 · Germany',
    blurb: 'Der Klassiker, the Yellow Wall and every home game at the Allianz Arena, Signal Iduna Park and Red Bull Arena.',
    intro: 'The Bundesliga has the best atmospheres in world football and famously affordable membership — which means big fixtures sell out fast to locals. Onera sources seats and hospitality for the German giants, confirmed before you pay.', extra: '' },
  { file: 'serie-a.html', name: 'Serie A', accent: '#0066CC', country: 'Italy', keys: ['JUV', 'MIL', 'INT', 'NAP', 'ROM', 'LAZ', 'ATA'],
    tag: 'Serie A · 2026/27 · Italy',
    blurb: 'The Derby della Madonnina at San Siro, the Rome derby at the Olimpico, and every home game across Italy.',
    intro: "Serie A's biggest clubs share iconic grounds and fierce derbies. Onera sources seats and hospitality across Italy — from San Siro to the Maradona — confirmed before you pay.", extra: '' },
  { file: 'ligue-1.html', name: 'Ligue 1', accent: '#091C3E', country: 'France', keys: ['PSG', 'MON', 'LIL', 'LYO'],
    tag: 'Ligue 1 · 2026/27 · France',
    blurb: 'PSG under the lights at the Parc des Princes, plus Monaco, Lille and Lyon at home.',
    intro: 'Ligue 1 hospitality, from a PSG marquee night to a Riviera afternoon at the Stade Louis II. Onera sources seats and hospitality across France, confirmed before you pay.', extra: '' },
  { file: 'champions-league.html', name: 'Champions League', accent: '#1B1464', country: 'Europe', keys: null, /* computed */
    tag: 'UEFA Champions League · 2026/27',
    blurb: "Europe's biggest nights — hospitality and tickets for the continent's leading clubs across the Champions League and European weeks.",
    intro: 'Champions League tickets are among the hardest in club football to get officially — allocations are tiny and members come first. Onera sources seats and hospitality for the clubs below whenever they play in Europe. Fixtures, opponents and dates for the league phase and knockouts are confirmed after UEFA’s draws — check each club’s page for their latest schedule.', extra: '' },
];

/* Guarantee wording must match guarantee.html. The 150% claim was
   retired sitewide for ASA/CAP reasons — do not reintroduce it. */
const trustStrip = '<div style="background:var(--bone-soft);border-bottom:1px solid var(--line);padding:14px var(--gutter,40px);"><div style="max-width:1100px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px 28px;"><div style="display:flex;align-items:center;gap:8px;"><span style="color:#00b67a;font-size:15px;">&#128737;</span><span style="font-family:var(--font-mono);font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);">Onera Buyer Protection</span></div><div style="font-family:var(--font-mono);font-size:9px;letter-spacing:.15em;text-transform:uppercase;color:var(--muted);">&#8635; Confirmed before you pay</div><div style="font-family:var(--font-mono);font-size:9px;letter-spacing:.15em;text-transform:uppercase;color:var(--muted);">All prices in GBP · No surcharges</div><div style="font-family:var(--font-mono);font-size:9px;letter-spacing:.15em;text-transform:uppercase;color:var(--muted);">Host assigned from booking</div></div></div>';

function cell(c) {
  return `      <a class="club-cell" href="${c.page}"><img src="${c.logo}" alt="${c.name} crest" loading="lazy"><span>${c.name}</span></a>`;
}

for (const h of HUBS) {
  let keys = h.keys;
  if (h.file === 'champions-league.html') keys = [...uclPL, ...uclKeys.filter((k) => !uclPL.includes(k))];
  const clubs = keys.map(club).filter((c) => c.logo && PAGE[c.key]);
  const faq = [
    { q: `Can I get hospitality for ${h.name} matches?`, a: `Yes. Onera covers the ${h.name} clubs below for 2026/27, from standard seats to premium and VIP hospitality. Pick a club, choose a fixture, and a named host confirms availability and price before you pay.` },
    { q: 'How do I know the tickets are genuine?', a: 'A named host confirms your exact seats in writing before any payment is taken, and every booking carries Onera Buyer Protection — if confirmed tickets cannot be delivered in time we source an equivalent or upgraded replacement first, and refund under our Terms if that is not possible. Tickets arrive by email and WhatsApp with entry details.' },
    { q: 'Is the price all-in?', a: 'Yes — the quote is the price you pay, with no marketplace fees or surcharges. Prices cover the ticket or package; travel and accommodation are not included.' },
  ];
  const jsonld = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://onera.co.uk/' },
      { '@type': 'ListItem', position: 2, name: `${h.name} Hospitality 2026/27`, item: `https://onera.co.uk/${h.file}` }] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((q) => ({ '@type': 'Question', name: q.q, acceptedAnswer: { '@type': 'Answer', text: q.a } })) },
  ];
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${h.name} Hospitality & Tickets 2026/27 — Onera</title>
  <meta name="description" content="Hospitality and tickets for ${h.name} 2026/27. ${h.blurb} Interactive stadium maps, a named host, confirmed before you pay, Onera Buyer Protection." />
  <meta property="og:type" content="website" /><meta property="og:title" content="${h.name} Hospitality & Tickets 2026/27 — Onera Hospitality" />
  <meta property="og:description" content="${h.blurb}" />
  <meta property="og:url" content="https://onera.co.uk/${h.file}" /><meta property="og:image" content="https://onera.co.uk/brand_assets/og-image.jpg" /><meta property="og:site_name" content="Onera Hospitality" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="canonical" href="https://onera.co.uk/${h.file}" />
  ${jsonld.map((j) => `<script type="application/ld+json">\n  ${JSON.stringify(j)}\n  </script>`).join('\n  ')}
  <link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Anton&family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&family=Sora:wght@700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="css/onera.css" />
  <style>
    .comp-hero{background:var(--ink);padding:76px var(--gutter,40px) 60px;}
    .comp-hero__inner{max-width:1100px;margin:0 auto;}
    .club-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:1px;background:var(--line);border:1px solid var(--line);}
    .club-cell{background:var(--bone);display:flex;align-items:center;gap:12px;padding:16px 18px;text-decoration:none;transition:background .12s;}
    .club-cell:hover{background:var(--bone-soft);}
    .club-cell img{width:30px;height:30px;object-fit:contain;flex-shrink:0;}
    .club-cell span{font-family:var(--font-body);font-size:14px;font-weight:600;color:var(--ink);}
    .prose{max-width:760px;margin:0 auto;}
    .prose p{font-size:15px;line-height:1.75;color:var(--muted);margin:0 0 16px;}
    .prose h2{font-family:var(--font-display);font-size:clamp(22px,3vw,30px);text-transform:uppercase;letter-spacing:.02em;margin:36px 0 14px;}
  </style>
</head>
<body>
<div id="site-nav"></div>
<div class="breadcrumb"><a href="index.html">Home</a><span>/</span><a href="browse-europe.html">International</a><span>/</span><span class="breadcrumb__current">${h.name} 2026/27</span></div>

<section class="comp-hero">
  <div class="comp-hero__inner">
    <div style="font-family:var(--font-mono);font-size:9px;letter-spacing:.28em;text-transform:uppercase;color:var(--accent);margin-bottom:18px;">&#9679; ${h.tag}</div>
    <h1 style="font-family:var(--font-display);font-size:clamp(38px,7vw,72px);letter-spacing:.02em;text-transform:uppercase;color:var(--bone);line-height:.95;margin:0 0 20px;">${h.name}<br><span style="color:var(--accent);">hospitality.</span></h1>
    <p style="font-size:16px;line-height:1.7;color:rgba(242,238,228,.65);max-width:560px;">${h.blurb}</p>
  </div>
</section>

${trustStrip}

<section style="padding:56px var(--gutter,40px);">
  <div style="max-width:1100px;margin:0 auto;">
    <div style="font-family:var(--font-mono);font-size:9px;letter-spacing:.25em;text-transform:uppercase;color:var(--muted);margin-bottom:18px;">Choose your club</div>
    <div class="club-grid">
${clubs.map(cell).join('\n')}
    </div>
    <div style="margin-top:28px;"><a href="browse-europe.html" class="btn btn--accent">Browse all international fixtures →</a></div>
  </div>
</section>

<section style="padding:8px var(--gutter,40px) 64px;">
  <div class="prose">
    <h2>${h.name} hospitality, done properly</h2>
    <p>${h.intro}</p>
    <p>Each club above has its own page with the full 2026/27 home schedule and an interactive stadium plan traced from the real ground, so you can choose your area by section or by block before you enquire. A named host then confirms your exact seats in writing before you pay.</p>
    ${h.extra}
    <p style="margin-top:24px;"><a href="how-it-works.html" style="color:var(--accent);">See how booking works →</a> &nbsp;·&nbsp; <a href="guarantee.html" style="color:var(--accent);">Read the guarantee →</a></p>
  </div>
</section>

<div style="background:var(--bone-soft);border-top:1px solid var(--line);padding:44px var(--gutter,40px);text-align:center;"><p style="font-family:var(--font-display);font-size:clamp(20px,3vw,32px);letter-spacing:.02em;text-transform:uppercase;margin:0 0 20px;">Not sure which fixture? Talk to a host.</p><div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;"><a href="enquiry.html" class="btn btn--accent">Make an enquiry</a><a href="https://wa.me/447359915354" target="_blank" rel="noopener" class="btn btn--outline">WhatsApp Us</a></div></div>

<div id="site-footer"></div>
<script src="js/data.js"></script><script src="js/intl-data.js"></script><script src="js/live-fixtures.js"></script><script src="js/nav.js"></script>
<script>initPage('football');</script>
</body>
</html>
`;
  writeFileSync(`${DIR}/${h.file}`, html);
  console.log(`${h.file}: ${clubs.length} clubs`);
}

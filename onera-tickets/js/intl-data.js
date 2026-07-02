/* ═══════════════════════════════════════════════════════
   ONERA HOSPITALITY — International Fixture Data
   Europe's top clubs · UCL, UEL, domestic leagues
   Prices in GBP. Travel not included.

   NOTE: Dates are estimated based on typical scheduling
   patterns for the 2026/27 season. Official fixtures are
   confirmed by each governing body from July 2026 onwards.
   Update INTL_FIXTURES dates once official schedules publish.
═══════════════════════════════════════════════════════ */

var INTL_CLUBS = {
  RMA: { name: 'Real Madrid',         venue: 'Santiago Bernabéu',         city: 'Madrid',     country: 'Spain',       logo: 'https://crests.football-data.org/86.png'  },
  BAR: { name: 'FC Barcelona',        venue: 'Estadi Olímpic Companys',   city: 'Barcelona',  country: 'Spain',       logo: 'https://crests.football-data.org/81.png'  },
  ATM: { name: 'Atlético Madrid',     venue: 'Cívitas Metropolitano',     city: 'Madrid',     country: 'Spain',       logo: 'https://crests.football-data.org/78.png'  },
  BAY: { name: 'Bayern Munich',       venue: 'Allianz Arena',             city: 'Munich',     country: 'Germany',     logo: 'https://crests.football-data.org/5.png'   },
  BVB: { name: 'Borussia Dortmund',   venue: 'Signal Iduna Park',         city: 'Dortmund',   country: 'Germany',     logo: 'https://crests.football-data.org/4.png'   },
  JUV: { name: 'Juventus',            venue: 'Allianz Stadium',           city: 'Turin',      country: 'Italy',       logo: 'https://crests.football-data.org/109.png' },
  MIL: { name: 'AC Milan',            venue: 'San Siro',                  city: 'Milan',      country: 'Italy',       logo: 'https://crests.football-data.org/98.png'  },
  INT: { name: 'Inter Milan',         venue: 'San Siro',                  city: 'Milan',      country: 'Italy',       logo: 'https://crests.football-data.org/108.png' },
  PSG: { name: 'Paris Saint-Germain', venue: 'Parc des Princes',          city: 'Paris',      country: 'France',      logo: 'https://crests.football-data.org/524.png' },
  AJX: { name: 'Ajax',                venue: 'Johan Cruyff Arena',        city: 'Amsterdam',  country: 'Netherlands', logo: 'https://crests.football-data.org/674.png' },
  CEL: { name: 'Celtic',              venue: 'Celtic Park',               city: 'Glasgow',    country: 'Scotland',    logo: 'https://crests.football-data.org/732.png' },
  POR: { name: 'Porto',               venue: 'Estádio do Dragão',         city: 'Porto',      country: 'Portugal',    logo: 'https://crests.football-data.org/503.png' },
  /* ── Added clubs ── */
  RBL: { name: 'RB Leipzig',          venue: 'Red Bull Arena',                city: 'Leipzig',     country: 'Germany',      logo: 'https://crests.football-data.org/721.png'  },
  NAP: { name: 'Napoli',              venue: 'Stadio Diego Armando Maradona', city: 'Naples',      country: 'Italy',        logo: 'https://crests.football-data.org/113.png'  },
  ROM: { name: 'AS Roma',             venue: 'Stadio Olimpico',               city: 'Rome',        country: 'Italy',        logo: 'https://crests.football-data.org/100.png'  },
  ATA: { name: 'Atalanta',            venue: 'Gewiss Stadium',                city: 'Bergamo',     country: 'Italy',        logo: 'https://crests.football-data.org/102.png'  },
  MON: { name: 'AS Monaco',           venue: 'Stade Louis II',                city: 'Monaco',      country: 'Monaco',       logo: 'https://crests.football-data.org/548.png'  },
  PSV: { name: 'PSV Eindhoven',       venue: 'Philips Stadion',               city: 'Eindhoven',   country: 'Netherlands',  logo: 'https://crests.football-data.org/677.png'  },
  RAN: { name: 'Rangers',             venue: 'Ibrox Stadium',                 city: 'Glasgow',     country: 'Scotland',     logo: null                                        },
  SCP: { name: 'Sporting CP',         venue: 'Estádio José Alvalade',         city: 'Lisbon',      country: 'Portugal',     logo: 'https://crests.football-data.org/498.png'  },
  BEN: { name: 'Benfica',             venue: 'Estádio da Luz',                city: 'Lisbon',      country: 'Portugal',     logo: 'https://crests.football-data.org/1903.png' },
  ALN: { name: 'Al Nassr',            venue: 'Al-Awwal Park',                 city: 'Riyadh',      country: 'Saudi Arabia', logo: null                                        },
  ALH: { name: 'Al Hilal',            venue: 'Kingdom Arena',                 city: 'Riyadh',      country: 'Saudi Arabia', logo: null                                        },
};

/* Away team logos — football-data.org IDs */
var _IL = {
  RMA: 'https://crests.football-data.org/86.png',
  BAR: 'https://crests.football-data.org/81.png',
  ATM: 'https://crests.football-data.org/78.png',
  BAY: 'https://crests.football-data.org/5.png',
  BVB: 'https://crests.football-data.org/4.png',
  JUV: 'https://crests.football-data.org/109.png',
  MIL: 'https://crests.football-data.org/98.png',
  INT: 'https://crests.football-data.org/108.png',
  PSG: 'https://crests.football-data.org/524.png',
  AJX: 'https://crests.football-data.org/674.png',
  CEL: 'https://crests.football-data.org/732.png',
  POR: 'https://crests.football-data.org/503.png',
  /* Big Six */
  ARS: 'https://crests.football-data.org/57.png',
  CHE: 'https://crests.football-data.org/61.png',
  LFC: 'https://crests.football-data.org/64.png',
  MCI: 'https://crests.football-data.org/65.png',
  MNU: 'https://crests.football-data.org/66.png',
  TOT: 'https://crests.football-data.org/73.png',
  /* Other clubs */
  NAP: 'https://crests.football-data.org/113.png',
  SEV: 'https://crests.football-data.org/559.png',
  VLC: 'https://crests.football-data.org/95.png',
  FEY: 'https://crests.football-data.org/675.png',
  PSV: 'https://crests.football-data.org/677.png',
  MON: 'https://crests.football-data.org/548.png',
  OLY: 'https://crests.football-data.org/523.png',
  BEN: 'https://crests.football-data.org/1903.png',
  RAN: null,
  LEV: 'https://crests.football-data.org/3.png',
  STU: 'https://crests.football-data.org/8.png',
  HRT: null,
  SCH: null,
  /* New away team logos */
  RBL: 'https://crests.football-data.org/721.png',
  ROM: 'https://crests.football-data.org/100.png',
  ATA: 'https://crests.football-data.org/102.png',
  SCP: 'https://crests.football-data.org/498.png',
  LAZ: 'https://crests.football-data.org/110.png',
  MAR: 'https://crests.football-data.org/516.png',
  ABD: null,
  ALN: null,
  ALH: null,
  ALI: null,
  IHD: null,
};

var INTL_STD_INC  = ['Match ticket in your chosen stand', 'Section confirmed before matchday — specify preference at enquiry', 'Digital ticket delivery confirmed by your host', 'Named Onera host on WhatsApp from booking to full time'];
var INTL_CLUB_INC = ['Hospitality seat in Club section', '3-course pre-match dining', 'Champagne & wine reception', 'Half-time refreshments', 'Official programme', 'Onera host on-site'];
var INTL_SUITE_INC= ['Private suite (up to 12 guests)', '5-course tasting menu', 'Hosted premium bar', 'Dedicated Onera host', 'Official programme', 'Post-match lounge access', 'VIP car parking'];

var INTL_FAQS = [
  { q: 'Are these home fixtures?', a: 'Yes — all Onera international packages are for the club\'s home fixtures at their own stadium. You attend as a hospitality guest of the home club.' },
  { q: 'Does the price include travel?', a: 'No. Package prices cover matchday hospitality only. We can arrange hotel recommendations and transfers on request — ask your host after booking.' },
  { q: 'How are tickets delivered?', a: 'Digital tickets confirmed via WhatsApp 72 hours before kick-off. Your host will share entry instructions specific to that stadium.' },
  { q: 'What is the dress code?', a: 'Smart casual. In hospitality areas, replica shirts and trainers are typically not permitted. Your host will confirm the specific dress code for your fixture.' },
  { q: 'What currency are prices in?', a: 'All prices shown are in British Pounds (GBP). Payment is taken in GBP via Stripe. No additional currency conversion fees are charged by Onera.' },
  { q: 'What if the fixture is rescheduled?', a: 'Your booking transfers to the rescheduled date at no charge. Full refund available up to 14 days before the original date. Your host manages the change — no forms required.' }
];

function _intlTimeline(h, away, comp, ko, venue) {
  var koH = ko && ko !== 'TBC' ? parseInt(ko.split(':')[0]) : 20;
  var pad = function(n) { return String(Math.max(0, n)).padStart(2, '0'); };
  var mins = ko && ko !== 'TBC' ? ko.split(':')[1] : '00';
  return [
    { time: pad(koH - 4) + ':' + mins, label: 'ARRIVAL',   body: 'Concierge welcome at ' + venue + '. Times indicative for a ' + (ko || 'TBC') + ' kick-off.' },
    { time: pad(koH - 3) + ':' + mins, label: 'DINING',    body: '3-course pre-match dining opens. Hosted bar for Executive Suite from arrival.' },
    { time: pad(koH - 1) + ':00',      label: 'SEATED',    body: 'Move to your seats. Warm-up and pre-match atmosphere.' },
    { time: ko || 'TBC',               label: 'KICK-OFF',  body: h + ' v ' + away + ' — ' + comp + '.' },
    { time: 'FT +',                    label: 'FULL TIME', body: 'Post-match drinks available. Your host will advise on exit and transfer options.' }
  ];
}

function _mf(id, homeKey, awayName, awayKey, date, kickoff, comp, round, compTag, marquee, prices, seats) {
  var h = INTL_CLUBS[homeKey];
  var displayAway = awayName === 'TBC' ? 'TBC — Home Game ' + id.slice(-1) : awayName;
  return {
    id: id,
    home: h.name, away: displayAway,
    homeShort: homeKey, awayShort: awayKey || '',
    homeLogo: h.logo, awayLogo: awayKey ? (_IL[awayKey] || null) : null,
    venue: h.venue, city: h.city, country: h.country,
    date: date || 'TBC', kickoff: kickoff || 'TBC',
    tag: compTag,
    narrative: comp + ' · ' + round,
    competition: comp, round: round,
    marquee: marquee || false,
    tier: 'b6',
    imgLabel: h.venue + ' · ' + comp,
    seatsDefault: { standard: seats[0], club: seats[1], suite: seats[2] },
    packages: {
      standard: { name: 'MATCH SEAT',      tag: 'Category 1',          defaultPrice: prices[0], includes: INTL_STD_INC,   type: 'enquire', featured: true, stripeLink: '' },
      club:     { name: 'CLUB LEVEL',       tag: 'Hospitality Package', defaultPrice: prices[1], includes: INTL_CLUB_INC,  type: 'enquire', stripeLink: '' },
      suite:    { name: 'EXECUTIVE SUITE',  tag: 'Private Box',         defaultPrice: prices[2], includes: INTL_SUITE_INC, type: 'enquire', stripeLink: '' }
    },
    timeline: _intlTimeline(h.name, awayName, comp, kickoff, h.venue),
    faqs: INTL_FAQS
  };
}

/* ─── FIXTURES ──────────────────────────────────────────── */
var INTL_FIXTURES = [

  /* ── Real Madrid ── */
  _mf('intl-rma-ucl-1', 'RMA', 'UCL Home - Game 1', null, '2026-09-16', '21:00', 'Champions League', 'League Phase MD1', 'UCL · 2026/27', false, [480, 1100, 2800], [12, 7, 3]),
  _mf('intl-rma-ucl-2', 'RMA', 'UCL Home - Game 2', null, '2026-11-05', '21:00', 'Champions League', 'League Phase MD3', 'UCL · 2026/27', false, [400,  900, 2200], [14, 8, 4]),
  _mf('intl-rma-ucl-3', 'RMA', 'UCL Home - Game 3', null, '2027-01-21', '21:00', 'Champions League', 'League Phase MD7', 'UCL · 2026/27', false, [480, 1100, 2800], [12, 7, 3]),
  _mf('intl-rma-la1-1', 'RMA', 'FC Barcelona',      'BAR', '2027-05-09', '21:00', 'La Liga',          'El Clásico',       'La Liga · 2026/27', true,  [460, 1050, 2600], [12, 7, 3]),
  _mf('intl-rma-la1-2', 'RMA', 'Atlético Madrid',   'ATM', '2027-04-04', '21:00', 'La Liga',          'Madrid Derby',     'La Liga · 2026/27', false, [320,  720, 1750], [14, 8, 4]),
  _mf('intl-rma-la1-3', 'RMA', 'Sevilla',           'SEV', '2027-01-30', '21:00', 'La Liga',          'Matchday 22',      'La Liga · 2026/27', false, [260,  580, 1400], [16, 9, 4]),

  /* ── FC Barcelona ── */
  _mf('intl-bar-ucl-1', 'BAR', 'UCL Home - Game 1', null, '2026-09-30', '21:00', 'Champions League', 'League Phase MD2', 'UCL · 2026/27', false, [380,  840, 2000], [14, 8, 4]),
  _mf('intl-bar-ucl-2', 'BAR', 'UCL Home - Game 2', null, '2026-11-04', '21:00', 'Champions League', 'League Phase MD4', 'UCL · 2026/27', false, [380,  840, 2000], [14, 8, 4]),
  _mf('intl-bar-la1-1', 'BAR', 'Real Madrid',       'RMA', '2026-10-25', '21:00', 'La Liga',          'El Clásico',       'La Liga · 2026/27', true,  [440, 1000, 2500], [12, 7, 3]),
  _mf('intl-bar-la1-2', 'BAR', 'Valencia',          'VLC', '2026-11-08', '17:30', 'La Liga',          'Matchday 14',      'La Liga · 2026/27', false, [260,  560, 1350], [16, 9, 4]),
  _mf('intl-bar-la1-3', 'BAR', 'Sevilla',           'SEV', '2027-02-07', '21:00', 'La Liga',          'Matchday 24',      'La Liga · 2026/27', false, [260,  560, 1350], [16, 9, 4]),

  /* ── Atlético Madrid ── */
  _mf('intl-atm-ucl-1', 'ATM', 'UCL Home - Game 1', null, '2026-10-07', '21:00', 'Champions League', 'League Phase MD3', 'UCL · 2026/27', false, [360,  820, 2000], [14, 8, 4]),
  _mf('intl-atm-ucl-2', 'ATM', 'UCL Home - Game 2', null, '2026-11-26', '21:00', 'Champions League', 'League Phase MD5', 'UCL · 2026/27', false, [320,  720, 1750], [14, 8, 4]),
  _mf('intl-atm-la1-1', 'ATM', 'Real Madrid',       'RMA', '2026-09-20', '21:00', 'La Liga',          'Madrid Derby',     'La Liga · 2026/27', true,  [340,  760, 1850], [14, 8, 4]),
  _mf('intl-atm-la1-2', 'ATM', 'FC Barcelona',      'BAR', '2027-01-18', '21:00', 'La Liga',          'Matchday 21',      'La Liga · 2026/27', false, [280,  620, 1500], [16, 9, 4]),

  /* ── Bayern Munich ── */
  _mf('intl-bay-ucl-1', 'BAY', 'UCL Home - Game 1', null, '2026-09-16', '21:00', 'Champions League', 'League Phase MD1', 'UCL · 2026/27', false, [400,  900, 2200], [12, 7, 3]),
  _mf('intl-bay-ucl-2', 'BAY', 'UCL Home - Game 2', null, '2026-10-22', '21:00', 'Champions League', 'League Phase MD3', 'UCL · 2026/27', false, [360,  820, 2000], [14, 8, 4]),
  _mf('intl-bay-ucl-3', 'BAY', 'UCL Home - Game 3', null, '2026-11-26', '21:00', 'Champions League', 'League Phase MD5', 'UCL · 2026/27', false, [400,  900, 2200], [12, 7, 3]),
  _mf('intl-bay-bun-1', 'BAY', 'Borussia Dortmund', 'BVB', '2026-10-18', '18:30', 'Bundesliga',       'Der Klassiker',    'Bundesliga · 2026/27', true,  [360,  800, 1950], [12, 7, 3]),
  _mf('intl-bay-bun-2', 'BAY', 'Bayer Leverkusen',  'LEV', '2026-10-04', '18:30', 'Bundesliga',       'Matchday 7',       'Bundesliga · 2026/27', false, [260,  580, 1400], [16, 9, 4]),
  _mf('intl-bay-bun-3', 'BAY', 'Stuttgart',         'STU', '2026-12-05', '15:30', 'Bundesliga',       'Matchday 15',      'Bundesliga · 2026/27', false, [220,  500, 1200], [18,10, 5]),

  /* ── Borussia Dortmund ── */
  _mf('intl-bvb-ucl-1', 'BVB', 'UCL Home - Game 1', null, '2026-10-22', '21:00', 'Champions League', 'League Phase MD3', 'UCL · 2026/27', false, [320,  720, 1750], [14, 8, 4]),
  _mf('intl-bvb-ucl-2', 'BVB', 'UCL Home - Game 2', null, '2026-12-10', '21:00', 'Champions League', 'League Phase MD6', 'UCL · 2026/27', false, [360,  820, 2000], [12, 7, 3]),
  _mf('intl-bvb-bun-1', 'BVB', 'Bayern Munich',     'BAY', '2026-11-08', '18:30', 'Bundesliga',       'Der Klassiker',    'Bundesliga · 2026/27', true,  [320,  720, 1750], [14, 8, 4]),
  _mf('intl-bvb-bun-2', 'BVB', 'Bayer Leverkusen',  'LEV', '2026-10-18', '18:30', 'Bundesliga',       'Matchday 9',       'Bundesliga · 2026/27', false, [200,  440, 1050], [18,10, 5]),

  /* ── Juventus ── */
  _mf('intl-juv-ucl-1', 'JUV', 'UCL Home - Game 1', null, '2026-10-23', '21:00', 'Champions League', 'League Phase MD3', 'UCL · 2026/27', false, [340,  760, 1850], [14, 8, 4]),
  _mf('intl-juv-ucl-2', 'JUV', 'UCL Home - Game 2', null, '2026-12-03', '21:00', 'Champions League', 'League Phase MD6', 'UCL · 2026/27', false, [340,  760, 1850], [12, 7, 3]),
  _mf('intl-juv-sa-1',  'JUV', 'Inter Milan',       'INT', '2027-05-16', '20:45', 'Serie A',          'Derby d\'Italia',  'Serie A · 2026/27', true,  [340,  760, 1850], [14, 8, 4]),
  _mf('intl-juv-sa-2',  'JUV', 'AC Milan',          'MIL', '2026-09-06', '18:45', 'Serie A',          'Matchday 3',       'Serie A · 2026/27', false, [260,  580, 1400], [16, 9, 4]),
  _mf('intl-juv-sa-3',  'JUV', 'Napoli',            'NAP', '2027-01-17', '20:45', 'Serie A',          'Matchday 21',      'Serie A · 2026/27', false, [240,  540, 1300], [16, 9, 4]),

  /* ── AC Milan ── */
  _mf('intl-mil-ucl-1', 'MIL', 'UCL Home - Game 1', null, '2026-09-30', '21:00', 'Champions League', 'League Phase MD2', 'UCL · 2026/27', false, [360,  820, 2000], [14, 8, 4]),
  _mf('intl-mil-ucl-2', 'MIL', 'UCL Home - Game 2', null, '2026-11-26', '21:00', 'Champions League', 'League Phase MD5', 'UCL · 2026/27', false, [320,  720, 1750], [14, 8, 4]),
  _mf('intl-mil-sa-1',  'MIL', 'Inter Milan',       'INT', '2026-11-01', '20:45', 'Serie A',          'Derby della Madonnina', 'Serie A · 2026/27', true, [360, 820, 2000], [12, 7, 3]),
  _mf('intl-mil-sa-2',  'MIL', 'Juventus',          'JUV', '2026-11-22', '20:45', 'Serie A',          'Matchday 14',      'Serie A · 2026/27', false, [260,  580, 1400], [16, 9, 4]),
  _mf('intl-mil-sa-3',  'MIL', 'Napoli',            'NAP', '2027-01-10', '20:45', 'Serie A',          'Matchday 20',      'Serie A · 2026/27', false, [240,  540, 1300], [16, 9, 4]),

  /* ── Inter Milan ── */
  _mf('intl-int-ucl-1', 'INT', 'UCL Home - Game 1', null, '2026-10-22', '21:00', 'Champions League', 'League Phase MD3', 'UCL · 2026/27', false, [360,  820, 2000], [14, 8, 4]),
  _mf('intl-int-ucl-2', 'INT', 'UCL Home - Game 2', null, '2026-12-09', '21:00', 'Champions League', 'League Phase MD6', 'UCL · 2026/27', false, [380,  860, 2100], [12, 7, 3]),
  _mf('intl-int-sa-1',  'INT', 'AC Milan',          'MIL', '2027-02-14', '20:45', 'Serie A',          'Derby della Madonnina', 'Serie A · 2026/27', true, [360, 820, 2000], [12, 7, 3]),
  _mf('intl-int-sa-2',  'INT', 'Juventus',          'JUV', '2027-01-10', '20:45', 'Serie A',          'Derby d\'Italia',  'Serie A · 2026/27', false, [300,  680, 1650], [14, 8, 4]),
  _mf('intl-int-sa-3',  'INT', 'Napoli',            'NAP', '2026-12-19', '20:45', 'Serie A',          'Matchday 17',      'Serie A · 2026/27', false, [240,  540, 1300], [16, 9, 4]),

  /* ── Paris Saint-Germain ── */
  _mf('intl-psg-ucl-1', 'PSG', 'UCL Home - Game 1', null, '2026-09-17', '21:00', 'Champions League', 'League Phase MD1', 'UCL · 2026/27', false, [380,  860, 2100], [12, 7, 3]),
  _mf('intl-psg-ucl-2', 'PSG', 'UCL Home - Game 2', null, '2026-10-21', '21:00', 'Champions League', 'League Phase MD3', 'UCL · 2026/27', false, [340,  760, 1850], [14, 8, 4]),
  _mf('intl-psg-ucl-3', 'PSG', 'UCL Home - Game 3', null, '2026-12-10', '21:00', 'Champions League', 'League Phase MD6', 'UCL · 2026/27', false, [380,  860, 2100], [12, 7, 3]),
  _mf('intl-psg-l1-1',  'PSG', 'Olympique Lyon',    'OLY', '2026-10-18', '21:00', 'Ligue 1',          'Matchday 9',       'Ligue 1 · 2026/27', false, [220,  480, 1150], [18,10, 5]),
  _mf('intl-psg-l1-2',  'PSG', 'Monaco',            'MON', '2026-11-29', '21:00', 'Ligue 1',          'Matchday 14',      'Ligue 1 · 2026/27', false, [240,  540, 1300], [16, 9, 4]),

  /* ── Ajax ── */
  _mf('intl-ajx-uel-1', 'AJX', 'UEL Home - Game 1', null, '2026-10-15', '21:00', 'Europa League',    'League Phase MD2', 'UEL · 2026/27', false, [280,  620, 1500], [16, 9, 4]),
  _mf('intl-ajx-uel-2', 'AJX', 'UEL Home - Game 2', null, '2026-11-05', '21:00', 'Europa League',    'League Phase MD4', 'UEL · 2026/27', false, [280,  620, 1500], [16, 9, 4]),
  _mf('intl-ajx-ere-1', 'AJX', 'Feyenoord',         'FEY', '2026-09-19', '16:45', 'Eredivisie',       'De Klassieker',    'Eredivisie · 2026/27', true, [260, 580, 1400], [14, 8, 4]),
  _mf('intl-ajx-ere-2', 'AJX', 'PSV Eindhoven',     'PSV', '2026-11-07', '20:00', 'Eredivisie',       'Matchday 13',      'Eredivisie · 2026/27', false, [180, 400,  950], [18,10, 5]),

  /* ── Celtic ── */
  _mf('intl-cel-ucl-1', 'CEL', 'UCL Home - Game 1', null, '2026-10-01', '20:00', 'Champions League', 'League Phase MD2', 'UCL · 2026/27', false, [220,  480, 1100], [16, 9, 4]),
  _mf('intl-cel-ucl-2', 'CEL', 'UCL Home - Game 2', null, '2026-10-22', '20:00', 'Champions League', 'League Phase MD3', 'UCL · 2026/27', false, [200,  440, 1050], [18,10, 5]),
  _mf('intl-cel-ucl-3', 'CEL', 'UCL Home - Game 3', null, '2026-11-26', '20:00', 'Champions League', 'League Phase MD5', 'UCL · 2026/27', false, [180,  400,  950], [18,10, 5]),
  _mf('intl-cel-spl-1', 'CEL', 'Rangers',           'RAN', '2026-09-27', '12:30', 'Scottish Premiership', 'Old Firm',     'Scottish Prem · 2026/27', true, [200, 440, 1050], [14, 8, 4]),
  _mf('intl-cel-spl-2', 'CEL', 'Hearts',            'HRT', '2026-11-08', '15:00', 'Scottish Premiership', 'Matchday 13',  'Scottish Prem · 2026/27', false, [120, 280,  650], [20,11, 5]),

  /* ── Porto ── */
  _mf('intl-por-ucl-1', 'POR', 'UCL Home - Game 1', null, '2026-09-17', '21:00', 'Champions League', 'League Phase MD1', 'UCL · 2026/27', false, [240,  540, 1300], [16, 9, 4]),
  _mf('intl-por-ucl-2', 'POR', 'UCL Home - Game 2', null, '2026-11-05', '21:00', 'Champions League', 'League Phase MD4', 'UCL · 2026/27', false, [240,  540, 1300], [16, 9, 4]),
  _mf('intl-por-ppl-1', 'POR', 'Benfica',           'BEN', '2026-10-05', '21:00', 'Primeira Liga',    'O Clássico',       'Primeira Liga · 2026/27', true, [220, 480, 1150], [14, 8, 4]),
  _mf('intl-por-ppl-2', 'POR', 'Sporting CP',       null,  '2026-12-13', '18:00', 'Primeira Liga',    'Matchday 16',      'Primeira Liga · 2026/27', false, [160, 360,  850], [20,11, 5]),

  /* ── RB Leipzig ── */
  _mf('intl-rbl-bun-1', 'RBL', 'Bayern Munich',     'BAY', 'TBC', '15:30', 'Bundesliga',       'Der Klassiker',    'Bundesliga · 2026/27', true,  [260, 650, 1600], [16, 9, 4]),
  _mf('intl-rbl-bun-2', 'RBL', 'Borussia Dortmund', 'BVB', 'TBC', '18:30', 'Bundesliga',       'Matchday TBC',     'Bundesliga · 2026/27', false, [220, 560, 1350], [18,10, 4]),
  _mf('intl-rbl-bun-3', 'RBL', 'Bayer Leverkusen',  'LEV', 'TBC', '15:30', 'Bundesliga',       'Matchday TBC',     'Bundesliga · 2026/27', false, [200, 500, 1200], [18,10, 4]),
  _mf('intl-rbl-ucl-1', 'RBL', 'UCL Home - Game 1',               null,  'TBC', '21:00', 'Champions League', 'League Phase MD2', 'UCL · 2026/27', false, [260, 650, 1600], [14, 8, 4]),
  _mf('intl-rbl-ucl-2', 'RBL', 'UCL Home - Game 2',               null,  'TBC', '21:00', 'Champions League', 'League Phase MD5', 'UCL · 2026/27', false, [260, 650, 1600], [14, 8, 4]),

  /* ── Napoli ── */
  _mf('intl-nap-sa-1',  'NAP', 'Inter Milan',       'INT', 'TBC', '20:45', 'Serie A',          'Matchday TBC',     'Serie A · 2026/27', true,  [260, 650, 1600], [16, 9, 4]),
  _mf('intl-nap-sa-2',  'NAP', 'Juventus',          'JUV', 'TBC', '20:45', 'Serie A',          'Matchday TBC',     'Serie A · 2026/27', false, [240, 580, 1400], [18,10, 4]),
  _mf('intl-nap-sa-3',  'NAP', 'AC Milan',          'MIL', 'TBC', '20:45', 'Serie A',          'Matchday TBC',     'Serie A · 2026/27', false, [220, 540, 1300], [18,10, 5]),
  _mf('intl-nap-ucl-1', 'NAP', 'UCL Home - Game 1',               null,  'TBC', '21:00', 'Champions League', 'League Phase MD2', 'UCL · 2026/27', false, [280, 700, 1750], [14, 8, 4]),
  _mf('intl-nap-ucl-2', 'NAP', 'UCL Home - Game 2',               null,  'TBC', '21:00', 'Champions League', 'League Phase MD5', 'UCL · 2026/27', false, [280, 700, 1750], [14, 8, 4]),

  /* ── AS Roma ── */
  _mf('intl-rom-sa-1',  'ROM', 'Lazio',             'LAZ', 'TBC', '18:00', 'Serie A',          'Derby della Capitale', 'Serie A · 2026/27', true,  [280, 720, 1800], [14, 8, 4]),
  _mf('intl-rom-sa-2',  'ROM', 'Juventus',          'JUV', 'TBC', '20:45', 'Serie A',          'Matchday TBC',     'Serie A · 2026/27', false, [240, 600, 1500], [18,10, 4]),
  _mf('intl-rom-sa-3',  'ROM', 'Inter Milan',       'INT', 'TBC', '20:45', 'Serie A',          'Matchday TBC',     'Serie A · 2026/27', false, [240, 600, 1500], [18,10, 4]),
  _mf('intl-rom-uel-1', 'ROM', 'UEL Home - Game 1',               null,  'TBC', '21:00', 'Europa League',    'League Phase MD2', 'UEL · 2026/27', false, [260, 650, 1600], [16, 9, 4]),
  _mf('intl-rom-uel-2', 'ROM', 'UEL Home - Game 2',               null,  'TBC', '21:00', 'Europa League',    'League Phase MD5', 'UEL · 2026/27', false, [260, 650, 1600], [16, 9, 4]),

  /* ── Atalanta ── */
  _mf('intl-ata-sa-1',  'ATA', 'Inter Milan',       'INT', 'TBC', '20:45', 'Serie A',          'Matchday TBC',     'Serie A · 2026/27', true,  [240, 600, 1500], [16, 9, 4]),
  _mf('intl-ata-sa-2',  'ATA', 'Juventus',          'JUV', 'TBC', '20:45', 'Serie A',          'Matchday TBC',     'Serie A · 2026/27', false, [200, 500, 1250], [18,10, 5]),
  _mf('intl-ata-sa-3',  'ATA', 'AC Milan',          'MIL', 'TBC', '15:00', 'Serie A',          'Matchday TBC',     'Serie A · 2026/27', false, [200, 500, 1250], [18,10, 5]),
  _mf('intl-ata-ucl-1', 'ATA', 'UCL Home - Game 1',               null,  'TBC', '21:00', 'Champions League', 'League Phase MD2', 'UCL · 2026/27', false, [240, 600, 1500], [14, 8, 4]),
  _mf('intl-ata-ucl-2', 'ATA', 'UCL Home - Game 2',               null,  'TBC', '21:00', 'Champions League', 'League Phase MD5', 'UCL · 2026/27', false, [240, 600, 1500], [14, 8, 4]),

  /* ── AS Monaco ── */
  _mf('intl-mon-l1-1',  'MON', 'Paris Saint-Germain','PSG','TBC', '21:00', 'Ligue 1',          'Matchday TBC',     'Ligue 1 · 2026/27', true,  [380, 950, 2600], [10, 6, 3]),
  _mf('intl-mon-l1-2',  'MON', 'Olympique Marseille','MAR','TBC', '17:05', 'Ligue 1',          'Matchday TBC',     'Ligue 1 · 2026/27', false, [320, 800, 2200], [12, 7, 3]),
  _mf('intl-mon-ucl-1', 'MON', 'UCL Home - Game 1',               null,  'TBC', '21:00', 'Champions League', 'League Phase MD2', 'UCL · 2026/27', false, [400,1000, 2800], [10, 6, 3]),
  _mf('intl-mon-ucl-2', 'MON', 'UCL Home - Game 2',               null,  'TBC', '21:00', 'Champions League', 'League Phase MD5', 'UCL · 2026/27', false, [400,1000, 2800], [10, 6, 3]),

  /* ── PSV Eindhoven ── */
  _mf('intl-psv-ere-1', 'PSV', 'Ajax',              'AJX', 'TBC', '18:45', 'Eredivisie',       'De Topper',        'Eredivisie · 2026/27', true,  [200, 500, 1200], [16, 9, 5]),
  _mf('intl-psv-ere-2', 'PSV', 'Feyenoord',        'FEY', 'TBC', '16:45', 'Eredivisie',       'Matchday TBC',     'Eredivisie · 2026/27', false, [160, 400,  950], [18,10, 5]),
  _mf('intl-psv-ucl-1', 'PSV', 'UCL Home - Game 1',               null,  'TBC', '21:00', 'Champions League', 'League Phase MD2', 'UCL · 2026/27', false, [220, 550, 1350], [14, 8, 4]),
  _mf('intl-psv-ucl-2', 'PSV', 'UCL Home - Game 2',               null,  'TBC', '21:00', 'Champions League', 'League Phase MD5', 'UCL · 2026/27', false, [220, 550, 1350], [14, 8, 4]),

  /* ── Rangers ── */
  _mf('intl-ran-spl-1', 'RAN', 'Celtic',            'CEL', 'TBC', '12:30', 'Scottish Premiership', 'Old Firm',     'Scottish Prem · 2026/27', true,  [180, 440, 1050], [16, 9, 5]),
  _mf('intl-ran-spl-2', 'RAN', 'Hearts',            'HRT', 'TBC', '15:00', 'Scottish Premiership', 'Matchday TBC', 'Scottish Prem · 2026/27', false, [120, 300,  720], [22,12, 5]),
  _mf('intl-ran-spl-3', 'RAN', 'Aberdeen',          'ABD', 'TBC', '15:00', 'Scottish Premiership', 'Matchday TBC', 'Scottish Prem · 2026/27', false, [120, 300,  720], [22,12, 5]),
  _mf('intl-ran-uel-1', 'RAN', 'UEL Home - Game 1',               null,  'TBC', '21:00', 'Europa League',    'League Phase MD2', 'UEL · 2026/27', false, [200, 480, 1150], [14, 8, 5]),
  _mf('intl-ran-uel-2', 'RAN', 'UEL Home - Game 2',               null,  'TBC', '21:00', 'Europa League',    'League Phase MD5', 'UEL · 2026/27', false, [200, 480, 1150], [14, 8, 5]),

  /* ── Sporting CP ── */
  _mf('intl-scp-ppl-1', 'SCP', 'Benfica',           'BEN', 'TBC', '21:00', 'Primeira Liga',    'O Clássico',       'Primeira Liga · 2026/27', true,  [220, 560, 1400], [14, 8, 4]),
  _mf('intl-scp-ppl-2', 'SCP', 'Porto',             'POR', 'TBC', '18:00', 'Primeira Liga',    'Matchday TBC',     'Primeira Liga · 2026/27', false, [180, 460, 1150], [18,10, 5]),
  _mf('intl-scp-ucl-1', 'SCP', 'UCL Home - Game 1',               null,  'TBC', '21:00', 'Champions League', 'League Phase MD2', 'UCL · 2026/27', false, [240, 600, 1500], [14, 8, 4]),
  _mf('intl-scp-ucl-2', 'SCP', 'UCL Home - Game 2',               null,  'TBC', '21:00', 'Champions League', 'League Phase MD5', 'UCL · 2026/27', false, [240, 600, 1500], [14, 8, 4]),

  /* ── Benfica ── */
  _mf('intl-ben-ppl-1', 'BEN', 'Sporting CP',       'SCP', 'TBC', '21:00', 'Primeira Liga',    'O Clássico',       'Primeira Liga · 2026/27', true,  [240, 620, 1550], [14, 8, 4]),
  _mf('intl-ben-ppl-2', 'BEN', 'Porto',             'POR', 'TBC', '21:00', 'Primeira Liga',    'Matchday TBC',     'Primeira Liga · 2026/27', false, [200, 500, 1250], [16, 9, 5]),
  _mf('intl-ben-ucl-1', 'BEN', 'UCL Home - Game 1',               null,  'TBC', '21:00', 'Champions League', 'League Phase MD2', 'UCL · 2026/27', false, [260, 660, 1650], [14, 8, 4]),
  _mf('intl-ben-ucl-2', 'BEN', 'UCL Home - Game 2',               null,  'TBC', '21:00', 'Champions League', 'League Phase MD5', 'UCL · 2026/27', false, [260, 660, 1650], [14, 8, 4]),

  /* ── Al Nassr ── */
  _mf('intl-aln-spl-1', 'ALN', 'Al Hilal',          'ALH', 'TBC', '19:15', 'Saudi Pro League', 'Riyadh Derby',     'Saudi Pro League · 2026/27', true,  [440,1100, 3000], [18,10, 4]),
  _mf('intl-aln-spl-2', 'ALN', 'Al Ahli',           'ALI', 'TBC', '19:15', 'Saudi Pro League', 'Matchday TBC',     'Saudi Pro League · 2026/27', false, [360, 900, 2400], [20,10, 5]),
  _mf('intl-aln-spl-3', 'ALN', 'Al Ittihad',        'IHD', 'TBC', '19:15', 'Saudi Pro League', 'Matchday TBC',     'Saudi Pro League · 2026/27', false, [360, 900, 2400], [20,10, 5]),
  _mf('intl-aln-afc-1', 'ALN', 'AFC CL - Group Stage',               null,  'TBC', '19:00', 'AFC Champions League Elite', 'Group Stage', 'AFC CL · 2026/27', false, [400,1000, 2800], [14, 8, 4]),

  /* ── Al Hilal ── */
  _mf('intl-alh-spl-1', 'ALH', 'Al Nassr',          'ALN', 'TBC', '19:15', 'Saudi Pro League', 'Riyadh Derby',     'Saudi Pro League · 2026/27', true,  [480,1200, 3400], [16, 9, 4]),
  _mf('intl-alh-spl-2', 'ALH', 'Al Ahli',           'ALI', 'TBC', '19:15', 'Saudi Pro League', 'Matchday TBC',     'Saudi Pro League · 2026/27', false, [380, 950, 2600], [18,10, 4]),
  _mf('intl-alh-afc-1', 'ALH', 'AFC CL - Group Stage',               null,  'TBC', '19:00', 'AFC Champions League Elite', 'Group Stage', 'AFC CL · 2026/27', false, [440,1100, 3200], [14, 8, 4])

];

/* ─── PUBLIC API ─────────────────────────────────────── */
function _intlUpcoming(d) {
  if (!d || d === 'TBC') return true;
  return new Date(d) >= new Date(new Date().toDateString());
}

function getIntlFixtures() {
  return INTL_FIXTURES.filter(function(f) { return _intlUpcoming(f.date); });
}

function getFeaturedIntlFixtures() {
  return INTL_FIXTURES.filter(function(f) { return f.marquee && _intlUpcoming(f.date); });
}

function getIntlFixtureById(id) {
  return INTL_FIXTURES.filter(function(f) { return f.id === id; })[0] || null;
}

function getIntlFixturesByClub(short) {
  return INTL_FIXTURES.filter(function(f) { return f.homeShort === short && _intlUpcoming(f.date); });
}

function getIntlFixturesByCountry(country) {
  return INTL_FIXTURES.filter(function(f) { return f.country === country && _intlUpcoming(f.date); });
}


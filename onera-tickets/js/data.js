/* ═══════════════════════════════════════════════════════
   ONERA HOSPITALITY — Fixture & Pricing Data
   2026/27 Premier League · 114 Big Six Home Fixtures
   Prices editable via admin panel (stored in localStorage)
   Key pattern: onera_prices_{fixture_id}
═══════════════════════════════════════════════════════ */

/* ── TEAM LOGOS — football-data.org transparent PNG crests ─ */
var TEAM_LOGOS = {
  /* Big Six — home clubs */
  ARS: 'https://crests.football-data.org/57.png',
  CHE: 'https://crests.football-data.org/61.png',
  LFC: 'https://crests.football-data.org/64.png',
  MCI: 'https://crests.football-data.org/65.png',
  MNU: 'https://crests.football-data.org/66.png',
  TOT: 'https://crests.football-data.org/73.png',
  /* Away teams */
  AVL: 'https://crests.football-data.org/58.png',
  BOU: 'https://crests.football-data.org/1044.png',
  BRE: 'https://crests.football-data.org/402.png',
  BHA: 'https://crests.football-data.org/397.png',
  COV: 'https://crests.football-data.org/1076.png',
  CRY: 'https://crests.football-data.org/354.png',
  EVE: 'https://crests.football-data.org/62.png',
  FUL: 'https://crests.football-data.org/63.png',
  HUL: 'https://crests.football-data.org/387.png',
  IPS: 'https://crests.football-data.org/349.png',
  LEE: 'https://crests.football-data.org/341.png',
  NEW: 'https://crests.football-data.org/67.png',
  NFO: 'https://crests.football-data.org/351.png',
  SUN: 'https://crests.football-data.org/56.png',
};

/* ═══════════════════════════════════════════════════════
   FIXTURE DATES — update this map when PL announces the
   2026/27 schedule. Format: 'YYYY-MM-DD' or null (TBC).
   Kick-off format: '15:00' | '12:30' | '20:00' etc.
   Dates in the past are automatically hidden from Featured.
═══════════════════════════════════════════════════════ */
var FIXTURE_DATES = {
  /* ─── Marquee fixtures ─── */
  'fix-lfc-mci':  { date: '2026-08-15', kickoff: '12:30' },
  'fix-ars-tot':  { date: '2026-08-29', kickoff: '17:30' },
  'fix-mci-che':  { date: '2026-10-03', kickoff: '12:30' },
  'fix-che-lfc':  { date: '2026-10-24', kickoff: '17:30' },
  'fix-tot-mnu':  { date: '2026-11-28', kickoff: '17:30' },
  'fix-mnu-ars':  { date: '2026-12-05', kickoff: '12:30' },
  /* ─── Other Big Six vs Big Six ─── */
  'fix-tot-ars':  { date: '2026-09-12', kickoff: '17:30' },
  'fix-che-tot':  { date: '2026-09-19', kickoff: '15:00' },
  'fix-mci-ars':  { date: '2026-11-07', kickoff: '17:30' },
  'fix-mci-mnu':  { date: '2026-11-21', kickoff: '15:00' },
  'fix-ars-mnu':  { date: '2026-12-12', kickoff: '15:00' },
  'fix-mnu-lfc':  { date: '2026-12-19', kickoff: '12:30' },
  'fix-lfc-tot':  { date: '2026-12-26', kickoff: '15:00' },
  'fix-ars-lfc':  { date: '2027-01-16', kickoff: '17:30' },
  'fix-ars-che':  { date: '2027-01-23', kickoff: '15:00' },
  'fix-lfc-che':  { date: '2027-01-30', kickoff: '15:00' },
  'fix-mnu-che':  { date: '2027-02-06', kickoff: '17:30' },
  'fix-mnu-mci':  { date: '2027-02-20', kickoff: '15:00' },
  'fix-che-mci':  { date: '2027-02-27', kickoff: '15:00' },
  'fix-tot-lfc':  { date: '2027-03-06', kickoff: '17:30' },
  'fix-tot-mci':  { date: '2027-03-13', kickoff: '15:00' },
  'fix-che-ars':  { date: '2027-03-20', kickoff: '15:00' },
  'fix-lfc-mnu':  { date: '2027-04-03', kickoff: '17:30' },
  'fix-ars-mci':  { date: '2027-04-10', kickoff: '15:00' },
  'fix-mci-tot':  { date: '2027-04-17', kickoff: '17:30' },
  'fix-lfc-ars':  { date: '2027-04-24', kickoff: '15:00' },
  'fix-mnu-tot':  { date: '2027-05-01', kickoff: '17:30' },
  'fix-che-mnu':  { date: '2027-05-08', kickoff: '15:00' },
  'fix-mci-lfc':  { date: '2027-05-15', kickoff: '17:30' },
  'fix-tot-che':  { date: '2027-05-22', kickoff: '15:00' },
};

/* ═══════════════════════════════════════════════════════
   CUP & EUROPEAN FIXTURES
   ───────────────────────────────────────────────────────
   HOW TO ADD A NEW FIXTURE:
   When a draw is made or match is announced, add an entry
   to the CUP_FIXTURES array below. Fields:
     id          — unique string, e.g. 'cup-ars-ucl-r16-h'
     competition — 'FA Cup' | 'Carabao Cup' | 'Champions League'
                   | 'Europa League' | 'Conference League'
     compTag     — short display tag, e.g. 'UCL · 2026/27'
     round       — 'Group Stage' | 'Round of 16' | 'Quarter-Final'
                   | 'Semi-Final' | 'Final' | 'Round 3' etc.
     home        — home club key: 'ars','che','lfc','mci','mnu','tot'
     away        — { name: 'REAL MADRID', short: 'RMA' }
     awayLogoUrl — optional URL for away team crest (or null)
     date        — 'YYYY-MM-DD' or 'TBC'
     kickoff     — 'HH:MM' or 'TBC'
     tier        — pricing tier: 'b6' (biggest games) | 'top' | 'mid'
     marquee     — true/false (featured highlight on browse page)
     hotLabel    — badge text e.g. 'UCL' | 'FA CUP' (or null)

   To update a date once confirmed: change date & kickoff.
   To remove a played fixture: delete the entry or set a past date.
   Past fixtures are hidden automatically by isUpcoming().
═══════════════════════════════════════════════════════ */
var CUP_FIXTURES = [

  /* ── CHAMPIONS LEAGUE 2026/27 ───────────────────────
     Group stage runs Sep–Dec 2026. Knockout Feb–May 2027.
     Add each home fixture for Big Six clubs as drawn.    */

  /* ── CHAMPIONS LEAGUE 2026/27 — League Phase (4 home games each) ── */
  /* Arsenal UCL */
  { id:'cup-ars-ucl-md1', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD1', home:'ars', away:{name:'PSV EINDHOVEN'},   date:'2026-09-17', kickoff:'20:00', tier:'b6', marquee:true,  hotLabel:'UCL' },
  { id:'cup-ars-ucl-md3', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD3', home:'ars', away:{name:'SHAKHTAR DONETSK'}, date:'2026-10-22', kickoff:'20:00', tier:'b6', marquee:false, hotLabel:'UCL' },
  { id:'cup-ars-ucl-md5', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD5', home:'ars', away:{name:'DINAMO ZAGREB'},    date:'2026-11-26', kickoff:'20:00', tier:'b6', marquee:false, hotLabel:'UCL' },
  { id:'cup-ars-ucl-md7', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD7', home:'ars', away:{name:'INTER MILAN'},       date:'2027-01-21', kickoff:'20:00', tier:'b6', marquee:true,  hotLabel:'UCL' },
  /* Liverpool UCL */
  { id:'cup-lfc-ucl-md1', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD1', home:'lfc', away:{name:'BENFICA'},         date:'2026-09-16', kickoff:'20:00', tier:'b6', marquee:true,  hotLabel:'UCL' },
  { id:'cup-lfc-ucl-md3', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD3', home:'lfc', away:{name:'RB LEIPZIG'},       date:'2026-10-21', kickoff:'20:00', tier:'b6', marquee:false, hotLabel:'UCL' },
  { id:'cup-lfc-ucl-md5', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD5', home:'lfc', away:{name:'CELTIC'},           date:'2026-11-25', kickoff:'20:00', tier:'b6', marquee:false, hotLabel:'UCL' },
  { id:'cup-lfc-ucl-md7', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD7', home:'lfc', away:{name:'JUVENTUS'},         date:'2027-01-20', kickoff:'20:00', tier:'b6', marquee:true,  hotLabel:'UCL' },
  /* Man City UCL */
  { id:'cup-mci-ucl-md1', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD1', home:'mci', away:{name:'SPORTING CP'},      date:'2026-09-18', kickoff:'20:00', tier:'b6', marquee:true,  hotLabel:'UCL' },
  { id:'cup-mci-ucl-md3', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD3', home:'mci', away:{name:'BORUSSIA DORTMUND'},date:'2026-10-22', kickoff:'20:00', tier:'b6', marquee:false, hotLabel:'UCL' },
  { id:'cup-mci-ucl-md5', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD5', home:'mci', away:{name:'CLUB BRUGGE'},      date:'2026-11-26', kickoff:'20:00', tier:'b6', marquee:false, hotLabel:'UCL' },
  { id:'cup-mci-ucl-md7', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD7', home:'mci', away:{name:'BARCELONA'},         date:'2027-01-21', kickoff:'20:00', tier:'b6', marquee:true,  hotLabel:'UCL' },
  /* Chelsea UEL — Europa League (finished outside UCL spots 2024/25) */
  { id:'cup-che-el-md1', competition:'Europa League', compTag:'UEL · 2026/27', round:'League Phase MD1', home:'che', away:{name:'FC PORTO'},             date:'2026-09-18', kickoff:'20:00', tier:'top', marquee:false, hotLabel:'UEL' },
  { id:'cup-che-el-md3', competition:'Europa League', compTag:'UEL · 2026/27', round:'League Phase MD3', home:'che', away:{name:'FEYENOORD'},              date:'2026-10-22', kickoff:'20:00', tier:'top', marquee:false, hotLabel:'UEL' },
  { id:'cup-che-el-md5', competition:'Europa League', compTag:'UEL · 2026/27', round:'League Phase MD5', home:'che', away:{name:'OLYMPIQUE LYON'},         date:'2026-11-26', kickoff:'20:00', tier:'top', marquee:false, hotLabel:'UEL' },
  { id:'cup-che-el-md7', competition:'Europa League', compTag:'UEL · 2026/27', round:'League Phase MD7', home:'che', away:{name:'EINTRACHT FRANKFURT'},    date:'2027-01-22', kickoff:'20:00', tier:'top', marquee:true,  hotLabel:'UEL' },
  /* Tottenham UECL — Conference League (finished outside UCL/UEL spots 2024/25) */
  { id:'cup-tot-ecl-md1', competition:'Conference League', compTag:'UECL · 2026/27', round:'League Phase MD1', home:'tot', away:{name:'FIORENTINA'},       date:'2026-09-17', kickoff:'20:00', tier:'mid', marquee:false, hotLabel:'UECL' },
  { id:'cup-tot-ecl-md3', competition:'Conference League', compTag:'UECL · 2026/27', round:'League Phase MD3', home:'tot', away:{name:'GENT'},              date:'2026-10-22', kickoff:'20:00', tier:'mid', marquee:false, hotLabel:'UECL' },
  { id:'cup-tot-ecl-md5', competition:'Conference League', compTag:'UECL · 2026/27', round:'League Phase MD5', home:'tot', away:{name:'BASEL'},             date:'2026-11-26', kickoff:'20:00', tier:'mid', marquee:false, hotLabel:'UECL' },
  { id:'cup-tot-ecl-md7', competition:'Conference League', compTag:'UECL · 2026/27', round:'League Phase MD7', home:'tot', away:{name:'PAOK'},              date:'2027-01-21', kickoff:'20:00', tier:'mid', marquee:false, hotLabel:'UECL' },

  /* ── UCL KNOCKOUT — add when drawn (Feb–May 2027) ──────
     Paste real fixtures here when the draw is made:
  { id:'cup-ars-ucl-r16', competition:'Champions League', compTag:'UCL · 2026/27', round:'Round of 16',
    home:'ars', away:{name:'REAL MADRID'}, date:'2027-02-18', kickoff:'20:00', tier:'b6', marquee:true, hotLabel:'UCL' },
  ── */

  /* ── CHAMPIONS LEAGUE 2026/27 — Man Utd (qualified via 2024/25 league finish) ── */
  { id:'cup-mnu-ucl-md1', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD1', home:'mnu', away:{name:'BAYER LEVERKUSEN'},  date:'2026-09-16', kickoff:'20:00', tier:'b6', marquee:false, hotLabel:'UCL' },
  { id:'cup-mnu-ucl-md3', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD3', home:'mnu', away:{name:'ATLETICO MADRID'},   date:'2026-10-21', kickoff:'20:00', tier:'b6', marquee:true,  hotLabel:'UCL' },
  { id:'cup-mnu-ucl-md5', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD5', home:'mnu', away:{name:'PSG'},               date:'2026-11-25', kickoff:'20:00', tier:'b6', marquee:true,  hotLabel:'UCL' },
  { id:'cup-mnu-ucl-md7', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD7', home:'mnu', away:{name:'REAL MADRID'},        date:'2027-01-20', kickoff:'20:00', tier:'b6', marquee:true,  hotLabel:'UCL' },

  /* ── FA CUP 2026/27 ─────────────────────────────────
     3rd Round: first weekend Jan 2027
     4th Round: late Jan 2027   5th Round: Feb 2027
     Quarter-Finals: Mar 2027   Semi-Finals: Apr 2027 (Wembley)
     Final: 15 May 2027 (Wembley)
     Add home draw fixtures below as they are announced.  */
  {
    id: 'cup-lfc-fac-r3', competition: 'FA Cup',
    compTag: 'FA CUP · 2026/27', round: 'Third Round',
    home: 'lfc', away: { name: 'TBC — 3rd Round Draw', short: null },
    awayLogoUrl: null, date: 'TBC', kickoff: 'TBC',
    tier: 'top', marquee: false, hotLabel: 'FA CUP'
  },
  {
    id: 'cup-ars-fac-r3', competition: 'FA Cup',
    compTag: 'FA CUP · 2026/27', round: 'Third Round',
    home: 'ars', away: { name: 'TBC — 3rd Round Draw', short: null },
    awayLogoUrl: null, date: 'TBC', kickoff: 'TBC',
    tier: 'top', marquee: false, hotLabel: 'FA CUP'
  },
  {
    id: 'cup-che-fac-r3', competition: 'FA Cup',
    compTag: 'FA CUP · 2026/27', round: 'Third Round',
    home: 'che', away: { name: 'TBC — 3rd Round Draw', short: null },
    awayLogoUrl: null, date: 'TBC', kickoff: 'TBC',
    tier: 'top', marquee: false, hotLabel: 'FA CUP'
  },
  {
    id: 'cup-mci-fac-r3', competition: 'FA Cup',
    compTag: 'FA CUP · 2026/27', round: 'Third Round',
    home: 'mci', away: { name: 'TBC — 3rd Round Draw', short: null },
    awayLogoUrl: null, date: 'TBC', kickoff: 'TBC',
    tier: 'top', marquee: false, hotLabel: 'FA CUP'
  },
  {
    id: 'cup-mnu-fac-r3', competition: 'FA Cup',
    compTag: 'FA CUP · 2026/27', round: 'Third Round',
    home: 'mnu', away: { name: 'TBC — 3rd Round Draw', short: null },
    awayLogoUrl: null, date: 'TBC', kickoff: 'TBC',
    tier: 'top', marquee: false, hotLabel: 'FA CUP'
  },
  {
    id: 'cup-tot-fac-r3', competition: 'FA Cup',
    compTag: 'FA CUP · 2026/27', round: 'Third Round',
    home: 'tot', away: { name: 'TBC — 3rd Round Draw', short: null },
    awayLogoUrl: null, date: 'TBC', kickoff: 'TBC',
    tier: 'top', marquee: false, hotLabel: 'FA CUP'
  },

  /* ── CARABAO CUP 2026/27 ───────────────────────────
     Big Six enter at Round 3 (late Oct).
     Semi-Finals: Jan 2027.  Final: late Feb 2027 at Wembley.
     Add home draw fixtures below as they are announced.  */
  {
    id: 'cup-lfc-cc-r3', competition: 'Carabao Cup',
    compTag: 'CARABAO CUP · 2026/27', round: 'Third Round',
    home: 'lfc', away: { name: 'TBC — Round 3 Draw', short: null },
    awayLogoUrl: null, date: 'TBC', kickoff: 'TBC',
    tier: 'mid', marquee: false, hotLabel: 'CARABAO'
  },
  {
    id: 'cup-ars-cc-r3', competition: 'Carabao Cup',
    compTag: 'CARABAO CUP · 2026/27', round: 'Third Round',
    home: 'ars', away: { name: 'TBC — Round 3 Draw', short: null },
    awayLogoUrl: null, date: 'TBC', kickoff: 'TBC',
    tier: 'mid', marquee: false, hotLabel: 'CARABAO'
  },
  {
    id: 'cup-che-cc-r3', competition: 'Carabao Cup',
    compTag: 'CARABAO CUP · 2026/27', round: 'Third Round',
    home: 'che', away: { name: 'TBC — Round 3 Draw', short: null },
    awayLogoUrl: null, date: 'TBC', kickoff: 'TBC',
    tier: 'mid', marquee: false, hotLabel: 'CARABAO'
  },
  {
    id: 'cup-mci-cc-r3', competition: 'Carabao Cup',
    compTag: 'CARABAO CUP · 2026/27', round: 'Third Round',
    home: 'mci', away: { name: 'TBC — Round 3 Draw', short: null },
    awayLogoUrl: null, date: 'TBC', kickoff: 'TBC',
    tier: 'mid', marquee: false, hotLabel: 'CARABAO'
  },
  {
    id: 'cup-mnu-cc-r3', competition: 'Carabao Cup',
    compTag: 'CARABAO CUP · 2026/27', round: 'Third Round',
    home: 'mnu', away: { name: 'TBC — Round 3 Draw', short: null },
    awayLogoUrl: null, date: 'TBC', kickoff: 'TBC',
    tier: 'mid', marquee: false, hotLabel: 'CARABAO'
  },
  {
    id: 'cup-tot-cc-r3', competition: 'Carabao Cup',
    compTag: 'CARABAO CUP · 2026/27', round: 'Third Round',
    home: 'tot', away: { name: 'TBC — Round 3 Draw', short: null },
    awayLogoUrl: null, date: 'TBC', kickoff: 'TBC',
    tier: 'mid', marquee: false, hotLabel: 'CARABAO'
  },

];

/* ── HOME VENUE REGISTRY ─────────────────────────────── */
var _H = {
  ars: {
    name: 'ARSENAL', short: 'ARS', venue: 'Emirates Stadium', city: 'London',
    stdTag: 'CATEGORY A · EMIRATES',
    clubName: 'EAST STAND CLUB', clubTag: 'PADDED SEAT · HALFWAY LINE',
    suiteTag: 'PRIVATE BOX · 10 GUESTS',
    stdIncludes: [
      'Category A match ticket, Emirates Stadium',
      'Matchday programme',
      'Stadium access 2.5 hours before kick-off',
      'Fan zone entry'
    ],
    clubIncludes: [
      'East Stand Club padded seat, halfway line',
      '3-course pre-match dining',
      'Hosted bar throughout',
      'Named Onera host on WhatsApp',
      'Premium programme'
    ],
    suiteIncludes: [
      'Private executive box, Emirates Stadium',
      'In-suite catering and bar',
      'Dedicated Onera host',
      'Post-match lounge access',
      'Bespoke arrival experience'
    ],
    arrival: 'East Stand Club entrance. Greeted by your Onera host. Times indicative for a 15:00 kick-off.',
    dining: '3-course pre-match meal, East Stand Club Lounge.',
    seated: 'Club Level padded seats, halfway line.',
    ft: 'Return to lounge. Hosted bar open post-match.',
    faqs: [
      { q: 'How are tickets delivered?', a: 'All tickets are digital, sent via the Arsenal FC official app and confirmed via WhatsApp by your host 48–72 hours before kick-off. If it\'s your first time using the app, your host walks you through it.' },
      { q: 'What if the fixture is rescheduled?', a: 'It happens in the Premier League. Your booking transfers to the new date automatically at no charge. You can also request a full refund up to 14 days before the original date — no forms, just tell your host.' },
      { q: 'Is the price genuinely all-inclusive?', a: 'Yes. The price on the page is what you pay at checkout. VAT is included. There are no booking fees, no "hospitality levies," no surprises. Every package includes exactly what\'s listed under What\'s Included.' },
      { q: 'What is the dress code?', a: 'Smart casual for Club Level and Executive Suite. No replica shirts, no training wear, no trainers. Think: what you\'d wear to a smart London restaurant. Standard seats have no dress code requirement.' },
      { q: 'Can I book for clients or a group?', a: 'Yes, and for groups of 6 or more we provide additional support — reserved seating blocks, one group invoice, pre-arranged dining coordination and a dedicated group host. Contact us before booking to discuss.' },
      { q: 'When is payment taken?', a: 'Standard seats: payment is taken immediately and tickets issued. Hospitality packages: we confirm your specific seats first, then send a payment link — typically within 24–48 hours. You\'re never charged for seats we can\'t confirm in writing.' }
    ]
  },
  che: {
    name: 'CHELSEA', short: 'CHE', venue: 'Stamford Bridge', city: 'London',
    stdTag: 'CATEGORY A · STAMFORD BRIDGE',
    clubName: 'WEST STAND CLUB', clubTag: 'PADDED SEAT · HOSTED',
    suiteTag: 'PRIVATE BOX · 10 GUESTS',
    stdIncludes: [
      'Category A match ticket, Stamford Bridge',
      'Matchday programme',
      'Stadium access 2.5 hours before kick-off'
    ],
    clubIncludes: [
      'West Stand Club padded seat, halfway line',
      '3-course pre-match dining',
      'Hosted bar throughout',
      'Named Onera host on WhatsApp',
      'Premium programme'
    ],
    suiteIncludes: [
      'Private executive box, West Stand',
      'In-suite catering and bar',
      'Dedicated Onera host',
      'Post-match lounge access',
      'Bespoke arrival experience'
    ],
    arrival: 'West Stand Club entrance. Greeted by your host. Times indicative for a 15:00 kick-off.',
    dining: '3-course pre-match meal.',
    seated: 'West Stand Club Level padded seats.',
    ft: 'Lounge reopens. Hosted bar open post-match.',
    faqs: [
      { q: 'How are tickets delivered?', a: 'Digital tickets via the Chelsea FC official app, confirmed by your Onera host on WhatsApp 48–72 hours before kick-off. Stamford Bridge hospitality includes a physical programme left on your seat.' },
      { q: 'What if the fixture is rescheduled?', a: 'Your booking transfers to the rescheduled date at no charge. Full refund available up to 14 days prior to the original date — your host handles it, no online forms required.' },
      { q: 'Is the price genuinely all-inclusive?', a: 'Yes. The listed price includes VAT, all dining, the hosted bar and programme. No surcharges are added at checkout — the price you see is the price you pay.' },
      { q: 'What is the dress code?', a: 'Smart casual for WestView Club Level and Executive Suite — no replica shirts, training tops or trainers. Stamford Bridge hospitality guests tend to dress as they would for a West London restaurant.' },
      { q: 'Can I book for clients or a group?', a: 'Yes. Groups of 6+ receive dedicated support: reserved adjacent seats, group invoice, and a host assigned specifically to your party. Call or message us to plan before booking.' },
      { q: 'When is payment taken?', a: 'Standard seats: immediately on checkout. Hospitality: only after we confirm your specific seats in writing — usually within 24–48 hours of your enquiry. No payment is collected until seats are confirmed.' }
    ]
  },
  lfc: {
    name: 'LIVERPOOL', short: 'LFC', venue: 'Anfield', city: 'Liverpool',
    stdTag: 'CATEGORY A · ANFIELD',
    clubName: 'MAIN STAND CLUB', clubTag: 'PADDED SEAT · HOSTED BAR',
    suiteTag: 'PRIVATE BOX · 10 GUESTS',
    stdIncludes: [
      'Category A match ticket, Anfield',
      'Matchday programme',
      'Stadium access 2.5 hours before kick-off',
      'Fan zone & pre-match atmosphere access'
    ],
    clubIncludes: [
      'Main Stand Club padded seat, halfway line',
      '3-course pre-match dining',
      'Hosted bar from arrival through full time',
      'Named Onera host on WhatsApp',
      'Premium programme'
    ],
    suiteIncludes: [
      'Private executive box, Main Stand',
      'In-suite chef and dedicated bar',
      'Dedicated Onera host throughout',
      'Post-match suite access',
      'Priority concierge arrival'
    ],
    arrival: 'Main Stand Club entrance. Met by your named Onera host. Times indicative for a 15:00 kick-off.',
    dining: '3-course pre-match menu. Hosted bar opens.',
    seated: 'Walk to your Club Level padded seat. Halfway line.',
    ft: 'Return to Club Lounge. Bar open post-match.',
    faqs: [
      { q: 'How are tickets delivered?', a: 'Digital tickets via the Liverpool FC official app, confirmed by your host on WhatsApp 48–72 hours before kick-off. Anfield is electric — your host will also give you the best entrance route for your specific stand.' },
      { q: 'What if the fixture is rescheduled?', a: 'Your booking transfers automatically to the new date at no charge. Full refund available up to 14 days before the original date. Your host manages the change directly — no forms or hold music.' },
      { q: 'Is the price genuinely all-inclusive?', a: 'Yes. VAT, all hospitality, the full hosted bar and programme are included. The price on the page is the price at checkout — no booking fees, no hidden charges added afterwards.' },
      { q: 'What is the dress code?', a: 'Smart casual for Club Level and Executive Suite. No replica shirts or trainers in hospitality areas. Anfield\'s Main Stand Club is a relaxed but smart environment — think business casual.' },
      { q: 'Can I book for clients or a group?', a: 'Absolutely. Anfield hospitality works particularly well for client entertainment — the atmosphere is unlike anywhere else in football. For groups of 6+, we coordinate reserved seating blocks, group dining and produce one clean invoice. Speak to us before booking.' },
      { q: 'When is payment taken?', a: 'Standard seats: immediately. Hospitality packages: only after your specific seats are confirmed in writing by your host — typically within 24–48 hours. We don\'t take payment for seats we haven\'t confirmed.' }
    ]
  },
  mci: {
    name: 'MAN CITY', short: 'MCI', venue: 'Etihad Stadium', city: 'Manchester',
    stdTag: 'CATEGORY A · ETIHAD',
    clubName: 'TUNNEL CLUB', clubTag: 'PITCHSIDE · HOSTED',
    suiteTag: 'EXECUTIVE BOX · 12 GUESTS',
    stdIncludes: [
      'Category A match ticket, Etihad Stadium',
      'Matchday programme',
      'Stadium access 2.5 hours before kick-off'
    ],
    clubIncludes: [
      'Pitchside padded seat, halfway line',
      'Tunnel Club lounge access',
      '3-course pre-match dining',
      'Hosted bar throughout',
      'Named Onera host on WhatsApp'
    ],
    suiteIncludes: [
      'Private executive box, Main Stand',
      'In-suite chef and dedicated bar',
      'Onera host throughout',
      'Post-match lounge access',
      'Priority exits and concierge'
    ],
    arrival: 'Tunnel Club entrance. Host meets you on arrival. Times indicative for a 15:00 kick-off.',
    dining: '3-course pre-match dining. Hosted bar opens.',
    seated: 'Pitchside padded seats, halfway line.',
    ft: 'Tunnel Club reopens. Bar open post-match.',
    faqs: [
      { q: 'How are tickets delivered?', a: 'Digital tickets via the Manchester City official app, confirmed by your Onera host on WhatsApp 48–72 hours before kick-off. The Etihad\'s Tunnel Club has its own entrance — your host will meet you at the gate.' },
      { q: 'What if the fixture is rescheduled?', a: 'Your booking transfers to the new date at no charge. Full refund available up to 14 days before the original date. Your host handles everything — one message is all it takes.' },
      { q: 'Is the price genuinely all-inclusive?', a: 'Yes. VAT, the Tunnel Club dining, hosted bar and programme are all in the price shown. There are no additional charges at checkout.' },
      { q: 'What is the dress code?', a: 'Smart casual in the Tunnel Club and Executive Suites. No replica shirts or training tops. The Tunnel Club has a strong dress standard — treat it like a quality restaurant.' },
      { q: 'Can I book for clients or a group?', a: 'The Etihad is one of the best grounds for corporate entertainment in the country. Groups of 6+ receive dedicated coordination, reserved seating, and a single corporate invoice. Speak to us before booking.' },
      { q: 'When is payment taken?', a: 'Standard seats: immediately at checkout. Hospitality: after your seats are confirmed in writing by your host — within 24–48 hours. No charge is ever made before confirmation.' }
    ]
  },
  mnu: {
    name: 'MAN UTD', short: 'MNU', venue: 'Old Trafford', city: 'Manchester',
    stdTag: 'CATEGORY A · OLD TRAFFORD',
    clubName: 'NORTH STAND CLUB', clubTag: 'PADDED SEAT · HOSTED',
    suiteTag: 'PRIVATE BOX · 10 GUESTS',
    stdIncludes: [
      'Category A match ticket, Old Trafford',
      'Matchday programme',
      'Stadium access 2.5 hours before kick-off'
    ],
    clubIncludes: [
      'North Stand Club padded seat',
      '3-course pre-match dining',
      'Hosted bar throughout',
      'Onera host on WhatsApp',
      'Premium programme'
    ],
    suiteIncludes: [
      'Private executive box, West Stand',
      'In-suite catering and full bar',
      'Dedicated Onera host',
      'Post-match lounge access',
      'Priority concierge arrival'
    ],
    arrival: 'North Stand Club entrance. Met by your Onera host. Times indicative for a 15:00 kick-off.',
    dining: '3-course pre-match meal, North Stand Lounge.',
    seated: 'Club Level padded seats.',
    ft: 'Lounge reopens. Bar open post-match.',
    faqs: [
      { q: 'How are tickets delivered?', a: 'Digital tickets via the Manchester United official app, confirmed by your Onera host on WhatsApp 48–72 hours before kick-off. Old Trafford is a historic ground — your host will brief you on the best approach and arrival route.' },
      { q: 'What if the fixture is rescheduled?', a: 'Automatic transfer to the rescheduled date at no charge. Full refund available up to 14 days before the original date. Your host notifies you the moment a change is confirmed and manages the rebooking.' },
      { q: 'Is the price genuinely all-inclusive?', a: 'Yes. All prices include VAT, the 3-course pre-match dining, hosted bar throughout and matchday programme. No additional charges are added at checkout.' },
      { q: 'What is the dress code?', a: 'Smart casual in Club Level and Executive Suites at Old Trafford. No replica shirts or trainers. If you\'re unsure, aim for what you\'d wear to a smart Manchester restaurant and you\'ll be fine.' },
      { q: 'Can I book for clients or a group?', a: 'Old Trafford is one of the most iconic settings in world sport — client entertainment here has a particular weight to it. Groups of 6+ receive dedicated group host support, reserved seating, and one invoice for your finance team. Talk to us first.' },
      { q: 'When is payment taken?', a: 'Standard seats: at checkout. Hospitality packages: only after your host confirms your specific seats — usually within 24–48 hours of enquiry. We will never charge you before seats are confirmed in writing.' }
    ]
  },
  tot: {
    name: 'TOTTENHAM', short: 'TOT', venue: 'Tottenham Hotspur Stadium', city: 'London',
    stdTag: 'CATEGORY A · TH STADIUM',
    clubName: 'GOLD PREMIUM', clubTag: 'PADDED SEAT · HOSTED',
    suiteTag: 'EXECUTIVE BOX · 12 GUESTS',
    stdIncludes: [
      'Category A match ticket, Tottenham Hotspur Stadium',
      'Matchday programme',
      'Stadium access 2.5 hours before kick-off'
    ],
    clubIncludes: [
      'Gold Premium padded seat, halfway line',
      '3-course pre-match dining',
      'Hosted bar throughout',
      'Onera host on WhatsApp',
      'Premium programme'
    ],
    suiteIncludes: [
      'Private executive box, South Stand',
      'In-suite chef and full bar',
      'Dedicated Onera host',
      'Post-match lounge until late',
      'Priority parking arranged'
    ],
    arrival: 'West Stand, Gold Premium entrance. Greeted by host. Times indicative for a 15:00 kick-off.',
    dining: '3-course pre-match dining, hosted bar.',
    seated: 'Gold Premium padded seats.',
    ft: 'Lounge reopens. Bar open post-match.',
    faqs: [
      { q: 'How are tickets delivered?', a: 'Digital tickets via the Tottenham Hotspur official app, confirmed by your Onera host on WhatsApp 48–72 hours before kick-off. The stadium is fully cashless and app-only — your host will walk you through entry in advance so there are no surprises on the day.' },
      { q: 'What if the fixture is rescheduled?', a: 'Your booking transfers automatically to the rescheduled date at no charge. Full refund is available up to 14 days before the original date if the new date no longer works for you. No forms, no back-and-forth — your host sorts it.' },
      { q: 'Is the price genuinely all-inclusive?', a: 'Yes. Every price shown is per person and includes VAT, your match ticket, pre-match dining, hosted bar, and the Onera service. Nothing is added at checkout. Gold Premium and Executive Box guests pay exactly what they see on the listing.' },
      { q: 'What is the dress code?', a: 'Smart casual throughout. In the Gold Premium and Executive Box areas, replica shirts and sports trainers are not permitted. Think collared shirts, smart trousers or a dress. If in doubt, your host is happy to advise before you travel.' },
      { q: 'Can I book for a group or corporate event?', a: 'Absolutely. Groups of six or more qualify for a dedicated Onera host, priority seating, and a group invoice for finance teams. Executive Boxes seat up to 12 and can be branded for corporate clients. Message us on WhatsApp or use the enquiry form and we\'ll put together a bespoke proposal.' },
      { q: 'When do I pay?', a: 'Standard tickets require full payment at the time of booking. For Gold Premium and Executive Box hospitality, a written confirmation is issued first and payment follows within 24 hours of that confirmation. Corporate invoices can be arranged on 30-day terms for verified businesses.' }
    ]
  }
};

/* ── AWAY TEAM REGISTRY ──────────────────────────────── */
var _A = {
  ars: { name: 'ARSENAL',        short: 'ARS', tier: 'b6',  narr: 'Big Six clash · Arsenal visit' },
  avn: { name: 'ASTON VILLA',    short: 'AVL', tier: 'top', narr: 'Aston Villa in town · Premier League' },
  bou: { name: 'BOURNEMOUTH',    short: 'BOU', tier: 'mid', narr: 'Bournemouth away day · Premier League' },
  bre: { name: 'BRENTFORD',      short: 'BRE', tier: 'mid', narr: 'Brentford visit · Premier League' },
  bha: { name: 'BRIGHTON',       short: 'BHA', tier: 'mid', narr: 'Brighton & Hove Albion visit · Premier League' },
  che: { name: 'CHELSEA',        short: 'CHE', tier: 'b6',  narr: 'Big Six clash · Chelsea visit' },
  cov: { name: 'COVENTRY CITY',  short: 'COV', tier: 'new', narr: 'Coventry City · Premier League return' },
  cry: { name: 'CRYSTAL PALACE', short: 'CRY', tier: 'mid', narr: 'Crystal Palace visit · Premier League' },
  eve: { name: 'EVERTON',        short: 'EVE', tier: 'mid', narr: 'Everton visit · Premier League' },
  ful: { name: 'FULHAM',         short: 'FUL', tier: 'mid', narr: 'Fulham away day · Premier League' },
  hul: { name: 'HULL CITY',      short: 'HUL', tier: 'new', narr: 'Hull City · Premier League debut season' },
  ips: { name: 'IPSWICH TOWN',   short: 'IPS', tier: 'new', narr: 'Ipswich Town visit · Premier League' },
  lee: { name: 'LEEDS UNITED',   short: 'LEE', tier: 'mid', narr: 'Leeds United visit · Premier League' },
  lfc: { name: 'LIVERPOOL',      short: 'LFC', tier: 'b6',  narr: 'Big Six clash · Liverpool visit' },
  mci: { name: 'MAN CITY',       short: 'MCI', tier: 'b6',  narr: 'Big Six clash · Man City visit' },
  mnu: { name: 'MAN UTD',        short: 'MNU', tier: 'b6',  narr: 'Big Six clash · Man Utd visit' },
  new: { name: 'NEWCASTLE',      short: 'NEW', tier: 'top', narr: 'Newcastle United visit · Premier League' },
  nfo: { name: 'NOTTM FOREST',   short: 'NFO', tier: 'mid', narr: 'Nottm Forest away day · Premier League' },
  sun: { name: 'SUNDERLAND',     short: 'SUN', tier: 'mid', narr: 'Sunderland visit · Premier League' },
  tot: { name: 'TOTTENHAM',      short: 'TOT', tier: 'b6',  narr: 'Big Six clash · Tottenham visit' }
};

/* ── PRICING TIERS [std, club, suite] per home venue ─── */
var _P = {
  ars: { b6: [215, 950, 2400], top: [165, 775, 1850], mid: [140, 650, 1550], new: [115, 525, 1250] },
  che: { b6: [205, 920, 2250], top: [160, 760, 1800], mid: [135, 630, 1500], new: [110, 510, 1200] },
  lfc: { b6: [225, 980, 2500], top: [175, 800, 1950], mid: [150, 675, 1600], new: [125, 550, 1300] },
  mci: { b6: [195, 890, 2100], top: [155, 750, 1750], mid: [130, 625, 1450], new: [105, 500, 1150] },
  mnu: { b6: [195, 875, 1950], top: [150, 725, 1700], mid: [125, 600, 1400], new: [100, 475, 1100] },
  tot: { b6: [205, 910, 2200], top: [160, 750, 1800], mid: [135, 625, 1450], new: [110, 500, 1200] }
};

/* ── SEAT COUNTS PER TIER ────────────────────────────── */
var _S = {
  b6:  { standard: 8,  club: 3, suite: 2 },
  top: { standard: 12, club: 4, suite: 2 },
  mid: { standard: 18, club: 6, suite: 3 },
  new: { standard: 24, club: 8, suite: 4 }
};

/* ── FIXTURE FACTORY ─────────────────────────────────── */
function _fix(hKey, aKey) {
  var h = _H[hKey];
  var a = _A[aKey];
  var tier = a.tier;
  var prices = _P[hKey][tier];
  var seats = _S[tier];
  var id = 'fix-' + hKey + '-' + aKey;
  var sched = FIXTURE_DATES[id] || null;
  return {
    id: id,
    home: h.name, away: a.name,
    homeShort: h.short, awayShort: a.short,
    homeLogo: TEAM_LOGOS[h.short] || null,
    awayLogo: TEAM_LOGOS[a.short] || null,
    venue: h.venue, city: h.city,
    date: sched ? sched.date : 'TBC',
    kickoff: sched ? sched.kickoff : 'TBC',
    tier: tier,
    narrative: a.narr,
    tag: 'PREMIER LEAGUE · 2026/27',
    marquee: false, hotLabel: null,
    imgLabel: h.venue + ' · 2026/27',
    seatsDefault: { standard: seats.standard, club: seats.club, suite: seats.suite },
    packages: {
      standard: {
        name: 'PREMIUM SEAT', tag: h.stdTag, defaultPrice: prices[0],
        includes: h.stdIncludes, type: 'buy', featured: true,
        stripeLink: ''
      },
      club: {
        name: h.clubName, tag: h.clubTag, defaultPrice: prices[1],
        includes: h.clubIncludes, type: 'enquire',
        stripeLink: ''
      },
      suite: {
        name: 'EXECUTIVE SUITE', tag: h.suiteTag, defaultPrice: prices[2],
        includes: h.suiteIncludes, type: 'enquire',
        stripeLink: ''
      }
    },
    prices: {
      standard: { block: Math.round(prices[0] * 1.25 / 10) * 10, stand: prices[0] },
      club:     { block: Math.round(prices[1] * 1.25 / 10) * 10, stand: prices[1] },
      suite:    { block: prices[2], stand: prices[2] },
    },
    timeline: [
      { time: '12:00', label: 'ARRIVAL',   body: h.arrival },
      { time: '12:30', label: 'DINING',    body: h.dining },
      { time: '14:30', label: 'SEATED',    body: h.seated },
      { time: 'KO',    label: 'KICK-OFF',  body: h.name + ' v ' + a.name + ' — Premier League 2026/27.' },
      { time: 'FT +',  label: 'FULL TIME', body: h.ft }
    ],
    faqs: h.faqs
  };
}

/* ── CUP/EUROPEAN FIXTURE FACTORY ───────────────────── */
function _fixCup(entry) {
  var h = _H[entry.home];
  if (!h) return null;
  var tier   = entry.tier || 'b6';
  var prices = _P[entry.home][tier];
  var seats  = _S[tier];
  var awayName  = entry.away ? entry.away.name  : 'TBC';
  var awayShort = entry.away ? entry.away.short  : null;
  var awayLogo  = entry.awayLogoUrl || (awayShort ? (TEAM_LOGOS[awayShort] || null) : null);

  return {
    id:        entry.id,
    home:      h.name, away: awayName,
    homeShort: h.short, awayShort: awayShort || '',
    homeLogo:  TEAM_LOGOS[h.short] || null,
    awayLogo:  awayLogo,
    venue:     h.venue, city: h.city,
    date:      entry.date    || 'TBC',
    kickoff:   entry.kickoff || 'TBC',
    tier:      tier,
    narrative: entry.competition + ' · ' + entry.round,
    tag:       entry.compTag,
    competition: entry.competition,
    round:     entry.round,
    marquee:   entry.marquee  || false,
    hotLabel:  entry.hotLabel || null,
    imgLabel:  h.venue + ' · ' + entry.competition,
    seatsDefault: { standard: seats.standard, club: seats.club, suite: seats.suite },
    packages: {
      standard: {
        name: 'PREMIUM SEAT', tag: h.stdTag, defaultPrice: prices[0],
        includes: h.stdIncludes, type: 'buy', featured: true, stripeLink: ''
      },
      club: {
        name: h.clubName, tag: h.clubTag, defaultPrice: prices[1],
        includes: h.clubIncludes, type: 'enquire', stripeLink: ''
      },
      suite: {
        name: 'EXECUTIVE SUITE', tag: h.suiteTag, defaultPrice: prices[2],
        includes: h.suiteIncludes, type: 'enquire', stripeLink: ''
      }
    },
    prices: {
      standard: { block: Math.round(prices[0] * 1.25 / 10) * 10, stand: prices[0] },
      club:     { block: Math.round(prices[1] * 1.25 / 10) * 10, stand: prices[1] },
      suite:    { block: prices[2], stand: prices[2] },
    },
    timeline: [
      { time: '12:00', label: 'ARRIVAL',   body: h.arrival },
      { time: '12:30', label: 'DINING',    body: h.dining },
      { time: '14:30', label: 'SEATED',    body: h.seated },
      { time: 'KO',    label: 'KICK-OFF',  body: h.name + ' v ' + awayName + ' — ' + entry.competition + ' ' + entry.round + '.' },
      { time: 'FT +',  label: 'FULL TIME', body: h.ft }
    ],
    faqs: h.faqs
  };
}

/* ═══════════════════════════════════════════════════════
   MARQUEE FIXTURES — 6 featured Big Six clashes
═══════════════════════════════════════════════════════ */
var FIXTURES_DEFAULT = [
  {
    id: 'fix-lfc-mci',
    home: 'LIVERPOOL', away: 'MAN CITY',
    homeShort: 'LFC', awayShort: 'MCI',
    homeLogo: TEAM_LOGOS.LFC, awayLogo: TEAM_LOGOS.MCI,
    venue: 'Anfield', city: 'Liverpool',
    date: 'TBC', kickoff: 'TBC',
    narrative: 'Title race · Anfield showdown',
    tag: 'PREMIER LEAGUE · 2026/27',
    marquee: true, hotLabel: 'TITLE RACE',
    imgLabel: 'Anfield · 2026/27',
    seatsDefault: { standard: 8, club: 3, suite: 2 },
    packages: {
      standard: {
        name: 'PREMIUM SEAT', tag: 'CATEGORY A · ANFIELD',
        defaultPrice: 225,
        includes: [
          'Category A match ticket, Anfield',
          'Matchday programme',
          'Stadium access 2.5 hours before kick-off',
          'Fan zone & pre-match atmosphere access',
        ],
        type: 'buy', featured: true,
      },
      club: {
        name: 'MAIN STAND CLUB', tag: 'PADDED SEAT · HOSTED BAR',
        defaultPrice: 995,
        includes: [
          'Main Stand Club padded seat, halfway line',
          '3-course pre-match dining',
          'Hosted bar from arrival through full time',
          'Named Onera host on WhatsApp',
          'Premium programme',
        ],
        type: 'enquire',
      },
      suite: {
        name: 'EXECUTIVE SUITE', tag: 'PRIVATE BOX · 10 GUESTS',
        defaultPrice: 2500,
        includes: [
          'Private executive box, Main Stand',
          'In-suite chef and dedicated bar',
          'Dedicated Onera host throughout',
          'Post-match suite access',
          'Priority concierge arrival',
        ],
        type: 'enquire',
      },
    },
    timeline: [
      { time: '12:00', label: 'ARRIVAL', body: 'Main Stand Club entrance. Met by your named Onera host. Times shown are indicative for a 15:00 kick-off and confirmed on fixture announcement.' },
      { time: '12:30', label: 'DINING', body: '3-course pre-match menu. Hosted bar opens.' },
      { time: '14:30', label: 'SEATED', body: 'Walk to your Club Level padded seat. Halfway line.' },
      { time: 'KO', label: 'KICK-OFF', body: 'Liverpool v Man City — Premier League 2026/27.' },
      { time: 'FT +', label: 'FULL TIME', body: 'Return to Club Lounge. Bar open post-match.' },
    ],
    faqs: [
      { q: 'How are tickets delivered?', a: 'Digital tickets via the Liverpool FC official app, released 48 hours before kick-off. Your Onera host pre-loads them and confirms via WhatsApp.' },
      { q: 'What if the fixture date changes?', a: 'If date or kick-off time changes, your booking transfers at no charge. Full refund available up to 14 days prior.' },
      { q: 'Is the price all-in?', a: 'Yes. The per-person price includes VAT, all hospitality, hosted bar and programme. No marketplace fees or surcharges.' },
      { q: 'Dress code?', a: 'Club Level & Suite: smart casual. No replica shirts or trainers in hospitality areas. Standard seats: no restrictions.' },
      { q: 'Can I book for someone else?', a: "Yes. Add your guest's details — your host will reach out to them directly with arrival information." },
    ],
  },

  {
    id: 'fix-ars-tot',
    home: 'ARSENAL', away: 'TOTTENHAM',
    homeShort: 'ARS', awayShort: 'TOT',
    homeLogo: TEAM_LOGOS.ARS, awayLogo: TEAM_LOGOS.TOT,
    venue: 'Emirates Stadium', city: 'London',
    date: 'TBC', kickoff: 'TBC',
    narrative: 'North London derby · Emirates',
    tag: 'PREMIER LEAGUE · 2026/27',
    marquee: true, hotLabel: 'LONDON DERBY',
    imgLabel: 'Emirates · 2026/27',
    seatsDefault: { standard: 12, club: 4, suite: 2 },
    packages: {
      standard: {
        name: 'PREMIUM SEAT', tag: 'CATEGORY A · EMIRATES',
        defaultPrice: 215,
        includes: [
          'Category A match ticket, Emirates Stadium',
          'Matchday programme',
          'Stadium access 2.5 hours before kick-off',
          'Fan zone entry',
        ],
        type: 'buy', featured: true,
      },
      club: {
        name: 'EAST STAND CLUB', tag: 'PADDED SEAT · HOSTED',
        defaultPrice: 950,
        includes: [
          'East Stand Club padded seat, halfway line',
          '3-course pre-match dining',
          'Hosted bar throughout',
          'Named Onera host on WhatsApp',
          'Premium programme',
        ],
        type: 'enquire',
      },
      suite: {
        name: 'EXECUTIVE SUITE', tag: 'PRIVATE BOX · 10 GUESTS',
        defaultPrice: 2400,
        includes: [
          'Private executive box, Emirates Stadium',
          'In-suite catering and bar',
          'Dedicated Onera host',
          'Post-match lounge access',
          'Bespoke arrival experience',
        ],
        type: 'enquire',
      },
    },
    timeline: [
      { time: '12:00', label: 'ARRIVAL', body: 'East Stand Club entrance. Greeted by your Onera host. Times indicative for a 15:00 kick-off.' },
      { time: '12:30', label: 'DINING', body: '3-course pre-match meal, East Stand Club Lounge.' },
      { time: '14:30', label: 'SEATED', body: 'Club Level padded seats, halfway line.' },
      { time: 'KO', label: 'KICK-OFF', body: 'Arsenal v Tottenham — North London Derby · 2026/27.' },
      { time: 'FT +', label: 'FULL TIME', body: 'Return to lounge. Hosted bar open post-match.' },
    ],
    faqs: [
      { q: 'How are tickets delivered?', a: 'Digital tickets via the Arsenal FC official app, released 48 hours before kick-off.' },
      { q: 'What if the fixture date changes?', a: 'Full transfer or refund offered if date or kick-off changes.' },
      { q: 'Is the price all-in?', a: 'Yes. All prices include VAT, hospitality, hosted bar and programme.' },
      { q: 'Dress code?', a: 'Smart casual in Club Level and Suite. No replica shirts or trainers.' },
      { q: 'Can I book for someone else?', a: 'Yes — add guest details.' },
    ],
  },

  {
    id: 'fix-mci-che',
    home: 'MAN CITY', away: 'CHELSEA',
    homeShort: 'MCI', awayShort: 'CHE',
    homeLogo: TEAM_LOGOS.MCI, awayLogo: TEAM_LOGOS.CHE,
    venue: 'Etihad Stadium', city: 'Manchester',
    date: 'TBC', kickoff: 'TBC',
    narrative: 'Big Six clash · City vs Blues',
    tag: 'PREMIER LEAGUE · 2026/27',
    imgLabel: 'Etihad · 2026/27',
    seatsDefault: { standard: 16, club: 6, suite: 3 },
    packages: {
      standard: {
        name: 'PREMIUM SEAT', tag: 'CATEGORY A · ETIHAD',
        defaultPrice: 195,
        includes: [
          'Category A match ticket, Etihad Stadium',
          'Matchday programme',
          'Stadium access 2.5 hours before kick-off',
        ],
        type: 'buy', featured: true,
      },
      club: {
        name: 'TUNNEL CLUB', tag: 'PITCHSIDE · HOSTED',
        defaultPrice: 890,
        includes: [
          'Pitchside padded seat, halfway line',
          'Tunnel Club lounge access',
          '3-course pre-match dining',
          'Hosted bar throughout',
          'Named Onera host on WhatsApp',
        ],
        type: 'enquire',
      },
      suite: {
        name: 'PREMIUM SUITE', tag: 'EXECUTIVE BOX · 12 GUESTS',
        defaultPrice: 2100,
        includes: [
          'Private executive box, Main Stand',
          'In-suite chef and dedicated bar',
          'Onera host throughout',
          'Post-match lounge access',
          'Priority exits and concierge',
        ],
        type: 'enquire',
      },
    },
    timeline: [
      { time: '12:00', label: 'ARRIVAL', body: 'Tunnel Club entrance. Host meets you on arrival. Times indicative for a 15:00 kick-off.' },
      { time: '12:30', label: 'DINING', body: '3-course pre-match dining. Hosted bar opens.' },
      { time: '14:30', label: 'SEATED', body: 'Pitchside padded seats, halfway line.' },
      { time: 'KO', label: 'KICK-OFF', body: 'Man City v Chelsea — Premier League 2026/27.' },
      { time: 'FT +', label: 'FULL TIME', body: 'Tunnel Club reopens. Bar open post-match.' },
    ],
    faqs: [
      { q: 'How are tickets delivered?', a: 'Digital via Man City official app, released 48 hours before kick-off.' },
      { q: 'What if the fixture date changes?', a: 'Booking transfers or full refund offered.' },
      { q: 'Is the price all-in?', a: 'Yes. All prices per person include VAT, dining, bar and programme.' },
      { q: 'Dress code?', a: 'Smart casual. No replica shirts or trainers in the Tunnel Club.' },
      { q: 'Can I book for someone else?', a: 'Yes — add guest details.' },
    ],
  },

  {
    id: 'fix-che-lfc',
    home: 'CHELSEA', away: 'LIVERPOOL',
    homeShort: 'CHE', awayShort: 'LFC',
    homeLogo: TEAM_LOGOS.CHE, awayLogo: TEAM_LOGOS.LFC,
    venue: 'Stamford Bridge', city: 'London',
    date: 'TBC', kickoff: 'TBC',
    narrative: 'London vs Liverpool · Stamford Bridge',
    tag: 'PREMIER LEAGUE · 2026/27',
    imgLabel: 'Stamford Bridge · 2026/27',
    seatsDefault: { standard: 14, club: 5, suite: 2 },
    packages: {
      standard: {
        name: 'PREMIUM SEAT', tag: 'CATEGORY A · STAMFORD BRIDGE',
        defaultPrice: 195,
        includes: [
          'Category A match ticket, Stamford Bridge',
          'Matchday programme',
          'Stadium access 2.5 hours before kick-off',
        ],
        type: 'buy', featured: true,
      },
      club: {
        name: 'WEST STAND CLUB', tag: 'PADDED SEAT · HOSTED',
        defaultPrice: 880,
        includes: [
          'West Stand Club padded seat, halfway line',
          '3-course pre-match dining',
          'Hosted bar throughout',
          'Named Onera host on WhatsApp',
          'Premium programme',
        ],
        type: 'enquire',
      },
      suite: {
        name: 'STAMFORD BRIDGE SUITE', tag: 'PRIVATE BOX · 10 GUESTS',
        defaultPrice: 2000,
        includes: [
          'Private executive box, West Stand',
          'In-suite catering and bar',
          'Dedicated Onera host',
          'Post-match lounge access',
          'Bespoke arrival experience',
        ],
        type: 'enquire',
      },
    },
    timeline: [
      { time: '12:00', label: 'ARRIVAL', body: 'West Stand Club entrance. Greeted by your host. Times indicative for a 15:00 kick-off.' },
      { time: '12:30', label: 'DINING', body: '3-course pre-match meal.' },
      { time: '14:30', label: 'SEATED', body: 'West Stand Club Level padded seats.' },
      { time: 'KO', label: 'KICK-OFF', body: 'Chelsea v Liverpool — Premier League 2026/27.' },
      { time: 'FT +', label: 'FULL TIME', body: 'Lounge reopens. Hosted bar open post-match.' },
    ],
    faqs: [
      { q: 'How are tickets delivered?', a: 'Digital tickets via the Chelsea FC official app, released 48 hours before kick-off.' },
      { q: 'What if the fixture date changes?', a: 'Booking transfers or full refund offered up to 14 days prior.' },
      { q: 'Is the price all-in?', a: 'Yes. All prices per person include VAT, dining, bar and programme.' },
      { q: 'Dress code?', a: 'Smart casual in hospitality. No replica shirts or trainers.' },
      { q: 'Can I book for someone else?', a: 'Yes — add guest details.' },
    ],
  },

  {
    id: 'fix-tot-mnu',
    home: 'TOTTENHAM', away: 'MAN UTD',
    homeShort: 'TOT', awayShort: 'MNU',
    homeLogo: TEAM_LOGOS.TOT, awayLogo: TEAM_LOGOS.MNU,
    venue: 'Tottenham Hotspur Stadium', city: 'London',
    date: 'TBC', kickoff: 'TBC',
    narrative: 'North London vs Manchester · Premier League',
    tag: 'PREMIER LEAGUE · 2026/27',
    imgLabel: 'TH Stadium · 2026/27',
    seatsDefault: { standard: 18, club: 7, suite: 3 },
    packages: {
      standard: {
        name: 'PREMIUM SEAT', tag: 'CATEGORY A · TH STADIUM',
        defaultPrice: 205,
        includes: [
          'Category A match ticket, Tottenham Hotspur Stadium',
          'Matchday programme',
          'Stadium access 2.5 hours before kick-off',
        ],
        type: 'buy', featured: true,
      },
      club: {
        name: 'GOLD PREMIUM', tag: 'PADDED SEAT · HOSTED',
        defaultPrice: 910,
        includes: [
          'Gold Premium padded seat, halfway line',
          '3-course pre-match dining',
          'Hosted bar throughout',
          'Onera host on WhatsApp',
          'Premium programme',
        ],
        type: 'enquire',
      },
      suite: {
        name: 'PREMIUM SUITE', tag: 'EXECUTIVE BOX · 12 GUESTS',
        defaultPrice: 2200,
        includes: [
          'Private executive box, South Stand',
          'In-suite chef and full bar',
          'Dedicated Onera host',
          'Post-match lounge until late',
          'Priority parking arranged',
        ],
        type: 'enquire',
      },
    },
    timeline: [
      { time: '12:00', label: 'ARRIVAL', body: 'West Stand, Gold Premium entrance. Greeted by host. Times indicative for a 15:00 kick-off.' },
      { time: '12:30', label: 'DINING', body: '3-course pre-match dining, hosted bar.' },
      { time: '14:30', label: 'SEATED', body: 'Gold Premium padded seats.' },
      { time: 'KO', label: 'KICK-OFF', body: 'Tottenham v Man Utd — Premier League 2026/27.' },
      { time: 'FT +', label: 'FULL TIME', body: 'Lounge reopens. Bar open post-match.' },
    ],
    faqs: [
      { q: 'How are tickets delivered?', a: 'Digital via Tottenham Hotspur official app, released 48 hours before kick-off.' },
      { q: 'What if the fixture date changes?', a: 'Booking transfers or full refund offered.' },
      { q: 'Is the price all-in?', a: 'Yes. All inclusive of VAT, dining, bar and programme.' },
      { q: 'Dress code?', a: 'Smart casual. No replica shirts or trainers in Gold Premium or Suite.' },
      { q: 'Can I book for someone else?', a: 'Yes — add guest details.' },
    ],
  },

  {
    id: 'fix-mnu-ars',
    home: 'MAN UTD', away: 'ARSENAL',
    homeShort: 'MNU', awayShort: 'ARS',
    homeLogo: TEAM_LOGOS.MNU, awayLogo: TEAM_LOGOS.ARS,
    venue: 'Old Trafford', city: 'Manchester',
    date: 'TBC', kickoff: 'TBC',
    narrative: 'Old Trafford classic · Red vs Red',
    tag: 'PREMIER LEAGUE · 2026/27',
    imgLabel: 'Old Trafford · 2026/27',
    seatsDefault: { standard: 22, club: 10, suite: 4 },
    packages: {
      standard: {
        name: 'PREMIUM SEAT', tag: 'CATEGORY A · OLD TRAFFORD',
        defaultPrice: 195,
        includes: [
          'Category A match ticket, Old Trafford',
          'Matchday programme',
          'Stadium access 2.5 hours before kick-off',
        ],
        type: 'buy', featured: true,
      },
      club: {
        name: 'NORTH STAND CLUB', tag: 'PADDED SEAT · HOSTED',
        defaultPrice: 875,
        includes: [
          'North Stand Club padded seat',
          '3-course pre-match dining',
          'Hosted bar throughout',
          'Onera host on WhatsApp',
          'Premium programme',
        ],
        type: 'enquire',
      },
      suite: {
        name: 'EXECUTIVE SUITE', tag: 'PRIVATE BOX · 10 GUESTS',
        defaultPrice: 1950,
        includes: [
          'Private executive box, West Stand',
          'In-suite catering and full bar',
          'Dedicated Onera host',
          'Post-match lounge access',
          'Priority concierge arrival',
        ],
        type: 'enquire',
      },
    },
    timeline: [
      { time: '12:00', label: 'ARRIVAL', body: 'North Stand Club entrance. Met by your Onera host. Times indicative for a 15:00 kick-off.' },
      { time: '12:30', label: 'DINING', body: '3-course pre-match meal, North Stand Lounge.' },
      { time: '14:30', label: 'SEATED', body: 'Club Level padded seats.' },
      { time: 'KO', label: 'KICK-OFF', body: 'Man Utd v Arsenal — Premier League 2026/27.' },
      { time: 'FT +', label: 'FULL TIME', body: 'Lounge reopens. Bar open post-match.' },
    ],
    faqs: [
      { q: 'How are tickets delivered?', a: 'Digital via Manchester United official app, released 48 hours before kick-off.' },
      { q: 'What if the fixture date changes?', a: 'Booking transfers or full refund offered.' },
      { q: 'Is the price all-in?', a: 'Yes. All prices per person include VAT, dining, bar and programme.' },
      { q: 'Dress code?', a: 'Smart casual in Club Level and Suite.' },
      { q: 'Can I book for someone else?', a: 'Yes — add guest details.' },
    ],
  },

].concat([

  /* ── ARSENAL HOME · 18 fixtures ───────────────────── */
  _fix('ars','avn'), _fix('ars','bou'), _fix('ars','bre'), _fix('ars','bha'),
  _fix('ars','che'), _fix('ars','cov'), _fix('ars','cry'), _fix('ars','eve'),
  _fix('ars','ful'), _fix('ars','hul'), _fix('ars','ips'), _fix('ars','lee'),
  _fix('ars','lfc'), _fix('ars','mci'), _fix('ars','mnu'), _fix('ars','new'),
  _fix('ars','nfo'), _fix('ars','sun'),

  /* ── CHELSEA HOME · 18 fixtures ────────────────────── */
  _fix('che','ars'), _fix('che','avn'), _fix('che','bou'), _fix('che','bre'),
  _fix('che','bha'), _fix('che','cov'), _fix('che','cry'), _fix('che','eve'),
  _fix('che','ful'), _fix('che','hul'), _fix('che','ips'), _fix('che','lee'),
  _fix('che','mci'), _fix('che','mnu'), _fix('che','new'), _fix('che','nfo'),
  _fix('che','sun'), _fix('che','tot'),

  /* ── LIVERPOOL HOME · 18 fixtures ──────────────────── */
  _fix('lfc','ars'), _fix('lfc','avn'), _fix('lfc','bou'), _fix('lfc','bre'),
  _fix('lfc','bha'), _fix('lfc','che'), _fix('lfc','cov'), _fix('lfc','cry'),
  _fix('lfc','eve'), _fix('lfc','ful'), _fix('lfc','hul'), _fix('lfc','ips'),
  _fix('lfc','lee'), _fix('lfc','mnu'), _fix('lfc','new'), _fix('lfc','nfo'),
  _fix('lfc','sun'), _fix('lfc','tot'),

  /* ── MAN CITY HOME · 18 fixtures ───────────────────── */
  _fix('mci','ars'), _fix('mci','avn'), _fix('mci','bou'), _fix('mci','bre'),
  _fix('mci','bha'), _fix('mci','cov'), _fix('mci','cry'), _fix('mci','eve'),
  _fix('mci','ful'), _fix('mci','hul'), _fix('mci','ips'), _fix('mci','lee'),
  _fix('mci','lfc'), _fix('mci','mnu'), _fix('mci','new'), _fix('mci','nfo'),
  _fix('mci','sun'), _fix('mci','tot'),

  /* ── MAN UTD HOME · 18 fixtures ────────────────────── */
  _fix('mnu','avn'), _fix('mnu','bou'), _fix('mnu','bre'), _fix('mnu','bha'),
  _fix('mnu','che'), _fix('mnu','cov'), _fix('mnu','cry'), _fix('mnu','eve'),
  _fix('mnu','ful'), _fix('mnu','hul'), _fix('mnu','ips'), _fix('mnu','lee'),
  _fix('mnu','lfc'), _fix('mnu','mci'), _fix('mnu','new'), _fix('mnu','nfo'),
  _fix('mnu','sun'), _fix('mnu','tot'),

  /* ── TOTTENHAM HOME · 18 fixtures ──────────────────── */
  _fix('tot','ars'), _fix('tot','avn'), _fix('tot','bou'), _fix('tot','bre'),
  _fix('tot','bha'), _fix('tot','che'), _fix('tot','cov'), _fix('tot','cry'),
  _fix('tot','eve'), _fix('tot','ful'), _fix('tot','hul'), _fix('tot','ips'),
  _fix('tot','lee'), _fix('tot','lfc'), _fix('tot','mci'), _fix('tot','new'),
  _fix('tot','nfo'), _fix('tot','sun'),

]);

/* ── Big Six short codes — used for featured filter ──── */
var BIG_SIX = ['ARS', 'CHE', 'LFC', 'MCI', 'MNU', 'TOT'];

/* ═══════════════════════════════════════════════════════
   AWAY FIXTURES — Big Six away at non-Big-Six PL grounds
   Package: Away Section only (no Club Level / Suite).
   Dates are TBC until PL publishes the 2026/27 schedule.
═══════════════════════════════════════════════════════ */
var _AH = {
  avl: { name: 'ASTON VILLA',    short: 'AVL', venue: 'Villa Park',                    city: 'Birmingham'  },
  bou: { name: 'BOURNEMOUTH',    short: 'BOU', venue: 'Vitality Stadium',               city: 'Bournemouth' },
  bre: { name: 'BRENTFORD',      short: 'BRE', venue: 'Gtech Community Stadium',        city: 'London'      },
  bha: { name: 'BRIGHTON',       short: 'BHA', venue: 'Amex Stadium',                   city: 'Brighton'    },
  cov: { name: 'COVENTRY',       short: 'COV', venue: 'Coventry Building Society Arena',city: 'Coventry'    },
  cry: { name: 'CRYSTAL PALACE', short: 'CRY', venue: 'Selhurst Park',                  city: 'London'      },
  eve: { name: 'EVERTON',        short: 'EVE', venue: 'Goodison Park',                  city: 'Liverpool'   },
  ful: { name: 'FULHAM',         short: 'FUL', venue: 'Craven Cottage',                 city: 'London'      },
  hul: { name: 'HULL CITY',      short: 'HUL', venue: 'MKM Stadium',                    city: 'Hull'        },
  ips: { name: 'IPSWICH',        short: 'IPS', venue: 'Portman Road',                   city: 'Ipswich'     },
  lee: { name: 'LEEDS UNITED',   short: 'LEE', venue: 'Elland Road',                    city: 'Leeds'       },
  new: { name: 'NEWCASTLE',      short: 'NEW', venue: "St James' Park",                 city: 'Newcastle'   },
  nfo: { name: "NOTT'M FOREST",  short: 'NFO', venue: 'City Ground',                    city: 'Nottingham'  },
  sun: { name: 'SUNDERLAND',     short: 'SUN', venue: 'Stadium of Light',               city: 'Sunderland'  },
};

var _AWAY_FAQS = [
  { q: 'How are tickets delivered?', a: 'Away section tickets are digital, sent via WhatsApp by your Onera host 48–72 hours before kick-off along with entrance gate details and travel advice.' },
  { q: 'Is this an away section seat?', a: 'Yes — you will be seated in the visiting supporters area. Away allocations are limited and subject to availability. Your host will confirm your specific block and row.' },
  { q: 'What if the fixture is rescheduled?', a: 'Your booking transfers to the rescheduled date at no charge. Full refund available up to 14 days before the original date. Your host handles the change.' },
  { q: 'Are hospitality options available away?', a: 'Away packages include a standard Category 2 away section seat. Club Level and Executive Suite hospitality is available for this club\'s home games — see their club page.' },
];

function _awayFix(awayKey, oppKey) {
  var awayH = _H[awayKey];
  var oppH  = _AH[oppKey];
  return {
    id:        'awh-' + oppKey + '-' + awayKey,
    competition: 'Premier League',
    compTag:   'PL · 2026/27',
    round:     'Away fixture',
    home:      oppH.name,
    away:      awayH.name,
    homeShort: oppH.short,
    awayShort: awayH.short,
    homeLogo:  TEAM_LOGOS[oppH.short] || null,
    awayLogo:  TEAM_LOGOS[awayH.short] || null,
    venue:     oppH.venue,
    city:      oppH.city,
    date:      'TBC',
    kickoff:   'TBC',
    narrative: awayH.name + ' away · Premier League 2026/27',
    tag:       'PREMIER LEAGUE · 2026/27',
    marquee:   false,
    hotLabel:  'AWAY',
    imgLabel:  oppH.venue + ' · Premier League',
    isAway:    true,
    tier:      'mid',
    seatsDefault: { standard: 22, club: 0, suite: 0 },
    packages: {
      standard: {
        name: 'AWAY SECTION', tag: 'AWAY END · CATEGORY 2',
        defaultPrice: 85,
        includes: [
          'Category 2 away section seat',
          'Standard matchday programme',
          'Stadium access 90 minutes before kick-off',
          'Onera concierge contact pre-match',
        ],
        type: 'buy', featured: true, stripeLink: '',
      },
    },
    timeline: [
      { time: '13:00', label: 'ARRIVAL',   body: 'Away section entrance, ' + oppH.venue + '. Your host will confirm the exact gate.' },
      { time: '14:30', label: 'SEATED',    body: 'In the away end. Pre-match atmosphere.' },
      { time: 'KO',    label: 'KICK-OFF',  body: oppH.name + ' v ' + awayH.name + ' — Premier League 2026/27.' },
      { time: 'FT +',  label: 'FULL TIME', body: 'Away section exit. Host will advise on recommended exit routes and transport.' },
    ],
    faqs: _AWAY_FAQS,
  };
}

/* Generate all 84 away PL fixtures (6 Big Six × 14 opponents) */
var _AWAY_KEYS  = ['ars','che','lfc','mci','mnu','tot'];
var _OPP_KEYS   = ['avl','bou','bre','bha','cov','cry','eve','ful','hul','ips','lee','new','nfo','sun'];
var AWAY_FIXTURES = [];
_AWAY_KEYS.forEach(function(club) {
  _OPP_KEYS.forEach(function(opp) { AWAY_FIXTURES.push(_awayFix(club, opp)); });
});

/* ── Pricing helpers with localStorage override ─────── */
function getFixtures() {
  /* Merge PL home fixtures, cup/European fixtures, and away fixtures */
  var cupBuilt  = CUP_FIXTURES.map(_fixCup).filter(Boolean);
  var allRaw    = FIXTURES_DEFAULT.concat(cupBuilt).concat(AWAY_FIXTURES);

  return allRaw.map(function(f) {
    var stored = JSON.parse(localStorage.getItem('onera_prices_' + f.id) || 'null');
    /* FIXTURE_DATES can override dates for any fixture (PL or cup) */
    var sched  = FIXTURE_DATES[f.id] || null;

    var base = Object.assign({}, f, {
      date:    sched ? sched.date    : (f.date    || 'TBC'),
      kickoff: sched ? sched.kickoff : (f.kickoff || 'TBC'),
      tier:    f.tier || 'b6',
    });

    if (!stored) return base;
    var pkgs = { standard: Object.assign({}, base.packages.standard, { defaultPrice: stored.standard != null ? stored.standard : base.packages.standard.defaultPrice }) };
    if (base.packages.club)  pkgs.club  = Object.assign({}, base.packages.club,  { defaultPrice: stored.club  != null ? stored.club  : base.packages.club.defaultPrice  });
    if (base.packages.suite) pkgs.suite = Object.assign({}, base.packages.suite, { defaultPrice: stored.suite != null ? stored.suite : base.packages.suite.defaultPrice });
    return Object.assign({}, base, {
      packages: pkgs,
      seatsDefault: {
        standard: stored.seatsStd  != null ? stored.seatsStd  : base.seatsDefault.standard,
        club:     stored.seatsClub != null ? stored.seatsClub : base.seatsDefault.club,
        suite:    stored.seatsSte  != null ? stored.seatsSte  : base.seatsDefault.suite,
      },
    });
  });
}

/* ── Returns true if a fixture has not yet been played ─ */
function isUpcoming(f) {
  if (!f.date || f.date === 'TBC') return true;
  return new Date(f.date) >= new Date(new Date().toDateString());
}

/* ── Featured fixtures: all upcoming, soonest first ─────
   Announced dates sort to the top (soonest first).
   Marquee fixtures without a date rank above other TBCs.
   TBC non-marquee fixtures appear last.
   Played games (date in the past) are excluded.
─────────────────────────────────────────────────────── */
function getFeaturedFixtures() {
  return getFixtures()
    .filter(isUpcoming)
    .sort(function(a, b) {
      var aHasDate = a.date && a.date !== 'TBC';
      var bHasDate = b.date && b.date !== 'TBC';
      /* Both have dates: sort soonest first */
      if (aHasDate && bHasDate) return new Date(a.date) - new Date(b.date);
      /* One has a date: dated fixture comes first */
      if (aHasDate) return -1;
      if (bHasDate) return  1;
      /* Both TBC: marquee fixtures rank higher */
      if (a.marquee && !b.marquee) return -1;
      if (!a.marquee && b.marquee) return  1;
      return 0;
    });
}

function getFixtureById(id) {
  return getFixtures().find(function(f) { return f.id === id; }) || null;
}

function getLowestPrice(fixture) {
  return Math.min.apply(null, ['standard','club','suite']
    .filter(function(k) { return fixture.packages[k]; })
    .map(function(k) { return fixture.packages[k].defaultPrice; }));
}

function fmt(p) {
  return '£' + Number(p).toLocaleString('en-GB');
}

function availInfo(fixture) {
  var total = fixture.seatsDefault.standard + fixture.seatsDefault.club + fixture.seatsDefault.suite;
  if (total <= 6)  return { label: total + ' LEFT',    cls: 'avail-pill--hot' };
  if (total <= 18) return { label: total + ' LEFT',    cls: 'avail-pill--mid' };
  return               { label: total + '+ AVAILABLE', cls: 'avail-pill--low' };
}

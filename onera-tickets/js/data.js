/* ═══════════════════════════════════════════════════════
   ONERA HOSPITALITY — Fixture & Pricing Data
   2026/27 Season · Big Six Home & Away fixtures
   Includes: PL home (Big Six vs Big Six + vs non-Big-Six),
             84 away PL fixtures, UCL home stubs (4 per club),
             FA Cup & Carabao Cup stubs per club.
   Chelsea & Tottenham: NOT in Europe 2026/27.
   All dates TBC until PL announces schedule (19 Jun 2026).
   UCL opponents TBC until draw (27 Aug 2026).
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
  /* National teams (flags — crest licences vary) */
  ENG: 'https://flagcdn.com/w80/gb-eng.png',
  SPA: 'https://flagcdn.com/w80/es.png',
  CZE: 'https://flagcdn.com/w80/cz.png',
  CRO: 'https://flagcdn.com/w80/hr.png',
};

/* ═══════════════════════════════════════════════════════
   FIXTURE DATES — update this map when PL announces the
   2026/27 schedule. Format: 'YYYY-MM-DD' or null (TBC).
   Kick-off format: '15:00' | '12:30' | '20:00' etc.
   Dates in the past are automatically hidden from Featured.
═══════════════════════════════════════════════════════ */
var FIXTURE_DATES = {
  /* ── Premier League 2026/27 — confirmed schedule (released 19 Jun 2026) ──
     Kick-off times shown where confirmed by broadcasters; others default 15:00.
     Remaining fixtures (TBC) will be added via admin Fixture Watch as they confirm.
  */

  /* ── ARSENAL HOME ── */
  'fix-ars-cov': { date: '2026-08-21', kickoff: '20:00' },
  'fix-ars-che': { date: '2026-09-05', kickoff: '15:00' },
  'fix-ars-lee': { date: '2026-10-10', kickoff: '15:00' },
  'fix-ars-eve': { date: '2026-10-24', kickoff: '15:00' },
  'fix-ars-hul': { date: '2026-11-07', kickoff: '15:00' },
  'fix-ars-mci': { date: '2026-11-28', kickoff: '15:00' },
  'fix-ars-bou': { date: '2026-12-12', kickoff: '15:00' },
  'fix-ars-mnu': { date: '2026-12-19', kickoff: '15:00' },
  'fix-ars-ips': { date: '2027-01-02', kickoff: '15:00' },
  'fix-ars-bre': { date: '2027-01-06', kickoff: '15:00' },
  'fix-ars-lfc': { date: '2027-02-06', kickoff: '15:00' },
  'fix-ars-ful': { date: '2027-02-20', kickoff: '15:00' },
  'fix-ars-cry': { date: '2027-03-03', kickoff: '15:00' },
  'fix-ars-sun': { date: '2027-03-20', kickoff: '15:00' },
  'fix-ars-new': { date: '2027-01-23', kickoff: '15:00' },
  'fix-ars-avn': { date: '2027-04-17', kickoff: '15:00' },
  'fix-ars-tot': { date: '2027-05-01', kickoff: '15:00' },
  'fix-ars-nfo': { date: '2027-05-15', kickoff: '15:00' },
  'fix-ars-bha': { date: '2027-05-30', kickoff: '15:00' },

  /* ── CHELSEA HOME ── */
  'fix-che-bha': { date: '2026-08-29', kickoff: '15:00' },
  'fix-che-hul': { date: '2026-09-12', kickoff: '15:00' },
  'fix-che-tot': { date: '2026-10-24', kickoff: '15:00' },
  'fix-che-mnu': { date: '2026-10-31', kickoff: '15:00' },
  'fix-che-lfc': { date: '2026-12-05', kickoff: '15:00' },
  'fix-che-new': { date: '2027-01-02', kickoff: '15:00' },
  'fix-che-cry': { date: '2027-01-06', kickoff: '15:00' },
  'fix-che-sun': { date: '2027-01-16', kickoff: '15:00' },
  'fix-che-lee': { date: '2027-01-23', kickoff: '15:00' },
  'fix-che-nfo': { date: '2027-01-30', kickoff: '15:00' },
  'fix-che-avn': { date: '2027-02-27', kickoff: '15:00' },
  'fix-che-cov': { date: '2027-03-03', kickoff: '15:00' },
  'fix-che-ars': { date: '2027-03-13', kickoff: '15:00' },
  'fix-che-ful': { date: '2027-04-17', kickoff: '15:00' },
  'fix-che-mci': { date: '2027-04-24', kickoff: '15:00' },
  'fix-che-eve': { date: '2027-05-15', kickoff: '15:00' },
  'fix-che-bre': { date: '2027-05-30', kickoff: '15:00' },

  /* ── LIVERPOOL HOME ── */
  'fix-lfc-nfo': { date: '2026-08-29', kickoff: '15:00' },
  'fix-lfc-ful': { date: '2026-09-12', kickoff: '15:00' },
  'fix-lfc-mci': { date: '2026-10-10', kickoff: '15:00' },
  'fix-lfc-bha': { date: '2026-10-24', kickoff: '15:00' },
  'fix-lfc-ars': { date: '2026-10-31', kickoff: '15:00' },
  'fix-lfc-mnu': { date: '2026-11-21', kickoff: '15:00' },
  'fix-lfc-sun': { date: '2026-12-02', kickoff: '20:00' },
  'fix-lfc-lee': { date: '2026-12-12', kickoff: '15:00' },
  'fix-lfc-tot': { date: '2026-12-19', kickoff: '15:00' },
  'fix-lfc-cov': { date: '2027-01-02', kickoff: '15:00' },
  'fix-lfc-cry': { date: '2027-01-16', kickoff: '15:00' },
  'fix-lfc-eve': { date: '2027-01-30', kickoff: '15:00' },
  'fix-lfc-avn': { date: '2027-03-03', kickoff: '20:00' },
  'fix-lfc-ips': { date: '2027-03-13', kickoff: '15:00' },
  'fix-lfc-new': { date: '2027-04-10', kickoff: '15:00' },
  'fix-lfc-che': { date: '2027-05-01', kickoff: '15:00' },
  'fix-lfc-bre': { date: '2027-05-15', kickoff: '15:00' },

  /* ── MAN CITY HOME ── */
  'fix-mci-bou': { date: '2026-08-23', kickoff: '14:00' },
  'fix-mci-cov': { date: '2026-09-05', kickoff: '15:00' },
  'fix-mci-sun': { date: '2026-09-19', kickoff: '15:00' },
  'fix-mci-bha': { date: '2026-10-31', kickoff: '15:00' },
  'fix-mci-ips': { date: '2026-10-17', kickoff: '15:00' },
  'fix-mci-ful': { date: '2026-11-21', kickoff: '15:00' },
  'fix-mci-lee': { date: '2026-12-02', kickoff: '20:00' },
  'fix-mci-hul': { date: '2026-12-19', kickoff: '15:00' },
  'fix-mci-che': { date: '2026-12-12', kickoff: '15:00' },
  'fix-mci-tot': { date: '2027-01-02', kickoff: '15:00' },
  'fix-mci-nfo': { date: '2027-01-16', kickoff: '15:00' },
  'fix-mci-ars': { date: '2027-01-30', kickoff: '15:00' },
  'fix-mci-new': { date: '2027-02-20', kickoff: '15:00' },
  'fix-mci-eve': { date: '2027-03-03', kickoff: '15:00' },
  'fix-mci-mnu': { date: '2027-03-20', kickoff: '15:00' },
  'fix-mci-cry': { date: '2027-04-17', kickoff: '15:00' },
  'fix-mci-bre': { date: '2027-05-01', kickoff: '15:00' },
  'fix-mci-lfc': { date: '2027-05-08', kickoff: '15:00' },
  'fix-mci-avn': { date: '2027-05-23', kickoff: '15:00' },

  /* ── MAN UTD HOME ── */
  'fix-mnu-ips': { date: '2026-08-29', kickoff: '15:00' },
  'fix-mnu-mci': { date: '2026-09-12', kickoff: '15:00' },
  'fix-mnu-tot': { date: '2026-10-10', kickoff: '15:00' },
  'fix-mnu-bou': { date: '2026-10-24', kickoff: '15:00' },
  'fix-mnu-avn': { date: '2026-11-07', kickoff: '15:00' },
  'fix-mnu-bre': { date: '2026-11-28', kickoff: '15:00' },
  'fix-mnu-cov': { date: '2026-12-05', kickoff: '15:00' },
  'fix-mnu-nfo': { date: '2026-12-26', kickoff: '15:00' },
  'fix-mnu-sun': { date: '2026-12-30', kickoff: '20:00' },
  'fix-mnu-new': { date: '2027-01-06', kickoff: '20:00' },
  'fix-mnu-lfc': { date: '2027-01-23', kickoff: '15:00' },
  'fix-mnu-che': { date: '2027-02-06', kickoff: '15:00' },
  'fix-mnu-bha': { date: '2027-02-10', kickoff: '20:00' },
  'fix-mnu-ars': { date: '2027-02-27', kickoff: '15:00' },
  'fix-mnu-eve': { date: '2027-03-13', kickoff: '15:00' },
  'fix-mnu-hul': { date: '2027-04-10', kickoff: '15:00' },
  'fix-mnu-cry': { date: '2027-04-24', kickoff: '15:00' },
  'fix-mnu-lee': { date: '2027-05-15', kickoff: '15:00' },
  'fix-mnu-ful': { date: '2027-05-30', kickoff: '15:00' },

  /* ── TOTTENHAM HOME ── */
  'fix-tot-new': { date: '2026-08-29', kickoff: '15:00' },
  'fix-tot-eve': { date: '2026-09-12', kickoff: '15:00' },
  'fix-tot-avn': { date: '2026-09-19', kickoff: '15:00' },
  'fix-tot-cov': { date: '2026-10-17', kickoff: '15:00' },
  'fix-tot-cry': { date: '2026-10-31', kickoff: '15:00' },
  'fix-tot-ips': { date: '2026-11-21', kickoff: '15:00' },
  'fix-tot-ful': { date: '2026-12-02', kickoff: '20:00' },
  'fix-tot-ars': { date: '2026-12-05', kickoff: '15:00' },
  'fix-tot-bou': { date: '2026-12-26', kickoff: '15:00' },
  'fix-tot-bha': { date: '2026-12-30', kickoff: '20:00' },
  'fix-tot-lee': { date: '2027-01-16', kickoff: '15:00' },
  'fix-tot-sun': { date: '2027-01-30', kickoff: '15:00' },
  'fix-tot-mci': { date: '2027-02-10', kickoff: '20:00' },
  'fix-tot-lfc': { date: '2027-02-27', kickoff: '15:00' },
  'fix-tot-bre': { date: '2027-04-10', kickoff: '15:00' },
  'fix-tot-hul': { date: '2027-04-24', kickoff: '15:00' },
  'fix-tot-che': { date: '2027-05-08', kickoff: '15:00' },
  'fix-tot-nfo': { date: '2027-03-13', kickoff: '15:00' },
  'fix-tot-mnu': { date: '2027-05-23', kickoff: '15:00' },
  /* ── AWAY FIXTURE DATES (generated) — reverse fixtures, subject to confirmation ── */
  /* ── generated home-fixture dates (audit fill) ── */
  'fix-ars-avl': { date: '2026-08-29', kickoff: '15:00' },
  'fix-che-avl': { date: '2026-09-05', kickoff: '15:00' },
  'fix-che-bou': { date: '2026-09-19', kickoff: '15:00' },
  'fix-che-ips': { date: '2026-09-26', kickoff: '15:00' },
  'fix-lfc-avl': { date: '2026-09-05', kickoff: '15:00' },
  'fix-lfc-bou': { date: '2026-09-19', kickoff: '15:00' },
  'fix-lfc-hul': { date: '2026-09-26', kickoff: '15:00' },
  'fix-mci-avl': { date: '2026-08-29', kickoff: '15:00' },
  'fix-mnu-avl': { date: '2026-09-05', kickoff: '15:00' },
  'fix-tot-avl': { date: '2026-09-05', kickoff: '15:00' },
};

/* Returns FIXTURE_DATES merged with overrides.
   Priority: static schedule < live auto-sync (js/live-fixtures.js)
   < admin Fixture Watch "Apply". */
function getFixtureDates() {
  var merged = FIXTURE_DATES;
  try {
    var live = localStorage.getItem('onera_live_dates');
    if (live) merged = Object.assign({}, merged, JSON.parse(live));
    var stored = localStorage.getItem('onera_fixture_dates');
    if (stored) merged = Object.assign({}, merged, JSON.parse(stored));
  } catch (e) {}
  return merged;
}

/* ── Cup/European draw results — real opponents for fixtures that
   launched as placeholders ("FA Cup Opponent", "UCL Opponent 1"...).
   Keyed by fixture id: { away, awayShort, awayLogo, date, kickoff }.
   Two writers merge in, live sync (zero-input, competitions covered
   by the openfootball dataset — currently Champions League) always
   loses to an explicit admin Fixture Watch apply for the same id. */
function getCupOverrides() {
  var merged = {};
  try {
    var live = localStorage.getItem('onera_live_cup_draws');
    if (live) merged = Object.assign({}, merged, JSON.parse(live));
    var stored = localStorage.getItem('onera_cup_overrides');
    if (stored) merged = Object.assign({}, merged, JSON.parse(stored));
  } catch (e) {}
  return merged;
}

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
  /* Opponents + dates confirmed after UCL draw on 27 Aug 2026 — all TBC until then */
  /* Arsenal UCL */
  { id:'cup-ars-ucl-md1', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD1', home:'ars', away:{name:'UCL Opponent 1', short:null}, date:'TBC', kickoff:'TBC', tier:'b6', marquee:false, hotLabel:'UCL' },
  { id:'cup-ars-ucl-md3', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD3', home:'ars', away:{name:'UCL Opponent 2', short:null}, date:'TBC', kickoff:'TBC', tier:'b6', marquee:false, hotLabel:'UCL' },
  { id:'cup-ars-ucl-md5', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD5', home:'ars', away:{name:'UCL Opponent 3', short:null}, date:'TBC', kickoff:'TBC', tier:'b6', marquee:false, hotLabel:'UCL' },
  { id:'cup-ars-ucl-md7', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD7', home:'ars', away:{name:'UCL Opponent 4', short:null}, date:'TBC', kickoff:'TBC', tier:'b6', marquee:false, hotLabel:'UCL' },
  /* Liverpool UCL */
  { id:'cup-lfc-ucl-md1', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD1', home:'lfc', away:{name:'UCL Opponent 1', short:null}, date:'TBC', kickoff:'TBC', tier:'b6', marquee:false, hotLabel:'UCL' },
  { id:'cup-lfc-ucl-md3', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD3', home:'lfc', away:{name:'UCL Opponent 2', short:null}, date:'TBC', kickoff:'TBC', tier:'b6', marquee:false, hotLabel:'UCL' },
  { id:'cup-lfc-ucl-md5', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD5', home:'lfc', away:{name:'UCL Opponent 3', short:null}, date:'TBC', kickoff:'TBC', tier:'b6', marquee:false, hotLabel:'UCL' },
  { id:'cup-lfc-ucl-md7', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD7', home:'lfc', away:{name:'UCL Opponent 4', short:null}, date:'TBC', kickoff:'TBC', tier:'b6', marquee:false, hotLabel:'UCL' },
  /* Man City UCL */
  { id:'cup-mci-ucl-md1', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD1', home:'mci', away:{name:'UCL Opponent 1', short:null}, date:'TBC', kickoff:'TBC', tier:'b6', marquee:false, hotLabel:'UCL' },
  { id:'cup-mci-ucl-md3', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD3', home:'mci', away:{name:'UCL Opponent 2', short:null}, date:'TBC', kickoff:'TBC', tier:'b6', marquee:false, hotLabel:'UCL' },
  { id:'cup-mci-ucl-md5', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD5', home:'mci', away:{name:'UCL Opponent 3', short:null}, date:'TBC', kickoff:'TBC', tier:'b6', marquee:false, hotLabel:'UCL' },
  { id:'cup-mci-ucl-md7', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD7', home:'mci', away:{name:'UCL Opponent 4', short:null}, date:'TBC', kickoff:'TBC', tier:'b6', marquee:false, hotLabel:'UCL' },
  /* Chelsea — did NOT qualify for Europe in 2026/27 (finished outside top 7 in 2025/26) */
  /* Tottenham — did NOT qualify for Europe in 2026/27 (finished outside top 7 in 2025/26) */
  /* 2025/26 final standings: 1-Arsenal, 2-Man City, 3-Man Utd, 4-Aston Villa, 5-Liverpool (UCL) */
  /* 6-Bournemouth, 7-Sunderland (UEL), + Crystal Palace (UEL, Conference League winners) */
  /* 8-Brighton (UECL). Chelsea & Spurs have no European fixtures this season. */

  /* ── UCL KNOCKOUT — add when drawn (Feb–May 2027) ──────
     Paste real fixtures here when the draw is made:
  { id:'cup-ars-ucl-r16', competition:'Champions League', compTag:'UCL · 2026/27', round:'Round of 16',
    home:'ars', away:{name:'REAL MADRID'}, date:'2027-02-18', kickoff:'20:00', tier:'b6', marquee:true, hotLabel:'UCL' },
  ── */

  /* ── CHAMPIONS LEAGUE 2026/27 — Man Utd (3rd place 2025/26) ── */
  { id:'cup-mnu-ucl-md1', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD1', home:'mnu', away:{name:'UCL Opponent 1', short:null}, date:'TBC', kickoff:'TBC', tier:'b6', marquee:false, hotLabel:'UCL' },
  { id:'cup-mnu-ucl-md3', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD3', home:'mnu', away:{name:'UCL Opponent 2', short:null}, date:'TBC', kickoff:'TBC', tier:'b6', marquee:false, hotLabel:'UCL' },
  { id:'cup-mnu-ucl-md5', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD5', home:'mnu', away:{name:'UCL Opponent 3', short:null}, date:'TBC', kickoff:'TBC', tier:'b6', marquee:false, hotLabel:'UCL' },
  { id:'cup-mnu-ucl-md7', competition:'Champions League', compTag:'UCL · 2026/27', round:'League Phase MD7', home:'mnu', away:{name:'UCL Opponent 4', short:null}, date:'TBC', kickoff:'TBC', tier:'b6', marquee:false, hotLabel:'UCL' },

  /* ── FA CUP 2026/27 ─────────────────────────────────
     3rd Round: first weekend Jan 2027
     4th Round: late Jan 2027   5th Round: Feb 2027
     Quarter-Finals: Mar 2027   Semi-Finals: Apr 2027 (Wembley)
     Final: 15 May 2027 (Wembley)
     Add home draw fixtures below as they are announced.  */
  {
    id: 'cup-lfc-fac-r3', competition: 'FA Cup',
    compTag: 'FA CUP · 2026/27', round: 'Third Round',
    home: 'lfc', away: { name: 'FA Cup Opponent', short: null },
    awayLogoUrl: null, date: 'TBC', kickoff: 'TBC',
    tier: 'top', marquee: false, hotLabel: 'FA CUP'
  },
  {
    id: 'cup-ars-fac-r3', competition: 'FA Cup',
    compTag: 'FA CUP · 2026/27', round: 'Third Round',
    home: 'ars', away: { name: 'FA Cup Opponent', short: null },
    awayLogoUrl: null, date: 'TBC', kickoff: 'TBC',
    tier: 'top', marquee: false, hotLabel: 'FA CUP'
  },
  {
    id: 'cup-che-fac-r3', competition: 'FA Cup',
    compTag: 'FA CUP · 2026/27', round: 'Third Round',
    home: 'che', away: { name: 'FA Cup Opponent', short: null },
    awayLogoUrl: null, date: 'TBC', kickoff: 'TBC',
    tier: 'top', marquee: false, hotLabel: 'FA CUP'
  },
  {
    id: 'cup-mci-fac-r3', competition: 'FA Cup',
    compTag: 'FA CUP · 2026/27', round: 'Third Round',
    home: 'mci', away: { name: 'FA Cup Opponent', short: null },
    awayLogoUrl: null, date: 'TBC', kickoff: 'TBC',
    tier: 'top', marquee: false, hotLabel: 'FA CUP'
  },
  {
    id: 'cup-mnu-fac-r3', competition: 'FA Cup',
    compTag: 'FA CUP · 2026/27', round: 'Third Round',
    home: 'mnu', away: { name: 'FA Cup Opponent', short: null },
    awayLogoUrl: null, date: 'TBC', kickoff: 'TBC',
    tier: 'top', marquee: false, hotLabel: 'FA CUP'
  },
  {
    id: 'cup-tot-fac-r3', competition: 'FA Cup',
    compTag: 'FA CUP · 2026/27', round: 'Third Round',
    home: 'tot', away: { name: 'FA Cup Opponent', short: null },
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
    home: 'lfc', away: { name: 'Carabao Opponent', short: null },
    awayLogoUrl: null, date: 'TBC', kickoff: 'TBC',
    tier: 'mid', marquee: false, hotLabel: 'CARABAO'
  },
  {
    id: 'cup-ars-cc-r3', competition: 'Carabao Cup',
    compTag: 'CARABAO CUP · 2026/27', round: 'Third Round',
    home: 'ars', away: { name: 'Carabao Opponent', short: null },
    awayLogoUrl: null, date: 'TBC', kickoff: 'TBC',
    tier: 'mid', marquee: false, hotLabel: 'CARABAO'
  },
  {
    id: 'cup-che-cc-r3', competition: 'Carabao Cup',
    compTag: 'CARABAO CUP · 2026/27', round: 'Third Round',
    home: 'che', away: { name: 'Carabao Opponent', short: null },
    awayLogoUrl: null, date: 'TBC', kickoff: 'TBC',
    tier: 'mid', marquee: false, hotLabel: 'CARABAO'
  },
  {
    id: 'cup-mci-cc-r3', competition: 'Carabao Cup',
    compTag: 'CARABAO CUP · 2026/27', round: 'Third Round',
    home: 'mci', away: { name: 'Carabao Opponent', short: null },
    awayLogoUrl: null, date: 'TBC', kickoff: 'TBC',
    tier: 'mid', marquee: false, hotLabel: 'CARABAO'
  },
  {
    id: 'cup-mnu-cc-r3', competition: 'Carabao Cup',
    compTag: 'CARABAO CUP · 2026/27', round: 'Third Round',
    home: 'mnu', away: { name: 'Carabao Opponent', short: null },
    awayLogoUrl: null, date: 'TBC', kickoff: 'TBC',
    tier: 'mid', marquee: false, hotLabel: 'CARABAO'
  },
  {
    id: 'cup-tot-cc-r3', competition: 'Carabao Cup',
    compTag: 'CARABAO CUP · 2026/27', round: 'Third Round',
    home: 'tot', away: { name: 'Carabao Opponent', short: null },
    awayLogoUrl: null, date: 'TBC', kickoff: 'TBC',
    tier: 'mid', marquee: false, hotLabel: 'CARABAO'
  },

];

/* ── Generic hospitality package includes — every fixture gets one
   Hospitality tab; exact tier/lounge/suite is discussed with a host
   rather than pinned to a fixed package name or map section. ── */
var ENG_HOSP_INC = ['Hospitality package for this fixture', 'Exact options (lounge, suite, seat category) discussed with your host', 'Named Onera host on WhatsApp from booking to full time', 'Official programme where available'];

/* ── HOME VENUE REGISTRY ─────────────────────────────── */
var _H = {
  ars: {
    name: 'ARSENAL', short: 'ARS', venue: 'Emirates Stadium', city: 'London',
    stdTag: 'Standard Seat · Emirates Stadium',
    stdIncludes: [
      'Match ticket in your chosen stand, Emirates Stadium',
      'Section confirmed before matchday — specify preference at enquiry',
      'Digital ticket delivery via the Arsenal FC app',
      'Named Onera host on WhatsApp from booking to full time'
    ],
    arrival: 'Arrive 1 hour 30 minutes before kick-off — 3 hours before if you have a hospitality package. Your digital ticket is scanned at the turnstile for your stand.',
    dining: 'Concourse food and drink available to purchase on arrival. Kiosks open 90 minutes before kick-off.',
    seated: 'Head to your stand when ready. Your row and seat number are in your digital ticket, confirmed by your host in advance.',
    ft: 'Concourse open post-match. Exit via your stand\'s turnstiles as directed. Your host is available on WhatsApp throughout.',
    faqs: [
      { q: 'How are tickets delivered?', a: 'All tickets are digital, delivered via email and WhatsApp by your host 48–72 hours before kick-off.' },
      { q: 'What if the fixture is rescheduled?', a: 'It happens in the Premier League. Your booking transfers to the new date automatically at no charge. You can also request a full refund up to 14 days before the original date — no forms, just tell your host.' },
      { q: 'Is the price genuinely all-inclusive?', a: 'Yes. The price on the page is what you pay at checkout. There are no booking fees, no "hospitality levies," no surprises. Every package includes exactly what\'s listed under What\'s Included.' },
      { q: 'What is the dress code?', a: 'Smart casual for Club Level and Executive Suite. No replica shirts, no training wear, no trainers. Think: what you\'d wear to a smart London restaurant. Standard seats have no dress code requirement.' },
      { q: 'Can I book for clients or a group?', a: 'Yes, and for groups of 3 or more we provide additional support — reserved seating blocks, one group invoice, and a dedicated group host. Contact us before booking to discuss.' },
      { q: 'When is payment taken?', a: 'Standard seats: payment is taken immediately and tickets issued. Hospitality packages: we confirm your specific seats first, then send a payment link — typically within 24–48 hours. You\'re never charged for seats we can\'t confirm in writing.' }
    ]
  },
  che: {
    name: 'CHELSEA', short: 'CHE', venue: 'Stamford Bridge', city: 'London',
    stdTag: 'Standard Seat · Stamford Bridge',
    stdIncludes: [
      'Match ticket in your chosen stand, Stamford Bridge',
      'Section confirmed before matchday — specify preference at enquiry',
      'Digital ticket delivery via the Chelsea FC app',
      'Named Onera host on WhatsApp from booking to full time'
    ],
    arrival: 'Arrive 1 hour 30 minutes before kick-off — 3 hours before if you have a hospitality package. Your digital ticket is scanned at the stand entrance.',
    dining: 'Concourse food and drink available to purchase on arrival. ',
    seated: 'Head to your stand when ready. Your row and seat are in your digital ticket, confirmed by your host beforehand.',
    ft: 'Concourse open post-match. Your host is reachable on WhatsApp throughout the day.',
    faqs: [
      { q: 'How are tickets delivered?', a: 'Tickets are delivered via email and WhatsApp by your host 48–72 hours before kick-off. Stamford Bridge hospitality includes a physical programme left on your seat.' },
      { q: 'What if the fixture is rescheduled?', a: 'Your booking transfers to the rescheduled date at no charge. Full refund available up to 14 days prior to the original date — your host handles it, no online forms required.' },
      { q: 'Is the price genuinely all-inclusive?', a: 'Yes. The listed price includes the hosted bar and programme. No surcharges are added at checkout — the price you see is the price you pay.' },
      { q: 'What is the dress code?', a: 'Smart casual for WestView Club Level and Executive Suite — no replica shirts, training tops or trainers. Stamford Bridge hospitality guests tend to dress as they would for a West London restaurant.' },
      { q: 'Can I book for clients or a group?', a: 'Yes. Groups of 3+ receive dedicated support: reserved adjacent seats, group invoice, and a host assigned specifically to your party. Call or message us to plan before booking.' },
      { q: 'When is payment taken?', a: 'Standard seats: immediately on checkout. Hospitality: only after we confirm your specific seats in writing — usually within 24–48 hours of your enquiry. No payment is collected until seats are confirmed.' }
    ]
  },
  lfc: {
    name: 'LIVERPOOL', short: 'LFC', venue: 'Anfield', city: 'Liverpool',
    stdTag: 'Standard Seat · Anfield',
    stdIncludes: [
      'Match ticket in your chosen stand, Anfield',
      'Section confirmed before matchday — specify preference at enquiry',
      'Digital ticket delivery via the Liverpool FC app',
      'Named Onera host on WhatsApp from booking to full time'
    ],
    arrival: 'Arrive 1 hour 30 minutes before kick-off — 3 hours before if you have a hospitality package. Your digital ticket is scanned at the stand entrance.',
    dining: 'Concourse food and drink available to purchase on arrival. ',
    seated: 'Head to your stand when ready. Your row and seat are in your digital ticket, confirmed by your host beforehand.',
    ft: 'Concourse open post-match. Your host is available on WhatsApp throughout the day.',
    faqs: [
      { q: 'How are tickets delivered?', a: 'Tickets are delivered via email and WhatsApp by your host 48–72 hours before kick-off. Anfield is electric — your host will also give you the best entrance route for your specific stand.' },
      { q: 'What if the fixture is rescheduled?', a: 'Your booking transfers automatically to the new date at no charge. Full refund available up to 14 days before the original date. Your host manages the change directly — no forms or hold music.' },
      { q: 'Is the price genuinely all-inclusive?', a: 'Yes. All hospitality, the full hosted bar and programme are included. The price on the page is the price at checkout — no booking fees, no hidden charges added afterwards.' },
      { q: 'What is the dress code?', a: 'Smart casual for Club Level and Executive Suite. No replica shirts or trainers in hospitality areas. Anfield\'s Main Stand Club is a relaxed but smart environment — think business casual.' },
      { q: 'Can I book for clients or a group?', a: 'Absolutely. Anfield hospitality works particularly well for client entertainment — the atmosphere is unlike anywhere else in football. For groups of 3+, we coordinate reserved seating blocks and produce one clean invoice. Speak to us before booking.' },
      { q: 'When is payment taken?', a: 'Standard seats: immediately. Hospitality packages: only after your specific seats are confirmed in writing by your host — typically within 24–48 hours. We don\'t take payment for seats we haven\'t confirmed.' }
    ]
  },
  mci: {
    name: 'MAN CITY', short: 'MCI', venue: 'Etihad Stadium', city: 'Manchester',
    stdTag: 'Standard Seat · Etihad Stadium',
    stdIncludes: [
      'Match ticket in your chosen stand, Etihad Stadium',
      'Section confirmed before matchday — specify preference at enquiry',
      'Digital ticket delivery via the Man City app',
      'Named Onera host on WhatsApp from booking to full time'
    ],
    arrival: 'Arrive 1 hour 30 minutes before kick-off — 3 hours before if you have a hospitality package. Your digital ticket is scanned at the stand entrance.',
    dining: 'Concourse food and drink available to purchase on arrival. ',
    seated: 'Head to your stand when ready. Your row and seat are in your digital ticket, confirmed by your host beforehand.',
    ft: 'Concourse open post-match. Your host is available on WhatsApp throughout the day.',
    faqs: [
      { q: 'How are tickets delivered?', a: 'Tickets are delivered via email and WhatsApp by your host 48–72 hours before kick-off. The Etihad\'s Tunnel Club has its own entrance — your host will meet you at the gate.' },
      { q: 'What if the fixture is rescheduled?', a: 'Your booking transfers to the new date at no charge. Full refund available up to 14 days before the original date. Your host handles everything — one message is all it takes.' },
      { q: 'Is the price genuinely all-inclusive?', a: 'Yes. Hosted bar and programme are all in the price shown. There are no additional charges at checkout.' },
      { q: 'What is the dress code?', a: 'Smart casual in the Tunnel Club and Executive Suites. No replica shirts or training tops. The Tunnel Club has a strong dress standard — treat it like a quality restaurant.' },
      { q: 'Can I book for clients or a group?', a: 'The Etihad is one of the best grounds for corporate entertainment in the country. Groups of 3+ receive dedicated coordination, reserved seating, and a single corporate invoice. Speak to us before booking.' },
      { q: 'When is payment taken?', a: 'Standard seats: immediately at checkout. Hospitality: after your seats are confirmed in writing by your host — within 24–48 hours. No charge is ever made before confirmation.' }
    ]
  },
  mnu: {
    name: 'MAN UTD', short: 'MNU', venue: 'Old Trafford', city: 'Manchester',
    stdTag: 'Standard Seat · Old Trafford',
    stdIncludes: [
      'Match ticket in your chosen stand, Old Trafford',
      'Section confirmed before matchday — specify preference at enquiry',
      'Digital ticket delivery via the Man Utd app',
      'Named Onera host on WhatsApp from booking to full time'
    ],
    arrival: 'Arrive 1 hour 30 minutes before kick-off — 3 hours before if you have a hospitality package. Your digital ticket is scanned at the stand entrance.',
    dining: 'Concourse food and drink available to purchase on arrival. ',
    seated: 'Head to your stand when ready. Your row and seat are in your digital ticket, confirmed by your host beforehand.',
    ft: 'Concourse open post-match. Your host is available on WhatsApp throughout the day.',
    faqs: [
      { q: 'How are tickets delivered?', a: 'Tickets are delivered via email and WhatsApp by your host 48–72 hours before kick-off. Old Trafford is a historic ground — your host will brief you on the best approach and arrival route.' },
      { q: 'What if the fixture is rescheduled?', a: 'Automatic transfer to the rescheduled date at no charge. Full refund available up to 14 days before the original date. Your host notifies you the moment a change is confirmed and manages the rebooking.' },
      { q: 'Is the price genuinely all-inclusive?', a: 'Yes. No hidden fees, hosted bar throughout and matchday programme. No additional charges are added at checkout.' },
      { q: 'What is the dress code?', a: 'Smart casual in Club Level and Executive Suites at Old Trafford. No replica shirts or trainers. If you\'re unsure, aim for what you\'d wear to a smart Manchester restaurant and you\'ll be fine.' },
      { q: 'Can I book for clients or a group?', a: 'Old Trafford is one of the most iconic settings in world sport — client entertainment here has a particular weight to it. Groups of 3+ receive dedicated group host support, reserved seating, and one invoice for your finance team. Talk to us first.' },
      { q: 'When is payment taken?', a: 'Standard seats: at checkout. Hospitality packages: only after your host confirms your specific seats — usually within 24–48 hours of enquiry. We will never charge you before seats are confirmed in writing.' }
    ]
  },
  tot: {
    name: 'TOTTENHAM', short: 'TOT', venue: 'Tottenham Hotspur Stadium', city: 'London',
    stdTag: 'Standard Seat · Tottenham Hotspur Stadium',
    stdIncludes: [
      'Match ticket in your chosen stand, Tottenham Hotspur Stadium',
      'Section confirmed before matchday — specify preference at enquiry',
      'Digital ticket delivery via the Spurs app',
      'Named Onera host on WhatsApp from booking to full time'
    ],
    arrival: 'Arrive 1 hour 30 minutes before kick-off — 3 hours before if you have a hospitality package. Your digital ticket is scanned at the stand entrance.',
    dining: 'Concourse food and drink available to purchase on arrival. ',
    seated: 'Head to your stand when ready. Your row and seat are in your digital ticket, confirmed by your host beforehand.',
    ft: 'Concourse open post-match. Your host is available on WhatsApp throughout the day.',
    faqs: [
      { q: 'How are tickets delivered?', a: 'Tickets are delivered via email and WhatsApp by your host 48–72 hours before kick-off. The stadium is fully cashless — your host will walk you through entry in advance so there are no surprises on the day.' },
      { q: 'What if the fixture is rescheduled?', a: 'Your booking transfers automatically to the rescheduled date at no charge. Full refund is available up to 14 days before the original date if the new date no longer works for you. No forms, no back-and-forth — your host sorts it.' },
      { q: 'Is the price genuinely all-inclusive?', a: 'Yes. Every price shown is per person and includes your match ticket, hosted bar, and the Onera service. Nothing is added at checkout. Gold Premium and Executive Box guests pay exactly what they see on the listing.' },
      { q: 'What is the dress code?', a: 'Smart casual throughout. In the Gold Premium and Executive Box areas, replica shirts and sports trainers are not permitted. Think collared shirts, smart trousers or a dress. If in doubt, your host is happy to advise before you travel.' },
      { q: 'Can I book for a group or corporate event?', a: 'Absolutely. Groups of six or more qualify for a dedicated Onera host, priority seating, and a group invoice for finance teams. Executive Boxes seat up to 12 and can be branded for corporate clients. Message us on WhatsApp or use the enquiry form and we\'ll put together a bespoke proposal.' },
      { q: 'When do I pay?', a: 'Standard tickets require full payment at the time of booking. For Gold Premium and Executive Box hospitality, a written confirmation is issued first and payment follows within 24 hours of that confirmation.' }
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

/* ── PRICING TIERS [std] per home venue ─── */
var _P = {
  ars: { b6: 215, top: 165, mid: 140, new: 115 },
  che: { b6: 205, top: 160, mid: 135, new: 110 },
  lfc: { b6: 225, top: 175, mid: 150, new: 125 },
  mci: { b6: 195, top: 155, mid: 130, new: 105 },
  mnu: { b6: 195, top: 150, mid: 125, new: 100 },
  tot: { b6: 205, top: 160, mid: 135, new: 110 }
};

/* ── SEAT COUNTS PER TIER ────────────────────────────── */
var _S = {
  b6:  { standard: 8  },
  top: { standard: 12 },
  mid: { standard: 18 },
  new: { standard: 24 }
};

/* ── AWAY SECTION package — offered alongside the home standard
   seat on every PL fixture page, for fans of the visiting club.
   Away allocations are a fixed Category 2 product, not tiered
   by opponent, so this is shared across every fixture. ── */
function _awayPackage() {
  return {
    name: 'AWAY SECTION', tag: 'AWAY SECTION · Category 2',
    defaultPrice: null,
    includes: [
      'Away section match ticket',
      'Stadium access with away supporters',
    ],
    type: 'enquire', featured: false, stripeLink: ''
  };
}

/* ── FIXTURE FACTORY ─────────────────────────────────── */
function _fix(hKey, aKey) {
  var h = _H[hKey];
  var a = _A[aKey];
  var tier = a.tier;
  var price = _P[hKey][tier];
  var seats = _S[tier];
  var id = 'fix-' + hKey + '-' + aKey;
  var sched = getFixtureDates()[id] || null;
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
    /* `tag` is the card's display badge; `competition` is the machine
       value filters group by. Without this the PL factory fixtures fell
       back to the badge text and showed up as a second, duplicate
       "PREMIER LEAGUE · 2026/27" option alongside 'Premier League'. */
    competition: 'Premier League',
    tag: 'PREMIER LEAGUE · 2026/27',
    marquee: false, hotLabel: null,
    imgLabel: h.venue + ' · 2026/27',
    awaySectionAvailable: false,
    seatsDefault: { standard: seats.standard, hospitality: seats.standard, away: 22 },
    packages: {
      standard: {
        name: 'STANDARD SEAT', tag: '', defaultPrice: null,
        includes: h.stdIncludes, type: 'enquire', featured: true,
        stripeLink: ''
      },
      hospitality: {
        name: 'HOSPITALITY', tag: '', defaultPrice: null,
        includes: ENG_HOSP_INC, type: 'enquire', stripeLink: ''
      },
      away: _awayPackage()
    },
    timeline: [
      { time: '12:00', label: 'HOSPITALITY', body: 'Pre-match dining applies only if you purchase a hospitality package — your host confirms details after booking.' },
      { time: '13:30', label: 'ARRIVAL',   body: h.arrival },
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
    /* true until the draw is made — Fixture Watch (admin or live sync)
       fills in the real opponent once one exists */
    placeholderOpp: !awayShort,
    tier:      tier,
    narrative: entry.competition + ' · ' + entry.round,
    tag:       entry.compTag,
    competition: entry.competition,
    round:     entry.round,
    marquee:   entry.marquee  || false,
    hotLabel:  entry.hotLabel || null,
    imgLabel:  h.venue + ' · ' + entry.competition,
    seatsDefault: { standard: seats.standard, hospitality: seats.standard },
    packages: {
      standard: {
        name: 'STANDARD SEAT', tag: '', defaultPrice: null,
        includes: h.stdIncludes, type: 'enquire', featured: true, stripeLink: ''
      },
      hospitality: {
        name: 'HOSPITALITY', tag: '', defaultPrice: null,
        includes: ENG_HOSP_INC, type: 'enquire', stripeLink: ''
      }
    },
    timeline: [
      { time: '12:00', label: 'HOSPITALITY', body: 'Pre-match dining applies only if you purchase a hospitality package — your host confirms details after booking.' },
      { time: '13:30', label: 'ARRIVAL',   body: h.arrival },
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
/* Shared standard seat data — referenced by all FIXTURES_DEFAULT entries */
var _stdTL = function(home, away, ko, venue) {
  var koStr = (ko && ko !== 'TBC') ? ko : '15:00';
  return [
    { time: '−90 MIN', label: 'GATES OPEN', body: 'Stadium gates open 90 minutes before kick-off. Your digital ticket is scanned at the turnstile. Times shown are indicative for a ' + koStr + ' kick-off and confirmed on fixture announcement.' },
    { time: 'PRE-MATCH', label: 'CONCOURSE', body: 'Concourse food and drink available to purchase. Head to your stand when ready. Your seat and row are in your digital ticket, confirmed by your host in advance.' },
    { time: koStr, label: 'KICK-OFF', body: home + ' v ' + away + ' — Premier League 2026/27.' },
    { time: 'FT +', label: 'FULL TIME', body: 'Concourse open post-match. Exit via your stand as directed by stadium announcements. Your Onera host is available on WhatsApp throughout the day.' }
  ];
};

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
    awaySectionAvailable: false,
    seatsDefault: { standard: 8, hospitality: 8, away: 22 },
    packages: {
      standard: {
        name: 'STANDARD SEAT', tag: '',
        defaultPrice: null,
        includes: _H.lfc.stdIncludes,
        type: 'enquire', featured: true,
      },
      hospitality: {
        name: 'HOSPITALITY', tag: '', defaultPrice: null,
        includes: ENG_HOSP_INC, type: 'enquire',
      },
      away: _awayPackage(),
    },
    timeline: _stdTL('Liverpool', 'Man City', 'TBC', 'Anfield'),
    faqs: [
      { q: 'How are tickets delivered?', a: 'Tickets are delivered via email and WhatsApp, released 48 hours before kick-off. In rare cases tickets may be issued in physical form — if so, your host will contact you to arrange delivery. Your Onera host pre-loads them and confirms via WhatsApp and email.' },
      { q: 'What if the fixture date changes?', a: 'If date or kick-off time changes, your booking transfers at no charge. Full refund available up to 14 days prior.' },
      { q: 'Is the price all-in?', a: 'Yes. The per-person price includes all hospitality, hosted bar and programme. No marketplace fees or surcharges.' },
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
    awaySectionAvailable: false,
    seatsDefault: { standard: 12, hospitality: 12, away: 22 },
    packages: {
      standard: {
        name: 'STANDARD SEAT', tag: '',
        defaultPrice: null,
        includes: _H.ars.stdIncludes,
        type: 'enquire', featured: true,
      },
      hospitality: {
        name: 'HOSPITALITY', tag: '', defaultPrice: null,
        includes: ENG_HOSP_INC, type: 'enquire',
      },
      away: _awayPackage(),
    },
    timeline: _stdTL('Arsenal', 'Tottenham', 'TBC', 'Emirates Stadium'),
    faqs: [
      { q: 'How are tickets delivered?', a: 'Tickets are delivered via email and WhatsApp, released 48 hours before kick-off. In rare cases tickets may be issued in physical form — if so, your host will contact you to arrange delivery.' },
      { q: 'What if the fixture date changes?', a: 'Full transfer or refund offered if date or kick-off changes.' },
      { q: 'Is the price all-in?', a: 'Yes. No hidden fees, hospitality, hosted bar and programme.' },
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
    awaySectionAvailable: false,
    seatsDefault: { standard: 16, hospitality: 16, away: 22 },
    packages: {
      standard: {
        name: 'STANDARD SEAT', tag: '',
        defaultPrice: null,
        includes: _H.mci.stdIncludes,
        type: 'enquire', featured: true,
      },
      hospitality: {
        name: 'HOSPITALITY', tag: '', defaultPrice: null,
        includes: ENG_HOSP_INC, type: 'enquire',
      },
      away: _awayPackage(),
    },
    timeline: _stdTL('Man City', 'Chelsea', 'TBC', 'Etihad Stadium'),
    faqs: [
      { q: 'How are tickets delivered?', a: 'Delivered via email and WhatsApp, released 48 hours before kick-off. In rare cases tickets may be issued in physical form — if so, your host will contact you to arrange delivery.' },
      { q: 'What if the fixture date changes?', a: 'Booking transfers or full refund offered.' },
      { q: 'Is the price all-in?', a: 'Yes. All prices per person include bar and programme.' },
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
    awaySectionAvailable: false,
    seatsDefault: { standard: 14, hospitality: 14, away: 22 },
    packages: {
      standard: {
        name: 'STANDARD SEAT', tag: '',
        defaultPrice: null,
        includes: _H.che.stdIncludes,
        type: 'enquire', featured: true,
      },
      hospitality: {
        name: 'HOSPITALITY', tag: '', defaultPrice: null,
        includes: ENG_HOSP_INC, type: 'enquire',
      },
      away: _awayPackage(),
    },
    timeline: _stdTL('Chelsea', 'Liverpool', 'TBC', 'Stamford Bridge'),
    faqs: [
      { q: 'How are tickets delivered?', a: 'Tickets are delivered via email and WhatsApp, released 48 hours before kick-off. In rare cases tickets may be issued in physical form — if so, your host will contact you to arrange delivery.' },
      { q: 'What if the fixture date changes?', a: 'Booking transfers or full refund offered up to 14 days prior.' },
      { q: 'Is the price all-in?', a: 'Yes. All prices per person include bar and programme.' },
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
    awaySectionAvailable: false,
    seatsDefault: { standard: 18, hospitality: 18, away: 22 },
    packages: {
      standard: {
        name: 'STANDARD SEAT', tag: '',
        defaultPrice: null,
        includes: _H.tot.stdIncludes,
        type: 'enquire', featured: true,
      },
      hospitality: {
        name: 'HOSPITALITY', tag: '', defaultPrice: null,
        includes: ENG_HOSP_INC, type: 'enquire',
      },
      away: _awayPackage(),
    },
    timeline: _stdTL('Tottenham', 'Man Utd', 'TBC', 'Tottenham Hotspur Stadium'),
    faqs: [
      { q: 'How are tickets delivered?', a: 'Delivered via email and WhatsApp, released 48 hours before kick-off. In rare cases tickets may be issued in physical form — if so, your host will contact you to arrange delivery.' },
      { q: 'What if the fixture date changes?', a: 'Booking transfers or full refund offered.' },
      { q: 'Is the price all-in?', a: 'Yes. All-inclusive — bar and programme.' },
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
    awaySectionAvailable: false,
    seatsDefault: { standard: 22, hospitality: 22, away: 22 },
    packages: {
      standard: {
        name: 'STANDARD SEAT', tag: '',
        defaultPrice: null,
        includes: _H.mnu.stdIncludes,
        type: 'enquire', featured: true,
      },
      hospitality: {
        name: 'HOSPITALITY', tag: '', defaultPrice: null,
        includes: ENG_HOSP_INC, type: 'enquire',
      },
      away: _awayPackage(),
    },
    timeline: _stdTL('Man Utd', 'Arsenal', 'TBC', 'Old Trafford'),
    faqs: [
      { q: 'How are tickets delivered?', a: 'Delivered via email and WhatsApp, released 48 hours before kick-off. In rare cases tickets may be issued in physical form — if so, your host will contact you to arrange delivery.' },
      { q: 'What if the fixture date changes?', a: 'Booking transfers or full refund offered.' },
      { q: 'Is the price all-in?', a: 'Yes. All prices per person include bar and programme.' },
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
   AWAY HOST REGISTRY — venue/city data for non-Big-Six PL
   clubs. Used by _nhFix() (their home fixtures) and by the
   Big Six "missing home fixture" audit fill below.
═══════════════════════════════════════════════════════ */
var _AH = {
  avl: { name: 'ASTON VILLA',    short: 'AVL', venue: 'Villa Park',                    city: 'Birmingham'  },
  bou: { name: 'BOURNEMOUTH',    short: 'BOU', venue: 'Vitality Stadium',               city: 'Bournemouth' },
  bre: { name: 'BRENTFORD',      short: 'BRE', venue: 'Gtech Community Stadium',        city: 'London'      },
  bha: { name: 'BRIGHTON',       short: 'BHA', venue: 'Amex Stadium',                   city: 'Brighton'    },
  cov: { name: 'COVENTRY',       short: 'COV', venue: 'Coventry Building Society Arena',city: 'Coventry'    },
  cry: { name: 'CRYSTAL PALACE', short: 'CRY', venue: 'Selhurst Park',                  city: 'London'      },
  eve: { name: 'EVERTON',        short: 'EVE', venue: 'Hill Dickinson Stadium',                  city: 'Liverpool'   },
  ful: { name: 'FULHAM',         short: 'FUL', venue: 'Craven Cottage',                 city: 'London'      },
  hul: { name: 'HULL CITY',      short: 'HUL', venue: 'MKM Stadium',                    city: 'Hull'        },
  ips: { name: 'IPSWICH',        short: 'IPS', venue: 'Portman Road',                   city: 'Ipswich'     },
  lee: { name: 'LEEDS UNITED',   short: 'LEE', venue: 'Elland Road',                    city: 'Leeds'       },
  new: { name: 'NEWCASTLE',      short: 'NEW', venue: "St James' Park",                 city: 'Newcastle'   },
  nfo: { name: "NOTT'M FOREST",  short: 'NFO', venue: 'City Ground',                    city: 'Nottingham'  },
  sun: { name: 'SUNDERLAND',     short: 'SUN', venue: 'Stadium of Light',               city: 'Sunderland'  },
};

/* ═══════════════════════════════════════════════════════
   NEW HOME CLUBS beyond the Big Six + ENGLAND at Wembley.
   Dates from the official 2026/27 releases (PL 19 Jun 2026,
   UEFA Nations League confirmed fixtures); kickoffs TBC
   until TV picks. Villa UCL games fill in after the
   27 Aug 2026 league-phase draw.
═══════════════════════════════════════════════════════ */
var _NH_HOSTS = {
  NEW: { name: 'NEWCASTLE',   venue: "St James' Park", city: 'Newcastle',  crest: TEAM_LOGOS.NEW },
  AVL: { name: 'ASTON VILLA', venue: 'Villa Park',     city: 'Birmingham', crest: TEAM_LOGOS.AVL },
  ENG: { name: 'ENGLAND',     venue: 'Wembley Stadium', city: 'London',    crest: TEAM_LOGOS.ENG },
};
/* the rest of the league joins as home clubs — venue data from _AH */
Object.keys(_AH).forEach(function (k) {
  var h = _AH[k];
  if (!_NH_HOSTS[h.short]) _NH_HOSTS[h.short] = { name: h.name, venue: h.venue, city: h.city, crest: TEAM_LOGOS[h.short] || null };
});
var _NH_FAQS = [
  { q: 'How are tickets delivered?', a: 'Tickets are delivered via email and WhatsApp, released 48 hours before kick-off. In rare cases tickets may be issued in physical form — if so, your host will contact you to arrange delivery.' },
  { q: 'What if the fixture date changes?', a: 'If date or kick-off time changes, your booking transfers at no charge. Full refund available up to 14 days prior.' },
  { q: 'Is the price all-in?', a: 'Yes. The per-person price includes your seat and host service. No marketplace fees or surcharges.' },
  { q: 'Can I book for someone else?', a: "Yes. Add your guest's details — your host will reach out to them directly with arrival information." },
];
function _nhFix(hostKey, oppName, oppShort, date, ko, opts) {
  var h = _NH_HOSTS[hostKey];
  opts = opts || {};
  var comp = opts.comp || 'Premier League';
  var pkgs = {
    standard: {
      name: 'STANDARD SEAT', tag: 'CENTRAL LONGSIDE · HOSTED',
      defaultPrice: null,
      includes: ['Reserved seat with clear view', 'Onera named host on WhatsApp', 'Digital matchday programme'],
      type: 'enquire', featured: true,
    },
  };
  var seats = { standard: 12 };
  /* Away Section is a PL-only product — European/cup opponents here
     are still TBC placeholders with no real travelling allocation yet */
  if (comp === 'Premier League') { pkgs.away = _awayPackage(); seats.away = 22; }
  return {
    id: 'nh-' + hostKey.toLowerCase() + '-' + oppShort.toLowerCase(),
    competition: comp,
    compTag: opts.compTag || 'PL · 2026/27',
    round: opts.round || 'Home fixture',
    home: h.name, away: oppName,
    homeShort: hostKey, awayShort: oppShort,
    homeLogo: h.crest, awayLogo: TEAM_LOGOS[oppShort] || null,
    venue: h.venue, city: h.city,
    /* Kick-off time follows the Premier League's own placeholder
       convention: once a matchday's date is fixed, every game not
       yet hand-picked for live TV defaults to the standard 15:00
       slot, and only moves once a broadcaster selection (opts.ko
       passed above) is confirmed. A date of 'TBC' means the fixture
       itself isn't fixed yet (cup draw pending), so the kickoff
       stays 'TBC' too. */
    date: date || 'TBC', kickoff: ko || (date && date !== 'TBC' ? '15:00' : 'TBC'),
    /* every stub call here (UCL/UEL/UECL opponents pending a draw)
       passes date:'TBC' — no real fixture ever does */
    placeholderOpp: (date || 'TBC') === 'TBC',
    narrative: opts.narr || (h.name + ' v ' + oppName + ' · ' + h.venue),
    tag: comp.toUpperCase() + ' · 2026/27',
    marquee: !!opts.marquee, hotLabel: opts.hot || '',
    imgLabel: h.venue + ' · 2026/27',
    awaySectionAvailable: false,
    tier: 'mid',
    seatsDefault: seats,
    packages: pkgs,
    timeline: _stdTL(h.name, oppName, ko || 'TBC', h.venue),
    faqs: _NH_FAQS,
  };
}
var NH_FIXTURES = [
  /* ── Newcastle United — St James' Park (PL release, 19 Jun 2026) ── */
  _nhFix('NEW', 'BOURNEMOUTH',    'BOU', '2026-09-05'),
  _nhFix('NEW', 'HULL CITY',      'HUL', '2026-09-19'),
  _nhFix('NEW', 'ASTON VILLA',    'AVL', '2026-10-17'),
  _nhFix('NEW', 'EVERTON',        'EVE', '2026-10-31'),
  _nhFix('NEW', 'ARSENAL',        'ARS', '2026-11-21'),
  _nhFix('NEW', 'SUNDERLAND',     'SUN', '2026-12-05', null, { marquee: true, hot: 'DERBY', narr: 'Tyne–Wear derby · St James\' Park' }),
  _nhFix('NEW', 'MAN CITY',       'MCI', '2026-12-26', null, { hot: 'BOXING DAY' }),
  _nhFix('NEW', "NOTT'M FOREST",  'NFO', '2026-12-30'),
  _nhFix('NEW', 'FULHAM',         'FUL', '2027-01-16'),
  _nhFix('NEW', 'BRIGHTON',       'BHA', '2027-01-30'),
  _nhFix('NEW', 'CHELSEA',        'CHE', '2027-02-10'),
  _nhFix('NEW', 'BRENTFORD',      'BRE', '2027-02-27'),
  _nhFix('NEW', 'LEEDS UNITED',   'LEE', '2027-03-20'),
  _nhFix('NEW', 'TOTTENHAM',      'TOT', '2027-04-17'),
  _nhFix('NEW', 'IPSWICH',        'IPS', '2027-04-24'),
  _nhFix('NEW', 'COVENTRY',       'COV', '2027-05-08'),
  _nhFix('NEW', 'CRYSTAL PALACE', 'CRY', '2027-05-23'),
  _nhFix('NEW', 'LIVERPOOL',      'LFC', 'TBC'),
  _nhFix('NEW', 'MAN UTD',        'MNU', 'TBC'),
  /* ── Aston Villa — Villa Park (PL release, 19 Jun 2026) ── */
  _nhFix('AVL', 'ARSENAL',        'ARS', '2026-08-31'),
  _nhFix('AVL', "NOTT'M FOREST",  'NFO', '2026-09-12'),
  _nhFix('AVL', 'BRENTFORD',      'BRE', '2026-10-10'),
  _nhFix('AVL', 'MAN CITY',       'MCI', '2026-10-24'),
  _nhFix('AVL', 'FULHAM',         'FUL', '2026-10-31'),
  _nhFix('AVL', 'SUNDERLAND',     'SUN', '2026-11-21'),
  _nhFix('AVL', 'EVERTON',        'EVE', '2026-12-02'),
  _nhFix('AVL', 'CRYSTAL PALACE', 'CRY', '2026-12-05'),
  _nhFix('AVL', 'LEEDS UNITED',   'LEE', '2026-12-26', null, { hot: 'BOXING DAY' }),
  _nhFix('AVL', 'LIVERPOOL',      'LFC', '2026-12-30'),
  _nhFix('AVL', 'MAN UTD',        'MNU', '2027-01-16'),
  _nhFix('AVL', 'IPSWICH',        'IPS', '2027-01-30'),
  _nhFix('AVL', 'BOURNEMOUTH',    'BOU', '2027-02-10'),
  _nhFix('AVL', 'CHELSEA',        'CHE', '2027-02-27'),
  _nhFix('AVL', 'HULL CITY',      'HUL', '2027-03-13'),
  _nhFix('AVL', 'BRIGHTON',       'BHA', '2027-04-10'),
  _nhFix('AVL', 'COVENTRY',       'COV', '2027-04-24'),
  _nhFix('AVL', 'TOTTENHAM',      'TOT', '2027-05-30'),
  _nhFix('AVL', 'NEWCASTLE',      'NEW', 'TBC'),
  /* Villa UCL league phase — opponents/dates after the 27 Aug draw */
  _nhFix('AVL', 'UCL OPPONENT 1', 'UC1', 'TBC', null, { comp: 'Champions League', compTag: 'UCL · 2026/27', round: 'League Phase' }),
  _nhFix('AVL', 'UCL OPPONENT 2', 'UC2', 'TBC', null, { comp: 'Champions League', compTag: 'UCL · 2026/27', round: 'League Phase' }),
  _nhFix('AVL', 'UCL OPPONENT 3', 'UC3', 'TBC', null, { comp: 'Champions League', compTag: 'UCL · 2026/27', round: 'League Phase' }),
  _nhFix('AVL', 'UCL OPPONENT 4', 'UC4', 'TBC', null, { comp: 'Champions League', compTag: 'UCL · 2026/27', round: 'League Phase' }),
  /* ── England — Wembley (UEFA Nations League, confirmed 13 Feb 2026) ── */
  _nhFix('ENG', 'SPAIN',   'SPA', '2026-09-26', '19:45', { comp: 'UEFA Nations League', compTag: 'UNL · 2026/27', round: 'League A · Matchday 1', marquee: true, hot: 'WEMBLEY', narr: 'England v Spain · Nations League opener under the arch' }),
  _nhFix('ENG', 'CZECHIA', 'CZE', '2026-10-06', '19:45', { comp: 'UEFA Nations League', compTag: 'UNL · 2026/27', round: 'League A · Matchday 4', narr: 'England v Czechia · Nations League at Wembley' }),
  _nhFix('ENG', 'CROATIA', 'CRO', '2026-11-12', '19:45', { comp: 'UEFA Nations League', compTag: 'UNL · 2026/27', round: 'League A · Matchday 5', narr: 'England v Croatia · Nations League at Wembley' }),
];

/* ── remaining 12 PL home clubs — full 2026/27 home schedules from the
   official release (ESPN club pages, 14 Jul 2026). Kickoffs TBC until
   TV picks; missing reverse fixtures stay TBC. ── */
var _PL_NAMES = { ARS: 'ARSENAL', CHE: 'CHELSEA', LFC: 'LIVERPOOL', MCI: 'MAN CITY', MNU: 'MAN UTD', TOT: 'TOTTENHAM', AVL: 'ASTON VILLA', BOU: 'BOURNEMOUTH', BRE: 'BRENTFORD', BHA: 'BRIGHTON', COV: 'COVENTRY', CRY: 'CRYSTAL PALACE', EVE: 'EVERTON', FUL: 'FULHAM', HUL: 'HULL CITY', IPS: 'IPSWICH', LEE: 'LEEDS UNITED', NEW: 'NEWCASTLE', NFO: "NOTT'M FOREST", SUN: 'SUNDERLAND' };
var _NH_SCHED = {
  BOU: { EVE: '2026-08-29', BRE: '2026-09-12', LFC: '2026-09-20', SUN: '2026-10-17', LEE: '2026-10-31', NFO: '2026-11-21', BHA: '2026-12-02', HUL: '2026-12-05', COV: '2026-12-19', AVL: '2027-01-02', IPS: '2027-01-16', FUL: '2027-01-30', CRY: '2027-02-20', TOT: '2027-03-03', NEW: '2027-03-13', MCI: '2027-04-10', ARS: '2027-04-24', MNU: '2027-05-08', CHE: '2027-05-23' },
  BRE: { TOT: '2026-08-22', SUN: '2026-09-05', CHE: '2026-09-18', LFC: '2026-10-17', NFO: '2026-10-31', EVE: '2026-11-21', ARS: '2026-12-02', MCI: '2026-12-05', NEW: '2026-12-19', CRY: '2027-01-02', BHA: '2027-01-16', MNU: '2027-01-30', COV: '2027-02-20', LEE: '2027-04-17', FUL: '2027-04-24', AVL: '2027-05-08', HUL: '2027-05-23', IPS: 'TBC', BOU: 'TBC' },
  BHA: { AVL: '2026-08-23', LEE: '2026-09-05', ARS: '2026-09-19', CRY: '2026-10-17', BRE: '2026-11-07', NEW: '2026-11-28', EVE: '2026-12-12', IPS: '2026-12-19', MNU: '2027-01-02', MCI: '2027-01-23', HUL: '2027-02-06', TOT: '2027-02-20', FUL: '2027-03-03', COV: '2027-03-20', CHE: '2027-04-17', NFO: '2027-05-01', SUN: '2027-05-08', LFC: '2027-05-23', BOU: 'TBC' },
  CRY: { MCI: '2026-08-28', IPS: '2026-09-12', NFO: '2026-10-10', NEW: '2026-10-24', LFC: '2026-11-07', MNU: '2026-12-12', ARS: '2026-12-26', CHE: '2027-01-06', TOT: '2027-01-23', COV: '2027-02-06', BRE: '2027-02-10', SUN: '2027-02-27', FUL: '2027-03-13', EVE: '2027-04-10', AVL: '2027-05-01', BHA: '2027-05-15', LEE: '2027-05-30', HUL: 'TBC', BOU: 'TBC' },
  EVE: { CRY: '2026-08-22', MNU: '2026-09-06', IPS: '2026-09-19', CHE: '2026-10-17', COV: '2026-11-07', LFC: '2026-11-28', FUL: '2026-12-05', SUN: '2026-12-26', MCI: '2026-12-30', AVL: '2027-01-06', BRE: '2027-01-23', TOT: '2027-03-20', BOU: '2027-04-17', BHA: '2027-04-24', HUL: '2027-05-08', ARS: '2027-05-23', NEW: 'TBC', LEE: 'TBC', NFO: 'TBC' },
  FUL: { CHE: '2026-08-24', CRY: '2026-09-05', MNU: '2026-09-20', HUL: '2026-10-17', NEW: '2026-11-07', BOU: '2026-11-28', BRE: '2026-12-12', BHA: '2026-12-26', ARS: '2026-12-30', TOT: '2027-01-06', AVL: '2027-01-23', MCI: '2027-02-06', NFO: '2027-02-10', LEE: '2027-02-27', LFC: '2027-03-20', SUN: '2027-04-17', EVE: '2027-05-01', IPS: '2027-05-08', COV: '2027-05-23' },
  HUL: { MNU: '2026-08-22', AVL: '2026-09-05', EVE: '2026-10-10', BRE: '2026-10-24', IPS: '2026-10-31', BHA: '2026-11-21', NFO: '2026-12-02', TOT: '2026-12-12', LFC: '2026-12-26', LEE: '2026-12-30', ARS: '2027-01-16', CRY: '2027-01-30', SUN: '2027-02-10', MCI: '2027-02-27', CHE: '2027-03-20', COV: '2027-04-17', BOU: '2027-05-01', FUL: '2027-05-15', NEW: '2027-05-30' },
  IPS: { SUN: '2026-08-22', LFC: '2026-09-04', FUL: '2026-10-10', NFO: '2026-10-24', BOU: '2026-11-07', AVL: '2026-11-28', NEW: '2026-12-12', BRE: '2026-12-26', CHE: '2026-12-30', COV: '2027-01-06', HUL: '2027-01-23', TOT: '2027-02-06', ARS: '2027-02-10', BHA: '2027-02-27', CRY: '2027-03-20', MNU: '2027-04-17', LEE: '2027-05-01', MCI: '2027-05-15', EVE: '2027-05-30' },
  LEE: { BRE: '2026-08-30', NEW: '2026-09-14', CRY: '2026-09-19', MNU: '2026-10-17', TOT: '2026-11-07', COV: '2026-11-28', IPS: '2026-12-05', FUL: '2026-12-19', EVE: '2027-01-02', MCI: '2027-01-06', CHE: '2027-01-23', BOU: '2027-02-06', AVL: '2027-02-20', HUL: '2027-03-03', BHA: '2027-03-13', NFO: '2027-04-10', LFC: '2027-04-24', ARS: '2027-05-08', SUN: '2027-05-23' },
  NFO: { LEE: '2026-08-22', TOT: '2026-09-05', COV: '2026-09-19', ARS: '2026-10-17', MCI: '2026-11-07', CHE: '2026-11-28', BHA: '2026-12-05', EVE: '2026-12-19', FUL: '2027-01-02', BOU: '2027-01-23', BRE: '2027-02-06', MNU: '2027-02-20', AVL: '2027-03-20', LFC: '2027-04-17', SUN: '2027-04-24', CRY: '2027-05-08', IPS: '2027-05-23', NEW: 'TBC', HUL: 'TBC' },
  SUN: { FUL: '2026-08-30', ARS: '2026-09-12', BHA: '2026-10-10', LEE: '2026-10-24', CHE: '2026-11-07', TOT: '2026-11-28', NFO: '2026-12-12', CRY: '2026-12-19', HUL: '2027-01-02', LFC: '2027-01-06', COV: '2027-01-23', AVL: '2027-02-06', EVE: '2027-02-20', MNU: '2027-03-03', BRE: '2027-03-13', IPS: '2027-04-10', NEW: '2027-05-01', BOU: '2027-05-15', MCI: '2027-05-30' },
  COV: { HUL: '2026-08-29', NEW: '2026-10-10', FUL: '2026-10-24', SUN: '2026-10-31', CRY: '2026-11-21', AVL: '2026-12-12', CHE: '2026-12-26', BRE: '2026-12-30', EVE: '2027-01-16', LEE: '2027-01-30', LFC: '2027-02-10', BOU: '2027-02-27', MCI: '2027-03-13', ARS: '2027-04-10', MNU: '2027-05-01', TOT: '2027-05-15', NFO: '2027-05-30', BHA: 'TBC', IPS: 'TBC' },
};
Object.keys(_NH_SCHED).forEach(function (hk) {
  Object.keys(_NH_SCHED[hk]).forEach(function (ok) {
    NH_FIXTURES.push(_nhFix(hk, _PL_NAMES[ok], ok, _NH_SCHED[hk][ok]));
  });
});
/* European placeholders (opponents/dates after the Aug-Sep 2026 draws):
   Bournemouth, Sunderland, Crystal Palace in the UEL; Brighton in the
   UECL — same pattern as the Big Six/Villa UCL stubs */
['BOU', 'SUN', 'CRY'].forEach(function (k) {
  for (var i = 1; i <= 4; i++) NH_FIXTURES.push(_nhFix(k, 'UEL OPPONENT ' + i, 'UE' + i, 'TBC', null, { comp: 'Europa League', compTag: 'UEL · 2026/27', round: 'League Phase' }));
});
for (var i = 1; i <= 4; i++) NH_FIXTURES.push(_nhFix('BHA', 'UECL OPPONENT ' + i, 'UC' + i, 'TBC', null, { comp: 'Conference League', compTag: 'UECL · 2026/27', round: 'League Phase' }));


/* ── Pricing helpers with localStorage override ─────── */
function getFixtures() {
  /* Merge PL home fixtures (each with its own Standard Seat + Away
     Section packages) with cup/European fixtures. Every match now
     has exactly one page, owned by the home club. */
  var cupBuilt  = CUP_FIXTURES.map(_fixCup).filter(Boolean);
  var allRaw    = FIXTURES_DEFAULT.concat(cupBuilt).concat(NH_FIXTURES);

  return allRaw.map(function(f) {
    var stored = JSON.parse(localStorage.getItem('onera_prices_' + f.id) || 'null');
    /* FIXTURE_DATES can override dates for any fixture (PL or cup) */
    var sched  = getFixtureDates()[f.id] || null;
    var sellerOverride = null;
    try { sellerOverride = localStorage.getItem('onera_seller_' + f.id); } catch (e) {}

    var base = Object.assign({}, f, {
      date:     sched ? sched.date    : (f.date    || 'TBC'),
      kickoff:  sched ? sched.kickoff : (f.kickoff || 'TBC'),
      tier:     f.tier || 'b6',
      sellerId: sellerOverride || f.sellerId || 'seller-primary',
    });

    /* Cup/European draw result — fills in the real opponent once one
       exists, from live sync or an admin Fixture Watch apply. Once
       filled, the fixture behaves exactly like any other. */
    if (base.placeholderOpp) {
      var draw = getCupOverrides()[f.id];
      if (draw) {
        base = Object.assign({}, base, {
          away:      draw.away,
          awayShort: draw.awayShort || '',
          awayLogo:  draw.awayLogo || (draw.awayShort ? (TEAM_LOGOS[draw.awayShort] || null) : null),
          date:      draw.date    || base.date,
          kickoff:   draw.kickoff || base.kickoff,
          narrative: base.home + ' v ' + draw.away + ' · ' + (base.competition || base.tag),
          placeholderOpp: false,
        });
      }
    }

    if (!stored) return base;
    var pkgs = Object.assign({}, base.packages, {
      standard: Object.assign({}, base.packages.standard, { defaultPrice: stored.standard != null ? stored.standard : base.packages.standard.defaultPrice }),
    });
    return Object.assign({}, base, {
      packages: pkgs,
      seatsDefault: Object.assign({}, base.seatsDefault, {
        standard: stored.seatsStd != null ? stored.seatsStd : base.seatsDefault.standard,
      }),
    });
  });
}

/* ── Returns true if a fixture has not yet been played ─ */
function isUpcoming(f) {
  if (!f.date || f.date === 'TBC') return true;
  var ko = f.kickoff && f.kickoff !== 'TBC' ? f.kickoff : '23:59';
  return new Date(f.date + 'T' + ko + ':00') > new Date();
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

/* ── Pricing display mode (admin setting) ─────────────────
   'enquire' (default): every price on the site shows "Enquire".
   'live': numeric prices display wherever one exists
   (admin per-fixture override > package defaultPrice). */
function getPriceMode() {
  try { return localStorage.getItem('onera_price_mode') === 'live' ? 'live' : 'enquire'; } catch (e) { return 'enquire'; }
}

function getLowestPrice(fixture) {
  if (getPriceMode() !== 'live') return null;
  if (!fixture || !fixture.packages || !fixture.packages.standard) return null;
  try {
    var st = JSON.parse(localStorage.getItem('onera_prices_' + fixture.id) || '{}');
    if (st.standard != null && st.standard > 0) return st.standard;
  } catch (e) {}
  var p = fixture.packages.standard.defaultPrice;
  return (p != null && p > 0) ? p : null;
}

/* ── Display currency (approximate conversion, GBP is canonical) ── */
var _FX = { GBP: { r: 1, s: '£' }, EUR: { r: 1.17, s: '€' }, USD: { r: 1.27, s: '$' } };
function getCurrency() {
  try { var c = localStorage.getItem('onera_currency'); return _FX[c] ? c : 'GBP'; } catch (e) { return 'GBP'; }
}
function fmt(p) {
  var c = _FX[getCurrency()];
  return c.s + Math.round(Number(p) * c.r).toLocaleString('en-GB');
}

function availInfo(fixture) {
  var total = fixture.seatsDefault.standard;
  /* no seat counts shown — availability is confirmed on enquiry */
  if (total <= 6)  return { label: 'LIMITED',           cls: 'avail-pill--hot' };
  if (total <= 18) return { label: 'LIMITED',           cls: 'avail-pill--mid' };
  return               { label: 'ENQUIRE TO CONFIRM',   cls: 'avail-pill--low' };
}


/* ── MISSING HOME FIXTURES (generated) — audit fill: AVL for all,
   BOU/IPS for CHE, BOU/HUL for LFC ── */
(function () {
  var ADD = {"ars":["avl"],"che":["avl","bou","ips"],"lfc":["avl","bou","hul"],"mci":["avl"],"mnu":["avl"],"tot":["avl"]};
  Object.keys(ADD).forEach(function (club) {
    ADD[club].forEach(function (opp) {
      var id = 'fix-' + club + '-' + opp;
      if (FIXTURES_DEFAULT.some(function (f) { return f.id === id; })) return;
      var proto = FIXTURES_DEFAULT.filter(function (f) { return f.id.indexOf('fix-' + club + '-') === 0 && !f.isAway; })[0];
      var oppH = _AH[opp];
      if (!proto || !oppH) return;
      var clone = JSON.parse(JSON.stringify(proto));
      clone.id = id;
      clone.away = oppH.name.toLowerCase().replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); });
      clone.awayShort = oppH.short;
      clone.awayLogo = (typeof TEAM_LOGOS !== 'undefined' && TEAM_LOGOS[oppH.short]) || null;
      clone.narrative = clone.home + ' v ' + clone.away + ' · Premier League 2026/27';
      clone.marquee = false;
      clone.tier = 'mid';
      FIXTURES_DEFAULT.push(clone);
    });
  });
})();

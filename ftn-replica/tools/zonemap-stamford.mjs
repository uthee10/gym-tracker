/* Stamford Bridge zone mapping — block ids → FTN categories.
   Derived from the live FTN map's fill groupings (Jul 2026):
   each category's blocks share a computed fill. */

const Z = {
  /* SL4/SU4 are split in half via synth below: the -A halves (nearer
     SL3/SU3) are away, the -H halves stay home shortside */
  'ss-lower': ['L08','L09','L10','L11','L12','L13','L14','L15','L16','SL4-H','SL5','SL6','SL7','SL8'],
  'ss-upper': ['U08','U09','U10','U11','U12','U13','U14','U15','U16','U17','SU4-H','SU5','SU6','SU7','SU8'],
  /* away section = Shed End: SU1-SU3 + half SU4 upper, SL1-SL3 + half SL4 lower */
  'away':     ['SL1','SL2','SL3','SL4-A','SU1','SU2','SU3','SU4-A'],
  'ls-lower': ['ELS4-1','ELS4-2','ELS4-3','ELN6-2','ELN6-3','ELN6-4','WL1','WL2','WL6','WL7','WL8'],
  /* halfway-line blocks: WL3-5 plus the ELS4/ELN6 blocks flanking the
     dugout/tunnel strip (ELS4-4 left of PRESS, ELN6-1 right of it) */
  'ls-lower-central': ['WL3','WL4','WL5','ELS4-4','ELN6-1'],
  'ls-upper': ['EU1','EU7'],
  'ls-upper-central': ['EU3','EU5','WESTVIEW-3','WESTVIEW-4','WESTVIEW-5','WESTVIEW-6'],
  'westview': ['WESTVIEW-1','WESTVIEW-2','WESTVIEW-7','WESTVIEW-8'],
  'vip-west': ['UTB-1','TAMBLING','CLARKE','HARRIS','DIRECTORS','DRAKE','BONETTI','HOLLINS','UTB-2','MILLENNIUM-SUITES','CANOVILLE-2'],
  'vip-east': ['CAPTIANS','CANOVILLE','CANALETTOS','EXEC-CLUB','OSSIES','CHAMPIONS','MANAGERS'],
  'boxes':    ['WEST-CLUB-BOXES','EAST-CLUB-BOXES','CHAMPIONS-CLUB-BOX'],
  'press':    ['PRESS','PRESS-3'],
};
const byId = {};
for (const [zone, ids] of Object.entries(Z)) ids.forEach(id => (byId[id] = zone));
/* source SL4/SU4 are replaced by the synth halves — skip the originals */
byId['SL4'] = null;
byId['SU4'] = null;

const LABELS = {
  'UTB-1': 'UTB', 'UTB-2': 'UTB',
  'CAPTIANS': "CAPTAINS'", 'DIRECTORS': "DIRECTORS'", 'OSSIES': "OSSIE'S",
  'CANALETTOS': "CANALETTO'S", 'CHAMPIONS': "CHAMPIONS'", 'MANAGERS': "MANAGERS'",
  'PRESS-3': 'PRESS',
  /* one label per split block — the away half stays unlabelled */
  'SL4-H': 'SL4', 'SU4-H': 'SU4', 'SL4-A': '', 'SU4-A': '',
};

/* away red used by FTN for SL1/SU1 — recolour the newly-away Shed End
   blocks to match (their FTN source fill is home blue) */
const AWAY_RED = '#F63C3C';
const FILL_OVERRIDES = { SL2: AWAY_RED, SL3: AWAY_RED, SU2: AWAY_RED, SU3: AWAY_RED };

export default {
  varName: 'STAMFORD_BRIDGE',
  meta: { name: 'Stamford Bridge', club: 'Chelsea', capacity: '41,798',
    standLabels: [
      { text: 'WEST STAND', side: 'top' }, { text: 'EAST STAND', side: 'bottom' },
      { text: 'SHED END', side: 'left' }, { text: 'MATTHEW HARDING', side: 'right' },
    ] },
  skip: ['LogoFTN', 'LogoFC'],
  zoneOf: id => byId[id],
  fillOf: id => FILL_OVERRIDES[id],
  label: id => LABELS[id] !== undefined ? LABELS[id] : id.replace(/^(WESTVIEW|CANOVILLE)-(\d)$/, '$1 $2').replace(/^(ELS4|ELN6)-\d$/, '$1').replace(/-/g, ' '),
  rotate: id => (id === 'CANOVILLE-2' || id === 'CHAMPIONS-CLUB-BOX') ? -45 : 0,
  fs: { 'CHAMPIONS-CLUB-BOX': 7, 'CANOVILLE-2': 8, 'SL7': 7, 'SL8': 7, 'WESTVIEW-1': 10, 'WESTVIEW-8': 10, 'UTB-1': 9, 'UTB-2': 9, 'L16': 9, 'U08': 10, 'L08': 10, 'CAPTIANS': 8 },
  nudge: {
    'CAPTIANS': [14, 0],
    /* corner blocks of the Westview/WL rows centroid slightly high —
       align with the rest of their row */
    'WESTVIEW-1': [0, 8.3], 'WESTVIEW-8': [0, 8.3],
    'WL1': [0, 3.2], 'WL7': [0, 2.9], 'WL8': [0, 3.2],
  },

  /* SL4/SU4 split into home/away halves: source rects
     SL4 = 84.61,381.71 59.16×101.63 · SU4 = 1.77,381.71 82.84×101.77.
     Lower halves (larger y, adjacent to SL3/SU3) are the away portion. */
  synth: [
    { id: 'SL4-H', rect: [84.61, 381.71, 59.16, 50.81], fill: '#4040BF' },
    { id: 'SL4-A', rect: [84.61, 432.52, 59.16, 50.82], fill: '#F63C3C' },
    { id: 'SU4-H', rect: [1.77, 381.71, 82.84, 50.88],  fill: '#4545A1' },
    { id: 'SU4-A', rect: [1.77, 432.59, 82.84, 50.89],  fill: '#F63C3C' },
  ],

  /* inner edges that enclose the pitch surround */
  surround: {
    left:   id => /^SL[1-8]$/.test(id),
    right:  id => /^L(0[89]|1[0-6])$/.test(id),
    top:    id => /^WL[1-8]$/.test(id),
    bottom: id => /^EL[SN]/.test(id) || id === 'PRESS',
  },

  /* FTN categories, in FTN's page order. from = lowest live FTN price seen. */
  zones: [
    { id: 'ss-lower', name: 'Shortside Lower Level',       from: '275.12' },
    { id: 'ss-upper', name: 'Shortside Upper Level',       from: '261.04' },
    { id: 'ls-lower', name: 'Longside Lower Level',        from: '252.40' },
    { id: 'ls-lower-central', name: 'Central Longside Lower', from: '252.40' },
    { id: 'ls-upper', name: 'Longside Upper Level',        from: '281.64' },
    { id: 'ls-upper-central', name: 'Central Longside Upper', from: '281.64' },
    { id: 'westview', name: 'Westview',                    from: '267.20' },
    { id: 'vip-east', name: 'East Stand VIP Hospitality',  from: '267.20' },
    { id: 'vip-west', name: 'West Stand VIP Hospitality',  from: '287.60' },
    { id: 'boxes',    name: 'Executive Club Boxes',        from: '452.00' },
    { id: 'away',     name: 'Away Section',                from: null },
    { id: 'press',    name: 'Press', from: null, hidden: true },
  ],

  /* Ticket rows in live FTN order (prices captured 4 Jul 2026) */
  listings: [
    { zone: 'ss-upper', price: 261.04, notes: ['Single Seats', 'Adult Tickets', 'Clear View'] },
    { zone: 'ss-upper', price: 261.04, notes: ['Up To 2 Seats Together', 'Adult Tickets', 'Clear View'] },
    { zone: 'ss-upper', price: 263.66, notes: ['Up To 2 Seats Together', 'Adult Tickets', 'Clear View'] },
    { zone: 'westview', price: 267.20, notes: ['Up To 2 Seats Together', 'Chelsea Area', 'Adult Tickets', 'Clear View'] },
    { zone: 'vip-east', price: 267.20, notes: ['Up To 2 Seats Together', 'Chelsea Area', 'Adult Tickets', 'Clear View'] },
    { zone: 'ls-lower', price: 252.40, notes: ['Up To 2 Seats Together', 'Adult Tickets', 'Clear View'] },
    { zone: 'ss-lower', price: 275.12, notes: ['Single Seats', 'Adult Tickets', 'Clear View'] },
    { zone: 'ss-upper', price: 278.81, notes: ['Up To 2 Seats Together', 'Adult Tickets', 'Clear View'] },
    { zone: 'ss-upper', price: 280.80, notes: ['Row: FIRST ROW', 'Up To 2 Seats Together', 'Adult Tickets'] },
    { zone: 'ls-upper', price: 281.64, notes: ['Single Seats', 'Adult Tickets', 'Clear View'] },
    { zone: 'ls-upper', price: 281.64, notes: ['Up To 2 Seats Together', 'Adult Tickets', 'Clear View'] },
    { zone: 'westview', price: 282.27, notes: ['Up To 2 Seats Together', 'Chelsea Area', 'Adult Tickets'] },
    { zone: 'ls-upper', price: 284.47, notes: ['Up To 2 Seats Together', 'Adult Tickets', 'Clear View'] },
    { zone: 'vip-west', price: 287.60, notes: ['Up To 2 Seats Together', 'Chelsea Area', 'Adult Tickets', 'Clear View'] },
    { zone: 'ss-upper', price: 290.35, notes: ['Up To 2 Seats Together', 'Adult Tickets', 'Clear View'] },
    { zone: 'vip-east', price: 294.28, notes: ['Up To 2 Seats Together', 'Chelsea Area', 'Adult Tickets', 'Clear View'] },
    { zone: 'boxes',    price: 452.00, notes: ['Private Box — 8 Seats', 'Chelsea Area', 'Catering Included'] },
  ],
};

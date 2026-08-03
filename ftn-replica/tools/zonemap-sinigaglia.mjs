/* Stadio Giuseppe Sinigaglia zone mapping — finalized from FTN fill groups (2026-08-03) */

const byId = {
  'DISTINI-PARTERRE-1': 'cat3',
  'DISTINI-PARTERRE-2': 'cat3',
  'TRIBUNA-COPERTA-1': 'cat1',
  'TRIBUNA-COPERTA-2': 'cat2',
  'TRIBUNA-COPERTA-3': 'cat2',
  'TRIBUNA-COPERTA-4': 'cat2',
  'TRIBUNA-COPERTA-5': 'cat2',
  'TRIBUNA-COPERTA-6': 'cat2',
  'TRIBUNA-COPERTA7': 'cat2',
  'TRIBUNA-COPERTA-8': 'cat2',
  'TRIBUNA-COPERTA-9': 'cat3',
  'TRIBUNA-D-ONORE-1': 'cat3',
  'CURVA-1': 'cat2',
  'CURVA-2': 'cat2',
};

export default {
  varName: 'SINIGAGLIA',
  meta: {"name":"Stadio Giuseppe Sinigaglia","club":"Como 1907","capacity":"13,602"},
  skip: [],
  zoneOf: id => byId[id],
  label: id => id.replace(/^_/, '').replace(/-/g, ' '),
  rotate: () => 0,
  fs: {},
  nudge: {},
  surroundRect: null,
  extraLabels: null,
  pitchRect: null,
  pitchVerbatim: false,
  synth: null,
  zones: [
    { id: 'cat3', name: 'Category 3', from: '250.00' },
    { id: 'cat1', name: 'Category 1', from: '264.00' },
    { id: 'cat2', name: 'Category 2', from: '278.00' },
  ],
  listings: [
    { zone: 'cat3', price: 250.00, notes: ['Up To 2 Seats Together', 'Adult Tickets', 'Clear View'] },
    { zone: 'cat1', price: 264.00, notes: ['Up To 2 Seats Together', 'Adult Tickets', 'Clear View'] },
    { zone: 'cat2', price: 278.00, notes: ['Up To 2 Seats Together', 'Adult Tickets', 'Clear View'] },
  ],
};

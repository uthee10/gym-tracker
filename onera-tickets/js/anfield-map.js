/* ═══════════════════════════════════════════════════════
   ONERA — Anfield Interactive Map
   Block-level SVG, stand filter tabs, info panel.
   Accurate block data from footballticketnet.com.
   Loaded on event.html only when homeKey === 'liv'.
═══════════════════════════════════════════════════════ */

var AF_COLORS = {
  bg:       '#0a0f14',
  bowl:     '#12191f',
  pitch:    '#1b4a28',
  line:     'rgba(255,255,255,0.45)',
  std:      '#2d6b4a',
  stdHov:   '#3d8b60',
  stdAct:   '#4aab74',
  away:     '#6b4a10',
  awayHov:  '#c98020',
  awayOff:  '#252525',
  border:   'rgba(180,175,165,0.15)',
  label:    'rgba(200,197,190,0.82)',
  labelSm:  'rgba(200,197,190,0.55)',
};

/* ── Kenny Dalglish Stand (TOP) ─────────────────────── */
/* CE row — Upper (y=2..48): 9 blocks across x=155..445 */
var _ceW = Math.round((445 - 155) / 9); /* ~32 per block */
var _ce = [
  { id:'CE1', label:'CE1', x:155 + 0*_ceW },
  { id:'CE2', label:'CE2', x:155 + 1*_ceW },
  { id:'CE3', label:'CE3', x:155 + 2*_ceW },
  { id:'CE4', label:'CE4', x:155 + 3*_ceW },
  { id:'CE5', label:'CE5', x:155 + 4*_ceW },
  { id:'CE6', label:'CE6', x:155 + 5*_ceW },
  { id:'CE7', label:'CE7', x:155 + 6*_ceW },
  { id:'CE8', label:'CE8', x:155 + 7*_ceW },
  { id:'CE9', label:'CE9', x:155 + 8*_ceW },
];

/* KG–KP row — Lower (y=48..110): 8 blocks across x=155..445 */
var _kgW = Math.round((445 - 155) / 8); /* ~36 per block */
var _kg = [
  { id:'KG', label:'KG', x:155 + 0*_kgW },
  { id:'KH', label:'KH', x:155 + 1*_kgW },
  { id:'KJ', label:'KJ', x:155 + 2*_kgW },
  { id:'KK', label:'KK', x:155 + 3*_kgW },
  { id:'KL', label:'KL', x:155 + 4*_kgW },
  { id:'KM', label:'KM', x:155 + 5*_kgW },
  { id:'KN', label:'KN', x:155 + 6*_kgW },
  { id:'KP', label:'KP', x:155 + 7*_kgW },
];

/* ── Anfield Road End (LEFT) ────────────────────────── */
/* AU col — outer (x=2..52): 8 blocks top→bottom y=110..315 */
var _auH = Math.round((315 - 110) / 8); /* ~25 per block */
var _au = [
  { id:'AU1', label:'AU1', y:110 + 0*_auH },
  { id:'AU2', label:'AU2', y:110 + 1*_auH },
  { id:'AU3', label:'AU3', y:110 + 2*_auH },
  { id:'AU4', label:'AU4', y:110 + 3*_auH },
  { id:'AU5', label:'AU5', y:110 + 4*_auH },
  { id:'AU6', label:'AU6', y:110 + 5*_auH },
  { id:'AU7', label:'AU7', y:110 + 6*_auH },
  { id:'AU8', label:'AU8', y:110 + 7*_auH },
];

/* AM col — middle (x=52..100): 8 blocks top→bottom y=110..315 */
var _am = [
  { id:'AM1', label:'AM1', y:110 + 0*_auH },
  { id:'AM2', label:'AM2', y:110 + 1*_auH },
  { id:'AM3', label:'AM3', y:110 + 2*_auH },
  { id:'AM4', label:'AM4', y:110 + 3*_auH },
  { id:'AM5', label:'AM5', y:110 + 4*_auH },
  { id:'AM6', label:'AM6', y:110 + 5*_auH },
  { id:'AM7', label:'AM7', y:110 + 6*_auH },
  { id:'AM8', label:'AM8', y:110 + 7*_auH },
];

/* AL col — inner (x=100..155): 9 blocks top→bottom y=110..315. AL6–AL9 = away */
var _alH = Math.round((315 - 110) / 9); /* ~22 per block */
var _al = [
  { id:'AL1', label:'AL1', y:110 + 0*_alH, away:false },
  { id:'AL2', label:'AL2', y:110 + 1*_alH, away:false },
  { id:'AL3', label:'AL3', y:110 + 2*_alH, away:false },
  { id:'AL4', label:'AL4', y:110 + 3*_alH, away:false },
  { id:'AL5', label:'AL5', y:110 + 4*_alH, away:false },
  { id:'AL6', label:'AL6', y:110 + 5*_alH, away:true  },
  { id:'AL7', label:'AL7', y:110 + 6*_alH, away:true  },
  { id:'AL8', label:'AL8', y:110 + 7*_alH, away:true  },
  { id:'AL9', label:'AL9', y:110 + 8*_alH, away:true  },
];

/* ── The Kop (RIGHT) ────────────────────────────────── */
/* 102–109 col — inner (x=445..500): 8 blocks top→bottom y=110..315 */
var _k1H = Math.round((315 - 110) / 8); /* ~25 per block */
var _k1 = [
  { id:'102', label:'102', y:110 + 0*_k1H },
  { id:'103', label:'103', y:110 + 1*_k1H },
  { id:'104', label:'104', y:110 + 2*_k1H },
  { id:'105', label:'105', y:110 + 3*_k1H },
  { id:'106', label:'106', y:110 + 4*_k1H },
  { id:'107', label:'107', y:110 + 5*_k1H },
  { id:'108', label:'108', y:110 + 6*_k1H },
  { id:'109', label:'109', y:110 + 7*_k1H },
];

/* 202–208 col — middle (x=500..548): 7 blocks top→bottom */
var _k2H = Math.round((315 - 110) / 7); /* ~29 per block */
var _k2 = [
  { id:'202', label:'202', y:110 + 0*_k2H },
  { id:'203', label:'203', y:110 + 1*_k2H },
  { id:'204', label:'204', y:110 + 2*_k2H },
  { id:'205', label:'205', y:110 + 3*_k2H },
  { id:'206', label:'206', y:110 + 4*_k2H },
  { id:'207', label:'207', y:110 + 5*_k2H },
  { id:'208', label:'208', y:110 + 6*_k2H },
];

/* 304–306 col — outer (x=548..598): 3 blocks top→bottom */
var _k3H = Math.round((315 - 110) / 3); /* ~68 per block */
var _k3 = [
  { id:'304', label:'304', y:110 + 0*_k3H },
  { id:'305', label:'305', y:110 + 1*_k3H },
  { id:'306', label:'306', y:110 + 2*_k3H },
];

/* ── Main Stand (BOTTOM) ────────────────────────────── */
/* L row (y=315..358): 16 blocks across x=155..445 */
var _lW = (445 - 155) / 16; /* ~18.125 per block */
var _lRow = [
  { id:'L1',  label:'L1',  x:155 + 0*_lW },
  { id:'L2',  label:'L2',  x:155 + 1*_lW },
  { id:'L3',  label:'L3',  x:155 + 2*_lW },
  { id:'L4',  label:'L4',  x:155 + 3*_lW },
  { id:'L5',  label:'L5',  x:155 + 4*_lW },
  { id:'L6',  label:'L6',  x:155 + 5*_lW },
  { id:'L7',  label:'L7',  x:155 + 6*_lW },
  { id:'L8',  label:'L8',  x:155 + 7*_lW },
  { id:'L9',  label:'L9',  x:155 + 8*_lW },
  { id:'L10', label:'L10', x:155 + 9*_lW },
  { id:'L11', label:'L11', x:155 + 10*_lW },
  { id:'L12', label:'L12', x:155 + 11*_lW },
  { id:'L13', label:'L13', x:155 + 12*_lW },
  { id:'L14', label:'L14', x:155 + 13*_lW },
  { id:'L15', label:'L15', x:155 + 14*_lW },
  { id:'L16', label:'L16', x:155 + 15*_lW },
];

/* M row (y=358..394): 9 blocks across x=155..445 */
var _mW = (445 - 155) / 9; /* ~32.2 per block */
var _mRow = [
  { id:'M1', label:'M1', x:155 + 0*_mW },
  { id:'M2', label:'M2', x:155 + 1*_mW },
  { id:'M3', label:'M3', x:155 + 2*_mW },
  { id:'M4', label:'M4', x:155 + 3*_mW },
  { id:'M5', label:'M5', x:155 + 4*_mW },
  { id:'M6', label:'M6', x:155 + 5*_mW },
  { id:'M7', label:'M7', x:155 + 6*_mW },
  { id:'M8', label:'M8', x:155 + 7*_mW },
  { id:'M9', label:'M9', x:155 + 8*_mW },
];

/* U row (y=394..428): 9 blocks across x=155..445 */
var _uRow = [
  { id:'U1', label:'U1', x:155 + 0*_mW },
  { id:'U2', label:'U2', x:155 + 1*_mW },
  { id:'U3', label:'U3', x:155 + 2*_mW },
  { id:'U4', label:'U4', x:155 + 3*_mW },
  { id:'U5', label:'U5', x:155 + 4*_mW },
  { id:'U6', label:'U6', x:155 + 5*_mW },
  { id:'U7', label:'U7', x:155 + 6*_mW },
  { id:'U8', label:'U8', x:155 + 7*_mW },
  { id:'U9', label:'U9', x:155 + 8*_mW },
];

/* ── Stand groups for filter tabs ───────────────────── */
var AF_STAND_GROUPS = {
  'dalglish':    ['CE1','CE2','CE3','CE4','CE5','CE6','CE7','CE8','CE9',
                  'KG','KH','KJ','KK','KL','KM','KN','KP'],
  'anfield_road':['AU1','AU2','AU3','AU4','AU5','AU6','AU7','AU8',
                  'AM1','AM2','AM3','AM4','AM5','AM6','AM7','AM8',
                  'AL1','AL2','AL3','AL4','AL5','AL6','AL7','AL8','AL9'],
  'kop':         ['102','103','104','105','106','107','108','109',
                  '202','203','204','205','206','207','208',
                  '304','305','306'],
  'main':        ['L1','L2','L3','L4','L5','L6','L7','L8','L9','L10','L11','L12','L13','L14','L15','L16',
                  'M1','M2','M3','M4','M5','M6','M7','M8','M9',
                  'U1','U2','U3','U4','U5','U6','U7','U8','U9'],
};

/* ── Human-readable info per block ─────────────────── */
var AF_BLOCK_INFO = {
  /* Sir Kenny Dalglish Stand — Upper (CE row) */
  CE1:{stand:'Sir Kenny Dalglish Stand',sub:'Dalglish Upper · CE1',desc:'Kenny Dalglish Stand Upper, Block CE1. Elevated view of the full pitch from the east side, towards the Anfield Road End.'},
  CE2:{stand:'Sir Kenny Dalglish Stand',sub:'Dalglish Upper · CE2',desc:'Kenny Dalglish Stand Upper, Block CE2. Elevated view of the full pitch from the east side.'},
  CE3:{stand:'Sir Kenny Dalglish Stand',sub:'Dalglish Upper · CE3',desc:'Kenny Dalglish Stand Upper, Block CE3. Elevated view of the full pitch from the east side.'},
  CE4:{stand:'Sir Kenny Dalglish Stand',sub:'Dalglish Upper · CE4',desc:'Kenny Dalglish Stand Upper, Block CE4. Elevated view of the full pitch from the east side.'},
  CE5:{stand:'Sir Kenny Dalglish Stand',sub:'Dalglish Upper · CE5',desc:'Kenny Dalglish Stand Upper, Block CE5. Elevated view of the full pitch from the east side.'},
  CE6:{stand:'Sir Kenny Dalglish Stand',sub:'Dalglish Upper · CE6',desc:'Kenny Dalglish Stand Upper, Block CE6. Elevated view of the full pitch from the east side.'},
  CE7:{stand:'Sir Kenny Dalglish Stand',sub:'Dalglish Upper · CE7',desc:'Kenny Dalglish Stand Upper, Block CE7. Elevated view of the full pitch from the east side.'},
  CE8:{stand:'Sir Kenny Dalglish Stand',sub:'Dalglish Upper · CE8',desc:'Kenny Dalglish Stand Upper, Block CE8. Elevated view of the full pitch from the east side.'},
  CE9:{stand:'Sir Kenny Dalglish Stand',sub:'Dalglish Upper · CE9',desc:'Kenny Dalglish Stand Upper, Block CE9. Elevated view of the full pitch from the east side, towards The Kop.'},
  /* Sir Kenny Dalglish Stand — Lower (KG–KP row) */
  KG:{stand:'Sir Kenny Dalglish Stand',sub:'Dalglish Lower · KG',desc:'Kenny Dalglish Stand Lower, Block KG. East side of the pitch at Anfield, close to the Anfield Road End corner.'},
  KH:{stand:'Sir Kenny Dalglish Stand',sub:'Dalglish Lower · KH',desc:'Kenny Dalglish Stand Lower, Block KH. East side of the pitch at Anfield.'},
  KJ:{stand:'Sir Kenny Dalglish Stand',sub:'Dalglish Lower · KJ',desc:'Kenny Dalglish Stand Lower, Block KJ. East side of the pitch at Anfield.'},
  KK:{stand:'Sir Kenny Dalglish Stand',sub:'Dalglish Lower · KK',desc:'Kenny Dalglish Stand Lower, Block KK. Central position along the east side of the pitch.'},
  KL:{stand:'Sir Kenny Dalglish Stand',sub:'Dalglish Lower · KL',desc:'Kenny Dalglish Stand Lower, Block KL. Central position along the east side of the pitch.'},
  KM:{stand:'Sir Kenny Dalglish Stand',sub:'Dalglish Lower · KM',desc:'Kenny Dalglish Stand Lower, Block KM. East side of the pitch at Anfield.'},
  KN:{stand:'Sir Kenny Dalglish Stand',sub:'Dalglish Lower · KN',desc:'Kenny Dalglish Stand Lower, Block KN. East side of the pitch at Anfield.'},
  KP:{stand:'Sir Kenny Dalglish Stand',sub:'Dalglish Lower · KP',desc:'Kenny Dalglish Stand Lower, Block KP. East side of the pitch at Anfield, close to The Kop corner.'},
  /* Anfield Road End — Upper (AU col) */
  AU1:{stand:'Anfield Road End',sub:'Anfield Road Upper · AU1',desc:'Anfield Road End Upper, Block AU1. Elevated goal-end view from the north stand, towards the top corner.'},
  AU2:{stand:'Anfield Road End',sub:'Anfield Road Upper · AU2',desc:'Anfield Road End Upper, Block AU2. Elevated goal-end view from the north stand.'},
  AU3:{stand:'Anfield Road End',sub:'Anfield Road Upper · AU3',desc:'Anfield Road End Upper, Block AU3. Elevated goal-end view from the north stand.'},
  AU4:{stand:'Anfield Road End',sub:'Anfield Road Upper · AU4',desc:'Anfield Road End Upper, Block AU4. Elevated goal-end view from the north stand.'},
  AU5:{stand:'Anfield Road End',sub:'Anfield Road Upper · AU5',desc:'Anfield Road End Upper, Block AU5. Elevated goal-end view from the north stand.'},
  AU6:{stand:'Anfield Road End',sub:'Anfield Road Upper · AU6',desc:'Anfield Road End Upper, Block AU6. Elevated goal-end view from the north stand.'},
  AU7:{stand:'Anfield Road End',sub:'Anfield Road Upper · AU7',desc:'Anfield Road End Upper, Block AU7. Elevated goal-end view from the north stand.'},
  AU8:{stand:'Anfield Road End',sub:'Anfield Road Upper · AU8',desc:'Anfield Road End Upper, Block AU8. Elevated goal-end view from the north stand.'},
  /* Anfield Road End — Middle (AM col) */
  AM1:{stand:'Anfield Road End',sub:'Anfield Road Middle · AM1',desc:'Anfield Road End Middle, Block AM1. Mid-tier goal-end view from the north stand.'},
  AM2:{stand:'Anfield Road End',sub:'Anfield Road Middle · AM2',desc:'Anfield Road End Middle, Block AM2. Mid-tier goal-end view from the north stand.'},
  AM3:{stand:'Anfield Road End',sub:'Anfield Road Middle · AM3',desc:'Anfield Road End Middle, Block AM3. Mid-tier goal-end view from the north stand.'},
  AM4:{stand:'Anfield Road End',sub:'Anfield Road Middle · AM4',desc:'Anfield Road End Middle, Block AM4. Mid-tier goal-end view from the north stand.'},
  AM5:{stand:'Anfield Road End',sub:'Anfield Road Middle · AM5',desc:'Anfield Road End Middle, Block AM5. Mid-tier goal-end view from the north stand.'},
  AM6:{stand:'Anfield Road End',sub:'Anfield Road Middle · AM6',desc:'Anfield Road End Middle, Block AM6. Mid-tier goal-end view from the north stand.'},
  AM7:{stand:'Anfield Road End',sub:'Anfield Road Middle · AM7',desc:'Anfield Road End Middle, Block AM7. Mid-tier goal-end view from the north stand.'},
  AM8:{stand:'Anfield Road End',sub:'Anfield Road Middle · AM8',desc:'Anfield Road End Middle, Block AM8. Mid-tier goal-end view from the north stand.'},
  /* Anfield Road End — Lower (AL col, AL6–AL9 = away) */
  AL1:{stand:'Anfield Road End',sub:'Anfield Road Lower · AL1',desc:'Anfield Road End Lower, Block AL1. Close to the pitch at the north goal end.'},
  AL2:{stand:'Anfield Road End',sub:'Anfield Road Lower · AL2',desc:'Anfield Road End Lower, Block AL2. Close to the pitch at the north goal end.'},
  AL3:{stand:'Anfield Road End',sub:'Anfield Road Lower · AL3',desc:'Anfield Road End Lower, Block AL3. Close to the pitch at the north goal end.'},
  AL4:{stand:'Anfield Road End',sub:'Anfield Road Lower · AL4',desc:'Anfield Road End Lower, Block AL4. Close to the pitch at the north goal end.'},
  AL5:{stand:'Anfield Road End',sub:'Anfield Road Lower · AL5',desc:'Anfield Road End Lower, Block AL5. Close to the pitch at the north goal end.'},
  AL6:{stand:'Anfield Road End',sub:'Anfield Road Lower · AL6 (Away)',desc:'Away allocation — Anfield Road End Lower.',away:true},
  AL7:{stand:'Anfield Road End',sub:'Anfield Road Lower · AL7 (Away)',desc:'Away allocation — Anfield Road End Lower.',away:true},
  AL8:{stand:'Anfield Road End',sub:'Anfield Road Lower · AL8 (Away)',desc:'Away allocation — Anfield Road End Lower.',away:true},
  AL9:{stand:'Anfield Road End',sub:'Anfield Road Lower · AL9 (Away)',desc:'Away allocation — Anfield Road End Lower.',away:true},
  /* The Kop — Lower (102–109 col) */
  '102':{stand:'The Kop',sub:'The Kop Lower · 102',desc:'The Kop lower tier, Block 102. One of football\'s most iconic ends — standing among the famous Kop faithful.'},
  '103':{stand:'The Kop',sub:'The Kop Lower · 103',desc:'The Kop lower tier, Block 103. One of football\'s most iconic ends.'},
  '104':{stand:'The Kop',sub:'The Kop Lower · 104',desc:'The Kop lower tier, Block 104. One of football\'s most iconic ends.'},
  '105':{stand:'The Kop',sub:'The Kop Lower · 105',desc:'The Kop lower tier, Block 105. Central position in The Kop lower tier.'},
  '106':{stand:'The Kop',sub:'The Kop Lower · 106',desc:'The Kop lower tier, Block 106. Central position in The Kop lower tier.'},
  '107':{stand:'The Kop',sub:'The Kop Lower · 107',desc:'The Kop lower tier, Block 107. One of football\'s most iconic ends.'},
  '108':{stand:'The Kop',sub:'The Kop Lower · 108',desc:'The Kop lower tier, Block 108. One of football\'s most iconic ends.'},
  '109':{stand:'The Kop',sub:'The Kop Lower · 109',desc:'The Kop lower tier, Block 109. One of football\'s most iconic ends.'},
  /* The Kop — Middle (202–208 col) */
  '202':{stand:'The Kop',sub:'The Kop Middle · 202',desc:'The Kop middle tier, Block 202. Elevated view from the famous south end of Anfield.'},
  '203':{stand:'The Kop',sub:'The Kop Middle · 203',desc:'The Kop middle tier, Block 203. Elevated view from the famous south end of Anfield.'},
  '204':{stand:'The Kop',sub:'The Kop Middle · 204',desc:'The Kop middle tier, Block 204. Elevated view from the famous south end of Anfield.'},
  '205':{stand:'The Kop',sub:'The Kop Middle · 205',desc:'The Kop middle tier, Block 205. Central elevated position in The Kop middle tier.'},
  '206':{stand:'The Kop',sub:'The Kop Middle · 206',desc:'The Kop middle tier, Block 206. Central elevated position in The Kop middle tier.'},
  '207':{stand:'The Kop',sub:'The Kop Middle · 207',desc:'The Kop middle tier, Block 207. Elevated view from the famous south end of Anfield.'},
  '208':{stand:'The Kop',sub:'The Kop Middle · 208',desc:'The Kop middle tier, Block 208. Elevated view from the famous south end of Anfield.'},
  /* The Kop — Upper (304–306 col) */
  '304':{stand:'The Kop',sub:'The Kop Upper · 304',desc:'The Kop upper tier, Block 304. Elevated view across Anfield from the famous south end.'},
  '305':{stand:'The Kop',sub:'The Kop Upper · 305',desc:'The Kop upper tier, Block 305. Elevated view across Anfield from the famous south end.'},
  '306':{stand:'The Kop',sub:'The Kop Upper · 306',desc:'The Kop upper tier, Block 306. Elevated view across Anfield from the famous south end.'},
  /* Main Stand — Lower (L row) */
  L1: {stand:'Main Stand',sub:'Main Stand Lower · L1', desc:'Main Stand Lower, Block L1. Longside seat close to the pitch, towards the Anfield Road End corner.'},
  L2: {stand:'Main Stand',sub:'Main Stand Lower · L2', desc:'Main Stand Lower, Block L2. Pitch-level longside seat in the main stand.'},
  L3: {stand:'Main Stand',sub:'Main Stand Lower · L3', desc:'Main Stand Lower, Block L3. Pitch-level longside seat in the main stand.'},
  L4: {stand:'Main Stand',sub:'Main Stand Lower · L4', desc:'Main Stand Lower, Block L4. Pitch-level longside seat in the main stand.'},
  L5: {stand:'Main Stand',sub:'Main Stand Lower · L5', desc:'Main Stand Lower, Block L5. Pitch-level longside seat near the dug-out area.'},
  L6: {stand:'Main Stand',sub:'Main Stand Lower · L6', desc:'Main Stand Lower, Block L6. Next to the dug-out — best pitch-level view at Anfield.'},
  L7: {stand:'Main Stand',sub:'Main Stand Lower · L7', desc:'Main Stand Lower, Block L7. Dug-out adjacent — excellent pitch-level vantage point.'},
  L8: {stand:'Main Stand',sub:'Main Stand Lower · L8', desc:'Main Stand Lower, Block L8. Central halfway-line position in the Main Stand lower tier.'},
  L9: {stand:'Main Stand',sub:'Main Stand Lower · L9', desc:'Main Stand Lower, Block L9. Central halfway-line position in the Main Stand lower tier.'},
  L10:{stand:'Main Stand',sub:'Main Stand Lower · L10',desc:'Main Stand Lower, Block L10. Central position in the main stand lower tier.'},
  L11:{stand:'Main Stand',sub:'Main Stand Lower · L11',desc:'Main Stand Lower, Block L11. Pitch-level longside seat near the dug-out area.'},
  L12:{stand:'Main Stand',sub:'Main Stand Lower · L12',desc:'Main Stand Lower, Block L12. Pitch-level longside seat in the main stand.'},
  L13:{stand:'Main Stand',sub:'Main Stand Lower · L13',desc:'Main Stand Lower, Block L13. Pitch-level longside seat in the main stand.'},
  L14:{stand:'Main Stand',sub:'Main Stand Lower · L14',desc:'Main Stand Lower, Block L14. Pitch-level longside seat in the main stand.'},
  L15:{stand:'Main Stand',sub:'Main Stand Lower · L15',desc:'Main Stand Lower, Block L15. Pitch-level longside seat in the main stand.'},
  L16:{stand:'Main Stand',sub:'Main Stand Lower · L16',desc:'Main Stand Lower, Block L16. Longside seat close to the pitch, towards The Kop corner.'},
  /* Main Stand — Middle (M row) */
  M1:{stand:'Main Stand',sub:'Main Stand Middle · M1', desc:'Main Stand middle tier, Block M1. Elevated longside position towards the Anfield Road End.'},
  M2:{stand:'Main Stand',sub:'Main Stand Middle · M2', desc:'Main Stand middle tier, Block M2. Elevated longside position in the main stand.'},
  M3:{stand:'Main Stand',sub:'Main Stand Middle · M3', desc:'Main Stand middle tier, Block M3. Elevated longside position in the main stand.'},
  M4:{stand:'Main Stand',sub:'Main Stand Middle · M4', desc:'Main Stand middle tier, Block M4. Elevated longside position in the main stand.'},
  M5:{stand:'Main Stand',sub:'Main Stand Middle · M5', desc:'Main Stand middle tier, Block M5. Central elevated position in the main stand.'},
  M6:{stand:'Main Stand',sub:'Main Stand Middle · M6', desc:'Main Stand middle tier, Block M6. Elevated longside position in the main stand.'},
  M7:{stand:'Main Stand',sub:'Main Stand Middle · M7', desc:'Main Stand middle tier, Block M7. Elevated longside position in the main stand.'},
  M8:{stand:'Main Stand',sub:'Main Stand Middle · M8', desc:'Main Stand middle tier, Block M8. Elevated longside position in the main stand.'},
  M9:{stand:'Main Stand',sub:'Main Stand Middle · M9', desc:'Main Stand middle tier, Block M9. Elevated longside position towards The Kop.'},
  /* Main Stand — Upper (U row) */
  U1:{stand:'Main Stand',sub:'Main Stand Upper · U1', desc:'Main Stand upper tier, Block U1. Panoramic elevated view of the full pitch, towards the Anfield Road End.'},
  U2:{stand:'Main Stand',sub:'Main Stand Upper · U2', desc:'Main Stand upper tier, Block U2. Panoramic elevated view of the full pitch.'},
  U3:{stand:'Main Stand',sub:'Main Stand Upper · U3', desc:'Main Stand upper tier, Block U3. Panoramic elevated view of the full pitch.'},
  U4:{stand:'Main Stand',sub:'Main Stand Upper · U4', desc:'Main Stand upper tier, Block U4. Panoramic elevated view of the full pitch.'},
  U5:{stand:'Main Stand',sub:'Main Stand Upper · U5', desc:'Main Stand upper tier, Block U5. Panoramic elevated view of the full pitch.'},
  U6:{stand:'Main Stand',sub:'Main Stand Upper · U6', desc:'Main Stand upper tier, Block U6. Panoramic elevated view of the full pitch.'},
  U7:{stand:'Main Stand',sub:'Main Stand Upper · U7', desc:'Main Stand upper tier, Block U7. Panoramic elevated view of the full pitch.'},
  U8:{stand:'Main Stand',sub:'Main Stand Upper · U8', desc:'Main Stand upper tier, Block U8. Panoramic elevated view of the full pitch.'},
  U9:{stand:'Main Stand',sub:'Main Stand Upper · U9', desc:'Main Stand upper tier, Block U9. Panoramic elevated view of the full pitch, towards The Kop.'},
};

/* ── Pitch ──────────────────────────────────────────── */
function _afPitch() {
  var c = AF_COLORS;
  return [
    '<rect x="155" y="110" width="290" height="205" fill="' + c.pitch + '"/>',
    '<line x1="300" y1="110" x2="300" y2="315" stroke="' + c.line + '" stroke-width="0.8"/>',
    '<circle cx="300" cy="212" r="24" fill="none" stroke="' + c.line + '" stroke-width="0.8"/>',
    '<circle cx="300" cy="212" r="1.8" fill="' + c.line + '"/>',
    /* Anfield Road End (left) penalty box */
    '<rect x="155" y="162" width="36" height="101" fill="none" stroke="' + c.line + '" stroke-width="0.8"/>',
    /* Kop (right) penalty box */
    '<rect x="409" y="162" width="36" height="101" fill="none" stroke="' + c.line + '" stroke-width="0.8"/>',
    /* Anfield Road End goal box */
    '<rect x="155" y="181" width="14" height="63" fill="none" stroke="' + c.line + '" stroke-width="0.6"/>',
    /* Kop goal box */
    '<rect x="431" y="181" width="14" height="63" fill="none" stroke="' + c.line + '" stroke-width="0.6"/>',
    /* Penalty spots */
    '<circle cx="179" cy="212" r="1.5" fill="' + c.line + '"/>',
    '<circle cx="421" cy="212" r="1.5" fill="' + c.line + '"/>',
    /* Pitch outline */
    '<rect x="155" y="110" width="290" height="205" fill="none" stroke="' + c.line + '" stroke-width="1"/>',
    '<text x="300" y="212" text-anchor="middle" dominant-baseline="middle" font-family="JetBrains Mono,monospace" font-size="8" fill="rgba(255,255,255,0.15)" letter-spacing="2">ONERA HOSPITALITY</text>',
  ].join('');
}

/* ── SVG block renderer ─────────────────────────────── */
function _afRect(id, x, y, w, h, label, isAway, awayAvailable) {
  var c = AF_COLORS;
  var fill, hov;
  if (isAway) {
    fill = awayAvailable ? c.away : c.awayOff;
    hov  = awayAvailable ? c.awayHov : c.awayOff;
  } else {
    fill = c.std;
    hov  = c.stdHov;
  }
  var interactive = !isAway || awayAvailable;
  var cursor = interactive ? 'cursor:pointer;' : 'cursor:default;';
  var labelEl = '';
  if (label && w > 18 && h > 10) {
    var fs = (w < 30 || h < 16) ? '5' : '6';
    labelEl = '<text x="' + (x + w/2) + '" y="' + (y + h/2) + '"'
      + ' text-anchor="middle" dominant-baseline="middle"'
      + ' font-family="JetBrains Mono,monospace" font-size="' + fs + '" fill="' + c.labelSm + '"'
      + ' letter-spacing="0.8" pointer-events="none">' + label + '</text>';
  }
  return '<rect class="af-block" id="af-' + id + '" data-bid="' + id + '"'
    + ' x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"'
    + ' fill="' + fill + '" data-fill="' + fill + '" data-hov="' + hov + '"'
    + ' stroke="' + c.border + '" stroke-width="0.6"'
    + (interactive
        ? ' onmouseenter="afHover(this)" onmouseleave="afLeave(this)" onclick="afClick(\'' + id + '\')" style="' + cursor + '"'
        : ' opacity="0.35" style="' + cursor + '"')
    + '/>'
    + labelEl;
}

/* ── Main builder ───────────────────────────────────── */
function buildAnfieldMap(fixture) {
  var awayAvail = !!(fixture && fixture.awaySectionAvailable);
  var c = AF_COLORS;
  var parts = [];

  /* Filter tabs */
  parts.push(
    '<div id="af-tabs" style="display:flex;gap:2px;margin-bottom:10px;overflow-x:auto;padding-bottom:4px;">' +
    ['all|All','dalglish|Sir Kenny Dalglish','anfield_road|Anfield Road','kop|The Kop','main|Main Stand'].map(function(t) {
      var kv = t.split('|');
      return '<button onclick="afFilter(\'' + kv[0] + '\')" data-tab="' + kv[0] + '"'
        + ' style="flex-shrink:0;padding:7px 14px;background:transparent;border:none;border-bottom:2px solid transparent;'
        + 'font-family:var(--font-mono);font-size:9px;letter-spacing:.18em;text-transform:uppercase;'
        + 'color:var(--muted);cursor:pointer;white-space:nowrap;transition:color .12s,border-color .12s;">'
        + kv[1] + '</button>';
    }).join('') + '</div>'
  );

  /* SVG open */
  parts.push('<svg id="af-svg" viewBox="0 0 600 430" style="width:100%;display:block;" xmlns="http://www.w3.org/2000/svg">');
  parts.push('<defs><style>.af-block{transition:fill .12s;}</style></defs>');
  parts.push('<rect width="600" height="430" fill="' + c.bg + '"/>');
  parts.push('<rect x="2" y="2" width="596" height="426" rx="4" fill="' + c.bowl + '"/>');

  /* Corner fills */
  parts.push('<rect x="0"   y="0"   width="155" height="110" fill="' + c.bowl + '"/>');
  parts.push('<rect x="445" y="0"   width="155" height="110" fill="' + c.bowl + '"/>');
  parts.push('<rect x="0"   y="315" width="155" height="115" fill="' + c.bowl + '"/>');
  parts.push('<rect x="445" y="315" width="155" height="115" fill="' + c.bowl + '"/>');

  /* ── SIR KENNY DALGLISH STAND (TOP) ── */
  parts.push('<text x="300" y="6" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="5.5" fill="' + c.label + '" letter-spacing="3">SIR KENNY DALGLISH STAND</text>');
  /* CE row — Upper: y=2..48, height=46 for the row but with 2px gap: use y=8, h=38 */
  _ce.forEach(function(b, i) {
    var nextX = (i < _ce.length - 1) ? _ce[i+1].x : 445;
    var w = nextX - b.x;
    parts.push(_afRect(b.id, b.x, 8, w - 1, 38, b.label, false, false));
  });
  parts.push('<text x="300" y="51" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="4" fill="rgba(200,197,190,0.3)" letter-spacing="1">DALGLISH UPPER</text>');
  /* KG–KP row — Lower: y=53, h=55 */
  _kg.forEach(function(b, i) {
    var nextX = (i < _kg.length - 1) ? _kg[i+1].x : 445;
    var w = nextX - b.x;
    parts.push(_afRect(b.id, b.x, 53, w - 1, 55, b.label, false, false));
  });
  parts.push('<text x="300" y="107" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="4" fill="rgba(200,197,190,0.3)" letter-spacing="1">DALGLISH LOWER</text>');

  /* ── ANFIELD ROAD END (LEFT) ── */
  parts.push('<text x="36" y="212" text-anchor="middle" dominant-baseline="middle" transform="rotate(-90,36,212)" font-family="JetBrains Mono,monospace" font-size="5.5" fill="' + c.label + '" letter-spacing="3">ANFIELD ROAD STAND</text>');
  /* AU col — outer: x=2..52 */
  _au.forEach(function(b, i) {
    var nextY = (i < _au.length - 1) ? _au[i+1].y : 315;
    var h = nextY - b.y;
    parts.push(_afRect(b.id, 2, b.y, 48, h - 1, b.label, false, false));
  });
  /* AM col — middle: x=52..100 */
  _am.forEach(function(b, i) {
    var nextY = (i < _am.length - 1) ? _am[i+1].y : 315;
    var h = nextY - b.y;
    parts.push(_afRect(b.id, 52, b.y, 46, h - 1, b.label, false, false));
  });
  /* AL col — inner: x=100..155 */
  _al.forEach(function(b, i) {
    var nextY = (i < _al.length - 1) ? _al[i+1].y : 315;
    var h = nextY - b.y;
    parts.push(_afRect(b.id, 100, b.y, 53, h - 1, b.label, b.away, awayAvail));
  });

  /* ── THE KOP (RIGHT) ── */
  parts.push('<text x="564" y="212" text-anchor="middle" dominant-baseline="middle" transform="rotate(90,564,212)" font-family="JetBrains Mono,monospace" font-size="5.5" fill="' + c.label + '" letter-spacing="3">THE KOP</text>');
  /* 102–109 col — inner: x=445..500 */
  _k1.forEach(function(b, i) {
    var nextY = (i < _k1.length - 1) ? _k1[i+1].y : 315;
    var h = nextY - b.y;
    parts.push(_afRect(b.id, 445, b.y, 53, h - 1, b.label, false, false));
  });
  /* 202–208 col — middle: x=500..548 */
  _k2.forEach(function(b, i) {
    var nextY = (i < _k2.length - 1) ? _k2[i+1].y : 315;
    var h = nextY - b.y;
    parts.push(_afRect(b.id, 500, b.y, 46, h - 1, b.label, false, false));
  });
  /* 304–306 col — outer: x=548..598 */
  _k3.forEach(function(b, i) {
    var nextY = (i < _k3.length - 1) ? _k3[i+1].y : 315;
    var h = nextY - b.y;
    parts.push(_afRect(b.id, 548, b.y, 48, h - 1, b.label, false, false));
  });

  /* ── MAIN STAND (BOTTOM) ── */
  parts.push('<text x="300" y="424" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="5.5" fill="' + c.label + '" letter-spacing="3">MAIN STAND</text>');
  /* L row — Lower: y=315..358, h=43 */
  _lRow.forEach(function(b, i) {
    var nextX = (i < _lRow.length - 1) ? _lRow[i+1].x : 445;
    var w = nextX - b.x;
    parts.push(_afRect(b.id, b.x, 315, w - 1, 41, b.label, false, false));
  });
  parts.push('<text x="300" y="358" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="4" fill="rgba(200,197,190,0.3)" letter-spacing="1">MAIN STAND LOWER</text>');
  /* M row — Middle: y=360..394, h=34 */
  _mRow.forEach(function(b, i) {
    var nextX = (i < _mRow.length - 1) ? _mRow[i+1].x : 445;
    var w = nextX - b.x;
    parts.push(_afRect(b.id, b.x, 360, w - 1, 33, b.label, false, false));
  });
  parts.push('<text x="300" y="394" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="4" fill="rgba(200,197,190,0.3)" letter-spacing="1">MAIN STAND MIDDLE</text>');
  /* U row — Upper: y=396..420, h=22 */
  _uRow.forEach(function(b, i) {
    var nextX = (i < _uRow.length - 1) ? _uRow[i+1].x : 445;
    var w = nextX - b.x;
    parts.push(_afRect(b.id, b.x, 396, w - 1, 20, b.label, false, false));
  });
  parts.push('<text x="300" y="418" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="4" fill="rgba(200,197,190,0.3)" letter-spacing="1">MAIN STAND UPPER</text>');

  /* Pitch */
  parts.push(_afPitch());
  parts.push('</svg>');

  /* Info panel */
  parts.push('<div id="af-panel" style="display:none;margin-top:12px;padding:14px 16px;background:var(--bone-soft);border:1px solid var(--line);border-left:3px solid #3d8b60;"></div>');

  return parts.join('');
}

/* ── Hover handlers ─────────────────────────────────── */
function afHover(el) {
  el.setAttribute('fill', el.dataset.hov);
}
function afLeave(el) {
  if (el.dataset.active !== '1') {
    el.setAttribute('fill', el.dataset.fill);
  }
}

/* ── Stand filter ───────────────────────────────────── */
var _afActiveTab = 'all';
function afFilter(tab) {
  _afActiveTab = tab;
  document.querySelectorAll('#af-tabs button').forEach(function(btn) {
    var isActive = btn.dataset.tab === tab;
    btn.style.borderBottomColor = isActive ? '#E8612E' : 'transparent';
    btn.style.color = isActive ? 'var(--ink)' : 'var(--muted)';
    btn.dataset.active = isActive ? '1' : '';
  });
  document.querySelectorAll('.af-block').forEach(function(el) {
    if (tab === 'all') {
      el.style.opacity = '';
    } else {
      var inStand = AF_STAND_GROUPS[tab] && AF_STAND_GROUPS[tab].indexOf(el.dataset.bid) !== -1;
      el.style.opacity = inStand ? '1' : '0.2';
    }
  });
}

/* ── Block click — populate info panel ─────────────── */
function afClick(blockId) {
  var info = AF_BLOCK_INFO[blockId];
  if (!info) return;

  /* Highlight clicked, dim others */
  document.querySelectorAll('.af-block').forEach(function(el) {
    var isThis = el.dataset.bid === blockId;
    el.dataset.active = isThis ? '1' : '';
    var activeFill = (info.away) ? AF_COLORS.awayHov : AF_COLORS.stdAct;
    el.setAttribute('fill', isThis ? activeFill : el.dataset.fill);
    el.style.opacity = (_afActiveTab !== 'all')
      ? (AF_STAND_GROUPS[_afActiveTab] && AF_STAND_GROUPS[_afActiveTab].indexOf(el.dataset.bid) !== -1 ? (isThis ? '1' : '0.2') : '0.2')
      : (isThis ? '1' : '0.65');
  });

  var panel = document.getElementById('af-panel');
  if (!panel) return;

  var isAway = !!info.away;
  var borderCol = isAway ? '#c98020' : '#3d8b60';
  var badgeStyle = isAway
    ? 'background:rgba(107,74,16,.15);color:#c98020;border:1px solid rgba(201,128,32,.3);'
    : 'background:rgba(45,107,74,.15);color:#3d8b60;border:1px solid rgba(61,139,96,.3);';
  var badgeLabel = isAway ? 'AWAY SECTION' : 'STANDARD SEAT';
  var enquiryHref = 'enquiry.html?block=' + encodeURIComponent(blockId)
    + '&stand=' + encodeURIComponent(info.stand)
    + '&section=' + encodeURIComponent(info.sub);

  panel.style.display = 'block';
  panel.style.borderLeftColor = borderCol;
  panel.innerHTML =
    '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;">'
    + '<div style="min-width:0;">'
    + '<span style="font-family:var(--font-mono);font-size:8px;letter-spacing:.18em;text-transform:uppercase;padding:2px 7px;' + badgeStyle + '">' + badgeLabel + '</span>'
    + '<div style="font-family:var(--font-mono);font-size:10px;letter-spacing:.15em;text-transform:uppercase;color:var(--muted);margin:6px 0 2px;">' + info.stand + '</div>'
    + '<div style="font-family:var(--font-display);font-size:17px;letter-spacing:.03em;text-transform:uppercase;margin-bottom:6px;">' + info.sub + '</div>'
    + '<div style="font-size:12px;color:var(--muted);line-height:1.55;">' + info.desc + '</div>'
    + '<div style="font-size:11px;color:var(--muted);margin-top:6px;font-family:var(--font-mono);letter-spacing:.08em;">Pricing available on enquiry.</div>'
    + '</div>'
    + '<a href="' + enquiryHref + '" class="btn btn--ink btn--sm" style="flex-shrink:0;white-space:nowrap;margin-top:4px;">'
    + (isAway ? 'Enquire — away section →' : 'Make an enquiry →')
    + '</a>'
    + '</div>';
}

/* Called from event.html after buildAnfieldMap() to activate the All tab */
function afInit() {
  afFilter('all');
}

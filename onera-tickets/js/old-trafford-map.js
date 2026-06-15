/* ═══════════════════════════════════════════════════════
   ONERA — Old Trafford Interactive Map
   Block-level SVG, stand filter tabs, info panel.
   Accurate block data from footballticketnet.com.
   Loaded on event.html only when homeKey === 'manu'.
═══════════════════════════════════════════════════════ */

var OT_COLORS = {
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

/* Stand group → block IDs (for filter tabs) */
var OT_STAND_GROUPS = {
  'saf':      ['N4408','N4407','N4406','N4405','N4404','N4403','N4402','N4401',
               'NW3436','NW3435','NW3434','NW3433','NW3432','NW3431','NW3430','NW3429','NW3428','NW3427',
               'N3401','N3402','N3403','N3404','N3405','N3406','N3407','N3408',
               'NE3417','NE3418','NE3419','NE3420','NE3421','NE3422','NE3423','NE3424','NE3425','NE3426',
               'N1401','N1402','N1403','N1404','N1405','N1406','N1407','N1408','N1409','N1410','N1411','N1412','N1413'],
  'stretford':['W3101','W3102','W3103','W3104','W3105','W3106',
               'W201','W202','W203','W204','W205','W206','W207','W208','W209','W210','W211','W212',
               'W101','W102','W103','W104','W105','W106'],
  'east':     ['E133','E134','E135','E136','E137','E138','E139',
               'E233','E234','E235','E236','E237','E238','E239',
               'E332','E333','E334','E335','E336',
               'E132','E230','E231','E232'],
  'sbc':      ['S122','S123','S124','S125','S126','S127',
               'S221','S222','S223','S224','S225','S226','S227','S228','S229'],
};

/* Human-readable info per block */
var OT_BLOCK_INFO = {
  /* SAF Stand — Tier 4 (top outer row) */
  N4408:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 3 · N4408',desc:'Sir Alex Ferguson Stand Tier 3, Block N4408. Highest tier — panoramic view of the entire pitch from the north-east corner.'},
  N4407:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 3 · N4407',desc:'Sir Alex Ferguson Stand Tier 3, Block N4407. Upper-tier north stand seat with sweeping pitch view.'},
  N4406:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 3 · N4406',desc:'Sir Alex Ferguson Stand Tier 3, Block N4406. Elevated north stand position looking down the length of the pitch.'},
  N4405:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 3 · N4405',desc:'Sir Alex Ferguson Stand Tier 3, Block N4405. Central upper tier with a commanding full-pitch vista.'},
  N4404:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 3 · N4404',desc:'Sir Alex Ferguson Stand Tier 3, Block N4404. Central upper tier with a commanding full-pitch vista.'},
  N4403:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 3 · N4403',desc:'Sir Alex Ferguson Stand Tier 3, Block N4403. Elevated north stand position looking down the length of the pitch.'},
  N4402:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 3 · N4402',desc:'Sir Alex Ferguson Stand Tier 3, Block N4402. Upper-tier north stand seat with sweeping pitch view.'},
  N4401:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 3 · N4401',desc:'Sir Alex Ferguson Stand Tier 3, Block N4401. Highest tier — panoramic view of the entire pitch from the north-west corner.'},

  /* SAF Stand — NW corner blocks (Tier 2 corner) */
  NW3436:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · NW3436',desc:'Sir Alex Ferguson Stand upper tier, north-west corner. Close-angle elevated view towards the Stretford End.'},
  NW3435:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · NW3435',desc:'Sir Alex Ferguson Stand upper tier, north-west corner. Elevated corner position with wide pitch coverage.'},
  NW3434:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · NW3434',desc:'Sir Alex Ferguson Stand upper tier, north-west corner. Elevated corner position with wide pitch coverage.'},
  NW3433:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · NW3433',desc:'Sir Alex Ferguson Stand upper tier, north-west corner. Elevated corner position with wide pitch coverage.'},
  NW3432:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · NW3432',desc:'Sir Alex Ferguson Stand upper tier, north-west corner. Elevated corner position with wide pitch coverage.'},
  NW3431:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · NW3431',desc:'Sir Alex Ferguson Stand upper tier, north-west corner. Elevated corner position with wide pitch coverage.'},
  NW3430:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · NW3430',desc:'Sir Alex Ferguson Stand upper tier, north-west corner. Elevated corner position with wide pitch coverage.'},
  NW3429:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · NW3429',desc:'Sir Alex Ferguson Stand upper tier, north-west corner. Elevated corner position with wide pitch coverage.'},
  NW3428:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · NW3428',desc:'Sir Alex Ferguson Stand upper tier, north-west corner. Elevated corner position with wide pitch coverage.'},
  NW3427:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · NW3427',desc:'Sir Alex Ferguson Stand upper tier, north-west corner. Closest corner block to the N3 central row.'},

  /* SAF Stand — N3 centre (Tier 2 centre) */
  N3401:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · N3401',desc:'Sir Alex Ferguson Stand Tier 2, Block N3401. Second tier north stand with elevated but close pitch view.'},
  N3402:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · N3402',desc:'Sir Alex Ferguson Stand Tier 2, Block N3402. Second tier north stand with elevated but close pitch view.'},
  N3403:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · N3403',desc:'Sir Alex Ferguson Stand Tier 2, Block N3403. Central position in the second tier of the iconic north stand.'},
  N3404:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · N3404',desc:'Sir Alex Ferguson Stand Tier 2, Block N3404. Central position in the second tier of the iconic north stand.'},
  N3405:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · N3405',desc:'Sir Alex Ferguson Stand Tier 2, Block N3405. Central position in the second tier of the iconic north stand.'},
  N3406:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · N3406',desc:'Sir Alex Ferguson Stand Tier 2, Block N3406. Central position in the second tier of the iconic north stand.'},
  N3407:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · N3407',desc:'Sir Alex Ferguson Stand Tier 2, Block N3407. Second tier north stand with elevated but close pitch view.'},
  N3408:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · N3408',desc:'Sir Alex Ferguson Stand Tier 2, Block N3408. Second tier north stand with elevated but close pitch view.'},

  /* SAF Stand — NE corner blocks (Tier 2 corner) */
  NE3417:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · NE3417',desc:'Sir Alex Ferguson Stand upper tier, north-east corner. Closest corner block to the N3 central row.'},
  NE3418:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · NE3418',desc:'Sir Alex Ferguson Stand upper tier, north-east corner. Elevated corner position with wide pitch coverage.'},
  NE3419:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · NE3419',desc:'Sir Alex Ferguson Stand upper tier, north-east corner. Elevated corner position with wide pitch coverage.'},
  NE3420:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · NE3420',desc:'Sir Alex Ferguson Stand upper tier, north-east corner. Elevated corner position with wide pitch coverage.'},
  NE3421:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · NE3421',desc:'Sir Alex Ferguson Stand upper tier, north-east corner. Elevated corner position with wide pitch coverage.'},
  NE3422:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · NE3422',desc:'Sir Alex Ferguson Stand upper tier, north-east corner. Elevated corner position with wide pitch coverage.'},
  NE3423:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · NE3423',desc:'Sir Alex Ferguson Stand upper tier, north-east corner. Elevated corner position with wide pitch coverage.'},
  NE3424:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · NE3424',desc:'Sir Alex Ferguson Stand upper tier, north-east corner. Elevated corner position with wide pitch coverage.'},
  NE3425:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · NE3425',desc:'Sir Alex Ferguson Stand upper tier, north-east corner. Elevated corner position with wide pitch coverage.'},
  NE3426:{stand:'Sir Alex Ferguson Stand',sub:'SAF Tier 2 · NE3426',desc:'Sir Alex Ferguson Stand upper tier, north-east corner. Close-angle elevated view towards the East Stand (Munich End).'},

  /* SAF Stand — N1 lower */
  N1401:{stand:'Sir Alex Ferguson Stand',sub:'SAF Lower · N1401',desc:'Sir Alex Ferguson Stand Lower, Block N1401. Lower tier north stand — close to the action near the Stretford End corner.'},
  N1402:{stand:'Sir Alex Ferguson Stand',sub:'SAF Lower · N1402',desc:'Sir Alex Ferguson Stand Lower, Block N1402. Lower tier north stand seat.'},
  N1403:{stand:'Sir Alex Ferguson Stand',sub:'SAF Lower · N1403',desc:'Sir Alex Ferguson Stand Lower, Block N1403. Lower tier north stand seat.'},
  N1404:{stand:'Sir Alex Ferguson Stand',sub:'SAF Lower · N1404',desc:'Sir Alex Ferguson Stand Lower, Block N1404. Lower tier north stand seat.'},
  N1405:{stand:'Sir Alex Ferguson Stand',sub:'SAF Lower · N1405',desc:'Sir Alex Ferguson Stand Lower, Block N1405. Central position in the iconic north stand.'},
  N1406:{stand:'Sir Alex Ferguson Stand',sub:'SAF Lower · N1406',desc:'Sir Alex Ferguson Stand Lower, Block N1406. Central position in the iconic north stand.'},
  N1407:{stand:'Sir Alex Ferguson Stand',sub:'SAF Lower · N1407',desc:'Sir Alex Ferguson Stand Lower, Block N1407. Central position in the iconic north stand.'},
  N1408:{stand:'Sir Alex Ferguson Stand',sub:'SAF Lower · N1408',desc:'Sir Alex Ferguson Stand Lower, Block N1408. Central position in the iconic north stand.'},
  N1409:{stand:'Sir Alex Ferguson Stand',sub:'SAF Lower · N1409',desc:'Sir Alex Ferguson Stand Lower, Block N1409. Central position in the iconic north stand.'},
  N1410:{stand:'Sir Alex Ferguson Stand',sub:'SAF Lower · N1410',desc:'Sir Alex Ferguson Stand Lower, Block N1410. Lower tier north stand seat.'},
  N1411:{stand:'Sir Alex Ferguson Stand',sub:'SAF Lower · N1411',desc:'Sir Alex Ferguson Stand Lower, Block N1411. Lower tier north stand seat.'},
  N1412:{stand:'Sir Alex Ferguson Stand',sub:'SAF Lower · N1412',desc:'Sir Alex Ferguson Stand Lower, Block N1412. Lower tier north stand seat.'},
  N1413:{stand:'Sir Alex Ferguson Stand',sub:'SAF Lower · N1413',desc:'Sir Alex Ferguson Stand Lower, Block N1413. Lower tier north stand — close to the action near the East Stand corner.'},

  /* Stretford End — outer column (W3101–W3106) */
  W3101:{stand:'Stretford End',sub:'Stretford End · W3101',desc:'Stretford End, Block W3101. Outer Stretford End column — one of football\'s most iconic ends, upper section.'},
  W3102:{stand:'Stretford End',sub:'Stretford End · W3102',desc:'Stretford End, Block W3102. Outer Stretford End — passionate atmosphere at Old Trafford\'s western goal end.'},
  W3103:{stand:'Stretford End',sub:'Stretford End · W3103',desc:'Stretford End, Block W3103. Outer Stretford End — passionate atmosphere at Old Trafford\'s western goal end.'},
  W3104:{stand:'Stretford End',sub:'Stretford End · W3104',desc:'Stretford End, Block W3104. Outer Stretford End — passionate atmosphere at Old Trafford\'s western goal end.'},
  W3105:{stand:'Stretford End',sub:'Stretford End · W3105',desc:'Stretford End, Block W3105. Outer Stretford End — passionate atmosphere at Old Trafford\'s western goal end.'},
  W3106:{stand:'Stretford End',sub:'Stretford End · W3106',desc:'Stretford End, Block W3106. Outer Stretford End column — lower section, close to the corner flag.'},

  /* Stretford End — middle column (W201–W212) */
  W201:{stand:'Stretford End',sub:'Stretford End · W201',desc:'Stretford End, Block W201. Middle tier Stretford End — at the heart of Old Trafford\'s loudest stand.'},
  W202:{stand:'Stretford End',sub:'Stretford End · W202',desc:'Stretford End, Block W202. Middle tier Stretford End. One of football\'s most iconic ends.'},
  W203:{stand:'Stretford End',sub:'Stretford End · W203',desc:'Stretford End, Block W203. Middle tier Stretford End. One of football\'s most iconic ends.'},
  W204:{stand:'Stretford End',sub:'Stretford End · W204',desc:'Stretford End, Block W204. Middle tier Stretford End. One of football\'s most iconic ends.'},
  W205:{stand:'Stretford End',sub:'Stretford End · W205',desc:'Stretford End, Block W205. One of football\'s most iconic ends.'},
  W206:{stand:'Stretford End',sub:'Stretford End · W206',desc:'Stretford End, Block W206. Middle tier Stretford End. One of football\'s most iconic ends.'},
  W207:{stand:'Stretford End',sub:'Stretford End · W207',desc:'Stretford End, Block W207. Middle tier Stretford End. One of football\'s most iconic ends.'},
  W208:{stand:'Stretford End',sub:'Stretford End · W208',desc:'Stretford End, Block W208. Middle tier Stretford End. One of football\'s most iconic ends.'},
  W209:{stand:'Stretford End',sub:'Stretford End · W209',desc:'Stretford End, Block W209. Middle tier Stretford End. One of football\'s most iconic ends.'},
  W210:{stand:'Stretford End',sub:'Stretford End · W210',desc:'Stretford End, Block W210. Middle tier Stretford End. One of football\'s most iconic ends.'},
  W211:{stand:'Stretford End',sub:'Stretford End · W211',desc:'Stretford End, Block W211. Middle tier Stretford End. One of football\'s most iconic ends.'},
  W212:{stand:'Stretford End',sub:'Stretford End · W212',desc:'Stretford End, Block W212. Middle tier Stretford End — lower end of the middle column.'},

  /* Stretford End — inner column (W101–W106) */
  W101:{stand:'Stretford End',sub:'Stretford End · W101',desc:'Stretford End, Block W101. Inner Stretford End — pitchside lower tier, goal-end view.'},
  W102:{stand:'Stretford End',sub:'Stretford End · W102',desc:'Stretford End, Block W102. Inner Stretford End lower tier — close to the pitch.'},
  W103:{stand:'Stretford End',sub:'Stretford End · W103',desc:'Stretford End, Block W103. Inner Stretford End lower tier — close to the pitch.'},
  W104:{stand:'Stretford End',sub:'Stretford End · W104',desc:'Stretford End, Block W104. Inner Stretford End lower tier — close to the pitch.'},
  W105:{stand:'Stretford End',sub:'Stretford End · W105',desc:'Stretford End, Block W105. Inner Stretford End lower tier — close to the pitch.'},
  W106:{stand:'Stretford End',sub:'Stretford End · W106',desc:'Stretford End, Block W106. Inner Stretford End — pitchside lower tier near the corner flag.'},

  /* East Stand (Munich End) — inner column (E133–E139, home) */
  E133:{stand:'East Stand',sub:'East Stand · E133',desc:'East Stand (Munich End), Block E133. Inner lower tier — pitchside goal-end seat.'},
  E134:{stand:'East Stand',sub:'East Stand · E134',desc:'East Stand (Munich End), Block E134. Inner lower tier — pitchside goal-end seat.'},
  E135:{stand:'East Stand',sub:'East Stand · E135',desc:'East Stand (Munich End), Block E135. Inner lower tier — pitchside goal-end seat.'},
  E136:{stand:'East Stand',sub:'East Stand · E136',desc:'East Stand (Munich End), Block E136. Inner lower tier — central goal-end position.'},
  E137:{stand:'East Stand',sub:'East Stand · E137',desc:'East Stand (Munich End), Block E137. Inner lower tier — pitchside goal-end seat.'},
  E138:{stand:'East Stand',sub:'East Stand · E138',desc:'East Stand (Munich End), Block E138. Inner lower tier — pitchside goal-end seat.'},
  E139:{stand:'East Stand',sub:'East Stand · E139',desc:'East Stand (Munich End), Block E139. Inner lower tier — pitchside goal-end seat.'},

  /* East Stand — middle column (E233–E239, home) */
  E233:{stand:'East Stand',sub:'East Stand · E233',desc:'East Stand (Munich End), Block E233. Middle tier — elevated goal-end view.'},
  E234:{stand:'East Stand',sub:'East Stand · E234',desc:'East Stand (Munich End), Block E234. Middle tier — elevated goal-end view.'},
  E235:{stand:'East Stand',sub:'East Stand · E235',desc:'East Stand (Munich End), Block E235. Middle tier — elevated goal-end view.'},
  E236:{stand:'East Stand',sub:'East Stand · E236',desc:'East Stand (Munich End), Block E236. Middle tier — central elevated position.'},
  E237:{stand:'East Stand',sub:'East Stand · E237',desc:'East Stand (Munich End), Block E237. Middle tier — elevated goal-end view.'},
  E238:{stand:'East Stand',sub:'East Stand · E238',desc:'East Stand (Munich End), Block E238. Middle tier — elevated goal-end view.'},
  E239:{stand:'East Stand',sub:'East Stand · E239',desc:'East Stand (Munich End), Block E239. Middle tier — elevated goal-end view.'},

  /* East Stand — outer column (E332–E336, home) */
  E332:{stand:'East Stand',sub:'East Stand · E332',desc:'East Stand (Munich End), Block E332. Outer tier — highest East Stand position with wide panoramic view.'},
  E333:{stand:'East Stand',sub:'East Stand · E333',desc:'East Stand (Munich End), Block E333. Outer tier — elevated goal-end view.'},
  E334:{stand:'East Stand',sub:'East Stand · E334',desc:'East Stand (Munich End), Block E334. Outer tier — elevated goal-end view.'},
  E335:{stand:'East Stand',sub:'East Stand · E335',desc:'East Stand (Munich End), Block E335. Outer tier — elevated goal-end view.'},
  E336:{stand:'East Stand',sub:'East Stand · E336',desc:'East Stand (Munich End), Block E336. Outer tier — highest East Stand position with wide panoramic view.'},

  /* East Stand — away blocks */
  E132:{stand:'East Stand',sub:'East Stand · E132 (Away)',desc:'Away allocation — East Stand (Munich End), inner column.',away:true},
  E230:{stand:'East Stand',sub:'East Stand · E230 (Away)',desc:'Away allocation — East Stand (Munich End).',away:true},
  E231:{stand:'East Stand',sub:'East Stand · E231 (Away)',desc:'Away allocation — East Stand (Munich End).',away:true},
  E232:{stand:'East Stand',sub:'East Stand · E232 (Away)',desc:'Away allocation — East Stand (Munich End).',away:true},

  /* Sir Bobby Charlton Stand — lower (S122–S127) */
  S122:{stand:'Sir Bobby Charlton Stand',sub:'SBC Lower · S122',desc:'Sir Bobby Charlton Stand Lower, Block S122. South stand lower tier — close to the pitch.'},
  S123:{stand:'Sir Bobby Charlton Stand',sub:'SBC Lower · S123',desc:'Sir Bobby Charlton Stand Lower, Block S123. South stand lower tier.'},
  S124:{stand:'Sir Bobby Charlton Stand',sub:'SBC Lower · S124',desc:'Sir Bobby Charlton Stand Lower, Block S124. Central south stand lower tier position.'},
  S125:{stand:'Sir Bobby Charlton Stand',sub:'SBC Lower · S125',desc:'Sir Bobby Charlton Stand Lower, Block S125. Central south stand lower tier position.'},
  S126:{stand:'Sir Bobby Charlton Stand',sub:'SBC Lower · S126',desc:'Sir Bobby Charlton Stand Lower, Block S126. South stand lower tier.'},
  S127:{stand:'Sir Bobby Charlton Stand',sub:'SBC Lower · S127',desc:'Sir Bobby Charlton Stand Lower, Block S127. South stand lower tier — close to the pitch.'},

  /* Sir Bobby Charlton Stand — upper (S221–S229) */
  S221:{stand:'Sir Bobby Charlton Stand',sub:'SBC Upper · S221',desc:'Sir Bobby Charlton Stand Upper, Block S221. South stand upper tier — elevated longside view.'},
  S222:{stand:'Sir Bobby Charlton Stand',sub:'SBC Upper · S222',desc:'Sir Bobby Charlton Stand Upper, Block S222. South stand upper tier.'},
  S223:{stand:'Sir Bobby Charlton Stand',sub:'SBC Upper · S223',desc:'Sir Bobby Charlton Stand Upper, Block S223. South stand upper tier.'},
  S224:{stand:'Sir Bobby Charlton Stand',sub:'SBC Upper · S224',desc:'Sir Bobby Charlton Stand Upper, Block S224. Central south stand upper tier — panoramic full-pitch view.'},
  S225:{stand:'Sir Bobby Charlton Stand',sub:'SBC Upper · S225',desc:'Sir Bobby Charlton Stand Upper, Block S225. Central south stand upper tier — panoramic full-pitch view.'},
  S226:{stand:'Sir Bobby Charlton Stand',sub:'SBC Upper · S226',desc:'Sir Bobby Charlton Stand Upper, Block S226. South stand upper tier.'},
  S227:{stand:'Sir Bobby Charlton Stand',sub:'SBC Upper · S227',desc:'Sir Bobby Charlton Stand Upper, Block S227. South stand upper tier.'},
  S228:{stand:'Sir Bobby Charlton Stand',sub:'SBC Upper · S228',desc:'Sir Bobby Charlton Stand Upper, Block S228. South stand upper tier.'},
  S229:{stand:'Sir Bobby Charlton Stand',sub:'SBC Upper · S229',desc:'Sir Bobby Charlton Stand Upper, Block S229. South stand upper tier — elevated longside view.'},
};

/* Pitch SVG elements */
function _otPitch() {
  var c = OT_COLORS;
  return [
    '<rect x="155" y="140" width="290" height="165" fill="' + c.pitch + '"/>',
    '<line x1="300" y1="140" x2="300" y2="305" stroke="' + c.line + '" stroke-width="0.8"/>',
    '<circle cx="300" cy="222" r="24" fill="none" stroke="' + c.line + '" stroke-width="0.8"/>',
    '<circle cx="300" cy="222" r="1.8" fill="' + c.line + '"/>',
    '<rect x="155" y="176" width="36" height="93" fill="none" stroke="' + c.line + '" stroke-width="0.8"/>',
    '<rect x="409" y="176" width="36" height="93" fill="none" stroke="' + c.line + '" stroke-width="0.8"/>',
    '<rect x="155" y="192" width="14" height="61" fill="none" stroke="' + c.line + '" stroke-width="0.6"/>',
    '<rect x="431" y="192" width="14" height="61" fill="none" stroke="' + c.line + '" stroke-width="0.6"/>',
    '<circle cx="179" cy="222" r="1.5" fill="' + c.line + '"/>',
    '<circle cx="421" cy="222" r="1.5" fill="' + c.line + '"/>',
    '<rect x="155" y="140" width="290" height="165" fill="none" stroke="' + c.line + '" stroke-width="1"/>',
    '<text x="300" y="222" text-anchor="middle" dominant-baseline="middle" font-family="JetBrains Mono,monospace" font-size="8" fill="rgba(255,255,255,0.15)" letter-spacing="2">ONERA HOSPITALITY</text>',
  ].join('');
}

/* Shared rect renderer */
function _otRect(id, x, y, w, h, label, isAway, awayAvailable) {
  var c = OT_COLORS;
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
  return '<rect class="ot-block" id="ot-' + id + '" data-bid="' + id + '"'
    + ' x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"'
    + ' fill="' + fill + '" data-fill="' + fill + '" data-hov="' + hov + '"'
    + ' stroke="' + c.border + '" stroke-width="0.6"'
    + (interactive
        ? ' onmouseenter="otHover(this)" onmouseleave="otLeave(this)" onclick="otClick(\'' + id + '\')" style="' + cursor + '"'
        : ' opacity="0.35" style="' + cursor + '"')
    + '/>'
    + labelEl;
}

function buildOldTraffordMap(fixture) {
  var awayAvail = !!(fixture && fixture.awaySectionAvailable);
  var c = OT_COLORS;
  var parts = [];

  /* ── Filter tabs ── */
  parts.push(
    '<div id="ot-tabs" style="display:flex;gap:2px;margin-bottom:10px;overflow-x:auto;padding-bottom:4px;">' +
    ['all|All','saf|Sir Alex Ferguson','stretford|Stretford End','east|East Stand','sbc|Sir Bobby Charlton'].map(function(t) {
      var kv = t.split('|');
      return '<button onclick="otFilter(\'' + kv[0] + '\')" data-tab="' + kv[0] + '"'
        + ' style="flex-shrink:0;padding:7px 14px;background:transparent;border:none;border-bottom:2px solid transparent;'
        + 'font-family:var(--font-mono);font-size:9px;letter-spacing:.18em;text-transform:uppercase;'
        + 'color:var(--muted);cursor:pointer;white-space:nowrap;transition:color .12s,border-color .12s;">'
        + kv[1] + '</button>';
    }).join('') + '</div>'
  );

  /* ── SVG open ── */
  parts.push('<svg id="ot-svg" viewBox="0 0 600 430" style="width:100%;display:block;" xmlns="http://www.w3.org/2000/svg">');
  parts.push('<defs><style>.ot-block{transition:fill .12s;}</style></defs>');
  parts.push('<rect width="600" height="430" fill="' + c.bg + '"/>');
  parts.push('<rect x="2" y="2" width="596" height="426" rx="4" fill="' + c.bowl + '"/>');

  /* Corner fills (no seating in the corners) */
  parts.push('<rect x="0"   y="0"   width="155" height="140" fill="' + c.bowl + '"/>');
  parts.push('<rect x="445" y="0"   width="155" height="140" fill="' + c.bowl + '"/>');
  parts.push('<rect x="0"   y="305" width="155" height="125" fill="' + c.bowl + '"/>');
  parts.push('<rect x="445" y="305" width="155" height="125" fill="' + c.bowl + '"/>');

  /* ══ SAF STAND (TOP / NORTH) ══ */
  parts.push('<text x="300" y="6" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="5.5" fill="' + c.label + '" letter-spacing="2.5">SIR ALEX FERGUSON STAND</text>');

  /* N4 row — Tier 3 outermost (y=2..30) */
  (function() {
    var ids = ['N4408','N4407','N4406','N4405','N4404','N4403','N4402','N4401'];
    var totalW = 445 - 155; /* 290 */
    var bw = totalW / ids.length; /* ~36.25 each */
    ids.forEach(function(id, i) {
      var bx = Math.round(155 + i * bw);
      var bw2 = (i < ids.length - 1) ? Math.round(155 + (i+1)*bw) - bx : 445 - bx;
      parts.push(_otRect(id, bx, 9, bw2, 20, id, false, false));
    });
  })();

  /* NW corner blocks (y=30..70, x=155..215) — 10 stacked vertically */
  (function() {
    var ids = ['NW3436','NW3435','NW3434','NW3433','NW3432','NW3431','NW3430','NW3429','NW3428','NW3427'];
    var totalH = 70 - 30; /* 40 */
    var bh = totalH / ids.length; /* 4 each */
    ids.forEach(function(id, i) {
      var by = Math.round(30 + i * bh);
      var bh2 = (i < ids.length - 1) ? Math.round(30 + (i+1)*bh) - by : 70 - by;
      parts.push(_otRect(id, 155, by, 60, bh2, i === 4 || i === 5 ? id : '', false, false));
    });
  })();

  /* N3 centre blocks (y=30..70, x=215..385) — 8 across */
  (function() {
    var ids = ['N3401','N3402','N3403','N3404','N3405','N3406','N3407','N3408'];
    var totalW = 385 - 215; /* 170 */
    var bw = totalW / ids.length;
    ids.forEach(function(id, i) {
      var bx = Math.round(215 + i * bw);
      var bw2 = (i < ids.length - 1) ? Math.round(215 + (i+1)*bw) - bx : 385 - bx;
      parts.push(_otRect(id, bx, 30, bw2, 40, id, false, false));
    });
  })();

  /* NE corner blocks (y=30..70, x=385..445) — 10 stacked vertically */
  (function() {
    var ids = ['NE3417','NE3418','NE3419','NE3420','NE3421','NE3422','NE3423','NE3424','NE3425','NE3426'];
    var totalH = 70 - 30;
    var bh = totalH / ids.length;
    ids.forEach(function(id, i) {
      var by = Math.round(30 + i * bh);
      var bh2 = (i < ids.length - 1) ? Math.round(30 + (i+1)*bh) - by : 70 - by;
      parts.push(_otRect(id, 385, by, 60, bh2, i === 4 || i === 5 ? id : '', false, false));
    });
  })();

  /* Executive band label (y=70..95) */
  parts.push('<rect x="155" y="71" width="290" height="23" fill="rgba(255,255,255,0.03)" stroke="' + c.border + '" stroke-width="0.6"/>');
  parts.push('<text x="300" y="83" text-anchor="middle" dominant-baseline="middle" font-family="JetBrains Mono,monospace" font-size="4.5" fill="rgba(200,197,190,0.3)" letter-spacing="1.5">EXECUTIVE / HOSPITALITY</text>');

  /* N1 lower blocks (y=95..140) — 13 across x=155..445 */
  (function() {
    var ids = ['N1401','N1402','N1403','N1404','N1405','N1406','N1407','N1408','N1409','N1410','N1411','N1412','N1413'];
    var totalW = 445 - 155;
    var bw = totalW / ids.length;
    ids.forEach(function(id, i) {
      var bx = Math.round(155 + i * bw);
      var bw2 = (i < ids.length - 1) ? Math.round(155 + (i+1)*bw) - bx : 445 - bx;
      parts.push(_otRect(id, bx, 95, bw2, 44, id, false, false));
    });
  })();

  /* ══ STRETFORD END (LEFT / WEST) ══ */
  parts.push('<text x="28" y="222" text-anchor="middle" dominant-baseline="middle" transform="rotate(-90,28,222)" font-family="JetBrains Mono,monospace" font-size="5.5" fill="' + c.label + '" letter-spacing="2.5">STRETFORD END</text>');

  /* W3101–W3106 outer col (x=2..52) — 6 blocks top→bottom y=140..305 */
  (function() {
    var ids = ['W3101','W3102','W3103','W3104','W3105','W3106'];
    var totalH = 305 - 140;
    var bh = totalH / ids.length;
    ids.forEach(function(id, i) {
      var by = Math.round(140 + i * bh);
      var bh2 = (i < ids.length - 1) ? Math.round(140 + (i+1)*bh) - by : 305 - by;
      parts.push(_otRect(id, 2, by, 50, bh2, id, false, false));
    });
  })();

  /* W201–W212 middle col (x=52..105) — 12 blocks top→bottom y=140..305 */
  (function() {
    var ids = ['W201','W202','W203','W204','W205','W206','W207','W208','W209','W210','W211','W212'];
    var totalH = 305 - 140;
    var bh = totalH / ids.length;
    ids.forEach(function(id, i) {
      var by = Math.round(140 + i * bh);
      var bh2 = (i < ids.length - 1) ? Math.round(140 + (i+1)*bh) - by : 305 - by;
      parts.push(_otRect(id, 52, by, 53, bh2, id, false, false));
    });
  })();

  /* W101–W106 inner col (x=105..155) — 6 blocks top→bottom y=140..305 */
  (function() {
    var ids = ['W101','W102','W103','W104','W105','W106'];
    var totalH = 305 - 140;
    var bh = totalH / ids.length;
    ids.forEach(function(id, i) {
      var by = Math.round(140 + i * bh);
      var bh2 = (i < ids.length - 1) ? Math.round(140 + (i+1)*bh) - by : 305 - by;
      parts.push(_otRect(id, 105, by, 50, bh2, id, false, false));
    });
  })();

  /* ══ EAST STAND / MUNICH END (RIGHT) ══ */
  parts.push('<text x="572" y="222" text-anchor="middle" dominant-baseline="middle" transform="rotate(90,572,222)" font-family="JetBrains Mono,monospace" font-size="5" fill="' + c.label + '" letter-spacing="2">EAST STAND (MUNICH END)</text>');

  /* E1xx inner col (x=445..500) — E132 (away, top) then E133–E139 (home) */
  (function() {
    /* E132 is away, sits at the top of the column */
    var totalH = 305 - 140; /* 165 */
    var awayH = Math.round(totalH / 8); /* 1 away block out of 8 total */
    var homeH = (totalH - awayH) / 7; /* 7 home blocks */
    parts.push(_otRect('E132', 445, 140, 55, awayH, 'E132', true, awayAvail));
    var homeIds = ['E133','E134','E135','E136','E137','E138','E139'];
    homeIds.forEach(function(id, i) {
      var by = Math.round(140 + awayH + i * homeH);
      var bh2 = (i < homeIds.length - 1) ? Math.round(140 + awayH + (i+1)*homeH) - by : 305 - by;
      parts.push(_otRect(id, 445, by, 55, bh2, id, false, false));
    });
  })();

  /* E2xx middle col (x=500..548) — E230/E231/E232 (away, top 3) then E233–E239 (home) */
  (function() {
    var totalH = 305 - 140;
    var awayH = Math.round(totalH * 3 / 10); /* top 3 out of 10 */
    var bh3 = awayH / 3;
    ['E230','E231','E232'].forEach(function(id, i) {
      var by = Math.round(140 + i * bh3);
      var bh2 = (i < 2) ? Math.round(140 + (i+1)*bh3) - by : 140 + awayH - by;
      parts.push(_otRect(id, 500, by, 48, bh2, id, true, awayAvail));
    });
    var homeH = (totalH - awayH) / 7;
    var homeIds = ['E233','E234','E235','E236','E237','E238','E239'];
    homeIds.forEach(function(id, i) {
      var by = Math.round(140 + awayH + i * homeH);
      var bh2 = (i < homeIds.length - 1) ? Math.round(140 + awayH + (i+1)*homeH) - by : 305 - by;
      parts.push(_otRect(id, 500, by, 48, bh2, id, false, false));
    });
  })();

  /* E3xx outer col (x=548..598) — E332–E336 (home, 5 blocks) */
  (function() {
    var ids = ['E332','E333','E334','E335','E336'];
    var totalH = 305 - 140;
    var bh = totalH / ids.length;
    ids.forEach(function(id, i) {
      var by = Math.round(140 + i * bh);
      var bh2 = (i < ids.length - 1) ? Math.round(140 + (i+1)*bh) - by : 305 - by;
      parts.push(_otRect(id, 548, by, 50, bh2, id, false, false));
    });
  })();

  /* ══ SIR BOBBY CHARLTON STAND (BOTTOM / SOUTH) ══ */
  parts.push('<text x="300" y="426" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="5.5" fill="' + c.label + '" letter-spacing="2">SIR BOBBY CHARLTON STAND</text>');

  /* S1xx lower (y=305..362) — 6 blocks */
  (function() {
    var ids = ['S122','S123','S124','S125','S126','S127'];
    var totalW = 445 - 155;
    var bw = totalW / ids.length;
    ids.forEach(function(id, i) {
      var bx = Math.round(155 + i * bw);
      var bw2 = (i < ids.length - 1) ? Math.round(155 + (i+1)*bw) - bx : 445 - bx;
      parts.push(_otRect(id, bx, 305, bw2, 56, id, false, false));
    });
  })();
  parts.push('<text x="300" y="335" text-anchor="middle" dominant-baseline="middle" font-family="JetBrains Mono,monospace" font-size="4.5" fill="rgba(200,197,190,0.2)" letter-spacing="1.5">SBC LOWER</text>');

  /* S2xx upper (y=362..428) — 9 blocks */
  (function() {
    var ids = ['S221','S222','S223','S224','S225','S226','S227','S228','S229'];
    var totalW = 445 - 155;
    var bw = totalW / ids.length;
    ids.forEach(function(id, i) {
      var bx = Math.round(155 + i * bw);
      var bw2 = (i < ids.length - 1) ? Math.round(155 + (i+1)*bw) - bx : 445 - bx;
      parts.push(_otRect(id, bx, 362, bw2, 60, id, false, false));
    });
  })();
  parts.push('<text x="300" y="393" text-anchor="middle" dominant-baseline="middle" font-family="JetBrains Mono,monospace" font-size="4.5" fill="rgba(200,197,190,0.2)" letter-spacing="1.5">SBC UPPER</text>');

  /* ══ PITCH ══ */
  parts.push(_otPitch());
  parts.push('</svg>');

  /* ── Info panel ── */
  parts.push('<div id="ot-panel" style="display:none;margin-top:12px;padding:14px 16px;background:var(--bone-soft);border:1px solid var(--line);border-left:3px solid #3d8b60;"></div>');

  return parts.join('');
}

/* ── Hover handlers ── */
function otHover(el) {
  el.setAttribute('fill', el.dataset.hov);
}
function otLeave(el) {
  if (el.dataset.active !== '1') {
    el.setAttribute('fill', el.dataset.fill);
  }
}

/* ── Stand filter ── */
var _otActiveTab = 'all';
function otFilter(tab) {
  _otActiveTab = tab;
  document.querySelectorAll('#ot-tabs button').forEach(function(btn) {
    var isActive = btn.dataset.tab === tab;
    btn.style.borderBottomColor = isActive ? '#E8612E' : 'transparent';
    btn.style.color = isActive ? 'var(--ink)' : 'var(--muted)';
    btn.dataset.active = isActive ? '1' : '';
  });
  document.querySelectorAll('.ot-block').forEach(function(el) {
    if (tab === 'all') {
      el.style.opacity = '';
    } else {
      var inStand = OT_STAND_GROUPS[tab] && OT_STAND_GROUPS[tab].indexOf(el.dataset.bid) !== -1;
      el.style.opacity = inStand ? '1' : '0.2';
    }
  });
}

/* ── Block click — populate info panel ── */
function otClick(blockId) {
  var info = OT_BLOCK_INFO[blockId];
  if (!info) return;

  /* Highlight clicked, dim others */
  document.querySelectorAll('.ot-block').forEach(function(el) {
    var isThis = el.dataset.bid === blockId;
    el.dataset.active = isThis ? '1' : '';
    var activeFill = (info.away) ? OT_COLORS.awayHov : OT_COLORS.stdAct;
    el.setAttribute('fill', isThis ? activeFill : el.dataset.fill);
    el.style.opacity = (_otActiveTab !== 'all')
      ? (OT_STAND_GROUPS[_otActiveTab] && OT_STAND_GROUPS[_otActiveTab].indexOf(el.dataset.bid) !== -1 ? (isThis ? '1' : '0.2') : '0.2')
      : (isThis ? '1' : '0.65');
  });

  var panel = document.getElementById('ot-panel');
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

/* Called from event.html after buildOldTraffordMap() to activate the All tab */
function otInit() {
  otFilter('all');
}

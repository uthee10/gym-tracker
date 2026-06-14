/* ═══════════════════════════════════════════════════════
   ONERA — Stamford Bridge Interactive Map
   Block-level SVG, stand filter tabs, info panel.
   Accurate block data from footballticketnet.com.
   Loaded on event.html only when homeKey === 'che'.
═══════════════════════════════════════════════════════ */

var SB_COLORS = {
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

/* West Stand — Westview boxes (8) */
var _wv = [
  { id:'WV1', label:'WESTVIEW 1', x:165, w:34 },
  { id:'WV2', label:'WESTVIEW 2', x:199, w:34 },
  { id:'WV3', label:'WESTVIEW 3', x:233, w:34 },
  { id:'WV4', label:'WESTVIEW 4', x:267, w:34 },
  { id:'WV5', label:'WESTVIEW 5', x:301, w:34 },
  { id:'WV6', label:'WESTVIEW 6', x:335, w:34 },
  { id:'WV7', label:'WESTVIEW 7', x:369, w:33 },
  { id:'WV8', label:'WESTVIEW 8', x:402, w:33 },
];
/* West Stand — Club Boxes (9 named) */
var _wcb = [
  { id:'WCB_UTB_L',    label:'UTB',       x:165, w:30 },
  { id:'WCB_TAMBLING', label:'TAMBLING',  x:195, w:30 },
  { id:'WCB_CLARKE',   label:'CLARKE',    x:225, w:30 },
  { id:'WCB_HARRIS',   label:'HARRIS',    x:255, w:30 },
  { id:'WCB_DIRECTORS',label:'DIRECTORS', x:285, w:30 },
  { id:'WCB_DRAKE',    label:'DRAKE',     x:315, w:30 },
  { id:'WCB_BONETTI',  label:'BONETTI',   x:345, w:30 },
  { id:'WCB_HOLLINS',  label:'HOLLINS',   x:375, w:30 },
  { id:'WCB_UTB_R',    label:'UTB',       x:405, w:30 },
];
/* West Stand — Lower (WL1–WL7) */
var _wl = [
  { id:'WL1', label:'WL1', x:165, w:38 },
  { id:'WL2', label:'WL2', x:203, w:39 },
  { id:'WL3', label:'WL3', x:242, w:38 },
  { id:'WL4', label:'WL4', x:280, w:39 },
  { id:'WL5', label:'WL5', x:319, w:38 },
  { id:'WL6', label:'WL6', x:357, w:39 },
  { id:'WL7', label:'WL7', x:396, w:39 },
];

/* Shed End — Upper (SU8..SU1, top to bottom). SU1–SU3 = away */
var _su = [
  { id:'SU8', label:'SU8', y:115, h:25, away:false },
  { id:'SU7', label:'SU7', y:140, h:25, away:false },
  { id:'SU6', label:'SU6', y:165, h:25, away:false },
  { id:'SU5', label:'SU5', y:190, h:25, away:false },
  { id:'SU4', label:'SU4', y:215, h:25, away:false },
  { id:'SU3', label:'SU3', y:240, h:25, away:true  },
  { id:'SU2', label:'SU2', y:265, h:25, away:true  },
  { id:'SU1', label:'SU1', y:290, h:25, away:true  },
];
/* Shed End — Lower (SL8..SL1, top to bottom). SL1–SL3 = away */
var _sl = [
  { id:'SL8', label:'SL8', y:115, h:25, away:false },
  { id:'SL7', label:'SL7', y:140, h:25, away:false },
  { id:'SL6', label:'SL6', y:165, h:25, away:false },
  { id:'SL5', label:'SL5', y:190, h:25, away:false },
  { id:'SL4', label:'SL4', y:215, h:25, away:false },
  { id:'SL3', label:'SL3', y:240, h:25, away:true  },
  { id:'SL2', label:'SL2', y:265, h:25, away:true  },
  { id:'SL1', label:'SL1', y:290, h:25, away:true  },
];

/* Matthew Harding — Lower (L08..L16) */
var _mhl = [
  { id:'L08', label:'L08', y:115 },
  { id:'L09', label:'L09', y:137 },
  { id:'L10', label:'L10', y:159 },
  { id:'L11', label:'L11', y:181 },
  { id:'L12', label:'L12', y:203 },
  { id:'L13', label:'L13', y:225 },
  { id:'L14', label:'L14', y:247 },
  { id:'L15', label:'L15', y:269 },
  { id:'L16', label:'L16', y:291 },
];
/* Matthew Harding — Upper (U08..U16) */
var _mhu = [
  { id:'U08', label:'U08', y:115 },
  { id:'U09', label:'U09', y:137 },
  { id:'U10', label:'U10', y:159 },
  { id:'U11', label:'U11', y:181 },
  { id:'U12', label:'U12', y:203 },
  { id:'U13', label:'U13', y:225 },
  { id:'U14', label:'U14', y:247 },
  { id:'U15', label:'U15', y:269 },
  { id:'U16', label:'U16', y:291 },
];

/* East Stand — Upper (EU1, EU3, EU5, EU7) */
var _eu = [
  { id:'EU1', label:'EU1', x:165, w:67 },
  { id:'EU3', label:'EU3', x:232, w:68 },
  { id:'EU5', label:'EU5', x:300, w:68 },
  { id:'EU7', label:'EU7', x:368, w:67 },
];
/* East Stand — Club Boxes (7 named) */
var _ecb = [
  { id:'ECB_CAPTAINS',   label:'CAPTAINS',   x:165, w:38 },
  { id:'ECB_CANOVILLE',  label:'CANOVILLE',  x:203, w:39 },
  { id:'ECB_CANALETTOS', label:'CANALETTOS', x:242, w:38 },
  { id:'ECB_EXECCLUB',   label:'EXEC CLUB',  x:280, w:40 },
  { id:'ECB_OSSES',      label:'OSSES',      x:320, w:38 },
  { id:'ECB_TAMBLING',   label:'TAMBLING',   x:358, w:39 },
  { id:'ECB_MANAGERS',   label:'MANAGERS',   x:397, w:38 },
];

/* Stand group → block IDs (for filter tabs) */
var SB_STAND_GROUPS = {
  'west': ['WV1','WV2','WV3','WV4','WV5','WV6','WV7','WV8',
           'WCB_UTB_L','WCB_TAMBLING','WCB_CLARKE','WCB_HARRIS','WCB_DIRECTORS','WCB_DRAKE','WCB_BONETTI','WCB_HOLLINS','WCB_UTB_R',
           'WL1','WL2','WL3','WL4','WL5','WL6','WL7'],
  'shed': ['SU8','SU7','SU6','SU5','SU4','SU3','SU2','SU1',
           'SL8','SL7','SL6','SL5','SL4','SL3','SL2','SL1'],
  'mh':   ['L08','L09','L10','L11','L12','L13','L14','L15','L16',
           'U08','U09','U10','U11','U12','U13','U14','U15','U16'],
  'east': ['EU1','EU3','EU5','EU7',
           'ECB_CAPTAINS','ECB_CANOVILLE','ECB_CANALETTOS','ECB_EXECCLUB','ECB_OSSES','ECB_TAMBLING','ECB_MANAGERS'],
};

/* Human-readable info per block */
var SB_BLOCK_INFO = {
  WV1:{stand:'West Stand',sub:'Westview 1',desc:'Upper West Stand box seat. Panoramic view from the top tier.'},
  WV2:{stand:'West Stand',sub:'Westview 2',desc:'Upper West Stand box seat. Elevated full-pitch view.'},
  WV3:{stand:'West Stand',sub:'Westview 3',desc:'Upper West Stand box seat. Central elevated position.'},
  WV4:{stand:'West Stand',sub:'Westview 4',desc:'Upper West Stand box seat. Central elevated position.'},
  WV5:{stand:'West Stand',sub:'Westview 5',desc:'Upper West Stand box seat. Central elevated position.'},
  WV6:{stand:'West Stand',sub:'Westview 6',desc:'Upper West Stand box seat. Central elevated position.'},
  WV7:{stand:'West Stand',sub:'Westview 7',desc:'Upper West Stand box seat. Elevated full-pitch view.'},
  WV8:{stand:'West Stand',sub:'Westview 8',desc:'Upper West Stand box seat. Panoramic view from the top tier.'},
  WCB_UTB_L:    {stand:'West Stand',sub:'UTB (West)',      desc:'West Stand Club Box. Middle tier hospitality at Stamford Bridge.'},
  WCB_TAMBLING: {stand:'West Stand',sub:'Tambling Suite',  desc:'Named Club Box, West Stand middle tier.'},
  WCB_CLARKE:   {stand:'West Stand',sub:'Clarke Suite',    desc:'Named Club Box, West Stand middle tier.'},
  WCB_HARRIS:   {stand:'West Stand',sub:'Harris Suite',    desc:'Named Club Box, West Stand middle tier.'},
  WCB_DIRECTORS:{stand:'West Stand',sub:'Directors Box',   desc:'Directors Box, West Stand. Central halfway-line position.'},
  WCB_DRAKE:    {stand:'West Stand',sub:'Drake Suite',     desc:'Named Club Box, West Stand middle tier.'},
  WCB_BONETTI:  {stand:'West Stand',sub:'Bonetti Suite',   desc:'Named Club Box, West Stand middle tier.'},
  WCB_HOLLINS:  {stand:'West Stand',sub:'Hollins Suite',   desc:'Named Club Box, West Stand middle tier.'},
  WCB_UTB_R:    {stand:'West Stand',sub:'UTB (East)',      desc:'West Stand Club Box. Middle tier hospitality at Stamford Bridge.'},
  WL1:{stand:'West Stand',sub:'West Lower · WL1',desc:'West Stand Lower, Block WL1. Longside seat close to the pitch.'},
  WL2:{stand:'West Stand',sub:'West Lower · WL2',desc:'West Stand Lower, Block WL2. Pitch-level longside position.'},
  WL3:{stand:'West Stand',sub:'West Lower · WL3',desc:'West Stand Lower, Block WL3. Central pitch-side position.'},
  WL4:{stand:'West Stand',sub:'West Lower · WL4',desc:'West Stand Lower, Block WL4. Central longside seat, halfway line.'},
  WL5:{stand:'West Stand',sub:'West Lower · WL5',desc:'West Stand Lower, Block WL5. Central pitch-side position.'},
  WL6:{stand:'West Stand',sub:'West Lower · WL6',desc:'West Stand Lower, Block WL6. Pitch-level longside position.'},
  WL7:{stand:'West Stand',sub:'West Lower · WL7',desc:'West Stand Lower, Block WL7. Longside seat close to the pitch.'},
  SU8:{stand:'Shed End',sub:'Shed Upper · SU8',desc:'Shed End Upper, Block SU8. Elevated view from the south stand.'},
  SU7:{stand:'Shed End',sub:'Shed Upper · SU7',desc:'Shed End Upper, Block SU7. Elevated goal-end view.'},
  SU6:{stand:'Shed End',sub:'Shed Upper · SU6',desc:'Shed End Upper, Block SU6. Elevated goal-end view.'},
  SU5:{stand:'Shed End',sub:'Shed Upper · SU5',desc:'Shed End Upper, Block SU5. Elevated goal-end view.'},
  SU4:{stand:'Shed End',sub:'Shed Upper · SU4',desc:'Shed End Upper, Block SU4. Elevated goal-end view.'},
  SU3:{stand:'Shed End',sub:'Shed Upper · SU3 (Away)',desc:'Away supporter allocation — Shed End Upper.',away:true},
  SU2:{stand:'Shed End',sub:'Shed Upper · SU2 (Away)',desc:'Away supporter allocation — Shed End Upper.',away:true},
  SU1:{stand:'Shed End',sub:'Shed Upper · SU1 (Away)',desc:'Away supporter allocation — Shed End Upper.',away:true},
  SL8:{stand:'Shed End',sub:'Shed Lower · SL8',desc:'Shed End Lower, Block SL8. South stand lower tier.'},
  SL7:{stand:'Shed End',sub:'Shed Lower · SL7',desc:'Shed End Lower, Block SL7. South stand lower tier.'},
  SL6:{stand:'Shed End',sub:'Shed Lower · SL6',desc:'Shed End Lower, Block SL6. South stand lower tier.'},
  SL5:{stand:'Shed End',sub:'Shed Lower · SL5',desc:'Shed End Lower, Block SL5. South stand lower tier.'},
  SL4:{stand:'Shed End',sub:'Shed Lower · SL4',desc:'Shed End Lower, Block SL4. South stand lower tier.'},
  SL3:{stand:'Shed End',sub:'Shed Lower · SL3 (Away)',desc:'Away supporter allocation — Shed End Lower.',away:true},
  SL2:{stand:'Shed End',sub:'Shed Lower · SL2 (Away)',desc:'Away supporter allocation — Shed End Lower.',away:true},
  SL1:{stand:'Shed End',sub:'Shed Lower · SL1 (Away)',desc:'Away supporter allocation — Shed End Lower.',away:true},
  L08:{stand:'Matthew Harding',sub:'MH Lower · L08',desc:'Matthew Harding Lower, Block L08. North stand lower tier.'},
  L09:{stand:'Matthew Harding',sub:'MH Lower · L09',desc:'Matthew Harding Lower, Block L09. North stand lower tier.'},
  L10:{stand:'Matthew Harding',sub:'MH Lower · L10',desc:'Matthew Harding Lower, Block L10. North stand lower tier.'},
  L11:{stand:'Matthew Harding',sub:'MH Lower · L11',desc:'Matthew Harding Lower, Block L11. Central north stand position.'},
  L12:{stand:'Matthew Harding',sub:'MH Lower · L12',desc:'Matthew Harding Lower, Block L12. Central north stand position.'},
  L13:{stand:'Matthew Harding',sub:'MH Lower · L13',desc:'Matthew Harding Lower, Block L13. Central north stand position.'},
  L14:{stand:'Matthew Harding',sub:'MH Lower · L14',desc:'Matthew Harding Lower, Block L14. North stand lower tier.'},
  L15:{stand:'Matthew Harding',sub:'MH Lower · L15',desc:'Matthew Harding Lower, Block L15. North stand lower tier.'},
  L16:{stand:'Matthew Harding',sub:'MH Lower · L16',desc:'Matthew Harding Lower, Block L16. North stand lower tier.'},
  U08:{stand:'Matthew Harding',sub:'MH Upper · U08',desc:'Matthew Harding Upper, Block U08. Elevated north stand view.'},
  U09:{stand:'Matthew Harding',sub:'MH Upper · U09',desc:'Matthew Harding Upper, Block U09. Elevated north stand view.'},
  U10:{stand:'Matthew Harding',sub:'MH Upper · U10',desc:'Matthew Harding Upper, Block U10. Elevated north stand view.'},
  U11:{stand:'Matthew Harding',sub:'MH Upper · U11',desc:'Matthew Harding Upper, Block U11. Central elevated position.'},
  U12:{stand:'Matthew Harding',sub:'MH Upper · U12',desc:'Matthew Harding Upper, Block U12. Central elevated position.'},
  U13:{stand:'Matthew Harding',sub:'MH Upper · U13',desc:'Matthew Harding Upper, Block U13. Central elevated position.'},
  U14:{stand:'Matthew Harding',sub:'MH Upper · U14',desc:'Matthew Harding Upper, Block U14. Elevated north stand view.'},
  U15:{stand:'Matthew Harding',sub:'MH Upper · U15',desc:'Matthew Harding Upper, Block U15. Elevated north stand view.'},
  U16:{stand:'Matthew Harding',sub:'MH Upper · U16',desc:'Matthew Harding Upper, Block U16. Elevated north stand view.'},
  EU1:{stand:'East Stand',sub:'East Upper · EU1',desc:'East Stand Upper, Block EU1. Elevated longside view.'},
  EU3:{stand:'East Stand',sub:'East Upper · EU3',desc:'East Stand Upper, Block EU3. Elevated longside view.'},
  EU5:{stand:'East Stand',sub:'East Upper · EU5',desc:'East Stand Upper, Block EU5. Central elevated position.'},
  EU7:{stand:'East Stand',sub:'East Upper · EU7',desc:'East Stand Upper, Block EU7. Elevated longside view.'},
  ECB_CAPTAINS:  {stand:'East Stand',sub:'Captains Box',    desc:'East Stand Club Box — Captains Suite.'},
  ECB_CANOVILLE: {stand:'East Stand',sub:'Canoville Suite', desc:'East Stand Club Box — Canoville Suite.'},
  ECB_CANALETTOS:{stand:'East Stand',sub:'Canalettos Suite',desc:'East Stand Club Box — Canalettos Suite.'},
  ECB_EXECCLUB:  {stand:'East Stand',sub:'Executive Club',  desc:'East Stand Executive Club Box.'},
  ECB_OSSES:     {stand:'East Stand',sub:'Osses Suite',     desc:'East Stand Club Box — Osses Suite.'},
  ECB_TAMBLING:  {stand:'East Stand',sub:'Tambling Suite',  desc:'East Stand Club Box — Tambling Suite.'},
  ECB_MANAGERS:  {stand:'East Stand',sub:'Managers Suite',  desc:'East Stand Club Box — Managers Suite.'},
};

function _sbPitch() {
  var c = SB_COLORS;
  return [
    '<rect x="155" y="115" width="290" height="200" fill="' + c.pitch + '"/>',
    '<line x1="300" y1="115" x2="300" y2="315" stroke="' + c.line + '" stroke-width="0.8"/>',
    '<circle cx="300" cy="215" r="24" fill="none" stroke="' + c.line + '" stroke-width="0.8"/>',
    '<circle cx="300" cy="215" r="1.8" fill="' + c.line + '"/>',
    '<rect x="155" y="165" width="36" height="100" fill="none" stroke="' + c.line + '" stroke-width="0.8"/>',
    '<rect x="409" y="165" width="36" height="100" fill="none" stroke="' + c.line + '" stroke-width="0.8"/>',
    '<rect x="155" y="183" width="14" height="64" fill="none" stroke="' + c.line + '" stroke-width="0.6"/>',
    '<rect x="431" y="183" width="14" height="64" fill="none" stroke="' + c.line + '" stroke-width="0.6"/>',
    '<circle cx="179" cy="215" r="1.5" fill="' + c.line + '"/>',
    '<circle cx="421" cy="215" r="1.5" fill="' + c.line + '"/>',
    '<rect x="155" y="115" width="290" height="200" fill="none" stroke="' + c.line + '" stroke-width="1"/>',
    '<text x="300" y="215" text-anchor="middle" dominant-baseline="middle" font-family="JetBrains Mono,monospace" font-size="8" fill="rgba(255,255,255,0.15)" letter-spacing="2">ONERA HOSPITALITY</text>',
  ].join('');
}

function _sbRect(id, x, y, w, h, label, isAway, awayAvailable) {
  var c = SB_COLORS;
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
  return '<rect class="sb-block" id="sb-' + id + '" data-bid="' + id + '"'
    + ' x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"'
    + ' fill="' + fill + '" data-fill="' + fill + '" data-hov="' + hov + '"'
    + ' stroke="' + c.border + '" stroke-width="0.6"'
    + (interactive
        ? ' onmouseenter="sbHover(this)" onmouseleave="sbLeave(this)" onclick="sbClick(\'' + id + '\')" style="' + cursor + '"'
        : ' opacity="0.35" style="' + cursor + '"')
    + '/>'
    + labelEl;
}

function buildStamfordMap(fixture) {
  var awayAvail = !!(fixture && fixture.awaySectionAvailable);
  var c = SB_COLORS;
  var parts = [];

  /* Filter tabs */
  parts.push(
    '<div id="sb-tabs" style="display:flex;gap:2px;margin-bottom:10px;overflow-x:auto;padding-bottom:4px;">' +
    ['all|All','west|West Stand','shed|Shed End','mh|Matthew Harding','east|East Stand'].map(function(t) {
      var kv = t.split('|');
      return '<button onclick="sbFilter(\'' + kv[0] + '\')" data-tab="' + kv[0] + '"'
        + ' style="flex-shrink:0;padding:7px 14px;background:transparent;border:none;border-bottom:2px solid transparent;'
        + 'font-family:var(--font-mono);font-size:9px;letter-spacing:.18em;text-transform:uppercase;'
        + 'color:var(--muted);cursor:pointer;white-space:nowrap;transition:color .12s,border-color .12s;">'
        + kv[1] + '</button>';
    }).join('') + '</div>'
  );

  /* SVG open */
  parts.push('<svg id="sb-svg" viewBox="0 0 600 430" style="width:100%;display:block;" xmlns="http://www.w3.org/2000/svg">');
  parts.push('<defs><style>.sb-block{transition:fill .12s;}</style></defs>');
  parts.push('<rect width="600" height="430" fill="' + c.bg + '"/>');
  parts.push('<rect x="2" y="2" width="596" height="426" rx="4" fill="' + c.bowl + '"/>');

  /* Corner fills */
  parts.push('<rect x="0"   y="0"   width="165" height="115" fill="' + c.bowl + '"/>');
  parts.push('<rect x="435" y="0"   width="165" height="115" fill="' + c.bowl + '"/>');
  parts.push('<rect x="0"   y="315" width="165" height="115" fill="' + c.bowl + '"/>');
  parts.push('<rect x="435" y="315" width="165" height="115" fill="' + c.bowl + '"/>');

  /* WEST STAND */
  parts.push('<text x="300" y="6" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="5.5" fill="' + c.label + '" letter-spacing="3">WEST STAND</text>');
  _wv.forEach(function(b)  { parts.push(_sbRect(b.id, b.x, 10, b.w, 23, b.label, false, false)); });
  parts.push('<text x="300" y="40" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="4.5" fill="' + c.labelSm + '" letter-spacing="1.5">MILLENNIUM SUITES</text>');
  _wcb.forEach(function(b) { parts.push(_sbRect(b.id, b.x, 43, b.w, 20, b.label, false, false)); });
  parts.push('<text x="300" y="69" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="4" fill="rgba(200,197,190,0.3)" letter-spacing="1">WEST CLUB BOXES</text>');
  _wl.forEach(function(b)  { parts.push(_sbRect(b.id, b.x, 73, b.w, 42, b.label, false, false)); });
  parts.push('<text x="300" y="107" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="5" fill="rgba(200,197,190,0.35)" letter-spacing="2">WEST LOWER</text>');

  /* SHED END */
  parts.push('<text x="36" y="215" text-anchor="middle" dominant-baseline="middle" transform="rotate(-90,36,215)" font-family="JetBrains Mono,monospace" font-size="5.5" fill="' + c.label + '" letter-spacing="3">SHED END</text>');
  _su.forEach(function(b) { parts.push(_sbRect(b.id, 2,  b.y, 60, b.h, b.label, b.away, awayAvail)); });
  _sl.forEach(function(b) { parts.push(_sbRect(b.id, 72, b.y, 83, b.h, b.label, b.away, awayAvail)); });

  /* MATTHEW HARDING */
  parts.push('<text x="564" y="215" text-anchor="middle" dominant-baseline="middle" transform="rotate(90,564,215)" font-family="JetBrains Mono,monospace" font-size="5" fill="' + c.label + '" letter-spacing="2">MATTHEW HARDING STAND</text>');
  _mhl.forEach(function(b) { parts.push(_sbRect(b.id, 445, b.y, 73, 22, b.label, false, false)); });
  _mhu.forEach(function(b) { parts.push(_sbRect(b.id, 522, b.y, 76, 22, b.label, false, false)); });

  /* EAST STAND */
  parts.push('<text x="300" y="424" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="5.5" fill="' + c.label + '" letter-spacing="3">EAST STAND</text>');
  _eu.forEach(function(b)  { parts.push(_sbRect(b.id, b.x, 317, b.w, 48, b.label, false, false)); });
  parts.push('<text x="300" y="342" text-anchor="middle" dominant-baseline="middle" font-family="JetBrains Mono,monospace" font-size="5" fill="rgba(200,197,190,0.2)" letter-spacing="2">PRESS</text>');
  _ecb.forEach(function(b) { parts.push(_sbRect(b.id, b.x, 370, b.w, 45, b.label, false, false)); });
  parts.push('<text x="300" y="368" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="4" fill="rgba(200,197,190,0.3)" letter-spacing="1">EAST CLUB BOXES</text>');

  /* PITCH */
  parts.push(_sbPitch());
  parts.push('</svg>');

  /* Info panel */
  parts.push('<div id="sb-panel" style="display:none;margin-top:12px;padding:14px 16px;background:var(--bone-soft);border:1px solid var(--line);border-left:3px solid #3d8b60;"></div>');

  return parts.join('');
}

/* Hover handlers */
function sbHover(el) {
  el.setAttribute('fill', el.dataset.hov);
}
function sbLeave(el) {
  if (el.dataset.active !== '1') {
    el.setAttribute('fill', el.dataset.fill);
  }
}

/* Stand filter */
var _sbActiveTab = 'all';
function sbFilter(tab) {
  _sbActiveTab = tab;
  document.querySelectorAll('#sb-tabs button').forEach(function(btn) {
    var isActive = btn.dataset.tab === tab;
    btn.style.borderBottomColor = isActive ? '#E8612E' : 'transparent';
    btn.style.color = isActive ? 'var(--ink)' : 'var(--muted)';
    btn.dataset.active = isActive ? '1' : '';
  });
  document.querySelectorAll('.sb-block').forEach(function(el) {
    if (tab === 'all') {
      el.style.opacity = '';
    } else {
      var inStand = SB_STAND_GROUPS[tab] && SB_STAND_GROUPS[tab].indexOf(el.dataset.bid) !== -1;
      el.style.opacity = inStand ? '1' : '0.2';
    }
  });
}

/* Block click — populate info panel */
function sbClick(blockId) {
  var info = SB_BLOCK_INFO[blockId];
  if (!info) return;

  /* Highlight clicked, dim others */
  document.querySelectorAll('.sb-block').forEach(function(el) {
    var isThis = el.dataset.bid === blockId;
    el.dataset.active = isThis ? '1' : '';
    var activeFill = (info.away) ? SB_COLORS.awayHov : SB_COLORS.stdAct;
    el.setAttribute('fill', isThis ? activeFill : el.dataset.fill);
    el.style.opacity = (_sbActiveTab !== 'all')
      ? (SB_STAND_GROUPS[_sbActiveTab] && SB_STAND_GROUPS[_sbActiveTab].indexOf(el.dataset.bid) !== -1 ? (isThis ? '1' : '0.2') : '0.2')
      : (isThis ? '1' : '0.65');
  });

  var panel = document.getElementById('sb-panel');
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

/* Called from event.html after buildStamfordMap() to activate the All tab */
function sbInit() {
  sbFilter('all');
}

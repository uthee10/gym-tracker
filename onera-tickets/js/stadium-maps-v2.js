/* ═══════════════════════════════════════════════════════
   ONERA — Stadium Maps v2
   Real block numbers. Accurate stand shapes.
   subdivideStand() generates polygon pts from 4 corners.
═══════════════════════════════════════════════════════ */

/* ── Colour palette ──────────────────────────────────── */
var MAPS2_COLORS = {
  bg:          '#0a0f14',
  bowl:        '#12191f',
  pitch:       '#1b4a28',
  line:        'rgba(255,255,255,0.45)',
  standard:    '#2d6b4a', standardHov: '#3d8b60',
  club:        '#b84018', clubHov:     '#e8612e',
  suite:       '#7a5c10', suiteHov:    '#c9a227',
  away:        '#1a3a6b', awayHov:     '#2a5aab',
  border:      'rgba(180,175,165,0.15)',
  label:       'rgba(200,197,190,0.75)',
};

/* ── Club → stadium key map ──────────────────────────── */
var HOME_TO_STADIUM = {
  'CHE':'che','ARS':'ars','MNU':'mnu','LIV':'lfc',
  'MCI':'mci','TOT':'tot','AVL':'avl','NEW':'new',
  'NFO':'nfo','FUL':'ful','BRE':'bre','BHA':'bha',
  'CRY':'cry','BOU':'bou','IPS':'ips','LEE':'lee',
  'SUN':'sun','COV':'cov','HUL':'hul','EVE':'eve'
};

/* ── Stand subdivision helper ────────────────────────── */
/*
  Divides a quadrilateral stand into n equal block polygons.
  p1 = outer-start  p2 = inner-start (pitch side)
  p3 = inner-end    p4 = outer-end
  start→end direction: west→east for goal ends, north→south for longsides
  Returns array of SVG polygon point strings, length n.

  ViewBox standard: 0 0 800 560
  Pitch: x=220 y=140 w=360 h=280 (corners TL:220,140 TR:580,140 BR:580,420 BL:220,420)
*/
function subdivideStand(p1, p2, p3, p4, n) {
  var results = [];
  for (var i = 0; i < n; i++) {
    var t0 = i / n, t1 = (i + 1) / n;
    var x0o = p1[0] + (p4[0]-p1[0])*t0, y0o = p1[1] + (p4[1]-p1[1])*t0;
    var x0i = p2[0] + (p3[0]-p2[0])*t0, y0i = p2[1] + (p3[1]-p2[1])*t0;
    var x1i = p2[0] + (p3[0]-p2[0])*t1, y1i = p2[1] + (p3[1]-p2[1])*t1;
    var x1o = p1[0] + (p4[0]-p1[0])*t1, y1o = p1[1] + (p4[1]-p1[1])*t1;
    results.push(
      Math.round(x0o)+','+Math.round(y0o)+' '+
      Math.round(x0i)+','+Math.round(y0i)+' '+
      Math.round(x1i)+','+Math.round(y1i)+' '+
      Math.round(x1o)+','+Math.round(y1o)
    );
  }
  return results;
}

/* ── Build stand objects from definition ─────────────── */
function buildStand(def) {
  var pts = subdivideStand(def.p1, def.p2, def.p3, def.p4, def.labels.length);
  return {
    id:     def.id,
    name:   def.name,
    tier:   def.tier,
    isAway: def.isAway || false,
    group:  def.group  || '',
    label:  def.label  || '',
    labelX: def.labelX || 0,
    labelY: def.labelY || 0,
    blocks: def.labels.map(function(label, i) {
      return { id: label, label: label, pts: pts[i] };
    })
  };
}

/* ── Stadium definitions (populated per stadium file) ── */
var STADIUM_DEFS_V2 = {};

/* ── Pitch SVG (standard viewBox 800×560) ────────────── */
function _pitchSVG_v2() {
  var c = MAPS2_COLORS;
  return [
    '<rect x="220" y="140" width="360" height="280" fill="'+c.pitch+'"/>',
    '<line x1="400" y1="140" x2="400" y2="420" stroke="'+c.line+'" stroke-width="1"/>',
    '<circle cx="400" cy="280" r="34" fill="none" stroke="'+c.line+'" stroke-width="1"/>',
    '<circle cx="400" cy="280" r="2.5" fill="'+c.line+'"/>',
    '<rect x="220" y="212" width="54" height="116" fill="none" stroke="'+c.line+'" stroke-width="1"/>',
    '<rect x="526" y="212" width="54" height="116" fill="none" stroke="'+c.line+'" stroke-width="1"/>',
    '<rect x="220" y="240" width="20" height="60" fill="none" stroke="'+c.line+'" stroke-width=".7"/>',
    '<rect x="560" y="240" width="20" height="60" fill="none" stroke="'+c.line+'" stroke-width=".7"/>',
    '<circle cx="261" cy="280" r="2" fill="'+c.line+'"/>',
    '<circle cx="539" cy="280" r="2" fill="'+c.line+'"/>',
    '<rect x="220" y="140" width="360" height="280" fill="none" stroke="'+c.line+'" stroke-width="1.2"/>',
    '<text x="400" y="280" text-anchor="middle" dominant-baseline="middle"'+
      ' font-family="JetBrains Mono,monospace" font-size="8" fill="rgba(255,255,255,0.14)"'+
      ' letter-spacing="2">ONERA</text>',
  ].join('');
}

/* ── Fill/hover colour by tier ───────────────────────── */
function _tierFill(tier, isAway) {
  if (isAway) return MAPS2_COLORS.away;
  if (tier==='club')  return MAPS2_COLORS.club;
  if (tier==='suite') return MAPS2_COLORS.suite;
  return MAPS2_COLORS.standard;
}
function _tierHov(tier, isAway) {
  if (isAway) return MAPS2_COLORS.awayHov;
  if (tier==='club')  return MAPS2_COLORS.clubHov;
  if (tier==='suite') return MAPS2_COLORS.suiteHov;
  return MAPS2_COLORS.standardHov;
}

/* ── Build complete SVG for one stadium ─────────────── */
function buildStadiumSVG_v2(clubKey) {
  var def = STADIUM_DEFS_V2[clubKey];
  if (!def) return '<p style="color:#6B6560;padding:20px;font-size:13px;">Map not yet available.</p>';

  var c = MAPS2_COLORS;
  var parts = [
    '<svg id="stadv2-'+clubKey+'" viewBox="0 0 800 560"',
    ' style="width:100%;display:block;" xmlns="http://www.w3.org/2000/svg"',
    ' role="img" aria-label="'+def.name+' seating map">',
    '<defs></defs>',
    '<rect width="800" height="560" fill="'+c.bg+'"/>',
    '<rect x="10" y="10" width="780" height="540" rx="10" fill="'+c.bowl+'"/>',
  ];

  def.stands.forEach(function(stand) {
    var fill = _tierFill(stand.tier, stand.isAway);
    var hov  = _tierHov(stand.tier, stand.isAway);

    stand.blocks.forEach(function(block) {
      parts.push(
        '<polygon class="mb2"'+
        ' id="blk-'+clubKey+'-'+block.id+'"'+
        ' data-club="'+clubKey+'"'+
        ' data-block="'+block.id+'"'+
        ' data-stand="'+stand.id+'"'+
        ' data-tier="'+stand.tier+'"'+
        ' data-away="'+(stand.isAway?'1':'0')+'"'+
        ' points="'+block.pts+'"'+
        ' fill="'+fill+'"'+
        ' stroke="'+c.border+'" stroke-width="0.6"'+
        ' aria-label="Block '+block.id+', '+stand.name+', '+stand.tier+'"'+
        ' onmouseenter="mapsHover(this,\''+hov+'\')"'+
        ' onmouseleave="mapsLeave(this)"'+
        ' onclick="mapsBlockClick(\''+clubKey+'\',\''+stand.id+'\',\''+block.id+'\')"'+
        '/>'
      );
    });

    if (stand.label) {
      parts.push(
        '<text x="'+stand.labelX+'" y="'+stand.labelY+'"'+
        ' text-anchor="middle" dominant-baseline="middle"'+
        ' font-family="JetBrains Mono,monospace" font-size="6.5"'+
        ' fill="'+c.label+'" letter-spacing="1.1" pointer-events="none">'+
        stand.label+'</text>'
      );
    }
  });

  parts.push(_pitchSVG_v2());
  parts.push('</svg>');
  return parts.join('');
}

/* ── Hover handled by CSS .mb2:hover (no fill-swap needed) ── */
function mapsHover(el, hov) { /* CSS handles hover */ }
function mapsLeave(el) { /* CSS handles hover */ }

/* ── Global bridge for SVG inline onclick ────────────── */
function mapsBlockClick(clubKey, standId, blockId) {
  if (typeof MapsUI !== 'undefined') MapsUI.blockClick(clubKey, standId, blockId);
}

/* ─── STAMFORD BRIDGE — Chelsea FC ──────────────────── */
(function() {
  var defs = [
    /* ── Shortside Upper ── */
    { id:'mhu', name:'Matthew Harding Upper', tier:'club', isAway:false, group:'shortside-upper',
      label:'MH UPPER', labelX:400, labelY:56,
      p1:[190,26],  p2:[196,86],  p3:[604,86],  p4:[610,26],
      labels:['U08','U09','U10','U11','U12','U13','U14','U15','U16','U17'] },
    { id:'sheu', name:'Shed End Upper', tier:'club', isAway:false, group:'shortside-upper',
      label:'SHED UPPER', labelX:488, labelY:500,
      p1:[355,524], p2:[355,476], p3:[580,476], p4:[580,524],
      labels:['SU4','SU5','SU6','SU7','SU8'] },
    { id:'sheu_away', name:'Shed End Upper', tier:'club', isAway:true, group:'shortside-upper',
      label:'', labelX:0, labelY:0,
      p1:[220,524], p2:[220,476], p3:[355,476], p4:[355,524],
      labels:['SU1','SU2','SU3'] },

    /* ── Longside Upper ── */
    { id:'wsu', name:'West Stand Upper', tier:'club', isAway:false, group:'longside-upper',
      label:'WEST UPPER', labelX:50, labelY:280,
      p1:[24,140],  p2:[74,140],  p3:[74,420],  p4:[24,420],
      labels:['WU1','WU2','WU3','WU4','WU5','WU6','WU7','WU8'] },
    { id:'esu', name:'East Stand Upper', tier:'club', isAway:false, group:'longside-upper',
      label:'EAST UPPER', labelX:680, labelY:280,
      p1:[704,140], p2:[654,140], p3:[654,420], p4:[704,420],
      labels:['EU1','EU3','EU5','EU7'] },

    /* ── Shortside Lower ── */
    { id:'mhl', name:'Matthew Harding Lower', tier:'standard', isAway:false, group:'shortside-lower',
      label:'MH LOWER', labelX:400, labelY:112,
      p1:[196,86],  p2:[220,140], p3:[580,140], p4:[604,86],
      labels:['L08','L09','L10','L11','L12','L13','L14','L15','L16'] },
    { id:'shel', name:'Shed End Lower', tier:'standard', isAway:false, group:'shortside-lower',
      label:'SHED LOWER', labelX:488, labelY:448,
      p1:[355,476], p2:[355,420], p3:[580,420], p4:[580,476],
      labels:['SL4','SL5','SL6','SL7','SL8'] },
    { id:'shel_away', name:'Shed End Lower', tier:'standard', isAway:true, group:'shortside-lower',
      label:'', labelX:0, labelY:0,
      p1:[220,476], p2:[220,420], p3:[355,420], p4:[355,476],
      labels:['SL1','SL2','SL3'] },

    /* ── Longside Lower ── */
    { id:'wsl', name:'West Stand Lower', tier:'standard', isAway:false, group:'longside-lower',
      label:'WEST LOWER', labelX:174, labelY:280,
      p1:[126,140], p2:[220,140], p3:[220,420], p4:[126,420],
      labels:['WL1','WL2','WL3','WL4','WL5','WL6','WL7','WL8'] },
    { id:'esl_n', name:'East Stand Lower', tier:'standard', isAway:false, group:'longside-lower',
      label:'ELN6', labelX:617, labelY:179,
      p1:[654,140], p2:[580,140], p3:[580,218], p4:[654,218],
      labels:['ELN6'] },
    { id:'esl_s', name:'East Stand Lower', tier:'standard', isAway:false, group:'longside-lower',
      label:'EAST LOWER', labelX:617, labelY:336,
      p1:[654,252], p2:[580,252], p3:[580,420], p4:[654,420],
      labels:['ELS4A','ELS4B','ELS4C','ELS4D'] },

    /* ── Hospitality ── */
    { id:'wsc', name:'West Stand Club', tier:'suite', isAway:false, group:'hospitality',
      label:'WEST CLUB', labelX:100, labelY:280,
      p1:[74,140],  p2:[126,140], p3:[126,420], p4:[74,420],
      labels:['Bonetti','Canalettos','Canoville','Harris','Osgood','Hollins'] },
    { id:'ess', name:'East Stand Suites', tier:'suite', isAway:false, group:'hospitality',
      label:'EAST SUITE', labelX:720, labelY:280,
      p1:[730,140], p2:[704,140], p3:[704,420], p4:[730,420],
      labels:['Champions Club','Canoville Suite','Captains\' Bar'] },
  ];

  STADIUM_DEFS_V2['che'] = {
    name: 'Stamford Bridge',
    stands: defs.map(buildStand)
  };
})();

/* ─── EMIRATES STADIUM — Arsenal FC ─────────────────── */
(function() {
  var defs = [
    /* ── Shortside Upper ── */
    { id:'nbu', name:'North Bank Upper', tier:'standard', isAway:false, group:'shortside-upper',
      label:'NORTH UPPER', labelX:400, labelY:30,
      p1:[182,8],   p2:[192,54],  p3:[608,54],  p4:[618,8],
      labels:['95','96','97','98','99','100','101','102','103','104','105','106','107','108'] },
    { id:'ceu', name:'Clock End Upper', tier:'standard', isAway:false, group:'shortside-upper',
      label:'CLOCK UPPER', labelX:400, labelY:516,
      p1:[220,544], p2:[220,488], p3:[580,488], p4:[580,544],
      labels:['117','118','119','120','121','122','123','124','125','126','127','128','129','130'] },

    /* ── Longside Upper ── */
    { id:'wsu_n', name:'West Stand Upper', tier:'club', isAway:false, group:'longside-upper',
      label:'WEST UPR N', labelX:20, labelY:187,
      p1:[6,140],   p2:[36,140],  p3:[36,235],  p4:[6,235],
      labels:['91','92','93','94'] },
    { id:'wsu_s', name:'West Stand Upper', tier:'club', isAway:false, group:'longside-upper',
      label:'WEST UPR S', labelX:20, labelY:362,
      p1:[6,305],   p2:[36,305],  p3:[36,420],  p4:[6,420],
      labels:['131','132','133','134'] },
    { id:'esu', name:'East Stand Upper', tier:'standard', isAway:false, group:'longside-upper',
      label:'EAST UPPER', labelX:736, labelY:280,
      p1:[766,140], p2:[706,140], p3:[706,420], p4:[766,420],
      labels:['109','110','111','112','113','114','115','116'] },

    /* ── Shortside Lower ── */
    { id:'nbl', name:'North Bank Lower', tier:'standard', isAway:false, group:'shortside-lower',
      label:'NORTH LOWER', labelX:400, labelY:92,
      p1:[192,54],  p2:[220,140], p3:[580,140], p4:[608,54],
      labels:['5','6','7','8','9','10','11','12'] },
    { id:'cel_away', name:'Clock End Lower', tier:'standard', isAway:true, group:'shortside-lower',
      label:'', labelX:0, labelY:0,
      p1:[220,488], p2:[220,420], p3:[446,420], p4:[446,488],
      labels:['21','22','23','24','25'] },
    { id:'cel', name:'Clock End Lower', tier:'standard', isAway:false, group:'shortside-lower',
      label:'CLOCK LOWER', labelX:510, labelY:454,
      p1:[446,488], p2:[446,420], p3:[580,420], p4:[580,488],
      labels:['26','27','28'] },

    /* ── Longside Lower ── */
    { id:'wsl_n', name:'West Stand Lower', tier:'standard', isAway:false, group:'longside-lower',
      label:'WEST LWR N', labelX:154, labelY:187,
      p1:[88,140],  p2:[220,140], p3:[220,235], p4:[88,235],
      labels:['29','30','31','32'] },
    { id:'wsl_s', name:'West Stand Lower', tier:'standard', isAway:false, group:'longside-lower',
      label:'WEST LWR S', labelX:154, labelY:362,
      p1:[88,305],  p2:[220,305], p3:[220,420], p4:[88,420],
      labels:['1','2','3','4'] },
    { id:'esl', name:'East Stand Lower', tier:'standard', isAway:false, group:'longside-lower',
      label:'EAST LOWER', labelX:643, labelY:280,
      p1:[706,140], p2:[580,140], p3:[580,420], p4:[706,420],
      labels:['13','14','15','16','17','18','19','20'] },

    /* ── Hospitality ── */
    { id:'wss', name:'West Stand Suites', tier:'suite', isAway:false, group:'hospitality',
      label:'WEST SUITE', labelX:62, labelY:280,
      p1:[36,140],  p2:[88,140],  p3:[88,420],  p4:[36,420],
      labels:['Diamond Club','Avenell Club','Directors\' Box','Foundry'] },
  ];

  STADIUM_DEFS_V2['ars'] = {
    name: 'Emirates Stadium',
    stands: defs.map(buildStand)
  };
})();

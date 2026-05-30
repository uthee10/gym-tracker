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
  'CHE':'che','ARS':'ars','MAN':'mnu','LIV':'lfc',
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
    '<defs><style>',
    '.mb2{transition:opacity .12s,filter .12s;cursor:pointer;}',
    '.mb2:hover{filter:brightness(1.35);}',
    '</style></defs>',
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

    if (stand.label && stand.labelX) {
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

/* ── Hover handlers ─────────────────────────────────── */
function mapsHover(el, hov) {
  el._origFill = el._origFill || el.getAttribute('fill');
  el.setAttribute('fill', hov);
}
function mapsLeave(el) {
  if (el._origFill) el.setAttribute('fill', el._origFill);
}

/* ── Global bridge for SVG inline onclick ────────────── */
function mapsBlockClick(clubKey, standId, blockId) {
  if (typeof MapsUI !== 'undefined') MapsUI.blockClick(clubKey, standId, blockId);
}

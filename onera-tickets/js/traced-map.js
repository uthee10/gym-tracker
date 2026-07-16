/* ═══════════════════════════════════════════════════════
   ONERA — Traced Stadium Map Renderer
   Renders TRACED_STADIUMS geometry (1:1 from footballticketnet)
   in the Onera dark palette. Two modes:
     · By Section — click selects a whole zone
     · By Block   — click selects an individual block
   Selection is exposed via getTracedSelection() and the
   'onera:seatselect' CustomEvent on document.
═══════════════════════════════════════════════════════ */

(function () {
  'use strict';
  var svgNS = 'http://www.w3.org/2000/svg';

  /* self-inject state styles so every page including the map gets them */
  var css = document.createElement('style');
  css.textContent =
    '.traced-map{width:100%;height:auto;display:block;background:#FDFCF9;border-radius:2px;}' +
    '.tblk{cursor:pointer;}' +
    '.tblk__shape{stroke:#FFFFFF;stroke-width:1;transition:opacity .1s;}' +
    '.tblk.hover .tblk__shape{fill:#F0722F;}' +
    '.tblk.sel .tblk__shape{fill:#E8612E;stroke:#F2EEE4;stroke-width:1.5;}' +
    '.tblk.sel text{fill:#0E1318;font-weight:700;}' +
    '.tblk.dim{opacity:.22;}' +
    '.tblk--away .tblk__shape{stroke-dasharray:3 2;stroke:rgba(14,19,24,.45);}' +
    '.tblk--na{cursor:default;}' +
    '.tblk--na.hover .tblk__shape{fill:#3B4149;}' +
    '[data-zone-tag].tag-hl{border-color:#E8612E!important;color:#E8612E!important;}' +
    '[data-zone-tag].tag-sel{background:#E8612E!important;border-color:#E8612E!important;color:#0E1318!important;font-weight:700;}';
  document.head.appendChild(css);

  /* Onera palette per semantic zone id. Unknown ids fall back to a
     deterministic colour picked by string hash. */
  var ZONE_COLORS = {
    'ss-lower': '#1A5C46', 'ss-upper': '#2A3A52',
    'ls-lower': '#2E6E62', 'ls-upper': '#1E4A7A',
    'westview': '#6B5A1E', 'premium': '#6B5A1E',
    'vip': '#7A5A0E', 'vip-east': '#7A5A0E', 'vip-west': '#8C6A10',
    'boxes': '#8C3000', 'away': '#54565C', 'press': '#3B4149', 'na': '#3B4149',
    'cat1': '#7A5A0E', 'cat2': '#1E4A7A', 'cat3': '#3C7D5E', 'cat4': '#4A3050',
    'l1': '#2E6E62', 'l2': '#1E4A7A', 'l3': '#4A3050', 'l5': '#2F5E5E',
    'anello1': '#2E6E62', 'anello2': '#1E4A7A', 'anello3': '#4A3050',
    'tier1': '#2E6E62', 'tier2': '#1E4A7A', 'tier3': '#4A3050',
    'ring2': '#1E4A7A', 'ring3': '#4A3050',
    'kop': '#6B1E2E', 'kop-central': '#7E2434', 'main': '#2E6E62', 'middle': '#3C7D5E',
    'std': '#2A3A52', 'stretford': '#1A5C46', 'saf': '#2E6E62',
    'curve': '#4A3050', 'distinti': '#1E4A7A', 'tribuna': '#7A5A0E',
    'sudtribune': '#6B5A1E', 'white-wall': '#54452B',
    'club': '#6B3040', 'lounge': '#54452B',
  };
  var FALLBACK = ['#4A3050', '#2F5E5E', '#54452B', '#503838', '#2A4A5E', '#5E3050', '#3E5E2F', '#44384F'];

  var _sel = null;      /* { zone, zoneName, block } */
  var _mode = 'section';
  var _DEF = null, _svg = null;

  function el(name, attrs, parent) {
    var n = document.createElementNS(svgNS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function txt(parent, content, attrs) {
    var t = el('text', attrs, parent);
    t.textContent = content;
    return t;
  }

  function zoneColor(zid) {
    if (ZONE_COLORS[zid]) return ZONE_COLORS[zid];
    var base = zid.split('-')[0];
    if (ZONE_COLORS[base]) return ZONE_COLORS[base];
    var h = 0;
    for (var i = 0; i < zid.length; i++) h = (h * 31 + zid.charCodeAt(i)) >>> 0;
    return FALLBACK[h % FALLBACK.length];
  }

  function shapeEl(shape, attrs, parent) {
    if (shape.rect) return el('rect', Object.assign({ x: shape.rect[0], y: shape.rect[1], width: shape.rect[2], height: shape.rect[3] }, attrs), parent);
    if (shape.poly) return el('polygon', Object.assign({ points: shape.poly }, attrs), parent);
    return el('path', Object.assign({ d: shape.d }, attrs), parent);
  }

  /* one shape from the verbatim FTN pitch capture */
  function pitchShapeEl(s, parent) {
    var d = s.d || '';
    var attrs = { fill: s.f === 'none' ? 'none' : (s.f || '#8CC63F') };
    if (s.st) { attrs.stroke = s.st; attrs['stroke-width'] = s.sw || 1; }
    if (s.op) attrs['fill-opacity'] = s.op;
    if (s.t) attrs.transform = s.t;
    var node;
    if (d.indexOf('CIRC:') === 0) { var c = d.slice(5).split(','); node = el('circle', Object.assign({ cx: c[0], cy: c[1], r: c[2] }, attrs), parent); }
    else if (d.indexOf('ELLI:') === 0) { var e2 = d.slice(5).split(','); node = el('ellipse', Object.assign({ cx: e2[0], cy: e2[1], rx: e2[2], ry: e2[3] }, attrs), parent); }
    else if (d.indexOf('LINE:') === 0) { var l = d.slice(5).split(','); node = el('line', Object.assign({ x1: l[0], y1: l[1], x2: l[2], y2: l[3], stroke: s.st || '#FFFFFF', 'stroke-width': s.sw || 1 }, attrs), parent); }
    else if (d.indexOf('POLY:') === 0) node = el('polygon', Object.assign({ points: d.slice(5) }, attrs), parent);
    else if (d.indexOf('RECT:') === 0) { var r = d.slice(5).split(','); node = el('rect', Object.assign({ x: r[0], y: r[1], width: r[2], height: r[3] }, attrs), parent); }
    else node = el('path', Object.assign({ d: d }, attrs), parent);
    return node;
  }

  var _clipN = 0;
  function drawPitch(DEF, g, svg) {
    /* Uniform Stamford-style pitch on every ground: the pitch fills the
       void enclosed by the lower tier. The traced FTN outline is used
       only when it stays inside that void (Tottenham's traced shape
       collides with its corner blocks — such shapes fall back to the
       rounded void rectangle). */
    var S = DEF.surround;
    var voidBB = { x: S.x1, y: S.y1, w: S.x2 - S.x1, h: S.y2 - S.y1 };

    /* ── pitchVerbatim (Parc des Princes): FTN's capture IS the pitch —
       a curved grass base that follows the oval bowl plus every white
       marking at exact coordinates, already clear of the pitchside
       front-row blocks. Draw it as-is; only the gradient grass fill
       (unresolvable url ref) becomes solid green. ── */
    if (DEF.pitchVerbatim && DEF.pitch && DEF.pitch.shapes && DEF.pitch.shapes.length) {
      var vg = DEF.pitch.t ? el('g', { transform: DEF.pitch.t }, g) : el('g', {}, g);
      DEF.pitch.shapes.forEach(function (s) {
        var f = s.f;
        if (f && f.indexOf('url') === 0) f = '#58A83A';
        /* stripe rows whose pattern fill computed to black (Louis II) */
        if (f === '#000000') f = '#84BE3D';
        pitchShapeEl(Object.assign({}, s, { f: f }), vg);
      });
      var vpb = DEF.pitch.gbox || DEF.pitch.bbox;
      var vcx = vpb.x + vpb.w / 2, vcy = vpb.y + vpb.h / 2;
      var vmin = Math.min(vpb.w, vpb.h);
      txt(vg, 'ONERA', { x: vcx, y: vcy - 6, 'text-anchor': 'middle', fill: 'rgba(255,255,255,.30)', 'font-family': "'Sora',sans-serif", 'font-weight': 800, 'font-size': vmin * 0.15, 'letter-spacing': 6, transform: 'rotate(-18 ' + vcx + ' ' + vcy + ')' });
      txt(vg, 'HOSPITALITY', { x: vcx, y: vcy + vmin * 0.06, 'text-anchor': 'middle', fill: 'rgba(255,255,255,.22)', 'font-family': "'Sora',sans-serif", 'font-weight': 400, 'font-size': vmin * 0.05, 'letter-spacing': 4, transform: 'rotate(-18 ' + vcx + ' ' + vcy + ')' });
      (DEF.standLabels || []).forEach(function (sl) {
        var vfs = vmin * 0.045;
        var VA = { 'text-anchor': 'middle', fill: '#FFFFFF', 'font-family': "'JetBrains Mono',monospace", 'font-weight': 700, 'font-size': vfs, 'letter-spacing': 3 };
        if (sl.side === 'top')    txt(vg, sl.text, Object.assign({ x: vcx, y: vpb.y + vfs * 1.4 }, VA));
        if (sl.side === 'bottom') txt(vg, sl.text, Object.assign({ x: vcx, y: vpb.y + vpb.h - vfs * 0.6 }, VA));
        if (sl.side === 'left')   txt(vg, sl.text, Object.assign({ x: vpb.x + vfs * 1.2, y: vcy, transform: 'rotate(-90 ' + (vpb.x + vfs * 1.2) + ' ' + vcy + ')' }, VA));
        if (sl.side === 'right')  txt(vg, sl.text, Object.assign({ x: vpb.x + vpb.w - vfs * 1.2, y: vcy, transform: 'rotate(90 ' + (vpb.x + vpb.w - vfs * 1.2) + ' ' + vcy + ')' }, VA));
      });
      return;
    }

    /* ── verbatim FTN pitch graphic — the exact green FTN draws.
       Only entered when the capture actually contains green grass
       shapes AND the footprint overlaps the bowl void sensibly;
       otherwise the clean fallback pitch below takes over
       (Bayern/Dortmund captures have no solid greens at all). ── */
    var _isGreenFill = function (f) {
      var m = /^#(..)(..)(..)$/.exec(f || '');
      if (!m) return false;
      var r = parseInt(m[1], 16), gg = parseInt(m[2], 16), bch = parseInt(m[3], 16);
      return gg > 90 && gg >= r && gg > bch;
    };
    var _pf = null;
    if (DEF.pitch && DEF.pitch.shapes && DEF.pitch.shapes.some(function (s) { return _isGreenFill(s.f); })) {
      /* footprint = green bbox clamped INTO the void — never under the
         stands, never scaled (FTN aprons may extend under stands in the
         source; the clamp keeps our visible green at FTN's dimensions) */
      var pb0 = DEF.pitch.gbox || DEF.pitch.bbox;
      var fx1 = Math.max(pb0.x, voidBB.x + 4), fy1 = Math.max(pb0.y, voidBB.y + 4);
      var fx2 = Math.min(pb0.x + pb0.w, voidBB.x + voidBB.w - 4);
      var fy2 = Math.min(pb0.y + pb0.h, voidBB.y + voidBB.h - 4);
      if (fx2 - fx1 > 60 && fy2 - fy1 > 60) _pf = { x: fx1, y: fy1, w: fx2 - fx1, h: fy2 - fy1 };
      /* a captured green much smaller than the bowl (Camp Nou) would
         leave a moat of empty space — grow the footprint to the void
         so the pitch meets the lower tier like FTN's does */
      if (_pf && _pf.w * _pf.h < 0.55 * (voidBB.w - 8) * (voidBB.h - 8)) {
        _pf = { x: voidBB.x + 4, y: voidBB.y + 4, w: voidBB.w - 8, h: voidBB.h - 8 };
      }
    }
    if (_pf) {
      /* hard-clip the whole pitch graphic to the bowl void so the green
         can never run under the stands */
      var vcId = 'onera-void-clip-' + (++_clipN);
      var vdefs = el('defs', {}, svg);
      var vclip = el('clipPath', { id: vcId }, vdefs);
      el('rect', { x: voidBB.x + 2, y: voidBB.y + 2, width: voidBB.w - 4, height: voidBB.h - 4, rx: Math.min(voidBB.w, voidBB.h) * 0.03 }, vclip);
      g = el('g', { 'clip-path': 'url(#' + vcId + ')' }, g);
      var pg = DEF.pitch.t ? el('g', { transform: DEF.pitch.t }, g) : g;
      el('rect', { x: _pf.x, y: _pf.y, width: _pf.w, height: _pf.h, rx: Math.min(_pf.w, _pf.h) * 0.04, fill: '#8CC63F' }, pg);
      DEF.pitch.shapes.forEach(function (s) {
        /* keep only the GREEN footprint/striping from FTN; every ground
           then gets one consistent set of markings + goals drawn below */
        if (_isGreenFill(s.f)) pitchShapeEl(s, pg);
      });
      var pb = _pf;
      var pcx = pb.x + pb.w / 2, pcy = pb.y + pb.h / 2;

      /* uniform markings + goals, sized to this pitch */
      {
        var mi = Math.min(pb.w, pb.h) * 0.08;
        var mx1 = pb.x + mi, my1 = pb.y + mi, mx2 = pb.x + pb.w - mi, my2 = pb.y + pb.h - mi;
        var mw = mx2 - mx1, mh = my2 - my1;
        var ML = { stroke: '#FFFFFF', 'stroke-width': Math.max(1.2, mw * 0.004), fill: 'none', opacity: .95 };
        var mhoriz = mw >= mh;
        el('rect', Object.assign({ x: mx1, y: my1, width: mw, height: mh }, ML), pg);
        if (mhoriz) el('line', Object.assign({ x1: pcx, y1: my1, x2: pcx, y2: my2 }, ML), pg);
        else el('line', Object.assign({ x1: mx1, y1: pcy, x2: mx2, y2: pcy }, ML), pg);
        el('circle', Object.assign({ cx: pcx, cy: pcy, r: Math.min(mw, mh) * 0.15 }, ML), pg);
        el('circle', { cx: pcx, cy: pcy, r: Math.max(1.5, mw * 0.006), fill: '#FFFFFF', opacity: .95 }, pg);
        var gb = Math.min(mw, mh) * 0.42, gd = Math.min(mw, mh) * 0.16; /* penalty box */
        var g6 = gb * 0.5, g6d = gd * 0.45;                              /* six-yard box */
        var gw = gb * 0.32, gdep = Math.min(mw, mh) * 0.035;             /* goal frame */
        if (mhoriz) {
          el('rect', Object.assign({ x: mx1, y: pcy - gb / 2, width: gd, height: gb }, ML), pg);
          el('rect', Object.assign({ x: mx2 - gd, y: pcy - gb / 2, width: gd, height: gb }, ML), pg);
          el('rect', Object.assign({ x: mx1, y: pcy - g6 / 2, width: g6d, height: g6 }, ML), pg);
          el('rect', Object.assign({ x: mx2 - g6d, y: pcy - g6 / 2, width: g6d, height: g6 }, ML), pg);
          el('rect', Object.assign({ x: mx1 - gdep, y: pcy - gw / 2, width: gdep, height: gw }, ML), pg);
          el('rect', Object.assign({ x: mx2, y: pcy - gw / 2, width: gdep, height: gw }, ML), pg);
        } else {
          el('rect', Object.assign({ x: pcx - gb / 2, y: my1, width: gb, height: gd }, ML), pg);
          el('rect', Object.assign({ x: pcx - gb / 2, y: my2 - gd, width: gb, height: gd }, ML), pg);
          el('rect', Object.assign({ x: pcx - g6 / 2, y: my1, width: g6, height: g6d }, ML), pg);
          el('rect', Object.assign({ x: pcx - g6 / 2, y: my2 - g6d, width: g6, height: g6d }, ML), pg);
          el('rect', Object.assign({ x: pcx - gw / 2, y: my1 - gdep, width: gw, height: gdep }, ML), pg);
          el('rect', Object.assign({ x: pcx - gw / 2, y: my2, width: gw, height: gdep }, ML), pg);
        }
      }
      txt(pg, 'ONERA', { x: pcx, y: pcy - 4, 'text-anchor': 'middle', fill: 'rgba(255,255,255,.30)', 'font-family': "'Sora',sans-serif", 'font-weight': 800, 'font-size': Math.min(pb.w, pb.h) * 0.14, 'letter-spacing': 6, transform: 'rotate(-18 ' + pcx + ' ' + pcy + ')' });
      txt(pg, 'HOSPITALITY', { x: pcx, y: pcy + Math.min(pb.w, pb.h) * 0.07, 'text-anchor': 'middle', fill: 'rgba(255,255,255,.22)', 'font-family': "'Sora',sans-serif", 'font-weight': 400, 'font-size': Math.min(pb.w, pb.h) * 0.05, 'letter-spacing': 4, transform: 'rotate(-18 ' + pcx + ' ' + pcy + ')' });
      (DEF.standLabels || []).forEach(function (sl) {
        var fsz = Math.min(pb.w, pb.h) * 0.045;
        /* side labels sit INSIDE the penalty box (border 8% + box ~13%)
           so the goal frame and box lines never cross the text */
        var sIn = Math.min(pb.w, pb.h) * 0.26;
        var A = { 'text-anchor': 'middle', fill: '#FFFFFF', 'font-family': "'JetBrains Mono',monospace", 'font-weight': 700, 'font-size': fsz, 'letter-spacing': 3 };
        if (sl.side === 'top')    txt(pg, sl.text, Object.assign({ x: pcx, y: pb.y + fsz * 1.4 }, A));
        if (sl.side === 'bottom') txt(pg, sl.text, Object.assign({ x: pcx, y: pb.y + pb.h - fsz * 0.6 }, A));
        if (sl.side === 'left')   txt(pg, sl.text, Object.assign({ x: pb.x + sIn, y: pcy, transform: 'rotate(-90 ' + (pb.x + sIn) + ' ' + pcy + ')' }, A));
        if (sl.side === 'right')  txt(pg, sl.text, Object.assign({ x: pb.x + pb.w - sIn, y: pcy, transform: 'rotate(90 ' + (pb.x + pb.w - sIn) + ' ' + pcy + ')' }, A));
      });
      return;
    }

    var bb, clipId = null;
    if (false) {} else {
      /* oval bowls (Parc des Princes): a void-filling rectangle collides
         with the curved corner stands — an explicit pitchRect draws the
         pitch at FTN's true dimensions, centred, with apron corners */
      bb = DEF.pitchRect
        ? { x: DEF.pitchRect[0], y: DEF.pitchRect[1], w: DEF.pitchRect[2], h: DEF.pitchRect[3] }
        : { x: voidBB.x + 3, y: voidBB.y + 3, w: voidBB.w - 6, h: voidBB.h - 6 };
      clipId = 'onera-pitch-clip-' + (++_clipN);
      var defs2 = el('defs', {}, svg);
      var clip2 = el('clipPath', { id: clipId }, defs2);
      var rx = Math.min(bb.w, bb.h) * 0.10;
      el('rect', { x: bb.x, y: bb.y, width: bb.w, height: bb.h, rx: rx }, clip2);
      el('rect', { x: bb.x, y: bb.y, width: bb.w, height: bb.h, rx: rx, fill: '#58A83A' }, g);
    }

    /* stripes + markings, clipped to the real outline. Odd band count
       so BOTH edges get a light band — an even count leaves one dark
       edge that reads as a gap against the page background. */
    var inner = el('g', clipId ? { 'clip-path': 'url(#' + clipId + ')' } : {}, g);
    var horiz = bb.w >= bb.h;
    var nStripes = 13;
    for (var i = 0; i < nStripes; i += 2) {
      if (horiz) el('rect', { x: bb.x + (bb.w / nStripes) * i, y: bb.y, width: bb.w / nStripes, height: bb.h, fill: '#4FA036' }, inner);
      else el('rect', { x: bb.x, y: bb.y + (bb.h / nStripes) * i, width: bb.w, height: bb.h / nStripes, fill: '#4FA036' }, inner);
    }
    var inset = Math.min(bb.w, bb.h) * 0.09;
    var px1 = bb.x + inset, py1 = bb.y + inset, px2 = bb.x + bb.w - inset, py2 = bb.y + bb.h - inset;
    var pw = px2 - px1, ph = py2 - py1;
    var L = { stroke: 'rgba(255,255,255,.85)', 'stroke-width': 1.4, fill: 'none' };
    el('rect', Object.assign({ x: px1, y: py1, width: pw, height: ph }, L), inner);
    var cx = px1 + pw / 2, cy = py1 + ph / 2;
    if (horiz) el('line', Object.assign({ x1: cx, y1: py1, x2: cx, y2: py2 }, L), inner);
    else el('line', Object.assign({ x1: px1, y1: cy, x2: px2, y2: cy }, L), inner);
    el('circle', Object.assign({ cx: cx, cy: cy, r: Math.min(pw, ph) * 0.15 }, L), inner);
    /* goal boxes at each end */
    var bl = Math.min(pw, ph) * 0.42, bd = Math.min(pw, ph) * 0.16;
    if (horiz) {
      el('rect', Object.assign({ x: px1, y: cy - bl / 2, width: bd, height: bl }, L), inner);
      el('rect', Object.assign({ x: px2 - bd, y: cy - bl / 2, width: bd, height: bl }, L), inner);
    } else {
      el('rect', Object.assign({ x: cx - bl / 2, y: py1, width: bl, height: bd }, L), inner);
      el('rect', Object.assign({ x: cx - bl / 2, y: py2 - bd, width: bl, height: bd }, L), inner);
    }
    /* watermark */
    txt(inner, 'ONERA', { x: cx, y: cy - 6, 'text-anchor': 'middle', fill: 'rgba(255,255,255,.30)', 'font-family': "'Sora',sans-serif", 'font-weight': 800, 'font-size': Math.min(pw, ph) * 0.15, 'letter-spacing': 6, transform: 'rotate(-18 ' + cx + ' ' + cy + ')' });
    txt(inner, 'HOSPITALITY', { x: cx, y: cy + Math.min(pw, ph) * 0.06, 'text-anchor': 'middle', fill: 'rgba(255,255,255,.22)', 'font-family': "'Sora',sans-serif", 'font-weight': 400, 'font-size': Math.min(pw, ph) * 0.05, 'letter-spacing': 4, transform: 'rotate(-18 ' + cx + ' ' + cy + ')' });

    /* stand names on the pitch apron, like FTN — side labels sit
       INSIDE the penalty box so goal/box lines never cross the text */
    (DEF.standLabels || []).forEach(function (sl) {
      var fsz = Math.min(bb.w, bb.h) * 0.045;
      var sIn = Math.min(bb.w, bb.h) * 0.26;
      var A = { 'text-anchor': 'middle', fill: '#FFFFFF', 'font-family': "'JetBrains Mono',monospace", 'font-weight': 700, 'font-size': fsz, 'letter-spacing': 3 };
      if (sl.side === 'top')    txt(inner, sl.text, Object.assign({ x: bb.x + bb.w / 2, y: bb.y + fsz * 1.4 }, A));
      if (sl.side === 'bottom') txt(inner, sl.text, Object.assign({ x: bb.x + bb.w / 2, y: bb.y + bb.h - fsz * 0.6 }, A));
      if (sl.side === 'left')   txt(inner, sl.text, Object.assign({ x: bb.x + sIn, y: bb.y + bb.h / 2, transform: 'rotate(-90 ' + (bb.x + sIn) + ' ' + (bb.y + bb.h / 2) + ')' }, A));
      if (sl.side === 'right')  txt(inner, sl.text, Object.assign({ x: bb.x + bb.w - sIn, y: bb.y + bb.h / 2, transform: 'rotate(90 ' + (bb.x + bb.w - sIn) + ' ' + (bb.y + bb.h / 2) + ')' }, A));
    });
  }

  window.renderTracedMap = function (container, DEF) {
    _DEF = DEF; _sel = null;
    container.innerHTML = '';
    var zoneIdx = {};
    DEF.zones.forEach(function (z, i) { zoneIdx[z.id] = i; });

    var svg = el('svg', { viewBox: '0 0 ' + DEF.viewBox[0] + ' ' + DEF.viewBox[1], role: 'img', 'aria-label': DEF.name + ' seating map', class: 'traced-map traced-map--section' });
    _svg = svg;
    container.appendChild(svg);
    var g = el('g', {}, svg);
    drawPitch(DEF, g, svg);

    DEF.blocks.forEach(function (b) {
      var zdef = DEF.zones.filter(function (z) { return z.id === b.zone; })[0];
      /* press/NA render but can't be selected. Away IS selectable —
         every event page sells an Away Section package, so clicking
         the away blocks must select it like any other area (it keeps
         its dashed away styling via tblk--away). */
      var na = b.zone === 'press' || (zdef && zdef.hidden);
      var grp = el('g', { class: 'tblk' + (na ? ' tblk--na' : '') + (b.zone === 'away' ? ' tblk--away' : ''), 'data-zone': b.zone, 'data-block': b.id }, g);
      if (b.t) grp.setAttribute('transform', b.t);
      /* original FTN block colour — the maps look exactly like the
         source; Onera palette only as fallback for missing fills */
      var fill = b.fill || zoneColor(b.zone);
      /* pattern-filled source blocks carry the na sentinel — paint them
         in their zone colour so the map reads like FTN's zone view */
      if (fill === '#3B4149' && b.zone && b.zone !== 'na') fill = zoneColor(b.zone);
      b.shapes.forEach(function (s) {
        var attrs = { fill: fill, class: 'tblk__shape' };
        if (s.t) attrs.transform = s.t;
        if (s.rect) el('rect', Object.assign({ x: s.rect[0], y: s.rect[1], width: s.rect[2], height: s.rect[3] }, attrs), grp);
        else if (s.poly) el('polygon', Object.assign({ points: s.poly }, attrs), grp);
        else el('path', Object.assign({ d: s.d }, attrs), grp);
      });
      /* tiny blocks with long labels become unreadable smears — skip
         (multi-line labels judge by their longest line) */
      var _lines = b.label ? b.label.split('\n') : [];
      var _longest = _lines.reduce(function (m, s) { return Math.max(m, s.length); }, 0);
      if (!(b.fs <= 7 && _longest > 5) && b.label) {
        /* label-only groups sit on the dark -BG outline layer */
        var _lum = b.shapes.length === 0 ? 0
          : (function (hex) { var m = /^#(..)(..)(..)$/.exec(hex || ''); if (!m) return 0; return (parseInt(m[1], 16) * 299 + parseInt(m[2], 16) * 587 + parseInt(m[3], 16) * 114) / 255000; })(fill);
        var tAttrs = { x: b.lx, y: b.ly + b.fs * 0.36, 'text-anchor': 'middle', 'pointer-events': 'none', fill: _lum > 0.62 ? '#3A362E' : 'rgba(255,255,255,.95)', 'font-family': "'JetBrains Mono',monospace", 'font-size': b.fs * 0.92 };
        if (b.rot) tAttrs.transform = 'rotate(' + b.rot + ' ' + b.lx + ' ' + b.ly + ')';
        if (_lines.length > 1) {
          var _lh = b.fs * 1.05;
          var _y0 = b.ly + b.fs * 0.36 - (_lh * (_lines.length - 1)) / 2;
          _lines.forEach(function (ln, i) {
            txt(grp, ln, Object.assign({}, tAttrs, { y: _y0 + i * _lh }));
          });
        } else {
          txt(grp, b.label, tAttrs);
        }
      }
      var zone = DEF.zones.filter(function (z) { return z.id === b.zone; })[0];
      var title = el('title', {}, grp);
      title.textContent = b.label.replace(/\n/g, ' ') + (zone && !zone.hidden ? ' · ' + zone.name : '');
    });

    svg.addEventListener('click', function (e) {
      var blk = e.target.closest('.tblk');
      if (!blk || blk.classList.contains('tblk--na')) return;
      selectTarget(blk);
    });
    svg.addEventListener('mouseover', function (e) {
      var blk = e.target.closest('.tblk'); if (!blk) return;
      hl(blk.dataset.zone, _mode === 'block' ? blk.dataset.block : null, true);
    });
    svg.addEventListener('mouseout', function (e) {
      var blk = e.target.closest('.tblk'); if (!blk) return;
      hl(blk.dataset.zone, _mode === 'block' ? blk.dataset.block : null, false);
    });
    return svg;
  };

  function hl(zid, blockId, on) {
    if (!_svg) return;
    var sel = blockId ? '.tblk[data-block="' + blockId + '"]' : '.tblk[data-zone="' + zid + '"]';
    _svg.querySelectorAll(sel).forEach(function (e) { e.classList.toggle('hover', on); });
    /* two-way: light up the matching category tag too */
    document.querySelectorAll('[data-zone-tag="' + zid + '"]').forEach(function (e) {
      e.classList.toggle('tag-hl', on);
    });
  }

  function markTagSel(zid) {
    document.querySelectorAll('[data-zone-tag]').forEach(function (e) {
      e.classList.toggle('tag-sel', e.getAttribute('data-zone-tag') === zid);
    });
  }

  function selectTarget(blk) {
    var zid = blk.dataset.zone;
    var zone = _DEF.zones.filter(function (z) { return z.id === zid; })[0];
    _svg.querySelectorAll('.tblk.sel').forEach(function (e) { e.classList.remove('sel'); });
    if (_mode === 'section') {
      _svg.querySelectorAll('.tblk[data-zone="' + zid + '"]').forEach(function (e) { e.classList.add('sel'); });
      _sel = { zone: zid, zoneName: zone ? zone.name : zid, block: null };
    } else {
      blk.classList.add('sel');
      var label = blk.querySelector('text');
      _sel = { zone: zid, zoneName: zone ? zone.name : zid, block: label ? label.textContent : blk.dataset.block };
    }
    markTagSel(zid);
    document.dispatchEvent(new CustomEvent('onera:seatselect', { detail: _sel }));
  }

  /* select a whole zone from outside (category tag click) */
  window.selectTracedZone = function (zid) {
    if (!_svg || !_DEF) return;
    var zone = _DEF.zones.filter(function (z) { return z.id === zid; })[0];
    if (!zone) return;
    _svg.querySelectorAll('.tblk.sel').forEach(function (e) { e.classList.remove('sel'); });
    _svg.querySelectorAll('.tblk[data-zone="' + zid + '"]').forEach(function (e) { e.classList.add('sel'); });
    _sel = { zone: zid, zoneName: zone.name, block: null };
    markTagSel(zid);
    document.dispatchEvent(new CustomEvent('onera:seatselect', { detail: _sel }));
  };

  window.setTracedMode = function (mode) {
    _mode = mode === 'block' ? 'block' : 'section';
    if (_svg) {
      _svg.classList.toggle('traced-map--block', _mode === 'block');
      _svg.classList.toggle('traced-map--section', _mode === 'section');
      _svg.querySelectorAll('.tblk.sel').forEach(function (e) { e.classList.remove('sel'); });
    }
    _sel = null;
    document.dispatchEvent(new CustomEvent('onera:seatselect', { detail: null }));
  };

  window.getTracedSelection = function () { return _sel; };

  /* Hover-highlight a zone from outside (package section tags) */
  window.tracedFilter = function (zid) {
    if (!_svg) return;
    _svg.querySelectorAll('.tblk').forEach(function (e) {
      e.classList.toggle('dim', zid !== 'all' && e.dataset.zone !== zid);
    });
  };

  /* Map generic Onera section names → semantic zone ids */
  window.ONERA_SECTION_TO_ZONE = {
    'Shortside Upper': 'ss-upper', 'Shortside Lower': 'ss-lower',
    'Longside Upper': 'ls-upper', 'Longside Upper Central': 'ls-upper',
    'Longside Lower': 'ls-lower', 'Longside Lower Central': 'ls-lower',
    'Club Level Shortside': 'vip', 'Club Level Longside': 'vip',
    'Hospitality': 'vip', 'Away Section': 'away'
  };
})();

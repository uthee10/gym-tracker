/* Shared stadium-building logic: blocks JSON (from extract-ftn-blocks)
   + zonemap config → renderable stadium object. */

export function rgbToHex(rgb) {
  if (!rgb || !rgb.startsWith('rgb')) return rgb;
  const m = rgb.match(/\d+/g);
  return '#' + m.slice(0, 3).map(n => (+n).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function parseShape(raw) {
  if (raw.d.startsWith('POLY:')) return { poly: raw.d.slice(5), t: raw.t || undefined };
  if (raw.d.startsWith('RECT:')) {
    const [x, y, w, h] = raw.d.slice(5).split(',').map(Number);
    return { rect: [x, y, w, h], t: raw.t || undefined };
  }
  return { d: raw.d, t: raw.t || undefined };
}

/* Surround = void rectangle around the pitch: for each side use only
   blocks that straddle the centre axis of that side. Blocks carrying
   transforms are excluded — getBBox() is pre-transform, so their
   bboxes lie about where they render. Any edge that can't be
   determined (or lands implausibly) falls back to a proportional
   guess of the bowl's void. */
/* Vertices of a block's outline in LOCAL coords. Polygons/rects give
   exact vertices; paths are approximated from their coordinate pairs
   (good enough for edge detection, falls back to bbox corners when the
   path uses relative commands). */
function localVertices(b) {
  const s = b.shapes && b.shapes[0];
  const bb = b.bbox;
  if (s) {
    const raw = s.d;
    if (raw.startsWith('POLY:')) {
      const n = raw.slice(5).trim().split(/[\s,]+/).map(Number);
      const v = [];
      for (let i = 0; i + 1 < n.length; i += 2) v.push([n[i], n[i + 1]]);
      if (v.length) return v;
    } else if (raw.startsWith('RECT:')) {
      const [x, y, w, h] = raw.slice(5).split(',').map(Number);
      return [[x, y], [x + w, y], [x, y + h], [x + w, y + h]];
    } else if (!/[a-z]/.test(raw.replace(/^m/, ''))) {
      /* absolute-command path: treat coordinate pairs as vertices */
      const n = raw.match(/-?\d+\.?\d*/g);
      if (n && n.length >= 4) {
        const v = [];
        for (let i = 0; i + 1 < n.length; i += 2) v.push([+n[i], +n[i + 1]]);
        return v;
      }
    }
  }
  if (!bb) return null;
  return [[bb.x, bb.y], [bb.x + bb.w, bb.y], [bb.x, bb.y + bb.h], [bb.x + bb.w, bb.y + bb.h]];
}

/* tight axis-aligned bounds of a block as actually rendered: transform
   applied to real outline vertices (AABB-of-AABB inflates rotated
   corner blocks and used to shrink the pitch void — the Etihad bug) */
function renderedBBox(b) {
  const verts = localVertices(b);
  if (!verts) return b.bbox;
  const m = b.transform && b.transform.match(/matrix\(([-\d.e ]+)\)/);
  let pts = verts;
  if (m) {
    const [a, b2, c, d, e, f] = m[1].trim().split(/\s+/).map(Number);
    pts = verts.map(([x, y]) => [a * x + c * y + e, b2 * x + d * y + f]);
  }
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const x = Math.min(...xs), y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}

function autoSurround(data, includedIds, synth) {
  const R = data.rootBB;
  const cx = R.x + R.w / 2, cy = R.y + R.h / 2;
  const boxes = [];
  for (const b of data.blocks) {
    /* invisible guide shapes (fill:none decor) must not fake an inner
       edge — only blocks that actually render count */
    if (includedIds && !includedIds.has(b.id.replace(/^_0/, ''))) continue;
    const bb = renderedBBox(b);
    if (bb) boxes.push(bb);
  }
  /* synth blocks replace real ones the zonemap nulls out (Chelsea's Shed
     End SL4/SU4 → home/away halves). They live only in cfg, not in the
     raw trace, so without them a side whose ONLY centre-axis blocks were
     replaced looks empty and falls back to a proportional guess */
  if (synth) for (const s of synth) {
    if (includedIds && !includedIds.has(s.id)) continue;
    if (s.rect) {
      boxes.push({ x: s.rect[0], y: s.rect[1], w: s.rect[2], h: s.rect[3] });
      continue;
    }
    const nums = s.poly.trim().split(/[\s,]+/).map(Number);
    let px1 = Infinity, py1 = Infinity, px2 = -Infinity, py2 = -Infinity;
    for (let i = 0; i + 1 < nums.length; i += 2) {
      if (nums[i] < px1) px1 = nums[i]; if (nums[i] > px2) px2 = nums[i];
      if (nums[i + 1] < py1) py1 = nums[i + 1]; if (nums[i + 1] > py2) py2 = nums[i + 1];
    }
    boxes.push({ x: px1, y: py1, w: px2 - px1, h: py2 - py1 });
  }

  /* pass 1: centre-axis-straddling blocks give a first estimate */
  let y1 = -Infinity, y2 = Infinity, x1 = -Infinity, x2 = Infinity;
  for (const bb of boxes) {
    const spansX = bb.x < cx && bb.x + bb.w > cx;
    const spansY = bb.y < cy && bb.y + bb.h > cy;
    if (spansX && bb.y + bb.h < cy) y1 = Math.max(y1, bb.y + bb.h);
    if (spansX && bb.y > cy)        y2 = Math.min(y2, bb.y);
    if (spansY && bb.x + bb.w < cx) x1 = Math.max(x1, bb.x + bb.w);
    if (spansY && bb.x > cx)        x2 = Math.min(x2, bb.x);
  }
  /* sanity: each edge must sit within a plausible band, else proportional */
  const def = { x1: R.x + R.w * 0.30, x2: R.x + R.w * 0.70, y1: R.y + R.h * 0.32, y2: R.y + R.h * 0.68 };
  if (!isFinite(x1) || x1 < R.x + R.w * 0.10 || x1 > cx - R.w * 0.05) x1 = def.x1;
  if (!isFinite(x2) || x2 > R.x + R.w * 0.90 || x2 < cx + R.w * 0.05) x2 = def.x2;
  if (!isFinite(y1) || y1 < R.y + R.h * 0.10 || y1 > cy - R.h * 0.05) y1 = def.y1;
  if (!isFinite(y2) || y2 > R.y + R.h * 0.90 || y2 < cy + R.h * 0.05) y2 = def.y2;

  /* pass 2: curved bowls intrude closer to the pitch at off-centre
     heights — tighten each edge against every block whose perpendicular
     span overlaps the middle 70% of the void. Guards: no edge may cross
     the centre margin, and if an axis collapses (continuous oval rings
     — Camp Nou, Napoli, Celtic, PSG — kept tightening until the void
     inverted) that axis reverts to its pass-1 value. */
  const p1 = { x1, x2, y1, y2 };
  for (let iter = 0; iter < 2; iter++) {
    const bandY1 = y1 + (y2 - y1) * 0.15, bandY2 = y2 - (y2 - y1) * 0.15;
    const bandX1 = x1 + (x2 - x1) * 0.15, bandX2 = x2 - (x2 - x1) * 0.15;
    for (const bb of boxes) {
      const inYBand = bb.y < bandY2 && bb.y + bb.h > bandY1;
      const inXBand = bb.x < bandX2 && bb.x + bb.w > bandX1;
      if (inYBand && bb.x + bb.w < cx) x1 = Math.max(x1, Math.min(bb.x + bb.w, cx - R.w * 0.08));
      if (inYBand && bb.x > cx)        x2 = Math.min(x2, Math.max(bb.x, cx + R.w * 0.08));
      if (inXBand && bb.y + bb.h < cy) y1 = Math.max(y1, Math.min(bb.y + bb.h, cy - R.h * 0.08));
      if (inXBand && bb.y > cy)        y2 = Math.min(y2, Math.max(bb.y, cy + R.h * 0.08));
    }
  }
  if ((x2 - x1) < (p1.x2 - p1.x1) * 0.45) { x1 = p1.x1; x2 = p1.x2; }
  if ((y2 - y1) < (p1.y2 - p1.y1) * 0.45) { y1 = p1.y1; y2 = p1.y2; }
  return { x1: +(x1 + 3).toFixed(1), y1: +(y1 + 3).toFixed(1), x2: +(x2 - 3).toFixed(1), y2: +(y2 - 3).toFixed(1) };
}

export function buildStadium(data, cfg) {
  const blocks = [];
  const warnings = [];
  /* FTN maps repeat ids two ways: layered copies of the SAME block
     (keep the last, drawn on top) and DIFFERENT blocks sharing a name
     (Forest's Q Q / R R segments, Villa's two B4s — keep them all) */
  const idGroups = new Map();
  data.blocks.forEach(b => {
    const a = idGroups.get(b.id) || [];
    a.push(b); idGroups.set(b.id, a);
  });
  const srcBlocks = [];
  for (const arr of idGroups.values()) {
    const kept = [];
    for (let i = arr.length - 1; i >= 0; i--) {
      const b = arr[i];
      const dup = kept.some(k => k.bbox && b.bbox &&
        Math.abs((k.bbox.x + k.bbox.w / 2) - (b.bbox.x + b.bbox.w / 2)) < 25 &&
        Math.abs((k.bbox.y + k.bbox.h / 2) - (b.bbox.y + b.bbox.h / 2)) < 25);
      if (!dup) kept.push(b);
    }
    kept.reverse().forEach(b => srcBlocks.push(b));
  }
  /* blocks FTN paints outside their id group (Old Trafford N3403's rect
     lives in a shared layer) can't be traced — synthesize from the
     neighbours' geometry given in the zonemap config */
  if (cfg.synth) for (const s of cfg.synth) {
    let d, bbox;
    if (s.poly) {
      d = 'POLY:' + s.poly;
      const nums = s.poly.trim().split(/[\s,]+/).map(Number);
      let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
      for (let i = 0; i + 1 < nums.length; i += 2) {
        if (nums[i] < x1) x1 = nums[i]; if (nums[i] > x2) x2 = nums[i];
        if (nums[i + 1] < y1) y1 = nums[i + 1]; if (nums[i + 1] > y2) y2 = nums[i + 1];
      }
      bbox = { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
    } else {
      const [x, y, w, h] = s.rect;
      d = `RECT:${x},${y},${w},${h}`;
      bbox = { x, y, w, h };
    }
    srcBlocks.push({
      id: s.id, transform: '', fill: s.fill,
      shapes: [{ t: '', d }],
      bbox,
    });
  }
  for (const b of srcBlocks) {
    const rawId = b.id.replace(/^_0/, '');
    if (cfg.skip && cfg.skip.includes(rawId)) continue;
    const zone = cfg.zoneOf(rawId);
    if (zone === undefined) { warnings.push('UNMAPPED block: ' + rawId); continue; }
    if (zone === null) continue; /* explicit skip */
    if (!b.shapes.length) { warnings.push('NO direct shapes, skipped: ' + rawId); continue; }
    /* pattern/null fills (Tottenham's -2 lower blocks) stay on the map
       as neutral not-available blocks instead of vanishing.
       cfg.fillOf overrides the traced fill for blocks whose FTN source
       colour disagrees with the club's real category (e.g. Chelsea
       Shed End blocks that are away-section in reality but home-blue
       on FTN) — the renderer prefers block fill over zone colour, so
       recategorised blocks must recolour here. */
    const safeFill = (cfg.fillOf && cfg.fillOf(rawId)) ||
      ((b.fill && !String(b.fill).startsWith('url')) ? rgbToHex(b.fill) : '#3B4149');
    /* first direct shape = block outline; later siblings are usually
       label glyph paths (they render as ghost lettering if kept) */
    /* background/outline layers keep ALL shapes (each is a block
       outline); ordinary blocks keep only the first (rest are glyphs).
       Label-only groups (their "shape" is just a digit glyph) render
       no shape at all — the outline comes from the -BG layer. */
    const glyphOnly = !b.bg && b.bbox && b.bbox.w < 12 && b.bbox.h < 12;
    const shapes = glyphOnly ? [] : (b.bg ? b.shapes : [b.shapes[0]]).map(parseShape);
    const bb = b.bbox;
    let sx = 0, sy = 0, n = 0;
    for (const s of shapes) {
      if (s.poly) {
        const nums = s.poly.trim().split(/[\s,]+/).map(Number);
        for (let i = 0; i < nums.length; i += 2) { sx += nums[i]; sy += nums[i + 1]; n++; }
      } else if (s.rect) { sx += s.rect[0] + s.rect[2] / 2; sy += s.rect[1] + s.rect[3] / 2; n++; }
    }
    let lx = n ? sx / n : bb.x + bb.w / 2;
    let ly = n ? sy / n : bb.y + bb.h / 2;
    /* long thin strips (e.g. Millennium Suites): vertex centroid drifts
       toward the denser end — use the bbox centre on the long axis */
    if (bb.w > bb.h * 2.5) lx = bb.x + bb.w / 2;
    if (bb.h > bb.w * 2.5) ly = bb.y + bb.h / 2;
    const labelText = b.bg ? '' : cfg.label(rawId);
    let fs = (cfg.fs && cfg.fs[rawId]) ||
      Math.max(7, Math.min(12, Math.round(Math.min(bb.w, bb.h) * 0.42)));
    /* never let a label overflow its block — neighbours paint over the
       overhang (Old Trafford N24xx). Multi-line labels (\n) are capped
       by their longest line. */
    const longestLine = labelText.split('\n').reduce((m, s) => Math.max(m, s.length), 0);
    if (longestLine > 2) {
      fs = Math.min(fs, Math.max(5, Math.floor(bb.w / (longestLine * 0.62))));
    }
    if (cfg.nudge && cfg.nudge[rawId]) { lx += cfg.nudge[rawId][0]; ly += cfg.nudge[rawId][1]; }
    blocks.push({
      id: rawId,
      bg: b.bg || undefined,
      label: labelText,
      zone,
      fill: safeFill,
      t: b.transform || undefined,
      shapes,
      lx: +lx.toFixed(1),
      ly: +ly.toFixed(1),
      fs,
      rot: cfg.rotate ? (cfg.rotate(rawId) || 0) : 0,
    });
  }

  /* FTN prints some labels TWICE — once per visual segment of a block
     (Forest's Q Q / R R row). extraLabels adds a label-only copy. */
  if (cfg.extraLabels) for (const [rawId, pos] of Object.entries(cfg.extraLabels)) {
    const src = blocks.find(b => b.id === rawId && !b.bg);
    if (src) blocks.push(Object.assign({}, src, { shapes: [], lx: pos[0], ly: pos[1] }));
  }

  /* outline layers render UNDER the label groups */
  blocks.sort((a, b) => (b.bg ? 1 : 0) - (a.bg ? 1 : 0));

  const surround = cfg.surroundRect || autoSurround(data, new Set(blocks.map(b => b.id)), cfg.synth);

  /* real FTN pitch graphic (all shapes, verbatim) when the extractor
     found one — reject implausible candidates (tiny strays, off-centre
     mistraces) */
  let pitch;
  const plausible = data.pitch && (() => {
    const R = data.rootBB;
    const pb = renderedBBox({ bbox: data.pitch.bbox, transform: data.pitch.t });
    const areaOk = (pb.w * pb.h) / (R.w * R.h) > 0.05;
    const pcx = pb.x + pb.w / 2, pcy = pb.y + pb.h / 2;
    const centred = pcx > R.x + R.w * 0.25 && pcx < R.x + R.w * 0.75 &&
                    pcy > R.y + R.h * 0.25 && pcy < R.y + R.h * 0.75;
    return areaOk && centred;
  })();
  if (!plausible && data.pitch) console.warn('pitch candidate rejected (implausible)');
  if (data.pitch && plausible && data.pitch.shapes) {
    const shapes = data.pitch.shapes.map(raw => {
      const s = { d: raw.d };
      if (raw.t) s.t = raw.t;
      if (raw.fill && raw.fill !== 'none') s.f = rgbToHex(raw.fill);
      else if (raw.fill === 'none') s.f = 'none';
      if (raw.stroke) s.st = rgbToHex(raw.stroke);
      if (raw.sw && raw.sw !== '1px') s.sw = parseFloat(raw.sw);
      if (raw.op) s.op = raw.op;
      return s;
    });

    /* bbox of the GREEN shapes only — the whole-group bbox includes
       pitchside rows/aprons and made the pitch bleed into the stands */
    let gx1 = Infinity, gy1 = Infinity, gx2 = -Infinity, gy2 = -Infinity;
    for (const s of shapes) {
      const f = s.f || '';
      const m = /^#(..)(..)(..)$/.exec(f);
      if (!m) continue;
      const r = parseInt(m[1], 16), gg = parseInt(m[2], 16), bch = parseInt(m[3], 16);
      if (!(gg > 90 && gg >= r && gg > bch)) continue;
      let nums = null;
      if (s.d.startsWith('POLY:')) nums = s.d.slice(5).match(/-?\d+\.?\d*/g);
      else if (s.d.startsWith('RECT:')) {
        const [x, y, w, h] = s.d.slice(5).split(',').map(Number);
        nums = [x, y, x + w, y + h];
      } else if (!/[a-df-z]/.test(s.d.slice(1))) nums = s.d.match(/-?\d+\.?\d*/g);
      if (!nums) continue;
      for (let i = 0; i + 1 < nums.length; i += 2) {
        const x = +nums[i], y = +nums[i + 1];
        if (x < gx1) gx1 = x; if (x > gx2) gx2 = x;
        if (y < gy1) gy1 = y; if (y > gy2) gy2 = y;
      }
    }
    let gbox = isFinite(gx1) && (gx2 - gx1) > 40 && (gy2 - gy1) > 40
      ? { x: +gx1.toFixed(1), y: +gy1.toFixed(1), w: +(gx2 - gx1).toFixed(1), h: +(gy2 - gy1).toFixed(1) }
      : null;
    /* a green-scan whose orientation contradicts the group bbox is a
       mistrace (Ajax: arcs excluded from the scan gave a portrait box
       in a landscape bowl) — fall back to the group bbox */
    if (gbox && ((gbox.w >= gbox.h) !== (data.pitch.bbox.w >= data.pitch.bbox.h))) gbox = null;

    pitch = { shapes, t: data.pitch.t || undefined, bbox: data.pitch.bbox, gbox };
  }

  return {
    out: {
      ...cfg.meta,
      viewBox: [Math.ceil(data.rootBB.x + data.rootBB.w + 2), Math.ceil(data.rootBB.y + data.rootBB.h + 2)],
      surround,
      pitchRect: cfg.pitchRect || undefined,
      pitchVerbatim: cfg.pitchVerbatim || undefined,
      pitch,
      zones: cfg.zones,
      blocks,
      listings: cfg.listings || [],
    },
    warnings,
  };
}

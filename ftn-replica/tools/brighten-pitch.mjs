/* Switch pitch rendering to FTN's bright greens (light map style) */
import { readFileSync, writeFileSync } from 'fs';
const f = 'onera-tickets/js/traced-map.js';
let s = readFileSync(f, 'utf8');
s = s.split("fill: '#14301F'").join("fill: '#58A83A'");
s = s.split("fill: '#1B4A28'").join("fill: '#58A83A'");
s = s.split("fill: '#205631'").join("fill: '#4FA036'");
s = s.split("stroke: 'rgba(242,238,228,.4)'").join("stroke: 'rgba(255,255,255,.85)'");
s = s.split("fill: 'rgba(242,238,228,.08)'").join("fill: 'rgba(255,255,255,.30)'");
s = s.split("fill: 'rgba(242,238,228,.05)'").join("fill: 'rgba(255,255,255,.22)'");
s = s.split("fill: 'rgba(242,238,228,.65)'").join("fill: '#FFFFFF'");
/* block labels: white on dark fills, ink on light fills */
s = s.replace(
  "var tAttrs = { x: b.lx, y: b.ly + b.fs * 0.36, 'text-anchor': 'middle', 'pointer-events': 'none', fill: 'rgba(242,238,228,.75)', 'font-family': \"'JetBrains Mono',monospace\", 'font-size': b.fs * 0.92 };",
  "var _lum = (function (hex) { var m = /^#(..)(..)(..)$/.exec(hex || ''); if (!m) return 0; return (parseInt(m[1], 16) * 299 + parseInt(m[2], 16) * 587 + parseInt(m[3], 16) * 114) / 255000; })(fill);\n        var tAttrs = { x: b.lx, y: b.ly + b.fs * 0.36, 'text-anchor': 'middle', 'pointer-events': 'none', fill: _lum > 0.62 ? '#3A362E' : 'rgba(255,255,255,.95)', 'font-family': \"'JetBrains Mono',monospace\", 'font-size': b.fs * 0.92 };"
);
writeFileSync(f, s);
console.log('pitch brightened + luminance labels');

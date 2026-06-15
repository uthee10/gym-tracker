/* ═══════════════════════════════════════════════════════
   ONERA — Emirates Stadium Interactive Map
   Block-level SVG, stand filter tabs, info panel.
   Accurate block data from footballticketnet.com.
   Loaded on event.html only when homeKey === 'ars'.
═══════════════════════════════════════════════════════ */

var EM_COLORS = {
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

/* ── EAST STAND (TOP) ─────────────────────────────── */

/* East Upper — 7 blocks across x=165..435, y=2..32 */
var _euBlocks = (function() {
  var ids = ['109','110','111','112','113','114','115'];
  var totalW = 270, startX = 165, y = 2, h = 30;
  var w = Math.floor(totalW / ids.length); // 38 each, last gets remainder
  return ids.map(function(id, i) {
    var x = startX + i * w;
    var bw = (i === ids.length - 1) ? (startX + totalW - x) : w;
    return { id: id, label: id, x: x, y: y, w: bw, h: h };
  });
})();

/* East Club — 8 boxes across x=165..435, y=32..57 */
var _ecBlocks = (function() {
  var ids = ['B59','B60','B61','B62','B63','B64','B65','B66'];
  var totalW = 270, startX = 165, y = 32, h = 25;
  var w = Math.floor(totalW / ids.length); // 33 each, last gets remainder
  return ids.map(function(id, i) {
    var x = startX + i * w;
    var bw = (i === ids.length - 1) ? (startX + totalW - x) : w;
    return { id: id, label: id, x: x, y: y, w: bw, h: h };
  });
})();

/* East Lower — 8 blocks across x=165..435, y=57..115 */
var _elBlocks = (function() {
  var ids = ['13','14','15','16','17','18','19','20'];
  var totalW = 270, startX = 165, y = 57, h = 58;
  var w = Math.floor(totalW / ids.length); // 33 each, last gets remainder
  return ids.map(function(id, i) {
    var x = startX + i * w;
    var bw = (i === ids.length - 1) ? (startX + totalW - x) : w;
    return { id: id, label: id, x: x, y: y, w: bw, h: h };
  });
})();

/* ── NORTH BANK (LEFT) ────────────────────────────── */

/* North Upper — 10 blocks down x=2..52, y=115..315 */
var _nuBlocks = (function() {
  var ids = ['99','100','101','102','103','104','105','106','107','108'];
  var x = 2, w = 50, totalH = 200, startY = 115;
  var h = Math.floor(totalH / ids.length); // 20 each
  return ids.map(function(id, i) {
    var y = startY + i * h;
    var bh = (i === ids.length - 1) ? (startY + totalH - y) : h;
    return { id: id, label: id, x: x, y: y, w: w, h: bh };
  });
})();

/* North Club — 14 boxes x=52..82, y=115..315 */
var _ncBlocks = (function() {
  var ids = ['B45','B46','B47','B48','B49','B50','B51','B52','B53','B54','B55','B56','B57','B58'];
  var x = 52, w = 30, totalH = 200, startY = 115;
  var h = Math.floor(totalH / ids.length);
  return ids.map(function(id, i) {
    var y = startY + i * h;
    var bh = (i === ids.length - 1) ? (startY + totalH - y) : h;
    return { id: id, label: id, x: x, y: y, w: w, h: bh };
  });
})();

/* North Lower — 8 blocks x=82..155, y=115..315 */
var _nlBlocks = (function() {
  var ids = ['5','6','7','8','9','10','11','12'];
  var x = 82, w = 73, totalH = 200, startY = 115;
  var h = Math.floor(totalH / ids.length); // 25 each
  return ids.map(function(id, i) {
    var y = startY + i * h;
    var bh = (i === ids.length - 1) ? (startY + totalH - y) : h;
    return { id: id, label: id, x: x, y: y, w: w, h: bh };
  });
})();

/* ── CLOCK END (RIGHT) ────────────────────────────── */

/* Clock Lower (innermost) — 9 blocks x=445..515, y=115..315. 20,21,22 = away */
var _clBlocks = (function() {
  var ids = ['20','21','22','23','24','25','26','27','28'];
  var x = 445, w = 70, totalH = 200, startY = 115;
  var h = Math.floor(totalH / ids.length);
  return ids.map(function(id, i) {
    var y = startY + i * h;
    var bh = (i === ids.length - 1) ? (startY + totalH - y) : h;
    var away = (id === '20' || id === '21' || id === '22');
    return { id: id, label: id, x: x, y: y, w: w, h: bh, away: away };
  });
})();

/* Clock Club — 14 boxes x=515..548, y=115..315 */
var _ccBlocks = (function() {
  var ids = ['B67','B68','B69','B70','B71','B72','B73','B74','B75','B76','B77','B78','B79','B80'];
  var x = 515, w = 33, totalH = 200, startY = 115;
  var h = Math.floor(totalH / ids.length);
  return ids.map(function(id, i) {
    var y = startY + i * h;
    var bh = (i === ids.length - 1) ? (startY + totalH - y) : h;
    return { id: id, label: id, x: x, y: y, w: w, h: bh };
  });
})();

/* Clock Upper (outermost) — 12 blocks x=548..598, y=115..315 */
var _cuBlocks = (function() {
  var ids = ['117','118','119','120','121','122','123','124','125','126','127','128'];
  var x = 548, w = 50, totalH = 200, startY = 115;
  var h = Math.floor(totalH / ids.length);
  return ids.map(function(id, i) {
    var y = startY + i * h;
    var bh = (i === ids.length - 1) ? (startY + totalH - y) : h;
    return { id: id, label: id, x: x, y: y, w: w, h: bh };
  });
})();

/* ── WEST STAND (BOTTOM) ──────────────────────────── */

/* West Lower (innermost) — 9 items x=165..435, y=315..360
   Items: 1, 2, 3, 4, DIAMOND_CLUB, 29, 30, 31, 32 */
var _wlBlocks = (function() {
  var items = [
    { id:'1',            label:'1'            },
    { id:'2',            label:'2'            },
    { id:'3',            label:'3'            },
    { id:'4',            label:'4'            },
    { id:'DIAMOND_CLUB', label:'DIAMOND CLUB' },
    { id:'29',           label:'29'           },
    { id:'30',           label:'30'           },
    { id:'31',           label:'31'           },
    { id:'32',           label:'32'           },
  ];
  var totalW = 270, startX = 165, y = 315, h = 45;
  var w = Math.floor(totalW / items.length); // 30 each
  return items.map(function(item, i) {
    var x = startX + i * w;
    var bw = (i === items.length - 1) ? (startX + totalW - x) : w;
    return { id: item.id, label: item.label, x: x, y: y, w: bw, h: h };
  });
})();

/* West Club — 8 boxes x=165..435, y=360..385 */
var _wcBlocks = (function() {
  var ids = ['B41','B42','B43','B44','B81','B82','B83','B84'];
  var totalW = 270, startX = 165, y = 360, h = 25;
  var w = Math.floor(totalW / ids.length);
  return ids.map(function(id, i) {
    var x = startX + i * w;
    var bw = (i === ids.length - 1) ? (startX + totalW - x) : w;
    return { id: id, label: id, x: x, y: y, w: bw, h: h };
  });
})();

/* West Upper (outermost) — 10 blocks x=165..435, y=385..428 */
var _wuBlocks = (function() {
  var ids = ['91','92','93','94','95','130','131','132','133','134'];
  var totalW = 270, startX = 165, y = 385, h = 43;
  var w = Math.floor(totalW / ids.length); // 27 each
  return ids.map(function(id, i) {
    var x = startX + i * w;
    var bw = (i === ids.length - 1) ? (startX + totalW - x) : w;
    return { id: id, label: id, x: x, y: y, w: bw, h: h };
  });
})();

/* ── STAND GROUPS ─────────────────────────────────── */

var EM_STAND_GROUPS = {
  'east':  ['109','110','111','112','113','114','115',
            'B59','B60','B61','B62','B63','B64','B65','B66',
            '13','14','15','16','17','18','19','20'],
  'north': ['99','100','101','102','103','104','105','106','107','108',
            'B45','B46','B47','B48','B49','B50','B51','B52','B53','B54','B55','B56','B57','B58',
            '5','6','7','8','9','10','11','12'],
  'clock': ['20','21','22','23','24','25','26','27','28',
            'B67','B68','B69','B70','B71','B72','B73','B74','B75','B76','B77','B78','B79','B80',
            '117','118','119','120','121','122','123','124','125','126','127','128'],
  'west':  ['1','2','3','4','DIAMOND_CLUB','29','30','31','32',
            'B41','B42','B43','B44','B81','B82','B83','B84',
            '91','92','93','94','95','130','131','132','133','134'],
};

/* ── BLOCK INFO ───────────────────────────────────── */

var EM_BLOCK_INFO = {
  /* East Upper */
  '109':{stand:'East Stand',sub:'East Upper · Block 109',desc:'East Stand upper tier, Block 109. Elevated longside view from the east side.'},
  '110':{stand:'East Stand',sub:'East Upper · Block 110',desc:'East Stand upper tier, Block 110. Elevated full-pitch panorama.'},
  '111':{stand:'East Stand',sub:'East Upper · Block 111',desc:'East Stand upper tier, Block 111. Central elevated position with excellent sightlines.'},
  '112':{stand:'East Stand',sub:'East Upper · Block 112',desc:'East Stand upper tier, Block 112. Central elevated position, near the halfway line.'},
  '113':{stand:'East Stand',sub:'East Upper · Block 113',desc:'East Stand upper tier, Block 113. Central elevated position with excellent sightlines.'},
  '114':{stand:'East Stand',sub:'East Upper · Block 114',desc:'East Stand upper tier, Block 114. Elevated full-pitch panorama.'},
  '115':{stand:'East Stand',sub:'East Upper · Block 115',desc:'East Stand upper tier, Block 115. Elevated longside view from the east side.'},
  /* East Club */
  'B59':{stand:'East Stand',sub:'Club Level · B59',desc:'East Stand Club Level, Box B59. Padded seat with elevated pitch view and hospitality access.'},
  'B60':{stand:'East Stand',sub:'Club Level · B60',desc:'East Stand Club Level, Box B60. Padded seat with elevated pitch view and hospitality access.'},
  'B61':{stand:'East Stand',sub:'Club Level · B61',desc:'East Stand Club Level, Box B61. Padded seat with elevated pitch view and hospitality access.'},
  'B62':{stand:'East Stand',sub:'Club Level · B62',desc:'East Stand Club Level, Box B62. Padded seat with elevated pitch view and hospitality access.'},
  'B63':{stand:'East Stand',sub:'Club Level · B63',desc:'East Stand Club Level, Box B63. Padded seat with elevated pitch view and hospitality access.'},
  'B64':{stand:'East Stand',sub:'Club Level · B64',desc:'East Stand Club Level, Box B64. Padded seat with elevated pitch view and hospitality access.'},
  'B65':{stand:'East Stand',sub:'Club Level · B65',desc:'East Stand Club Level, Box B65. Padded seat with elevated pitch view and hospitality access.'},
  'B66':{stand:'East Stand',sub:'Club Level · B66',desc:'East Stand Club Level, Box B66. Padded seat with elevated pitch view and hospitality access.'},
  /* East Lower */
  '13':{stand:'East Stand',sub:'East Lower · Block 13',desc:'East Stand lower tier, Block 13. Close to the pitch on the longside east stand.'},
  '14':{stand:'East Stand',sub:'East Lower · Block 14',desc:'East Stand lower tier, Block 14. Pitch-level longside view, east side.'},
  '15':{stand:'East Stand',sub:'East Lower · Block 15',desc:'East Stand lower tier, Block 15. Central lower east stand position.'},
  '16':{stand:'East Stand',sub:'East Lower · Block 16',desc:'East Stand lower tier, Block 16. Central lower east stand, near halfway line.'},
  '17':{stand:'East Stand',sub:'East Lower · Block 17',desc:'East Stand lower tier, Block 17. Central lower east stand position.'},
  '18':{stand:'East Stand',sub:'East Lower · Block 18',desc:'East Stand lower tier, Block 18. Pitch-level longside view, east side.'},
  '19':{stand:'East Stand',sub:'East Lower · Block 19',desc:'East Stand lower tier, Block 19. Close to the pitch on the longside east stand.'},
  '20':{stand:'East Stand',sub:'East Lower · Block 20',desc:'East Stand lower tier, Block 20. Corner-end lower east stand position.'},
  /* North Bank Upper */
  '99': {stand:'North Bank',sub:'North Bank Upper · Block 99', desc:'North Bank upper tier, Block 99. Elevated north stand view behind the goal.'},
  '100':{stand:'North Bank',sub:'North Bank Upper · Block 100',desc:'North Bank upper tier, Block 100. Elevated north stand view behind the goal.'},
  '101':{stand:'North Bank',sub:'North Bank Upper · Block 101',desc:'North Bank upper tier, Block 101. Elevated north stand view behind the goal.'},
  '102':{stand:'North Bank',sub:'North Bank Upper · Block 102',desc:'North Bank upper tier, Block 102. Central elevated north stand position.'},
  '103':{stand:'North Bank',sub:'North Bank Upper · Block 103',desc:'North Bank upper tier, Block 103. Central elevated north stand position.'},
  '104':{stand:'North Bank',sub:'North Bank Upper · Block 104',desc:'North Bank upper tier, Block 104. Central elevated north stand position.'},
  '105':{stand:'North Bank',sub:'North Bank Upper · Block 105',desc:'North Bank upper tier, Block 105. Central elevated north stand position.'},
  '106':{stand:'North Bank',sub:'North Bank Upper · Block 106',desc:'North Bank upper tier, Block 106. Elevated north stand view behind the goal.'},
  '107':{stand:'North Bank',sub:'North Bank Upper · Block 107',desc:'North Bank upper tier, Block 107. Elevated north stand view behind the goal.'},
  '108':{stand:'North Bank',sub:'North Bank Upper · Block 108',desc:'North Bank upper tier, Block 108. Elevated north stand view behind the goal.'},
  /* North Club */
  'B45':{stand:'North Bank',sub:'Club Level · B45',desc:'North Bank Club Level, Box B45. Padded seat with elevated pitch view and hospitality access.'},
  'B46':{stand:'North Bank',sub:'Club Level · B46',desc:'North Bank Club Level, Box B46. Padded seat with elevated pitch view and hospitality access.'},
  'B47':{stand:'North Bank',sub:'Club Level · B47',desc:'North Bank Club Level, Box B47. Padded seat with elevated pitch view and hospitality access.'},
  'B48':{stand:'North Bank',sub:'Club Level · B48',desc:'North Bank Club Level, Box B48. Padded seat with elevated pitch view and hospitality access.'},
  'B49':{stand:'North Bank',sub:'Club Level · B49',desc:'North Bank Club Level, Box B49. Padded seat with elevated pitch view and hospitality access.'},
  'B50':{stand:'North Bank',sub:'Club Level · B50',desc:'North Bank Club Level, Box B50. Padded seat with elevated pitch view and hospitality access.'},
  'B51':{stand:'North Bank',sub:'Club Level · B51',desc:'North Bank Club Level, Box B51. Padded seat with elevated pitch view and hospitality access.'},
  'B52':{stand:'North Bank',sub:'Club Level · B52',desc:'North Bank Club Level, Box B52. Padded seat with elevated pitch view and hospitality access.'},
  'B53':{stand:'North Bank',sub:'Club Level · B53',desc:'North Bank Club Level, Box B53. Padded seat with elevated pitch view and hospitality access.'},
  'B54':{stand:'North Bank',sub:'Club Level · B54',desc:'North Bank Club Level, Box B54. Padded seat with elevated pitch view and hospitality access.'},
  'B55':{stand:'North Bank',sub:'Club Level · B55',desc:'North Bank Club Level, Box B55. Padded seat with elevated pitch view and hospitality access.'},
  'B56':{stand:'North Bank',sub:'Club Level · B56',desc:'North Bank Club Level, Box B56. Padded seat with elevated pitch view and hospitality access.'},
  'B57':{stand:'North Bank',sub:'Club Level · B57',desc:'North Bank Club Level, Box B57. Padded seat with elevated pitch view and hospitality access.'},
  'B58':{stand:'North Bank',sub:'Club Level · B58',desc:'North Bank Club Level, Box B58. Padded seat with elevated pitch view and hospitality access.'},
  /* North Lower */
  '5': {stand:'North Bank',sub:'North Bank Lower · Block 5', desc:'North Bank lower tier, Block 5. Good views of the pitch from the north stand.'},
  '6': {stand:'North Bank',sub:'North Bank Lower · Block 6', desc:'North Bank lower tier, Block 6. Good views of the pitch from the north stand.'},
  '7': {stand:'North Bank',sub:'North Bank Lower · Block 7', desc:'North Bank lower tier, Block 7. North Bank lower tier, central views of the pitch.'},
  '8': {stand:'North Bank',sub:'North Bank Lower · Block 8', desc:'North Bank lower tier, Block 8. Good central views of the pitch.'},
  '9': {stand:'North Bank',sub:'North Bank Lower · Block 9', desc:'North Bank lower tier, Block 9. Central lower north stand position.'},
  '10':{stand:'North Bank',sub:'North Bank Lower · Block 10',desc:'North Bank lower tier, Block 10. Good central views of the pitch.'},
  '11':{stand:'North Bank',sub:'North Bank Lower · Block 11',desc:'North Bank lower tier, Block 11. North Bank lower tier, central views of the pitch.'},
  '12':{stand:'North Bank',sub:'North Bank Lower · Block 12',desc:'North Bank lower tier, Block 12. Good views of the pitch from the north stand.'},
  /* Clock End Lower — 20,21,22 = away */
  '20':{stand:'Clock End',sub:'Clock End Lower · Block 20 (Away)',desc:'Away allocation — Clock End Lower. Block 20.',away:true},
  '21':{stand:'Clock End',sub:'Clock End Lower · Block 21 (Away)',desc:'Away allocation — Clock End Lower. Block 21.',away:true},
  '22':{stand:'Clock End',sub:'Clock End Lower · Block 22 (Away)',desc:'Away allocation — Clock End Lower. Block 22.',away:true},
  '23':{stand:'Clock End',sub:'Clock End Lower · Block 23',desc:'Clock End lower tier, Block 23. South stand goal-end lower tier position.'},
  '24':{stand:'Clock End',sub:'Clock End Lower · Block 24',desc:'Clock End lower tier, Block 24. South stand goal-end lower tier position.'},
  '25':{stand:'Clock End',sub:'Clock End Lower · Block 25',desc:'Clock End lower tier, Block 25. Central Clock End lower tier, directly behind the goal.'},
  '26':{stand:'Clock End',sub:'Clock End Lower · Block 26',desc:'Clock End lower tier, Block 26. Central Clock End lower tier, directly behind the goal.'},
  '27':{stand:'Clock End',sub:'Clock End Lower · Block 27',desc:'Clock End lower tier, Block 27. South stand goal-end lower tier position.'},
  '28':{stand:'Clock End',sub:'Clock End Lower · Block 28',desc:'Clock End lower tier, Block 28. South stand goal-end lower tier position.'},
  /* Clock Club */
  'B67':{stand:'Clock End',sub:'Club Level · B67',desc:'Clock End Club Level, Box B67. Padded seat with elevated pitch view and hospitality access.'},
  'B68':{stand:'Clock End',sub:'Club Level · B68',desc:'Clock End Club Level, Box B68. Padded seat with elevated pitch view and hospitality access.'},
  'B69':{stand:'Clock End',sub:'Club Level · B69',desc:'Clock End Club Level, Box B69. Padded seat with elevated pitch view and hospitality access.'},
  'B70':{stand:'Clock End',sub:'Club Level · B70',desc:'Clock End Club Level, Box B70. Padded seat with elevated pitch view and hospitality access.'},
  'B71':{stand:'Clock End',sub:'Club Level · B71',desc:'Clock End Club Level, Box B71. Padded seat with elevated pitch view and hospitality access.'},
  'B72':{stand:'Clock End',sub:'Club Level · B72',desc:'Clock End Club Level, Box B72. Padded seat with elevated pitch view and hospitality access.'},
  'B73':{stand:'Clock End',sub:'Club Level · B73',desc:'Clock End Club Level, Box B73. Padded seat with elevated pitch view and hospitality access.'},
  'B74':{stand:'Clock End',sub:'Club Level · B74',desc:'Clock End Club Level, Box B74. Padded seat with elevated pitch view and hospitality access.'},
  'B75':{stand:'Clock End',sub:'Club Level · B75',desc:'Clock End Club Level, Box B75. Padded seat with elevated pitch view and hospitality access.'},
  'B76':{stand:'Clock End',sub:'Club Level · B76',desc:'Clock End Club Level, Box B76. Padded seat with elevated pitch view and hospitality access.'},
  'B77':{stand:'Clock End',sub:'Club Level · B77',desc:'Clock End Club Level, Box B77. Padded seat with elevated pitch view and hospitality access.'},
  'B78':{stand:'Clock End',sub:'Club Level · B78',desc:'Clock End Club Level, Box B78. Padded seat with elevated pitch view and hospitality access.'},
  'B79':{stand:'Clock End',sub:'Club Level · B79',desc:'Clock End Club Level, Box B79. Padded seat with elevated pitch view and hospitality access.'},
  'B80':{stand:'Clock End',sub:'Club Level · B80',desc:'Clock End Club Level, Box B80. Padded seat with elevated pitch view and hospitality access.'},
  /* Clock Upper */
  '117':{stand:'Clock End',sub:'Clock End Upper · Block 117',desc:'Clock End upper tier, Block 117. Elevated view from the south goal-end stand.'},
  '118':{stand:'Clock End',sub:'Clock End Upper · Block 118',desc:'Clock End upper tier, Block 118. Elevated view from the south goal-end stand.'},
  '119':{stand:'Clock End',sub:'Clock End Upper · Block 119',desc:'Clock End upper tier, Block 119. Elevated view from the south goal-end stand.'},
  '120':{stand:'Clock End',sub:'Clock End Upper · Block 120',desc:'Clock End upper tier, Block 120. Central elevated Clock End position.'},
  '121':{stand:'Clock End',sub:'Clock End Upper · Block 121',desc:'Clock End upper tier, Block 121. Central elevated Clock End position.'},
  '122':{stand:'Clock End',sub:'Clock End Upper · Block 122',desc:'Clock End upper tier, Block 122. Central elevated Clock End position.'},
  '123':{stand:'Clock End',sub:'Clock End Upper · Block 123',desc:'Clock End upper tier, Block 123. Central elevated Clock End position.'},
  '124':{stand:'Clock End',sub:'Clock End Upper · Block 124',desc:'Clock End upper tier, Block 124. Central elevated Clock End position.'},
  '125':{stand:'Clock End',sub:'Clock End Upper · Block 125',desc:'Clock End upper tier, Block 125. Elevated view from the south goal-end stand.'},
  '126':{stand:'Clock End',sub:'Clock End Upper · Block 126',desc:'Clock End upper tier, Block 126. Elevated view from the south goal-end stand.'},
  '127':{stand:'Clock End',sub:'Clock End Upper · Block 127',desc:'Clock End upper tier, Block 127. Elevated view from the south goal-end stand.'},
  '128':{stand:'Clock End',sub:'Clock End Upper · Block 128',desc:'Clock End upper tier, Block 128. Elevated view from the south goal-end stand.'},
  /* West Lower */
  '1': {stand:'West Stand',sub:'West Lower · Block 1', desc:'West Stand lower tier, Block 1. Pitch-side longside seat on the main west stand.'},
  '2': {stand:'West Stand',sub:'West Lower · Block 2', desc:'West Stand lower tier, Block 2. Pitch-side longside seat on the main west stand.'},
  '3': {stand:'West Stand',sub:'West Lower · Block 3', desc:'West Stand lower tier, Block 3. Central pitch-side position on the west stand.'},
  '4': {stand:'West Stand',sub:'West Lower · Block 4', desc:'West Stand lower tier, Block 4. Central pitch-side position near halfway line.'},
  'DIAMOND_CLUB':{stand:'West Stand',sub:'Diamond Club',desc:'West Stand Diamond Club. Exclusive central West Stand lower tier position with premium hospitality.'},
  '29':{stand:'West Stand',sub:'West Lower · Block 29',desc:'West Stand lower tier, Block 29. Central pitch-side position near halfway line.'},
  '30':{stand:'West Stand',sub:'West Lower · Block 30',desc:'West Stand lower tier, Block 30. Central pitch-side position on the west stand.'},
  '31':{stand:'West Stand',sub:'West Lower · Block 31',desc:'West Stand lower tier, Block 31. Pitch-side longside seat on the main west stand.'},
  '32':{stand:'West Stand',sub:'West Lower · Block 32',desc:'West Stand lower tier, Block 32. Pitch-side longside seat on the main west stand.'},
  /* West Club */
  'B41':{stand:'West Stand',sub:'Club Level · B41',desc:'West Stand Club Level, Box B41. Padded seat with elevated pitch view and hospitality access.'},
  'B42':{stand:'West Stand',sub:'Club Level · B42',desc:'West Stand Club Level, Box B42. Padded seat with elevated pitch view and hospitality access.'},
  'B43':{stand:'West Stand',sub:'Club Level · B43',desc:'West Stand Club Level, Box B43. Padded seat with elevated pitch view and hospitality access.'},
  'B44':{stand:'West Stand',sub:'Club Level · B44',desc:'West Stand Club Level, Box B44. Padded seat with elevated pitch view and hospitality access.'},
  'B81':{stand:'West Stand',sub:'Club Level · B81',desc:'West Stand Club Level, Box B81. Padded seat with elevated pitch view and hospitality access.'},
  'B82':{stand:'West Stand',sub:'Club Level · B82',desc:'West Stand Club Level, Box B82. Padded seat with elevated pitch view and hospitality access.'},
  'B83':{stand:'West Stand',sub:'Club Level · B83',desc:'West Stand Club Level, Box B83. Padded seat with elevated pitch view and hospitality access.'},
  'B84':{stand:'West Stand',sub:'Club Level · B84',desc:'West Stand Club Level, Box B84. Padded seat with elevated pitch view and hospitality access.'},
  /* West Upper */
  '91': {stand:'West Stand',sub:'West Upper · Block 91', desc:'West Stand upper tier, Block 91. Elevated full-pitch panorama from the main west stand.'},
  '92': {stand:'West Stand',sub:'West Upper · Block 92', desc:'West Stand upper tier, Block 92. Elevated full-pitch panorama from the main west stand.'},
  '93': {stand:'West Stand',sub:'West Upper · Block 93', desc:'West Stand upper tier, Block 93. Central elevated west stand position.'},
  '94': {stand:'West Stand',sub:'West Upper · Block 94', desc:'West Stand upper tier, Block 94. Central elevated west stand position.'},
  '95': {stand:'West Stand',sub:'West Upper · Block 95', desc:'West Stand upper tier, Block 95. Central elevated west stand position, near halfway line.'},
  '130':{stand:'West Stand',sub:'West Upper · Block 130',desc:'West Stand upper tier, Block 130. Central elevated west stand position, near halfway line.'},
  '131':{stand:'West Stand',sub:'West Upper · Block 131',desc:'West Stand upper tier, Block 131. Central elevated west stand position.'},
  '132':{stand:'West Stand',sub:'West Upper · Block 132',desc:'West Stand upper tier, Block 132. Central elevated west stand position.'},
  '133':{stand:'West Stand',sub:'West Upper · Block 133',desc:'West Stand upper tier, Block 133. Elevated full-pitch panorama from the main west stand.'},
  '134':{stand:'West Stand',sub:'West Upper · Block 134',desc:'West Stand upper tier, Block 134. Elevated full-pitch panorama from the main west stand.'},
};

/* ── PITCH HELPER ─────────────────────────────────── */

function _emPitch() {
  var c = EM_COLORS;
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

/* ── RECT BUILDER ─────────────────────────────────── */

function _emRect(id, x, y, w, h, label, isAway, awayAvailable) {
  var c = EM_COLORS;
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
  return '<rect class="em-block" id="em-' + id + '" data-bid="' + id + '"'
    + ' x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"'
    + ' fill="' + fill + '" data-fill="' + fill + '" data-hov="' + hov + '"'
    + ' stroke="' + c.border + '" stroke-width="0.6"'
    + (interactive
        ? ' onmouseenter="emiratesHover(this)" onmouseleave="emiratesLeave(this)" onclick="emiratesClick(\'' + id + '\')" style="' + cursor + '"'
        : ' opacity="0.35" style="' + cursor + '"')
    + '/>'
    + labelEl;
}

/* ── BUILD FUNCTION ───────────────────────────────── */

function buildEmiratesMap(fixture) {
  var awayAvail = !!(fixture && fixture.awaySectionAvailable);
  var c = EM_COLORS;
  var parts = [];

  /* Filter tabs */
  parts.push(
    '<div id="em-tabs" style="display:flex;gap:2px;margin-bottom:10px;overflow-x:auto;padding-bottom:4px;">' +
    ['all|All','east|East Stand','north|North Bank','clock|Clock End','west|West Stand'].map(function(t) {
      var kv = t.split('|');
      return '<button onclick="emiratesFilter(\'' + kv[0] + '\')" data-tab="' + kv[0] + '"'
        + ' style="flex-shrink:0;padding:7px 14px;background:transparent;border:none;border-bottom:2px solid transparent;'
        + 'font-family:var(--font-mono);font-size:9px;letter-spacing:.18em;text-transform:uppercase;'
        + 'color:var(--muted);cursor:pointer;white-space:nowrap;transition:color .12s,border-color .12s;">'
        + kv[1] + '</button>';
    }).join('') + '</div>'
  );

  /* SVG open */
  parts.push('<svg id="em-svg" viewBox="0 0 600 430" style="width:100%;display:block;" xmlns="http://www.w3.org/2000/svg">');
  parts.push('<defs><style>.em-block{transition:fill .12s;}</style></defs>');
  parts.push('<rect width="600" height="430" fill="' + c.bg + '"/>');
  parts.push('<rect x="2" y="2" width="596" height="426" rx="4" fill="' + c.bowl + '"/>');

  /* Corner fills */
  parts.push('<rect x="0"   y="0"   width="165" height="115" fill="' + c.bowl + '"/>');
  parts.push('<rect x="435" y="0"   width="165" height="115" fill="' + c.bowl + '"/>');
  parts.push('<rect x="0"   y="315" width="165" height="115" fill="' + c.bowl + '"/>');
  parts.push('<rect x="435" y="315" width="165" height="115" fill="' + c.bowl + '"/>');

  /* EAST STAND (top) */
  parts.push('<text x="300" y="6" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="5.5" fill="' + c.label + '" letter-spacing="3">EAST STAND</text>');
  _euBlocks.forEach(function(b) { parts.push(_emRect(b.id, b.x, b.y, b.w, b.h, b.label, false, false)); });
  parts.push('<text x="300" y="47" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="4" fill="rgba(200,197,190,0.3)" letter-spacing="1">CLUB LEVEL</text>');
  _ecBlocks.forEach(function(b) { parts.push(_emRect(b.id, b.x, b.y, b.w, b.h, b.label, false, false)); });
  _elBlocks.forEach(function(b) { parts.push(_emRect(b.id, b.x, b.y, b.w, b.h, b.label, false, false)); });
  parts.push('<text x="300" y="108" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="5" fill="rgba(200,197,190,0.35)" letter-spacing="2">EAST LOWER</text>');

  /* NORTH BANK (left) */
  parts.push('<text x="36" y="215" text-anchor="middle" dominant-baseline="middle" transform="rotate(-90,36,215)" font-family="JetBrains Mono,monospace" font-size="5.5" fill="' + c.label + '" letter-spacing="3">NORTH BANK</text>');
  _nuBlocks.forEach(function(b) { parts.push(_emRect(b.id, b.x, b.y, b.w, b.h, b.label, false, false)); });
  parts.push('<text x="67" y="215" text-anchor="middle" dominant-baseline="middle" transform="rotate(-90,67,215)" font-family="JetBrains Mono,monospace" font-size="4" fill="rgba(200,197,190,0.3)" letter-spacing="1">CLUB</text>');
  _ncBlocks.forEach(function(b) { parts.push(_emRect(b.id, b.x, b.y, b.w, b.h, b.label, false, false)); });
  _nlBlocks.forEach(function(b) { parts.push(_emRect(b.id, b.x, b.y, b.w, b.h, b.label, false, false)); });

  /* CLOCK END (right) */
  parts.push('<text x="564" y="215" text-anchor="middle" dominant-baseline="middle" transform="rotate(90,564,215)" font-family="JetBrains Mono,monospace" font-size="5.5" fill="' + c.label + '" letter-spacing="3">CLOCK END</text>');
  _clBlocks.forEach(function(b) { parts.push(_emRect(b.id, b.x, b.y, b.w, b.h, b.label, b.away, awayAvail)); });
  parts.push('<text x="531" y="215" text-anchor="middle" dominant-baseline="middle" transform="rotate(90,531,215)" font-family="JetBrains Mono,monospace" font-size="4" fill="rgba(200,197,190,0.3)" letter-spacing="1">CLUB</text>');
  _ccBlocks.forEach(function(b) { parts.push(_emRect(b.id, b.x, b.y, b.w, b.h, b.label, false, false)); });
  _cuBlocks.forEach(function(b) { parts.push(_emRect(b.id, b.x, b.y, b.w, b.h, b.label, false, false)); });

  /* WEST STAND (bottom) */
  parts.push('<text x="300" y="424" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="5.5" fill="' + c.label + '" letter-spacing="3">WEST STAND</text>');
  _wlBlocks.forEach(function(b) { parts.push(_emRect(b.id, b.x, b.y, b.w, b.h, b.label, false, false)); });
  parts.push('<text x="300" y="375" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="4" fill="rgba(200,197,190,0.3)" letter-spacing="1">CLUB LEVEL</text>');
  _wcBlocks.forEach(function(b) { parts.push(_emRect(b.id, b.x, b.y, b.w, b.h, b.label, false, false)); });
  _wuBlocks.forEach(function(b) { parts.push(_emRect(b.id, b.x, b.y, b.w, b.h, b.label, false, false)); });

  /* PITCH */
  parts.push(_emPitch());
  parts.push('</svg>');

  /* Info panel */
  parts.push('<div id="em-panel" style="display:none;margin-top:12px;padding:14px 16px;background:var(--bone-soft);border:1px solid var(--line);border-left:3px solid #3d8b60;"></div>');

  return parts.join('');
}

/* ── HOVER HANDLERS ───────────────────────────────── */

function emiratesHover(el) {
  el.setAttribute('fill', el.dataset.hov);
}
function emiratesLeave(el) {
  if (el.dataset.active !== '1') {
    el.setAttribute('fill', el.dataset.fill);
  }
}

/* ── STAND FILTER ─────────────────────────────────── */

var _emActiveTab = 'all';
function emiratesFilter(tab) {
  _emActiveTab = tab;
  document.querySelectorAll('#em-tabs button').forEach(function(btn) {
    var isActive = btn.dataset.tab === tab;
    btn.style.borderBottomColor = isActive ? '#E8612E' : 'transparent';
    btn.style.color = isActive ? 'var(--ink)' : 'var(--muted)';
    btn.dataset.active = isActive ? '1' : '';
  });
  document.querySelectorAll('.em-block').forEach(function(el) {
    if (tab === 'all') {
      el.style.opacity = '';
    } else {
      var inStand = EM_STAND_GROUPS[tab] && EM_STAND_GROUPS[tab].indexOf(el.dataset.bid) !== -1;
      el.style.opacity = inStand ? '1' : '0.2';
    }
  });
}

/* ── BLOCK CLICK ──────────────────────────────────── */

function emiratesClick(blockId) {
  var info = EM_BLOCK_INFO[blockId];
  if (!info) return;

  /* Highlight clicked, dim others */
  document.querySelectorAll('.em-block').forEach(function(el) {
    var isThis = el.dataset.bid === blockId;
    el.dataset.active = isThis ? '1' : '';
    var activeFill = (info.away) ? EM_COLORS.awayHov : EM_COLORS.stdAct;
    el.setAttribute('fill', isThis ? activeFill : el.dataset.fill);
    el.style.opacity = (_emActiveTab !== 'all')
      ? (EM_STAND_GROUPS[_emActiveTab] && EM_STAND_GROUPS[_emActiveTab].indexOf(el.dataset.bid) !== -1 ? (isThis ? '1' : '0.2') : '0.2')
      : (isThis ? '1' : '0.65');
  });

  var panel = document.getElementById('em-panel');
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

/* ── INIT ─────────────────────────────────────────── */

/* Called from event.html after buildEmiratesMap() to activate the All tab */
function emiratesInit() {
  emiratesFilter('all');
}

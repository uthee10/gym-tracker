/* ═══════════════════════════════════════════════════════
   ONERA — Stadium SVG Maps
   Accurate overhead stand layouts for all 6 home grounds.
   Colour-coded by package tier (Standard / Club / Suite).
   Each stand section is clickable and highlights on hover.
═══════════════════════════════════════════════════════ */

var STAD_COLORS = {
  bg:        '#0a0f14',
  bowl:      '#12191f',
  pitch:     '#1b4a28',
  line:      'rgba(255,255,255,0.45)',
  std:       '#2d6b4a',
  stdHov:    '#3d8b60',
  club:      '#b84018',
  clubHov:   '#e8612e',
  suite:     '#7a5c10',
  suiteHov:  '#c9a227',
  border:    'rgba(180,175,165,0.18)',
  label:     'rgba(200,197,190,0.82)',
  labelDim:  'rgba(200,197,190,0.45)',
};

/* viewBox: 0 0 480 320  |  pitch: x=140 y=96 w=200 h=128  (centre 240,160) */

var STADIUM_DEFS = {

  /* ─── ANFIELD ─────────────────────────────────────────
     Kop (South): massive single steep tier
     Main Stand (West): 3 tiers — deepest stand
     Anfield Road (North): 2 tiers post-2023 expansion
     Kenny Dalglish / Centenary (East): 2 tiers, shallower */
  lfc: {
    name: 'Anfield',
    sections: [
      /* Kop — South / bottom goal end — Standard */
      { id:'kop',   tier:'std',   label:'THE KOP',         pts:'108,224 372,224 400,310 80,310',    lx:240, ly:272 },
      /* Anfield Road End — North / top — Standard */
      { id:'are',   tier:'std',   label:'ANFIELD ROAD',    pts:'118,38 362,38 340,96 140,96',       lx:240, ly:62  },
      /* Main Stand Lower — West — Standard */
      { id:'msl',   tier:'std',   label:'MAIN LOWER',      pts:'140,175 140,224 64,244 64,206',     lx:96,  ly:218 },
      /* Main Stand Club — West — Club */
      { id:'msc',   tier:'std',   label:'MAIN CLUB',       pts:'140,136 140,175 64,206 64,168',     lx:96,  ly:186 },
      /* Main Stand Suite / Upper — West — Suite */
      { id:'mss',   tier:'std',   label:'MAIN SUITE',      pts:'140,96 140,136 64,168 64,126',      lx:96,  ly:146 },
      /* Kenny Dalglish Lower (Centenary) — East — Standard */
      { id:'kdl',   tier:'std',   label:'DALGLISH LWR',    pts:'340,175 340,224 412,210 412,178',   lx:378, ly:205 },
      /* Kenny Dalglish Upper — East — Club */
      { id:'kdu',   tier:'std',   label:'DALGLISH UPR',    pts:'340,96 340,175 412,178 412,108',    lx:378, ly:148 },
      /* Corner fillers */
      { id:'cnw',   tier:'std',   label:'',                pts:'64,126 140,96 118,38 52,72',        lx:0,   ly:0   },
      { id:'cne',   tier:'std',   label:'',                pts:'340,96 362,38 424,70 412,108',      lx:0,   ly:0   },
      { id:'csw',   tier:'std',   label:'',                pts:'64,244 80,310 44,282 44,258',       lx:0,   ly:0   },
      { id:'cse',   tier:'std',   label:'',                pts:'340,224 412,210 430,268 400,310',   lx:0,   ly:0   },
    ],
    standMap: {
      kop:  { name:'The Kop',              pkg:'standard', desc:'Iconic home end. Category A premium seats with unbeaten atmosphere.' },
      are:  { name:'Anfield Road End',     pkg:'standard', desc:'Newly expanded 3-tier end. Excellent elevated views of both goals.' },
      msl:  { name:'Main Stand Lower',     pkg:'standard', desc:'Pitch-level seats on the Main Stand longside. Outstanding sightlines.' },
      msc:  { name:'Main Stand Club',      pkg:'standard',     desc:'Club Level padded seats, halfway line. Includes 3-course dining & hosted bar.' },
      mss:  { name:'Main Stand Suite',     pkg:'standard',    desc:'Private executive box, Main Stand. In-suite chef, dedicated Onera host.' },
      kdl:  { name:'Kenny Dalglish Lower', pkg:'standard', desc:'East Stand lower tier. Central positions with wide-angle pitch views.' },
      kdu:  { name:'Kenny Dalglish Upper', pkg:'standard',     desc:'East Stand upper tier. Elevated view across the full length of the pitch.' },
    },
  },

  /* ─── EMIRATES STADIUM ────────────────────────────────
     Symmetrical modern bowl — 4 similar stands, curved corners
     North Bank (top) and Clock End (bottom) are both curved
     East and West stands have 3 tiers */
  ars: {
    name: 'Emirates Stadium',
    sections: [
      /* Clock End — South bottom — Standard */
      { id:'ce',    tier:'std',   label:'CLOCK END',       pts:'118,224 362,224 382,308 98,308',    lx:240, ly:270 },
      /* North Bank — North top — Standard */
      { id:'nb',    tier:'std',   label:'NORTH BANK',      pts:'102,32 378,32 362,96 118,96',       lx:240, ly:58  },
      /* East Stand Lower — Standard */
      { id:'esl',   tier:'std',   label:'EAST LOWER',      pts:'340,172 340,224 410,215 410,182',   lx:378, ly:205 },
      /* East Stand Club — Club */
      { id:'esc',   tier:'std',  label:'EAST CLUB',       pts:'340,134 340,172 410,182 410,146',   lx:378, ly:165 },
      /* East Stand Suite/Upper — Suite */
      { id:'ess',   tier:'std', label:'EAST SUITE',      pts:'340,96 340,134 410,146 410,108',    lx:378, ly:124 },
      /* West Stand Lower — Standard */
      { id:'wsl',   tier:'std',   label:'WEST LOWER',      pts:'140,172 140,224 70,215 70,182',     lx:98,  ly:205 },
      /* West Stand Club — Club */
      { id:'wsc',   tier:'std',  label:'WEST CLUB',       pts:'140,134 140,172 70,182 70,146',     lx:98,  ly:165 },
      /* West Stand Suite — Suite */
      { id:'wss',   tier:'std', label:'WEST SUITE',      pts:'140,96 140,134 70,146 70,108',      lx:98,  ly:124 },
      /* Corner arcs (simplified as polygons) */
      { id:'cnw',   tier:'std',   label:'',                pts:'70,108 140,96 102,32 44,72',        lx:0,   ly:0   },
      { id:'cne',   tier:'std',   label:'',                pts:'340,96 378,32 420,70 410,108',      lx:0,   ly:0   },
      { id:'csw',   tier:'std',   label:'',                pts:'70,215 98,308 38,276 44,244',       lx:0,   ly:0   },
      { id:'cse',   tier:'std',   label:'',                pts:'340,224 410,215 432,256 382,308',   lx:0,   ly:0   },
    ],
    standMap: {
      ce:   { name:'Clock End',         pkg:'standard', desc:'South stand goal end. Brilliant views down the full length of the pitch.' },
      nb:   { name:'North Bank',        pkg:'standard', desc:'North stand goal end. Category A seats in the most vocal end.' },
      esl:  { name:'East Stand Lower',  pkg:'standard', desc:'East Stand lower tier. Halfway line positions, central to the action.' },
      esc:  { name:'East Stand Club',   pkg:'standard',     desc:'East Stand Club Level. Padded seats, 3-course dining, hosted bar.' },
      ess:  { name:'East Stand Suite',  pkg:'standard',    desc:'East Stand executive box. Private suite with in-suite catering.' },
      wsl:  { name:'West Stand Lower',  pkg:'standard', desc:'West Stand lower tier, longside. Premium central viewing positions.' },
      wsc:  { name:'West Stand Club',   pkg:'standard',     desc:'West Stand Club Level padded seats, halfway line.' },
      wss:  { name:'West Stand Suite',  pkg:'standard',    desc:'West Stand private executive box. In-suite catering and full bar.' },
    },
  },

  /* ─── ETIHAD STADIUM ──────────────────────────────────
     Modern symmetrical bowl — 4 stands, all similar
     South Stand (Academy Stand) slightly shallower
     Colin Bell Stand (North) and East Stand main stand */
  mci: {
    name: 'Etihad Stadium',
    sections: [
      /* South Stand (Academy) — bottom — Standard */
      { id:'ss',    tier:'std',   label:'ACADEMY STAND',   pts:'122,224 358,224 375,304 105,304',   lx:240, ly:268 },
      /* Colin Bell Stand (North) — top — Standard */
      { id:'cbs',   tier:'std',   label:'COLIN BELL',      pts:'108,36 372,36 358,96 122,96',       lx:240, ly:62  },
      /* East Stand Lower — main stand — Standard */
      { id:'esl',   tier:'std',   label:'EAST LOWER',      pts:'340,175 340,224 408,212 408,180',   lx:376, ly:202 },
      /* East Stand Club / Tunnel Club — Club */
      { id:'esc',   tier:'std',  label:'TUNNEL CLUB',     pts:'340,130 340,175 408,180 408,136',   lx:376, ly:162 },
      /* East Stand Suite — Suite */
      { id:'ess',   tier:'std', label:'EAST SUITE',      pts:'340,96 340,130 408,136 408,104',    lx:376, ly:120 },
      /* West Stand Lower — Standard */
      { id:'wsl',   tier:'std',   label:'WEST LOWER',      pts:'140,175 140,224 72,212 72,180',     lx:100, ly:202 },
      /* West Stand Club — Club */
      { id:'wsc',   tier:'std',  label:'WEST CLUB',       pts:'140,130 140,175 72,180 72,136',     lx:100, ly:162 },
      /* West Stand Suite — Suite */
      { id:'wss',   tier:'std', label:'WEST SUITE',      pts:'140,96 140,130 72,136 72,104',      lx:100, ly:120 },
      /* Corners */
      { id:'cnw',   tier:'std',   label:'',                pts:'72,104 140,96 108,36 48,72',        lx:0,   ly:0   },
      { id:'cne',   tier:'std',   label:'',                pts:'340,96 372,36 428,70 408,104',      lx:0,   ly:0   },
      { id:'csw',   tier:'std',   label:'',                pts:'72,212 105,304 44,276 44,248',      lx:0,   ly:0   },
      { id:'cse',   tier:'std',   label:'',                pts:'340,224 408,212 432,262 375,304',   lx:0,   ly:0   },
    ],
    standMap: {
      ss:   { name:'Academy Stand',    pkg:'standard', desc:'South Stand goal end — Category A seat, Etihad Stadium.' },
      cbs:  { name:'Colin Bell Stand', pkg:'standard', desc:'North Stand goal end. Vibrant home end with excellent views.' },
      esl:  { name:'East Stand Lower', pkg:'standard', desc:'Main stand lower tier. Halfway line positions across the pitch.' },
      esc:  { name:'Tunnel Club',      pkg:'standard',     desc:'Pitchside Tunnel Club seats. Pre-match dining, hosted bar, halfway line.' },
      ess:  { name:'East Stand Suite', pkg:'standard',    desc:'Private executive box, main stand. In-suite chef and dedicated host.' },
      wsl:  { name:'West Stand Lower', pkg:'standard', desc:'West Stand lower tier, longside. Good central pitch views.' },
      wsc:  { name:'West Stand Club',  pkg:'standard',     desc:'West Stand Club Level with padded seats and 3-course dining.' },
      wss:  { name:'West Stand Suite', pkg:'standard',    desc:'West Stand executive box. Full bar, priority exits, Onera host.' },
    },
  },

  /* ─── OLD TRAFFORD ────────────────────────────────────
     North Stand: MASSIVE 3-tier cantilever — largest stand
     Stretford End (West): iconic 2-tier home end
     East Stand: 2-tier, smaller
     South Stand: 2-tier (Sir Alex Ferguson Stand)
     NE corner: traditionally under-developed */
  mnu: {
    name: 'Old Trafford',
    sections: [
      /* North Stand Lower — top — Standard */
      { id:'nsl',   tier:'std',   label:'NORTH LOWER',     pts:'118,32 362,32 340,96 140,96',       lx:240, ly:58  },
      /* North Stand Club — Club */
      { id:'nsc',   tier:'std',  label:'NORTH CLUB',      pts:'100,14 380,14 362,32 118,32',       lx:240, ly:26  },
      /* North Stand Upper Suite — Suite (very top, 3rd tier) */
      { id:'nss',   tier:'std', label:'NORTH SUITE',     pts:'82,0 398,0 380,14 100,14',          lx:240, ly:8   },
      /* Stretford End (West — bottom/south) — Standard */
      { id:'se',    tier:'std',   label:'STRETFORD END',   pts:'118,224 362,224 378,302 102,302',   lx:240, ly:268 },
      /* East Stand Lower — Standard */
      { id:'esl',   tier:'std',   label:'EAST LOWER',      pts:'340,160 340,224 405,215 405,174',   lx:375, ly:200 },
      /* East Stand Upper — Club */
      { id:'esu',   tier:'std',  label:'EAST UPPER',      pts:'340,96 340,160 405,174 405,108',    lx:375, ly:148 },
      /* Sir Alex Ferguson Stand Lower (South/left) — Standard */
      { id:'safl',  tier:'std',   label:'SAF LOWER',       pts:'140,160 140,224 76,215 76,174',     lx:104, ly:200 },
      /* Sir Alex Ferguson Stand Club — Club */
      { id:'safc',  tier:'std',  label:'SAF CLUB',        pts:'140,96 140,160 76,174 76,108',      lx:104, ly:148 },
      /* Suite box at West side (integrated into SAF stand) — Suite */
      { id:'safs',  tier:'std', label:'SAF SUITE',       pts:'140,118 140,142 76,148 76,126',     lx:104, ly:135 },
      /* Corners — NE historically smaller/open */
      { id:'cnw',   tier:'std',   label:'',                pts:'76,108 140,96 100,14 44,54',        lx:0,   ly:0   },
      { id:'cne',   tier:'std',   label:'',                pts:'340,96 380,14 420,48 405,108',      lx:0,   ly:0   },
      { id:'csw',   tier:'std',   label:'',                pts:'76,215 102,302 44,270 44,244',      lx:0,   ly:0   },
      { id:'cse',   tier:'std',   label:'',                pts:'340,224 405,215 426,260 378,302',   lx:0,   ly:0   },
    ],
    standMap: {
      nsl:  { name:'North Stand Lower',  pkg:'standard', desc:'Category A seat, North Stand lower tier. Iconic 3-tier end.' },
      nsc:  { name:'North Stand Club',   pkg:'standard',     desc:'North Stand Club Level padded seats. 3-course dining, hosted bar.' },
      nss:  { name:'North Stand Suite',  pkg:'standard',    desc:'North Stand executive box, highest tier. Full suite experience.' },
      se:   { name:'Stretford End',      pkg:'standard', desc:'The Stretford End — iconic home end. Premium Category A ticket.' },
      esl:  { name:'East Stand Lower',   pkg:'standard', desc:'East Stand lower tier, longside. Great central pitch views.' },
      esu:  { name:'East Stand Upper',   pkg:'standard',     desc:'East Stand upper tier with panoramic pitch view.' },
      safl: { name:'SAF Stand Lower',    pkg:'standard', desc:'Sir Alex Ferguson Stand lower tier, halfway line positions.' },
      safc: { name:'SAF Stand Club',     pkg:'standard',     desc:'SAF Stand Club Level — padded seats, halfway line, 3-course dining.' },
      safs: { name:'SAF Stand Suite',    pkg:'standard',    desc:'SAF Stand private executive box. In-suite catering and Onera host.' },
    },
  },

  /* ─── TOTTENHAM HOTSPUR STADIUM ───────────────────────
     North Stand: ENORMOUS single-tier (one of Europe's largest)
     South Stand: 3-tier premium curved stand
     East & West: 2-tier, modern rounded bowl */
  tot: {
    name: 'Tottenham Hotspur Stadium',
    sections: [
      /* North Stand — top — massive single tier, home end */
      { id:'ns',    tier:'std',   label:'NORTH STAND',     pts:'94,22 386,22 362,96 118,96',        lx:240, ly:54  },
      /* South Stand Lower — bottom — Standard */
      { id:'ssl',   tier:'std',   label:'SOUTH LOWER',     pts:'118,224 362,224 375,282 105,282',   lx:240, ly:258 },
      /* South Stand Club — Club */
      { id:'ssc',   tier:'std',  label:'SOUTH CLUB',      pts:'105,282 375,282 386,314 94,314',    lx:240, ly:300 },
      /* East Stand Lower — Standard */
      { id:'esl',   tier:'std',   label:'EAST LOWER',      pts:'340,168 340,224 408,216 408,178',   lx:376, ly:202 },
      /* East Stand Upper — Club */
      { id:'esu',   tier:'std',  label:'EAST UPPER',      pts:'340,96 340,168 408,178 408,108',    lx:376, ly:148 },
      /* West Stand Lower — Standard (Gold Premium area) */
      { id:'wsl',   tier:'std',   label:'WEST LOWER',      pts:'140,168 140,224 72,216 72,178',     lx:100, ly:202 },
      /* West Stand Gold Premium — Club */
      { id:'wgp',   tier:'std',  label:'GOLD PREMIUM',    pts:'140,96 140,168 72,178 72,108',      lx:100, ly:148 },
      /* Executive Box tier — Suite */
      { id:'box',   tier:'std', label:'EXEC BOXES',      pts:'140,120 340,120 340,140 140,140',   lx:240, ly:132 },
      /* Corners — tight modern bowl */
      { id:'cnw',   tier:'std',   label:'',                pts:'72,108 140,96 94,22 42,62',         lx:0,   ly:0   },
      { id:'cne',   tier:'std',   label:'',                pts:'340,96 386,22 432,60 408,108',      lx:0,   ly:0   },
      { id:'csw',   tier:'std',   label:'',                pts:'72,216 105,282 40,256 42,238',      lx:0,   ly:0   },
      { id:'cse',   tier:'std',   label:'',                pts:'340,224 408,216 436,252 375,282',   lx:0,   ly:0   },
    ],
    standMap: {
      ns:   { name:'North Stand',      pkg:'standard', desc:'The famous North Stand — one of Europe\'s largest single tiers at 17,500.' },
      ssl:  { name:'South Stand Lower',pkg:'standard', desc:'South Stand lower tier. Great views of the pitch from behind the goal.' },
      ssc:  { name:'South Stand Club', pkg:'standard',     desc:'South Stand Club Level — 3-course dining, hosted bar, padded seats.' },
      esl:  { name:'East Stand Lower', pkg:'standard', desc:'East Stand lower tier. Modern stadium with excellent sightlines throughout.' },
      esu:  { name:'East Stand Upper', pkg:'standard',     desc:'East Stand upper tier. Panoramic view of the full pitch.' },
      wsl:  { name:'West Stand Lower', pkg:'standard', desc:'West Stand lower tier, longside. Category A ticket.' },
      wgp:  { name:'Gold Premium',     pkg:'standard',     desc:'Gold Premium padded seats, halfway line. Pre-match dining and hosted bar.' },
      box:  { name:'Executive Boxes',  pkg:'standard',    desc:'Private executive box. In-suite chef and full bar. Priority parking arranged.' },
    },
  },

  /* ─── STAMFORD BRIDGE ─────────────────────────────────
     West Stand: much DEEPER than others — 3-tier main stand
     Matthew Harding (North): 2 tiers
     Shed End (South): 2 tiers
     East Stand: 2 tiers, narrower
     Overall more square/compact (40k capacity) */
  che: {
    name: 'Stamford Bridge',
    sections: [
      /* Matthew Harding Lower (North) — top — Standard */
      { id:'mhl',   tier:'std',   label:'MH LOWER',        pts:'130,44 350,44 340,96 140,96',       lx:240, ly:66  },
      /* Matthew Harding Upper — Club */
      { id:'mhu',   tier:'std',  label:'MH UPPER',        pts:'118,18 362,18 350,44 130,44',       lx:240, ly:33  },
      /* Shed End Lower (South) — bottom — Standard */
      { id:'shel',  tier:'std',   label:'SHED LOWER',      pts:'140,224 340,224 352,278 128,278',   lx:240, ly:256 },
      /* Shed End Upper — Club */
      { id:'sheu',  tier:'std',  label:'SHED UPPER',      pts:'128,278 352,278 364,310 116,310',   lx:240, ly:295 },
      /* East Stand Lower — Standard */
      { id:'esl',   tier:'std',   label:'EAST LOWER',      pts:'340,166 340,224 398,218 398,178',   lx:371, ly:203 },
      /* East Stand Upper — Club */
      { id:'esu',   tier:'std',  label:'EAST UPPER',      pts:'340,96 340,166 398,178 398,108',    lx:371, ly:148 },
      /* West Stand Lower — Standard */
      { id:'wsl',   tier:'std',   label:'WEST LOWER',      pts:'140,186 140,224 64,218 64,200',     lx:96,  ly:214 },
      /* West Stand Club (main hospitality tier) — Club */
      { id:'wsc',   tier:'std',  label:'WEST CLUB',       pts:'140,148 140,186 64,200 64,162',     lx:96,  ly:183 },
      /* West Stand Suite (top tier) — Suite */
      { id:'wss',   tier:'std', label:'WEST SUITE',      pts:'140,96 140,148 52,162 52,108',      lx:88,  ly:136 },
      /* Corners */
      { id:'cnw',   tier:'std',   label:'',                pts:'52,108 140,96 118,18 42,54',        lx:0,   ly:0   },
      { id:'cne',   tier:'std',   label:'',                pts:'340,96 362,18 422,52 398,108',      lx:0,   ly:0   },
      { id:'csw',   tier:'std',   label:'',                pts:'64,218 116,310 40,284 40,252',      lx:0,   ly:0   },
      { id:'cse',   tier:'std',   label:'',                pts:'340,224 398,218 420,266 364,310',   lx:0,   ly:0   },
    ],
    standMap: {
      mhl:  { name:'Matthew Harding Lower',pkg:'standard', desc:'North Stand lower tier, behind the goal. Category A ticket, Stamford Bridge.' },
      mhu:  { name:'Matthew Harding Upper',pkg:'standard',     desc:'North Stand upper tier. Elevated view across the full pitch.' },
      shel: { name:'Shed End Lower',       pkg:'standard', desc:'South Stand lower tier (The Shed). Historic home end, great atmosphere.' },
      sheu: { name:'Shed End Upper',       pkg:'standard',     desc:'South Stand upper tier with improved elevated view toward the pitch.' },
      esl:  { name:'East Stand Lower',     pkg:'standard', desc:'East Stand lower tier, longside. Category A central positions.' },
      esu:  { name:'East Stand Upper',     pkg:'standard',     desc:'East Stand upper tier. Good panoramic view of the pitch.' },
      wsl:  { name:'West Stand Lower',     pkg:'standard', desc:'West Stand lower tier. Longside positions, close to the pitch.' },
      wsc:  { name:'West Stand Club',      pkg:'standard',     desc:'West Stand Club Level padded seats, halfway line. 3-course dining & bar.' },
      wss:  { name:'West Stand Suite',     pkg:'standard',    desc:'West Stand private executive box. In-suite catering and Onera host.' },
    },
  },

  /* ─── SANTIAGO BERNABÉU ──────────────────────────────
     Fondo Norte (top), Fondo Sur (bottom)
     Tribuna Oeste (West, main): 3 tiers
     Lateral Este (East): 2 tiers
     Post-2024 renovation — modern sealed oval, 81,044 */
  rma: {
    name: 'Santiago Bernabéu',
    sections: [
      { id:'norte', tier:'std',   label:'FONDO NORTE',  pts:'108,28 372,28 350,96 130,96',       lx:240, ly:56  },
      { id:'sur',   tier:'std',   label:'FONDO SUR',    pts:'130,224 350,224 372,312 108,312',   lx:240, ly:272 },
      { id:'towl',  tier:'std',   label:'WEST LOWER',   pts:'140,178 140,224 64,214 64,182',     lx:95,  ly:204 },
      { id:'towc',  tier:'std',  label:'WEST CLUB',    pts:'140,136 140,178 64,182 64,140',     lx:95,  ly:162 },
      { id:'tows',  tier:'std', label:'WEST SUITE',   pts:'140,96 140,136 64,140 64,100',      lx:95,  ly:120 },
      { id:'lel',   tier:'std',   label:'EAST LOWER',   pts:'340,164 340,224 416,214 416,180',   lx:380, ly:204 },
      { id:'leu',   tier:'std',  label:'EAST UPPER',   pts:'340,96 340,164 416,180 416,100',    lx:380, ly:140 },
      { id:'cnw',   tier:'std',   label:'',             pts:'64,100 140,96 108,28 38,62',        lx:0,   ly:0   },
      { id:'cne',   tier:'std',   label:'',             pts:'340,96 372,28 438,60 416,100',      lx:0,   ly:0   },
      { id:'csw',   tier:'std',   label:'',             pts:'64,214 108,312 38,282 38,248',      lx:0,   ly:0   },
      { id:'cse',   tier:'std',   label:'',             pts:'340,224 416,214 438,274 372,312',   lx:0,   ly:0   },
    ],
    standMap: {
      norte: { name:'Fondo Norte',         pkg:'standard', desc:'North goal end — Category 1 at one of the world\'s most iconic arenas.' },
      sur:   { name:'Fondo Sur',           pkg:'standard', desc:'South goal end — Category 1. Full-pitch view at the renovated Bernabéu.' },
      towl:  { name:'Tribuna Oeste Lower', pkg:'standard', desc:'Main stand lower tier, halfway line. Central viewing at the Bernabéu.' },
      towc:  { name:'Tribuna Oeste Club',  pkg:'standard',     desc:'Club Level, main stand. 3-course dining, hosted bar, halfway line seats.' },
      tows:  { name:'Tribuna Oeste Suite', pkg:'standard',    desc:'Private executive box, main stand. In-suite chef and dedicated Onera host.' },
      lel:   { name:'Lateral Este Lower',  pkg:'standard', desc:'East stand lower tier. Good longside views across the full pitch.' },
      leu:   { name:'Lateral Este Upper',  pkg:'standard',     desc:'East stand upper Club Level. Elevated panoramic view of the pitch.' },
    },
  },

  /* ─── ESTADI OLÍMPIC COMPANYS ─────────────────────────
     Barcelona's temporary home while Camp Nou is rebuilt
     Athletics-oval conversion — shallow 2-tier stands, ~55,000 */
  bar: {
    name: 'Estadi Olímpic Lluís Companys',
    sections: [
      { id:'gnord', tier:'std',   label:'GOL NORD',    pts:'124,40 356,40 342,96 138,96',       lx:240, ly:64  },
      { id:'gsud',  tier:'std',   label:'GOL SUD',     pts:'138,224 342,224 356,298 124,298',   lx:240, ly:265 },
      { id:'tol',   tier:'std',   label:'WEST LOWER',  pts:'140,170 140,224 72,216 72,180',     lx:99,  ly:204 },
      { id:'tou',   tier:'std',  label:'WEST CLUB',   pts:'140,96 140,170 72,180 72,104',      lx:99,  ly:148 },
      { id:'lel',   tier:'std',   label:'EAST LOWER',  pts:'340,170 340,224 408,216 408,180',   lx:376, ly:204 },
      { id:'leu',   tier:'std',   label:'EAST UPPER',  pts:'340,96 340,170 408,180 408,104',    lx:376, ly:148 },
      { id:'cnw',   tier:'std',   label:'',            pts:'72,104 140,96 124,40 50,74',        lx:0,   ly:0   },
      { id:'cne',   tier:'std',   label:'',            pts:'340,96 356,40 426,72 408,104',      lx:0,   ly:0   },
      { id:'csw',   tier:'std',   label:'',            pts:'72,216 124,298 46,272 48,244',      lx:0,   ly:0   },
      { id:'cse',   tier:'std',   label:'',            pts:'340,224 408,216 426,260 356,298',   lx:0,   ly:0   },
    ],
    standMap: {
      gnord: { name:'Gol Nord',           pkg:'standard', desc:'North goal end — Category 1 at Barcelona\'s temporary home while Camp Nou is rebuilt.' },
      gsud:  { name:'Gol Sud',            pkg:'standard', desc:'South goal end — Category 1. Elevated views across the pitch.' },
      tol:   { name:'Tribuna Oest Lower', pkg:'standard', desc:'Main stand lower tier, halfway line. Best sightlines at the Olímpic.' },
      tou:   { name:'Tribuna Oest Upper', pkg:'standard',     desc:'Main stand upper tier — Club Level. 3-course dining and hosted bar.' },
      lel:   { name:'Lateral Est Lower',  pkg:'standard', desc:'East stand lower tier, halfway line views.' },
      leu:   { name:'Lateral Est Upper',  pkg:'standard', desc:'East stand upper tier with elevated views of the full pitch.' },
    },
  },

  /* ─── CÍVITAS METROPOLITANO ──────────────────────────
     Atlético Madrid's modern bowl, opened 2017 — 68,456 */
  atm: {
    name: 'Cívitas Metropolitano',
    sections: [
      { id:'fnor', tier:'std',   label:'FONDO NORTE',  pts:'112,34 368,34 348,96 132,96',       lx:240, ly:60  },
      { id:'fsur', tier:'std',   label:'FONDO SUR',    pts:'132,224 348,224 368,306 112,306',   lx:240, ly:269 },
      { id:'trl',  tier:'std',   label:'WEST LOWER',   pts:'140,176 140,224 66,214 66,180',     lx:96,  ly:204 },
      { id:'trc',  tier:'std',  label:'WEST CLUB',    pts:'140,136 140,176 66,180 66,140',     lx:96,  ly:162 },
      { id:'trs',  tier:'std', label:'WEST SUITE',   pts:'140,96 140,136 66,140 66,100',      lx:96,  ly:120 },
      { id:'pel',  tier:'std',   label:'EAST LOWER',   pts:'340,164 340,224 414,214 414,180',   lx:379, ly:204 },
      { id:'peu',  tier:'std',  label:'EAST UPPER',   pts:'340,96 340,164 414,180 414,100',    lx:379, ly:140 },
      { id:'cnw',  tier:'std',   label:'',             pts:'66,100 140,96 112,34 40,66',        lx:0,   ly:0   },
      { id:'cne',  tier:'std',   label:'',             pts:'340,96 368,34 436,64 414,100',      lx:0,   ly:0   },
      { id:'csw',  tier:'std',   label:'',             pts:'66,214 112,306 38,278 40,248',      lx:0,   ly:0   },
      { id:'cse',  tier:'std',   label:'',             pts:'340,224 414,214 436,272 368,306',   lx:0,   ly:0   },
    ],
    standMap: {
      fnor: { name:'Fondo Norte',           pkg:'standard', desc:'North goal end — Category 1. Vibrant atmosphere at the Metropolitano.' },
      fsur: { name:'Fondo Sur',             pkg:'standard', desc:'South goal end — Category 1. Excellent views of both goals.' },
      trl:  { name:'Tribuna Lower',         pkg:'standard', desc:'Main stand lower tier, halfway line. Central positions at the Metropolitano.' },
      trc:  { name:'Tribuna Club',          pkg:'standard',     desc:'Club Level, main stand. 3-course dining, hosted bar, halfway line seats.' },
      trs:  { name:'Tribuna Suite',         pkg:'standard',    desc:'Private executive box, main stand. In-suite catering and dedicated Onera host.' },
      pel:  { name:'Preferente Este Lower', pkg:'standard', desc:'East stand lower tier. Good longside views at Atlético\'s modern home.' },
      peu:  { name:'Preferente Este Upper', pkg:'standard',     desc:'East stand upper tier. Elevated view across the full pitch.' },
    },
  },

  /* ─── ALLIANZ ARENA ──────────────────────────────────
     Bayern Munich — 75,024
     Nordkurve (top), Südkurve (bottom — Bayern fan end)
     Westtribüne (West, main — 3 tiers), Osttribüne (East) */
  bay: {
    name: 'Allianz Arena',
    sections: [
      { id:'nk',  tier:'std',   label:'NORDKURVE',    pts:'110,32 370,32 350,96 130,96',       lx:240, ly:58  },
      { id:'sk',  tier:'std',   label:'SÜDKURVE',     pts:'130,224 350,224 370,308 110,308',   lx:240, ly:270 },
      { id:'wtl', tier:'std',   label:'WEST LOWER',   pts:'140,176 140,224 64,214 64,180',     lx:95,  ly:204 },
      { id:'wtc', tier:'std',  label:'WEST CLUB',    pts:'140,134 140,176 64,180 64,138',     lx:95,  ly:162 },
      { id:'wts', tier:'std', label:'WEST SUITE',   pts:'140,96 140,134 64,138 64,100',      lx:95,  ly:120 },
      { id:'otl', tier:'std',   label:'EAST LOWER',   pts:'340,162 340,224 416,212 416,178',   lx:380, ly:204 },
      { id:'otc', tier:'std',  label:'EAST UPPER',   pts:'340,96 340,162 416,178 416,100',    lx:380, ly:140 },
      { id:'cnw', tier:'std',   label:'',             pts:'64,100 140,96 110,32 40,64',        lx:0,   ly:0   },
      { id:'cne', tier:'std',   label:'',             pts:'340,96 370,32 436,62 416,100',      lx:0,   ly:0   },
      { id:'csw', tier:'std',   label:'',             pts:'64,214 110,308 38,280 40,248',      lx:0,   ly:0   },
      { id:'cse', tier:'std',   label:'',             pts:'340,224 416,212 436,272 370,308',   lx:0,   ly:0   },
    ],
    standMap: {
      nk:  { name:'Nordkurve',  pkg:'standard', desc:'North goal end — Category 1 at the iconic Allianz Arena.' },
      sk:  { name:'Südkurve',   pkg:'standard', desc:'Bayern\'s legendary south end — Category 1 in an unrivalled European atmosphere.' },
      wtl: { name:'West Lower', pkg:'standard', desc:'Main stand lower tier, halfway line. Central sightlines at the Allianz Arena.' },
      wtc: { name:'West Club',  pkg:'standard',     desc:'Main stand Club Level. 3-course dining, hosted bar, halfway line.' },
      wts: { name:'West Suite', pkg:'standard',    desc:'Private executive box, main stand. In-suite chef and dedicated Onera host.' },
      otl: { name:'East Lower', pkg:'standard', desc:'East stand lower tier. Good central views opposite the main stand.' },
      otc: { name:'East Upper', pkg:'standard',     desc:'East stand upper Club Level. Elevated panoramic view of the pitch.' },
    },
  },

  /* ─── SIGNAL IDUNA PARK ─────────────────────────────
     Dortmund — 81,365. Home of the Yellow Wall.
     Südtribüne (YELLOW WALL, bottom): 24,454 standing terrace
     Nordtribüne (top), Osttribüne (East, main — 3 tiers) */
  bvb: {
    name: 'Signal Iduna Park',
    sections: [
      { id:'nt',  tier:'std',   label:'NORDTRIBÜNE',  pts:'126,40 354,40 340,96 140,96',       lx:240, ly:64  },
      /* Yellow Wall — notably deeper than other stands */
      { id:'yw',  tier:'std',   label:'YELLOW WALL',  pts:'110,224 370,224 396,316 84,316',    lx:240, ly:278 },
      { id:'wtl', tier:'std',   label:'WEST LOWER',   pts:'140,170 140,224 70,216 70,180',     lx:98,  ly:204 },
      { id:'wts', tier:'std', label:'WEST SUITE',   pts:'140,96 140,170 70,180 70,104',      lx:98,  ly:148 },
      { id:'otl', tier:'std',   label:'EAST LOWER',   pts:'340,166 340,224 412,214 412,180',   lx:378, ly:204 },
      { id:'otc', tier:'std',  label:'EAST CLUB',    pts:'340,128 340,166 412,180 412,138',   lx:378, ly:164 },
      { id:'ots', tier:'std', label:'EAST SUITE',   pts:'340,96 340,128 412,138 412,104',    lx:378, ly:122 },
      { id:'cnw', tier:'std',   label:'',             pts:'70,104 140,96 126,40 48,72',        lx:0,   ly:0   },
      { id:'cne', tier:'std',   label:'',             pts:'340,96 354,40 424,70 412,104',      lx:0,   ly:0   },
      { id:'csw', tier:'std',   label:'',             pts:'70,216 84,316 42,286 44,250',       lx:0,   ly:0   },
      { id:'cse', tier:'std',   label:'',             pts:'340,224 412,214 434,268 396,316',   lx:0,   ly:0   },
    ],
    standMap: {
      nt:  { name:'Nordtribüne', pkg:'standard', desc:'North goal end — Category 1 seat at Signal Iduna Park.' },
      yw:  { name:'Yellow Wall', pkg:'standard', desc:'The Südtribüne — Europe\'s largest terrace at 24,454. An unmissable football experience.' },
      wtl: { name:'West Lower',  pkg:'standard', desc:'West stand lower tier, longside. Good central positions.' },
      wts: { name:'West Suite',  pkg:'standard',    desc:'West stand executive box. In-suite catering and dedicated Onera host.' },
      otl: { name:'East Lower',  pkg:'standard', desc:'Main stand lower tier. Halfway line positions at Signal Iduna Park.' },
      otc: { name:'East Club',   pkg:'standard',     desc:'Main stand Club Level. 3-course dining, hosted bar, halfway line.' },
      ots: { name:'East Suite',  pkg:'standard',    desc:'Main stand private executive box. In-suite chef and priority access.' },
    },
  },

  /* ─── ALLIANZ STADIUM ───────────────────────────────
     Juventus' sleek modern ground — 41,507
     Curva Nord (top), Curva Sud (bottom)
     Tribuna (West, main — 3 tiers), Distinti (East) */
  juv: {
    name: 'Allianz Stadium',
    sections: [
      { id:'cn',  tier:'std',   label:'CURVA NORD',   pts:'126,40 354,40 340,96 140,96',       lx:240, ly:64  },
      { id:'cs',  tier:'std',   label:'CURVA SUD',    pts:'140,224 340,224 354,298 126,298',   lx:240, ly:265 },
      { id:'trl', tier:'std',   label:'WEST LOWER',   pts:'140,176 140,224 68,218 68,182',     lx:97,  ly:206 },
      { id:'trc', tier:'std',  label:'WEST CLUB',    pts:'140,130 140,176 68,182 68,138',     lx:97,  ly:162 },
      { id:'trs', tier:'std', label:'WEST SUITE',   pts:'140,96 140,130 68,138 68,104',      lx:97,  ly:122 },
      { id:'dl',  tier:'std',   label:'EAST LOWER',   pts:'340,164 340,224 412,218 412,178',   lx:378, ly:206 },
      { id:'du',  tier:'std',  label:'EAST UPPER',   pts:'340,96 340,164 412,178 412,104',    lx:378, ly:144 },
      { id:'cnw', tier:'std',   label:'',             pts:'68,104 140,96 126,40 46,72',        lx:0,   ly:0   },
      { id:'cne', tier:'std',   label:'',             pts:'340,96 354,40 422,70 412,104',      lx:0,   ly:0   },
      { id:'csw', tier:'std',   label:'',             pts:'68,218 126,298 44,272 46,252',      lx:0,   ly:0   },
      { id:'cse', tier:'std',   label:'',             pts:'340,224 412,218 422,262 354,298',   lx:0,   ly:0   },
    ],
    standMap: {
      cn:  { name:'Curva Nord',     pkg:'standard', desc:'North goal end — Category 1 at Juventus\' sleek modern home.' },
      cs:  { name:'Curva Sud',      pkg:'standard', desc:'South goal end — Category 1. Good views across the pitch.' },
      trl: { name:'Tribuna Lower',  pkg:'standard', desc:'Main stand lower tier, halfway line. Central positions at the Allianz Stadium.' },
      trc: { name:'Tribuna Club',   pkg:'standard',     desc:'Main stand Club Level. 3-course dining, hosted bar, halfway line seats.' },
      trs: { name:'Tribuna Suite',  pkg:'standard',    desc:'Private executive box, main stand. In-suite catering and dedicated Onera host.' },
      dl:  { name:'Distinti Lower', pkg:'standard', desc:'East stand lower tier. Excellent sightlines at the compact Juventus arena.' },
      du:  { name:'Distinti Upper', pkg:'standard',     desc:'East stand upper tier — Club Level with elevated full-pitch view.' },
    },
  },

  /* ─── SAN SIRO — AC MILAN ───────────────────────────
     Stadio Giuseppe Meazza — 75,817 — three-tier cathedral
     Curva Nord (top), Curva Sud (bottom)
     Tribuna (West, main — 3 anelli), Distinti (East) */
  mil: {
    name: 'San Siro',
    sections: [
      { id:'cn',    tier:'std',   label:'CURVA NORD',   pts:'112,32 368,32 350,96 130,96',       lx:240, ly:58  },
      { id:'cs',    tier:'std',   label:'CURVA SUD',    pts:'130,224 350,224 368,308 112,308',   lx:240, ly:270 },
      { id:'trl',   tier:'std',   label:'WEST LOWER',   pts:'140,178 140,224 64,214 64,182',     lx:95,  ly:204 },
      { id:'trc',   tier:'std',  label:'WEST CLUB',    pts:'140,134 140,178 64,182 64,140',     lx:95,  ly:164 },
      { id:'trs',   tier:'std', label:'WEST SUITE',   pts:'140,96 140,134 64,140 64,100',      lx:95,  ly:120 },
      { id:'distl', tier:'std',   label:'EAST LOWER',   pts:'340,164 340,224 416,212 416,178',   lx:380, ly:202 },
      { id:'distu', tier:'std',  label:'EAST UPPER',   pts:'340,96 340,164 416,178 416,100',    lx:380, ly:140 },
      { id:'cnw',   tier:'std',   label:'',             pts:'64,100 140,96 112,32 40,64',        lx:0,   ly:0   },
      { id:'cne',   tier:'std',   label:'',             pts:'340,96 368,32 436,62 416,100',      lx:0,   ly:0   },
      { id:'csw',   tier:'std',   label:'',             pts:'64,214 112,308 38,280 40,248',      lx:0,   ly:0   },
      { id:'cse',   tier:'std',   label:'',             pts:'340,224 416,212 436,272 368,308',   lx:0,   ly:0   },
    ],
    standMap: {
      cn:    { name:'Curva Nord',     pkg:'standard', desc:'North goal end — Category 1 at the legendary San Siro. An iconic football cathedral.' },
      cs:    { name:'Curva Sud',      pkg:'standard', desc:'South goal end — Category 1. Historic home end of the Rossoneri.' },
      trl:   { name:'Tribuna Lower',  pkg:'standard', desc:'Main stand lower tier, halfway line. Prime central sightlines at San Siro.' },
      trc:   { name:'Tribuna Club',   pkg:'standard',     desc:'Club Level — 3-course dining, hosted bar, halfway line seats at San Siro.' },
      trs:   { name:'Tribuna Suite',  pkg:'standard',    desc:'Private executive box, main stand. In-suite chef and dedicated Onera host.' },
      distl: { name:'Distinti Lower', pkg:'standard', desc:'East stand lower tier. Good views of both goals and the full pitch width.' },
      distu: { name:'Distinti Upper', pkg:'standard',     desc:'East stand upper tier — Club Level with elevated panoramic pitch view.' },
    },
  },

  /* ─── SAN SIRO — INTER MILAN ────────────────────────
     Same Stadio Giuseppe Meazza — 75,817 */
  int: {
    name: 'San Siro',
    sections: [
      { id:'cn',    tier:'std',   label:'CURVA NORD',   pts:'112,32 368,32 350,96 130,96',       lx:240, ly:58  },
      { id:'cs',    tier:'std',   label:'CURVA SUD',    pts:'130,224 350,224 368,308 112,308',   lx:240, ly:270 },
      { id:'trl',   tier:'std',   label:'WEST LOWER',   pts:'140,178 140,224 64,214 64,182',     lx:95,  ly:204 },
      { id:'trc',   tier:'std',  label:'WEST CLUB',    pts:'140,134 140,178 64,182 64,140',     lx:95,  ly:164 },
      { id:'trs',   tier:'std', label:'WEST SUITE',   pts:'140,96 140,134 64,140 64,100',      lx:95,  ly:120 },
      { id:'distl', tier:'std',   label:'EAST LOWER',   pts:'340,164 340,224 416,212 416,178',   lx:380, ly:202 },
      { id:'distu', tier:'std',  label:'EAST UPPER',   pts:'340,96 340,164 416,178 416,100',    lx:380, ly:140 },
      { id:'cnw',   tier:'std',   label:'',             pts:'64,100 140,96 112,32 40,64',        lx:0,   ly:0   },
      { id:'cne',   tier:'std',   label:'',             pts:'340,96 368,32 436,62 416,100',      lx:0,   ly:0   },
      { id:'csw',   tier:'std',   label:'',             pts:'64,214 112,308 38,280 40,248',      lx:0,   ly:0   },
      { id:'cse',   tier:'std',   label:'',             pts:'340,224 416,212 436,272 368,308',   lx:0,   ly:0   },
    ],
    standMap: {
      cn:    { name:'Curva Nord',     pkg:'standard', desc:'North goal end — Category 1 at San Siro for an Inter Milan home fixture.' },
      cs:    { name:'Curva Sud',      pkg:'standard', desc:'South goal end — Category 1. The heart of Inter\'s home support.' },
      trl:   { name:'Tribuna Lower',  pkg:'standard', desc:'Main stand lower tier, halfway line. Central sightlines at San Siro.' },
      trc:   { name:'Tribuna Club',   pkg:'standard',     desc:'Club Level, main stand. 3-course dining, hosted bar, halfway line.' },
      trs:   { name:'Tribuna Suite',  pkg:'standard',    desc:'Private executive box. In-suite catering and dedicated Onera host.' },
      distl: { name:'Distinti Lower', pkg:'standard', desc:'East stand lower tier. Longside views of the full pitch at the Meazza.' },
      distu: { name:'Distinti Upper', pkg:'standard',     desc:'East stand upper Club Level. Elevated view across the whole pitch.' },
    },
  },

  /* ─── PARC DES PRINCES ──────────────────────────────
     PSG's home inside Paris — 47,929
     Virage Boulogne (top), Virage Auteuil (bottom)
     Tribune Présidentielle (West, main — 3 tiers), Tribune Borloo (East) */
  psg: {
    name: 'Parc des Princes',
    sections: [
      { id:'vb',  tier:'std',   label:'BOULOGNE',     pts:'124,42 356,42 340,96 140,96',       lx:240, ly:65  },
      { id:'va',  tier:'std',   label:'AUTEUIL',      pts:'140,224 340,224 356,296 124,296',   lx:240, ly:264 },
      { id:'tpl', tier:'std',   label:'WEST LOWER',   pts:'140,174 140,224 70,218 70,182',     lx:98,  ly:204 },
      { id:'tpc', tier:'std',  label:'WEST CLUB',    pts:'140,128 140,174 70,182 70,136',     lx:98,  ly:162 },
      { id:'tps', tier:'std', label:'WEST SUITE',   pts:'140,96 140,128 70,136 70,104',      lx:98,  ly:122 },
      { id:'tbl', tier:'std',   label:'EAST LOWER',   pts:'340,168 340,224 410,218 410,182',   lx:377, ly:204 },
      { id:'tbu', tier:'std',  label:'EAST UPPER',   pts:'340,96 340,168 410,182 410,104',    lx:377, ly:144 },
      { id:'cnw', tier:'std',   label:'',             pts:'70,104 140,96 124,42 50,74',        lx:0,   ly:0   },
      { id:'cne', tier:'std',   label:'',             pts:'340,96 356,42 424,72 410,104',      lx:0,   ly:0   },
      { id:'csw', tier:'std',   label:'',             pts:'70,218 124,296 46,270 50,248',      lx:0,   ly:0   },
      { id:'cse', tier:'std',   label:'',             pts:'340,224 410,218 424,262 356,296',   lx:0,   ly:0   },
    ],
    standMap: {
      vb:  { name:'Virage Boulogne',      pkg:'standard', desc:'North goal end — Category 1 at the Parc des Princes. PSG\'s passionate home end.' },
      va:  { name:'Virage Auteuil',       pkg:'standard', desc:'South goal end — Category 1. The Auteuil end, home of PSG\'s ultras.' },
      tpl: { name:'Tribune Lower',        pkg:'standard', desc:'Main stand lower tier, halfway line. Central positions inside Paris\'s iconic ground.' },
      tpc: { name:'Tribune Club',         pkg:'standard',     desc:'Tribune Présidentielle Club Level. 3-course dining, hosted bar, halfway line.' },
      tps: { name:'Tribune Suite',        pkg:'standard',    desc:'Private executive box, main stand. In-suite chef and dedicated Onera host.' },
      tbl: { name:'Tribune Borloo Lower', pkg:'standard', desc:'East stand lower tier. Good longside views at the Parc des Princes.' },
      tbu: { name:'Tribune Borloo Upper', pkg:'standard',     desc:'East stand upper tier — Club Level with elevated full-pitch views.' },
    },
  },

  /* ─── JOHAN CRUYFF ARENA ─────────────────────────────
     Ajax's modern Amsterdam home — 55,000
     Noord (top), Zuid (bottom), West (main), Oost (East) */
  ajx: {
    name: 'Johan Cruyff Arena',
    sections: [
      { id:'noord', tier:'std',   label:'NOORD END',    pts:'124,40 356,40 340,96 140,96',       lx:240, ly:64  },
      { id:'zuid',  tier:'std',   label:'ZUID END',     pts:'140,224 340,224 356,298 124,298',   lx:240, ly:266 },
      { id:'wl',    tier:'std',   label:'WEST LOWER',   pts:'140,172 140,224 70,218 70,182',     lx:99,  ly:204 },
      { id:'wc',    tier:'std',  label:'WEST CLUB',    pts:'140,96 140,172 70,182 70,104',      lx:99,  ly:144 },
      { id:'ol',    tier:'std',   label:'EAST LOWER',   pts:'340,172 340,224 410,218 410,182',   lx:377, ly:204 },
      { id:'os',    tier:'std', label:'EAST SUITE',   pts:'340,96 340,172 410,182 410,104',    lx:377, ly:144 },
      { id:'cnw',   tier:'std',   label:'',             pts:'70,104 140,96 124,40 50,72',        lx:0,   ly:0   },
      { id:'cne',   tier:'std',   label:'',             pts:'340,96 356,40 424,70 410,104',      lx:0,   ly:0   },
      { id:'csw',   tier:'std',   label:'',             pts:'70,218 124,298 48,272 50,248',      lx:0,   ly:0   },
      { id:'cse',   tier:'std',   label:'',             pts:'340,224 410,218 424,262 356,298',   lx:0,   ly:0   },
    ],
    standMap: {
      noord: { name:'Noord End',  pkg:'standard', desc:'North goal end — Category 1 at the Johan Cruyff Arena, Amsterdam.' },
      zuid:  { name:'Zuid End',   pkg:'standard', desc:'South goal end — Category 1. Great views of the full pitch length.' },
      wl:    { name:'West Lower', pkg:'standard', desc:'West stand lower tier, halfway line. Best pitch-level views at the Arena.' },
      wc:    { name:'West Club',  pkg:'standard',     desc:'West stand Club Level. 3-course dining, hosted bar, halfway line.' },
      ol:    { name:'Oost Lower', pkg:'standard', desc:'East stand lower tier, longside. Good central views at Ajax\'s home.' },
      os:    { name:'Oost Suite', pkg:'standard',    desc:'East stand executive box. In-suite catering and dedicated Onera host.' },
    },
  },

  /* ─── CELTIC PARK ───────────────────────────────────
     Celtic — 60,411. North Stand (top), Celtic End (bottom)
     Jock Stein Stand (West, main — 3 tiers)
     Lisbon Lions Stand (East) */
  cel: {
    name: 'Celtic Park',
    sections: [
      { id:'ns',  tier:'std',   label:'NORTH STAND',  pts:'126,40 354,40 340,96 140,96',       lx:240, ly:64  },
      { id:'ce',  tier:'std',   label:'CELTIC END',   pts:'140,224 340,224 354,298 126,298',   lx:240, ly:266 },
      { id:'jsl', tier:'std',   label:'WEST LOWER',   pts:'140,172 140,224 70,216 70,180',     lx:98,  ly:204 },
      { id:'jsc', tier:'std',  label:'WEST CLUB',    pts:'140,128 140,172 70,180 70,136',     lx:98,  ly:160 },
      { id:'jss', tier:'std', label:'WEST SUITE',   pts:'140,96 140,128 70,136 70,104',      lx:98,  ly:122 },
      { id:'lll', tier:'std',   label:'EAST LOWER',   pts:'340,166 340,224 410,216 410,180',   lx:377, ly:204 },
      { id:'llu', tier:'std',  label:'EAST UPPER',   pts:'340,96 340,166 410,180 410,104',    lx:377, ly:144 },
      { id:'cnw', tier:'std',   label:'',             pts:'70,104 140,96 126,40 48,72',        lx:0,   ly:0   },
      { id:'cne', tier:'std',   label:'',             pts:'340,96 354,40 422,70 410,104',      lx:0,   ly:0   },
      { id:'csw', tier:'std',   label:'',             pts:'70,216 126,298 46,272 48,250',      lx:0,   ly:0   },
      { id:'cse', tier:'std',   label:'',             pts:'340,224 410,216 422,262 354,298',   lx:0,   ly:0   },
    ],
    standMap: {
      ns:  { name:'North Stand',        pkg:'standard', desc:'North Stand — Category A seat at Celtic Park. Excellent elevated views.' },
      ce:  { name:'Celtic End',         pkg:'standard', desc:'South goal end — the Celtic End. Traditional home support, iconic atmosphere.' },
      jsl: { name:'Jock Stein Lower',   pkg:'standard', desc:'Main stand lower tier, halfway line. Best sightlines at Celtic Park.' },
      jsc: { name:'Jock Stein Club',    pkg:'standard',     desc:'Main stand Club Level. 3-course dining, hosted bar, halfway line.' },
      jss: { name:'Jock Stein Suite',   pkg:'standard',    desc:'Private executive box, main stand. In-suite catering and Onera host.' },
      lll: { name:'Lisbon Lions Lower', pkg:'standard', desc:'East stand lower tier — named after Celtic\'s legendary 1967 European Cup winners.' },
      llu: { name:'Lisbon Lions Upper', pkg:'standard',     desc:'East stand upper tier Club Level. Elevated panoramic view of the full pitch.' },
    },
  },

  /* ─── ESTÁDIO DO DRAGÃO ──────────────────────────────
     Porto — 50,033. Norte (top), Sul (bottom)
     Poente (West, main — 3 tiers), Nascente (East) */
  por: {
    name: 'Estádio do Dragão',
    sections: [
      { id:'norte', tier:'std',   label:'NORTE',        pts:'128,42 352,42 338,96 142,96',       lx:240, ly:64  },
      { id:'sul',   tier:'std',   label:'SUL',          pts:'142,224 338,224 352,296 128,296',   lx:240, ly:264 },
      { id:'pol',   tier:'std',   label:'WEST LOWER',   pts:'140,170 140,224 72,216 72,182',     lx:99,  ly:204 },
      { id:'poc',   tier:'std',  label:'WEST CLUB',    pts:'140,128 140,170 72,182 72,138',     lx:99,  ly:162 },
      { id:'pos',   tier:'std', label:'WEST SUITE',   pts:'140,96 140,128 72,138 72,104',      lx:99,  ly:122 },
      { id:'nal',   tier:'std',   label:'EAST LOWER',   pts:'340,164 340,224 408,216 408,180',   lx:376, ly:204 },
      { id:'nau',   tier:'std',  label:'EAST UPPER',   pts:'340,96 340,164 408,180 408,104',    lx:376, ly:144 },
      { id:'cnw',   tier:'std',   label:'',             pts:'72,104 140,96 128,42 50,72',        lx:0,   ly:0   },
      { id:'cne',   tier:'std',   label:'',             pts:'340,96 352,42 420,70 408,104',      lx:0,   ly:0   },
      { id:'csw',   tier:'std',   label:'',             pts:'72,216 128,296 48,270 50,250',      lx:0,   ly:0   },
      { id:'cse',   tier:'std',   label:'',             pts:'340,224 408,216 420,260 352,296',   lx:0,   ly:0   },
    ],
    standMap: {
      norte: { name:'Norte',          pkg:'standard', desc:'North stand — Category 1 seat at the Estádio do Dragão, Porto.' },
      sul:   { name:'Sul',            pkg:'standard', desc:'South stand — Category 1. Good views across the full pitch.' },
      pol:   { name:'Poente Lower',   pkg:'standard', desc:'Main stand lower tier, halfway line. Central positions at the Dragão.' },
      poc:   { name:'Poente Club',    pkg:'standard',     desc:'Club Level, main stand. 3-course dining, hosted bar, halfway line.' },
      pos:   { name:'Poente Suite',   pkg:'standard',    desc:'Private executive box, main stand. In-suite catering and Onera host.' },
      nal:   { name:'Nascente Lower', pkg:'standard', desc:'East stand lower tier. Longside views at Porto\'s iconic arena.' },
      nau:   { name:'Nascente Upper', pkg:'standard',     desc:'East stand upper tier Club Level. Elevated full-pitch view.' },
    },
  },

  /* ─── RED BULL ARENA ────────────────────────────────
     RB Leipzig — 47,069. Modern compact bowl.
     Nord (top), Süd (bottom), West (main), Ost (East) */
  rbl: {
    name: 'Red Bull Arena',
    sections: [
      { id:'nord', tier:'std',   label:'NORDKURVE',    pts:'124,40 356,40 340,96 140,96',       lx:240, ly:64  },
      { id:'sued', tier:'std',   label:'SÜDKURVE',     pts:'140,224 340,224 356,298 124,298',   lx:240, ly:266 },
      { id:'wl',   tier:'std',   label:'WEST LOWER',   pts:'140,172 140,224 70,216 70,180',     lx:98,  ly:204 },
      { id:'wc',   tier:'std',  label:'WEST CLUB',    pts:'140,128 140,172 70,180 70,136',     lx:98,  ly:160 },
      { id:'ws',   tier:'std', label:'WEST SUITE',   pts:'140,96 140,128 70,136 70,104',      lx:98,  ly:122 },
      { id:'ol',   tier:'std',   label:'EAST LOWER',   pts:'340,172 340,224 410,216 410,180',   lx:377, ly:204 },
      { id:'oc',   tier:'std',  label:'EAST UPPER',   pts:'340,96 340,172 410,180 410,104',    lx:377, ly:144 },
      { id:'cnw',  tier:'std',   label:'',             pts:'70,104 140,96 124,40 50,72',        lx:0,   ly:0   },
      { id:'cne',  tier:'std',   label:'',             pts:'340,96 356,40 424,70 410,104',      lx:0,   ly:0   },
      { id:'csw',  tier:'std',   label:'',             pts:'70,216 124,298 48,272 50,248',      lx:0,   ly:0   },
      { id:'cse',  tier:'std',   label:'',             pts:'340,224 410,216 424,262 356,298',   lx:0,   ly:0   },
    ],
    standMap: {
      nord: { name:'Nordkurve',  pkg:'standard', desc:'North goal end — Category 1 at the Red Bull Arena, Leipzig.' },
      sued: { name:'Südkurve',   pkg:'standard', desc:'South goal end — Category 1. Great atmosphere in a compact modern bowl.' },
      wl:   { name:'West Lower', pkg:'standard', desc:'Main stand lower tier, halfway line. Central sightlines at the Red Bull Arena.' },
      wc:   { name:'West Club',  pkg:'standard',     desc:'Main stand Club Level. 3-course dining, hosted bar, halfway line.' },
      ws:   { name:'West Suite', pkg:'standard',    desc:'Private executive box, main stand. In-suite catering and Onera host.' },
      ol:   { name:'East Lower', pkg:'standard', desc:'East stand lower tier, longside. Good central views.' },
      oc:   { name:'East Upper', pkg:'standard',     desc:'East stand upper Club Level. Elevated panoramic view.' },
    },
  },

  /* ─── STADIO DIEGO ARMANDO MARADONA ─────────────────
     Napoli — 54,726. Three-tier oval bowl.
     Curva A (top, north), Curva B (bottom, south/home)
     Tribuna (West, main), Distinti (East) */
  nap: {
    name: 'Stadio Diego Armando Maradona',
    sections: [
      { id:'ca',   tier:'std',   label:'CURVA A',      pts:'112,32 368,32 350,96 130,96',       lx:240, ly:58  },
      { id:'cb',   tier:'std',   label:'CURVA B',      pts:'130,224 350,224 368,308 112,308',   lx:240, ly:270 },
      { id:'trl',  tier:'std',   label:'WEST LOWER',   pts:'140,176 140,224 64,214 64,180',     lx:95,  ly:204 },
      { id:'trc',  tier:'std',  label:'WEST CLUB',    pts:'140,134 140,176 64,180 64,138',     lx:95,  ly:162 },
      { id:'trs',  tier:'std', label:'WEST SUITE',   pts:'140,96 140,134 64,138 64,100',      lx:95,  ly:120 },
      { id:'dl',   tier:'std',   label:'EAST LOWER',   pts:'340,164 340,224 416,212 416,178',   lx:380, ly:202 },
      { id:'du',   tier:'std',  label:'EAST UPPER',   pts:'340,96 340,164 416,178 416,100',    lx:380, ly:140 },
      { id:'cnw',  tier:'std',   label:'',             pts:'64,100 140,96 112,32 40,64',        lx:0,   ly:0   },
      { id:'cne',  tier:'std',   label:'',             pts:'340,96 368,32 436,62 416,100',      lx:0,   ly:0   },
      { id:'csw',  tier:'std',   label:'',             pts:'64,214 112,308 38,280 40,248',      lx:0,   ly:0   },
      { id:'cse',  tier:'std',   label:'',             pts:'340,224 416,212 436,272 368,308',   lx:0,   ly:0   },
    ],
    standMap: {
      ca:  { name:'Curva A',     pkg:'standard', desc:'North goal end — Category 1 at the legendary Maradona Stadium, Naples.' },
      cb:  { name:'Curva B',     pkg:'standard', desc:'South goal end — the home end. Incredible atmosphere at the Maradona.' },
      trl: { name:'Tribuna Lower',pkg:'standard', desc:'Main stand lower tier, halfway line. Central positions at the Maradona.' },
      trc: { name:'Tribuna Club', pkg:'standard',     desc:'Tribuna Club Level. 3-course dining, hosted bar, halfway line.' },
      trs: { name:'Tribuna Suite',pkg:'standard',    desc:'Private executive box, main stand. In-suite catering and Onera host.' },
      dl:  { name:'Distinti Lower',pkg:'standard',desc:'East stand lower tier, longside. Good central pitch views.' },
      du:  { name:'Distinti Upper',pkg:'standard',    desc:'East stand upper tier — Club Level with elevated full-pitch views.' },
    },
  },

  /* ─── STADIO OLIMPICO (ROMA) ─────────────────────────
     AS Roma (shared with Lazio) — 70,634. Athletic oval.
     Curva Nord (top, away end), Curva Sud (bottom, home)
     Tribuna Monte Mario (West, main), Tribuna Tevere (East) */
  rom: {
    name: 'Stadio Olimpico',
    sections: [
      { id:'cn',   tier:'std',   label:'CURVA NORD',   pts:'108,30 372,30 352,96 128,96',       lx:240, ly:57  },
      { id:'cs',   tier:'std',   label:'CURVA SUD',    pts:'128,224 352,224 372,310 108,310',   lx:240, ly:271 },
      { id:'trl',  tier:'std',   label:'WEST LOWER',   pts:'140,176 140,224 62,214 62,180',     lx:94,  ly:204 },
      { id:'trc',  tier:'std',  label:'WEST CLUB',    pts:'140,134 140,176 62,180 62,138',     lx:94,  ly:162 },
      { id:'trs',  tier:'std', label:'WEST SUITE',   pts:'140,96 140,134 62,138 62,100',      lx:94,  ly:120 },
      { id:'tel',  tier:'std',   label:'EAST LOWER',   pts:'340,162 340,224 418,212 418,176',   lx:381, ly:202 },
      { id:'teu',  tier:'std',  label:'EAST UPPER',   pts:'340,96 340,162 418,176 418,100',    lx:381, ly:140 },
      { id:'cnw',  tier:'std',   label:'',             pts:'62,100 140,96 108,30 38,64',        lx:0,   ly:0   },
      { id:'cne',  tier:'std',   label:'',             pts:'340,96 372,30 438,62 418,100',      lx:0,   ly:0   },
      { id:'csw',  tier:'std',   label:'',             pts:'62,214 108,310 36,282 38,248',      lx:0,   ly:0   },
      { id:'cse',  tier:'std',   label:'',             pts:'340,224 418,212 438,274 372,310',   lx:0,   ly:0   },
    ],
    standMap: {
      cn:  { name:'Curva Nord',         pkg:'standard', desc:'North goal end — Category 1 at the iconic Stadio Olimpico, Rome.' },
      cs:  { name:'Curva Sud',          pkg:'standard', desc:'South goal end — Roma\'s home end. Extraordinary atmosphere.' },
      trl: { name:'Tribuna Monte Mario Lower', pkg:'standard', desc:'Main stand lower tier, halfway line. Best sightlines at the Olimpico.' },
      trc: { name:'Tribuna Monte Mario Club',  pkg:'standard',     desc:'Club Level, main stand. 3-course dining, hosted bar, halfway line.' },
      trs: { name:'Tribuna Suite',      pkg:'standard',    desc:'Private executive box, main stand. In-suite catering and Onera host.' },
      tel: { name:'Tribuna Tevere Lower',pkg:'standard',desc:'East stand lower tier, longside. Good central views across the pitch.' },
      teu: { name:'Tribuna Tevere Upper',pkg:'standard',    desc:'East stand upper tier — Club Level with elevated full-pitch views.' },
    },
  },

  /* ─── GEWISS STADIUM ─────────────────────────────────
     Atalanta — 21,747. Intimate, cauldron atmosphere.
     Curva Nord (top), Curva Pisani (bottom/south)
     Tribuna (West, main), Distinti (East) */
  ata: {
    name: 'Gewiss Stadium',
    sections: [
      { id:'cn',   tier:'std',   label:'CURVA NORD',   pts:'128,42 352,42 338,96 142,96',       lx:240, ly:65  },
      { id:'cp',   tier:'std',   label:'CURVA SUD',    pts:'142,224 338,224 352,296 128,296',   lx:240, ly:265 },
      { id:'trl',  tier:'std',   label:'WEST LOWER',   pts:'140,170 140,224 72,218 72,182',     lx:99,  ly:204 },
      { id:'trc',  tier:'std',  label:'WEST CLUB',    pts:'140,128 140,170 72,182 72,136',     lx:99,  ly:162 },
      { id:'trs',  tier:'std', label:'WEST SUITE',   pts:'140,96 140,128 72,136 72,104',      lx:99,  ly:122 },
      { id:'dl',   tier:'std',   label:'EAST LOWER',   pts:'340,164 340,224 408,218 408,180',   lx:376, ly:204 },
      { id:'du',   tier:'std',  label:'EAST UPPER',   pts:'340,96 340,164 408,180 408,104',    lx:376, ly:144 },
      { id:'cnw',  tier:'std',   label:'',             pts:'72,104 140,96 128,42 50,72',        lx:0,   ly:0   },
      { id:'cne',  tier:'std',   label:'',             pts:'340,96 352,42 420,70 408,104',      lx:0,   ly:0   },
      { id:'csw',  tier:'std',   label:'',             pts:'72,218 128,296 48,272 50,250',      lx:0,   ly:0   },
      { id:'cse',  tier:'std',   label:'',             pts:'340,224 408,218 420,262 352,296',   lx:0,   ly:0   },
    ],
    standMap: {
      cn:  { name:'Curva Nord',    pkg:'standard', desc:'North goal end — Category 1 at the Gewiss Stadium, Bergamo. An electric cauldron.' },
      cp:  { name:'Curva Pisani',  pkg:'standard', desc:'South goal end — Atalanta\'s passionate home end. One of Italy\'s finest atmospheres.' },
      trl: { name:'Tribuna Lower', pkg:'standard', desc:'Main stand lower tier, halfway line. Central sightlines at the Gewiss.' },
      trc: { name:'Tribuna Club',  pkg:'standard',     desc:'Club Level. 3-course dining, hosted bar, halfway line.' },
      trs: { name:'Tribuna Suite', pkg:'standard',    desc:'Private executive box, main stand. In-suite catering and Onera host.' },
      dl:  { name:'Distinti Lower',pkg:'standard', desc:'East stand lower tier. Intimate views in a compact ground.' },
      du:  { name:'Distinti Upper',pkg:'standard',     desc:'East stand upper tier — Club Level with elevated pitch view.' },
    },
  },

  /* ─── STADE LOUIS II ─────────────────────────────────
     AS Monaco — 18,523. Compact principality stadium.
     Virage Nord (top), Virage Sud (bottom)
     Tribune (West, main), Pelouse (East) */
  mon: {
    name: 'Stade Louis II',
    sections: [
      { id:'vn',   tier:'std',   label:'VIRAGE NORD',  pts:'128,44 352,44 338,96 142,96',       lx:240, ly:66  },
      { id:'vs',   tier:'std',   label:'VIRAGE SUD',   pts:'142,224 338,224 352,294 128,294',   lx:240, ly:264 },
      { id:'tl',   tier:'std',   label:'WEST LOWER',   pts:'140,172 140,224 72,218 72,182',     lx:99,  ly:204 },
      { id:'tc',   tier:'std',  label:'WEST CLUB',    pts:'140,128 140,172 72,182 72,136',     lx:99,  ly:162 },
      { id:'ts',   tier:'std', label:'WEST SUITE',   pts:'140,96 140,128 72,136 72,104',      lx:99,  ly:122 },
      { id:'pl',   tier:'std',   label:'EAST LOWER',   pts:'340,172 340,224 408,218 408,182',   lx:376, ly:204 },
      { id:'pu',   tier:'std',  label:'EAST UPPER',   pts:'340,96 340,172 408,182 408,104',    lx:376, ly:144 },
      { id:'cnw',  tier:'std',   label:'',             pts:'72,104 140,96 128,44 50,74',        lx:0,   ly:0   },
      { id:'cne',  tier:'std',   label:'',             pts:'340,96 352,44 422,72 408,104',      lx:0,   ly:0   },
      { id:'csw',  tier:'std',   label:'',             pts:'72,218 128,294 48,268 50,250',      lx:0,   ly:0   },
      { id:'cse',  tier:'std',   label:'',             pts:'340,224 408,218 422,260 352,294',   lx:0,   ly:0   },
    ],
    standMap: {
      vn:  { name:'Virage Nord',  pkg:'standard', desc:'North goal end — Category 1 at the Stade Louis II, Monaco.' },
      vs:  { name:'Virage Sud',   pkg:'standard', desc:'South goal end — Category 1 in the Principality of Monaco.' },
      tl:  { name:'Tribune Lower',pkg:'standard', desc:'Main stand lower tier, halfway line. Exclusive positions at this unique venue.' },
      tc:  { name:'Tribune Club', pkg:'standard',     desc:'Club Level. 3-course dining, hosted bar, halfway line in Monaco.' },
      ts:  { name:'Tribune Suite',pkg:'standard',    desc:'Private executive box. The ultimate experience in the Principality of Monaco.' },
      pl:  { name:'Pelouse Lower',pkg:'standard', desc:'East stand lower tier, longside views.' },
      pu:  { name:'Pelouse Upper',pkg:'standard',     desc:'East stand upper tier — Club Level. Elevated panoramic views.' },
    },
  },

  /* ─── PHILIPS STADION ────────────────────────────────
     PSV Eindhoven — 35,000. Modern Dutch bowl.
     Noord (top), Zuid (bottom), West (main), Oost (East) */
  psv: {
    name: 'Philips Stadion',
    sections: [
      { id:'noord',tier:'std',   label:'NOORD END',    pts:'124,40 356,40 340,96 140,96',       lx:240, ly:64  },
      { id:'zuid', tier:'std',   label:'ZUID END',     pts:'140,224 340,224 356,298 124,298',   lx:240, ly:266 },
      { id:'wl',   tier:'std',   label:'WEST LOWER',   pts:'140,172 140,224 70,218 70,182',     lx:99,  ly:204 },
      { id:'wc',   tier:'std',  label:'WEST CLUB',    pts:'140,96 140,172 70,182 70,104',      lx:99,  ly:144 },
      { id:'ol',   tier:'std',   label:'EAST LOWER',   pts:'340,172 340,224 410,218 410,182',   lx:377, ly:204 },
      { id:'os',   tier:'std', label:'EAST SUITE',   pts:'340,96 340,172 410,182 410,104',    lx:377, ly:144 },
      { id:'cnw',  tier:'std',   label:'',             pts:'70,104 140,96 124,40 50,72',        lx:0,   ly:0   },
      { id:'cne',  tier:'std',   label:'',             pts:'340,96 356,40 424,70 410,104',      lx:0,   ly:0   },
      { id:'csw',  tier:'std',   label:'',             pts:'70,218 124,298 48,272 50,248',      lx:0,   ly:0   },
      { id:'cse',  tier:'std',   label:'',             pts:'340,224 410,218 424,262 356,298',   lx:0,   ly:0   },
    ],
    standMap: {
      noord: { name:'Noord End',  pkg:'standard', desc:'North goal end — Category 1 at the Philips Stadion, Eindhoven.' },
      zuid:  { name:'Zuid End',   pkg:'standard', desc:'South goal end — Category 1. PSV\'s home end at the Philips Stadion.' },
      wl:    { name:'West Lower', pkg:'standard', desc:'Main stand lower tier, halfway line. Central sightlines at Philips Stadion.' },
      wc:    { name:'West Club',  pkg:'standard',     desc:'Club Level. 3-course dining, hosted bar, halfway line.' },
      ol:    { name:'East Lower', pkg:'standard', desc:'East stand lower tier, longside. Good central views.' },
      os:    { name:'East Suite', pkg:'standard',    desc:'East stand executive box. In-suite catering and Onera host.' },
    },
  },

  /* ─── IBROX STADIUM ──────────────────────────────────
     Rangers — 50,817. Grand traditional ground.
     Broomloan (top, away/north), Govan (bottom/south, home)
     Main Stand (West), Sandy Jardine Stand (East) */
  ran: {
    name: 'Ibrox Stadium',
    sections: [
      { id:'brd',  tier:'std',   label:'BROOMLOAN',    pts:'126,40 354,40 340,96 140,96',       lx:240, ly:64  },
      { id:'gov',  tier:'std',   label:'GOVAN STAND',  pts:'140,224 340,224 354,298 126,298',   lx:240, ly:266 },
      { id:'msl',  tier:'std',   label:'MAIN LOWER',   pts:'140,172 140,224 70,216 70,180',     lx:98,  ly:204 },
      { id:'msc',  tier:'std',  label:'MAIN CLUB',    pts:'140,128 140,172 70,180 70,136',     lx:98,  ly:160 },
      { id:'mss',  tier:'std', label:'MAIN SUITE',   pts:'140,96 140,128 70,136 70,104',      lx:98,  ly:122 },
      { id:'sjl',  tier:'std',   label:'EAST LOWER',   pts:'340,166 340,224 410,216 410,180',   lx:377, ly:204 },
      { id:'sju',  tier:'std',  label:'EAST UPPER',   pts:'340,96 340,166 410,180 410,104',    lx:377, ly:144 },
      { id:'cnw',  tier:'std',   label:'',             pts:'70,104 140,96 126,40 48,72',        lx:0,   ly:0   },
      { id:'cne',  tier:'std',   label:'',             pts:'340,96 354,40 422,70 410,104',      lx:0,   ly:0   },
      { id:'csw',  tier:'std',   label:'',             pts:'70,216 126,298 46,272 48,250',      lx:0,   ly:0   },
      { id:'cse',  tier:'std',   label:'',             pts:'340,224 410,216 422,262 354,298',   lx:0,   ly:0   },
    ],
    standMap: {
      brd:  { name:'Broomloan Road Stand', pkg:'standard', desc:'North stand — Category A seat at the legendary Ibrox.' },
      gov:  { name:'Govan Stand',          pkg:'standard', desc:'South stand — Ibrox\'s traditional home end.' },
      msl:  { name:'Main Stand Lower',     pkg:'standard', desc:'Main stand lower tier, halfway line. Historic Ibrox at its finest.' },
      msc:  { name:'Main Stand Club',      pkg:'standard',     desc:'Club Level, main stand. 3-course dining, hosted bar, halfway line.' },
      mss:  { name:'Main Stand Suite',     pkg:'standard',    desc:'Private executive box. In-suite catering and Onera host at Ibrox.' },
      sjl:  { name:'Sandy Jardine Lower',  pkg:'standard', desc:'East stand lower tier. Good longside views at this iconic ground.' },
      sju:  { name:'Sandy Jardine Upper',  pkg:'standard',     desc:'East stand upper tier — Club Level with elevated full-pitch view.' },
    },
  },

  /* ─── ESTÁDIO JOSÉ ALVALADE ──────────────────────────
     Sporting CP — 50,095. Lisbon. Modern bowl.
     Norte (top), Sul (bottom), Este (East/main), Oeste (West) */
  scp: {
    name: 'Estádio José Alvalade',
    sections: [
      { id:'norte',tier:'std',   label:'NORTE',        pts:'126,40 354,40 340,96 140,96',       lx:240, ly:64  },
      { id:'sul',  tier:'std',   label:'SUL',          pts:'140,224 340,224 354,298 126,298',   lx:240, ly:266 },
      { id:'ol',   tier:'std',   label:'WEST LOWER',   pts:'140,170 140,224 70,216 70,180',     lx:98,  ly:204 },
      { id:'oc',   tier:'std',  label:'WEST CLUB',    pts:'140,128 140,170 70,180 70,136',     lx:98,  ly:162 },
      { id:'os',   tier:'std', label:'WEST SUITE',   pts:'140,96 140,128 70,136 70,104',      lx:98,  ly:122 },
      { id:'el',   tier:'std',   label:'EAST LOWER',   pts:'340,164 340,224 410,216 410,180',   lx:377, ly:204 },
      { id:'eu',   tier:'std',  label:'EAST UPPER',   pts:'340,96 340,164 410,180 410,104',    lx:377, ly:144 },
      { id:'cnw',  tier:'std',   label:'',             pts:'70,104 140,96 126,40 48,72',        lx:0,   ly:0   },
      { id:'cne',  tier:'std',   label:'',             pts:'340,96 354,40 422,70 410,104',      lx:0,   ly:0   },
      { id:'csw',  tier:'std',   label:'',             pts:'70,216 126,298 46,272 48,250',      lx:0,   ly:0   },
      { id:'cse',  tier:'std',   label:'',             pts:'340,224 410,216 422,262 354,298',   lx:0,   ly:0   },
    ],
    standMap: {
      norte: { name:'Norte',       pkg:'standard', desc:'North stand — Category 1 at Estádio José Alvalade, Lisbon.' },
      sul:   { name:'Sul',         pkg:'standard', desc:'South stand — Category 1. Sporting CP\'s home end.' },
      ol:    { name:'Oeste Lower', pkg:'standard', desc:'Main stand lower tier, halfway line. Best sightlines at Alvalade.' },
      oc:    { name:'Oeste Club',  pkg:'standard',     desc:'Club Level. 3-course dining, hosted bar, halfway line.' },
      os:    { name:'Oeste Suite', pkg:'standard',    desc:'Private executive box. In-suite catering and Onera host.' },
      el:    { name:'Este Lower',  pkg:'standard', desc:'East stand lower tier, longside. Good central views.' },
      eu:    { name:'Este Upper',  pkg:'standard',     desc:'East stand upper tier — Club Level. Elevated pitch view.' },
    },
  },

  /* ─── ESTÁDIO DA LUZ ─────────────────────────────────
     Benfica — 64,642. One of Europe's grandest bowls.
     Norte (top), Sul (bottom), Main Stand (West), East */
  ben: {
    name: 'Estádio da Luz',
    sections: [
      { id:'norte',tier:'std',   label:'NORTE',        pts:'110,32 370,32 350,96 130,96',       lx:240, ly:58  },
      { id:'sul',  tier:'std',   label:'SUL',          pts:'130,224 350,224 370,308 110,308',   lx:240, ly:270 },
      { id:'ml',   tier:'std',   label:'WEST LOWER',   pts:'140,176 140,224 64,214 64,180',     lx:95,  ly:204 },
      { id:'mc',   tier:'std',  label:'WEST CLUB',    pts:'140,134 140,176 64,180 64,138',     lx:95,  ly:162 },
      { id:'ms',   tier:'std', label:'WEST SUITE',   pts:'140,96 140,134 64,138 64,100',      lx:95,  ly:120 },
      { id:'el',   tier:'std',   label:'EAST LOWER',   pts:'340,162 340,224 416,212 416,178',   lx:380, ly:204 },
      { id:'eu',   tier:'std',  label:'EAST UPPER',   pts:'340,96 340,162 416,178 416,100',    lx:380, ly:140 },
      { id:'cnw',  tier:'std',   label:'',             pts:'64,100 140,96 110,32 40,64',        lx:0,   ly:0   },
      { id:'cne',  tier:'std',   label:'',             pts:'340,96 370,32 436,62 416,100',      lx:0,   ly:0   },
      { id:'csw',  tier:'std',   label:'',             pts:'64,214 110,308 38,280 40,248',      lx:0,   ly:0   },
      { id:'cse',  tier:'std',   label:'',             pts:'340,224 416,212 436,272 370,308',   lx:0,   ly:0   },
    ],
    standMap: {
      norte: { name:'Norte',       pkg:'standard', desc:'North stand — Category 1 at the iconic Estádio da Luz, Lisbon.' },
      sul:   { name:'Sul',         pkg:'standard', desc:'South stand — Category 1. Benfica\'s legendary home end.' },
      ml:    { name:'Main Lower',  pkg:'standard', desc:'Main stand lower tier, halfway line. Central sightlines at the Luz.' },
      mc:    { name:'Main Club',   pkg:'standard',     desc:'Club Level. 3-course dining, hosted bar, halfway line.' },
      ms:    { name:'Main Suite',  pkg:'standard',    desc:'Private executive box. In-suite catering and Onera host.' },
      el:    { name:'East Lower',  pkg:'standard', desc:'East stand lower tier. Good longside views at this grand arena.' },
      eu:    { name:'East Upper',  pkg:'standard',     desc:'East stand upper tier — Club Level. Elevated full-pitch view.' },
    },
  },

  /* ─── AL-AWWAL PARK ──────────────────────────────────
     Al Nassr — 25,000. Riyadh.
     Nord (top), Sud (bottom), West (main), East */
  aln: {
    name: 'Al-Awwal Park',
    sections: [
      { id:'nn',   tier:'std',   label:'NORTH END',    pts:'128,44 352,44 338,96 142,96',       lx:240, ly:66  },
      { id:'ss',   tier:'std',   label:'SOUTH END',    pts:'142,224 338,224 352,294 128,294',   lx:240, ly:263 },
      { id:'wl',   tier:'std',   label:'WEST LOWER',   pts:'140,170 140,224 74,218 74,182',     lx:100, ly:204 },
      { id:'wc',   tier:'std',  label:'WEST CLUB',    pts:'140,128 140,170 74,182 74,136',     lx:100, ly:162 },
      { id:'ws',   tier:'std', label:'WEST SUITE',   pts:'140,96 140,128 74,136 74,104',      lx:100, ly:122 },
      { id:'el',   tier:'std',   label:'EAST LOWER',   pts:'340,164 340,224 406,218 406,180',   lx:375, ly:204 },
      { id:'eu',   tier:'std',  label:'EAST UPPER',   pts:'340,96 340,164 406,180 406,104',    lx:375, ly:144 },
      { id:'cnw',  tier:'std',   label:'',             pts:'74,104 140,96 128,44 52,74',        lx:0,   ly:0   },
      { id:'cne',  tier:'std',   label:'',             pts:'340,96 352,44 418,72 406,104',      lx:0,   ly:0   },
      { id:'csw',  tier:'std',   label:'',             pts:'74,218 128,294 50,268 52,250',      lx:0,   ly:0   },
      { id:'cse',  tier:'std',   label:'',             pts:'340,224 406,218 418,260 352,294',   lx:0,   ly:0   },
    ],
    standMap: {
      nn:  { name:'North End',    pkg:'standard', desc:'North stand — Category 1 at Al-Awwal Park, Riyadh.' },
      ss:  { name:'South End',    pkg:'standard', desc:'South stand — Category 1. Al Nassr\'s passionate home end.' },
      wl:  { name:'West Lower',   pkg:'standard', desc:'Main stand lower tier, halfway line. Central positions at Al-Awwal Park.' },
      wc:  { name:'West Club',    pkg:'standard',     desc:'Club Level. 3-course dining, hosted bar, halfway line.' },
      ws:  { name:'West Suite',   pkg:'standard',    desc:'Private executive box. In-suite catering and Onera host in Riyadh.' },
      el:  { name:'East Lower',   pkg:'standard', desc:'East stand lower tier, longside. Good central views.' },
      eu:  { name:'East Upper',   pkg:'standard',     desc:'East stand upper tier — Club Level. Elevated full-pitch view.' },
    },
  },

  /* ─── KINGDOM ARENA ──────────────────────────────────
     Al Hilal — 60,000. Riyadh. Modern FIFA-standard venue.
     North (top), South (bottom), West (main), East */
  alh: {
    name: 'Kingdom Arena',
    sections: [
      { id:'nn',   tier:'std',   label:'NORTH END',    pts:'112,32 368,32 350,96 130,96',       lx:240, ly:58  },
      { id:'ss',   tier:'std',   label:'SOUTH END',    pts:'130,224 350,224 368,308 112,308',   lx:240, ly:270 },
      { id:'wl',   tier:'std',   label:'WEST LOWER',   pts:'140,176 140,224 64,214 64,180',     lx:95,  ly:204 },
      { id:'wc',   tier:'std',  label:'WEST CLUB',    pts:'140,134 140,176 64,180 64,138',     lx:95,  ly:162 },
      { id:'ws',   tier:'std', label:'WEST SUITE',   pts:'140,96 140,134 64,138 64,100',      lx:95,  ly:120 },
      { id:'el',   tier:'std',   label:'EAST LOWER',   pts:'340,162 340,224 416,212 416,178',   lx:380, ly:204 },
      { id:'eu',   tier:'std',  label:'EAST UPPER',   pts:'340,96 340,162 416,178 416,100',    lx:380, ly:140 },
      { id:'cnw',  tier:'std',   label:'',             pts:'64,100 140,96 112,32 40,64',        lx:0,   ly:0   },
      { id:'cne',  tier:'std',   label:'',             pts:'340,96 368,32 436,62 416,100',      lx:0,   ly:0   },
      { id:'csw',  tier:'std',   label:'',             pts:'64,214 112,308 38,280 40,248',      lx:0,   ly:0   },
      { id:'cse',  tier:'std',   label:'',             pts:'340,224 416,212 436,272 368,308',   lx:0,   ly:0   },
    ],
    standMap: {
      nn:  { name:'North End',    pkg:'standard', desc:'North stand — Category 1 at the Kingdom Arena, Riyadh.' },
      ss:  { name:'South End',    pkg:'standard', desc:'South stand — Category 1. Al Hilal\'s home end.' },
      wl:  { name:'West Lower',   pkg:'standard', desc:'Main stand lower tier, halfway line. Best sightlines at the Kingdom Arena.' },
      wc:  { name:'West Club',    pkg:'standard',     desc:'Club Level. 3-course dining, hosted bar, halfway line in Riyadh.' },
      ws:  { name:'West Suite',   pkg:'standard',    desc:'Private executive box. The premium Saudi Arabia hospitality experience.' },
      el:  { name:'East Lower',   pkg:'standard', desc:'East stand lower tier, longside. Good central pitch views.' },
      eu:  { name:'East Upper',   pkg:'standard',     desc:'East stand upper tier — Club Level. Elevated full-pitch view.' },
    },
  },

};

/* ── Pitch markings SVG snippet ─────────────────────── */
function _pitchSVG() {
  var c = STAD_COLORS;
  /* Pitch: x=140 y=96 w=200 h=128. Centre at (240,160) */
  return [
    /* Grass */
    '<rect x="140" y="96" width="200" height="128" fill="' + c.pitch + '"/>',
    /* Halfway line */
    '<line x1="240" y1="96" x2="240" y2="224" stroke="' + c.line + '" stroke-width="0.8"/>',
    /* Centre circle */
    '<circle cx="240" cy="160" r="20" fill="none" stroke="' + c.line + '" stroke-width="0.8"/>',
    '<circle cx="240" cy="160" r="1.5" fill="' + c.line + '"/>',
    /* Penalty areas */
    '<rect x="140" y="132" width="32" height="56" fill="none" stroke="' + c.line + '" stroke-width="0.8"/>',
    '<rect x="308" y="132" width="32" height="56" fill="none" stroke="' + c.line + '" stroke-width="0.8"/>',
    /* 6-yard boxes */
    '<rect x="140" y="145" width="12" height="30" fill="none" stroke="' + c.line + '" stroke-width="0.6"/>',
    '<rect x="328" y="145" width="12" height="30" fill="none" stroke="' + c.line + '" stroke-width="0.6"/>',
    /* Penalty spots */
    '<circle cx="163" cy="160" r="1.2" fill="' + c.line + '"/>',
    '<circle cx="317" cy="160" r="1.2" fill="' + c.line + '"/>',
    /* Pitch outline */
    '<rect x="140" y="96" width="200" height="128" fill="none" stroke="' + c.line + '" stroke-width="1"/>',
  ].join('');
}

/* ── Colour helpers ────────────────────────────────── */
function _fill(tier) { return STAD_COLORS.std; }
function _hov(tier)  { return STAD_COLORS.stdHov; }

/* ── Build one SVG stadium map ──────────────────────── */
function buildStadiumSVG(clubKey) {
  var def = STADIUM_DEFS[clubKey];
  if (!def) return '<p style="color:var(--muted);padding:20px;font-size:13px;">No map available.</p>';

  var c = STAD_COLORS;
  var parts = [
    '<svg id="stad-svg-' + clubKey + '" viewBox="0 0 480 320" style="width:100%;display:block;cursor:pointer;" xmlns="http://www.w3.org/2000/svg">',
    '<defs>',
    '<style>',
    '.ss { transition: fill 0.15s; }',
    '.ss:hover { opacity: 1 !important; }',
    '#stad-tip { pointer-events:none; }',
    '</style>',
    '</defs>',
    /* Background */
    '<rect width="480" height="320" fill="' + c.bg + '"/>',
    /* Bowl background */
    '<rect x="28" y="8" width="424" height="304" rx="8" fill="' + c.bowl + '"/>',
  ];

  /* Stand sections */
  def.sections.forEach(function(s) {
    var fill   = _fill(s.tier);
    var hover  = _hov(s.tier);
    var isCorner = s.id.startsWith('c') && s.label === '';

    parts.push(
      '<polygon class="ss" id="sec-' + s.id + '" data-tier="' + s.tier + '" data-id="' + s.id + '"' +
      ' points="' + s.pts + '"' +
      ' fill="' + fill + '"' +
      (isCorner ? ' opacity="0.55"' : '') +
      ' stroke="' + c.border + '" stroke-width="0.8"' +
      ' onmouseenter="stadHover(this,\'' + hover + '\')"' +
      ' onmouseleave="stadLeave(this)"' +
      ' onclick="stadClick(\'' + clubKey + '\',\'' + s.id + '\')"' +
      '/>'
    );
    /* Label */
    if (s.label) {
      parts.push(
        '<text x="' + s.lx + '" y="' + s.ly + '"' +
        ' text-anchor="middle" dominant-baseline="middle"' +
        ' font-family="JetBrains Mono,monospace" font-size="6.2" fill="' + c.label + '"' +
        ' letter-spacing="1.2" pointer-events="none">' + s.label + '</text>'
      );
    }
  });

  /* Pitch */
  parts.push(_pitchSVG());

  /* Onera watermark on pitch */
  parts.push(
    '<text x="240" y="160" text-anchor="middle" dominant-baseline="middle"' +
    ' font-family="JetBrains Mono,monospace" font-size="7" fill="rgba(255,255,255,0.18)"' +
    ' letter-spacing="2">ONERA HOSPITALITY</text>'
  );

  /* Tooltip layer (hidden by default) */
  parts.push(
    '<g id="stad-tip" style="display:none;">',
    '<rect id="stad-tip-bg" x="0" y="0" width="0" height="0" rx="3" fill="#0E1318" stroke="rgba(200,197,190,0.25)" stroke-width="0.8"/>',
    '<text id="stad-tip-txt" x="0" y="0" font-family="JetBrains Mono,monospace" font-size="8.5" fill="#F2EEE4" letter-spacing="0.5"></text>',
    '</g>',
  );

  parts.push('</svg>');
  return parts.join('');
}

/* ── Interaction handlers (called from inline SVG events) */
function stadHover(el, hoverFill) {
  el._origFill = el._origFill || el.getAttribute('fill');
  el.setAttribute('fill', hoverFill);
}
function stadLeave(el) {
  if (el._origFill) el.setAttribute('fill', el._origFill);
}

/* ── Click handler — shows info panel below the map ── */
function stadClick(clubKey, secId) {
  var def = STADIUM_DEFS[clubKey];
  if (!def) return;
  var info = def.standMap[secId];
  if (!info) return;

  /* Highlight the clicked section */
  document.querySelectorAll('#stad-svg-' + clubKey + ' .ss').forEach(function(el) {
    el.style.opacity = el.getAttribute('data-id') === secId ? '1' : '0.45';
  });

  /* Populate the info panel */
  var panel = document.getElementById('stad-section-panel');
  if (!panel) return;

  var tierLabel = 'Standard Seat';
  var tierColor = STAD_COLORS.stdHov;

  panel.style.display = 'flex';
  panel.innerHTML =
    '<div style="flex:1;min-width:0;">' +
      '<div style="font-family:var(--font-mono);font-size:9px;letter-spacing:.2em;text-transform:uppercase;color:' + tierColor + ';margin-bottom:4px;">' + tierLabel + '</div>' +
      '<div style="font-family:var(--font-display);font-size:16px;letter-spacing:.03em;text-transform:uppercase;margin-bottom:6px;">' + info.name + '</div>' +
      '<div style="font-size:12px;color:var(--muted);line-height:1.5;">' + info.desc + '</div>' +
    '</div>' +
    '<a href="#package-grid" style="flex-shrink:0;font-family:var(--font-mono);font-size:9px;letter-spacing:.18em;text-transform:uppercase;color:var(--accent);text-decoration:none;white-space:nowrap;padding-top:4px;" onclick="highlightPkg(\'standard\')">View package ↓</a>';
}

/* Scroll to and briefly highlight the matching package card */
function highlightPkg(pkgKey) {
  var el = document.getElementById('pkg-' + pkgKey);
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  el.style.outline = '2px solid #E8612E';
  setTimeout(function() { el.style.outline = ''; }, 1800);
}

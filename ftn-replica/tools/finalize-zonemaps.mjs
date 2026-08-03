/* Regenerate all 20 zonemap files with reviewed zone names.
   Zones are keyed by FILL HEX (stable across runs). Blocks whose id
   matches SKIP_RX or the per-stadium skip list are dropped (decor).
   Run: node ftn-replica/tools/finalize-zonemaps.mjs */
import { readFileSync, writeFileSync } from 'fs';
import { rgbToHex } from './lib-build.mjs';

/* compass ring quarters (olimpico) and the San Siro towers stay ON the
   map as non-selectable blocks in their original colours */
const SKIP_RX = /logo|stadium|football_club|^(parts|ball|text|Media|Guide|Stairs|Field|Decor|Pattern|Seat-Box|real|Tottenham|Manchester_United|InterMilan|ACMilan|Paloni_text|Right_Side|Central|Left_Side|NORTH_BANK|WEST|EAST_STAND|CLOCK_END|arsenal|white|Extra|UGI|Even|C-Odd|PSV_Eindhoven|Olympique_Lyon|_Bournemouth|bee)(-BG)?$|_empty$|^PRESS/i;
/* Illustrator autogen ids (g3825 etc.) are LOWERCASE — case-sensitive,
   or real blocks like Lille's G01–G24 get eaten */
const AUTOGEN_RX = /^g\d+(-BG)?$/;

/* key → { meta, zones: hex → [id, name, hidden?] } */
const S = {
  emirates: {
    /* League-fixture map (full oval, real Arsenal block numbers).
       East top, West bottom, North Bank left, Clock End right.
       Away = teal blocks 20-22 (Clock End corner). */
    meta: { name: 'Emirates Stadium', club: 'Arsenal', capacity: '60,704',
      standLabels: [
        { text: 'EAST STAND', side: 'top' }, { text: 'WEST STAND', side: 'bottom' },
        { text: 'NORTH BANK', side: 'left' }, { text: 'CLOCK END', side: 'right' },
      ] },
    /* block ids carry a tier suffix (_15-1) — show just the block number.
       FTN's premium areas have run-together ids ('DlamondClub' is FTN's
       own typo) — map them to their real display names; Directors Box
       wraps to two lines to fit its 45u-wide block */
    labelCode: "id => id.replace(/^_/, '').replace(/(-\\d+)+$/, '').replace(/^DlamondClub$/, 'Diamond Club').replace(/^DirectorsBox$/, 'Directors\\nBox').replace(/-/g, ' ')",
    fs: { 'DlamondClub': 8, 'DirectorsBox': 8 },
    zones: {
      '#0080FF': ['ss-lower', 'Shortside Lower Level'],
      '#FF8080': ['ls-lower', 'Longside Lower Level'],
      '#FF8040': ['ls-lower-central', 'Longside Lower Central'],
      '#408080': ['away', 'Away Section'],
      '#FF80FF': ['boxes', 'Executive Boxes'],
      '#008040': ['boxes-central', 'Executive Boxes Central'],
      '#804040': ['club', 'Club Level'],
      '#004080': ['ss-upper', 'Shortside Upper Level'],
      '#808040': ['ls-upper', 'Longside Upper Level'],
      '#8080FF': ['ls-upper-central', 'Longside Upper Central'],
      '#1C1C1C': ['vip', 'Diamond Club'],
    },
  },
  anfield: {
    /* Orientation (per live FTN map): Kenny Dalglish top, Main Stand
       bottom, Anfield Road left, THE KOP right (numbered blocks). */
    meta: { name: 'Anfield', club: 'Liverpool', capacity: '61,276',
      standLabels: [
        { text: 'SIR KENNY DALGLISH STAND', side: 'top' }, { text: 'MAIN STAND', side: 'bottom' },
        { text: 'ANFIELD ROAD STAND', side: 'left' }, { text: 'THE KOP', side: 'right' },
      ] },
    fs: { 'CE1-U': 7, 'CE9-U': 7, 'CE1-M': 7, 'CE9-M': 7 },
    /* curved-row blocks whose centroid drifts off the row line —
       align with their neighbours' label baseline */
    nudge: {
      'KG': [0, 18.9], 'KP': [0, 4.2], 'L6': [0, 12.2],
      'M2': [0, 16.3], 'M4': [0, 27.2], 'M8': [0, 11.7],
    },
    zones: {
      '#B18CFE': ['ls-lower', 'Longside Lower Level'],
      '#FF8647': ['ls-lower-central', 'Longside Lower Central'],
      '#000000': ['vip', 'Hospitality Suites'],
      '#9F9E9E': ['na', 'Restricted View', true],
      '#45A173': ['middle', 'Middle Tier'],
      '#FECB3E': ['ls-upper', 'Longside Upper Level'],
      '#74A7FE': ['ls-upper-central', 'Longside Upper Central'],
      '#D64646': ['kop', 'The Kop'],
      '#D58400': ['anfield-road', 'Anfield Road Lower'],
      '#00C7FC': ['away', 'Away Section'],
      '#CF2692': ['anfield-road-upper', 'Anfield Road Upper'],
      '#B3B3B3': ['na', 'Restricted View', true],
    },
  },
  etihad: {
    meta: { name: 'Etihad Stadium', club: 'Manchester City', capacity: '53,400',
      standLabels: [
        { text: 'EAST STAND', side: 'top' }, { text: 'COLIN BELL STAND', side: 'bottom' },
        { text: 'NORTH STAND', side: 'left' }, { text: 'SOUTH STAND', side: 'right' },
      ] },
    zones: {
      '#4545A1': ['l1', 'Level 1'],
      '#4770EB': ['l1-central', 'Level 1 Central'],
      '#A1A145': ['vip', 'Hospitality Lounges'],
      '#EB9147': ['l1-ends', 'Level 1 Ends'],
      '#EB4760': ['away', 'Away Section'],
      '#A67046': ['l2', 'Level 2'],
      '#428753': ['l2-ends', 'Level 2 Ends'],
      '#383838': ['boxes', 'Executive Boxes'],
      '#9947EB': ['l3', 'Level 3'],
      '#E877CE': ['l3-central', 'Level 3 Central'],
    },
    /* autoSurround under-computes the Etihad bowl (curved corner bboxes
       pinch the left edge to 387 vs the true 200) — void measured from
       the rendered inner block ring, so FTN's 713×483 pitch fits whole */
    surroundRect: { x1: 204, y1: 343, x2: 1007, y2: 916 },
  },
  oldtrafford: {
    meta: { name: 'Old Trafford', club: 'Manchester United', capacity: '74,197',
      standLabels: [
        { text: 'SIR ALEX FERGUSON STAND', side: 'top' }, { text: 'SIR BOBBY CHARLTON STAND', side: 'bottom' },
        { text: 'STRETFORD END', side: 'left' }, { text: 'EAST STAND', side: 'right' },
      ] },
    zones: {
      '#E75EAA': ['saf', 'Longside Lower'],
      '#A1A145': ['vip', 'Central Longside Lower'],
      '#090909': ['boxes', 'Executive Boxes'],
      '#070707': ['boxes', 'Executive Boxes'],
      '#66B34D': ['saf-upper', 'Sir Alex Ferguson Upper'],
      '#B18CFE': ['north-upper', 'North Stand Upper'],
      /* FTN's orange = the away section (East Stand upper tier +
         corner wedges) — confirmed against the club's own product,
         15 Jul 2026. Was mislabelled 'East Stand Upper'. */
      '#FF9300': ['away', 'Away Section'],
      '#4D4DB3': ['east', 'East Stand'],
      /* dark-green corner (E132/E230-232) is a premium home category,
         NOT a second away section */
      '#506B47': ['premium', 'East Stand Corner'],
      '#9F9E9E': ['vip', 'Central Longside Lower'],
      '#14A6D8': ['stretford', 'Stretford End (West)'],
      '#040404': ['boxes', 'Executive Boxes'],
    },
    /* L-shaped blocks notched by a black exec box — drop the label into
       the solid body so it clears the neighbouring block. N2406 sits on
       N2408's baseline, pulled left clear of N2405. S125 aligns with
       S124. N3403's label centres in the top part of its L. */
    /* S128 is the same L: body x879.87-918.87 / y822-927 with a foot out
       to x945.87 along the bottom. Its POLY vertex centroid (919.3, 889.7)
       lands ON the notch corner, so "S128" printed half outside the block,
       floating in the gap where FTN paints its grey stair decor. FTN
       centres the label in the solid body (899.4, 874.5) — verified against
       the live map's own glyph bboxes, 2 Aug 2026. */
    nudge: {
      'N2405': [4, 15], 'N2409': [-4, 15], 'N2406': [-26, 0],
      'S125': [0, 5.7], 'N3403': [-9.2, -29.7], 'S128': [-19.9, -15.2],
    },
    /* FTN paints N3403's green in a shared layer, not its id group —
       rebuild it spanning the gap between N3404 (ends 719.6) and N3402
       (starts 807.2), with a right-side arm down to y224 beside black
       N3413 (ends 790.9) — the mirror of N3406's left arm */
    synth: [{ id: 'N3403', poly: '719.6 104 807.2 104 807.2 224 790.9 224 790.9 166 719.6 166', fill: '#66B34D' }],
  },
  tottenham: {
    /* East top, West bottom, North left, SOUTH (White Wall) right.
       Dark blocks = not currently on sale (FTN colours by availability). */
    labelCode: "id => id.replace(/^_/, '').replace(/(-\\d+)+$/, '').replace(/-/g, ' ')",
    meta: { name: 'Tottenham Hotspur Stadium', club: 'Tottenham Hotspur', capacity: '62,850',
      standLabels: [
        { text: 'EAST STAND', side: 'top' }, { text: 'WEST STAND', side: 'bottom' },
        { text: 'NORTH STAND', side: 'left' }, { text: 'SOUTH STAND · WHITE WALL', side: 'right' },
      ] },
    zones: {
      '#303027': ['na', 'Not Available', true],
      '#956250': ['lounge', 'Longside Lower'],
      '#A1A145': ['vip', 'Central Longside Lower'],
      '#B967E4': ['l23', 'Level 2 & 3'],
      '#629550': ['white-wall', 'White Wall (South Stand)'],
      '#EE7AC5': ['ss-upper', 'North Stand Upper (Level 5)'],
      '#568FDE': ['l5', 'Longside Upper'],
      '#F09E0B': ['l5-central', 'Central Longside Upper'],
      '#F9F9F9': ['na', 'Not Available', true],
    },
    /* _101 is an L: a 17.3-wide strip (x572.57-589.88) with a short foot
       out to x599.57 along its bottom. lib-build has no vertex centroid for
       PATH shapes, so it fell back to the L's bbox centre (586.07) and sized
       the label off the 27-wide bbox — "101" rendered 18.2 wide from x577 to
       x595.2, spilling past the strip's 589.88 edge into empty space. FTN
       draws it 10.25 wide centred on the strip at 580.5 (live glyph bboxes,
       2 Aug 2026); fs 7 + dx -4.9 reproduces that. */
    fs: { '_101': 7 },
    nudge: { '_101': [-4.9, 0] },
  },
  bernabeu: {
    meta: { name: 'Santiago Bernabéu', club: 'Real Madrid', capacity: '78,297' },
    zones: {
      '#CCE5FF': ['cat1', 'Category 1 — Lower'],
      '#66B2FF': ['cat2', 'Category 2 — Lower'],
      '#0066CC': ['cat3', 'Category 3 — Lower Ends'],
      '#99CCFF': ['cat2-mid', 'Category 2 — Middle'],
      '#3399FF': ['cat3-mid', 'Category 3 — Middle'],
      '#0080FF': ['cat4', 'Category 4 — Upper'],
      '#00407E': ['cat4-lat', 'Category 4 — Upper Lateral'],
      '#004C99': ['cat4-ends', 'Category 4 — Upper Ends'],
      '#003366': ['cat4-top', 'Category 4 — Top'],
    },
  },
  campnou: {
    meta: { name: 'Spotify Camp Nou', club: 'FC Barcelona', capacity: '99,354' },
    /* autoSurround pinches here (long curved upper-tier bboxes span the
       bowl) — anchor the void to the captured FTN pitch bbox instead */
    surroundRect: { x1: 490, y1: 442, x2: 967, y2: 774 },
    zones: {
      '#990F7B': ['tier1', 'First Tier (Lateral)'],
      '#215AC0': ['tier2', 'Second Tier'],
      '#BD4B82': ['tier3', 'Third Tier'],
      '#FFB400': ['vip', 'VIP & Llotja'],
    },
  },
  metropolitano: {
    meta: { name: 'Riyadh Air Metropolitano', club: 'Atlético Madrid', capacity: '70,692' },
    zones: {
      '#E10000': ['cat1', 'Category 1'],
      '#FF0000': ['cat1-central', 'Category 1 Central'],
      '#B40000': ['cat2', 'Category 2'],
      '#9F9E9E': ['boxes', 'Boxes'],
      '#D20000': ['cat2-mid', 'Category 2 Middle'],
      '#960000': ['cat3', 'Category 3'],
      '#A50000': ['cat3-upper', 'Category 3 Upper'],
      '#C30000': ['cat3-central', 'Category 3 Upper Central'],
    },
  },
  allianz: {
    meta: { name: 'Allianz Arena', club: 'Bayern Munich', capacity: '75,024' },
    zones: {
      '#FA0000': ['l1', 'Lower Tier'],
      '#D20000': ['l1-b', 'Lower Tier Wings'],
      '#B40000': ['l1-c', 'Lower Tier Corners'],
      '#8A0000': ['l1-ends', 'Lower Tier Ends'],
      '#640000': ['l2-wings', 'Middle Tier Wings'],
      '#FFC300': ['vip', 'Middle Tier Premium'],
      '#780000': ['l3-b', 'Upper Tier Corners'],
      '#AA0000': ['l3-central', 'Upper Tier Central'],
      '#460000': ['l3', 'Upper Tier'],
    },
    /* autoSurround pinches the left edge (321 vs true 172), squashing
       the fallback pitch square — true interior measured from the
       rendered inner block ring (matches FTN's 413×291 pitch bbox) */
    surroundRect: { x1: 174, y1: 184, x2: 583, y2: 471 },
  },
  'signal-iduna': {
    /* ids carry a tier suffix (1-1, _20-1) — show just the section number */
    labelCode: "id => id.replace(/^_/, '').replace(/(-\\d+)+$/, '').replace(/-/g, ' ')",
    meta: { name: 'Signal Iduna Park', club: 'Borussia Dortmund', capacity: '81,365' },
    zones: {
      '#F0F000': ['l1', 'Lower Tier'],
      '#E1E100': ['l1-b', 'Lower Tier II'],
      '#A5A500': ['sudtribune', 'Südtribüne (Standing)'],
      '#818103': ['l2-ends', 'Upper Tier Ends'],
      '#C3C300': ['l1-corners', 'Lower Tier Corners'],
      '#D2D200': ['l1-central', 'Lower Tier Central'],
      '#B4B400': ['l2', 'Upper Tier'],
      '#969600': ['l2-b', 'Upper Tier II'],
      '#E6E6E6': ['press', 'Press', true],
    },
  },
  leipzig: {
    meta: { name: 'Red Bull Arena', club: 'RB Leipzig', capacity: '47,069' },
    zones: {
      '#FF0000': ['cat1', 'Category 1'],
      '#D22B2B': ['cat1-silver', 'Category 1 Silver'],
      '#800000': ['cat3', 'Category 3'],
      '#DC143C': ['cat1-platinum', 'Category 1 Platinum'],
      '#9A2A2A': ['cat2', 'Category 2'],
      '#4A0404': ['cat3-upper', 'Category 3 Upper'],
    },
  },
  parc: {
    meta: { name: 'Parc des Princes', club: 'Paris Saint-Germain', capacity: '47,929' },
    zones: {
      '#004C99': ['cat2', 'Category 2'],
      '#66B2FF': ['cat3', 'Category 3'],
      '#99CCFF': ['cat4', 'Category 4'],
      '#FFB400': ['vip', 'VIP Saint-Germain & Europe'],
      '#00407E': ['cat1', 'Category 1'],
      '#3399FF': ['cat3-corners', 'Category 3 Corners'],
      '#003366': ['cat1-central', 'Category 1 Central'],
      '#0066CC': ['cat2-corners', 'Category 2 Corners'],
      '#0073E2': ['cat2-upper', 'Category 2 Upper'],
    },
    /* autoSurround sits low and flat here (y 222→428 vs true 154→539)
       so the fallback pitch rendered short and off-centre — true
       interior measured from the rendered inner block ring */
    surroundRect: { x1: 152, y1: 156, x2: 745, y2: 536 },
    /* oval bowl ringed by pitchside front-row blocks (101-1…129-1
       drawn OVER the apron) — any rectangle either collides with the
       ring or leaves moats. FTN's capture is the real pitch: curved
       grass base + every marking at exact coords → draw it verbatim */
    pitchVerbatim: true,
  },
  juve: {
    meta: { name: 'Allianz Stadium', club: 'Juventus', capacity: '41,507' },
    zones: {
      '#F1ED51': ['cat2', 'Category 2'],
      '#FFB400': ['vip', 'VIP & 1897 Lounge'],
      '#A69F40': ['cat2-corners', 'Category 2 Corners'],
      '#67654A': ['cat2-upper', 'Category 2 Upper'],
      '#000000': ['away', 'Away Section'],
      '#DADC2F': ['cat1', 'Category 1'],
      '#E6E6E6': ['vip', 'VIP & 1897 Lounge'],
    },
  },
  'sansiro-milan': {
    meta: { name: 'San Siro', club: 'AC Milan', capacity: '75,817' },
    zones: {
      '#E60000': ['anello1', 'Primo Anello'],
      '#BE0000': ['anello1-c', 'Primo Anello Corners'],
      '#880101': ['anello2', 'Secondo Anello'],
      '#5A0000': ['anello2-lat', 'Secondo Anello Laterale'],
      '#960000': ['anello2-c', 'Secondo Anello Corners'],
      '#3C0000': ['anello3', 'Terzo Anello'],
      '#780000': ['anello3-lat', 'Terzo Anello Laterale'],
      '#AAAAAA': ['na', 'Not Available', true],
      '#E6E6E6': ['press', 'Press', true],
    },
  },
  'sansiro-inter': {
    meta: { name: 'San Siro', club: 'Inter Milan', capacity: '75,817' },
    zones: {
      '#99CCFF': ['anello1', 'Primo Anello'],
      '#3399FF': ['anello1-c', 'Primo Anello Corners'],
      '#0101E6': ['anello2', 'Secondo Anello'],
      '#0505BE': ['anello2-lat', 'Secondo Anello Laterale'],
      '#6666FF': ['anello2-c', 'Secondo Anello Corners'],
      '#000099': ['anello3', 'Terzo Anello'],
      '#0000FF': ['anello3-lat', 'Terzo Anello Laterale'],
      '#AAAAAA': ['na', 'Not Available', true],
    },
  },
  maradona: {
    meta: { name: 'Stadio Diego Armando Maradona', club: 'SSC Napoli', capacity: '54,726' },
    zones: {
      '#5FA0E0': ['tribuna', 'Tribuna'],
      '#BADBFD': ['distinti', 'Distinti'],
      '#3879B9': ['cat2', 'Category 2'],
      '#195591': ['cat2-upper', 'Category 2 Upper'],
      '#14395F': ['curve', 'Curve (Upper Ring)'],
    },
  },
  olimpico: {
    meta: { name: 'Stadio Olimpico', club: 'AS Roma', capacity: '72,698' },
    zones: {
      '#643232': ['distinti', 'Distinti'],
      '#461E1E': ['curva-sud', 'Curva Sud'],
      '#F8B401': ['monte-mario', 'Tribuna Monte Mario'],
      '#FF6450': ['tevere', 'Tribuna Tevere'],
      '#C84B41': ['tevere-lat', 'Tribuna Tevere Laterale'],
      '#8C3C3C': ['curva-nord', 'Curva Nord'],
      '#C84646': ['distinti-nord', 'Distinti Nord'],
    },
  },
  cruijff: {
    meta: { name: 'Johan Cruijff ArenA', club: 'AFC Ajax', capacity: '55,865' },
    zones: {
      '#545454': ['vip', 'MVP & Business Ring'],
      '#9947EB': ['ring2', 'Second Ring'],
      '#EB4747': ['ring2-ends', 'Second Ring Ends'],
      '#4770EB': ['ring3', 'Third Ring'],
      '#2D7C36': ['ring3-ends', 'Third Ring Ends'],
      '#EB7847': ['away', 'Away Section'],
    },
  },
  dragao: {
    meta: { name: 'Estádio do Dragão', club: 'FC Porto', capacity: '50,033' },
    zones: {
      '#006EFA': ['cat1', 'Category 1'],
      '#00E6FA': ['cat1-gold', 'Category 1 Gold'],
      '#00D2FA': ['cat1-silver', 'Category 1 Silver'],
      '#008CFA': ['cat2', 'Category 2'],
      '#00B4FA': ['cat2-central', 'Category 2 Central'],
    },
  },
  'celtic-park': {
    meta: { name: 'Celtic Park', club: 'Celtic', capacity: '60,411',
      standLabels: [
        { text: 'NORTH STAND', side: 'top' }, { text: 'MAIN STAND', side: 'bottom' },
        { text: 'JOCK STEIN STAND', side: 'left' }, { text: 'LISBON LIONS STAND', side: 'right' },
      ] },
    zones: {
      '#ED5DAC': ['ls-lower', 'Longside Lower (Main Stand)'],
      '#8080FF': ['ss-lower', 'Shortside Lower Level'],
      '#804040': ['away', 'Away Section'],
      '#959550': ['vip', 'Club & Executive'],
      '#008040': ['ss-upper', 'Shortside Upper Level'],
      '#FF8040': ['ls-upper', 'Longside Upper Level'],
    },
  },
  /* ── second wave (traced 14 Jul 2026) ── */
  philips: {
    meta: { name: 'Philips Stadion', club: 'PSV Eindhoven', capacity: '35,000' },
    /* the wrap-around Business block spans the whole map: its centroid
       label would sit mid-pitch (fs 7 + long label = suppressed) and it
       breaks autoSurround — anchor the void to FTN's captured green */
    fs: { 'PSV-BUSINESS': 7 },
    surroundRect: { x1: 307, y1: 313, x2: 1186, y2: 840 },
    zones: {
      '#5CA145': ['cat1', 'Category 1'],
      '#DE8220': ['cat2', 'Category 2'],
      '#845095': ['cat3', 'Category 3'],
      '#A1A145': ['vip', 'Hospitality'],
      '#D85E5E': ['away', 'Away Section'],
      /* the dark frame IS FTN's PSV Business category (giant wrap block) */
      '#4D4747': ['business', 'Business Seats'],
    },
  },
  groupama: {
    meta: { name: 'Groupama Stadium', club: 'Olympique Lyonnais', capacity: '59,186' },
    zones: {
      '#081F8B': ['cat1', 'Category 1'],
      '#021152': ['cat1-ends', 'Category 1 Ends'],
      '#0C28AF': ['cat2', 'Category 2'],
      '#1338E7': ['cat2-central', 'Category 2 Central'],
      '#506EFB': ['cat3', 'Category 3'],
      '#8FB6FB': ['cat4', 'Category 4'],
      '#FFB400': ['vip', 'VIP & Hospitality'],
      '#999999': ['na', 'Not Available', true],
      '#CE9B51': ['na', 'Not Available', true],
    },
  },
  luz: {
    /* ids carry a tier suffix (_27-3) — show just the block number */
    labelCode: "id => id.replace(/^_/, '').replace(/(-\\d+)+$/, '').replace(/-/g, ' ')",
    meta: { name: 'Estádio da Luz', club: 'SL Benfica', capacity: '64,642' },
    zones: {
      '#812120': ['cat1', 'Category 1'],
      '#5A1617': ['cat1-ends', 'Category 1 Ends'],
      '#CC3836': ['cat2-central', 'Category 2 Central'],
      '#D55F5F': ['cat2', 'Category 2'],
      '#EAADAD': ['cat3', 'Category 3'],
      '#0D0606': ['na', 'Not Available', true],
      '#000000': ['na', 'Not Available', true],
      '#231F20': ['na', 'Not Available', true],
    },
  },
  alvalade: {
    meta: { name: 'Estádio José Alvalade', club: 'Sporting CP', capacity: '50,095' },
    zones: {
      '#09BD60': ['cat1', 'Category 1'],
      '#33D581': ['cat1-central', 'Category 1 Central'],
      '#048442': ['cat2', 'Category 2'],
      '#298958': ['cat3', 'Category 3'],
      '#349A66': ['cat4', 'Category 4'],
      '#144D30': ['upper', 'Upper Tier'],
    },
  },
  ibrox: {
    /* ids carry their stand-group prefix (GR-GR1, ENC-SW5) — FTN shows
       just the block code, so keep the last dash segment */
    labelCode: "id => id.replace(/^_/, '').split('-').pop().replace(/_/g, ' ')",
    meta: { name: 'Ibrox Stadium', club: 'Rangers', capacity: '50,817' },
    zones: {
      '#409FBF': ['cat1', 'Category 1'],
      '#D88B18': ['cat2', 'Category 2'],
      '#66B34D': ['cat3', 'Category 3'],
      '#BFBF40': ['vip', 'Club Deck & Hospitality'],
      '#BF80D3': ['boxes', 'Executive Boxes'],
      '#B34D4D': ['away', 'Away Section'],
      '#029547': ['na', 'Not Available', true],
      '#1A1D1E': ['na', 'Not Available', true],
    },
  },
  'pierre-mauroy': {
    /* FTN shows the grey PRESS box top-centre — keep it (na fill) */
    keep: ['PRESS'],
    meta: { name: 'Stade Pierre-Mauroy', club: 'Lille OSC', capacity: '50,186' },
    zones: {
      '#810707': ['cat1', 'Category 1'],
      '#C52626': ['cat2', 'Category 2'],
      '#F18888': ['cat3', 'Category 3'],
      '#24216A': ['away', 'Away Section'],
      '#999999': ['na', 'Not Available', true],
    },
  },
  'louis-ii': {
    /* FTN labels blocks by their letter only (LATERALES_E → E) and
       paints the whole horseshoe interior green with the stand names
       on the grass — pitchVerbatim reproduces that green exactly */
    labelCode: "id => id.replace(/^_/, '').split('_').pop().replace(/-/g, ' ')",
    pitchVerbatim: true,
    /* FTN letters the big wedges LARGE */
    fs: {
      'SECONDE_E': 34, 'SECONDE_F': 34, 'LATERALES_E': 28, 'LATERALES_F': 28,
      'CENTRALES_E': 28, 'CENTRALES_F': 28, 'POPULAIRES_G': 34, 'POPULAIRES_H': 34,
      'PESAGES_C': 34, 'PESAGES_D': 34, 'SECONDES_A': 24, 'SECONDE_B': 24,
      'HONNEUR_A': 16, 'HONNEUR_B': 16, 'HONNEUR_A2': 24, 'HONNEUR_B2': 24,
      'VIP_B1': 16, 'PRESSE': 14,
    },
    meta: { name: 'Stade Louis II', club: 'AS Monaco', capacity: '18,523',
      standLabels: [
        { text: 'PREMIÈRES', side: 'top' }, { text: 'HONNEURS', side: 'bottom' },
        { text: 'PESAGES', side: 'left' }, { text: 'POPULAIRES', side: 'right' },
      ] },
    zones: {
      '#7D0505': ['cat1-ends', 'Category 1 Ends'],
      '#AC0A0A': ['cat1', 'Category 1'],
      '#EE2828': ['cat2-central', 'Category 2 Central'],
      '#FD5C5C': ['cat2', 'Category 2'],
      '#FF9F9F': ['cat3', 'Category 3'],
      '#D9AA01': ['vip', 'VIP & Hospitality'],
      '#979797': ['na', 'Not Available', true],
    },
  },
  gewiss: {
    meta: { name: 'Gewiss Stadium', club: 'Atalanta', capacity: '24,950' },
    zones: {
      '#47476B': ['cat1', 'Category 1'],
      '#5151C7': ['cat2', 'Category 2'],
      '#8686F1': ['cat3', 'Category 3'],
    },
  },
  /* ── fourth wave (14 Jul 2026) — full Premier League + Wembley ── */
  stjames: {
    /* FTN paints this map via zone classes over PATTERN fills — zone by
       id and let the renderer colour pattern blocks by zone */
    labelCode: "id => id.replace(/^_/, '').replace(/_+$/, '').replace(/_\d+$/, '').replace(/-/g, ' ')",
    meta: { name: "St James' Park", club: 'Newcastle United', capacity: '52,305',
      standLabels: [
        { text: 'WEST', side: 'top' }, { text: 'EAST', side: 'bottom' },
        { text: 'SOUTH', side: 'left' }, { text: 'NORTH', side: 'right' },
      ] },
    zones: {
      '#FF80FF': ['lower', 'Lower Tiers'],
      '#F1960C': ['south', 'South Stand'],
      '#8080C0': ['l7', 'Level 7'],
      '#0080C0': ['l7-corner', 'Level 7 Corner'],
      '#808040': ['l1', 'Level 1'],
      '#332929': ['boxes', 'Boxes & Suites'],
      '#008040': ['l7-north', 'Level 7 North'],
      '#FFCC00': ['na', 'Not Available', true],
      '#231F20': ['na', 'Not Available', true],
    },
    zoneIds: [
      ['^_?0?LL?7', 'l7', 'Level 7'],
      ['^_?0?(L2(SB|[M-S])$)', 'lower', 'Lower Tiers'],
      ['^_?0?(LL?[24]|L3)', 'boxes', 'Boxes & Suites'],
      ['^_?0?L1[A-I]', 'l1', 'Level 1'],
      ['^_?0?L6', 'lower', 'Lower Tiers'],
      ['^_?0?[A-V]( |_|$)', 'lower', 'Lower Tiers'],
    ],
  },
  mkm: {
    meta: { name: 'MKM Stadium', club: 'Hull City', capacity: '25,400' },
    zones: {
      '#A747EB': ['cat1', 'Category 1'],
      '#EB9147': ['cat2', 'Category 2'],
      '#428A3D': ['cat3', 'Category 3'],
      '#4770EB': ['cat4', 'Category 4'],
    },
  },
  portman: {
    meta: { name: 'Portman Road', club: 'Ipswich Town', capacity: '30,056' },
    zones: {
      '#994DB3': ['cat1', 'Category 1'],
      '#40BF80': ['cat2', 'Category 2'],
      '#4D4DB3': ['cat3', 'Category 3'],
      '#959550': ['vip', 'Hospitality'],
      '#FF0000': ['away', 'Away Section'],
      '#1A1717': ['na', 'Not Available', true],
      '#CCCCCC': ['na', 'Not Available', true],
      '#E40520': ['na', 'Not Available', true],
    },
  },
  elland: {
    meta: { name: 'Elland Road', club: 'Leeds United', capacity: '37,645' },
    zones: {
      '#BE8530': ['cat1', 'Category 1'],
      '#754785': ['cat2', 'Category 2'],
      '#3556CC': ['cat3', 'Category 3'],
      '#5C7A52': ['cat4', 'Category 4'],
      '#858547': ['vip', 'Hospitality'],
      '#7A5C52': ['boxes', 'Executive Boxes'],
      '#292D2E': ['na', 'Not Available', true],
      '#0060A8': ['na', 'Not Available', true],
    },
  },
  light: {
    meta: { name: 'Stadium of Light', club: 'Sunderland', capacity: '49,000' },
    zones: {
      '#858547': ['cat1', 'Category 1'],
      '#D2911C': ['cat2', 'Category 2'],
      '#70527A': ['cat3', 'Category 3'],
      '#506B47': ['cat4', 'Category 4'],
      '#EB47A9': ['premium', 'Premium Seats'],
      '#392B2B': ['boxes', 'Executive Boxes'],
    },
  },
  vitality: {
    pitchVerbatim: true,
    meta: { name: 'Vitality Stadium', club: 'AFC Bournemouth', capacity: '11,307' },
    zones: {
      '#4770EB': ['cat1', 'Category 1'],
      '#9947EB': ['cat2', 'Category 2'],
      '#237537': ['away', 'Away Section'],
      '#FFCC00': ['na', 'Not Available', true],
      '#0066CC': ['na', 'Not Available', true],
      '#33CC33': ['na', 'Not Available', true],
      '#FF9933': ['na', 'Not Available', true],
    },
  },
  gtech: {
    /* block ids carry a _text suffix (E217_texxt is FTN's own typo) */
    labelCode: "id => id.replace(/^_/, '').replace(/_texx?t$/, '').replace(/-/g, ' ')",
    pitchVerbatim: true,
    meta: { name: 'Gtech Community Stadium', club: 'Brentford', capacity: '17,250' },
    zones: {
      '#FFFFFF': ['cat1', 'Category 1'],
      '#140E0C': ['na', 'Not Available', true],
    },
  },
  selhurst: {
    meta: { name: 'Selhurst Park', club: 'Crystal Palace', capacity: '25,486' },
    zones: {
      '#754785': ['cat1', 'Category 1'],
      '#BC308A': ['cat2', 'Category 2'],
      '#474785': ['cat3', 'Category 3'],
      '#BA7739': ['vip', 'Hospitality'],
      '#858547': ['vip', 'Hospitality'],
      '#40343A': ['boxes', 'Executive Boxes'],
      '#A1CD50': ['away', 'Away Section'],
    },
  },
  wembley: {
    meta: { name: 'Wembley Stadium', club: 'England', capacity: '90,000',
      standLabels: [] },
    zones: {
      '#FF0000': ['l1', 'Level 1'],
      '#FF8040': ['l1-corners', 'Level 1 Corners'],
      '#FF8080': ['l1-ends', 'Level 1 Ends'],
      '#008040': ['l2', 'Level 2'],
      '#808040': ['club', 'Club Wembley'],
      '#804040': ['boxes', 'Boxes'],
      '#0080FF': ['l5', 'Level 5'],
      '#8080FF': ['l5-b', 'Level 5 II'],
      '#408080': ['l5-ends', 'Level 5 Ends'],
      '#F78F1E': ['na', 'Not Available', true],
      '#0F7BC0': ['na', 'Not Available', true],
    },
  },
  'villa-park': {
    /* L3's group has label glyphs but no outline shape — rebuild from
       its captured bbox in the L2/L4 column (same olive fill) */
    synth: [{ id: 'L3', rect: [785.6, 204.4, 170.9, 84.6], fill: '#808040' }],
    meta: { name: 'Villa Park', club: 'Aston Villa', capacity: '42,918' },
    zones: {
      '#FF8080': ['cat1', 'Category 1'],
      '#008040': ['cat2', 'Category 2'],
      '#808040': ['vip', 'Hospitality'],
      '#8080FF': ['cat3', 'Category 3'],
      '#0080FF': ['cat4', 'Category 4'],
      '#FF8040': ['na', 'Not Available', true],
      '#FFCC00': ['na', 'Not Available', true],
    },
  },
  everton: {
    meta: { name: 'Hill Dickinson Stadium', club: 'Everton', capacity: '52,888' },
    zones: {
      '#629550': ['cat1', 'Category 1'],
      '#9947EB': ['cat2', 'Category 2'],
      '#4770EB': ['cat3', 'Category 3'],
      '#EB4791': ['premium', 'Premium Seats'],
      '#EB9E47': ['away', 'Away Section'],
      '#463737': ['na', 'Not Available', true],
      '#001C71': ['na', 'Not Available', true],
    },
  },
  craven: {
    meta: { name: 'Craven Cottage', club: 'Fulham', capacity: '29,589' },
    zones: {
      '#9F40BF': ['cat1', 'Category 1'],
      '#4770EB': ['cat2', 'Category 2'],
      '#EA1EA9': ['cat3', 'Category 3'],
      '#858547': ['vip', 'Riverside Hospitality'],
      '#EB8647': ['cat4', 'Category 4'],
      '#458AA1': ['away', 'Away Section'],
      '#383838': ['boxes', 'Executive Boxes'],
      '#649955': ['na', 'Not Available', true],
    },
  },
  amex: {
    meta: { name: 'Amex Stadium', club: 'Brighton & Hove Albion', capacity: '31,876' },
    zones: {
      '#546DB6': ['cat1', 'Category 1'],
      '#DF5FB4': ['cat2', 'Category 2'],
      '#9962CF': ['cat3', 'Category 3'],
      '#0E5520': ['away', 'Away Section'],
      '#383838': ['na', 'Not Available', true],
      '#005AA9': ['na', 'Not Available', true],
      '#F2F2F2': ['na', 'Not Available', true],
    },
  },
  'city-ground': {
    /* FTN draws this map at a slight angle — verbatim keeps the skew.
       Q/R/S/T (and the tall T/V blocks) span two segments and FTN
       labels BOTH halves — mirror that with extraLabels + nudges */
    pitchVerbatim: true,
    nudge: { 'Q': [-75, 0], 'R': [-79, 0], 'S': [-80, 0], 'T': [-78, 0], 'T5': [0, -40], 'T1': [0, -46], 'T6': [0, -46], 'T10': [0, -39], 'V1': [0, -50] },
    extraLabels: { 'Q': [833, 219], 'R': [1149, 219], 'S': [1480, 219], 'T': [1795, 219], 'T5': [279, 373], 'T1': [152, 922], 'T6': [392, 922], 'T10': [491, 370], 'V1': [2198, 508] },
    meta: { name: 'City Ground', club: 'Nottingham Forest', capacity: '30,404' },
    zones: {
      '#578547': ['cat1', 'Category 1'],
      '#DB9B28': ['cat2', 'Category 2'],
      '#A1A145': ['vip', 'Hospitality'],
      '#70527A': ['cat3', 'Category 3'],
      '#955050': ['boxes', 'Executive Boxes'],
      '#433333': ['na', 'Not Available', true],
      '#C8102E': ['na', 'Not Available', true],
    },
  },
  cbs: {
    meta: { name: 'Coventry Building Society Arena', club: 'Coventry City', capacity: '32,609' },
    zones: {
      '#4763EB': ['cat1', 'Category 1'],
      '#368149': ['cat2', 'Category 2'],
      '#EB4747': ['away', 'Away Section'],
      '#383838': ['na', 'Not Available', true],
      '#FCFCFC': ['na', 'Not Available', true],
    },
  },
  /* fifth wave (3 Aug 2026) — Como, first-ever European qualification.
     New FTN map format (data-ftn-seating-map, no svg-pan-zoom viewport) —
     extracted from a locally saved page, not a live scrape. Real Como
     stand names (Curva/Tribuna Coperta/Tribuna d'Onore/Distinti Parterre)
     confirm FTN's own two visible prices: north stand (Tribuna Coperta,
     block 1) at 90 EUR, south stand+Tribuna d'Onore at 150 EUR. */
  sinigaglia: {
    meta: { name: 'Stadio Giuseppe Sinigaglia', club: 'Como 1907', capacity: '13,602' },
    zones: {
      '#458AA1': ['cat1', 'Category 1'],  /* Tribuna Coperta (north) — 90 EUR on FTN */
      '#477585': ['cat2', 'Category 2'],  /* Curva x2 + east-side boxes */
      '#409FBF': ['cat3', 'Category 3'],  /* Distinti Parterre + Tribuna d'Onore + south stand — 150 EUR on FTN */
    },
  },
};

const PRICE = { /* guide from-prices by zone flavour, replica listings only */
  default: 250, vip: 340, boxes: 460, premium: 300, away: null, press: null, na: null,
};

/* Away-supporter blocks per ground. FTN marks away only on some maps
   (stamford/etihad/anfield/juve/cruijff/celtic already carry it via
   fills); the rest are placed on the documented away areas — flagged
   to the user as best-effort approximations. */
const AWAY = {
  /* emirates: away comes from its teal fill (blocks 20-22) */
  /* oldtrafford: away comes from its orange fill (#FF9300 — E33x upper
     tier + NE/NW corner wedges); E134-6/E237-8 were a wrong guess */
  /* tottenham: away = blocks 114-118 only — the -BG entries are the
     visible red block shapes, the -2 entries their number labels.
     414-417 were a wrong guess (they're west-side na/ss-upper blocks). */
  tottenham:       ['_114-2', '_115-2', '_116-2', '_117-2', '_118-2',
                    '_114-BG', '_115-BG', '_116-BG', '_117-BG', '_118-BG'],
  bernabeu:        ['_617', '_618'],
  campnou:         ['_439', '_440', '_441'],
  metropolitano:   ['_505', '_505B', '_506', '_506B'],
  allianz:         ['_341', '_342', '_343', '_344', '_345'],
  'signal-iduna':  ['_65-1', '_66-1', '_67-1', '_68-1'],
  leipzig:         ['_32-1', '_32-2', '_33', '_34', '_35'],
  parc:            ['_422', '_423', '_426', '_429'],
  maradona:        ['A16', 'A17', 'A18', 'A19'],
  olimpico:        ['_50B', '_50AS', '_50AD', '_51B', '_51AS', '_51AD'],
  'sansiro-milan': ['_355', '_356', '_357', '_358'],
  'sansiro-inter': ['_355', '_356', '_357', '_358'],
  dragao:          ['_22', '_23', '_24'],
  /* PL away sections read from FTN's own map (15 Jul 2026): where FTN
     colours a distinct away cluster we use those exact blocks; where the
     captured fixture had no away tickets (no marking) we use the real
     away end. */
  mkm:             ['_N6', '_N7', '_NSW7', '_N8', '_EN', '_E0', '_E1', '_E2'],  /* FTN blue SE corner */
  selhurst:        ['East_R', 'East_S', 'East_T'],                              /* FTN orange corner */
  'city-ground':   ['W', 'X1', 'X2', 'Y1'],                                     /* FTN maroon Bridgford */
  gtech:           ['E218-BG', 'E117-BG', 'E116-BG', 'E216-BG', 'E217-BG',      /* FTN blue NE corner */
                    'E218_text', 'E117_text', 'E116_text', 'E216_text', 'E217_texxt'],
  elland:          ['SE1', 'SE2', 'SE3'],          /* real away — SE corner 'cheese wedge' */
  /* read off fixtures that DO list an Away Section (FTN's map colours
     are static per stadium — one fixed colour per category): Newcastle
     v Man Utd, Villa v Liverpool, Sunderland v Arsenal */
  stjames:         ['L7H', 'L7J', 'L7K', 'L7L', 'L7M',                          /* FTN green Leazes L7 */
                    'LL7H', 'LL7J', 'LL7K', 'LL7L', 'LL7M'],
  'villa-park':    ['P9', 'P10', 'P11', 'RR'],                                  /* FTN blue corner */
  light:           ['P24', 'P25', 'P26', 'P27', 'P28', 'P29', 'P30', 'P31',     /* FTN pink corner */
                    'P32', 'P33', 'P34', 'P35', 'P36', 'P37', 'P38'],
};

for (const [key, cfg] of Object.entries(S)) {
  const data = JSON.parse(readFileSync(`ftn-replica/data/${key}-blocks.json`, 'utf8'));
  const zonesOut = [];  /* ordered unique */
  const zById = {};     /* blockId → zoneId */
  const skip = [];
  let priceStep = 0;

  const awayIds = AWAY[key] || [];
  for (const b of data.blocks) {
    const id = b.id.replace(/^_0/, '');
    if ((SKIP_RX.test(id) || AUTOGEN_RX.test(id)) && !(cfg.keep || []).includes(id)) { skip.push(id); continue; }
    if (!b.shapes.length) { if (!(cfg.synth || []).some(sb => sb.id === id)) skip.push(id); continue; }
    /* null/pattern fills → na (kept on the map as neutral blocks) */
    const hex = (b.fill && !String(b.fill).startsWith('url')) ? rgbToHex(b.fill) : '#__NA__';
    /* away override beats fill grouping */
    let z = awayIds.includes(id) ? ['away', 'Away Section'] : cfg.zones[hex];
    /* pattern-filled maps (St James') carry no usable fill — zone by id */
    if (!z && cfg.zoneIds) {
      for (const zr of cfg.zoneIds) { if (new RegExp(zr[0]).test(id)) { z = [zr[1], zr[2]]; break; } }
    }
    /* unknown or white fills stay ON the map as neutral blocks —
       no gaps in the bowl */
    z = z || ['na', 'Not Available', true];
    const [zid, zname, hidden] = z;
    if (!zonesOut.find(x => x.id === zid)) {
      const base = zid === 'away' ? null
        : PRICE[zid.split('-')[0]] !== undefined ? PRICE[zid.split('-')[0]] : PRICE.default + (priceStep++ * 14);
      zonesOut.push({ id: zid, name: zname, from: (hidden || base === null) ? null : base.toFixed(2), hidden: !!hidden });
    }
    zById[id] = zid;
  }

  /* synthesized blocks (see cfg.synth) join the zone of their fill */
  for (const sb of cfg.synth || []) {
    const z = cfg.zones[sb.fill.toUpperCase()] || ['na', 'Not Available', true];
    zById[sb.id] = z[0];
  }

  const listings = zonesOut.filter(z => z.from).map(z =>
    `    { zone: '${z.id}', price: ${z.from}, notes: ['Up To 2 Seats Together', 'Adult Tickets', 'Clear View'] },`);

  const byIdLines = Object.entries(zById).map(([id, zid]) => `  '${id}': '${zid}',`);

  const out = `/* ${cfg.meta.name} zone mapping — finalized from FTN fill groups (${new Date().toISOString().slice(0, 10)}) */

const byId = {
${byIdLines.join('\n')}
};

export default {
  varName: '${key.toUpperCase().replace(/-/g, '_')}',
  meta: ${JSON.stringify(cfg.meta)},
  skip: ${JSON.stringify(skip)},
  zoneOf: id => byId[id],
  label: ${cfg.labelCode || "id => id.replace(/^_/, '').replace(/-/g, ' ')"},
  rotate: () => 0,
  fs: ${JSON.stringify(cfg.fs || {})},
  nudge: ${JSON.stringify(cfg.nudge || {})},
  surroundRect: ${JSON.stringify(cfg.surroundRect || null)},
  extraLabels: ${JSON.stringify(cfg.extraLabels || null)},
  pitchRect: ${JSON.stringify(cfg.pitchRect || null)},
  pitchVerbatim: ${JSON.stringify(cfg.pitchVerbatim || false)},
  synth: ${JSON.stringify(cfg.synth || null)},
  zones: [
${zonesOut.map(z => `    { id: '${z.id}', name: '${z.name}', from: ${z.from ? `'${z.from}'` : 'null'}${z.hidden ? ', hidden: true' : ''} },`).join('\n')}
  ],
  listings: [
${listings.join('\n')}
  ],
};
`;
  writeFileSync(`ftn-replica/tools/zonemap-${key}.mjs`, out);
  console.log(`[ok] ${key}: ${zonesOut.length} zones, ${Object.keys(zById).length} blocks, skipped ${skip.length}`);
}

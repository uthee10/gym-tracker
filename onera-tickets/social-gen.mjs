/**
 * ONERA HOSPITALITY — Social Media Content Generator
 *
 * Reads fixture data, finds upcoming matches, and generates
 * ready-to-schedule Instagram/LinkedIn captions.
 *
 * Usage:  node social-gen.mjs
 * Output: social-schedule.md  (copy-paste into Buffer / Later / Meta Business Suite)
 *
 * To add Claude API auto-generation: set ANTHROPIC_API_KEY in your environment
 * and uncomment the generateWithClaude() calls below.
 */

import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

/* ── CONFIG ─────────────────────────────────────────────── */
const SITE_URL    = 'https://onera.co.uk';
const WA_NUMBER   = '447901332218';
const DAYS_AHEAD  = 120;   // how far forward to look for fixtures
const POSTS_MAX   = 30;    // max posts to generate per run

/* ── FIXTURE DATA — mirrors js/data.js and js/intl-data.js ─ */

const FIXTURE_DATES = {
  /* ARSENAL */
  'fix-ars-cov': { date: '2026-08-21', kickoff: '20:00', home: 'Arsenal',   away: 'Coventry City',    comp: 'Premier League', venue: 'Emirates Stadium',       marquee: false },
  'fix-ars-che': { date: '2026-09-05', kickoff: '15:00', home: 'Arsenal',   away: 'Chelsea',          comp: 'Premier League', venue: 'Emirates Stadium',       marquee: true  },
  'fix-ars-mci': { date: '2026-11-28', kickoff: '15:00', home: 'Arsenal',   away: 'Man City',         comp: 'Premier League', venue: 'Emirates Stadium',       marquee: true  },
  'fix-ars-mnu': { date: '2026-12-19', kickoff: '15:00', home: 'Arsenal',   away: 'Man United',       comp: 'Premier League', venue: 'Emirates Stadium',       marquee: true  },
  'fix-ars-lfc': { date: '2027-02-06', kickoff: '15:00', home: 'Arsenal',   away: 'Liverpool',        comp: 'Premier League', venue: 'Emirates Stadium',       marquee: true  },
  'fix-ars-tot': { date: '2027-05-01', kickoff: '15:00', home: 'Arsenal',   away: 'Tottenham',        comp: 'Premier League', venue: 'Emirates Stadium',       marquee: true  },
  /* CHELSEA */
  'fix-che-tot': { date: '2026-10-24', kickoff: '15:00', home: 'Chelsea',   away: 'Tottenham',        comp: 'Premier League', venue: 'Stamford Bridge',        marquee: true  },
  'fix-che-lfc': { date: '2026-12-05', kickoff: '15:00', home: 'Chelsea',   away: 'Liverpool',        comp: 'Premier League', venue: 'Stamford Bridge',        marquee: true  },
  'fix-che-mci': { date: '2027-04-24', kickoff: '15:00', home: 'Chelsea',   away: 'Man City',         comp: 'Premier League', venue: 'Stamford Bridge',        marquee: true  },
  /* LIVERPOOL */
  'fix-lfc-mci': { date: '2026-10-10', kickoff: '15:00', home: 'Liverpool', away: 'Man City',         comp: 'Premier League', venue: 'Anfield',                marquee: true  },
  'fix-lfc-ars': { date: '2026-10-31', kickoff: '15:00', home: 'Liverpool', away: 'Arsenal',          comp: 'Premier League', venue: 'Anfield',                marquee: true  },
  'fix-lfc-mnu': { date: '2026-11-21', kickoff: '15:00', home: 'Liverpool', away: 'Man United',       comp: 'Premier League', venue: 'Anfield',                marquee: true  },
  'fix-lfc-tot': { date: '2026-12-19', kickoff: '15:00', home: 'Liverpool', away: 'Tottenham',        comp: 'Premier League', venue: 'Anfield',                marquee: true  },
  /* MAN CITY */
  'fix-mci-che': { date: '2026-12-12', kickoff: '15:00', home: 'Man City',  away: 'Chelsea',          comp: 'Premier League', venue: 'Etihad Stadium',         marquee: true  },
  'fix-mci-tot': { date: '2027-01-02', kickoff: '15:00', home: 'Man City',  away: 'Tottenham',        comp: 'Premier League', venue: 'Etihad Stadium',         marquee: true  },
  'fix-mci-ars': { date: '2027-01-30', kickoff: '15:00', home: 'Man City',  away: 'Arsenal',          comp: 'Premier League', venue: 'Etihad Stadium',         marquee: true  },
  'fix-mci-lfc': { date: '2027-05-08', kickoff: '15:00', home: 'Man City',  away: 'Liverpool',        comp: 'Premier League', venue: 'Etihad Stadium',         marquee: true  },
  /* MAN UTD */
  'fix-mnu-mci': { date: '2026-09-12', kickoff: '15:00', home: 'Man United','away': 'Man City',       comp: 'Premier League', venue: 'Old Trafford',           marquee: true  },
  'fix-mnu-lfc': { date: '2027-01-23', kickoff: '15:00', home: 'Man United', away: 'Liverpool',       comp: 'Premier League', venue: 'Old Trafford',           marquee: true  },
  'fix-mnu-ars': { date: '2027-02-27', kickoff: '15:00', home: 'Man United', away: 'Arsenal',         comp: 'Premier League', venue: 'Old Trafford',           marquee: true  },
  /* TOTTENHAM */
  'fix-tot-ars': { date: '2026-12-05', kickoff: '15:00', home: 'Tottenham', away: 'Arsenal',          comp: 'Premier League', venue: 'Tottenham Hotspur Stadium', marquee: true },
  /* INTERNATIONAL — UCL / UEL marquees */
  'intl-rma-la1-1': { date: '2026-10-25', kickoff: '21:00', home: 'Real Madrid',    away: 'FC Barcelona',      comp: 'La Liga',           venue: 'Santiago Bernabéu', marquee: true  },
  'intl-bay-bun-1':  { date: '2026-11-01', kickoff: '18:30', home: 'Bayern Munich',  away: 'Borussia Dortmund', comp: 'Bundesliga',         venue: 'Allianz Arena',     marquee: true  },
  'intl-mil-sa-1':   { date: '2026-11-08', kickoff: '20:45', home: 'AC Milan',       away: 'Inter Milan',       comp: 'Serie A',            venue: 'San Siro',          marquee: true  },
  'intl-cel-spl-1':  { date: '2026-09-27', kickoff: '12:30', home: 'Celtic',         away: 'Rangers',           comp: 'Scottish Premiership', venue: 'Celtic Park',     marquee: true  },
  'intl-psg-l1-2':   { date: '2026-11-29', kickoff: '21:00', home: 'PSG',            away: 'Monaco',            comp: 'Ligue 1',            venue: 'Parc des Princes',  marquee: false },
  'intl-bar-la1-1':  { date: '2027-04-25', kickoff: '21:00', home: 'Barcelona',      away: 'Real Madrid',       comp: 'La Liga',            venue: 'Camp Nou',          marquee: true  },
  'intl-bvb-bun-1':  { date: '2026-11-08', kickoff: '18:30', home: 'Dortmund',       away: 'Bayern Munich',     comp: 'Bundesliga',         venue: 'Signal Iduna Park', marquee: true  },
};

/* ── HASHTAG SETS ────────────────────────────────────────── */
const TAGS = {
  'Premier League': '#PremierLeague #EPL #FootballHospitality #VIPFootball #MatchdayExperience',
  'La Liga':        '#LaLiga #ElClasico #FootballHospitality #VIPFootball #SpanishFootball',
  'Bundesliga':     '#Bundesliga #GermanFootball #FootballHospitality #VIPFootball #DerKlassiker',
  'Serie A':        '#SerieA #ItalianFootball #FootballHospitality #VIPFootball #DerbyDellaMadonnina',
  'Ligue 1':        '#Ligue1 #PSG #FootballHospitality #VIPFootball #FrenchFootball',
  'Scottish Premiership': '#ScottishPrem #OldFirm #FootballHospitality #VIPFootball #Celtic #Rangers',
  'default':        '#FootballHospitality #VIPTickets #PremiumSeats #MatchdayExperience',
};
const ONERA_TAGS = '#OneraHospitality #HospitalityTickets #CorporateHospitality #FootballLounge #NamedHost';

/* ── POST TEMPLATES ──────────────────────────────────────── */
function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

function daysUntil(dateStr) {
  const now = new Date();
  const match = new Date(dateStr);
  return Math.ceil((match - now) / (1000 * 60 * 60 * 24));
}

function pickTemplate(fixture, id) {
  const days  = daysUntil(fixture.date);
  const tags  = (TAGS[fixture.comp] || TAGS['default']) + ' ' + ONERA_TAGS;
  const waUrl = `https://wa.me/${WA_NUMBER}?text=Hi%20Onera%2C%20I%27d%20like%20to%20enquire%20about%20${encodeURIComponent(fixture.home + ' v ' + fixture.away)}`;

  // Announcement post (60–120 days out)
  if (days >= 60) {
    return {
      type: 'Announcement',
      caption: `📅 ${fixture.home} v ${fixture.away} — ${formatDate(fixture.date)}

${fixture.venue}. One of the ${fixture.comp}'s most anticipated fixtures.

We have standard seats, club-level hospitality and executive suites available. Named host throughout, all prices include VAT.

Travel agencies and corporate groups: enquire for a group invoice and block allocation.

DM us or WhatsApp the link in bio to check availability. ⬆️

${tags}`,
      suggestPost: daysBeforeMatch(fixture.date, 60),
      image: `Stadium interior — ${fixture.venue} or hospitality lounge`,
    };
  }

  // Countdown post (21–59 days out)
  if (days >= 21) {
    return {
      type: 'Countdown',
      caption: `${days} days. ${fixture.home} v ${fixture.away}.

${fixture.venue} · ${fixture.comp} · ${formatDate(fixture.date)}

A few packages remain. Named host, no hidden fees, payment arranged on confirmation.

Enquire via the link in bio or WhatsApp us directly. ⬆️

${tags}`,
      suggestPost: daysBeforeMatch(fixture.date, 21),
      image: `Pitch view from hospitality area or matchday lounge`,
    };
  }

  // Last call post (7–20 days out)
  if (days >= 7) {
    return {
      type: 'Last call',
      caption: `Last availability — ${fixture.home} v ${fixture.away}

${formatDate(fixture.date)} · ${fixture.venue}

Standard seats and club-level packages. Host confirmed, seats together for groups.

Message us today. We reply within the hour.

${tags}`,
      suggestPost: daysBeforeMatch(fixture.date, 7),
      image: `Fan crowd shot or match atmosphere`,
    };
  }

  // Matchday post (0–6 days out)
  return {
    type: 'Matchday',
    caption: `It's matchday. ${fixture.home} v ${fixture.away} — ${fixture.venue}.

If you're joining us today, your host will be in contact. Enjoy every minute.

Looking for the next one? Browse upcoming fixtures at onera.co.uk or WhatsApp us.

${tags}`,
    suggestPost: fixture.date,
    image: `Team crest / stadium exterior on matchday`,
  };
}

function daysBeforeMatch(dateStr, daysBefore) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() - daysBefore);
  return d.toISOString().split('T')[0];
}

/* ── GENERATE SCHEDULE ───────────────────────────────────── */
const today = new Date();
const cutoff = new Date();
cutoff.setDate(cutoff.getDate() + DAYS_AHEAD);

const upcoming = Object.entries(FIXTURE_DATES)
  .filter(([, f]) => {
    if (!f.date) return false;
    const d = new Date(f.date);
    return d >= today && d <= cutoff;
  })
  .sort(([, a], [, b]) => new Date(a.date) - new Date(b.date))
  .slice(0, POSTS_MAX);

let md = `# Onera Hospitality — Social Media Schedule
Generated: ${today.toLocaleDateString('en-GB')}
Fixtures in next ${DAYS_AHEAD} days: ${upcoming.length}

---

> **How to use this file**
> 1. Copy each post into Buffer (buffer.com) or Meta Business Suite
> 2. Set the suggested post date shown under each caption
> 3. For the image: use a licensed stock photo from Unsplash/Pexels or a stadium shot
> 4. Add your Instagram Story version (same caption, cropped 9:16)
> 5. Repeat weekly — re-run \`node social-gen.mjs\` to get fresh posts

---

`;

upcoming.forEach(([id, fixture], i) => {
  const post = pickTemplate(fixture, id);
  md += `## Post ${i + 1} of ${upcoming.length} — ${post.type.toUpperCase()}
**Match:** ${fixture.home} v ${fixture.away}
**Date:** ${formatDate(fixture.date)} · ${fixture.kickoff}
**Competition:** ${fixture.comp} · ${fixture.venue}
**Post on:** ${post.suggestPost}
**Suggested image:** ${post.image}

\`\`\`
${post.caption}
\`\`\`

---

`;
});

/* ── BONUS: EVERGREEN POSTS ─────────────────────────────── */
md += `---

## EVERGREEN POSTS (no specific fixture — rotate monthly)

### Corporate / Travel Agency targeting

\`\`\`
We work with travel agencies, tour operators and concierge services who need a reliable hospitality partner.

Group bookings · One invoice · Named host throughout · Seats confirmed together

Premier League, La Liga, Bundesliga, Serie A, UCL and more — all in GBP, all from one place.

DM us or WhatsApp via the link in bio.

#CorporateHospitality #TravelAgency #FootballHospitality #GroupBookings #OneraHospitality
\`\`\`

---

### Process / How it works

\`\`\`
How Onera works:

1. Browse fixtures at onera.co.uk
2. WhatsApp or email your chosen match and package
3. We confirm availability and pricing — usually within the hour
4. Proceed on your terms — payment by bank transfer or card

No upfront payment before availability is confirmed. Named host from booking to full time.

#FootballHospitality #VIPTickets #HowItWorks #OneraHospitality
\`\`\`

---

### Trust / No hidden fees

\`\`\`
What's included when you book with Onera:

✓ Match ticket in your chosen section
✓ Section confirmed before matchday
✓ Named host on WhatsApp throughout
✓ All prices include VAT — no booking fees, no surprises

Premier League, UCL, La Liga and 15+ competitions covered.

enquiries → hosts@onera.co.uk or WhatsApp via link in bio

#FootballHospitality #NoHiddenFees #VIPMatchday #OneraHospitality
\`\`\`

---

## CLAUDE AI PROMPT — Generate a new caption instantly

If you want Claude to write a bespoke caption, copy this prompt:

\`\`\`
You are the social media voice for Onera Hospitality — a premium football hospitality broker
targeting travel agencies and corporate clients. The brand is dark, minimal, premium (not
flashy). No fake urgency. No emojis except 1-2 max. Clean, confident tone.

Write an Instagram post for: [FIXTURE] on [DATE] at [VENUE] ([COMPETITION]).
Include: named host, all-inclusive pricing, WhatsApp enquiry, relevant hashtags.
Max 150 words.
\`\`\`

---

*Re-run \`node social-gen.mjs\` each week to get an updated schedule*
`;

const outPath = join(__dirname, 'social-schedule.md');
writeFileSync(outPath, md, 'utf8');
console.log(`\n✓ social-schedule.md written — ${upcoming.length} posts + evergreen content`);
console.log(`  Open: ${outPath}\n`);

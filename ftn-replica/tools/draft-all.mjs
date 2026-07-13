/* Draft zonemaps for every extracted stadium (except stamford, hand-written). */
import { execFileSync } from 'child_process';

const STADIUMS = [
  ['emirates',      'Emirates Stadium', 'Arsenal', '60,704'],
  ['anfield',       'Anfield', 'Liverpool', '61,276'],
  ['etihad',        'Etihad Stadium', 'Manchester City', '53,400'],
  ['oldtrafford',   'Old Trafford', 'Manchester United', '74,197'],
  ['tottenham',     'Tottenham Hotspur Stadium', 'Tottenham Hotspur', '62,850'],
  ['bernabeu',      'Santiago Bernabéu', 'Real Madrid', '78,297'],
  ['campnou',       'Spotify Camp Nou', 'FC Barcelona', '99,354'],
  ['metropolitano', 'Riyadh Air Metropolitano', 'Atlético Madrid', '70,692'],
  ['allianz',       'Allianz Arena', 'Bayern Munich', '75,024'],
  ['signal-iduna',  'Signal Iduna Park', 'Borussia Dortmund', '81,365'],
  ['leipzig',       'Red Bull Arena', 'RB Leipzig', '47,069'],
  ['parc',          'Parc des Princes', 'Paris Saint-Germain', '47,929'],
  ['juve',          'Allianz Stadium', 'Juventus', '41,507'],
  ['sansiro-milan', 'San Siro', 'AC Milan', '75,817'],
  ['sansiro-inter', 'San Siro', 'Inter Milan', '75,817'],
  ['maradona',      'Stadio Diego Armando Maradona', 'SSC Napoli', '54,726'],
  ['olimpico',      'Stadio Olimpico', 'AS Roma', '72,698'],
  ['cruijff',       'Johan Cruijff ArenA', 'AFC Ajax', '55,865'],
  ['dragao',        'Estádio do Dragão', 'FC Porto', '50,033'],
  ['celtic-park',   'Celtic Park', 'Celtic', '60,411'],
];

for (const [key, name, club, cap] of STADIUMS) {
  try {
    execFileSync('node', ['ftn-replica/tools/draft-zonemap.mjs',
      `ftn-replica/data/${key}-blocks.json`, key, name, club, cap], { stdio: 'inherit' });
  } catch (e) { console.error(`[${key}] draft failed:`, e.message.split('\n')[0]); }
}

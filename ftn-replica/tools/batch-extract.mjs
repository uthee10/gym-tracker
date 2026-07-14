/* Batch-extract every Onera ground from FTN. Tries team-slug
   candidates until one yields a map. Run from repo root:
   node ftn-replica/tools/batch-extract.mjs [onlyKey] */
import { execFileSync } from 'child_process';
import { existsSync } from 'fs';

const CLUBS = [
  { key: 'emirates',     slugs: ['arsenal'],                              home: 'arsenal' },
  { key: 'anfield',      slugs: ['liverpool'],                            home: 'liverpool' },
  { key: 'etihad',       slugs: ['manchester-city'],                      home: 'manchester-city' },
  { key: 'oldtrafford',  slugs: ['manchester-united'],                    home: 'manchester-united' },
  { key: 'tottenham',    slugs: ['tottenham-hotspur', 'tottenham'],       home: 'tottenham' },
  { key: 'bernabeu',     slugs: ['real-madrid'],                          home: 'real-madrid' },
  { key: 'campnou',      slugs: ['fc-barcelona', 'barcelona'],            home: 'barcelona' },
  { key: 'metropolitano',slugs: ['atletico-de-madrid', 'atletico-madrid'],home: 'atletico' },
  { key: 'allianz',      slugs: ['bayern-munich', 'bayern-munchen'],      home: 'bayern' },
  { key: 'signal-iduna', slugs: ['borussia-dortmund'],                    home: 'dortmund' },
  { key: 'leipzig',      slugs: ['rb-leipzig'],                           home: 'leipzig' },
  { key: 'parc',         slugs: ['paris-saint-germain'],                  home: 'paris' },
  { key: 'juve',         slugs: ['juventus'],                             home: 'juventus' },
  { key: 'sansiro-milan',slugs: ['ac-milan'],                             home: 'ac-milan' },
  { key: 'sansiro-inter',slugs: ['inter-milan', 'inter'],                 home: 'inter' },
  { key: 'maradona',     slugs: ['ssc-napoli', 'napoli'],                 home: 'napoli' },
  { key: 'olimpico',     slugs: ['as-roma', 'roma'],                      home: 'roma' },
  { key: 'cruijff',      slugs: ['afc-ajax', 'ajax'],                     home: 'ajax' },
  { key: 'dragao',       slugs: ['fc-porto', 'porto'],                    home: 'porto' },
  { key: 'celtic-park',  slugs: ['celtic', 'celtic-fc'],                  home: 'celtic' },
  /* second wave (14 Jul 2026) — clubs added to Onera after the first trace */
  { key: 'philips',      slugs: ['psv-eindhoven', 'psv'],                 home: 'psv' },
  { key: 'groupama',     slugs: ['olympique-lyonnais', 'lyon'],           home: 'lyon' },
  { key: 'luz',          slugs: ['benfica', 'sl-benfica'],                home: 'benfica' },
  { key: 'alvalade',     slugs: ['sporting-cp', 'sporting-lisbon'],       home: 'sporting' },
  { key: 'ibrox',        slugs: ['rangers', 'glasgow-rangers'],           home: 'rangers' },
  { key: 'pierre-mauroy',slugs: ['lille-osc', 'losc-lille', 'lille'],     home: 'lille' },
  { key: 'louis-ii',     slugs: ['as-monaco', 'monaco'],                  home: 'monaco' },
  { key: 'gewiss',       slugs: ['atalanta', 'atalanta-bc'],              home: 'atalanta' },
  /* third wave (14 Jul 2026) — full Premier League + Wembley */
  { key: 'stjames',      slugs: ['newcastle-united', 'newcastle'],        home: 'newcastle' },
  { key: 'villa-park',   slugs: ['aston-villa'],                          home: 'aston-villa' },
  { key: 'vitality',     slugs: ['afc-bournemouth', 'bournemouth'],       home: 'bournemouth' },
  { key: 'gtech',        slugs: ['brentford', 'brentford-fc'],            home: 'brentford' },
  { key: 'amex',         slugs: ['brighton-hove-albion', 'brighton'],     home: 'brighton' },
  { key: 'selhurst',     slugs: ['crystal-palace'],                       home: 'crystal-palace' },
  { key: 'everton',      slugs: ['everton', 'everton-fc'],                home: 'everton' },
  { key: 'craven',       slugs: ['fulham', 'fulham-fc'],                  home: 'fulham' },
  { key: 'mkm',          slugs: ['hull-city', 'hull'],                    home: 'hull' },
  { key: 'portman',      slugs: ['ipswich-town', 'ipswich'],              home: 'ipswich' },
  { key: 'elland',       slugs: ['leeds-united', 'leeds'],                home: 'leeds' },
  { key: 'city-ground',  slugs: ['nottingham-forest'],                    home: 'nottingham' },
  { key: 'light',        slugs: ['sunderland', 'sunderland-afc'],         home: 'sunderland' },
  { key: 'cbs',          slugs: ['coventry-city', 'coventry'],            home: 'coventry' },
];

const only = process.argv[2];
const failed = [];
for (const c of CLUBS) {
  if (only && c.key !== only) continue;
  const out = `ftn-replica/data/${c.key}-blocks.json`;
  const shot = `ftn-replica/data/${c.key}-real.png`;
  if (existsSync(out) && !only) { console.log(`[skip] ${c.key} (exists)`); continue; }
  let ok = false;
  for (const slug of c.slugs) {
    try {
      console.log(`\n=== ${c.key} ← /${slug}`);
      execFileSync('node', ['ftn-replica/tools/extract-ftn-blocks.mjs',
        `https://www.footballticketnet.com/${slug}`, out, shot, c.home], { stdio: 'inherit', timeout: 180000 });
      ok = true; break;
    } catch (e) { console.log(`  slug ${slug} failed: ${e.message.split('\n')[0]}`); }
  }
  if (!ok) failed.push(c.key);
}
console.log('\nDONE. Failed:', failed.length ? failed.join(', ') : 'none');

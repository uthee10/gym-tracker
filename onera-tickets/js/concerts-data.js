/* ═══════════════════════════════════════════════════════
   ONERA — Concert & Tour Data (new worldwide artists)
   Rendered dynamically into #artist-roster-extra on
   browse-concerts.html. Existing artists stay inline HTML.
   Regions: 'uk' | 'usa' | 'europe' | 'asia' | 'americas' | 'oceania'
   Genres:  'pop' | 'hiphop' | 'rnb' | 'rock' | 'edm'
═══════════════════════════════════════════════════════ */
var CONCERTS_DATA = [
  {
    id: 'kendrick-lamar-2026',
    name: 'Kendrick Lamar',
    genre: 'hiphop',
    genreLabel: 'Hip-Hop · Stadium',
    tourName: 'Grand National Tour',
    regions: ['usa','americas'],
    dateCount: 18,
    desc: 'Following the most culturally significant rap beef in a generation, Kendrick Lamar brings the Grand National Tour to stadiums across North America and South America. Every date sold out in minutes. We source floor, GA, and VIP packages for all dates.',
    dates: [
      { date: '19 Jun 2026', venue: 'SoFi Stadium', city: 'Los Angeles, CA', region: 'usa' },
      { date: '20 Jun 2026', venue: 'SoFi Stadium', city: 'Los Angeles, CA', region: 'usa' },
      { date: '27 Jun 2026', venue: 'MetLife Stadium', city: 'East Rutherford, NJ', region: 'usa' },
      { date: '4 Jul 2026',  venue: 'AT&T Stadium', city: 'Arlington, TX', region: 'usa' },
      { date: '11 Jul 2026', venue: 'Rogers Centre', city: 'Toronto, Canada', region: 'americas' },
      { date: '18 Jul 2026', venue: 'United Center', city: 'Chicago, IL', region: 'usa' },
      { date: '1 Aug 2026',  venue: 'Estadio Monumental', city: 'Buenos Aires, Argentina', region: 'americas' },
    ]
  },
  {
    id: 'drake-2026',
    name: 'Drake',
    genre: 'hiphop',
    genreLabel: 'Hip-Hop · Arena',
    tourName: 'It\'s All a Blur Tour — Chapter 2',
    regions: ['usa','americas','uk'],
    dateCount: 20,
    desc: 'Drake\'s return to the road — arena and stadium shows across North America and a UK run. One of the biggest hip-hop live acts in the world. We source floor, lower bowl, and full VIP hospitality packages.',
    dates: [
      { date: '5 Jul 2026',  venue: 'Scotiabank Arena', city: 'Toronto, Canada', region: 'americas' },
      { date: '12 Jul 2026', venue: 'Madison Square Garden', city: 'New York, NY', region: 'usa' },
      { date: '19 Jul 2026', venue: 'United Center', city: 'Chicago, IL', region: 'usa' },
      { date: '26 Jul 2026', venue: 'Crypto.com Arena', city: 'Los Angeles, CA', region: 'usa' },
      { date: '8 Aug 2026',  venue: 'The O2 Arena', city: 'London, England', region: 'uk' },
      { date: '9 Aug 2026',  venue: 'The O2 Arena', city: 'London, England', region: 'uk' },
    ]
  },
  {
    id: 'billie-eilish-2026',
    name: 'Billie Eilish',
    genre: 'pop',
    genreLabel: 'Pop · Arena',
    tourName: 'HIT ME HARD AND SOFT Tour',
    regions: ['uk','europe','usa'],
    dateCount: 14,
    desc: 'Billie Eilish\'s arena world tour — intimate, atmospheric, and sold out everywhere. Stark production, stunning sound design. We source standard seats and VIP packages across all remaining UK, European and US dates.',
    dates: [
      { date: '3 Jul 2026',  venue: 'The O2 Arena', city: 'London, England', region: 'uk' },
      { date: '4 Jul 2026',  venue: 'The O2 Arena', city: 'London, England', region: 'uk' },
      { date: '10 Jul 2026', venue: 'Ziggo Dome', city: 'Amsterdam, Netherlands', region: 'europe' },
      { date: '17 Jul 2026', venue: 'Barclays Center', city: 'New York, NY', region: 'usa' },
      { date: '24 Jul 2026', venue: 'Kia Forum', city: 'Los Angeles, CA', region: 'usa' },
    ]
  },
  {
    id: 'the-weeknd-2026',
    name: 'The Weeknd',
    genre: 'rnb',
    genreLabel: 'R&B · Stadium',
    tourName: 'After Hours Til Dawn — Stadium Tour',
    regions: ['usa','europe','asia'],
    dateCount: 24,
    desc: 'The Weeknd\'s stadium world tour — dark, cinematic productions in the world\'s biggest venues. North America, Europe, and Asia dates. Floor, seated, and full VIP hospitality available for every date.',
    dates: [
      { date: '20 Jun 2026', venue: 'MetLife Stadium', city: 'East Rutherford, NJ', region: 'usa' },
      { date: '27 Jun 2026', venue: 'AT&T Stadium', city: 'Arlington, TX', region: 'usa' },
      { date: '11 Jul 2026', venue: 'Johan Cruyff Arena', city: 'Amsterdam, Netherlands', region: 'europe' },
      { date: '18 Jul 2026', venue: 'Stade de France', city: 'Paris, France', region: 'europe' },
      { date: '1 Aug 2026',  venue: 'National Stadium', city: 'Singapore', region: 'asia' },
      { date: '8 Aug 2026',  venue: 'Tokyo Dome', city: 'Tokyo, Japan', region: 'asia' },
    ]
  },
  {
    id: 'olivia-rodrigo-2026',
    name: 'Olivia Rodrigo',
    genre: 'pop',
    genreLabel: 'Pop · Arena',
    tourName: 'GUTS World Tour — Extended',
    regions: ['usa','uk','europe','asia','oceania'],
    dateCount: 18,
    desc: 'The extended GUTS World Tour — Olivia Rodrigo\'s arena run continues across five continents. Sold out instantly across all markets. We source tickets for every date, including the Asian and Australian legs.',
    dates: [
      { date: '7 Aug 2026',  venue: 'The O2 Arena', city: 'London, England', region: 'uk' },
      { date: '14 Aug 2026', venue: 'Ziggo Dome', city: 'Amsterdam, Netherlands', region: 'europe' },
      { date: '21 Aug 2026', venue: 'Barclays Center', city: 'New York, NY', region: 'usa' },
      { date: '28 Aug 2026', venue: 'Kia Forum', city: 'Los Angeles, CA', region: 'usa' },
      { date: '10 Sep 2026', venue: 'Tokyo Garden Theatre', city: 'Tokyo, Japan', region: 'asia' },
      { date: '17 Sep 2026', venue: 'Rod Laver Arena', city: 'Melbourne, Australia', region: 'oceania' },
      { date: '20 Sep 2026', venue: 'Qudos Bank Arena', city: 'Sydney, Australia', region: 'oceania' },
    ]
  },
  {
    id: 'green-day-2026',
    name: 'Green Day',
    genre: 'rock',
    genreLabel: 'Rock · Stadium',
    tourName: 'Saviors World Tour',
    regions: ['uk','usa','europe','americas'],
    dateCount: 20,
    desc: 'Green Day\'s Saviors World Tour — punk rock at stadium scale. Multi-night runs in the UK and US, European festival headline slots, and South American stadium dates. Pit, seated and VIP packages available for all dates.',
    dates: [
      { date: '25 Jul 2026', venue: 'Wembley Stadium', city: 'London, England', region: 'uk' },
      { date: '26 Jul 2026', venue: 'Wembley Stadium', city: 'London, England', region: 'uk' },
      { date: '2 Aug 2026',  venue: 'Olympiastadion', city: 'Berlin, Germany', region: 'europe' },
      { date: '9 Aug 2026',  venue: 'MetLife Stadium', city: 'East Rutherford, NJ', region: 'usa' },
      { date: '16 Aug 2026', venue: 'Estadio River Plate', city: 'Buenos Aires, Argentina', region: 'americas' },
    ]
  },
  {
    id: 'calvin-harris-2026',
    name: 'Calvin Harris',
    genre: 'edm',
    genreLabel: 'EDM · Stadium',
    tourName: 'Motion World Tour',
    regions: ['uk','europe','usa','asia'],
    dateCount: 10,
    desc: 'Calvin Harris brings his stadium EDM production to the world\'s biggest venues. UK arenas, European festival headline slots, US shows, and Asian dates. Floor access and full VIP hospitality packages available.',
    dates: [
      { date: '18 Jul 2026', venue: 'Bellahouston Park', city: 'Glasgow, Scotland', region: 'uk' },
      { date: '25 Jul 2026', venue: 'Tomorrowland Main Stage', city: 'Boom, Belgium', region: 'europe' },
      { date: '1 Aug 2026',  venue: 'Grant Park (Lollapalooza)', city: 'Chicago, IL', region: 'usa' },
      { date: '15 Aug 2026', venue: 'Ultra Korea', city: 'Seoul, South Korea', region: 'asia' },
    ]
  },
];

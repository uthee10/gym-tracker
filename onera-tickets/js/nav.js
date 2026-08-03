/* ═══════════════════════════════════════════════════════
   ONERA HOSPITALITY — Shared Nav & Footer injection
═══════════════════════════════════════════════════════ */

/* ── Google Analytics 4 ──────────────────────────────────
   PASTE YOUR MEASUREMENT ID BELOW (looks like "G-XXXXXXXXXX",
   from GA4 → Admin → Data Streams → Web). Analytics stays OFF
   until this is filled in — nothing loads and no cookies are
   set while it's blank, so the site is safe to ship as-is.
   Conversion events fired automatically once live:
     · enquiry_submit  (enquiry form sent)
     · whatsapp_click  (any WhatsApp CTA clicked)
     · fixture_view    (an event/fixture page viewed)
═══════════════════════════════════════════════════════ */
var ONERA_GA4_ID = ''; /* e.g. 'G-XXXXXXXXXX' */

function oneraTrack(eventName, params) {
  try { if (typeof gtag === 'function') gtag('event', eventName, params || {}); } catch (e) {}
}

(function initAnalytics() {
  if (!ONERA_GA4_ID || !/^G-/.test(ONERA_GA4_ID)) return; /* off until an ID is set */
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ONERA_GA4_ID;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', ONERA_GA4_ID);

  /* fixture_view — event pages carry ?id= */
  try {
    if (/event\.html/.test(location.pathname)) {
      var fid = new URLSearchParams(location.search).get('id');
      if (fid) oneraTrack('fixture_view', { fixture_id: fid });
    }
  } catch (e) {}

  /* whatsapp_click — any wa.me / WhatsApp link, present or future */
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest && ev.target.closest('a[href*="wa.me"], a[href*="api.whatsapp"], a[href*="whatsapp://"]');
    if (a) oneraTrack('whatsapp_click', { location: location.pathname });
  }, true);
})();

function renderUtilBar() {
  return '';
}

/* Sub-navigation per sport. Only pages that actually exist are listed —
   a menu entry pointing at a 404 is worse than no menu at all. */
var NAV_MENUS = {
  football: [
    { href: 'premier-league.html',    label: 'Premier League' },
    { href: 'champions-league.html',  label: 'Champions League' },
    { href: 'europa-league.html',     label: 'Europa League' },
    { href: 'conference-league.html', label: 'Conference League' },
    { href: 'la-liga.html',           label: 'La Liga' },
    { href: 'serie-a.html',           label: 'Serie A' },
    { href: 'bundesliga.html',        label: 'Bundesliga' },
    { href: 'ligue-1.html',           label: 'Ligue 1' },
    { href: 'browse-europe.html',     label: 'International', rule: true },
    { href: 'browse.html',            label: 'All fixtures' },
  ],
  boxing:   [{ href: 'browse-boxing.html',   label: 'All fight nights' }],
  concerts: [{ href: 'browse-concerts.html', label: 'All concerts' }],
  tennis:   [{ href: 'browse-tennis.html',   label: 'All tournaments' }],
  f1:       [{ href: 'browse-f1.html',       label: 'All race weekends' }],
};

function renderNavMenu(key) {
  var items = NAV_MENUS[key];
  if (!items || items.length < 2) return '';
  return '<div class="nav-menu" role="menu">'
    + items.map(function (i) {
        return '<a role="menuitem" href="' + i.href + '"'
          + (i.rule ? ' class="nav-menu__rule"' : '') + '>' + i.label + '</a>';
      }).join('')
    + '</div>';
}

/* ═══════════════════════════════════════════════════════
   INTERNATIONAL SUB-NAV — sticky bar (competition links +
   country chips + club pills) shared by browse-europe.html,
   every league hub page, and every international club page,
   so the "browse by country/club" context never disappears
   as you drill from the European hub into a specific league
   or team. Sticks directly under the 68px main nav.
═══════════════════════════════════════════════════════ */
var INTL_CLUB_PAGE = {
  RMA: 'real-madrid', BAR: 'barcelona', ATM: 'atletico',
  BAY: 'bayern',      BVB: 'dortmund',  JUV: 'juventus',
  MIL: 'acmilan',     INT: 'inter',     PSG: 'psg',
  AJX: 'ajax',        CEL: 'celtic',    POR: 'porto',
  RBL: 'rb-leipzig',  NAP: 'napoli',    ROM: 'roma',
  ATA: 'atalanta',    MON: 'monaco',    PSV: 'psv',
  RAN: 'rangers',     SCP: 'sporting',  BEN: 'benfica',
  LAZ: 'lazio',       LIL: 'lille',     LYO: 'lyon',
  COM: 'como',
  /* No dedicated pages — fall back to browse-europe */
  ALN: 'browse-europe', ALH: 'browse-europe'
};

var INTL_SUBNAV_COMPETITIONS = [
  { href: 'champions-league.html',  label: 'Champions League' },
  { href: 'europa-league.html',     label: 'Europa League' },
  { href: 'conference-league.html', label: 'Conference League' },
  { href: 'la-liga.html',           label: 'La Liga' },
  { href: 'serie-a.html',           label: 'Serie A' },
  { href: 'bundesliga.html',        label: 'Bundesliga' },
  { href: 'ligue-1.html',          label: 'Ligue 1' },
];

var INTL_SUBNAV_COUNTRIES = [
  { val: 'all',           label: 'All countries', flag: '' },
  { val: 'Spain',         label: 'Spain',        flag: '🇪🇸' },
  { val: 'Germany',       label: 'Germany',      flag: '🇩🇪' },
  { val: 'Italy',         label: 'Italy',        flag: '🇮🇹' },
  { val: 'France',        label: 'France',       flag: '🇫🇷' },
  { val: 'Netherlands',   label: 'Netherlands',  flag: '🇳🇱' },
  { val: 'Scotland',      label: 'Scotland',     flag: '🏴' },
  { val: 'Portugal',      label: 'Portugal',     flag: '🇵🇹' },
];

function renderIntlSubNav() {
  return '<div id="intl-subnav" style="position:sticky;top:68px;z-index:190;background:var(--bone);border-bottom:1px solid var(--line);">'
    + '<div style="padding:10px var(--gutter,40px);border-bottom:1px solid var(--bone-soft);display:flex;gap:8px;flex-wrap:nowrap;overflow-x:auto;align-items:center;">'
    +   '<span style="font-family:var(--font-mono);font-size:9px;letter-spacing:.2em;text-transform:uppercase;color:var(--muted);flex-shrink:0;">Competitions:</span>'
    +   INTL_SUBNAV_COMPETITIONS.map(function (c) {
          return '<a href="' + c.href + '" style="flex-shrink:0;display:inline-flex;padding:6px 12px;font-family:var(--font-mono);font-size:9px;letter-spacing:.14em;text-transform:uppercase;background:var(--bone-soft);border:1px solid var(--line);color:var(--ink);text-decoration:none;white-space:nowrap;">' + c.label + '</a>';
        }).join('')
    +   '<span style="width:1px;align-self:stretch;background:var(--line);flex-shrink:0;margin:0 4px;"></span>'
    +   INTL_SUBNAV_COUNTRIES.map(function (c) {
          return '<a href="browse-europe.html' + (c.val === 'all' ? '' : '?country=' + encodeURIComponent(c.val)) + '" data-intl-country="' + c.val + '" style="flex-shrink:0;display:inline-flex;gap:5px;align-items:center;padding:6px 12px;font-family:var(--font-mono);font-size:9px;letter-spacing:.14em;text-transform:uppercase;border:1px solid var(--line);color:var(--ink);text-decoration:none;white-space:nowrap;">' + (c.flag ? c.flag + ' ' : '') + c.label + '</a>';
        }).join('')
    + '</div>'
    + '<div style="padding:10px var(--gutter,40px);display:flex;gap:10px;align-items:center;overflow-x:auto;" id="intl-subnav-clubs">'
    +   '<span style="font-family:var(--font-mono);font-size:9px;letter-spacing:.2em;text-transform:uppercase;color:var(--muted);flex-shrink:0;">Clubs:</span>'
    + '</div>'
    + '</div>';
}

/* Populates the club-pill row from INTL_CLUBS. `country` narrows it
   (e.g. called with the current league's country on a hub page);
   omitted/'all' shows every club. Highlights the current page's own
   country chip and club pill when `activeCountry`/`activeClubKey` are
   passed, so the bar reflects where you already are, not just a reset
   default every time. */
function initIntlSubNav(opts) {
  opts = opts || {};
  var wrap = document.getElementById('intl-subnav-clubs');
  if (!wrap || typeof INTL_CLUBS === 'undefined') return;
  var label = wrap.querySelector('span');
  wrap.innerHTML = '';
  if (label) wrap.appendChild(label);
  Object.keys(INTL_CLUBS).forEach(function (key) {
    var club = INTL_CLUBS[key];
    if (opts.country && opts.country !== 'all' && club.country !== opts.country) return;
    var page = (INTL_CLUB_PAGE[key] || 'browse-europe') + '.html';
    var a = document.createElement('a');
    a.href = page;
    a.style.cssText = 'flex-shrink:0;display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border:1px solid var(--line);text-decoration:none;' + (opts.activeClubKey === key ? 'background:var(--ink);' : '');
    var nameColor = opts.activeClubKey === key ? 'var(--bone)' : 'var(--ink)';
    a.innerHTML = (club.logo
      ? '<img src="' + club.logo + '" width="20" height="20" style="object-fit:contain;" alt="" onerror="this.remove()" />'
      : '')
      + '<span style="font-family:var(--font-mono);font-size:8.5px;letter-spacing:.1em;text-transform:uppercase;color:' + nameColor + ';white-space:nowrap;">' + club.name + '</span>';
    wrap.appendChild(a);
  });
  if (opts.activeCountry) {
    document.querySelectorAll('#intl-subnav [data-intl-country]').forEach(function (el) {
      if (el.getAttribute('data-intl-country') === opts.activeCountry) {
        el.style.background = 'var(--ink)'; el.style.color = 'var(--bone)';
      }
    });
  }
}

function renderNav(active) {
  const links = [
    { href: 'browse.html',         label: 'Football',   key: 'football' },
    { href: 'browse-boxing.html',  label: 'Boxing',     key: 'boxing' },
    { href: 'browse-concerts.html',label: 'Concerts',   key: 'concerts' },
    { href: 'browse-tennis.html',  label: 'Tennis',     key: 'tennis' },
    { href: 'browse-f1.html',      label: 'F1',         key: 'f1' },
    { href: 'corporate.html',      label: 'Corporate',  key: 'corporate' },
    { href: 'about.html',          label: 'About',      key: 'about' },
  ];
  return `
    ${renderUtilBar()}
    <nav class="main-nav">
      <a href="index.html" class="nav-logo">
        <span class="nav-logo__wordmark">onera<span class="nav-logo__dot">.</span></span>
        <span class="nav-logo__sub">Hospitality</span>
      </a>
      <ul class="nav-links">
        ${links.map(l => {
          const menu = renderNavMenu(l.key);
          return `<li${menu ? ' class="nav-has-menu"' : ''}><a href="${l.href}"${active === l.key ? ' class="active"' : ''}${l.highlight ? ' style="color:#C9A84C;font-weight:600;"' : ''}${menu ? ' aria-haspopup="true" aria-expanded="false"' : ''}>${l.label}${menu ? '<span class="nav-caret" aria-hidden="true">▾</span>' : ''}</a>${menu}</li>`;
        }).join('')}
      </ul>
      <div class="nav-actions">
        <a href="https://wa.me/447359915354" target="_blank" rel="noopener" class="nav-phone" style="font-family:var(--font-mono);font-size:11px;letter-spacing:.08em;color:var(--muted);text-decoration:none;display:none;" id="nav-phone-link">WhatsApp Us</a>
        <a href="my-onera.html" class="btn btn--outline btn--sm" title="Saved fixtures &amp; enquiry history">My Onera</a>
        <a href="track.html" class="btn btn--outline btn--sm">Track order</a>
        <a href="enquiry.html" class="btn btn--accent btn--sm">Enquire ↗</a>
      </div>
      <button class="nav-burger" id="nav-burger" aria-label="Open navigation menu" onclick="_toggleMobileNav()">
        <span></span><span></span><span></span>
      </button>
    </nav>
    <div style="border-bottom:1px solid var(--line,rgba(14,19,24,.1));padding:12px var(--gutter,32px);background:var(--bone,#F2EEE4);">
      <div style="max-width:720px;margin:0 auto;position:relative;">
        <input type="text" id="onera-nav-search" placeholder="Search any fixture — team, stadium, city…" autocomplete="off"
          style="width:100%;box-sizing:border-box;background:var(--bone,#F2EEE4);border:1px solid var(--line,rgba(14,19,24,.12));border-bottom:2px solid var(--ink,#0E1318);padding:12px 16px 12px 40px;font-family:var(--font-body,sans-serif);font-size:14px;color:var(--ink,#0E1318);outline:none;transition:border-color .15s;" />
        <span style="position:absolute;left:14px;top:12px;font-size:16px;opacity:.35;pointer-events:none;">⌕</span>
        <div id="onera-nav-search-results" style="display:none;position:absolute;top:100%;left:0;right:0;z-index:300;background:var(--bone,#F2EEE4);border:1px solid var(--ink,#0E1318);border-top:none;max-height:340px;overflow-y:auto;box-shadow:0 12px 32px rgba(14,19,24,.14);"></div>
      </div>
    </div>`;
}

/* ── Sitewide fixture search (rendered under the nav on every page).
   Searches every game — UK + international — accent-insensitively,
   with live suggestions. Enter / "see all" goes to browse.html?q=…
   (on browse itself it proxies straight into the page's own search).
   Pages that don't load data.js still get the bar; it simply skips
   suggestions and hands the query to browse. ── */
function _initNavSearch() {
  var input = document.getElementById('onera-nav-search');
  var box   = document.getElementById('onera-nav-search-results');
  if (!input || !box) return;

  function fold(s) {
    s = (s || '').toLowerCase();
    try { s = s.normalize('NFD').replace(/[̀-ͯ]/g, ''); } catch (e) {}
    return s;
  }

  /* tokenised AND-match: "chelsea v arsenal" → every word must appear
     in the fixture haystack ("v"/"vs" connectors ignored), so club-vs-
     club queries find the fixture in either home/away order */
  function tokens(q) {
    return fold(q).split(/\s+/).filter(function (t) {
      return t && t !== 'v' && t !== 'vs' && t !== 'x' && t !== '-';
    });
  }
  function matches(hay, toks) {
    for (var i = 0; i < toks.length; i++) if (hay.indexOf(toks[i]) === -1) return false;
    return true;
  }

  /* not every page includes data.js/intl-data.js — lazily pull in
     whichever is missing the first time the user searches, then
     rebuild the pool and re-render the suggestions */
  var _loading = {};
  function ensureData() {
    var need = [];
    if (typeof getFixtures !== 'function') need.push('js/data.js');
    if (typeof getIntlFixtures !== 'function') need.push('js/intl-data.js');
    need.forEach(function (src) {
      if (_loading[src]) return;
      _loading[src] = true;
      var sc = document.createElement('script');
      sc.src = src;
      sc.onload = function () { _pool = null; update(); };
      document.head.appendChild(sc);
    });
  }

  var _pool = null;
  function pool() {
    if (_pool) return _pool;
    _pool = [];
    try { if (typeof getFixtures === 'function') _pool = getFixtures().slice(); } catch (e) {}
    try { if (typeof getIntlFixtures === 'function') _pool = _pool.concat(getIntlFixtures()); } catch (e) {}
    _pool.forEach(function (f) {
      f._navHs = fold([f.home, f.away, f.venue, f.city, f.country, f.tag, f.competition].join(' '));
    });
    return _pool;
  }

  function fmtD(f) {
    return f.date && f.date !== 'TBC'
      ? new Date(f.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
      : 'Date TBC';
  }

  function go(q) {
    /* on browse.html, feed the page's own instant search instead of reloading */
    if (typeof window.onSearch === 'function') {
      window.onSearch(q);
      box.style.display = 'none';
      var grid = document.getElementById('result-count') || document.getElementById('fixture-grid');
      if (grid) grid.scrollIntoView({ block: 'start', behavior: 'smooth' });
      return;
    }
    window.location.href = 'browse.html?q=' + encodeURIComponent(q);
  }

  function update() {
    var raw = input.value.replace(/^\s+|\s+$/g, '');
    if (!raw) { box.style.display = 'none'; box.innerHTML = ''; return; }
    ensureData();
    var toks = tokens(raw);
    var hits = toks.length
      ? pool().filter(function (f) { return matches(f._navHs, toks); })
      : [];
    var html = hits.slice(0, 7).map(function (f) {
      return '<a href="event.html?id=' + f.id + '" style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:11px 16px;text-decoration:none;color:var(--ink,#0E1318);border-bottom:1px solid var(--bone-soft,rgba(14,19,24,.06));" '
        + 'onmouseover="this.style.background=\'var(--bone-soft)\'" onmouseout="this.style.background=\'\'">'
        + '<span style="font-family:var(--font-display,sans-serif);font-size:15px;letter-spacing:.02em;text-transform:uppercase;">' + f.home + ' <span style="color:var(--muted,#6B6560);font-size:.7em;">v</span> ' + f.away + '</span>'
        + '<span style="font-family:var(--font-mono,monospace);font-size:9px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted,#6B6560);white-space:nowrap;">' + (f.venue || '') + ' · ' + fmtD(f) + '</span>'
        + '</a>';
    }).join('');
    if (hits.length) {
      html += '<a href="browse.html?q=' + encodeURIComponent(raw) + '" data-nav-search-all style="display:block;padding:11px 16px;text-decoration:none;font-family:var(--font-mono,monospace);font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--accent,#E8612E);">See all ' + hits.length + ' result' + (hits.length !== 1 ? 's' : '') + ' →</a>';
    } else if (pool().length) {
      html = '<div style="padding:14px 16px;font-family:var(--font-mono,monospace);font-size:10px;letter-spacing:.15em;text-transform:uppercase;color:var(--muted,#6B6560);">No fixtures match</div>';
    } else {
      html = '<a href="browse.html?q=' + encodeURIComponent(raw) + '" data-nav-search-all style="display:block;padding:11px 16px;text-decoration:none;font-family:var(--font-mono,monospace);font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--accent,#E8612E);">Search fixtures for “' + raw + '” →</a>';
    }
    box.innerHTML = html;
    box.style.display = 'block';
    /* "see all" proxies into browse's own search when already there */
    var all = box.querySelector('[data-nav-search-all]');
    if (all) all.addEventListener('click', function (e) {
      if (typeof window.onSearch === 'function') { e.preventDefault(); go(raw); }
    });
  }

  input.addEventListener('input', update);
  input.addEventListener('focus', function () { if (input.value.replace(/^\s+|\s+$/g, '')) update(); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && input.value.replace(/^\s+|\s+$/g, '')) go(input.value.replace(/^\s+|\s+$/g, ''));
    if (e.key === 'Escape') box.style.display = 'none';
  });
  document.addEventListener('click', function (e) {
    if (!box.contains(e.target) && e.target !== input) box.style.display = 'none';
  });
}

function renderFooter() {
  return `
    <style>@media(max-width:960px){.footer-grid{grid-template-columns:1fr 1fr 1fr!important;}.footer-grid>div:first-child{grid-column:1/-1;}}@media(max-width:600px){.footer-grid{grid-template-columns:1fr 1fr!important;}}</style>
    <footer class="site-footer">
      <div class="footer-grid" style="display:grid;grid-template-columns:200px 1fr 1fr 1fr 1fr 1fr 1fr;gap:32px 40px;align-items:start;">
        <div>
          <a href="index.html" class="nav-logo" style="display:inline-flex;">
            <span class="nav-logo__wordmark" style="font-size:22px;">onera<span class="nav-logo__dot">.</span></span>
            <span class="nav-logo__sub">Hospitality</span>
          </a>
          <p style="font-size:12px;line-height:1.6;color:var(--muted);margin-top:16px;">
            Football, boxing, tennis, F1 &amp; concerts hospitality worldwide. Premium seats, named host, no hidden fees.
          </p>
        </div>
        <div>
          <div class="footer-col__head">Events</div>
          <div class="footer-col__links">
            <a href="browse.html">Football</a>
            <a href="browse-boxing.html">Boxing</a>
            <a href="browse-concerts.html">Concerts</a>
            <a href="browse-tennis.html">Tennis</a>
            <a href="browse-f1.html">Formula 1</a>
            <a href="gift-vouchers.html">Gift Vouchers</a>
          </div>
        </div>
        <div>
          <div class="footer-col__head">Premier League</div>
          <div class="footer-col__links">
            <a href="arsenal.html">Arsenal</a>
            <a href="chelsea.html">Chelsea</a>
            <a href="liverpool.html">Liverpool</a>
            <a href="mancity.html">Man City</a>
            <a href="manutd.html">Man Utd</a>
            <a href="tottenham.html">Tottenham</a>
          </div>
        </div>
        <div>
          <div class="footer-col__head">International</div>
          <div class="footer-col__links">
            <a href="real-madrid.html">Real Madrid</a>
            <a href="barcelona.html">Barcelona</a>
            <a href="bayern.html">Bayern Munich</a>
            <a href="psg.html">PSG</a>
            <a href="juventus.html">Juventus</a>
            <a href="browse.html?region=international">All clubs →</a>
          </div>
        </div>
        <div>
          <div class="footer-col__head">Company</div>
          <div class="footer-col__links">
            <a href="about.html">About Onera</a>
            <a href="how-it-works.html">How it works</a>
            <a href="guarantee.html">Our guarantee</a>
            <a href="guide-football-hospitality.html">Hospitality guide</a>
            <a href="guide-away-tickets.html">Away tickets guide</a>
            <a href="blog.html">Blog</a>
            <a href="corporate.html">Corporate</a>
            <a href="enquiry.html">Contact us</a>
            <a href="faq.html">FAQs</a>
            <a href="legal-terms.html">Terms</a>
            <a href="legal-privacy.html">Privacy</a>
            <a href="legal-refund.html">Refunds</a>
          </div>
        </div>
        <div>
          <div class="footer-col__head">Popular</div>
          <div class="footer-col__links">
            <a href="premier-league.html">Premier League</a>
            <a href="champions-league.html">Champions League</a>
            <a href="la-liga.html">La Liga</a>
            <a href="serie-a.html">Serie A</a>
            <a href="bundesliga.html">Bundesliga</a>
            <a href="ligue-1.html">Ligue 1</a>
          </div>
        </div>
        <div>
          <div class="footer-col__head">Get in touch</div>
          <div class="footer-col__links">
            <a href="mailto:hosts@onera.co.uk">hosts@onera.co.uk</a>
            <a href="enquiry.html">Make an enquiry →</a>
            <a href="https://wa.me/447359915354" target="_blank" rel="noopener">WhatsApp us →</a>
          </div>
        </div>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap;padding:22px 0;border-top:1px solid var(--line,rgba(242,238,228,.09));margin-top:28px;">
        <div style="min-width:220px;">
          <div style="font-family:var(--font-display,'Anton'),sans-serif;font-size:18px;letter-spacing:.02em;text-transform:uppercase;">Never miss a fixture</div>
          <div style="font-size:11.5px;color:var(--muted,#6B6560);margin-top:2px;">On-sale alerts and fixture announcements. No spam.</div>
        </div>
        <form id="onera-newsletter" style="display:flex;gap:8px;flex:1;max-width:400px;min-width:260px;" onsubmit="_oneraNewsletterSubmit(event, this)">
          <input type="email" required placeholder="you@email.com" aria-label="Email address" style="flex:1;background:transparent;border:1px solid currentColor;color:inherit;padding:10px 14px;font-family:var(--font-body,sans-serif);font-size:13px;min-width:0;" />
          <button type="submit" style="background:var(--accent,#E8612E);color:#0E1318;border:none;font-family:var(--font-mono,monospace);font-size:10px;letter-spacing:.16em;text-transform:uppercase;font-weight:700;padding:10px 18px;cursor:pointer;">Subscribe</button>
        </form>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;padding:18px 0;border-top:1px solid var(--line,rgba(242,238,228,.09));">
        <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
          <a href="guarantee.html" style="display:inline-flex;align-items:center;gap:7px;text-decoration:none;font-family:var(--font-mono,monospace);font-size:9px;letter-spacing:.16em;text-transform:uppercase;color:var(--accent,#E8612E);border:1px solid rgba(232,97,46,.4);padding:6px 12px;">✓ Onera Buyer Protection</a>
          <span style="display:flex;gap:6px;">
            ${(typeof ONERA_CONFIG !== 'undefined' && ONERA_CONFIG.flags.paymentLogosEnabled) ? ['VISA', 'MASTERCARD', 'AMEX', 'APPLE PAY', 'G PAY'].map(function (p) { return '<span style="font-family:var(--font-mono,monospace);font-size:8px;letter-spacing:.1em;color:var(--muted,#6B6560);border:1px solid rgba(242,238,228,.12);padding:4px 8px;">' + p + '</span>'; }).join('') : ''}
          </span>
        </div>
        <label style="display:inline-flex;align-items:center;gap:8px;font-family:var(--font-mono,monospace);font-size:9px;letter-spacing:.16em;text-transform:uppercase;color:var(--muted,#6B6560);">Currency
          <select id="onera-currency-sel" style="background:transparent;color:inherit;border:1px solid currentColor;font-family:var(--font-mono,monospace);font-size:10px;padding:4px 8px;cursor:pointer;">
            <option value="GBP">GBP £</option><option value="EUR">EUR €</option><option value="USD">USD $</option>
          </select>
        </label>
        <label style="display:inline-flex;align-items:center;gap:8px;font-family:var(--font-mono,monospace);font-size:9px;letter-spacing:.16em;text-transform:uppercase;color:var(--muted,#6B6560);">Language
          <select id="onera-lang-sel" style="background:transparent;color:inherit;border:1px solid currentColor;font-family:var(--font-mono,monospace);font-size:10px;padding:4px 8px;cursor:pointer;">
            <option value="en">English</option><option value="es">Español</option><option value="fr">Français</option><option value="de">Deutsch</option><option value="it">Italiano</option><option value="pt">Português</option>
          </select>
        </label>
      </div>
      <p style="font-size:10.5px;line-height:1.6;color:var(--muted,#6B6560);max-width:900px;margin:16px 0 0;padding-top:16px;border-top:1px solid var(--line,rgba(242,238,228,.09));">${(typeof oneraCoreDisclosure === 'function') ? oneraCoreDisclosure() : ''}</p>
      <div class="footer-bottom">
        <span>© Onera Hospitality ${new Date().getFullYear()} · Every event, handled.</span>
        <div style="display:flex;align-items:center;gap:16px;">
          <a href="https://instagram.com/onerahospitality" target="_blank" rel="noopener noreferrer" aria-label="Instagram" style="color:var(--muted);transition:color .15s;" onmouseover="this.style.color='var(--bone)'" onmouseout="this.style.color='var(--muted)'">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
          </a>
          <a href="https://www.tiktok.com/@onerahospitality" target="_blank" rel="noopener noreferrer" aria-label="TikTok" style="color:var(--muted);transition:color .15s;" onmouseover="this.style.color='var(--bone)'" onmouseout="this.style.color='var(--muted)'">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>
          </a>
          <a href="https://wa.me/447359915354" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" style="color:var(--muted);transition:color .15s;" onmouseover="this.style.color='var(--bone)'" onmouseout="this.style.color='var(--muted)'">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
          </a>
        </div>
      </div>
    </footer>`;
}

/* ── Newsletter signup
   To make signups actually reach you, create a free form endpoint at
   formspree.io (or your ESP), then paste the endpoint URL below.
   Until then, the form validates and confirms but only stores locally.
── */
var NEWSLETTER_ENDPOINT = (typeof ONERA_CONFIG !== 'undefined' && ONERA_CONFIG.formspree && ONERA_CONFIG.formspree.newsletterEndpoint) ? ONERA_CONFIG.formspree.newsletterEndpoint : '';

function _oneraNewsletterConfirm(form) {
  form.innerHTML = '<span style="font-family:var(--font-mono,monospace);font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--accent,#E8612E);padding:10px 0;">✓ Subscribed — welcome aboard</span>';
}

function _oneraNewsletterHonestFallback(form) {
  form.innerHTML = '<span style="font-family:var(--font-mono,monospace);font-size:11px;letter-spacing:.1em;color:var(--muted,#6B6560);padding:10px 0;">Saved — email hosts@onera.co.uk to be added to our list.</span>';
}

function _oneraNewsletterSubmit(evt, form) {
  if (evt) evt.preventDefault();
  var input = form.querySelector('input[type="email"]');
  var email = input ? input.value.trim() : '';
  if (!email) return false;

  /* Always keep a local copy as a fallback */
  try { localStorage.setItem('onera_newsletter', email); } catch (e) {}

  if (NEWSLETTER_ENDPOINT) {
    var btn = form.querySelector('button');
    if (btn) { btn.disabled = true; btn.textContent = '…'; }
    fetch(NEWSLETTER_ENDPOINT, {
      method: 'POST',
      headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, source: 'footer-newsletter' })
    }).then(function (r) {
      if (r.ok) { _oneraNewsletterConfirm(form); }
      else { if (btn) { btn.disabled = false; btn.textContent = 'Subscribe'; } alert('Something went wrong — please email hosts@onera.co.uk to subscribe.'); }
    }).catch(function () {
      if (btn) { btn.disabled = false; btn.textContent = 'Subscribe'; }
      alert('Something went wrong — please email hosts@onera.co.uk to subscribe.');
    });
  } else {
    /* No endpoint configured yet — do NOT claim success, capture locally only */
    _oneraNewsletterHonestFallback(form);
  }
  return false;
}

function initPage(active) {
  const navEl = document.getElementById('site-nav');
  const footEl = document.getElementById('site-footer');
  if (navEl) navEl.innerHTML = renderNav(active);
  if (footEl) footEl.innerHTML = renderFooter();

  /* currency selector — display-only conversion, reload applies it */
  var curSel = document.getElementById('onera-currency-sel');
  if (curSel) {
    try { curSel.value = (typeof getCurrency === 'function') ? getCurrency() : 'GBP'; } catch (e) {}
    curSel.addEventListener('change', function () {
      try { localStorage.setItem('onera_currency', curSel.value); } catch (e) {}
      location.reload();
    });
  }

  /* ── language selector — translates the site chrome (menus, footer
     headings, action buttons); fixture/venue names stay as-is ── */
  var _I18N = {
    es: { 'Football': 'Fútbol', 'Boxing': 'Boxeo', 'Concerts': 'Conciertos', 'Tennis': 'Tenis', 'Formula 1': 'Fórmula 1', 'Corporate': 'Empresas', 'About': 'Nosotros', 'Track order': 'Seguir pedido', 'My Onera': 'Mi Onera', 'Enquire ↗': 'Consultar ↗', 'Events': 'Eventos', 'International': 'Internacional', 'Company': 'Compañía', 'Popular': 'Populares', 'Get in touch': 'Contacto', 'Home': 'Inicio' },
    fr: { 'Football': 'Football', 'Boxing': 'Boxe', 'Concerts': 'Concerts', 'Tennis': 'Tennis', 'Formula 1': 'Formule 1', 'Corporate': 'Entreprises', 'About': 'À propos', 'Track order': 'Suivre ma commande', 'My Onera': 'Mon Onera', 'Enquire ↗': 'Demander ↗', 'Events': 'Événements', 'International': 'International', 'Company': 'Société', 'Popular': 'Populaires', 'Get in touch': 'Contact', 'Home': 'Accueil' },
    de: { 'Football': 'Fußball', 'Boxing': 'Boxen', 'Concerts': 'Konzerte', 'Tennis': 'Tennis', 'Formula 1': 'Formel 1', 'Corporate': 'Firmen', 'About': 'Über uns', 'Track order': 'Bestellung verfolgen', 'My Onera': 'Mein Onera', 'Enquire ↗': 'Anfragen ↗', 'Events': 'Events', 'International': 'International', 'Company': 'Unternehmen', 'Popular': 'Beliebt', 'Get in touch': 'Kontakt', 'Home': 'Start' },
    it: { 'Football': 'Calcio', 'Boxing': 'Boxe', 'Concerts': 'Concerti', 'Tennis': 'Tennis', 'Formula 1': 'Formula 1', 'Corporate': 'Aziende', 'About': 'Chi siamo', 'Track order': 'Traccia ordine', 'My Onera': 'Il mio Onera', 'Enquire ↗': 'Richiedi ↗', 'Events': 'Eventi', 'International': 'Internazionale', 'Company': 'Azienda', 'Popular': 'Popolari', 'Get in touch': 'Contatti', 'Home': 'Home' },
    pt: { 'Football': 'Futebol', 'Boxing': 'Boxe', 'Concerts': 'Concertos', 'Tennis': 'Ténis', 'Formula 1': 'Fórmula 1', 'Corporate': 'Empresas', 'About': 'Sobre nós', 'Track order': 'Acompanhar pedido', 'My Onera': 'O meu Onera', 'Enquire ↗': 'Contactar ↗', 'Events': 'Eventos', 'International': 'Internacional', 'Company': 'Empresa', 'Popular': 'Populares', 'Get in touch': 'Contacto', 'Home': 'Início' },
  };
  var langSel = document.getElementById('onera-lang-sel');
  var _lang = 'en';
  try { _lang = localStorage.getItem('onera_lang') || 'en'; } catch (e) {}
  if (langSel) {
    langSel.value = _I18N[_lang] || _lang === 'en' ? _lang : 'en';
    langSel.addEventListener('change', function () {
      try { localStorage.setItem('onera_lang', langSel.value); } catch (e) {}
      location.reload();
    });
  }
  if (_lang !== 'en' && _I18N[_lang]) {
    var _dict = _I18N[_lang];
    document.querySelectorAll('.nav-links a, .nav-actions a, .footer-col__head, .mobile-nav a, .breadcrumb a, #site-footer a').forEach(function (el) {
      var t = el.textContent.trim();
      if (_dict[t]) el.textContent = _dict[t];
    });
  }

  /* Show phone on wider screens */
  var phoneLink = document.getElementById('nav-phone-link');
  if (phoneLink && window.innerWidth >= 1080) phoneLink.style.display = 'inline';

  _injectFavicon();
  _injectThemeMeta();
  _injectCanonical();
  _injectGA4();
  _injectSkipLink();
  _injectMobileNav(active);
  _injectWhatsApp();
  _injectCookieConsent();
  _initNavSearch();

  /* ── Back to top button ── */
  var btt = document.createElement('button');
  btt.id = 'back-to-top';
  btt.setAttribute('aria-label', 'Back to top');
  btt.innerHTML = '&#8679;';
  btt.onclick = function() { window.scrollTo({ top: 0, behavior: 'smooth' }); };
  document.body.appendChild(btt);
  window.addEventListener('scroll', function() {
    btt.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });
  _injectScrollAnimations();
}

/* ── Google Analytics 4
   Replace G-XXXXXXXXXX with your GA4 Measurement ID from:
   analytics.google.com → Admin → Data Streams → your stream → Measurement ID
── */
var GA4_ID = 'G-XXXXXXXXXX';

function _injectGA4() {
  if (!GA4_ID || GA4_ID === 'G-XXXXXXXXXX') return;
  if (document.getElementById('onera-ga4')) return;
  var s1 = document.createElement('script');
  s1.id = 'onera-ga4';
  s1.async = true;
  s1.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4_ID;
  document.head.appendChild(s1);
  var s2 = document.createElement('script');
  s2.textContent = 'window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config","' + GA4_ID + '");';
  document.head.appendChild(s2);
}

function _injectFavicon() {
  if (document.querySelector('link[rel="icon"]')) return;
  var link = document.createElement('link');
  link.rel = 'icon';
  link.href = 'favicon.svg';
  link.type = 'image/svg+xml';
  document.head.appendChild(link);
}

function _injectThemeMeta() {
  if (document.querySelector('meta[name="theme-color"]')) return;
  var meta = document.createElement('meta');
  meta.name = 'theme-color';
  meta.content = '#0E1318';
  document.head.appendChild(meta);
}

function _injectCanonical() {
  if (document.querySelector('link[rel="canonical"]')) return;
  var page = window.location.pathname.split('/').pop() || 'index.html';
  if (!page) page = 'index.html';
  var link = document.createElement('link');
  link.rel = 'canonical';
  link.href = 'https://onera.co.uk/' + page;
  document.head.appendChild(link);
}

function _injectSkipLink() {
  if (document.getElementById('onera-skip-link')) return;
  var style = document.createElement('style');
  style.textContent = '#onera-skip-link{position:fixed;top:-100%;left:24px;z-index:99999;background:var(--accent);color:var(--ink);padding:10px 20px;font-family:var(--font-mono);font-size:11px;letter-spacing:.16em;text-transform:uppercase;text-decoration:none;transition:top .2s;}#onera-skip-link:focus{top:12px;}';
  document.head.appendChild(style);
  var a = document.createElement('a');
  a.id = 'onera-skip-link';
  a.href = '#';
  a.textContent = 'Skip to content';
  a.addEventListener('click', function(e) {
    e.preventDefault();
    var target = document.querySelector('h1') || document.querySelector('[role="main"]');
    if (target) { target.setAttribute('tabindex', '-1'); target.focus(); }
  });
  document.body.insertBefore(a, document.body.firstChild);
}

function _injectMobileNav(active) {
  if (document.getElementById('mob-nav-style')) return;

  var style = document.createElement('style');
  style.id = 'mob-nav-style';
  style.textContent = [
    /* Hamburger button */
    '.nav-burger{display:none;flex-direction:column;justify-content:center;gap:5px;background:none;border:1px solid transparent;cursor:pointer;padding:9px;margin-right:-9px;transition:border-color .15s;}',
    '.nav-burger:hover{border-color:var(--line);}',
    '.nav-burger span{display:block;width:22px;height:2px;background:var(--ink);border-radius:2px;transition:transform .25s cubic-bezier(.16,1,.3,1),opacity .2s;}',
    '.nav-burger.open span:nth-child(1){transform:translateY(7px) rotate(45deg);}',
    '.nav-burger.open span:nth-child(2){opacity:0;transform:scaleX(0);}',
    '.nav-burger.open span:nth-child(3){transform:translateY(-7px) rotate(-45deg);}',
    '@media(max-width:960px){',
      '.nav-links,.nav-actions{display:none!important;}',
      '.nav-burger{display:flex;}',
    '}',
    /* Overlay */
    '#mob-nav-overlay{position:fixed;inset:0;z-index:9800;background:var(--ink);display:flex;flex-direction:column;transform:translateX(100%);transition:transform .35s cubic-bezier(.16,1,.3,1);visibility:hidden;}',
    '#mob-nav-overlay.open{transform:translateX(0);visibility:visible;}',
    '.mob-head{padding:0 24px;height:68px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(242,238,228,.1);flex-shrink:0;}',
    '.mob-logo{font-family:var(--font-logo);font-size:22px;font-weight:800;letter-spacing:-.045em;color:var(--bone);text-decoration:none;}',
    '.mob-logo span{color:var(--accent);}',
    '.mob-close{background:none;border:1px solid rgba(242,238,228,.15);color:rgba(242,238,228,.7);font-size:18px;line-height:1;width:36px;height:36px;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:border-color .15s,color .15s;}',
    '.mob-close:hover{border-color:rgba(242,238,228,.4);color:var(--bone);}',
    '.mob-links{flex:1;overflow-y:auto;padding:8px 0;}',
    '.mob-link{display:flex;align-items:center;justify-content:space-between;padding:18px 28px;border-bottom:1px solid rgba(242,238,228,.06);font-family:var(--font-display);font-size:32px;letter-spacing:.04em;text-transform:uppercase;color:rgba(242,238,228,.45);text-decoration:none;transition:color .15s,background .15s;}',
    '.mob-link:hover{color:var(--bone);background:rgba(242,238,228,.04);}',
    '.mob-link.active{color:var(--accent);}',
    '.mob-link__arrow{font-family:var(--font-body);font-size:18px;color:rgba(242,238,228,.2);}',
    '.mob-actions{padding:20px 24px;display:flex;flex-direction:column;gap:10px;border-top:1px solid rgba(242,238,228,.1);flex-shrink:0;}',
    '.mob-contact{font-family:var(--font-mono);font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:rgba(242,238,228,.3);text-align:center;padding-top:4px;line-height:1.8;}',
  ].join('');
  document.head.appendChild(style);

  var navItems = [
    { href: 'browse.html',          label: 'Football',  key: 'football' },
    { href: 'browse-boxing.html',   label: 'Boxing',    key: 'boxing' },
    { href: 'browse-concerts.html', label: 'Concerts',  key: 'concerts' },
    { href: 'browse-tennis.html',   label: 'Tennis',    key: 'tennis' },
    { href: 'browse-f1.html',       label: 'Formula 1', key: 'f1' },
    { href: 'about.html',           label: 'About',     key: 'about' },
  ];

  var overlay = document.createElement('div');
  overlay.id = 'mob-nav-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Navigation menu');
  overlay.innerHTML = [
    '<div class="mob-head">',
      '<a href="index.html" class="mob-logo">onera<span>.</span></a>',
      '<button class="mob-close" onclick="_toggleMobileNav()" aria-label="Close menu">✕</button>',
    '</div>',
    '<nav class="mob-links">',
      [
      { href: 'browse.html',          label: 'Football',   key: 'football' },
      { href: 'browse-boxing.html',   label: 'Boxing',     key: 'boxing' },
      { href: 'browse-concerts.html', label: 'Concerts',   key: 'concerts' },
      { href: 'browse-tennis.html',   label: 'Tennis',     key: 'tennis' },
      { href: 'browse-f1.html',       label: 'Formula 1',  key: 'f1' },
      { href: 'corporate.html',       label: 'Corporate',  key: 'corporate' },
      { href: 'about.html',           label: 'About',      key: 'about' },
    ].map(function(item) {
        var cls = 'mob-link' + (active === item.key ? ' active' : '');
        return '<a href="' + item.href + '" class="' + cls + '">' + item.label + '<span class="mob-link__arrow">→</span></a>';
      }).join(''),
    '</nav>',
    '<div class="mob-actions">',
      '<a href="enquiry.html" class="btn btn--accent btn--full">Enquire ↗</a>',
      '<a href="my-onera.html" class="btn btn--outline-bone btn--full">My Onera</a>',
      '<a href="track.html" class="btn btn--outline-bone btn--full">Track order</a>',
      '<div class="mob-contact"><a href="https://wa.me/447359915354" target="_blank" rel="noopener" style="color:inherit;">WhatsApp us →</a><br>hosts@onera.co.uk</div>',
    '</div>',
  ].join('');
  document.body.appendChild(overlay);
}

function _toggleMobileNav() {
  var overlay = document.getElementById('mob-nav-overlay');
  if (!overlay) return;
  var burger  = document.getElementById('nav-burger');
  var isOpen  = overlay.classList.contains('open');
  overlay.classList.toggle('open', !isOpen);
  if (burger) {
    burger.classList.toggle('open', !isOpen);
    burger.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
  }
  document.body.style.overflow = isOpen ? '' : 'hidden';
  if (!isOpen) {
    /* Opening: move focus into overlay */
    var firstFocusable = overlay.querySelector('a, button');
    if (firstFocusable) firstFocusable.focus();
    /* Trap focus within overlay */
    overlay._trapFn = function(e) {
      if (e.key !== 'Tab') {
        if (e.key === 'Escape') { _toggleMobileNav(); return; }
        return;
      }
      var focusable = Array.from(overlay.querySelectorAll('a, button')).filter(function(el) { return !el.disabled && el.offsetParent !== null; });
      var first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    overlay.addEventListener('keydown', overlay._trapFn);
  } else {
    /* Closing: remove trap, return focus to burger */
    if (overlay._trapFn) { overlay.removeEventListener('keydown', overlay._trapFn); overlay._trapFn = null; }
    if (burger) burger.focus();
  }
}

function _injectWhatsApp() {
  if (document.getElementById('wa-fab')) return;
  var style = document.createElement('style');
  style.textContent = [
    '#wa-fab{position:fixed;bottom:28px;right:28px;z-index:9000;display:flex;align-items:center;gap:10px;cursor:pointer;transition:transform .2s cubic-bezier(.34,1.56,.64,1),opacity .25s ease;}',
    '#wa-fab:hover{transform:scale(1.06);}',
    '#wa-fab__btn{width:52px;height:52px;border-radius:50%;background:#25D366;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 20px rgba(37,211,102,.35),0 2px 6px rgba(0,0,0,.18);}',
    '#wa-fab__btn svg{width:28px;height:28px;fill:#fff;}',
    '#wa-fab__label{background:var(--ink);color:var(--bone);padding:8px 14px;font-family:var(--font-mono);font-size:10px;letter-spacing:.15em;text-transform:uppercase;box-shadow:0 4px 16px rgba(14,19,24,.22);opacity:0;transform:translateX(8px);transition:opacity .2s,transform .2s;pointer-events:none;white-space:nowrap;}',
    '#wa-fab:hover #wa-fab__label{opacity:1;transform:translateX(0);}',
    '#wa-fab__pulse{position:absolute;top:0;right:0;width:14px;height:14px;border-radius:50%;background:var(--accent);border:2px solid var(--bone);animation:waPulse 2.4s infinite;}',
    '@keyframes waPulse{0%,100%{transform:scale(1);opacity:1;}50%{transform:scale(1.35);opacity:.6;}}',
    '@media(prefers-reduced-motion:reduce){#wa-fab__pulse{animation:none;}#wa-fab{transition:none;}}',
  ].join('');
  document.head.appendChild(style);

  var fab = document.createElement('a');
  fab.id = 'wa-fab';
  fab.href = 'https://wa.me/447359915354?text=Hi%20Onera%2C%20I%27m%20interested%20in%20hospitality%20tickets.';
  fab.target = '_blank';
  fab.rel = 'noopener noreferrer';
  fab.setAttribute('aria-label', 'Chat on WhatsApp');
  fab.innerHTML = [
    '<span id="wa-fab__label">Chat with a host</span>',
    '<div id="wa-fab__btn" style="position:relative;">',
      '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.126.553 4.122 1.522 5.854L.057 23.885a.5.5 0 0 0 .606.62l6.198-1.453A11.946 11.946 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.808 9.808 0 0 1-5.001-1.371l-.36-.213-3.724.873.914-3.613-.232-.371A9.818 9.818 0 0 1 2.182 12C2.182 6.57 6.569 2.182 12 2.182S21.818 6.57 21.818 12 17.431 21.818 12 21.818z"/></svg>',
      '<span id="wa-fab__pulse"></span>',
    '</div>',
  ].join('');
  document.body.appendChild(fab);

  /* Hide FAB when footer is visible to prevent overlapping social links */
  if (window.IntersectionObserver) {
    var _fabFooterObs = new IntersectionObserver(function(entries) {
      var fab = document.getElementById('wa-fab');
      if (!fab) return;
      if (entries[0].isIntersecting) {
        fab.style.opacity = '0';
        fab.style.pointerEvents = 'none';
      } else {
        fab.style.opacity = '1';
        fab.style.pointerEvents = '';
      }
    }, { threshold: 0.1 });
    var _footerEl = document.getElementById('site-footer');
    if (_footerEl) _fabFooterObs.observe(_footerEl);
  }
}

function _injectCookieConsent() {
  try { if (localStorage.getItem('onera_cookie_consent')) return; } catch(e) {}
  if (document.getElementById('cookie-banner')) return;

  var style = document.createElement('style');
  style.textContent = [
    '#cookie-banner{position:fixed;bottom:0;left:0;right:0;z-index:8900;background:var(--ink);color:var(--bone);padding:20px var(--gutter,40px);display:flex;align-items:center;gap:24px;flex-wrap:wrap;box-shadow:0 -4px 32px rgba(14,19,24,.35);transform:translateY(100%);transition:transform .4s cubic-bezier(.16,1,.3,1);}',
    '#cookie-banner.show{transform:translateY(0);}',
    '#cookie-banner p{font-size:13px;line-height:1.55;color:rgba(242,238,228,.75);flex:1;min-width:220px;margin:0;}',
    '#cookie-banner a{color:var(--accent);text-decoration:underline;}',
    '.cookie-btn{padding:9px 20px;font-family:var(--font-mono);font-size:10px;letter-spacing:.18em;text-transform:uppercase;border:none;cursor:pointer;transition:opacity .15s;white-space:nowrap;}',
    '.cookie-btn--accept{background:var(--accent);color:var(--bone);}',
    '.cookie-btn--essential{background:transparent;color:rgba(242,238,228,.55);border:1px solid rgba(242,238,228,.2);}',
    '.cookie-btn--essential:hover{color:var(--bone);border-color:rgba(242,238,228,.5);}',
  ].join('');
  document.head.appendChild(style);

  var banner = document.createElement('div');
  banner.id = 'cookie-banner';
  banner.setAttribute('role', 'dialog');
  banner.setAttribute('aria-label', 'Cookie consent');
  banner.innerHTML = [
    '<p>We use cookies to improve your experience and understand how you use our site.',
      ' See our <a href="legal-cookies.html">Cookie Policy</a> and <a href="legal-privacy.html">Privacy Policy</a>.</p>',
    '<div style="display:flex;gap:10px;flex-shrink:0;">',
      '<button class="cookie-btn cookie-btn--essential" onclick="_cookieChoice(\'essential\')">Essential only</button>',
      '<button class="cookie-btn cookie-btn--accept" onclick="_cookieChoice(\'all\')">Accept all</button>',
    '</div>',
  ].join('');
  document.body.appendChild(banner);
  setTimeout(function() {
    banner.classList.add('show');
    /* Push WAB FAB above the cookie banner so it doesn't cover the buttons */
    var fab = document.getElementById('wa-fab');
    if (fab) fab.style.bottom = '110px';
  }, 600);
}

function _cookieChoice(level) {
  try { localStorage.setItem('onera_cookie_consent', level); localStorage.setItem('onera_cookie_date', new Date().toISOString()); } catch(e) {}
  var banner = document.getElementById('cookie-banner');
  if (banner) {
    banner.style.transform = 'translateY(100%)';
    /* Restore WAB FAB to original position */
    var fab = document.getElementById('wa-fab');
    if (fab) fab.style.bottom = '28px';
    setTimeout(function() { banner.remove(); }, 420);
  }
}

function _animateStat(el) {
  if (el.dataset.animated) return;
  el.dataset.animated = '1';
  var raw = el.textContent.trim();
  var match = raw.match(/^([\d.]+)(.*)/);
  if (!match) return;
  var target = parseFloat(match[1]);
  var suffix = match[2];
  var isInt  = raw.indexOf('.') === -1;
  var duration = 1200;
  var start = null;
  function step(ts) {
    if (!start) start = ts;
    var pct    = Math.min((ts - start) / duration, 1);
    var eased  = 1 - Math.pow(1 - pct, 3);
    var value  = isInt ? Math.floor(eased * target) : (eased * target).toFixed(1);
    el.textContent = value + suffix;
    if (pct < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function _injectScrollAnimations() {
  if (document.getElementById('onera-scroll-anim-style')) return;
  var style = document.createElement('style');
  style.id = 'onera-scroll-anim-style';
  style.textContent = [
    '.reveal{opacity:0;transform:translateY(28px);transition:opacity .55s cubic-bezier(.16,1,.3,1),transform .55s cubic-bezier(.16,1,.3,1);}',
    '.reveal.revealed{opacity:1;transform:none;}',
    '.reveal-left{opacity:0;transform:translateX(-24px);transition:opacity .55s cubic-bezier(.16,1,.3,1),transform .55s cubic-bezier(.16,1,.3,1);}',
    '.reveal-left.revealed{opacity:1;transform:none;}',
    '.reveal-scale{opacity:0;transform:scale(.97);transition:opacity .5s cubic-bezier(.16,1,.3,1),transform .5s cubic-bezier(.16,1,.3,1);}',
    '.reveal-scale.revealed{opacity:1;transform:none;}',
    '.reveal-delay-1{transition-delay:.08s!important;}',
    '.reveal-delay-2{transition-delay:.16s!important;}',
    '.reveal-delay-3{transition-delay:.24s!important;}',
    '.reveal-delay-4{transition-delay:.32s!important;}',
    '@media(prefers-reduced-motion:reduce){.reveal,.reveal-left,.reveal-scale{opacity:1!important;transform:none!important;transition:none!important;}.reveal-delay-1,.reveal-delay-2,.reveal-delay-3,.reveal-delay-4{transition-delay:0s!important;}}',
  ].join('');
  document.head.appendChild(style);

  var STAT_SEL = '.stat-num,.sport-stat__num,.corp-stat__num';
  var CARD_SEL = '.fixture-card,.artist-item,.club-pill,.wc-card,.catguide-card,.why-item';

  function runObserver() {
    /* ── Reveal observer (handles .reveal, .reveal-left, .reveal-scale, .reveal-clip, .reveal-line) ── */
    var revEls = document.querySelectorAll('.reveal,.reveal-left,.reveal-scale,.reveal-clip,.reveal-line');
    if (revEls.length) {
      var revObs = new IntersectionObserver(function(entries) {
        entries.forEach(function(e) {
          if (e.isIntersecting) {
            e.target.classList.add('revealed');
            revObs.unobserve(e.target);
          }
        });
      }, { threshold: 0.08 });
      revEls.forEach(function(el) { revObs.observe(el); });
    }

    /* ── Stat counter observer ── */
    var statEls = document.querySelectorAll(STAT_SEL);
    if (statEls.length) {
      var statObs = new IntersectionObserver(function(entries) {
        entries.forEach(function(e) {
          if (e.isIntersecting) { _animateStat(e.target); statObs.unobserve(e.target); }
        });
      }, { threshold: 0.5 });
      statEls.forEach(function(el) { statObs.observe(el); });
    }

    /* ── Staggered card observer ── */
    var cardParents = new Set();
    document.querySelectorAll(CARD_SEL).forEach(function(card) {
      if (card.parentElement) cardParents.add(card.parentElement);
    });
    if (cardParents.size) {
      var cardObs = new IntersectionObserver(function(entries) {
        entries.forEach(function(e) {
          if (!e.isIntersecting) return;
          var cards = e.target.querySelectorAll(CARD_SEL);
          cards.forEach(function(card, idx) {
            var hasDelay = card.classList.contains('reveal-delay-1') || card.classList.contains('reveal-delay-2')
              || card.classList.contains('reveal-delay-3') || card.classList.contains('reveal-delay-4');
            if (!hasDelay) {
              card.style.transitionDelay = Math.min(idx * 75, 300) + 'ms';
            }
            card.classList.add('reveal');
            void card.offsetHeight;
            card.classList.add('revealed');
          });
          cardObs.unobserve(e.target);
        });
      }, { threshold: 0.05 });
      cardParents.forEach(function(parent) { cardObs.observe(parent); });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runObserver);
  } else {
    setTimeout(runObserver, 100);
  }
}

/* ─── Competition label normalisation ───────────────────
   Fixtures carry three overlapping labels: `competition` (the
   machine value), `tag` and `compTag` (display badges, which
   often append a season — "PREMIER LEAGUE · 2026/27"). Filtering
   on the raw value produced duplicate options for the same
   competition, and a mis-encoded separator could surface as a
   U+FFFD replacement character. Fold everything to one canonical
   label before it reaches a dropdown. */
var ONERA_COMP_CANON = {
  'premier league': 'Premier League',
  'pl': 'Premier League',
  'english premier league': 'Premier League',
  'champions league': 'Champions League',
  'ucl': 'Champions League',
  'uefa champions league': 'Champions League',
  'europa league': 'Europa League',
  'uel': 'Europa League',
  'uefa europa league': 'Europa League',
  'conference league': 'Conference League',
  'uecl': 'Conference League',
  'uefa conference league': 'Conference League',
  'europa conference league': 'Conference League',
  'fa cup': 'FA Cup',
  'carabao cup': 'Carabao Cup',
  'efl cup': 'Carabao Cup',
  'league cup': 'Carabao Cup',
  'la liga': 'La Liga',
  'laliga': 'La Liga',
  'serie a': 'Serie A',
  'bundesliga': 'Bundesliga',
  'ligue 1': 'Ligue 1',
  'uefa nations league': 'UEFA Nations League',
  'nations league': 'UEFA Nations League'
};

function oneraCompetitionOf(f) {
  if (!f) return '';
  var c = f.competition || f.tag || f.compTag || '';
  c = String(c);
  /* repair a separator that lost its encoding somewhere upstream */
  c = c.replace(/\uFFFD/g, '·');
  /* drop a trailing season suffix — "La Liga · 2026/27" → "La Liga" */
  c = c.replace(/\s*[·–—|\-\/]?\s*20\d\d\s*[\/–—-]\s*\d{2,4}\s*$/, '');
  c = c.replace(/^\s+|\s+$/g, '');
  if (!c) return '';
  var canon = ONERA_COMP_CANON[c.toLowerCase()];
  return canon || c;
}

/* month bucket key: "2026-08", or "TBC" when there is no date */
function oneraMonthKey(f) {
  return (f && f.date && f.date !== 'TBC') ? String(f.date).slice(0, 7) : 'TBC';
}
function oneraMonthLabel(key) {
  if (key === 'TBC') return 'Date TBC';
  var p = key.split('-');
  var d = new Date(Number(p[0]), Number(p[1]) - 1, 1);
  return d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
}

/* ═══════════════════════════════════════════════════════
   SHARED FIXTURE CARD RENDERER — one implementation for
   every club page, with club crests on each card (crests
   were previously only on the event page). Falls back to
   an initial-letter badge when no crest exists.
═══════════════════════════════════════════════════════ */
function oneraLogoImg(logo, name, size, style) {
  size = size || 24;
  if (!logo) {
    var ini = (name || '?').replace(/^(FC|AFC|AS|AC|SSC|SC|RC|CF|1\.)\s+/i, '').trim().charAt(0).toUpperCase();
    return '<span style="width:' + size + 'px;height:' + size + 'px;border-radius:50%;background:var(--ink);color:var(--bone);display:inline-flex;align-items:center;justify-content:center;font-family:var(--font-mono);font-size:' + Math.round(size * 0.45) + 'px;font-weight:700;flex-shrink:0;' + (style || '') + '" aria-hidden="true">' + ini + '</span>';
  }
  return '<img src="' + logo + '" width="' + size + '" height="' + size + '" loading="lazy" style="object-fit:contain;flex-shrink:0;display:inline-block;vertical-align:middle;' + (style || '') + '" alt="' + (name || '') + '" onerror="this.remove()">';
}

function oneraFixtureCard(f, viewClubKey) {
  var lo = (typeof getLowestPrice === 'function') ? getLowestPrice(f) : null;
  var isHomeForViewer = !!viewClubKey && f.homeShort === viewClubKey;
  var isAwayForViewer = !!viewClubKey && f.awayShort === viewClubKey && f.homeShort !== viewClubKey;
  var d = f.date && f.date !== 'TBC'
    ? new Date(f.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + (f.kickoff && f.kickoff !== 'TBC' ? ' · ' + f.kickoff : '')
    : 'Date TBC';
  var hCrest = oneraLogoImg(f.homeLogo || (typeof TEAM_LOGOS !== 'undefined' && TEAM_LOGOS[f.homeShort]) || null, f.home, 22, 'margin-right:8px;');
  var aCrest = oneraLogoImg(f.awayLogo || (typeof TEAM_LOGOS !== 'undefined' && TEAM_LOGOS[f.awayShort]) || null, f.away, 22, 'margin-right:8px;');
  /* Away fixtures link to the same page as everyone else — the home
     club's page — there is no separate "away" page to route to. A
     HOME / AWAY badge sits in the meta row (in its own flex group with
     the date, so it never collides with it) so it reads at a glance
     which side of the fixture this club page belongs to. The badge is
     omitted entirely on competition pages, where there is no club to
     be relative to. */
  var badge = '';
  if (isHomeForViewer) {
    badge = '<span class="fixture-card__side fixture-card__side--home">Home</span>';
  } else if (isAwayForViewer) {
    badge = '<span class="fixture-card__side fixture-card__side--away">Away</span>';
  }
  var homeNameHtml = isAwayForViewer ? '<span style="font-weight:700;">' + f.home + '</span>' : '<span>' + f.home + '</span>';
  var awayNameHtml = isHomeForViewer
    ? '<span style="font-weight:700;">' + f.away + '</span>' : '<span>' + f.away + '</span>';
  return '<a href="event.html?id=' + f.id + '" class="fixture-card">'
    + '<div class="fixture-card__body">'
    + '<div class="fixture-card__meta"><span class="fixture-card__tag">' + (f.tag || f.compTag || '') + '</span>'
    + '<span style="display:flex;align-items:center;gap:8px;">'
    +   badge
    +   '<span style="opacity:.6;font-size:11px;white-space:nowrap;">' + d + '</span>'
    + '</span></div>'
    + '<div class="fixture-card__teams" style="font-size:20px;">'
    + '<div style="display:flex;align-items:center;">' + hCrest + homeNameHtml + '</div>'
    + '<div style="margin-top:5px;display:flex;align-items:center;">' + aCrest + '<span><span style="color:var(--muted);font-size:.5em;letter-spacing:.3em;">v</span> </span>' + awayNameHtml + '</div>'
    + '</div>'
    + '<div class="fixture-card__venue">' + (f.venue || '') + '</div>'
    + '<div class="fixture-card__footer"><div><span class="pkg-mode-badge pkg-mode-badge--std" style="margin-bottom:4px;display:inline-flex;">' + (lo ? 'FROM' : 'ENQUIRE') + '</span><br>'
    + (lo ? '<span class="fixture-card__price">' + fmt(lo) + '<span class="fixture-card__price-pp"> pp</span></span>' : '<span class="fixture-card__price" style="font-size:12px;letter-spacing:.05em;">Enquire</span>')
    + '</div></div></div></a>';
}

/* ═══════════════════════════════════════════════════════
   FIXTURE FILTER BAR — shared by club pages and competition
   hubs. Built from the site's existing vocabulary: the same
   .chip buttons as browse.html and the same mono-uppercase
   select as the currency picker on event.html. The styles
   below only ever scope inside .onera-fbar; they never touch
   the global .chip rule.
═══════════════════════════════════════════════════════ */
function oneraFilterStyles() {
  if (document.getElementById('onera-fbar-css')) return;
  var s = document.createElement('style');
  s.id = 'onera-fbar-css';
  s.textContent = [
    '.onera-fbar{display:flex;flex-direction:column;gap:12px;margin:0 0 22px;}',
    '.onera-fbar__search{position:relative;}',
    '.onera-fbar__input{width:100%;box-sizing:border-box;background:transparent;border:1px solid var(--line);padding:12px 14px 12px 38px;font-family:var(--font-mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink);outline:none;transition:border-color .15s ease;}',
    '.onera-fbar__input:hover{border-color:var(--ink);}',
    '.onera-fbar__input:focus{border-color:var(--accent);}',
    '.onera-fbar__input:focus-visible{outline:2px solid var(--accent);outline-offset:2px;}',
    '.onera-fbar__icon{position:absolute;left:13px;top:50%;transform:translateY(-50%);font-size:15px;opacity:.4;pointer-events:none;}',
    '.onera-fbar__controls{display:flex;flex-wrap:wrap;align-items:center;gap:8px;}',
    '.onera-fbar__seg{display:flex;flex-wrap:wrap;gap:0;}',
    /* reuse .chip's look, but never transition:all — transform + colour only */
    '.onera-fbar .chip{transition:background-color .15s ease,color .15s ease,border-color .15s ease,transform .15s cubic-bezier(.2,.8,.3,1);}',
    '.onera-fbar__seg .chip{margin-left:-1px;}',
    '.onera-fbar__seg .chip:first-child{margin-left:0;}',
    '.onera-fbar .chip:not(.active):hover{background:var(--bone-soft);color:var(--ink);border-color:var(--ink);}',
    '.onera-fbar .chip.active{background:var(--ink);color:var(--bone);border-color:var(--ink);position:relative;z-index:1;}',
    '.onera-fbar .chip:focus-visible{outline:2px solid var(--accent);outline-offset:2px;z-index:2;}',
    '.onera-fbar .chip:active{transform:translateY(1px);}',
    '.onera-fbar__sel{max-width:100%;background:transparent;border:1px solid var(--line);padding:9px 12px;font-family:var(--font-mono);font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink);cursor:pointer;outline:none;transition:border-color .15s ease,background-color .15s ease;}',
    '.onera-fbar__sel:hover{border-color:var(--ink);background:var(--bone-soft);}',
    '.onera-fbar__sel:focus{border-color:var(--accent);}',
    '.onera-fbar__sel:focus-visible{outline:2px solid var(--accent);outline-offset:2px;}',
    '.onera-fbar__sel:active{border-color:var(--accent);}',
    '.onera-fbar__sel[data-on="1"]{border-color:var(--accent);color:var(--accent-deep);}',
    '.onera-fbar__meta{display:flex;flex-wrap:wrap;align-items:center;gap:14px;font-family:var(--font-mono);font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--muted);}',
    '.onera-fbar__count{color:var(--ink);}',
    '.onera-fbar__reset{background:none;border:0;padding:0;font:inherit;color:var(--accent);cursor:pointer;text-decoration:underline;text-underline-offset:3px;transition:opacity .15s ease,transform .15s cubic-bezier(.2,.8,.3,1);}',
    '.onera-fbar__reset:hover{opacity:.72;}',
    '.onera-fbar__reset:focus-visible{outline:2px solid var(--accent);outline-offset:2px;}',
    '.onera-fbar__reset:active{transform:translateY(1px);}',
    '.onera-fbar__more{display:flex;justify-content:center;margin:28px 0 4px;}',
    '.onera-fbar__morebtn{background:transparent;border:1px solid var(--ink);padding:13px 30px;font-family:var(--font-mono);font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--ink);cursor:pointer;transition:background-color .15s ease,color .15s ease,transform .15s cubic-bezier(.2,.8,.3,1);}',
    '.onera-fbar__morebtn:hover{background:var(--ink);color:var(--bone);}',
    '.onera-fbar__morebtn:focus-visible{outline:2px solid var(--accent);outline-offset:2px;}',
    '.onera-fbar__morebtn:active{transform:translateY(1px);}',
    '.fixture-card__side{font-family:var(--font-mono);font-size:9px;letter-spacing:.14em;text-transform:uppercase;padding:3px 7px;flex-shrink:0;line-height:1.35;}',
    '.fixture-card__side--home{background:var(--accent);color:var(--bone);}',
    '.fixture-card__side--away{background:var(--ink);color:var(--bone);}',
    /* a long competition tag wraps to 2–3 lines on a narrow card; keep the
       badge + date group pinned to the tag's first line instead of floating
       against its vertical centre. Scoped with :has() so only cards that
       actually carry a badge are touched — browsers without :has() simply
       drop the rule and keep today's centring. */
    '.fixture-card__meta:has(.fixture-card__side){align-items:flex-start;gap:8px;}',
    '@media(max-width:600px){',
    '.onera-fbar__controls{gap:6px;}',
    '.onera-fbar .chip{padding:8px 12px;font-size:10px;}',
    /* full-width selects below 600px — at 390px a half-width select
       clips its own "All competitions" label */
    '.onera-fbar__sel{padding:9px 10px;font-size:10px;flex:1 1 100%;min-width:0;}',
    '.onera-fbar__input{font-size:10px;letter-spacing:.08em;}',
    '}'
  ].join('');
  document.head.appendChild(s);
}

/* Accent-insensitive lowercase fold — typing "atletico" must match
   "Atlético", "munchen" must match "München" */
function oneraFoldSearch(s) {
  s = (s || '').toLowerCase();
  try { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {}
  return s;
}

/* Build a folded searchable haystack per fixture once (home, away,
   venue, city, competition/tag, and the human-formatted date string
   so a user can type "aug" or "2027" and match what they see). */
function oneraFixtureHaystack(f) {
  var d = f.date && f.date !== 'TBC'
    ? new Date(f.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    : 'Date TBC';
  return oneraFoldSearch([f.home, f.away, f.venue, f.city, oneraCompetitionOf(f), f.tag, f.compTag, d, f.kickoff].join(' '));
}

function oneraSortFixtures(list) {
  list.sort(function (a, b) {
    var da = (!a.date || a.date === 'TBC') ? '9999' : a.date;
    var db = (!b.date || b.date === 'TBC') ? '9999' : b.date;
    return da < db ? -1 : da > db ? 1 : 0;
  });
  return list;
}

/* De-duplicating collector — domestic and international datasets
   overlap for clubs that appear in both, and a fixture must never
   render twice. */
function oneraMergeFixtures() {
  var out = [], seen = {}, i, j, list, f;
  for (i = 0; i < arguments.length; i++) {
    list = arguments[i];
    if (!list || !list.length) continue;
    for (j = 0; j < list.length; j++) {
      f = list[j];
      if (!f) continue;
      var key = f.id || (f.home + '|' + f.away + '|' + f.date);
      if (seen[key]) continue;
      seen[key] = 1;
      out.push(f);
    }
  }
  return out;
}

/* ═══════════════════════════════════════════════════════
   THE ENGINE. opts:
     el          — grid element the cards render into
     fixtures    — already-merged, already-sorted array
     label       — human name used in placeholder + empty state
     clubKey     — set on club pages; drives HOME/AWAY badge + toggle
     showSide    — home/away/all toggle (club pages only)
     showComp    — competition dropdown (off when the page IS one comp)
═══════════════════════════════════════════════════════ */
function oneraRenderFixtureList(opts) {
  var el = opts.el;
  var fixtures = opts.fixtures;
  var label = opts.label || '';
  var clubKey = opts.clubKey || null;
  var showSide = !!opts.showSide;
  var showComp = !!opts.showComp;
  var baseId = opts.baseId;

  oneraFilterStyles();

  var i;
  for (i = 0; i < fixtures.length; i++) {
    fixtures[i]._search = oneraFixtureHaystack(fixtures[i]);
    fixtures[i]._comp = oneraCompetitionOf(fixtures[i]);
    fixtures[i]._month = oneraMonthKey(fixtures[i]);
  }

  /* distinct option values, taken from the fixtures actually present */
  function distinct(fn) {
    var seen = {}, out = [];
    for (var k = 0; k < fixtures.length; k++) {
      var v = fn(fixtures[k]);
      if (!v || seen[v]) continue;
      seen[v] = 1; out.push(v);
    }
    return out;
  }
  var comps = distinct(function (f) { return f._comp; }).sort();
  var venues = distinct(function (f) { return f.venue; }).sort();
  var months = distinct(function (f) { return f._month; }).sort(function (a, b) {
    if (a === 'TBC') return 1;
    if (b === 'TBC') return -1;
    return a < b ? -1 : a > b ? 1 : 0;
  });

  var state = { q: '', side: 'all', comp: '', venue: '', month: '' };

  /* this bar FILTERS this page's own list — anyone expecting a
     sitewide search gets an explicit escape hatch to browse?q= */
  function allGamesLink(q) {
    return '<div style="grid-column:1/-1;padding:14px 0 0;text-align:center;">'
      + '<a href="browse.html?q=' + encodeURIComponent(q) + '" style="font-family:var(--font-mono);font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--accent);text-decoration:underline;text-underline-offset:3px;">Search all fixtures for “' + q + '” →</a>'
      + '</div>';
  }

  function activeFilterWords() {
    var parts = [];
    if (state.side === 'home') parts.push('Home only');
    if (state.side === 'away') parts.push('Away only');
    if (state.comp) parts.push(state.comp);
    if (state.venue) parts.push(state.venue);
    if (state.month) parts.push(oneraMonthLabel(state.month));
    if (state.q) parts.push('“' + state.q + '”');
    return parts;
  }

  var countEl = null, resetEl = null, moreWrap = null, moreBtn = null;

  function matches(f) {
    if (state.side === 'home' && !(clubKey && f.homeShort === clubKey)) return false;
    if (state.side === 'away' && !(clubKey && f.awayShort === clubKey && f.homeShort !== clubKey)) return false;
    if (state.comp && f._comp !== state.comp) return false;
    if (state.venue && f.venue !== state.venue) return false;
    if (state.month && f._month !== state.month) return false;
    if (state.q) {
      /* tokenised AND-match, "v"/"vs" connectors ignored — so
         "arsenal v chelsea" works the same as "chelsea" here */
      var toks = oneraFoldSearch(state.q).split(/\s+/).filter(function (t) {
        return t && t !== 'v' && t !== 'vs' && t !== 'x' && t !== '-';
      });
      for (var ti = 0; ti < toks.length; ti++) {
        if (f._search.indexOf(toks[ti]) === -1) return false;
      }
    }
    return true;
  }

  /* Long lists (Serie A ships 133) render a page at a time. paint()
     draws the current page; renderList() is what every filter calls,
     so changing a filter always drops back to page one. */
  var PAGE_SIZE = 24;
  var limit = PAGE_SIZE;

  function paint() {
    var shown = fixtures.filter(matches);
    var words = activeFilterWords();
    var slice = shown.slice(0, limit);

    if (countEl) {
      countEl.textContent = slice.length < shown.length
        ? 'Showing ' + slice.length + ' of ' + shown.length
        : shown.length + (shown.length === 1 ? ' fixture' : ' fixtures');
    }
    if (resetEl) {
      resetEl.style.display = words.length ? '' : 'none';
    }
    if (moreBtn) {
      var rest = shown.length - slice.length;
      moreWrap.style.display = rest > 0 ? '' : 'none';
      moreBtn.textContent = 'Load ' + Math.min(PAGE_SIZE, rest) + ' more';
    }

    if (!shown.length) {
      var msg = 'No ' + (label ? label + ' ' : '') + 'fixtures match';
      msg += words.length ? ': ' + words.join(' · ') : ' these filters';
      el.innerHTML = '<div style="grid-column:1/-1;padding:40px 0 0;text-align:center;color:var(--muted);font-family:var(--font-mono);font-size:11px;letter-spacing:.15em;text-transform:uppercase;line-height:1.8;">' + msg + '</div>'
        + (state.q ? allGamesLink(state.q) : '');
      return;
    }
    el.innerHTML = slice.map(function (f) { return oneraFixtureCard(f, clubKey); }).join('')
      + (state.q ? allGamesLink(state.q) : '');
  }

  function renderList() { limit = PAGE_SIZE; paint(); }

  /* ── build the bar once, immediately before the grid, inside the
     same parent. Guard against re-renders so typing state is
     preserved and we never stack two bars. ── */
  var barId = baseId + '-fbar';
  if (el.parentNode && !document.getElementById(barId)) {
    var bar = document.createElement('div');
    bar.className = 'onera-fbar';
    bar.id = barId;

    /* free-text search */
    var searchWrap = document.createElement('div');
    searchWrap.className = 'onera-fbar__search';
    var input = document.createElement('input');
    input.type = 'text';
    input.id = baseId + '-search';
    input.className = 'onera-fbar__input';
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('aria-label', 'Filter ' + (label || 'fixtures'));
    input.placeholder = 'FILTER ' + (label ? label.toUpperCase() + ' ' : '') + 'FIXTURES — OPPONENT, VENUE, DATE…';
    input.addEventListener('input', function () { state.q = input.value.replace(/^\s+|\s+$/g, ''); renderList(); });
    var icon = document.createElement('span');
    icon.className = 'onera-fbar__icon';
    icon.textContent = '⌕';
    icon.setAttribute('aria-hidden', 'true');
    searchWrap.appendChild(input);
    searchWrap.appendChild(icon);
    bar.appendChild(searchWrap);

    var controls = document.createElement('div');
    controls.className = 'onera-fbar__controls';

    /* home / away / all */
    var sideBtns = [];
    if (showSide && clubKey) {
      var seg = document.createElement('div');
      seg.className = 'onera-fbar__seg';
      seg.setAttribute('role', 'group');
      seg.setAttribute('aria-label', 'Home or away');
      ['all', 'home', 'away'].forEach(function (side) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip' + (side === 'all' ? ' active' : '');
        b.textContent = side === 'all' ? 'All' : side === 'home' ? 'Home' : 'Away';
        b.setAttribute('data-side', side);
        b.setAttribute('aria-pressed', side === 'all' ? 'true' : 'false');
        b.addEventListener('click', function () {
          state.side = side;
          sideBtns.forEach(function (o) {
            var on = o.getAttribute('data-side') === side;
            o.className = 'chip' + (on ? ' active' : '');
            o.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
          renderList();
        });
        sideBtns.push(b);
        seg.appendChild(b);
      });
      controls.appendChild(seg);
    }

    /* dropdowns — only rendered when there is more than one value to
       choose between, so a single-venue page isn't given a dead control */
    function addSelect(key, allLabel, values, labelFn) {
      if (values.length < 2) return null;
      var sel = document.createElement('select');
      sel.className = 'onera-fbar__sel';
      sel.id = baseId + '-' + key;
      sel.setAttribute('aria-label', allLabel);
      sel.appendChild(new Option(allLabel, ''));
      values.forEach(function (v) { sel.appendChild(new Option(labelFn ? labelFn(v) : v, v)); });
      sel.addEventListener('change', function () {
        state[key] = sel.value;
        sel.setAttribute('data-on', sel.value ? '1' : '0');
        renderList();
      });
      controls.appendChild(sel);
      return sel;
    }

    var compSel = showComp ? addSelect('comp', 'All competitions', comps) : null;
    var venueSel = addSelect('venue', 'All venues', venues);
    var monthSel = addSelect('month', 'All months', months, oneraMonthLabel);

    bar.appendChild(controls);

    /* count + reset */
    var meta = document.createElement('div');
    meta.className = 'onera-fbar__meta';
    countEl = document.createElement('span');
    countEl.className = 'onera-fbar__count';
    countEl.id = baseId + '-count';
    countEl.setAttribute('aria-live', 'polite');
    resetEl = document.createElement('button');
    resetEl.type = 'button';
    resetEl.className = 'onera-fbar__reset';
    resetEl.id = baseId + '-reset';
    resetEl.textContent = 'Reset filters';
    resetEl.style.display = 'none';
    resetEl.addEventListener('click', function () {
      state.q = ''; state.side = 'all'; state.comp = ''; state.venue = ''; state.month = '';
      input.value = '';
      sideBtns.forEach(function (o) {
        var on = o.getAttribute('data-side') === 'all';
        o.className = 'chip' + (on ? ' active' : '');
        o.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      [compSel, venueSel, monthSel].forEach(function (s) {
        if (s) { s.value = ''; s.setAttribute('data-on', '0'); }
      });
      renderList();
      input.focus();
    });
    meta.appendChild(countEl);
    meta.appendChild(resetEl);
    bar.appendChild(meta);

    el.parentNode.insertBefore(bar, el);

    /* "Load more" lives AFTER the grid and outside it, so redrawing
       el.innerHTML (including the empty state) never destroys it */
    moreWrap = document.createElement('div');
    moreWrap.className = 'onera-fbar__more';
    moreWrap.id = baseId + '-more';
    moreBtn = document.createElement('button');
    moreBtn.type = 'button';
    moreBtn.className = 'onera-fbar__morebtn';
    moreBtn.id = baseId + '-morebtn';
    moreBtn.addEventListener('click', function () {
      limit += PAGE_SIZE;
      paint();
      /* keep the button under the thumb/cursor rather than yanking
         the page, but move focus on if it just disappeared */
      if (moreWrap.style.display === 'none') el.focus && el.focus();
      else moreBtn.focus();
    });
    moreWrap.appendChild(moreBtn);
    if (el.nextSibling) el.parentNode.insertBefore(moreWrap, el.nextSibling);
    else el.parentNode.appendChild(moreWrap);
  } else {
    countEl = document.getElementById(baseId + '-count');
    resetEl = document.getElementById(baseId + '-reset');
    moreWrap = document.getElementById(baseId + '-more');
    moreBtn = document.getElementById(baseId + '-morebtn');
  }

  renderList();
}

function renderClubFixtures(clubKey, elId) {
  var el = document.getElementById(elId);
  if (!el) return;
  /* A club's own page shows both its home fixtures and its away
     fixtures. Every fixture still has exactly one underlying page —
     owned by the home club — so an away fixture card here links to
     that same home-club page rather than a separate one.
     Domestic and international fixtures are MERGED, not either/or:
     a club with both a domestic league and a European campaign used
     to silently lose the European half. */
  var domestic = [], intl = [];
  try {
    domestic = getFixtures().filter(function (f) { return f.homeShort === clubKey || f.awayShort === clubKey; });
  } catch (e) {}
  if (typeof getIntlFixtures === 'function') {
    try {
      intl = getIntlFixtures().filter(function (f) { return f.homeShort === clubKey || f.awayShort === clubKey; });
    } catch (e) {}
  }
  if (!intl.length && typeof getIntlFixturesByClub === 'function') {
    try { intl = getIntlFixturesByClub(clubKey); } catch (e) {}
  }
  var fixtures = oneraMergeFixtures(domestic, intl);

  if (!fixtures.length) {
    el.innerHTML = '<div style="padding:40px;text-align:center;color:var(--muted);font-family:var(--font-mono);font-size:11px;letter-spacing:.15em;">No upcoming fixtures</div>';
    return;
  }
  oneraSortFixtures(fixtures);

  /* club's display name, for the placeholder + empty state */
  var clubDisplayName = fixtures[0]
    ? (fixtures[0].homeShort === clubKey ? fixtures[0].home : fixtures[0].away)
    : clubKey;

  oneraRenderFixtureList({
    el: el,
    baseId: elId,
    fixtures: fixtures,
    label: clubDisplayName,
    clubKey: clubKey,
    showSide: true,
    showComp: true
  });
}

/* Competition hub pages. `competition` is matched against the same
   canonical label the dropdowns use, so "La Liga · 2026/27" and
   "La Liga" both land in the same bucket. Home/away is meaningless
   here (there is no club to be relative to) so that toggle is off,
   as is the competition dropdown — the page IS the competition. */
function renderCompetitionFixtures(competition, elId) {
  var el = document.getElementById(elId);
  if (!el) return;
  var want = oneraCompetitionOf({ competition: competition });
  var domestic = [], intl = [];
  function pick(list) {
    return list.filter(function (f) { return oneraCompetitionOf(f) === want; });
  }
  if (typeof getFixtures === 'function') {
    try { domestic = pick(getFixtures()); } catch (e) {}
  }
  if (typeof getIntlFixtures === 'function') {
    try { intl = pick(getIntlFixtures()); } catch (e) {}
  }
  var fixtures = oneraMergeFixtures(domestic, intl);

  if (!fixtures.length) {
    /* Honest empty state — never invent fixtures to fill the grid. */
    el.innerHTML = '<div style="grid-column:1/-1;padding:40px;text-align:center;color:var(--muted);font-family:var(--font-mono);font-size:11px;letter-spacing:.15em;text-transform:uppercase;line-height:1.9;">No ' + want + ' fixtures are on sale yet<br><span style="text-transform:none;letter-spacing:.04em;font-family:var(--font-body);font-size:13px;">Dates are released by the league — pick a club below, or <a href="enquiry.html" style="color:var(--accent);">ask a host</a>.</span></div>';
    return;
  }
  oneraSortFixtures(fixtures);

  oneraRenderFixtureList({
    el: el,
    baseId: elId,
    fixtures: fixtures,
    label: want,
    clubKey: null,
    showSide: false,
    showComp: false
  });
}

/* ═══════════════════════════════════════════════════════
   Ticket-quantity picker for the single-event sport pages
   (boxing, tennis, F1). Those pages already say WHAT you are
   buying via the Standard/Hospitality tier links, but sent the
   enquiry without ever asking HOW MANY — so every enquiry needed
   a follow-up message before a host could quote. This injects one
   quantity control per event and folds the choice into whichever
   tier link is clicked. Concerts has its own richer section +
   quantity form and is deliberately left alone.
═══════════════════════════════════════════════════════ */
(function () {
  'use strict';

  function injectCss() {
    if (document.getElementById('onera-qty-css')) return;
    var s = document.createElement('style');
    s.id = 'onera-qty-css';
    s.textContent = [
      '.onera-qty{display:flex;align-items:center;gap:10px;margin:0 0 14px;flex-wrap:wrap;}',
      '.onera-qty__label{font-family:var(--font-mono);font-size:8px;letter-spacing:.22em;text-transform:uppercase;color:var(--muted);}',
      '.onera-qty__sel{background:transparent;border:1px solid var(--line);padding:9px 12px;font-family:var(--font-mono);font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink);cursor:pointer;outline:none;transition:border-color .15s ease;}',
      '.onera-qty__sel:hover{border-color:var(--ink);}',
      '.onera-qty__sel:focus-visible{outline:2px solid var(--accent);outline-offset:2px;}',
      '.onera-qty__hint{font-family:var(--font-mono);font-size:9px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);opacity:.75;}'
    ].join('');
    document.head.appendChild(s);
  }

  var QTYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10+'];

  function build(tierBlock, idx) {
    var wrap = document.createElement('div');
    wrap.className = 'onera-qty';
    var id = 'onera-qty-' + idx;

    var label = document.createElement('label');
    label.className = 'onera-qty__label';
    label.setAttribute('for', id);
    label.textContent = 'How many tickets?';

    var sel = document.createElement('select');
    sel.className = 'onera-qty__sel';
    sel.id = id;
    QTYS.forEach(function (q) {
      var o = document.createElement('option');
      o.textContent = q;
      if (q === '2') o.selected = true;
      sel.appendChild(o);
    });

    var hint = document.createElement('span');
    hint.className = 'onera-qty__hint';
    hint.textContent = 'Seated together where available';

    wrap.appendChild(label);
    wrap.appendChild(sel);
    wrap.appendChild(hint);
    tierBlock.parentNode.insertBefore(wrap, tierBlock);

    /* fold the choice into the tier link at click time, so the
       enquiry form receives it as ?guests= like every other page */
    tierBlock.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[href*="enquiry.html"]') : null;
      if (!a) return;
      var href = a.getAttribute('href').replace(/([&?])guests=[^&]*/g, '');
      href += (href.indexOf('?') === -1 ? '?' : '&') + 'guests=' + encodeURIComponent(sel.value);
      a.setAttribute('href', href);
    });
  }

  function init() {
    /* concerts already asks for section + quantity — don't double up */
    if (document.querySelector('.gig-enquire')) return;
    var blocks = document.querySelectorAll('.tier-options');
    if (!blocks.length) return;
    injectCss();
    for (var i = 0; i < blocks.length; i++) {
      if (blocks[i].previousElementSibling &&
          blocks[i].previousElementSibling.className === 'onera-qty') continue;
      build(blocks[i], i);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* ═══════════════════════════════════════════════════════
   Filter bar for the single-sport pages (boxing, tennis, F1).
   Football has one already via oneraRenderFixtureList, but those
   pages are data-driven; these three are static markup, so this
   reads the rendered cards and filters the DOM in place. Every
   option is derived from what is actually on the page, so the bar
   can never offer a choice that returns nothing.
═══════════════════════════════════════════════════════ */
(function () {
  'use strict';

  function css() {
    if (document.getElementById('onera-sfilter-css')) return;
    var s = document.createElement('style');
    s.id = 'onera-sfilter-css';
    s.textContent = [
      '.onera-sfilter{display:flex;flex-direction:column;gap:12px;margin:0 0 26px;}',
      '.onera-sfilter__row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;}',
      '.onera-sfilter__search{position:relative;}',
      '.onera-sfilter__input{width:100%;box-sizing:border-box;background:transparent;border:1px solid var(--line);padding:12px 14px 12px 38px;font-family:var(--font-mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink);outline:none;transition:border-color .15s ease;}',
      '.onera-sfilter__input:hover{border-color:var(--ink);}',
      '.onera-sfilter__input:focus{border-color:var(--accent);}',
      '.onera-sfilter__input:focus-visible{outline:2px solid var(--accent);outline-offset:2px;}',
      '.onera-sfilter__icon{position:absolute;left:13px;top:50%;transform:translateY(-50%);font-size:15px;opacity:.4;pointer-events:none;}',
      '.onera-sfilter__sel{background:transparent;border:1px solid var(--line);padding:9px 12px;font-family:var(--font-mono);font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink);cursor:pointer;outline:none;transition:border-color .15s ease;}',
      '.onera-sfilter__sel:hover{border-color:var(--ink);}',
      '.onera-sfilter__sel:focus-visible{outline:2px solid var(--accent);outline-offset:2px;}',
      '.onera-sfilter__sel[data-on="1"]{border-color:var(--accent);color:var(--accent-deep);}',
      '.onera-sfilter__meta{display:flex;flex-wrap:wrap;align-items:center;gap:14px;font-family:var(--font-mono);font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--muted);}',
      '.onera-sfilter__count{color:var(--ink);}',
      '.onera-sfilter__reset{background:none;border:0;padding:0;font:inherit;color:var(--accent);cursor:pointer;text-decoration:underline;text-underline-offset:3px;transition:opacity .15s ease;}',
      '.onera-sfilter__reset:hover{opacity:.72;}',
      '.onera-sfilter__reset:focus-visible{outline:2px solid var(--accent);outline-offset:2px;}',
      '.onera-sfilter__empty{padding:40px 0;text-align:center;color:var(--muted);font-family:var(--font-mono);font-size:11px;letter-spacing:.15em;text-transform:uppercase;line-height:1.8;}',
      '@media(max-width:600px){.onera-sfilter__sel{width:100%;}}'
    ].join('');
    document.head.appendChild(s);
  }

  var ACCENTS = /[̀-ͯ]/g;

  function fold(s) {
    s = (s || '').toLowerCase();
    try { s = s.normalize('NFD').replace(ACCENTS, ''); } catch (e) {}
    return s;
  }

  var MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

  /* "8 Aug 2026" and "30 October - 1 November 2026" both fold to a
     sortable YYYY-MM key; ranges take their first month. */
  function monthKey(text) {
    var t = fold(text);
    var year = (t.match(/20\d\d/) || [])[0];
    if (!year) return null;
    var best = -1, at = Infinity;
    for (var i = 0; i < MONTHS.length; i++) {
      var idx = t.indexOf(MONTHS[i]);
      if (idx !== -1 && idx < at) { at = idx; best = i; }
    }
    return best === -1 ? null : year + '-' + ('0' + (best + 1)).slice(-2);
  }

  function monthLabel(key) {
    var p = key.split('-');
    return MONTHS[+p[1] - 1].toUpperCase() + ' ' + p[0];
  }

  function init() {
    var section = document.querySelector('.roster-section');
    if (!section) return;
    var items = section.querySelectorAll('.event-item');
    if (items.length < 4) return;

    css();

    var recs = [];
    for (var i = 0; i < items.length; i++) {
      var el = items[i];
      var d = el.querySelector('.event-item__date, .gp-row__date');
      var v = el.querySelector('.event-item__venue, .event-item__tour, .gp-row__circuit');
      var c = el.querySelector('.event-item__sport');
      recs.push({
        el: el,
        month: monthKey(d ? d.textContent : ''),
        venue: v ? v.textContent.trim() : '',
        cat: c ? c.textContent.trim() : '',
        search: fold(el.textContent)
      });
    }

    var months = [], venues = [], cats = [];
    recs.forEach(function (r) {
      if (r.month && months.indexOf(r.month) === -1) months.push(r.month);
      if (r.venue && venues.indexOf(r.venue) === -1) venues.push(r.venue);
      if (r.cat && cats.indexOf(r.cat) === -1) cats.push(r.cat);
    });
    months.sort();
    venues.sort();
    cats.sort();

    var state = { q: '', month: '', venue: '', cat: '' };

    var bar = document.createElement('div');
    bar.className = 'onera-sfilter';

    var sw = document.createElement('div');
    sw.className = 'onera-sfilter__search';
    var input = document.createElement('input');
    input.type = 'text';
    input.className = 'onera-sfilter__input';
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('aria-label', 'Filter events');
    input.placeholder = 'FILTER - NAME, VENUE, DATE...';
    var ic = document.createElement('span');
    ic.className = 'onera-sfilter__icon';
    ic.textContent = '⌕';
    ic.setAttribute('aria-hidden', 'true');
    sw.appendChild(input);
    sw.appendChild(ic);
    bar.appendChild(sw);

    var row = document.createElement('div');
    row.className = 'onera-sfilter__row';

    function addSel(list, key, allLabel, labeller) {
      if (list.length < 2) return null;
      var sel = document.createElement('select');
      sel.className = 'onera-sfilter__sel';
      sel.setAttribute('aria-label', allLabel);
      var o0 = document.createElement('option');
      o0.value = '';
      o0.textContent = allLabel;
      sel.appendChild(o0);
      list.forEach(function (val) {
        var o = document.createElement('option');
        o.value = val;
        o.textContent = labeller ? labeller(val) : val;
        sel.appendChild(o);
      });
      sel.addEventListener('change', function () {
        state[key] = sel.value;
        sel.setAttribute('data-on', sel.value ? '1' : '0');
        apply();
      });
      row.appendChild(sel);
      return sel;
    }

    var catSel = addSel(cats, 'cat', 'All categories');
    var venSel = addSel(venues, 'venue', 'All venues');
    var monSel = addSel(months, 'month', 'All months', monthLabel);
    if (row.children.length) bar.appendChild(row);

    var meta = document.createElement('div');
    meta.className = 'onera-sfilter__meta';
    var count = document.createElement('span');
    count.className = 'onera-sfilter__count';
    count.setAttribute('aria-live', 'polite');
    var reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'onera-sfilter__reset';
    reset.textContent = 'Reset filters';
    reset.style.display = 'none';
    reset.addEventListener('click', function () {
      state = { q: '', month: '', venue: '', cat: '' };
      input.value = '';
      [catSel, venSel, monSel].forEach(function (s) {
        if (s) { s.value = ''; s.setAttribute('data-on', '0'); }
      });
      apply();
      input.focus();
    });
    meta.appendChild(count);
    meta.appendChild(reset);
    bar.appendChild(meta);

    var empty = document.createElement('div');
    empty.className = 'onera-sfilter__empty';
    empty.style.display = 'none';

    input.addEventListener('input', function () {
      state.q = input.value.replace(/^\s+|\s+$/g, '');
      apply();
    });

    function apply() {
      var toks = fold(state.q).split(/\s+/).filter(function (t) {
        return t && t !== 'v' && t !== 'vs';
      });
      var shown = 0;
      recs.forEach(function (r) {
        var ok = true;
        if (state.month && r.month !== state.month) ok = false;
        if (ok && state.venue && r.venue !== state.venue) ok = false;
        if (ok && state.cat && r.cat !== state.cat) ok = false;
        if (ok) {
          for (var t = 0; t < toks.length; t++) {
            if (r.search.indexOf(toks[t]) === -1) { ok = false; break; }
          }
        }
        r.el.style.display = ok ? '' : 'none';
        if (ok) shown++;
      });
      count.textContent = shown === recs.length
        ? recs.length + (recs.length === 1 ? ' event' : ' events')
        : 'Showing ' + shown + ' of ' + recs.length;
      var active = [];
      if (state.cat) active.push(state.cat);
      if (state.venue) active.push(state.venue);
      if (state.month) active.push(monthLabel(state.month));
      if (state.q) active.push('"' + state.q + '"');
      reset.style.display = active.length ? '' : 'none';
      empty.style.display = shown ? 'none' : '';
      empty.textContent = 'Nothing matches: ' + active.join(' · ');
    }

    var head = section.querySelector('.roster-head');
    if (head && head.nextSibling) section.insertBefore(bar, head.nextSibling);
    else section.insertBefore(bar, section.firstChild);
    section.appendChild(empty);
    apply();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

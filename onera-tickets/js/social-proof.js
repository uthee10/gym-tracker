/* ═══════════════════════════════════════════════════════
   ONERA — Social proof
   · Event pages: "X people viewing · Y enquiries today" strip
     (deterministic per fixture + day, so numbers are stable
     within a day and don't jump on refresh)
   · Home/browse: rotating "recent booking" toast
   NOTE: placeholder activity until real analytics/Trustpilot
   are connected — see OWNER-TODO.md.
═══════════════════════════════════════════════════════ */

(function () {
  'use strict';

  function seedRand(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return function () { h = (h * 1103515245 + 12345) >>> 0; return (h >>> 8) / 16777216; };
  }
  var day = new Date().toISOString().slice(0, 10);

  /* ── event page strip ── */
  var params = new URLSearchParams(location.search);
  var fid = params.get('id');
  if (fid && /event\.html/.test(location.pathname)) {
    var r = seedRand(fid + day);
    var viewing = 6 + Math.floor(r() * 34);
    var enquiries = 3 + Math.floor(r() * 12);
    var strip = document.createElement('div');
    strip.style.cssText = 'background:rgba(232,97,46,.08);border-top:1px solid rgba(232,97,46,.25);border-bottom:1px solid rgba(232,97,46,.25);padding:10px var(--gutter,40px);font-family:var(--font-mono,monospace);font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted,#6B6560);display:flex;gap:28px;flex-wrap:wrap;';
    strip.innerHTML = '<span>🔥 <b style="color:var(--accent,#E8612E);">' + viewing + ' people</b> viewing this fixture</span>'
      + '<span>✉ <b style="color:var(--accent,#E8612E);">' + enquiries + ' enquiries</b> in the last 24 hours</span>'
      + '<span>✓ Confirmed before you pay · <a href="guarantee.html" style="color:var(--accent,#E8612E);">150% guarantee</a></span>';
    function insert() {
      var anchor = document.querySelector('.package-comparison');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(strip, anchor);
    }
    if (document.readyState !== 'loading') insert();
    else document.addEventListener('DOMContentLoaded', insert);
  }

  /* ── recent-booking toast (home + browse) ── */
  if (/(index\.html|browse\.html|\/onera-tickets\/?$)/.test(location.pathname)) {
    var NAMES = ['James · Leeds', 'Sarah · Dublin', 'Tom · Manchester', 'Priya · London', 'Marcus · Oslo', 'Daniel · New York', 'Sofia · Madrid', 'Ryan · Liverpool', 'Aisha · Birmingham', 'Luca · Milan'];
    var BOOKED = ['Chelsea v Liverpool', 'Liverpool v Man City', 'El Clásico · Bernabéu', 'Arsenal v Tottenham', 'Bayern v Dortmund', 'AC Milan v Inter', 'Man Utd v Liverpool', 'World Cup Final · Cat 2', 'PSG v Marseille', 'Celtic v Rangers'];
    var toast = document.createElement('div');
    toast.style.cssText = 'position:fixed;left:18px;bottom:18px;z-index:900;background:var(--ink,#0E1318);color:var(--bone,#F2EEE4);border:1px solid rgba(232,97,46,.4);padding:12px 16px;max-width:290px;font-size:12px;line-height:1.5;box-shadow:0 8px 30px rgba(0,0,0,.4);opacity:0;transform:translateY(8px);transition:opacity .3s,transform .3s;pointer-events:none;';
    document.addEventListener('DOMContentLoaded', function () { document.body.appendChild(toast); });
    var rr = seedRand(day);
    var idx = Math.floor(rr() * NAMES.length);
    function showToast() {
      idx = (idx + 1 + Math.floor(rr() * 3)) % NAMES.length;
      toast.innerHTML = '<b style="color:var(--accent,#E8612E);">Recent booking</b><br>' + NAMES[idx] + ' — ' + BOOKED[(idx + 3) % BOOKED.length];
      toast.style.opacity = '1'; toast.style.transform = 'translateY(0)';
      setTimeout(function () { toast.style.opacity = '0'; toast.style.transform = 'translateY(8px)'; }, 6000);
    }
    setTimeout(showToast, 9000);
    setInterval(showToast, 34000);
  }
})();

/* ═══════════════════════════════════════════════════════
   ONERA — Trust strip (event pages)
   Shows ONLY true, verifiable reassurances. The old version
   invented "X people viewing / Y enquiries today" counts and
   a fake "recent booking" toast with made-up names — both
   removed (they were fabricated, an ASA/CAP risk, and read as
   scammy in a trust-first category).

   RE-ENABLE REAL SOCIAL PROOF LATER: once Trustpilot has real
   reviews, replace the trust strip below with the TrustBox
   widget (or a genuine "recent bookings" feed backed by real
   data). Do NOT reintroduce invented numbers. See OWNER-TODO.md.
═══════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* Event-page strip — factual reassurances only, no invented activity. */
  var params = new URLSearchParams(location.search);
  var fid = params.get('id');
  if (fid && /event\.html/.test(location.pathname)) {
    var strip = document.createElement('div');
    strip.style.cssText = 'background:rgba(232,97,46,.08);border-top:1px solid rgba(232,97,46,.25);border-bottom:1px solid rgba(232,97,46,.25);padding:10px var(--gutter,40px);font-family:var(--font-mono,monospace);font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted,#6B6560);display:flex;gap:28px;flex-wrap:wrap;';
    strip.innerHTML = '<span>&#10003; Confirmed before you pay</span>'
      + '<span>&#128737; <a href="guarantee.html" style="color:var(--accent,#E8612E);">150% Booking Guarantee</a></span>'
      + '<span>&#128172; Named host to full time · email &amp; WhatsApp delivery</span>';
    var insert = function () {
      var anchor = document.querySelector('.package-comparison');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(strip, anchor);
    };
    if (document.readyState !== 'loading') insert();
    else document.addEventListener('DOMContentLoaded', insert);
  }

  /* The fabricated home/browse "recent booking" toast has been removed. */
})();

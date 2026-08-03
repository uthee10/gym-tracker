/* ═══════════════════════════════════════════════════════
   ONERA — Seller registry (backend-only)
   Models the real suppliers Onera sources tickets from.
   NEVER rendered on any public page — admin.html Sellers
   tab and js/data.js sellerId resolution are the only
   consumers. Missing real values stay as visible
   [REQUIRED BEFORE LAUNCH] placeholders — never fabricate
   a seller name, licence number, or address.

   No dependencies, and no load-order dependency on js/data.js or
   js/business-config.js — this file only needs to load before any
   code that calls oneraGetSeller() or reads ONERA_SELLERS. In
   admin.html that's the inline Sellers-tab scripts, which only run
   on tab-click (well after all <script> tags have parsed), so it is
   safe to include this after data.js/business-config.js as admin.html
   currently does.
═══════════════════════════════════════════════════════ */

var ONERA_SELLERS = [
  {
    id:               'seller-primary',
    legalName:        '[REQUIRED BEFORE LAUNCH: primary supplier legal name]',
    jurisdiction:     '[REQUIRED BEFORE LAUNCH: primary supplier jurisdiction]',
    registeredAddress:'[REQUIRED BEFORE LAUNCH: primary supplier registered address]',
    disputeContact:   '[REQUIRED BEFORE LAUNCH: primary supplier dispute contact]',
    isDefault:        true
  }
];

/* Returns the seller record for a given id, or the default
   seller if the id is unset/unknown. Never returns undefined. */
function oneraGetSeller(sellerId) {
  var found = ONERA_SELLERS.filter(function (s) { return s.id === sellerId; })[0];
  if (found) return found;
  return ONERA_SELLERS.filter(function (s) { return s.isDefault; })[0] || ONERA_SELLERS[0];
}

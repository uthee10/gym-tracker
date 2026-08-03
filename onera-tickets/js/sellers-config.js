/* ═══════════════════════════════════════════════════════
   ONERA — Seller registry (backend-only)
   Models the real suppliers Onera sources tickets from.
   NEVER rendered on any public page — admin.html Sellers
   tab and js/data.js sellerId resolution are the only
   consumers. Missing real values stay as visible
   [REQUIRED BEFORE LAUNCH] placeholders — never fabricate
   a seller name, licence number, or address.

   Loaded before js/data.js and admin.html's inline scripts.
   No dependencies.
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

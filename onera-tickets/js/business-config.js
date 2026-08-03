/* ═══════════════════════════════════════════════════════
   ONERA — Central business configuration
   Single source of truth for legal identity, contact
   channels, and feature flags. Missing real values stay as
   visible [REQUIRED BEFORE LAUNCH] placeholders — never
   fabricate a company number, address, phone, or review
   count. Flip a feature flag to false to hide a claim
   sitewide until the underlying thing is real.

   Loaded before js/nav.js on every page. No dependencies.
═══════════════════════════════════════════════════════ */

var ONERA_CONFIG = {
  legalName:               '[REQUIRED BEFORE LAUNCH: legal business name of the UAE-registered entity]',
  tradingName:              'Onera Hospitality',
  companyNumber:            '[REQUIRED BEFORE LAUNCH: UAE trade licence number]',
  jurisdiction:             '[REQUIRED BEFORE LAUNCH: UAE jurisdiction — e.g. specific emirate or free zone]',
  registeredAddress:        '[REQUIRED BEFORE LAUNCH: UAE registered address]',
  customerServiceAddress:   '[REQUIRED BEFORE LAUNCH: UAE or legally compliant service address]',
  vatNumber:                '',
  vatRegistered:            false,
  vatStatusConfirmed:       false,   // set true once the owner has actually confirmed VAT/tax status either way

  supportEmail:             'hosts@onera.co.uk',
  whatsapp:                 '+447359915354',
  whatsappLink:             'https://wa.me/447359915354',
  supportHours:             '09:00–22:00 daily',
  matchdaySupportHours:     '[REQUIRED BEFORE LAUNCH: confirm matchday support hours]',

  trustpilotUrl:            '',
  googleBusinessUrl:        '',
  socialProfiles: {
    instagram: 'https://instagram.com/onerahospitality',
    tiktok:    'https://www.tiktok.com/@onerahospitality',
    x:         '',
    facebook:  ''
  },

  stripe: {
    publishableKey: '',
    configured: false
  },
  formspree: {
    checkoutFormId:      '',
    enquiryFormId:       '',
    newsletterEndpoint:  ''
  },

  flags: {
    guaranteeEnabled:      true,
    reviewsEnabled:        false,
    liveActivityEnabled:   false,
    checkoutEnabled:       false,
    paymentLogosEnabled:   false
  }
};

/* Core disclosure — required in footer, event pages, pre-payment,
   FAQ, Terms. Do not bury exclusively in legal pages. */
function oneraCoreDisclosure() {
  return 'Onera Hospitality is a secondary ticket marketplace connecting buyers and sellers of football tickets and hospitality experiences. Onera is not a football club, box office or official partner unless expressly stated on the relevant listing. Prices may be above or below the original face value.';
}

/* Onera Buyer Protection — replaces the old "150% Booking Guarantee".
   Replacement first, refund only if a suitable replacement can't be
   supplied in time. No travel/accommodation promise, no extra cash. */
function oneraBuyerProtectionSummary() {
  return 'If confirmed tickets are not delivered in time for attendance, Onera will first attempt to provide equivalent or upgraded replacements. If suitable replacements cannot be supplied in time, the ticket purchase price will be refunded in accordance with the Onera Terms and Conditions.';
}

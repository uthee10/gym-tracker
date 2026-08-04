# Onera — Owner To-Do

## Phase 1 (trust & legal honesty) — status as of 2026-08-02

Done in code: 150% guarantee replaced sitewide with Onera Buyer Protection — this cleanup wasn't limited to the handful of central pages (home, about, guarantee, refund policy, event/checkout templates); the same stale "150% Booking Guarantee" claim was also found baked into every individual club page and competition hub page and was fixed across ~59 files in total. Central `js/business-config.js` created; core marketplace/pricing disclosure added to footer, event pages, checkout, FAQ; legal identity panel added to about.html; custom checkout no longer implies fake payment success; one unsupported "authorised channels" claim removed from faq.html.

Still needs YOU (the owner) before this can go live for real money:
- Fill in `js/business-config.js`: customer-service address (the legal business name, trade licence/company number, and registered address are covered by the UAE-entity bullet below). For VAT, determine your actual VAT registration status, then set `vatStatusConfirmed: true` plus `vatRegistered`/`vatNumber` accordingly — until `vatStatusConfirmed` is set, the about.html legal panel correctly shows a `[REQUIRED BEFORE LAUNCH]` placeholder rather than asserting "Not VAT registered" as fact.
- Get solicitor sign-off on the generic, non-individualized Seller disclosure approach: Onera now genuinely sources from real independent suppliers, modeled as backend-only `Seller` records (`js/sellers-config.js`, `admin.html` Sellers tab), but legal copy never discloses which seller fulfils a given order. `LEGAL-REVIEW-REQUIRED.md` §1 flags this as needing confirmation that this disclosure level is sufficient for contract-formation purposes, and that Onera's described operational role matches how much control it actually exercises over fulfillment.
- Confirm Onera can operationally and financially honour Buyer Protection (replacement-first, refund-second) before removing the `[REQUIRED BEFORE LAUNCH]` marker on guarantee.html / legal-refund.html.
- See `LEGAL-REVIEW-REQUIRED.md` for the full list of wording needing solicitor sign-off.
- **Fix before next use:** `tools/build-hubs.mjs` (the competition hub page generator) still has the old "150% Booking Guarantee" text hardcoded in its template strings. It belongs to other, unrelated in-progress work in this repo, but if it's ever re-run to regenerate bundesliga.html / champions-league.html / la-liga.html / ligue-1.html / serie-a.html / premier-league.html, it will silently reintroduce the stale claim on those pages and undo this fix. The same stale text was also found in `tools/ig-highlight.html` (the Instagram highlight-cover generator — a noindex tool page, not part of the live site, but it will produce graphics carrying the old claim if used as-is). Fix both generator scripts before either is next run.
- Provide the real UAE entity's legal name, trade licence number, jurisdiction (which emirate/free zone), and registered address for `js/business-config.js` — currently `[REQUIRED BEFORE LAUNCH]` placeholders.
- Provide real names/details for the suppliers Onera sources from, to fill in `js/sellers-config.js` (`ONERA_SELLERS`) — currently one placeholder "primary seller" entry. Use `admin.html` → Sellers tab to assign which seller fulfils which fixture once real seller records exist.
- Confirm with UAE counsel that the entity's trade licence covers selling event tickets/hospitality to consumers outside the UAE.
- Confirm UK VAT registration status (non-established taxable person — no threshold applies) and whether a UK GDPR Article 27 representative needs appointing, per the flagged item in `LEGAL-REVIEW-REQUIRED.md` §7.
- Decide whether the UK WhatsApp number (+44 7359 915354) and `.co.uk` support email should change to match the "no UK legal identity" positioning, or stay as-is — flagged, not decided, in `LEGAL-REVIEW-REQUIRED.md` §7.
- Phases 2–4 (delivery page, order tracking rebuild, browse/search polish, performance/accessibility/SEO) are planned but not yet built — see `docs/superpowers/specs/2026-08-02-onera-trust-overhaul-design.md`.

Things only you can do. Everything else on the competitor-parity list is built and live.

## Critical before launch
- [ ] **Google Analytics (GA4)**: create a property, copy the Measurement ID (`G-XXXXXXXXXX`), and paste it into `ONERA_GA4_ID` at the top of `js/nav.js`. Analytics stays fully off (no tag, no cookies) until you do. Conversion events (enquiry_submit, whatsapp_click, fixture_view) then fire automatically.
- [ ] **Stripe**: build a real backend PaymentIntent endpoint first (see the `BACKEND INTEGRATION POINT` comment in `checkout.html` and `LEGAL-REVIEW-REQUIRED.md` section 5 for what it must do), then set `ONERA_CONFIG.stripe.publishableKey` and flip `ONERA_CONFIG.stripe.configured = true` in `js/business-config.js`. Also add real `stripeLink` values per fixture if you want the Stripe Payment Link path (or leave the Formspree booking-request flow as primary).
- [ ] **Formspree**: create a form at formspree.io and set `ONERA_CONFIG.formspree.checkoutFormId` in `js/business-config.js` — this now drives both standard- and custom-mode checkout. `enquiry.html` doesn't use Formspree at all; it currently builds a `mailto:` link to hosts@onera.co.uk on submit (see `handleSubmit` in `enquiry.html`) — set `ONERA_CONFIG.formspree.enquiryFormId` and wire it up if/when you want enquiries to submit directly instead of via mailto. Until the checkout Formspree ID is set, checkout requests fail safely (no fake success) rather than actually sending.
- [x] **Phone numbers**: DONE 16 Jul 2026 — WhatsApp +44 7359 915354 is wired into every WhatsApp button/link. No phone number is displayed anywhere on the site by design (the old placeholder landline was removed).
- [ ] **Company details**: registration number + registered address are missing from the legal pages.
- [x] **Instagram + TikTok**: confirmed live at @onerahospitality — wired into the footer and schema.org sameAs.
- [ ] **X / Facebook**: intentionally not linked — handles unconfirmed/unregistered. Re-add the icons to `js/nav.js` footer and `index.html`'s sameAs list if/when you register them.
- [ ] **Track Instagram → WhatsApp conversion**: once GA4 is wired (above), watch the `whatsapp_click` event by traffic source in GA4 to see whether Instagram bio-link visitors are actually clicking through to WhatsApp — not just following/liking. No setup needed beyond the GA4 ID; the event already fires on every WhatsApp link sitewide.

## Trust & reviews
- [ ] **Trustpilot**: open a business account, collect first real reviews, then tell Claude to embed the TrustBox widget (home + event pages). Note: the old fabricated "recent booking" toast (invented names/counts) was deleted entirely, not left as a placeholder — see the header comment in `js/social-proof.js`. Do not reintroduce it; only add a genuine "recent activity" feed once it can be backed by real backend data.
- [ ] **Guarantee terms**: `guarantee.html` no longer promises a 150% money-back figure — it now describes **Onera Buyer Protection** (replacement offered first; refund only if a suitable replacement can't be supplied in time). Confirm you can operationally and financially honour this before the `[REQUIRED BEFORE LAUNCH]` marker is removed (see the Phase 1 section at the top of this file).
- [ ] **Longevity stats**: decide real numbers for "matchdays hosted / guests served" claims (currently not shown anywhere to avoid fabrication).

## Pricing
- [ ] **Price mode** (Admin → Ticket Prices → "Sitewide price display"): currently **Enquire only**. When you're ready for live prices, fill prices via the admin price editor (they override package defaults), then flip the toggle to Live. International fixtures already carry guide prices; UK fixtures need yours.
- [ ] **Currency rates**: footer selector converts at fixed rates (EUR 1.17 / USD 1.27) marked as display-only. Update in `js/data.js` (`_FX`) when rates drift, or ask Claude to wire a live FX feed.

## Content
- [ ] Review the 4 blog posts in `blog.html` (written by Claude — check tone/facts) and add your own over time.
- [ ] Review `how-it-works.html` and `guarantee.html` copy.
- [ ] **Away-fixture dates** are generated placeholders (Saturdays) pending the real reverse-fixture schedule — correct any you know via Admin → Fixture Watch.
- [ ] **Generated league opponents** for international clubs are best-effort 2026/27 line-ups — fix any wrong promoted/relegated teams (in `js/intl-data.js`, GENERATED LEAGUE FIXTURES block).

## Growth items (built 14 Jul 2026)
- [x] **England at Wembley** — england.html with the three confirmed Nations League home games (Spain 26 Sep, Czechia 6 Oct, Croatia 12 Nov). Add March 2027 internationals when UEFA confirms.
- [x] **Newcastle & Aston Villa home pages** — newcastle.html / aston-villa.html with full 2026/27 PL home schedules (real dates from the 19 Jun release) + Villa UCL placeholders for the 27 Aug draw. Kickoffs update when TV picks land.
- [x] **My Onera** (accounts-lite) — my-onera.html: saved fixtures (☆ Save on event pages), enquiry history, contact details that pre-fill forms. All localStorage — no server, no login. A real account system still needs a backend; decide later if required.
- [x] **Languages** — footer selector (EN/ES/FR/DE/IT/PT) translates the site chrome (menus, footer, buttons). Page body copy stays English — full translations are a separate job if you want them.
- [x] **Currency next to prices** — event pages show a GBP/EUR/USD selector beside packages when live-price mode is on (footer selector always available).

# Onera — Owner To-Do

Things only you can do. Everything else on the competitor-parity list is built and live.

## Critical before launch
- [ ] **Google Analytics (GA4)**: create a property, copy the Measurement ID (`G-XXXXXXXXXX`), and paste it into `ONERA_GA4_ID` at the top of `js/nav.js`. Analytics stays fully off (no tag, no cookies) until you do. Conversion events (enquiry_submit, whatsapp_click, fixture_view) then fire automatically.
- [ ] **Stripe**: replace `pk_test_REPLACE_WITH_YOUR_KEY` in `checkout.html` and add real `stripeLink` values per fixture (or leave the Formspree booking-request flow as primary).
- [ ] **Formspree**: create two forms and set the IDs in `enquiry.html` (`FORMSPREE_ID`) and `checkout.html` (`CHECKOUT_FORMSPREE_ID`). Until then no form actually sends.
- [x] **Phone numbers**: DONE 16 Jul 2026 — WhatsApp +44 7359 915354 is wired into every WhatsApp button/link. No phone number is displayed anywhere on the site by design (the old placeholder landline was removed).
- [ ] **Company details**: registration number + registered address are missing from the legal pages.
- [ ] **Social accounts**: register @onerahospitality (Instagram/X/Facebook) or update the links in `js/nav.js`.

## Trust & reviews
- [ ] **Trustpilot**: open a business account, collect first real reviews, then tell Claude to embed the TrustBox widget (home + event pages). The current testimonials and the "recent booking" toasts are placeholders — replace with real activity once you have volume.
- [ ] **Guarantee terms**: the new `guarantee.html` promises **150% money-back** (competitor-standard). Confirm you're happy honouring this, or tell Claude a different number/wording.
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

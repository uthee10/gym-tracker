# Onera Hospitality — Trust, Legal Honesty & UX Overhaul

## Context

User supplied a detailed improvement brief (senior ecommerce dev / UX / conversion / trust-and-safety review) modeled on competitors LiveFootballTickets and Football Ticket Net. The brief assumes a fresh audit of a ZIP export; in practice the live project already lives in this repo (`onera-tickets/`) and has had substantial prior work (see memory: `project-onera-state`, `project-onera-user-actions`). This spec reconciles the brief against actual current code, so we don't redo finished work and do fix what's still genuinely live.

## Verified current state (grep/read against live code, 2026-08-02)

**Still live and real problems:**
- `guarantee.html` fully sells a "150% Booking Guarantee" (title, meta, H1, body).
- `js/social-proof.js` injects a trust strip on every event page linking "150% Booking Guarantee."
- No `js/business-config.js` — business info scattered/hardcoded, no central flag system.
- No "independent intermediary" / "not a football club" disclosure anywhere on site.
- `about.html` has no legal operator / company number / VAT panel.
- `checkout.html` has placeholder Stripe key (`pk_test_REPLACE_WITH_YOUR_KEY`) and placeholder Formspree ID (`YOUR_FORM_ID`).
- `js/traced-stadiums.js` is 1.3MB, loaded broadly — real perf issue.
- No `delivery.html`, `legal-delivery.html`, `legal-complaints.html`, `legal-accessibility.html`.
- `OWNER-TODO.md` is 33 lines, not a real launch checklist.

**Already fixed (skip, don't redo):**
- Fake phone numbers — removed, replaced with real WhatsApp number (never shown as text, per prior user rule).
- Fabricated "recent booking" toast / live activity counts — removed by user previously, with an explicit code comment warning not to reintroduce.
- Star ratings without real data — not present.
- The brief's "stale World Cup data" concern doesn't apply — `js/live-worldcup.js` / `js/worldcup-data.js` don't exist in this project.

## Decision: core disclosure wording (user override)

The brief's own "critical integrity instructions" explicitly said: *"Do not describe Onera as a 'marketplace' because the existing project does not appear to contain genuine independent seller accounts and marketplace infrastructure."* Verified true — Onera sources and fulfils directly via enquiry → host, no seller accounts exist.

User was shown this conflict directly and explicitly chose to override it: **use marketplace / "connects buyers and sellers" language regardless**, to match FTN/LiveFootballTickets positioning, understanding it doesn't reflect a literal seller-account infrastructure.

Resulting core disclosure (footer, event pages, pre-payment, FAQ, Terms):

> "Onera Hospitality is a secondary ticket marketplace connecting buyers and sellers of football tickets and hospitality experiences. Onera is not a football club, box office or official partner unless expressly stated on the relevant listing."
> "Prices may be above or below the original face value."

This wording is flagged in `LEGAL-REVIEW-REQUIRED.md` as a business-model claim requiring solicitor sign-off before real launch, per the brief's own "mark all wording as requiring legal review" instruction — the override is documented, not silently absorbed.

## Scope — four phases (adapted from brief, gaps-only)

**Phase 1 — Launch-critical trust & legal honesty**
1. Replace 150% guarantee sitewide with configurable "Onera Buyer Protection" (replacement-first, refund if no suitable replacement, evidence/deadline requirements, no travel/accommodation promise, no automatic extra cash) — `guarantee.html`, `social-proof.js` trust strip, `legal-refund.html`, `legal-terms.html`, `index.html`. Add `[REQUIRED BEFORE LAUNCH: confirm operational and financial capacity to honour Buyer Protection]`.
2. Create `js/business-config.js` — legal name/trading name/company number/jurisdiction/address/VAT/support contacts/hours/Trustpilot/social/Stripe/Formspree config + feature flags (`guaranteeEnabled`, `reviewsEnabled`, `checkoutEnabled`). Missing values render as visible `[REQUIRED BEFORE LAUNCH: ...]`, never fabricated.
3. Add core disclosure (marketplace wording above) to footer, event pages, pre-checkout, FAQ, Terms.
4. Legal operator identity panel on `about.html`, footer, checkout, legal pages, config-driven.
5. Checkout/enquiry honesty: "Request confirmed booking" not "Pay now" while Stripe/Formspree are unconfigured; explicit pending-confirmation state; document real wiring steps.
6. Sitewide sweep for inflated claims ("100% authentic," "official," "secure," "only X remaining," etc.) → accurate alternatives per brief's list.

**Phase 2 — Customer confidence UX**
- New `delivery.html` (mobile/wallet/PDF/physical/club-app, release timing, deadlines, escalation), linked from nav/event/checkout/FAQ.
- `event.html`: Buyer Protection summary, secondary-market disclosure, "illustrative unless confirmed" map label, restriction fields.
- Seating split controls: verify explicit options + confirmation repeats actual agreed split.
- Order tracking (`track.html`, `track-order.html`, `track-notfound.html`, `pending.html`): full status vocabulary with plain-English explanations; explicitly labeled as **frontend prototype** (localStorage only, no secure backend/auth) with backend requirements documented.
- `faq.html` expanded to brief's full question list, cross-checked against Terms/Refund/Delivery/Buyer Protection wording.
- Checkout: fixture-change + secondary-market acknowledgement; gate checkout behind confirmed category/split/price/delivery, else route to quote request.

**Phase 3 — Competitor-level UX**
- `browse.html`: confirm/fill gaps in filters, loading/empty/error states, mobile filter drawer.
- Fixture cards: "Enquire" instead of fabricated price; no false scarcity.
- `enquiry.html`: confirm captures split/budget/accessibility; post-submit screen states clearly "not a booking," shows reference + response window.
- New reusable customer communication templates (enquiry received → post-match review request) as a `templates/` set, not wired to a live sender (no backend exists).
- Reviews: keep Trustpilot/Google widgets disabled via config flag until real profiles exist; neutral "coming soon" state; internal note on genuine review collection process.

**Phase 4 — Technical quality**
- Perf: lazy-load `traced-stadiums.js` data only where needed; defer non-critical scripts; lazy-load images. Don't touch map logic itself.
- Accessibility: keyboard nav, focus states, form labels/error summaries, reduced-motion, contrast — shared components.
- SEO: title/meta pattern (`[Fixture/Team/Page] | Onera Hospitality Football Tickets`), canonical/OG/structured data; org schema only once legal info real; no review schema without real reviews.
- `admin.html`: confirm frontend-only/localStorage, add `noindex`, strip sample data resembling real customers, write `ADMIN_SECURITY_REQUIRED.md`. No invented auth.
- Light refactor of genuinely repeated components (trust strip, disclosure box, Buyer Protection panel, price summary, order timeline) into shared includes, without fighting the static architecture.

**Documentation deliverables**
- Rewrite `OWNER-TODO.md` into a real launch checklist.
- New: `PRE-LAUNCH-CHECKLIST.md`, `LEGAL-REVIEW-REQUIRED.md` (includes the marketplace-wording override), `TRUST-GAP-REPORT.md` (status-tagged vs FTN/LiveFootballTickets), `INTEGRATION-GUIDE.md`, `ADMIN_SECURITY_REQUIRED.md`.

## Explicitly out of scope
- No fabricated reviews/testimonials/numbers/addresses/partnerships.
- No framework migration — stays static HTML/CSS/JS.
- No ZIP re-extraction (repo IS the source); work as normal commits, ZIP export available on request at the end.
- No real backend (order-tracking auth, admin auth, live Stripe) — documented, not faked.

## Execution approach
Given ~90 files across 4 phases, implement via `writing-plans` → phased execution (likely subagent-driven per phase given independent file sets). Phase 1 is the trust/legal-critical path and should land first; later phases build on `business-config.js` and the disclosure/Buyer Protection language established in Phase 1.

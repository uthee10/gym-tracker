# Onera Hospitality — Seller-Attribution & UAE Legal Restructure

## Context

Follow-on from `2026-08-02-onera-trust-overhaul-design.md`. That spec used "marketplace / connects buyers and sellers" wording as a **user override** despite verifying at the time that Onera had no real seller-account infrastructure — flagged in `LEGAL-REVIEW-REQUIRED.md` §1 as a business-model claim needing solicitor sign-off before the wording could be relied on.

Since then: the real operating entity is UAE-registered (trading as "Onera Hospitality," different legal name), and the owner has confirmed **Onera genuinely sources from multiple suppliers** — so the marketplace framing has a real factual basis, it's just never been modeled in the code or legal copy. This spec closes that gap: FTN and LiveFootballTickets were audited (`WebFetch`, 2026-08-03) as reference points for how established competitors in this exact niche structure entity/jurisdiction/seller language — see decisions below for what's adopted vs. deliberately not.

## Competitor reference (audited 2026-08-03)

- **Football Ticket Net**: three entities (GMTicketing OÜ/Estonia, FTN Group LLC/Delaware, FTN Group FZCO/Dubai), contracting party determined by payment route, governing law/arbitration seat shifts per entity, no UK entity despite serving UK demand, no seller names shown publicly on listings.
- **LiveFootballTickets**: single entity (LiveTix Group, S.L./Spain), explicit "contract forms between the Seller and you" language, Spanish law throughout, no seller names shown publicly on listings.

Pattern adopted here: foreign entity + foreign governing law + marketplace/seller contract language, **without** publicly naming individual sellers on the site (neither competitor does either) and **without** any UK entity/jurisdiction reference (this project's specific requirement, stronger than either competitor).

## Decisions (this session)

1. **Seller model: closed/modeled, not open marketplace.** No public seller registration, no KYC/AML onboarding, no split/escrow payments, no seller dispute portal. Sellers are Onera's existing supplier relationships, represented as backend data only.
2. **Seller identity is backend-only.** No seller name appears anywhere on public pages — not on event/checkout pages, not in footer, not named individually in legal copy. `sellerId` is an internal attribution field only, visible in `admin.html`.
3. **Marketplace terminology stays and is now accurate**, since real distinct suppliers exist. Legal copy adopts FTN/LiveFootballTickets-style generic language ("Sellers," prices set by sellers, contract forms between buyer and Seller) without naming which seller — same non-disclosure pattern both competitors already use for individual sellers.
4. **Zero UK references anywhere** — no "England and Wales," no "UK," no "United Kingdom" in jurisdiction, governing law, or any legal/config copy. Jurisdiction becomes UAE throughout.
5. **The UAE operating entity's own identity is a separate, still-mandatory disclosure** — not a "seller." Business Names / e-commerce disclosure rules (discussed earlier this session) require the platform operator itself to be identifiable somewhere (about.html legal panel, footer, terms) once real values exist. This is Onera's own corporate identity, distinct from the backend-only supplier `sellerId`s, and stays governed by the existing `[REQUIRED BEFORE LAUNCH]` placeholder pattern in `business-config.js` — not fabricated.

## Flagged inconsistency (not auto-fixed, needs owner decision)

Existing site has UK-signaling operational details not addressed by this spec: WhatsApp number is a UK mobile (+44 7359 915354), support domain is `.co.uk`. These are operational/contact choices, not legal copy, so this spec doesn't touch them — but they sit oddly next to a "no UK mention" legal identity. Flagged in updated `LEGAL-REVIEW-REQUIRED.md` for the owner/solicitor to decide (keep as-is with no legal UK claim attached, or migrate contact channels too).

## Scope — four workstreams

**A — Data model**
- New `js/sellers-config.js`: array of seller records (id, legal name, jurisdiction, registered address, dispute-contact) — `[REQUIRED BEFORE LAUNCH]` placeholder pattern for any field without real data, never fabricated.
- `js/data.js`: add `sellerId` to every fixture/package entry.
- `admin.html`: new "Sellers" tab (matches existing Prices/Fixture Watch localStorage pattern) to assign/reassign `sellerId` per listing. Admin-only; nothing here is ever rendered on public pages.

**B — Frontend**
- No visible seller attribution UI (explicitly reversed from the prior draft of this spec, per owner instruction). No "Sold by" line, no seller badges anywhere public.
- No other frontend changes required for this workstream — confirm no accidental seller-identity leakage in existing event/checkout templates (e.g. order confirmation copy, admin-exported data shown anywhere public-facing).

**C — Legal copy**
- Core disclosure (`oneraCoreDisclosure()` in `business-config.js`, rendered in footer/event/checkout/FAQ): keep marketplace/"connects buyers and sellers" language, remove any residual UK framing, keep generic (no named sellers).
- `legal-terms.html`: rewrite contracting-party clause — contract forms between buyer and "the Seller" (generic term) per listing; Onera's role as facilitator; UAE governing law and dispute forum; UK-mandatory-consumer-rights carve-out (per this session's earlier discussion — can't fully contract out of UK consumer protections just by choosing UAE law, for buyers who are UK consumers). Still marked DRAFT.
- `legal-refund.html`, `legal-privacy.html`: align to the same seller/jurisdiction language; privacy policy adds data-sharing-with-sellers disclosure (buyer contact info shared with the fulfilling supplier) and a UK GDPR Article 27 representative placeholder if none appointed yet.
- `about.html` legal panel: UAE operator identity fields (placeholder until real values supplied), no UK references.
- `business-config.js`: restructure identity fields (`legalName`, `companyNumber` → relabelled for UAE trade license, `registeredAddress`, `jurisdiction`) around the real UAE entity — stays placeholder until owner supplies real values.

**D — Docs**
- `LEGAL-REVIEW-REQUIRED.md`: update §1 (marketplace positioning) to reflect that it's now factually grounded, still flag the generic-Seller/no-public-naming legal architecture for solicitor sign-off; add the UK-signal-inconsistency flag from above; update §3 (legal operator identity) and §4 (governing law) to UAE context.
- `OWNER-TODO.md`: update the "still needs YOU" list — real UAE entity name/license number/address, confirm which existing suppliers become modeled sellers.

## Explicitly out of scope
- Public seller identity/attribution UI (reversed from initial draft).
- Open seller onboarding, KYC/AML, split/escrow payments, seller dispute portal.
- Changing WhatsApp number or email domain (flagged for owner, not auto-changed).
- Real UAE entity registration itself — that's the owner's action with their UAE counsel, not something built here.
- Solicitor sign-off — all legal copy stays marked DRAFT regardless of how complete it reads.

# Legal Review Required

This file lists every claim, policy, and business-model decision in the Onera Hospitality site that needs sign-off from a qualified solicitor before real customer traffic or real payments go live. None of this content should be treated as legally approved — it was drafted to be internally consistent and honest about current capability, not vetted for legal sufficiency.

## 1. "Secondary ticket marketplace" positioning (HIGH PRIORITY — business-model claim)

**Update 2026-08-03:** The owner has confirmed Onera genuinely sources from multiple independent suppliers, so the marketplace/"connects buyers and sellers" wording now has a real factual basis (previously it did not — see the original note below, preserved for record). Suppliers are modeled as backend-only `Seller` records (`js/sellers-config.js`, `admin.html` Sellers tab) and are never named publicly — legal copy (`legal-terms.html` §3) now uses generic "the Seller" language without disclosing which seller fulfils a given order, matching the pattern observed at both Football Ticket Net and LiveFootballTickets (neither names individual sellers publicly either).

A solicitor should still confirm: (a) generic, non-individualized Seller disclosure is sufficient for contract-formation purposes under the laws governing the relevant transaction, and (b) Onera's operational role (sourcing, coordinating, facilitating) is accurately described relative to how much control it actually exercises over fulfillment — the more control Onera exercises over an order in practice, the harder "the Seller, not us" becomes to sustain as the contracting party.

**Original note (superseded, kept for record):** The core disclosure sitewide (footer, event pages, checkout, FAQ, Terms) describes Onera as a "secondary ticket marketplace connecting buyers and sellers." This wording was chosen deliberately to match how established competitors (LiveFootballTickets, Football Ticket Net) position themselves — **but Onera does not currently have independent seller accounts, third-party listings, or marketplace infrastructure.** Onera sources and fulfils tickets directly via an enquiry → named-host model.

At the time, this was flagged as a known, documented gap between the marketing description and the actual operating model, and a solicitor would have needed to assess whether the wording created consumer-protection risk (e.g. under the Consumer Protection from Unfair Trading Regulations 2008 — misleading actions/omissions about the nature of the trader) and advise whether it needed qualifying, restricting, or dropping before real transactions occurred. That specific gap no longer exists now that Onera genuinely sources from independent suppliers — see the "Update 2026-08-03" paragraph above for what's still open for solicitor sign-off (the generic, non-individualized Seller disclosure approach).

## 2. Onera Buyer Protection policy

Replaces the previous unsubstantiated "150% Booking Guarantee." Current wording (guarantee.html, legal-refund.html section, legal-terms.html section 12, footer badge, event-page trust strip):

> "If confirmed tickets are not delivered in time for attendance, Onera will first attempts to provide equivalent or upgraded replacements. If suitable replacements cannot be supplied in time, the ticket purchase price will be refunded in accordance with the Onera Terms and Conditions."

Needs review for: enforceability as a "sole and exclusive remedy" clause, interaction with UK consumer rights (refunds for services not performed), and whether Onera has the operational/financial capacity to actually honour replacement-then-refund at scale — see the `[REQUIRED BEFORE LAUNCH: confirm operational and financial capacity to honour Buyer Protection]` marker left in guarantee.html and legal-refund.html.

**Note (Phase 1, Task 12b):** During the trust-signals cleanup, the superseded "150% Booking Guarantee" claim was discovered and removed from individual club pages and competition hub pages across approximately 59 files site-wide. This was part of the same sitewide cleanup mentioned above, confirming the scope of the legacy messaging problem.

## 3. Legal operator identity — currently all placeholders

`js/business-config.js` and the about.html legal panel currently show `[REQUIRED BEFORE LAUNCH: ...]` for: legal business name, company number, registered address, customer-service address. **The site must not go live with real payment collection while these remain placeholders.** Once real values exist, a solicitor should confirm the entity described is the correct contracting party for consumer bookings.

**Update 2026-08-03:** The real operating entity is UAE-registered under a different legal name than "Onera Hospitality" (which remains the trading name). `js/business-config.js` placeholders have been reworded to expect a UAE trade licence number, UAE jurisdiction, and UAE registered address rather than UK Companies House details — still unfilled pending the owner supplying real values. A solicitor and the UAE-side company/trade-licence provider should confirm the licence's activity scope actually covers selling event tickets/hospitality to consumers outside the UAE before these placeholders are filled in and the site goes live for real payments.

## 4. Terms & Conditions / Refund Policy / Delivery Policy

All four legal pages (legal-terms.html, legal-refund.html, legal-privacy.html, legal-cookies.html) now carry a `DRAFT — REQUIRES REVIEW BY A QUALIFIED SOLICITOR BEFORE PUBLICATION` banner directly under the "Last updated" line — added in the final fix wave of this phase (they did not exist before that; an earlier draft of this document incorrectly assumed they already did). Confirm they're still present after any future edits. Specific clauses to flag for the solicitor:
- The "sole and exclusive remedy" language in both legal-refund.html and legal-terms.html section 12.
- The exclusions list (ID, dress code, conduct, app-transfer failure) — confirm enforceable and not an unfair contract term under CRA 2015.
- Governing law / jurisdiction clause (legal-terms.html section 13) — confirm correct once the legal operator's actual jurisdiction is known.

## 5. Checkout flow honesty

The custom-mode checkout (`checkout.html?mode=custom`) previously could imply a card payment succeeded via Stripe without ever contacting a backend to actually capture it. This has been changed (Phase 1, Task 11) to fall back to a booking-request flow when Stripe isn't fully configured. Before `ONERA_CONFIG.stripe.configured` is ever set to `true`, confirm: (a) a real backend creates and confirms a PaymentIntent server-side, (b) the customer only reaches a "pending"/"confirmed" state after that backend call succeeds, (c) standard payment-services disclosures (PCI scope, chargeback rights) are in place.

## 6. Prices "above or below face value" disclosure

Included in the core disclosure per the brief. Confirm this satisfies applicable secondary-ticketing disclosure requirements (in the UK, see CMA guidance on secondary ticketing and, where relevant, the Consumer Rights Act 2015 s.90/91 requirements for original face value, seat/box location, and any restrictions to be disclosed at the point of purchase — **not yet fully implemented on event.html; flagged for Phase 2**).

## 7. Governing law and UK-resident consumers (HIGH PRIORITY — cross-border risk)

`legal-terms.html` §13 now specifies UAE law and UAE courts, with a carve-out preserving mandatory consumer protections in the buyer's own country of residence. As discussed in this project's legal review conversation (2026-08-03): UK consumer-protection law (CPUT Regs 2008, Consumer Rights Act 2015, Consumer Contracts Regs 2013) attaches based on who is being targeted, not where the trader is incorporated — a UAE entity marketing in English, pricing in GBP, and selling tickets to UK-located events is very likely "directing activity" at UK consumers, meaning the UAE governing-law clause may not actually displace UK mandatory protections for UK buyers, regardless of what the clause says. A solicitor with cross-border consumer-law experience should confirm the carve-out clause is sufficient, or advise stronger wording.

Separately, `legal-privacy.html` §8 has been reworded to remove explicit "UK GDPR" / ICO references (owner instruction — no UK mentions anywhere on the legal surface). This is a **business decision with a real transparency-law tension**: UK GDPR applies extraterritorially to processing of UK residents' data regardless of what the privacy policy says, so removing the UK-specific rights language doesn't remove the underlying obligation — it may remove the mechanism by which UK data subjects learn how to exercise those rights, and Article 27 UK GDPR may still require a UK representative to be appointed even though the policy no longer names one. Flagged as the highest-priority item in this update for solicitor sign-off before real UK customer data is processed.

**Also flagged:** the site's WhatsApp contact number is a UK mobile number (+44 7359 915354) and the support email uses a `.co.uk` domain — both UK-signaling operational choices left unchanged by this update (owner's "no UK mentions" instruction was scoped to legal/jurisdictional copy, not contact channels). Worth the owner and solicitor jointly deciding whether this sits oddly next to a UAE-only legal identity, or whether it's fine as an operational detail unrelated to legal claims.

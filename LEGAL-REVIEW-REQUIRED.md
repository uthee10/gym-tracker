# Legal Review Required

This file lists every claim, policy, and business-model decision in the Onera Hospitality site that needs sign-off from a qualified solicitor before real customer traffic or real payments go live. None of this content should be treated as legally approved — it was drafted to be internally consistent and honest about current capability, not vetted for legal sufficiency.

## 1. "Secondary ticket marketplace" positioning (HIGH PRIORITY — business-model claim)

The core disclosure sitewide (footer, event pages, checkout, FAQ, Terms) describes Onera as a "secondary ticket marketplace connecting buyers and sellers." This wording was chosen deliberately to match how established competitors (LiveFootballTickets, Football Ticket Net) position themselves — **but Onera does not currently have independent seller accounts, third-party listings, or marketplace infrastructure.** Onera sources and fulfils tickets directly via an enquiry → named-host model.

This is a known, documented gap between the marketing description and the actual operating model. A solicitor should assess whether this wording creates consumer-protection risk (e.g. under the Consumer Protection from Unfair Trading Regulations 2008 — misleading actions/omissions about the nature of the trader) and advise whether it needs qualifying, restricting, or dropping before real transactions occur.

## 2. Onera Buyer Protection policy

Replaces the previous unsubstantiated "150% Booking Guarantee." Current wording (guarantee.html, legal-refund.html section, legal-terms.html section 12, footer badge, event-page trust strip):

> "If confirmed tickets are not delivered in time for attendance, Onera will first attempts to provide equivalent or upgraded replacements. If suitable replacements cannot be supplied in time, the ticket purchase price will be refunded in accordance with the Onera Terms and Conditions."

Needs review for: enforceability as a "sole and exclusive remedy" clause, interaction with UK consumer rights (refunds for services not performed), and whether Onera has the operational/financial capacity to actually honour replacement-then-refund at scale — see the `[REQUIRED BEFORE LAUNCH: confirm operational and financial capacity to honour Buyer Protection]` marker left in guarantee.html and legal-refund.html.

**Note (Phase 1, Task 12b):** During the trust-signals cleanup, the superseded "150% Booking Guarantee" claim was discovered and removed from individual club pages and competition hub pages across approximately 59 files site-wide. This was part of the same sitewide cleanup mentioned above, confirming the scope of the legacy messaging problem.

## 3. Legal operator identity — currently all placeholders

`js/business-config.js` and the about.html legal panel currently show `[REQUIRED BEFORE LAUNCH: ...]` for: legal business name, company number, registered address, customer-service address. **The site must not go live with real payment collection while these remain placeholders.** Once real values exist, a solicitor should confirm the entity described is the correct contracting party for consumer bookings.

## 4. Terms & Conditions / Refund Policy / Delivery Policy

All four legal pages (legal-terms.html, legal-refund.html, legal-privacy.html, legal-cookies.html) now carry a `DRAFT — REQUIRES REVIEW BY A QUALIFIED SOLICITOR BEFORE PUBLICATION` banner directly under the "Last updated" line — added in the final fix wave of this phase (they did not exist before that; an earlier draft of this document incorrectly assumed they already did). Confirm they're still present after any future edits. Specific clauses to flag for the solicitor:
- The "sole and exclusive remedy" language in both legal-refund.html and legal-terms.html section 12.
- The exclusions list (ID, dress code, conduct, app-transfer failure) — confirm enforceable and not an unfair contract term under CRA 2015.
- Governing law / jurisdiction clause (legal-terms.html section 13) — confirm correct once the legal operator's actual jurisdiction is known.

## 5. Checkout flow honesty

The custom-mode checkout (`checkout.html?mode=custom`) previously could imply a card payment succeeded via Stripe without ever contacting a backend to actually capture it. This has been changed (Phase 1, Task 11) to fall back to a booking-request flow when Stripe isn't fully configured. Before `ONERA_CONFIG.stripe.configured` is ever set to `true`, confirm: (a) a real backend creates and confirms a PaymentIntent server-side, (b) the customer only reaches a "pending"/"confirmed" state after that backend call succeeds, (c) standard payment-services disclosures (PCI scope, chargeback rights) are in place.

## 6. Prices "above or below face value" disclosure

Included in the core disclosure per the brief. Confirm this satisfies applicable secondary-ticketing disclosure requirements (in the UK, see CMA guidance on secondary ticketing and, where relevant, the Consumer Rights Act 2015 s.90/91 requirements for original face value, seat/box location, and any restrictions to be disclosed at the point of purchase — **not yet fully implemented on event.html; flagged for Phase 2**).

# Product Marketing Context

*Last updated: 2026-07-15*

> Auto-drafted from the codebase + build history. **Owner: review the ⚠️ assumptions** — several fields (real reviews, volume metrics, actual host team, whether payments are live) are placeholders until launch tasks in `onera-tickets/OWNER-TODO.md` are done.

## Product Overview
**One-liner:** Premium hospitality and match tickets for football's biggest fixtures, with a named human host from booking to the final whistle.
**What it does:** Onera sources seats — standard through executive suites — for Premier League, La Liga, Bundesliga, Serie A, Ligue 1, Eredivisie, Primeira Liga, Scottish Prem, the Champions/Europa/Conference Leagues, England at Wembley, plus boxing, tennis, F1 and concerts. Buyers browse a fixture, pick an area on an interactive stadium map traced from the real ground, and send an enquiry; a named host confirms availability and price before any money changes hands, then stays on WhatsApp through matchday.
**Product category:** Football hospitality / premium secondary-market event tickets (how buyers search: "[club] hospitality", "[fixture] tickets", "[stadium] VIP").
**Product type:** Static marketing + concierge-commerce site (no backend yet). Lead-gen → human-closed booking. Not self-serve checkout today.
**Business model:** Resale/hospitality marketplace margin on each seat. Enquire-to-book (concierge) model; live self-serve pricing is built but toggled OFF (enquire-only) until the owner sets prices. All-inclusive pricing, no marketplace surcharges.

## Target Audience
**Target customers:**
- Affluent domestic & international football fans wanting a big fixture without the hassle of official-channel scarcity, club memberships, or dodgy resale.
- Corporates / SMEs entertaining clients (see `corporate.html`, gift vouchers, brochure).
- Overseas travellers building a trip around a marquee match (El Clásico, a Premier League weekend, a UCL night) — hence the 6-language chrome + GBP/EUR/USD.
**Decision-makers:** the fan/organiser themselves (B2C); for corporate, an EA/office manager or founder.
**Primary use case:** "I want guaranteed good seats (or hospitality) for a specific big match, handled by a real person, without getting scammed."
**Jobs to be done:**
- Get me into a sold-out / members-only fixture at a known, all-in price.
- Handle the logistics (delivery, entry, dress code, timing) so I can just show up.
- Make a client/family/birthday occasion feel premium and safe.
**Use cases:** El Clásico at the Bernabéu; a Premier League home game with hospitality; away-section tickets for a visiting fan; corporate box for client entertaining; a UCL knockout night abroad; a milestone gift (vouchers).

## Personas
| Persona | Cares about | Challenge | Value we promise |
|---|---|---|---|
| The Superfan Traveller | Great seats at THE match, trip planning | Official tickets sold out / members-only; scared of scams abroad | Guaranteed seat, all-in price, human host, currency in their money |
| The Corporate Host | Impressing a client, zero risk, invoice | Club hospitality is slow/opaque to book | Fast quote, private box, host handles the day |
| The Occasion Buyer | A memorable gift/birthday | Doesn't know how to get premium access | Named host, gift vouchers, "confirmed before you pay" |
| The Away-Day Fan | A ticket in the away end for a specific game | Away allocations are tiny and club-gated | Away-section product on every fixture, map shows the exact away end |

## Problems & Pain Points
**Core problem:** The biggest fixtures are effectively inaccessible through official channels (membership tiers, ballots, instant sell-outs), and the open resale market is full of scams, hidden fees, and no accountability.
**Why alternatives fall short:**
- Official club channels: membership/loyalty gates, no hospitality flexibility, nothing for neutrals/tourists.
- Big resale marketplaces (viagogo/StubHub/livefootballtickets/footballticketnet): faceless, surprise fees at checkout, no human, buyer anxiety about legitimacy and entry.
- A ticket "guy": no guarantee, no recourse.
**What it costs them:** money (overpaying, getting burned), a ruined once-in-a-lifetime occasion, hours of research, and the stress of not knowing if the ticket is real until the turnstile.
**Emotional tension:** fear of being scammed on a high-value, non-refundable, emotionally-loaded purchase — often in a foreign country.

## Competitive Landscape
**Direct:** footballticketnet.com, livefootballtickets.com, P1 Travel, Sports Events 365 — same solution (resale football tickets/hospitality). Fall short: faceless checkout, hidden fees, no named human, generic maps, thin trust signals.
**Secondary:** viagogo / StubHub — general resale. Fall short: no football specialism, no hospitality, notorious for fees + trust issues.
**Indirect:** official club hospitality & membership schemes. Fall short: gated to members/season-ticket holders, no neutral/tourist access, inflexible, slow.

## Differentiation
**Key differentiators:**
- A **named human host** on WhatsApp from booking to full time (vs faceless marketplaces).
- **Confirmed before you pay** — a real person verifies availability & price before any charge (kills the core scam fear).
- **150% Booking Guarantee** (money-back promise, competitor-standard — owner must ratify terms).
- **Interactive stadium maps traced block-for-block from the real grounds** (45 stadiums), with by-section/by-block selection and away-section highlighting — far beyond competitors' static images.
- **All-in pricing, no surcharges**, GBP/EUR/USD, 6-language chrome.
**How we do it differently:** concierge-commerce — lead + human close, not anonymous cart.
**Why that's better:** removes the anxiety that kills high-value resale conversions.
**Why customers choose us:** trust + specialism + the map/booking experience.

## Objections
| Objection | Response |
|---|---|
| "How do I know the ticket's real?" | Named host confirms in writing before you pay; 150% guarantee; delivery by email + WhatsApp with entry details. |
| "Why not buy official / cheaper elsewhere?" | Official is members-only/sold out; cheaper listings add fees at checkout and offer no human or recourse. |
| "No price shown — is it expensive?" | Enquire-only today; host gives an exact all-in quote within the hour, 09:00–22:00. |

**Anti-persona:** bargain-hunters wanting the single cheapest resale seat with no service; casual buyers for non-marquee, freely-available fixtures.

## Switching Dynamics
**Push:** got burned/nearly burned on resale; can't get official tickets; overwhelmed by scam risk.
**Pull:** a real host, confirmed-before-you-pay, a map that shows exactly where you'll sit, all-in price.
**Habit:** defaulting to viagogo/StubHub or "knowing a guy."
**Anxiety:** "Is this site legit too?" — countered by trust chrome (guarantee, host, reviews once real), but currently undermined by placeholder trust signals (see risks).

## Customer Language
**How they describe the problem:**
- "I don't want to get scammed on El Clásico tickets."
- "Sold out / members only."
- "Are these tickets legit?"
**How they describe us (aspirational, needs real reviews):**
- "They sorted the whole thing and someone was on WhatsApp the entire time."
**Words to use:** hosted, confirmed before you pay, all-in, named host, guaranteed, matchday, hospitality, away end.
**Words to avoid:** cheap, discount, "unofficial", anything that reads scammy or over-promises.
**Glossary:**
| Term | Meaning |
|---|---|
| Enquire-only mode | Prices hidden; host quotes on enquiry (current default) |
| Away section | Visiting-supporter allocation, now highlighted on every English map |
| Traced map | Stadium plan copied block-for-block from the real ground |
| My Onera | localStorage "account": saved fixtures, enquiry history |

## Brand Voice
**Tone:** premium, confident, calm, human. Aspirational but plain-spoken.
**Style:** direct, concise, reassuring; big display type (Anton), mono accents.
**Personality:** trustworthy, insider, discreet, high-craft, sporting.

## Proof Points
**Metrics:** ⚠️ "4.9 · Client rated" appears in chrome but is a **placeholder** — no real review source yet. "Matchdays hosted / guests served" intentionally not shown to avoid fabrication.
**Customers:** none citable yet (pre-launch).
**Testimonials:** ⚠️ current testimonials + "recent booking" toasts are **placeholders** (social-proof.js) — must be replaced with real activity or removed before launch.
**Value themes:**
| Theme | Proof (once real) |
|---|---|
| Trust / no scams | 150% guarantee, confirmed-before-you-pay, named host, Trustpilot (TODO) |
| Specialism | 45 traced stadium maps, every English fixture + away sections, 21 intl clubs |
| Frictionless premium | all-in pricing, WhatsApp host, email/WhatsApp delivery |

## Goals
**Business goal:** launch and drive qualified booking enquiries for 2026/27 fixtures.
**Conversion action:** submit a fixture enquiry (Formspree) / WhatsApp the host. (Self-serve Stripe checkout exists but is off.)
**Current metrics:** none — site is pre-launch; analytics not yet installed (no GA4/tag — see risks).

# Onera Hospitality — Marketing Plan & Current-State Audit

*fCMO-style 12-month plan, AARRR-structured. Prepared 2026-07-15. Companion to `.agents/product-marketing.md`.*

**Read time:** exec summary ~90 seconds; full doc ~25 minutes.

> **Confirmed constraints (2026-07-15):** funding **£0/month**, with a possible **£100–£200 one-time** spend available. Team: **just you (solo) + the AI marketing-skills stack.** This is a **zero-budget organic play** — paid acquisition is out of scope until *revenue* funds it. Every move below is free or free-tier. The £100–200 one-time is a reserve, not an operating budget — where to spend it is in §10.

---

## 1. Executive summary

Onera is a **pre-launch football-hospitality concierge site** with an unusually strong product moat (45 stadium maps traced block-for-block, every 2026/27 English fixture + away sections, 21 international clubs, 6-language chrome, a named-host booking model) — and an unusually weak launch-readiness posture (the enquiry form doesn't send, there's no analytics, and the trust signals on the page are fabricated placeholders that are both an ASA/CAP compliance risk and a conversion liability).

**The blunt truth:** you cannot market this site yet. Not because the marketing isn't ready — because the site can't capture or measure a lead, and it currently makes claims ("4.9 · Client rated", testimonials, live "recent booking" toasts) that aren't true. Fix those five things and you have a genuinely differentiated product in a high-intent, event-driven, high-AOV category where SEO is nearly free to win.

### The 3 big bets

1. **Own the search for "[club] hospitality / [fixture] tickets / [stadium] tickets."** You've already built the single most expensive part of a programmatic-SEO play — hundreds of unique fixture and stadium pages with real interactive maps. Competitors (footballticketnet, livefootballtickets, P1 Travel) rank on thin, faceless pages. This is the cheapest, most durable acquisition channel for a bootstrapped, pre-revenue business, and it compounds. **(Acquisition)**
2. **Make "confirmed before you pay + named host + 150% guarantee" the entire brand — backed by *real* proof.** The category's binding constraint is buyer scam-anxiety on a high-value, non-refundable, often-foreign purchase. Your differentiators answer it exactly. But they only work if the trust signals are real (Trustpilot, genuine reviews) rather than the current placeholders, which actively *increase* anxiety for anyone who looks closely. **(Activation + Revenue)**
3. **Ride the football calendar.** Demand is event-driven and spiky: fixture-list releases, the UCL draw (27 Aug), El Clásico, marquee weekends, Christmas gifting. Build a lightweight, repeatable "demand-spike capture" loop rather than always-on evergreen only. **(Acquisition + Referral)**

### 90-day priorities (detail in §9)
- **Weeks 1–2 (Unblock):** wire the enquiry backend, install GA4 + an enquiry conversion event, strip/replace fake trust claims, ratify guarantee terms, put real phone/WhatsApp live. *Until this is done, everything else is wasted motion.*
- **Weeks 3–4 (Foundation):** per-fixture titles/meta + JSON-LD sweep, sitemap + Search Console, Trustpilot + Google Business Profile, register socials, publish 3 cornerstone guides.
- **Weeks 5–8 (Velocity):** programmatic-SEO polish across all fixture/stadium pages, directory + backlink push, start collecting reviews from the first real bookings, first calendar-spike content (UCL draw).
- **Weeks 9–12 (Compound):** retargeting pixel + first small paid test *only once conversion tracking + volume exist*, gift-voucher push into Christmas, referral mechanic.

### 12-month outcome (realistic, bootstrapped)
A site that ranks for a long tail of high-intent fixture/club/stadium queries, converts that traffic into WhatsApp/enquiry leads at a measurable rate, closes them by human host, and turns each closed booking into a review that lifts the next conversion. **North-star: qualified enquiries/week.** Everything in this plan serves that number.

---

## 2. Strategic frame

**Category claim:** *The trusted, hosted way to get into football's biggest fixtures.* Not "cheap tickets." Not "a marketplace." A concierge that removes the scam-anxiety from a high-stakes purchase.

**ICP distilled** (full detail in `.agents/product-marketing.md`):
- **Primary:** affluent domestic + international football fans chasing a specific marquee fixture they can't get officially (El Clásico, a PL weekend, a UCL night). High intent, high AOV, event-triggered.
- **Secondary:** corporate hosts entertaining clients; occasion/gift buyers; away-day fans needing the away allocation.

**Business-model logic:** margin per seat on a concierge (enquire → human-close) motion. This means the funnel is **traffic → enquiry → host close**, *not* traffic → self-serve checkout. Every acquisition move should optimise for *qualified enquiries*, and every activation move should reduce *scam-anxiety* so the enquiry actually gets sent. (Self-serve Stripe exists but is off — correct call until trust + volume justify it.)

**Brand voice non-negotiables:** premium, calm, human, plain-spoken. Words that pull: *hosted, confirmed before you pay, all-in, named host, guaranteed, matchday, away end.* Words that repel: *cheap, discount, unofficial, hurry.* No fake urgency — it reads scammy in a category defined by scam-fear. (This is why the placeholder "X people viewing / just booked" toasts are strategically wrong, not just legally risky.)

---

## 3. Current state (scored against the 17-section rubric — *scored from materials, push back where you have better data*)

| # | Area | Score /5 | Note |
|---|---|---|---|
| 1 | Positioning & messaging | 4 | Genuinely differentiated; voice is consistent and strong. |
| 2 | Website / conversion surface | 3 | Beautiful, fast, information-rich — but the money path (enquiry) is broken. |
| 3 | **Lead capture / forms** | **1** | ⚠️ **Formspree not wired — enquiries don't send.** Highest-severity issue. |
| 4 | **Analytics / measurement** | **0** | No GA4/tag, no events, no Search Console. You are flying blind. |
| 5 | **Trust & social proof** | **1** | ⚠️ "4.9 rating", testimonials, "recent booking" toasts are **fabricated placeholders** — ASA/CAP risk + conversion liability. |
| 6 | SEO — technical | 3 | JSON-LD Event on event pages, canonical/OG present; needs sitemap, Search Console, per-page title/meta QA. |
| 7 | SEO — content/programmatic | 4 (latent) | Huge unique-page surface already built (fixtures × clubs × stadiums). Under-exploited, not under-built. |
| 8 | Paid acquisition | 0 | None — correct for stage; don't start until §4 gates are met. |
| 9 | Email / lifecycle | 1 | No ESP wired; "My Onera" captures nothing server-side. |
| 10 | Social presence | 1 | Handles referenced in footer but ⚠️ not registered; a social spec exists (`docs/.../social-automation-design.md`). |
| 11 | Referral / WOM | 1 | Gift vouchers exist; no referral mechanic. |
| 12 | Pricing / packaging | 3 | Enquire-only (right for now); live prices + currency built and ready to flip. |
| 13 | Brand / creative assets | 4 | Strong visual system; the traced maps are a unique creative asset most competitors can't match. |
| 14 | Partnerships / co-marketing | 0 | None yet. Opportunity with travel/hotel/football-media affiliates. |
| 15 | PR / earned media | 0 | None. The maps + "anti-scam hosted" angle are pitchable. |
| 16 | Legal / compliance | 2 | ⚠️ Company reg + registered address missing from legal pages; fabricated proof is a live compliance issue. |
| 17 | Ops / marketing stack | 3 | Owner + AI marketing-skills stack = high leverage for a solo operator, once the plumbing exists. |

**Growth phase:** Pre-revenue / £0 ARR — the "grueling" phase. The binding constraint here is **not** traffic or budget; it's **launch-readiness + first proof**. Get to your first 10 real bookings and first 10 real reviews, and the whole model unlocks.

**What's done (acknowledge — this is a lot):** 45 traced stadium maps with by-section/by-block + away-section highlighting; every 2026/27 English fixture (20 PL clubs + Wembley) + 21 international clubs with real dates; away-section products site-wide; 6-language chrome; GBP/EUR/USD; 150% guarantee, how-it-works, blog, gift vouchers, corporate, brochure; admin price-mode toggle; enquiry rich pre-fill from fixture/section; live fixture-date sync. This is 15–20 people's worth of build, done solo + AI.

**In-flight / stuck:** social-automation spec drafted, not shipped. Live prices built, toggled off. Stripe test-mode only.

---

## 4. Acquisition — how strangers become aware

**Reality:** bootstrapped + event-driven + high-intent category → **SEO is the primary channel, content is the amplifier, paid is a later test, PR/partnerships are the wildcard.**

### 4a. Programmatic + technical SEO *(primary — the moat)*
You already have the pages. The job is to make them rank.
- **Now:** unique `<title>` + meta description per fixture and club page (pattern: *"[Home] v [Away] Hospitality & Tickets — [Stadium], [Date] | Onera"*). Generate a sitemap.xml, submit Search Console + Bing. QA the Event JSON-LD across all fixtures; add `BreadcrumbList` + `Organization` + `FAQPage` schema.
- **Now:** cornerstone hub pages per competition and per stadium that internally link to every fixture ("Premier League Hospitality 2026/27", "Anfield Tickets & Hospitality") — you have the stadium content already.
- **Skill:** `programmatic-seo`, `seo-audit`, `schema`, `ai-seo` (get cited by ChatGPT/Perplexity for "how to get [club] hospitality" — a real and growing query class).
- **Gate:** none. Start immediately after §9 unblock.

### 4b. Calendar-spike content *(amplifier)*
Football search is spiky. Pre-write and ship on the trigger:
- Fixture-list releases (done for 26/27, but reverse-fixtures + cup draws recur), **UCL/UEL draw 27 Aug**, El Clásico, marquee weekends, Boxing Day, Christmas gifting, transfer-window buzz.
- Format: "How to get tickets/hospitality for [big fixture]" — ranks fast on freshness, captures the spike, and funnels to the fixture page.
- **Skill:** `content-strategy`, `copywriting`, `launch` (treat the UCL draw like a launch moment).

### 4c. Directories & backlinks *(cheap DR)*
- Submit to travel/football/experience directories; build a few genuine backlinks (the traced-map story is link-worthy). **Skill:** `directory-submissions`.

### 4d. Social *(brand + spike distribution)*
- Register the handles (currently unregistered — live risk if a competitor grabs @onerahospitality). Ship the drafted social-automation spec. Lead with the *maps* and *calendar moments* — visual, shareable, on-brand. **Skill:** `social`. **Gate:** handles registered.

### 4e. PR / earned media *(wildcard, high-upside)*
- Two pitchable angles: (1) the anti-scam, human-hosted counter-narrative to viagogo horror stories — evergreen consumer-affairs interest; (2) the craft story of tracing 45 stadiums. **Skill:** `public-relations`. **Gate:** company details + guarantee terms real (can't pitch a brand that isn't legally buttoned-up).

### 4f. Paid *(OUT OF SCOPE — no budget)*
- With £0/mo and a £100–200 one-time reserve, **paid acquisition is not part of this plan.** A £100–200 one-time budget buys maybe a week of thin retargeting — not enough to learn anything, and a waste against a page with no proven conversion rate. **Revisit paid only when *revenue* funds it** (see §10). Until then, treat every "should I run ads?" impulse as a no. Your unfair advantage is that in this category, organic can genuinely win — competitors rank on thin pages and you have real ones.

**Channels skipped (with rationale):** cold email/outbound (wrong for B2C impulse-fan demand; keep a light version for *corporate* only), influencer (premature — no budget, no proof), community-building (no audience yet; revisit post-traction).

---

## 5. Activation — aware → sends a qualified enquiry

For a concierge model, "activation" = **the visitor trusts you enough to send the enquiry / hit WhatsApp.** The whole game is anxiety-reduction.

- **Now (unblock):** the enquiry form must actually send (Formspree/backend). This is #1 in §9. A form that silently fails is a 100%-leak funnel.
- **Now:** **replace fabricated trust with real trust.** Remove the "4.9 · Client rated", the placeholder testimonials, and the fake "recent booking / X viewing" toasts *until they're real*. In their place lead with what *is* true and verifiable: the 150% guarantee, "confirmed before you pay," named-host, email+WhatsApp delivery, all-in pricing. **Skill:** `cro`, `copywriting`, `marketing-psychology` (this is a textbook trust/loss-aversion problem).
- **Soon:** Trustpilot + Google reviews embedded once you have 5–10 real ones. Real proof on the event page is the single biggest conversion lever in this category.
- **Soon:** the "enquire for pricing" flow is good (rich pre-fill by fixture/section — nicely built). Add a WhatsApp-first CTA prominence test; for impulse fan demand, one-tap WhatsApp often out-converts a form. **Skill:** `cro`, `ab-testing` (once volume supports it).
- **Measure:** event on enquiry submit + WhatsApp click = your activation metric. Without §9's GA4 you can't see this.

---

## 6. Retention — a buyer comes back / books again

Retention in event-hospitality = **repeat occasions** (next big fixture, next season, the client-entertaining calendar) + **the relationship the host builds.**

- **Email/lifecycle (needs an ESP — Resend/Customer.io/Mailchimp):** the "My Onera" saved-fixtures + enquiry history is a great hook but stores nothing server-side. Capture email at enquiry → trigger: (a) post-enquiry "your host is on it" confirmation, (b) matchday prep (entry, dress, timing), (c) post-match "how was it? leave a review" (this feeds §5's proof loop), (d) "your saved fixture [X] is coming up" reminders, (e) seasonal ("fixtures for [next month] are live"). **Skill:** `emails`.
- **Support-as-marketing:** the named-host WhatsApp thread *is* the retention engine — a great host experience is your cheapest repeat-driver and review-generator. Formalise a light post-match review ask in the host script.
- **Churn:** low relevance pre-revenue; the real "churn" risk is a bad first booking experience killing WOM. Protect the first 10.

---

## 7. Referral — buyers bring buyers

- **Gift vouchers** already exist — lean into them hard for **Christmas + occasions** (a football hospitality gift is a strong, high-AOV gift). **Skill:** `referrals`, plus a seasonal `launch`.
- **Referral mechanic:** "refer a mate, you both get [£X off / an upgrade]" — but only *after* you have happy customers (post first-bookings). Football fans travel and attend in groups; the group-booking + away-day angle is naturally viral.
- **Reviews as referral:** every real review is both proof (§5) and a referral surface. The post-match review ask is the highest-leverage referral action pre-scale.

---

## 8. Revenue — pricing, packaging, expansion

- **Keep enquire-only for now.** Correct call: it lets the host anchor value, protects margin, and suits a trust-first concierge motion. Flip to live prices selectively (international guide prices already exist) once you have conversion data + reviews and want to reduce friction on lower-anxiety fixtures. **Skill:** `pricing`, `paywalls` (for the eventual self-serve moment).
- **Packaging ladder:** Standard seat → Club/hospitality → Executive suite/box is already there. Push the **corporate box** (highest AOV, `corporate.html` + brochure exist) via the light B2B motion in §4.
- **Currency + language** reduce friction for the international ICP — a real revenue lever, keep it prominent.
- **Away-section product** on every fixture is a smart AOV/volume expander and a genuine differentiator — competitors rarely surface it cleanly.
- **Unit economics — OPEN:** ⚠️ ARPC, margin %, and CAC are unknown. Capture them from the first 10 bookings; they gate every projection and the paid-budget math.

---

## 9. 90-day roadmap (AARRR-tagged, owner-assigned — ⚠️ owner = you unless you hire/contract)

### Weeks 1–2 — UNBLOCK (nothing else matters until these ship)
| Action | AARRR | Owner | Skill/Tool |
|---|---|---|---|
| Wire enquiry backend (Formspree IDs in `enquiry.html`/`checkout.html`) — verify a test enquiry actually arrives | Activation | Owner | — |
| Install GA4 + Search Console; fire a conversion event on enquiry submit + WhatsApp click | Measurement | Owner | `analytics` |
| Remove/replace fabricated trust (4.9 rating, placeholder testimonials, fake booking/viewing toasts) | Activation/Legal | Owner | `cro`, `copywriting` |
| Ratify 150% guarantee terms; add company reg + registered address to legal pages | Legal/Trust | Owner | — |
| Put real phone + WhatsApp live | Activation | Owner | — |

### Weeks 3–4 — FOUNDATION
| Action | AARRR | Skill |
|---|---|---|
| Per-fixture/club unique titles + meta; sitemap.xml; submit Search Console/Bing | Acquisition | `seo-audit`, `programmatic-seo` |
| Schema sweep (Event QA + Breadcrumb/Org/FAQ) | Acquisition | `schema` |
| Trustpilot + Google Business Profile created; review-collection request added to host script | Activation | `cro` |
| Register @onerahospitality on IG/X/FB/TikTok | Acquisition | `social` |
| Publish 3 cornerstone guides ("How to get [club] hospitality", "Away tickets explained", "El Clásico tickets") | Acquisition | `content-strategy`, `copywriting` |

### Weeks 5–8 — VELOCITY
| Action | AARRR | Skill |
|---|---|---|
| Programmatic SEO polish across all fixture/stadium pages + competition/stadium hub pages | Acquisition | `programmatic-seo` |
| Directory + backlink push (maps story as link bait) | Acquisition | `directory-submissions`, `public-relations` |
| Ship the social-automation spec; lead with maps + calendar moments | Acquisition | `social` |
| First calendar-spike content around the **UCL draw (27 Aug)** | Acquisition | `launch` |
| ESP wired; post-enquiry + matchday-prep + post-match-review emails live | Retention | `emails` |
| Collect first real reviews from first bookings → embed on event pages | Activation | `cro` |

### Weeks 9–12 — COMPOUND *(all free/organic — no paid)*
| Action | AARRR | Skill |
|---|---|---|
| Gift-voucher campaign into Christmas + occasions (organic + email + social) | Referral/Revenue | `referrals`, `launch` |
| Referral mechanic for happy customers | Referral | `referrals` |
| Second + third calendar-spike content drops; double down on the SEO pages that are ranking | Acquisition | `programmatic-seo`, `content-strategy` |
| Wire `marketing-loops` to run weekly ranking-check + review-request + spike-watch on autopilot | Cross | `marketing-loops` |
| A/B WhatsApp-first vs form CTA (once enough enquiry volume) | Activation | `ab-testing` |

---

## 10. 12-month outlook (bootstrapped baseline; unlocks noted)

- **Q1 (M1–3):** launch-ready + SEO foundation + first bookings + first reviews. Success = the funnel *measurably works* (traffic → enquiry → close visible in GA4) and the page tells the truth.
- **Q2 (M4–6):** SEO compounds on the long tail; calendar-spike loop is repeatable; email lifecycle running; 20–50 real reviews; first small paid retargeting proving CAC. **Capture ARPC + CAC here** — they gate everything below.
- **Q3 (M7–9):** ride the season's peak demand (autumn UCL nights, marquee weekends); scale the winning acquisition channel; test branded + high-intent non-brand paid *if* CAC < margin; corporate/B2B motion for boxes.
- **Q4 (M10–12):** Christmas gifting peak; referral flywheel from a now-real customer base; decide on self-serve checkout (Stripe) if trust + volume justify reduced friction; consider first contractor hire.

**Budget reality (confirmed):** £0/mo + £100–200 one-time reserve, solo. This is an **entirely free-tools** plan. Everything runs on free tiers: GA4, Search Console, Bing WMT (free); Formspree free tier (~50 submissions/mo — plenty pre-launch); Trustpilot + Google Business Profile (free); Resend/Mailchimp free ESP tier; the marketing-skills stack (AI) does the execution a team would otherwise cost.

**Where the £100–200 one-time is best spent (in priority order — you likely won't need all of it):**
1. **Domain + a year of email** if not already owned (a real `onera.co.uk` + `hosts@` inbox is a trust essential) — ~£30–60.
2. **A few paid directory/backlink listings** with genuine DR (only the reputable ones) — ~£30–50, optional.
3. **Hold the rest in reserve** for a Trustpilot paid tier *only if* the free tier's review-invite limits bite once you have volume. Do **not** spend it on ads.

**Revenue-funded unlocks (not calendar-funded — you have no monthly budget, so these unlock on *cash from bookings*, not time):**
- *First ~£1–2K margin banked:* a paid ESP tier, a reviews-tooling upgrade, translated body copy for the top international ICP.
- *First ~£5K+ margin banked:* a small, *self-funding* retargeting test (spend a fixed % of banked margin, never borrowed budget); a part-time content/VA contractor for the calendar-spike cadence.
- *Sustained monthly margin:* only then consider always-on paid + a first hire. **Rule: marketing spend comes from realised margin, never from the £100–200 reserve or debt.**

**Growth shape:** expect **linear** SEO-led growth with **step-functions** at calendar spikes and at the "first real reviews go live" moment — not a hockey stick. As a solo operator the real ceiling isn't traffic, it's **your capacity to host bookings** — protect that; it's the promise the whole brand rests on.

---

## 11. Marketing operations stack (solo + AI = ~15-person output)

| AARRR stage | Skills (this library) | Tools/MCP to wire |
|---|---|---|
| Acquisition | `programmatic-seo`, `seo-audit`, `schema`, `ai-seo`, `content-strategy`, `copywriting`, `social`, `directory-submissions`, `public-relations`, `launch`, later `ads`/`ad-creative` | Search Console, GA4, Bing WMT, Trustpilot, socials, later Google/Meta Ads |
| Activation | `cro`, `copywriting`, `marketing-psychology`, `ab-testing` | Form backend (Formspree), GA4 events, Trustpilot embed |
| Retention | `emails`, `churn-prevention` (light) | ESP (Resend/Customer.io), WhatsApp |
| Referral | `referrals`, `launch` | Voucher flow, review platform |
| Revenue | `pricing`, `paywalls`, `offers` (corporate), `sales-enablement` (B2B) | Stripe (when self-serve justified), admin price editor |
| Cross-cutting | `product-marketing` (done), `marketing-ideas`, `marketing-loops`, `customer-research` | Notion, this repo |

**Leverage point:** wire `marketing-loops` once launched to run recurring loops — weekly SEO/ranking check, calendar-spike watch, review-request nudges — so a solo operator sustains an always-on programme.

---

## 12. Tactical idea bank (status: Now / Q2 / Q3+ / Skip)

| Idea | AARRR | Status | Why |
|---|---|---|---|
| Programmatic SEO on fixture/stadium pages | Acq | **Now** | Moat already built; cheapest durable channel |
| Schema/rich results | Acq | **Now** | Fast SERP wins; half-done already |
| Cornerstone competition/stadium hubs | Acq | **Now** | Internal-link authority into fixture pages |
| Calendar-spike "how to get [fixture] tickets" content | Acq | **Now** | Captures event-driven demand |
| Trustpilot + Google reviews | Act | **Now** | #1 conversion lever in a trust category |
| Directory submissions | Acq | **Now** | Cheap DR, maps = link bait |
| Gift vouchers seasonal push | Ref/Rev | **Q2→Xmas** | High-AOV gift; asset exists |
| Post-match review-ask email | Act/Ref | **Q2** | Feeds proof + referral loop |
| PR: anti-scam + maps-craft angles | Acq | **Q2** | Needs legal buttoned-up first |
| Referral mechanic | Ref | **Q2** | Needs happy customers first |
| Corporate/B2B box motion (organic outreach) | Rev | **Q3** | Highest AOV; assets exist; free to do |
| `marketing-loops` for always-on solo ops | Cross | **Q1–2** | Multiplies a one-person team |
| Self-serve Stripe checkout | Rev | **Q4/decide** | Only if trust + volume justify less friction |
| Any paid ads (retargeting/search/social) | Acq | **Skip until revenue funds it** | £0/mo — never from the £100–200 reserve |
| Influencer/creator partnerships | Acq | **Skip until budget** | Premature pre-proof, no budget |
| Fake urgency/viewing toasts | Act | **Skip (remove now)** | On-brand-wrong + compliance risk |
| Cold outbound (B2C) | Acq | **Skip** | Wrong for impulse fan demand (keep light, free, for corporate only) |

*(The full 139-idea `marketing-ideas` library can be mapped in a follow-up — this is the Onera-relevant subset.)*

---

## 13. Measurement, RACI, open decisions

**North-star metric:** **qualified enquiries per week** (form submit + WhatsApp initiations from real fixtures). Everything ladders to this.

**Leading indicators by stage:**
- Acquisition: indexed pages, impressions/clicks (Search Console), non-brand ranking count, spike-content traffic.
- Activation: enquiry-submit rate, WhatsApp-click rate, event-page → enquiry conversion.
- Retention: repeat enquiry rate, email open/click, review-submission rate.
- Referral: voucher purchases, referred enquiries.
- Revenue: close rate (host), ARPC, margin, CAC.

**RACI (⚠️ assumed solo):** Owner = R+A on everything; AI marketing-skills = C (execution support); no D yet. First contractor should be a π-shaped *content + growth* marketer (§ team model), titled Manager/Lead, hired only once revenue or a round funds it.

**Open decisions (do not gloss over):**
1. ⚠️ **ARPC / margin %** — unknown; capture from the first 10 bookings. Gates the self-serve decision and any future revenue-funded spend.
2. ✅ **Budget & team — RESOLVED:** £0/mo, £100–200 one-time reserve, solo. Plan is now built entirely on free tools + your time. (CAC is moot while there's no paid spend — revisit only if/when revenue funds a test.)
3. ⚠️ **Guarantee terms** — is 150% money-back actually honourable *by a solo operator*? This is the scariest liability on the site. Legal + operational sign-off before any PR/scale; consider softening to a cleaner, safer promise you can 100% honour.
4. ⚠️ **Capacity = the real ceiling.** As the sole "named host," how many concurrent bookings can you actually service to the standard the brand promises? Marketing should never outrun this. Decide a monthly booking cap and market within it.
5. **Enquiry vs self-serve** — when (if ever) to flip live prices + Stripe on. Recommend: not until reviews + conversion data exist.

**Appendix / linked docs:** `.agents/product-marketing.md` (positioning/ICP/voice), `onera-tickets/OWNER-TODO.md` (launch task list — overlaps §9 unblock), `docs/superpowers/specs/2026-07-15-onera-social-automation-design.md` (social plan), the `ftn-replica/` map pipeline (the acquisition moat).

---

### The one-paragraph version
You've built a Ferrari and forgotten to connect the fuel line. The product moat (traced maps, full fixture coverage, hosted trust model) is real and rare. But the enquiry form doesn't send, there's no analytics, and the trust badges are fake — so the site can neither capture, measure, nor honestly earn a lead. Fix those five things in two weeks, point your existing programmatic-SEO surface at the long tail of "[club]/[fixture] hospitality" searches, replace fabricated proof with real Trustpilot reviews from your first bookings, and ride the football calendar. Do that and Onera has a cheap, compounding, genuinely-differentiated path to its first hundred bookings — without a marketing budget.

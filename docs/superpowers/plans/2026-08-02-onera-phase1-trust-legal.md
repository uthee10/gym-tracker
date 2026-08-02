# Onera Phase 1 — Launch-Critical Trust & Legal Honesty Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove the unsupported "150% Booking Guarantee" and every other claim the site can't actually back, replace it with a configurable "Onera Buyer Protection" policy, centralize all business/contact/legal info into one config file so nothing is hardcoded or fabricated, and stop checkout from ever implying a payment succeeded when it didn't.

**Architecture:** Static HTML/CSS/JS, no build step, no framework (matches existing site). One new global config file (`js/business-config.js`, plain `var`, same pattern as `js/data.js`/`js/nav.js`) is loaded before `js/nav.js` on every page and becomes the single source of truth for legal identity, contact channels, and feature flags. All hardcoded "150%" / unverified-claim content across HTML pages and `js/social-proof.js` gets rewritten to reference the new Buyer Protection policy and, where practical, pull from the config.

**Tech Stack:** Vanilla JS (ES5-style, matches existing `nav.js`/`data.js`), static HTML, no npm packages required for this phase.

## Global Constraints

- Never fabricate reviews, testimonials, booking activity, customer counts, years in business, club partnerships, official-agent status, addresses, phone numbers, awards, press mentions, or security certifications. Missing info renders as `[REQUIRED BEFORE LAUNCH: description]`, visible in the UI, not hidden in a comment.
- Core disclosure wording is fixed (user-approved override of the brief's own "don't call it a marketplace" warning — flagged for legal review, not silently absorbed): *"Onera Hospitality is a secondary ticket marketplace connecting buyers and sellers of football tickets and hospitality experiences. Onera is not a football club, box office or official partner unless expressly stated on the relevant listing. Prices may be above or below the original face value."*
- Buyer Protection replacement wording (from the brief, use verbatim as the base policy statement): *"If confirmed tickets are not delivered in time for attendance, Onera will first attempt to provide equivalent or upgraded replacements. If suitable replacements cannot be supplied in time, the ticket purchase price will be refunded in accordance with the Onera Terms and Conditions."* No automatic travel/accommodation reimbursement. No additional 50% cash/credit. Replacement first, refund second.
- WhatsApp number (`+447359915354`) must never render as visible text anywhere — buttons/links only (existing site rule, preserve it).
- Don't touch stadium map JS, fixture data (`data.js`, `intl-data.js`, `live-fixtures.js`), or the static architecture itself.
- No automated test suite exists in this project. "Testing" in this plan means: `node --check` syntax validation for JS files, `grep` verification that old strings are gone / new strings present, and a local-server console/visual check (`node serve.mjs` → `http://localhost:3000/<page>`) for the highest-traffic pages.

---

### Task 1: Create `js/business-config.js`

**Files:**
- Create: `onera-tickets/js/business-config.js`

**Interfaces:**
- Produces: global `ONERA_CONFIG` object and global function `oneraCoreDisclosure()` — consumed by Tasks 3–11.

- [ ] **Step 1: Write the file**

```js
/* ═══════════════════════════════════════════════════════
   ONERA — Central business configuration
   Single source of truth for legal identity, contact
   channels, and feature flags. Missing real values stay as
   visible [REQUIRED BEFORE LAUNCH] placeholders — never
   fabricate a company number, address, phone, or review
   count. Flip a feature flag to false to hide a claim
   sitewide until the underlying thing is real.

   Loaded before js/nav.js on every page (see index of pages
   in PRE-LAUNCH-CHECKLIST.md). No dependencies.
═══════════════════════════════════════════════════════ */

var ONERA_CONFIG = {
  legalName:               '[REQUIRED BEFORE LAUNCH: legal business name]',
  tradingName:              'Onera Hospitality',
  companyNumber:            '[REQUIRED BEFORE LAUNCH: Companies House number]',
  jurisdiction:             'England and Wales',
  registeredAddress:        '[REQUIRED BEFORE LAUNCH: registered or legally compliant service address]',
  customerServiceAddress:   '[REQUIRED BEFORE LAUNCH: registered or legally compliant service address]',
  vatNumber:                '',
  vatRegistered:            false,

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
```

- [ ] **Step 2: Validate syntax**

Run: `node --check "onera-tickets/js/business-config.js"`
Expected: no output, exit code 0.

- [ ] **Step 3: Commit**

```bash
git add onera-tickets/js/business-config.js
git commit -m "feat(onera): add central business-config.js (legal identity, contacts, feature flags)"
```

---

### Task 2: Load `business-config.js` on every page

**Files:**
- Modify: all 80 files in `onera-tickets/*.html` that include `<script src="js/nav.js"></script>` (full list: every club/competition/browse/legal/utility page except `checkout.html`, `pending.html`, `section-editor.html`, `social-templates.html`, `stadium-*.html` — those don't call `initPage()`/`renderFooter()` and are handled separately if needed).

**Interfaces:**
- Consumes: `ONERA_CONFIG` from Task 1 (file must exist first).
- Produces: `ONERA_CONFIG` available as a global on every page before `nav.js` runs — required by Tasks 8, 9.

- [ ] **Step 1: Confirm the exact anchor string is present in all target files**

Run: `grep -rl '<script src="js/nav.js"></script>' onera-tickets/*.html | wc -l`
Expected: `80`

- [ ] **Step 2: Bulk-insert the new script tag immediately before nav.js on every page**

Run:
```bash
for f in onera-tickets/*.html; do
  if grep -q '<script src="js/nav.js"></script>' "$f"; then
    sed -i 's#<script src="js/nav.js"></script>#<script src="js/business-config.js"></script><script src="js/nav.js"></script>#' "$f"
  fi
done
```

- [ ] **Step 3: Verify the insertion landed everywhere and exactly once per file**

Run: `grep -rl '<script src="js/business-config.js"></script>' onera-tickets/*.html | wc -l`
Expected: `80`

Run: `grep -rc '<script src="js/business-config.js"></script>' onera-tickets/*.html | grep -v ':1$'`
Expected: no output (every matching file has exactly one occurrence).

- [ ] **Step 4: Spot-check one page loads without console errors**

Start the dev server if not already running: `node serve.mjs` (background), then load `http://localhost:3000/index.html` and `http://localhost:3000/about.html`. Confirm no console errors and `ONERA_CONFIG` is defined (check via browser devtools: `window.ONERA_CONFIG`).

- [ ] **Step 5: Commit**

```bash
git add onera-tickets/*.html
git commit -m "feat(onera): load business-config.js sitewide ahead of nav.js"
```

---

### Task 3: Rewrite `guarantee.html` as "Onera Buyer Protection"

**Files:**
- Modify: `onera-tickets/guarantee.html` (full rewrite of hero + 4-card grid + closing disclaimer paragraph; nav/footer includes untouched)

**Interfaces:**
- Consumes: `oneraBuyerProtectionSummary()`, `ONERA_CONFIG.matchdaySupportHours`, `ONERA_CONFIG.whatsappLink` from Task 1.

- [ ] **Step 1: Replace title/meta (lines 5–6)**

Old:
```html
  <title>Our 150% Booking Guarantee · Onera Hospitality</title>
  <meta name="description" content="Every Onera booking is protected: valid tickets guaranteed for entry, or 150% of your order back. Confirmed before you pay, named host to full time." />
```
New:
```html
  <title>Onera Buyer Protection · Onera Hospitality</title>
  <meta name="description" content="If confirmed tickets can't be delivered in time, Onera first arranges a replacement. If that isn't possible, you're refunded in full under the Onera Terms &amp; Conditions." />
```

- [ ] **Step 2: Replace hero block (lines 16–22)**

Old:
```html
<section style="background:var(--ink);padding:80px var(--gutter,40px) 64px;">
  <div style="max-width:900px;margin:0 auto;">
    <div style="font-family:var(--font-mono);font-size:9px;letter-spacing:.28em;text-transform:uppercase;color:var(--accent);margin-bottom:20px;">● The Onera Promise</div>
    <h1 style="font-family:var(--font-display);font-size:clamp(40px,7vw,76px);letter-spacing:.02em;text-transform:uppercase;color:var(--bone);line-height:.95;margin:0 0 24px;">150% Booking<br><span style="color:var(--accent);">Guarantee.</span></h1>
    <p style="font-size:16px;line-height:1.7;color:rgba(242,238,228,.65);max-width:560px;">If your tickets are not valid for entry, we refund your full order <b style="color:var(--bone);">plus 50% on top</b>. That is the whole policy — no small print gymnastics.</p>
  </div>
</section>
```
New:
```html
<section style="background:var(--ink);padding:80px var(--gutter,40px) 64px;">
  <div style="max-width:900px;margin:0 auto;">
    <div style="font-family:var(--font-mono);font-size:9px;letter-spacing:.28em;text-transform:uppercase;color:var(--accent);margin-bottom:20px;">● The Onera Promise</div>
    <h1 style="font-family:var(--font-display);font-size:clamp(40px,7vw,76px);letter-spacing:.02em;text-transform:uppercase;color:var(--bone);line-height:.95;margin:0 0 24px;">Onera Buyer<br><span style="color:var(--accent);">Protection.</span></h1>
    <p style="font-size:16px;line-height:1.7;color:rgba(242,238,228,.65);max-width:560px;" id="bp-summary">If confirmed tickets can't be delivered in time for the fixture, we first try to arrange an equivalent or upgraded replacement. If that isn't possible, your purchase price is refunded under our Terms &amp; Conditions.</p>
  </div>
</section>
```

- [ ] **Step 3: Replace the 4-card grid (lines 24–46)**

Old (card 2, the "150% back" card) and old card 1 label — replace the whole grid block:
```html
<section style="padding:64px var(--gutter,40px);">
  <div style="max-width:900px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:20px;">
    <div style="background:var(--bone-soft);border:1px solid var(--line);padding:28px;">
      <div style="font-family:var(--font-display);font-size:30px;color:var(--accent);">01</div>
      <h2 style="font-family:var(--font-display);font-size:20px;text-transform:uppercase;letter-spacing:.02em;margin:10px 0;">Confirmed before you pay</h2>
      <p style="font-size:13px;line-height:1.65;color:var(--muted);">No payment is captured until a named host confirms your seats in writing. If we can't confirm, you pay nothing.</p>
    </div>
    <div style="background:var(--bone-soft);border:1px solid var(--line);padding:28px;">
      <div style="font-family:var(--font-display);font-size:30px;color:var(--accent);">02</div>
      <h2 style="font-family:var(--font-display);font-size:20px;text-transform:uppercase;letter-spacing:.02em;margin:10px 0;">Valid tickets or 150% back</h2>
      <p style="font-size:13px;line-height:1.65;color:var(--muted);">Denied entry with tickets we supplied? Full refund plus 50% of your order value. Claims are handled by your host, not a form.</p>
    </div>
    <div style="background:var(--bone-soft);border:1px solid var(--line);padding:28px;">
      <div style="font-family:var(--font-display);font-size:30px;color:var(--accent);">03</div>
      <h2 style="font-family:var(--font-display);font-size:20px;text-transform:uppercase;letter-spacing:.02em;margin:10px 0;">Comparable or better seats</h2>
      <p style="font-size:13px;line-height:1.65;color:var(--muted);">In the rare case your exact seats become unavailable, we upgrade you to comparable or better — never worse — or refund in full before matchday.</p>
    </div>
    <div style="background:var(--bone-soft);border:1px solid var(--line);padding:28px;">
      <div style="font-family:var(--font-display);font-size:30px;color:var(--accent);">04</div>
      <h2 style="font-family:var(--font-display);font-size:20px;text-transform:uppercase;letter-spacing:.02em;margin:10px 0;">Rescheduled? You're covered</h2>
      <p style="font-size:13px;line-height:1.65;color:var(--muted);">Fixture moved? Your booking transfers automatically at no charge, or take a full refund up to 14 days before the original date.</p>
    </div>
  </div>
```
New:
```html
<section style="padding:64px var(--gutter,40px);">
  <div style="max-width:900px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:20px;">
    <div style="background:var(--bone-soft);border:1px solid var(--line);padding:28px;">
      <div style="font-family:var(--font-display);font-size:30px;color:var(--accent);">01</div>
      <h2 style="font-family:var(--font-display);font-size:20px;text-transform:uppercase;letter-spacing:.02em;margin:10px 0;">Replacement first</h2>
      <p style="font-size:13px;line-height:1.65;color:var(--muted);">If confirmed tickets can't be delivered in time, we first try to source an equivalent or upgraded replacement before anything else.</p>
    </div>
    <div style="background:var(--bone-soft);border:1px solid var(--line);padding:28px;">
      <div style="font-family:var(--font-display);font-size:30px;color:var(--accent);">02</div>
      <h2 style="font-family:var(--font-display);font-size:20px;text-transform:uppercase;letter-spacing:.02em;margin:10px 0;">Refund if we can't</h2>
      <p style="font-size:13px;line-height:1.65;color:var(--muted);">If a suitable replacement can't be supplied in time, the ticket purchase price is refunded in accordance with our Terms &amp; Conditions.</p>
    </div>
    <div style="background:var(--bone-soft);border:1px solid var(--line);padding:28px;">
      <div style="font-family:var(--font-display);font-size:30px;color:var(--accent);">03</div>
      <h2 style="font-family:var(--font-display);font-size:20px;text-transform:uppercase;letter-spacing:.02em;margin:10px 0;">Report at the point of entry</h2>
      <p style="font-size:13px;line-height:1.65;color:var(--muted);">If entry is refused, contact your host immediately by WhatsApp or phone, on the day, and keep any evidence the venue provides (steward note, refusal reference).</p>
    </div>
    <div style="background:var(--bone-soft);border:1px solid var(--line);padding:28px;">
      <div style="font-family:var(--font-display);font-size:30px;color:var(--accent);">04</div>
      <h2 style="font-family:var(--font-display);font-size:20px;text-transform:uppercase;letter-spacing:.02em;margin:10px 0;">What's not covered</h2>
      <p style="font-size:13px;line-height:1.65;color:var(--muted);">Buyer Protection covers the ticket price only — not travel, accommodation or other costs. Full conditions and exclusions are in our <a href="legal-refund.html" style="color:var(--accent);">Refund Policy</a>.</p>
    </div>
  </div>
```

- [ ] **Step 4: Replace the closing WhatsApp-hours line and disclaimer paragraph (lines 48–59)**

Old:
```html
  <div style="max-width:900px;margin:40px auto 0;padding:24px 28px;background:var(--ink);color:var(--bone);display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap;">
    <div>
      <div style="font-family:var(--font-display);font-size:22px;text-transform:uppercase;letter-spacing:.02em;">Questions about a booking?</div>
      <div style="font-size:13px;color:rgba(242,238,228,.55);margin-top:4px;">A named host answers on WhatsApp within the hour, 09:00–22:00 daily.</div>
    </div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;">
      <a href="https://wa.me/447359915354" class="btn btn--accent btn--sm">WhatsApp us</a>
      <a href="faq.html" class="btn btn--outline-bone btn--sm">Read the FAQs</a>
    </div>
  </div>

  <p style="max-width:900px;margin:24px auto 0;font-size:12px;line-height:1.6;color:var(--muted);">The 150% Booking Guarantee applies to valid, confirmed bookings and is subject to conditions and exclusions — including that you contact your host at the time entry is refused. Full terms are set out in our <a href="legal-refund.html" style="color:var(--accent);">Refund Policy</a> and <a href="legal-terms.html" style="color:var(--accent);">Terms &amp; Conditions</a>. Your statutory rights are not affected.</p>
</section>
```
New:
```html
  <div style="max-width:900px;margin:40px auto 0;padding:24px 28px;background:var(--ink);color:var(--bone);display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap;">
    <div>
      <div style="font-family:var(--font-display);font-size:22px;text-transform:uppercase;letter-spacing:.02em;">Questions about a booking?</div>
      <div style="font-size:13px;color:rgba(242,238,228,.55);margin-top:4px;">A named host is available on WhatsApp, 09:00–22:00 daily.</div>
    </div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;">
      <a href="https://wa.me/447359915354" class="btn btn--accent btn--sm">WhatsApp us</a>
      <a href="faq.html" class="btn btn--outline-bone btn--sm">Read the FAQs</a>
    </div>
  </div>

  <p style="max-width:900px;margin:24px auto 0;font-size:12px;line-height:1.6;color:var(--muted);">Onera Buyer Protection applies to confirmed bookings and is subject to the conditions and exclusions set out in our <a href="legal-refund.html" style="color:var(--accent);">Refund Policy</a> and <a href="legal-terms.html" style="color:var(--accent);">Terms &amp; Conditions</a>. Your statutory rights are not affected. <span style="opacity:.7;">[REQUIRED BEFORE LAUNCH: confirm operational and financial capacity to honour Buyer Protection]</span></p>
  <p style="max-width:900px;margin:12px auto 0;font-size:11px;line-height:1.6;color:var(--muted);opacity:.75;" id="bp-disclosure"></p>
  <script>document.getElementById('bp-disclosure').textContent = (typeof oneraCoreDisclosure === 'function') ? oneraCoreDisclosure() : '';</script>
</section>
```

- [ ] **Step 5: Verify no "150%" remains in the file**

Run: `grep -in "150%" onera-tickets/guarantee.html`
Expected: no output.

- [ ] **Step 6: Visual check**

With `node serve.mjs` running, load `http://localhost:3000/guarantee.html`. Confirm the page renders, no console errors, disclosure text appears at the bottom.

- [ ] **Step 7: Commit**

```bash
git add onera-tickets/guarantee.html
git commit -m "fix(onera): replace unsupported 150% guarantee with Onera Buyer Protection policy"
```

---

### Task 4: Update the event-page trust strip in `js/social-proof.js`

**Files:**
- Modify: `onera-tickets/js/social-proof.js:24-26`

**Interfaces:**
- Consumes: nothing new (keeps existing DOM-anchor pattern).

- [ ] **Step 1: Replace the strip's innerHTML**

Old:
```js
    strip.innerHTML = '<span>&#10003; Confirmed before you pay</span>'
      + '<span>&#128737; <a href="guarantee.html" style="color:var(--accent,#E8612E);">150% Booking Guarantee</a></span>'
      + '<span>&#128172; Named host to full time · email &amp; WhatsApp delivery</span>';
```
New:
```js
    strip.innerHTML = '<span>&#128737; <a href="guarantee.html" style="color:var(--accent,#E8612E);">Onera Buyer Protection</a></span>'
      + '<span>&#128172; Named host support · email &amp; WhatsApp delivery</span>';
```

(The "Confirmed before you pay" claim is dropped here — checkout does not currently confirm before payment for every path; see Task 11. Re-add only once genuinely true sitewide.)

- [ ] **Step 2: Validate syntax**

Run: `node --check "onera-tickets/js/social-proof.js"`
Expected: no output, exit code 0.

- [ ] **Step 3: Verify no "150%" remains**

Run: `grep -in "150%" onera-tickets/js/social-proof.js`
Expected: no output.

- [ ] **Step 4: Commit**

```bash
git add onera-tickets/js/social-proof.js
git commit -m "fix(onera): update event-page trust strip to Buyer Protection wording"
```

---

### Task 5: Fix `legal-refund.html` Buyer Protection section

**Files:**
- Modify: `onera-tickets/legal-refund.html:60-84`

**Interfaces:**
- Consumes: none (self-contained legal copy).

- [ ] **Step 1: Replace the "Our 150% Booking Guarantee" section**

Old (lines 60–84):
```html
  <div class="legal-section">
    <div class="legal-h2">Our 150% Booking Guarantee</div>
    <div class="legal-body">
      <div class="refund-callout">
        <p>If tickets supplied by Onera are not valid for entry due to a fault on our part, we will refund the full amount you paid for the affected tickets <b>plus an additional 50% of that amount</b>. Full terms and conditions of the guarantee are set out below.</p>
      </div>
      <p>This guarantee (the &ldquo;Booking Guarantee&rdquo;) applies only where <b>all</b> of the following conditions are met:</p>
      <ul>
        <li>The tickets were sourced and supplied directly by Onera Hospitality for a confirmed, paid booking;</li>
        <li>You were refused entry to the venue as a direct result of the tickets being invalid, and not for any reason attributable to you (see exclusions below);</li>
        <li>You contacted your named Onera host by phone or WhatsApp <b>at the time entry was refused</b>, on the day of the event, to give us the opportunity to resolve the issue; and</li>
        <li>You provide reasonable evidence of the refused entry (for example, confirmation from venue or steward staff) if requested.</li>
      </ul>
      <p>The additional 50% is calculated on the amount paid for the affected tickets only, and is capped at the total order value. The Booking Guarantee is our sole and exclusive remedy for invalid tickets and is provided in place of, not in addition to, the standard refund under section 4 below.</p>
      <p><b>The Booking Guarantee does not apply where entry is refused because you:</b></p>
      <ul>
        <li>Arrived after the venue's admission deadline, or did not arrive at all;</li>
        <li>Failed to bring valid photo ID or any documentation the venue required;</li>
        <li>Breached the venue's ground regulations, dress code, or code of conduct;</li>
        <li>Were refused entry due to intoxication, behaviour, or any other conduct-related reason;</li>
        <li>Transferred, resold, or altered the tickets in breach of our <a href="legal-terms.html" style="color:var(--accent);">Terms &amp; Conditions</a>.</li>
      </ul>
      <p>The Booking Guarantee covers the price paid for tickets only. It does not cover travel, accommodation, subsistence, or any other consequential or ancillary costs. This guarantee does not affect your statutory rights.</p>
    </div>
  </div>
```
New:
```html
  <div class="legal-section">
    <div class="legal-h2">Onera Buyer Protection</div>
    <div class="legal-body">
      <div class="refund-callout">
        <p>If confirmed tickets are not delivered in time for the fixture, Onera will first attempt to provide an equivalent or upgraded replacement. If a suitable replacement cannot be supplied in time, the ticket purchase price will be refunded. Full terms and conditions are set out below.</p>
      </div>
      <p>Onera Buyer Protection (&ldquo;Buyer Protection&rdquo;) applies only where <b>all</b> of the following conditions are met:</p>
      <ul>
        <li>The tickets were sourced and supplied directly by Onera Hospitality for a confirmed, paid booking;</li>
        <li>Entry was refused, or tickets were not delivered in time, as a direct result of a fault attributable to Onera or its ticket source, and not for any reason attributable to you (see exclusions below);</li>
        <li>You contacted your named Onera host by phone or WhatsApp <b>at the time the issue arose</b> (entry refused, or the confirmed delivery deadline passed without delivery), to give us the opportunity to resolve it; and</li>
        <li>You provide reasonable evidence of the issue (for example, confirmation from venue or steward staff, or screenshots showing non-delivery) if requested.</li>
      </ul>
      <p>Refunds under Buyer Protection are limited to the price paid for the affected tickets and are only issued once Onera has confirmed a suitable replacement cannot be supplied in time. Buyer Protection is our sole and exclusive remedy for these issues and is provided in place of, not in addition to, the standard refund under section 4 below. Buyer Protection does not include any automatic additional cash or credit beyond the ticket price paid.</p>
      <p><b>Buyer Protection does not apply where entry is refused, or delivery fails, because you:</b></p>
      <ul>
        <li>Arrived after the venue's admission deadline, or did not arrive at all;</li>
        <li>Failed to bring valid photo ID or any documentation the venue required;</li>
        <li>Breached the venue's ground regulations, dress code, or code of conduct;</li>
        <li>Were refused entry due to intoxication, behaviour, or any other conduct-related reason;</li>
        <li>Failed to complete a required app/account transfer step after being given reasonable time and instructions to do so;</li>
        <li>Transferred, resold, or altered the tickets in breach of our <a href="legal-terms.html" style="color:var(--accent);">Terms &amp; Conditions</a>.</li>
      </ul>
      <p>Buyer Protection covers the price paid for tickets only. It does not cover travel, accommodation, subsistence, or any other consequential or ancillary costs. This does not affect your statutory rights. <span style="opacity:.7;">[REQUIRED BEFORE LAUNCH: confirm operational and financial capacity to honour Buyer Protection]</span></p>
    </div>
  </div>
```

- [ ] **Step 2: Verify no "150%" remains**

Run: `grep -in "150%" onera-tickets/legal-refund.html`
Expected: no output.

- [ ] **Step 3: Commit**

```bash
git add onera-tickets/legal-refund.html
git commit -m "fix(onera): rewrite refund policy's guarantee section as Buyer Protection"
```

---

### Task 6: Fix `legal-terms.html` section 12

**Files:**
- Modify: `onera-tickets/legal-terms.html:140-145` (section heading + body), and check line 136 reference wording.

**Interfaces:**
- Consumes: none.

- [ ] **Step 1: Replace section 12**

Old (lines 140–145):
```html
  <div class="legal-section">
    <div class="legal-h2">12. Booking Guarantee</div>
    <div class="legal-body">
      <p>Where tickets supplied by Onera are not valid for entry due to a fault on our part, our Booking Guarantee entitles you to a refund of the amount paid for the affected tickets plus an additional 50% of that amount, subject to the conditions and exclusions set out in our <a href="legal-refund.html" style="color:var(--accent);">Refund Policy</a>. The Booking Guarantee is our sole and exclusive remedy for invalid tickets, applies only where you have met all the stated conditions (including contacting your host at the time entry is refused), and does not cover travel, accommodation or other consequential costs. This does not affect your statutory rights.</p>
    </div>
  </div>
```
New:
```html
  <div class="legal-section">
    <div class="legal-h2">12. Onera Buyer Protection</div>
    <div class="legal-body">
      <p>Where confirmed tickets supplied by Onera are not delivered in time for the fixture due to a fault on our part, Onera Buyer Protection provides that we will first attempt to supply an equivalent or upgraded replacement. If a suitable replacement cannot be provided in time, you are entitled to a refund of the amount paid for the affected tickets, subject to the conditions and exclusions set out in our <a href="legal-refund.html" style="color:var(--accent);">Refund Policy</a>. Buyer Protection is our sole and exclusive remedy for these issues, applies only where you have met all the stated conditions (including contacting your host at the time the issue arose), and does not cover travel, accommodation or other consequential costs. This does not affect your statutory rights.</p>
    </div>
  </div>
```

- [ ] **Step 2: Fix the cross-reference in section 11 (line 136)**

Old:
```html
      <p>To the fullest extent permitted by law, Onera Hospitality's liability to you in connection with any booking shall not exceed the total amount paid by you for that booking, save for any sum expressly payable under our Booking Guarantee (see section 12). We are not liable for any indirect, consequential or economic loss.</p>
```
New:
```html
      <p>To the fullest extent permitted by law, Onera Hospitality's liability to you in connection with any booking shall not exceed the total amount paid by you for that booking, save for any sum expressly payable under Onera Buyer Protection (see section 12). We are not liable for any indirect, consequential or economic loss.</p>
```

- [ ] **Step 3: Verify no "150%" or "Booking Guarantee" (old name) remains**

Run: `grep -in "150%" onera-tickets/legal-terms.html`
Expected: no output.

- [ ] **Step 4: Commit**

```bash
git add onera-tickets/legal-terms.html
git commit -m "fix(onera): align terms section 12 with Buyer Protection wording"
```

---

### Task 7: Fix `index.html` — two badge blocks + about.html stat

**Files:**
- Modify: `onera-tickets/index.html:148-152` and `onera-tickets/index.html:342`
- Modify: `onera-tickets/about.html:104-107`

**Interfaces:**
- Consumes: none.

- [ ] **Step 1: Fix `index.html` "Why book with us" badge (lines 148-152)**

Old:
```html
    <div style="display:flex;gap:14px;align-items:flex-start;">
      <span style="font-size:26px;line-height:1;">🛡</span>
      <div>
        <div style="font-family:var(--font-display);font-size:17px;letter-spacing:.02em;text-transform:uppercase;">150% Booking Guarantee</div>
        <p style="font-size:12.5px;line-height:1.6;color:var(--muted);margin:4px 0 0;">Valid tickets for entry or your money back plus 50%. <a href="guarantee.html" style="color:var(--accent);">Read the promise →</a></p>
      </div>
    </div>
```
New:
```html
    <div style="display:flex;gap:14px;align-items:flex-start;">
      <span style="font-size:26px;line-height:1;">🛡</span>
      <div>
        <div style="font-family:var(--font-display);font-size:17px;letter-spacing:.02em;text-transform:uppercase;">Onera Buyer Protection</div>
        <p style="font-size:12.5px;line-height:1.6;color:var(--muted);margin:4px 0 0;">Replacement first, refund if we can't. <a href="guarantee.html" style="color:var(--accent);">Read the policy →</a></p>
      </div>
    </div>
```

- [ ] **Step 2: Fix `index.html` "The Onera promise" grid (line 342)**

Old:
```html
    <div style="background:var(--bone);padding:32px 28px;"><div style="font-family:var(--font-display);font-size:20px;letter-spacing:.02em;text-transform:uppercase;margin-bottom:10px;">150% Booking Guarantee</div><p style="font-size:13.5px;line-height:1.65;color:var(--muted);margin:0;">Valid tickets for entry or your money back plus 50%. <a href="guarantee.html" style="color:var(--accent);">Read the promise →</a></p></div>
```
New:
```html
    <div style="background:var(--bone);padding:32px 28px;"><div style="font-family:var(--font-display);font-size:20px;letter-spacing:.02em;text-transform:uppercase;margin-bottom:10px;">Onera Buyer Protection</div><p style="font-size:13.5px;line-height:1.65;color:var(--muted);margin:0;">Replacement first, refund if we can't. <a href="guarantee.html" style="color:var(--accent);">Read the policy →</a></p></div>
```

- [ ] **Step 3: Also correct the neighbouring "Confirmed before you pay" tile at line 341 to avoid an overclaim**

Old:
```html
    <div style="background:var(--bone);padding:32px 28px;"><div style="font-family:var(--font-display);font-size:20px;letter-spacing:.02em;text-transform:uppercase;margin-bottom:10px;">Confirmed before you pay</div><p style="font-size:13.5px;line-height:1.65;color:var(--muted);margin:0;">A named host confirms your exact seats in writing before any payment is taken. No blind deposits, no surprises at the turnstile.</p></div>
```
New:
```html
    <div style="background:var(--bone);padding:32px 28px;"><div style="font-family:var(--font-display);font-size:20px;letter-spacing:.02em;text-transform:uppercase;margin-bottom:10px;">Written confirmation first</div><p style="font-size:13.5px;line-height:1.65;color:var(--muted);margin:0;">A named host confirms your category, split and price in writing before you're asked to pay. No blind deposits.</p></div>
```

- [ ] **Step 4: Fix `about.html` stat card (lines 104-107)**

Old:
```html
  <div class="stat-item reveal reveal-delay-1">
    <div class="stat-num">150<span>%</span></div>
        <div class="stat-label">Booking guarantee</div>
  </div>
```
New:
```html
  <div class="stat-item reveal reveal-delay-1">
    <div class="stat-num" style="font-size:0.6em;">Buyer</div>
        <div class="stat-label">Protection policy</div>
  </div>
```

- [ ] **Step 5: Also fix the neighbouring "100% Confirmed before you pay" stat (lines 108-111) — same overclaim as index.html**

Old:
```html
  <div class="stat-item reveal reveal-delay-2">
    <div class="stat-num">100<span>%</span></div>
    <div class="stat-label">Confirmed before you pay</div>
  </div>
```
New:
```html
  <div class="stat-item reveal reveal-delay-2">
    <div class="stat-num" style="font-size:0.6em;">Written</div>
    <div class="stat-label">Confirmation before payment</div>
  </div>
```

- [ ] **Step 6: Verify no "150%" remains in either file**

Run: `grep -in "150%" onera-tickets/index.html onera-tickets/about.html`
Expected: no output.

- [ ] **Step 7: Visual check**

Load `http://localhost:3000/index.html` and `http://localhost:3000/about.html`, confirm the stat tiles and badge tiles render legibly (the `font-size:0.6em` swap for text-based stats may need a manual nudge if it looks cramped — adjust inline style if so, no functional impact).

- [ ] **Step 8: Commit**

```bash
git add onera-tickets/index.html onera-tickets/about.html
git commit -m "fix(onera): replace 150% guarantee badges/stats on homepage and about page"
```

---

### Task 8: Fix footer (`js/nav.js`) — badge, payment logos, core disclosure

**Files:**
- Modify: `onera-tickets/js/nav.js:305-322` (bottom footer bar)

**Interfaces:**
- Consumes: `ONERA_CONFIG.flags.paymentLogosEnabled`, `oneraCoreDisclosure()` from Task 1 (available globally since Task 2 loads `business-config.js` before `nav.js` runs).

- [ ] **Step 1: Replace the guarantee badge + payment logos row**

Old (lines 305-311):
```html
      <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;padding:18px 0;border-top:1px solid var(--line,rgba(242,238,228,.09));">
        <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
          <a href="guarantee.html" style="display:inline-flex;align-items:center;gap:7px;text-decoration:none;font-family:var(--font-mono,monospace);font-size:9px;letter-spacing:.16em;text-transform:uppercase;color:var(--accent,#E8612E);border:1px solid rgba(232,97,46,.4);padding:6px 12px;">✓ 150% Booking Guarantee</a>
          <span style="display:flex;gap:6px;">
            ${['VISA', 'MASTERCARD', 'AMEX', 'APPLE PAY', 'G PAY'].map(function (p) { return '<span style="font-family:var(--font-mono,monospace);font-size:8px;letter-spacing:.1em;color:var(--muted,#6B6560);border:1px solid rgba(242,238,228,.12);padding:4px 8px;">' + p + '</span>'; }).join('')}
          </span>
        </div>
```
New:
```html
      <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;padding:18px 0;border-top:1px solid var(--line,rgba(242,238,228,.09));">
        <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
          <a href="guarantee.html" style="display:inline-flex;align-items:center;gap:7px;text-decoration:none;font-family:var(--font-mono,monospace);font-size:9px;letter-spacing:.16em;text-transform:uppercase;color:var(--accent,#E8612E);border:1px solid rgba(232,97,46,.4);padding:6px 12px;">✓ Onera Buyer Protection</a>
          <span style="display:flex;gap:6px;">
            ${(typeof ONERA_CONFIG !== 'undefined' && ONERA_CONFIG.flags.paymentLogosEnabled) ? ['VISA', 'MASTERCARD', 'AMEX', 'APPLE PAY', 'G PAY'].map(function (p) { return '<span style="font-family:var(--font-mono,monospace);font-size:8px;letter-spacing:.1em;color:var(--muted,#6B6560);border:1px solid rgba(242,238,228,.12);padding:4px 8px;">' + p + '</span>'; }).join('') : ''}
          </span>
        </div>
```

(Payment logos now only render once `ONERA_CONFIG.flags.paymentLogosEnabled` is flipped `true` — i.e. once Stripe genuinely supports those methods. Currently hidden, which is correct since Stripe isn't configured.)

- [ ] **Step 2: Add the core disclosure line to `footer-bottom`**

Old (lines 323-336, the closing `footer-bottom` div):
```html
      <div class="footer-bottom">
        <span>© Onera Hospitality ${new Date().getFullYear()} · Every event, handled.</span>
        <div style="display:flex;align-items:center;gap:16px;">
```
New:
```html
      <p style="font-size:10.5px;line-height:1.6;color:var(--muted,#6B6560);max-width:900px;margin:16px 0 0;padding-top:16px;border-top:1px solid var(--line,rgba(242,238,228,.09));">${(typeof oneraCoreDisclosure === 'function') ? oneraCoreDisclosure() : ''}</p>
      <div class="footer-bottom">
        <span>© Onera Hospitality ${new Date().getFullYear()} · Every event, handled.</span>
        <div style="display:flex;align-items:center;gap:16px;">
```

- [ ] **Step 3: Validate syntax**

Run: `node --check "onera-tickets/js/nav.js"`
Expected: no output, exit code 0.

- [ ] **Step 4: Verify no "150%" remains**

Run: `grep -in "150%" onera-tickets/js/nav.js`
Expected: no output.

- [ ] **Step 5: Visual check**

Load `http://localhost:3000/index.html`, scroll to footer. Confirm: no payment logos show (flag is off), Buyer Protection badge shows, disclosure paragraph appears above the copyright line, no console errors.

- [ ] **Step 6: Commit**

```bash
git add onera-tickets/js/nav.js
git commit -m "fix(onera): footer shows Buyer Protection badge, core disclosure, and gates payment logos behind config flag"
```

---

### Task 9: Add core disclosure to `event.html`, `checkout.html`, `faq.html`

**Files:**
- Modify: `onera-tickets/event.html` (insert before `.package-comparison` section)
- Modify: `onera-tickets/checkout.html` (insert before the payment/booking form on both standard and custom modes)
- Modify: `onera-tickets/faq.html` (insert into the existing `faq-notice` area)

**Interfaces:**
- Consumes: `oneraCoreDisclosure()` from Task 1. `event.html` already loads `business-config.js` via Task 2 (it's in the 80-page list). `checkout.html` does **not** load `nav.js`/`business-config.js` currently — add the script tag directly.

- [ ] **Step 1: `event.html` — insert disclosure before the package comparison section**

Find (from `event.html`, around line 68):
```html
<section class="package-comparison">
```
Insert immediately before it:
```html
<div style="max-width:1280px;margin:0 auto;padding:10px var(--gutter,40px) 0;font-size:11px;line-height:1.6;color:var(--muted);" id="event-disclosure"></div>
<script>(function(){var el=document.getElementById('event-disclosure');if(el&&typeof oneraCoreDisclosure==='function')el.textContent=oneraCoreDisclosure();})();</script>

<section class="package-comparison">
```

- [ ] **Step 2: `checkout.html` — load business-config.js**

Find the existing script includes near the bottom of `checkout.html`:
```html
<script src="js/data.js"></script>
<script src="js/intl-data.js"></script><script src="js/live-fixtures.js"></script>
```
Replace with:
```html
<script src="js/business-config.js"></script>
<script src="js/data.js"></script>
<script src="js/intl-data.js"></script><script src="js/live-fixtures.js"></script>
```

- [ ] **Step 3: `checkout.html` — insert disclosure above the standard-mode payment form**

Find (around line 504):
```html
    <!-- Right: payment / booking form -->
    <div class="std-payment">
```
Insert immediately after it:
```html
    <!-- Right: payment / booking form -->
    <div class="std-payment">
      <p style="font-size:11px;line-height:1.6;color:#6B6560;margin:0 0 16px;" id="checkout-disclosure"></p>
      <script>(function(){var el=document.getElementById('checkout-disclosure');if(el&&typeof oneraCoreDisclosure==='function')el.textContent=oneraCoreDisclosure();})();</script>
```

- [ ] **Step 4: `checkout.html` — insert the same disclosure in custom-mode (find the `custom-mode` container's payment section and add an equivalent paragraph+script block right before the `cust-payment-form`)**

Run: `grep -n 'cust-payment-form\|id="custom-mode"' onera-tickets/checkout.html`

Insert the same pattern (`id="checkout-disclosure-custom"`) immediately before the opening `<form id="cust-payment-form"` tag, mirroring Step 3's snippet with the id changed to avoid a duplicate-id collision with the standard-mode block.

- [ ] **Step 5: `faq.html` — extend the existing notice with the disclosure**

Old (lines 65-68):
```html
<!-- Quick contact notice -->
<div class="faq-notice">
  Can&rsquo;t find your answer? <a href="https://wa.me/447359915354">WhatsApp us</a> &mdash; we respond within 1 hour.
</div>
```
New:
```html
<!-- Quick contact notice -->
<div class="faq-notice">
  Can&rsquo;t find your answer? <a href="https://wa.me/447359915354">WhatsApp us</a> &mdash; we respond within published support hours.
</div>
<div style="max-width:900px;margin:0 auto;padding:0 var(--gutter,40px);font-size:11px;line-height:1.6;color:var(--muted,#6B6560);" id="faq-disclosure"></div>
<script>(function(){var el=document.getElementById('faq-disclosure');if(el&&typeof oneraCoreDisclosure==='function')el.textContent=oneraCoreDisclosure();})();</script>
```

(Also note: "we respond within 1 hour" was changed to "published support hours" here since `ONERA_CONFIG.supportHours` is the single source of truth going forward — the literal figure lives in config, not hardcoded copy.)

- [ ] **Step 6: Validate all three pages load without console errors**

With `node serve.mjs` running, load `http://localhost:3000/event.html?id=fix-lfc-mci` (or any valid fixture id from `data.js`), `http://localhost:3000/checkout.html`, and `http://localhost:3000/faq.html`. Confirm the disclosure paragraph renders on each and no console errors appear.

- [ ] **Step 7: Commit**

```bash
git add onera-tickets/event.html onera-tickets/checkout.html onera-tickets/faq.html
git commit -m "feat(onera): surface core intermediary/pricing disclosure on event, checkout, and FAQ pages"
```

---

### Task 10: Legal operator identity panel on `about.html`

**Files:**
- Modify: `onera-tickets/about.html` (insert new panel into `.about-content`, after the hero/stats, before the existing "Who we are" grid)

**Interfaces:**
- Consumes: `ONERA_CONFIG.legalName`, `.companyNumber`, `.jurisdiction`, `.registeredAddress`, `.vatNumber`, `.vatRegistered`, `.supportEmail`, `.whatsappLink` from Task 1.

- [ ] **Step 1: Insert the panel**

Find (around line 115-117):
```html
<!-- ── CONTENT ── -->
<div class="about-content">

  <div class="about-grid">
```
Insert between `<div class="about-content">` and `<div class="about-grid">`:
```html
<!-- ── CONTENT ── -->
<div class="about-content">

  <div style="max-width:900px;margin:0 auto 40px;padding:24px 28px;background:var(--bone-soft);border:1px solid var(--line);" id="about-legal-panel"></div>
  <script>
    (function () {
      var el = document.getElementById('about-legal-panel');
      if (!el || typeof ONERA_CONFIG === 'undefined') return;
      var c = ONERA_CONFIG;
      var rows = [
        ['Legal operator', c.legalName],
        ['Trading as', c.tradingName],
        ['Company number', c.companyNumber],
        ['Jurisdiction', c.jurisdiction],
        ['Registered / service address', c.registeredAddress],
        ['VAT', c.vatRegistered ? c.vatNumber : 'Not VAT registered'],
        ['Support email', c.supportEmail]
      ];
      el.innerHTML = '<div style="font-family:var(--font-mono);font-size:9px;letter-spacing:.22em;text-transform:uppercase;color:var(--muted);margin-bottom:14px;">Legal identity</div>'
        + rows.map(function (r) {
            return '<div style="display:flex;gap:16px;padding:6px 0;font-size:12.5px;line-height:1.5;border-top:1px solid var(--line);"><span style="min-width:200px;color:var(--muted);">' + r[0] + '</span><span>' + r[1] + '</span></div>';
          }).join('');
    })();
  </script>

  <div class="about-grid">
```

- [ ] **Step 2: Validate the page loads and the panel renders placeholders correctly**

Load `http://localhost:3000/about.html`. Confirm the panel shows all seven rows with the `[REQUIRED BEFORE LAUNCH: ...]` placeholder text visible for legal name/company number/address, and real values for trading name/support email.

- [ ] **Step 3: Commit**

```bash
git add onera-tickets/about.html
git commit -m "feat(onera): add config-driven legal identity panel to about page"
```

---

### Task 11: Checkout honesty — gate the custom-mode Stripe flow

**Files:**
- Modify: `onera-tickets/checkout.html:649-744` (the `isCustom` branch's Stripe setup and submit handler)

**Interfaces:**
- Consumes: `ONERA_CONFIG.stripe.configured`, `ONERA_CONFIG.stripe.publishableKey`, `ONERA_CONFIG.formspree.checkoutFormId` from Task 1.

**Why this task matters (context for the implementer):** the `?mode=custom` checkout path currently calls `stripe.createPaymentMethod(...)`, and on any non-error result it redirects straight to `pending.html` as though a booking were confirmed — but `result.paymentMethod.id` is never sent anywhere (no backend exists to create a PaymentIntent). This means even if a real Stripe key were pasted in, clicking "Confirm booking" would create an unused Stripe PaymentMethod, take no payment, and still show the customer a "your booking is pending" screen. That is exactly the "fake checkout success" the brief prohibits. Nothing currently links to this URL, but it's live and reachable — fix it now rather than leave a trap for whoever wires up custom quote links later.

- [ ] **Step 1: Replace the Stripe setup block**

Old (lines 653-671):
```js
    /* ─────────────────────────────────────────────────────
       STRIPE CONFIGURATION (custom payment link mode only)
       Replace with your Stripe publishable key.
       Get it from: https://dashboard.stripe.com/apikeys
    ───────────────────────────────────────────────────── */
    var STRIPE_PUBLISHABLE_KEY = 'pk_test_REPLACE_WITH_YOUR_KEY';
    var stripe, elements, custCard;
    try {
      stripe   = Stripe(STRIPE_PUBLISHABLE_KEY);
      elements = stripe.elements();
      custCard = elements.create('card', {
        style: {
          base: { color:'#F2EEE4', fontFamily:'"Space Grotesk",sans-serif', fontSize:'14px', '::placeholder':{ color:'rgba(242,238,228,0.3)' }, iconColor:'#E8612E' },
          invalid: { color:'#e74c3c' }
        }
      });
    } catch(err) {
      document.getElementById('cust-card-element').innerHTML = '<p style="color:rgba(242,238,228,.4);font-size:12px;">Card payment unavailable — contact hosts@onera.co.uk</p>';
    }
    document.title = 'Confirm Your Booking · Onera Hospitality';
```
New:
```js
    /* ─────────────────────────────────────────────────────
       STRIPE CONFIGURATION (custom payment link mode only)
       Real key + backend PaymentIntent endpoint required before
       ONERA_CONFIG.stripe.configured is set true. See
       INTEGRATION-GUIDE.md for the wiring steps. Until then this
       falls back to a Formspree booking request, same as standard
       checkout — it must NEVER appear to take payment it can't
       actually capture and confirm server-side.
    ───────────────────────────────────────────────────── */
    var stripeReady = (typeof ONERA_CONFIG !== 'undefined' && ONERA_CONFIG.stripe && ONERA_CONFIG.stripe.configured && ONERA_CONFIG.stripe.publishableKey);
    var stripe, elements, custCard;
    if (stripeReady) {
      try {
        stripe   = Stripe(ONERA_CONFIG.stripe.publishableKey);
        elements = stripe.elements();
        custCard = elements.create('card', {
          style: {
            base: { color:'#F2EEE4', fontFamily:'"Space Grotesk",sans-serif', fontSize:'14px', '::placeholder':{ color:'rgba(242,238,228,0.3)' }, iconColor:'#E8612E' },
            invalid: { color:'#e74c3c' }
          }
        });
        custCard.mount('#cust-card-element');
      } catch(err) {
        stripeReady = false;
      }
    }
    if (!stripeReady) {
      document.getElementById('cust-card-element').innerHTML = '<p style="color:rgba(242,238,228,.4);font-size:12px;">Card payment isn\'t set up yet — submit below and a host will send a secure payment link directly.</p>';
      var payBtnEl = document.getElementById('cust-pay-btn');
      if (payBtnEl) payBtnEl.textContent = 'Request confirmed booking →';
    }
    document.title = 'Confirm Your Booking · Onera Hospitality';
```

- [ ] **Step 2: Replace the submit handler so it never fakes success**

Old (lines 710-743):
```js
    document.getElementById('cust-payment-form').addEventListener('submit', function(e) {
      e.preventDefault();
      var btn = document.getElementById('cust-pay-btn');
      btn.disabled = true;
      btn.textContent = 'Processing…';

      stripe.createPaymentMethod({
        type: 'card',
        card: custCard,
        billing_details: {
          name: document.getElementById('cust-fname').value + ' ' + document.getElementById('cust-lname').value,
          email: document.getElementById('cust-email').value,
        },
      }).then(function(result) {
        if (result.error) {
          document.getElementById('cust-card-errors').textContent = result.error.message;
          btn.disabled = false;
          btn.textContent = 'Confirm booking →';
        } else {
          /* ── BACKEND INTEGRATION POINT ──────────────────────────
             Pass result.paymentMethod.id to your backend endpoint,
             which creates a PaymentIntent with manual capture and
             returns a client_secret for confirmCardPayment.
             Example: POST /api/create-intent { pmId, amount, ref }
          ─────────────────────────────────────────────────────── */
          var pending = 'pending.html?ref=' + encodeURIComponent(ref)
            + '&name=' + encodeURIComponent(document.getElementById('cust-fname').value)
            + '&email=' + encodeURIComponent(document.getElementById('cust-email').value)
            + '&amount=' + price
            + (f ? '&fixture=' + f.id : '');
          window.location.href = pending;
        }
      });
    });
```
New:
```js
    document.getElementById('cust-payment-form').addEventListener('submit', function(e) {
      e.preventDefault();
      var btn = document.getElementById('cust-pay-btn');
      btn.disabled = true;

      var goToPending = function () {
        var pending = 'pending.html?ref=' + encodeURIComponent(ref)
          + '&name=' + encodeURIComponent(document.getElementById('cust-fname').value)
          + '&email=' + encodeURIComponent(document.getElementById('cust-email').value)
          + '&amount=' + price
          + (f ? '&fixture=' + f.id : '');
        window.location.href = pending;
      };

      if (stripeReady) {
        btn.textContent = 'Processing…';
        /* ── BACKEND INTEGRATION POINT ──────────────────────────
           createPaymentMethod alone does NOT take payment. Before
           enabling ONERA_CONFIG.stripe.configured, this must POST
           result.paymentMethod.id to a backend endpoint that creates
           a PaymentIntent (manual capture) and confirms it — only
           navigate to pending.html after that backend call succeeds.
           See INTEGRATION-GUIDE.md.
        ─────────────────────────────────────────────────────── */
        stripe.createPaymentMethod({
          type: 'card',
          card: custCard,
          billing_details: {
            name: document.getElementById('cust-fname').value + ' ' + document.getElementById('cust-lname').value,
            email: document.getElementById('cust-email').value,
          },
        }).then(function(result) {
          if (result.error) {
            document.getElementById('cust-card-errors').textContent = result.error.message;
            btn.disabled = false;
            btn.textContent = 'Confirm booking →';
          } else {
            document.getElementById('cust-card-errors').textContent = 'Card payment isn\'t fully connected yet — please email hosts@onera.co.uk to complete this booking.';
            btn.disabled = false;
            btn.textContent = 'Confirm booking →';
          }
        });
      } else {
        /* No Stripe configured — this is a booking request, not a payment. */
        btn.textContent = 'Sending…';
        if (ONERA_CONFIG && ONERA_CONFIG.formspree && ONERA_CONFIG.formspree.checkoutFormId) {
          fetch('https://formspree.io/f/' + ONERA_CONFIG.formspree.checkoutFormId, {
            method: 'POST',
            body: new FormData(e.target),
            headers: { 'Accept': 'application/json' }
          }).then(function (res) {
            if (res.ok) { goToPending(); }
            else {
              btn.disabled = false;
              btn.textContent = 'Request confirmed booking →';
              document.getElementById('cust-card-errors').textContent = 'Something went wrong. Please email hosts@onera.co.uk directly.';
            }
          }).catch(function () {
            btn.disabled = false;
            btn.textContent = 'Request confirmed booking →';
            document.getElementById('cust-card-errors').textContent = 'Something went wrong. Please email hosts@onera.co.uk directly.';
          });
        } else {
          /* No Formspree configured either — mailto fallback, no fake success. */
          window.location.href = 'mailto:hosts@onera.co.uk?subject=' + encodeURIComponent('Booking request: ' + ref);
          btn.disabled = false;
          btn.textContent = 'Request confirmed booking →';
        }
      }
    });
```

- [ ] **Step 3: Validate syntax**

Run: `node --check "onera-tickets/checkout.html"` — note: `node --check` doesn't parse embedded `<script>` blocks in HTML directly. Instead, extract and check the script logic manually: run `node -e "require('fs').readFileSync('onera-tickets/checkout.html','utf8')"` to confirm the file still reads correctly, and visually re-read the diff for balanced braces/parens before committing.

- [ ] **Step 4: Visual check — both failure paths**

With `node serve.mjs` running:
1. Load `http://localhost:3000/checkout.html?mode=custom&ref=TEST-001&price=500&qty=2`. Confirm the card element shows "Card payment isn't set up yet..." and the button reads "Request confirmed booking →".
2. Click submit with the required fields filled. Since `ONERA_CONFIG.formspree.checkoutFormId` is empty, confirm it opens a `mailto:` draft rather than silently redirecting to `pending.html`.
3. Load `http://localhost:3000/checkout.html?fixture=fix-lfc-mci&package=standard&qty=2` (standard mode) and confirm it still says "Request booking →" and behaves as before (unaffected by this task).

- [ ] **Step 5: Commit**

```bash
git add onera-tickets/checkout.html
git commit -m "fix(onera): stop custom checkout from implying payment succeeded when Stripe isn't actually wired up"
```

---

### Task 12: Sitewide inflated-claims sweep

**Files:**
- Modify: any files surfaced by the greps below (exact set unknown until run — this is an audit-and-fix task, not a fixed file list).

**Interfaces:**
- Consumes: the brief's accurate-alternative phrasing (see Global Constraints / spec).

- [ ] **Step 1: Run the audit greps and record every hit**

```bash
grep -rni "100% authentic\|guaranteed for entry\|confirmed before you pay\|only [0-9]* remaining\|only [0-9]* left" onera-tickets --include="*.html" --include="*.js"
```

- [ ] **Step 2: For each hit, apply the rubric**

- "Confirmed before you pay" → only keep if that specific flow truly confirms in writing before any payment; otherwise change to "written confirmation first" or "quote confirmed before you pay a deposit" (whichever matches that page's actual flow — standard checkout via Formspree does not capture payment at all, so "before you pay" is misleading there; keep only on pages describing the enquiry→quote flow where it's literally true).
- "100% authentic" / unqualified "guaranteed for entry" → replace with "sourced through Onera's confirmed booking process" or remove if unsupported.
- "Only X remaining" → remove entirely unless the page pulls a real inventory count from data (it doesn't currently — no live inventory system exists). Replace scarcity language with neutral phrasing like "Limited allocation — enquire to check availability."
- Any occurrence of "Official" / "Authorised" describing Onera's relationship to a club → confirm it's not present without an explicit "Onera is not an official partner unless stated" nearby; if present without qualification, add the qualifier or remove the claim.

- [ ] **Step 3: Apply fixes per file using Edit, one file at a time, re-running the Step 1 grep after each batch to confirm progress.**

- [ ] **Step 4: Final verification — re-run the Step 1 grep**

Expected: either no output, or only output on pages where the claim is genuinely true and was deliberately kept (document which, and why, in the commit message).

- [ ] **Step 5: Commit**

```bash
git add -A onera-tickets/
git commit -m "fix(onera): sitewide sweep removing/qualifying unsupported marketing claims"
```

---

### Task 13: Write `LEGAL-REVIEW-REQUIRED.md`

**Files:**
- Create: `onera-tickets/LEGAL-REVIEW-REQUIRED.md`

**Interfaces:**
- Consumes: nothing (documentation only).

- [ ] **Step 1: Write the file**

```markdown
# Legal Review Required

This file lists every claim, policy, and business-model decision in the Onera Hospitality site that needs sign-off from a qualified solicitor before real customer traffic or real payments go live. None of this content should be treated as legally approved — it was drafted to be internally consistent and honest about current capability, not vetted for legal sufficiency.

## 1. "Secondary ticket marketplace" positioning (HIGH PRIORITY — business-model claim)

The core disclosure sitewide (footer, event pages, checkout, FAQ, Terms) describes Onera as a "secondary ticket marketplace connecting buyers and sellers." This wording was chosen deliberately to match how established competitors (LiveFootballTickets, Football Ticket Net) position themselves — **but Onera does not currently have independent seller accounts, third-party listings, or marketplace infrastructure.** Onera sources and fulfils tickets directly via an enquiry → named-host model.

This is a known, documented gap between the marketing description and the actual operating model. A solicitor should assess whether this wording creates consumer-protection risk (e.g. under the Consumer Protection from Unfair Trading Regulations 2008 — misleading actions/omissions about the nature of the trader) and advise whether it needs qualifying, restricting, or dropping before real transactions occur.

## 2. Onera Buyer Protection policy

Replaces the previous unsubstantiated "150% Booking Guarantee." Current wording (guarantee.html, legal-refund.html section, legal-terms.html section 12, footer badge, event-page trust strip):

> "If confirmed tickets are not delivered in time for attendance, Onera will first attempts to provide equivalent or upgraded replacements. If suitable replacements cannot be supplied in time, the ticket purchase price will be refunded in accordance with the Onera Terms and Conditions."

Needs review for: enforceability as a "sole and exclusive remedy" clause, interaction with UK consumer rights (refunds for services not performed), and whether Onera has the operational/financial capacity to actually honour replacement-then-refund at scale — see the `[REQUIRED BEFORE LAUNCH: confirm operational and financial capacity to honour Buyer Protection]` marker left in guarantee.html and legal-refund.html.

## 3. Legal operator identity — currently all placeholders

`js/business-config.js` and the about.html legal panel currently show `[REQUIRED BEFORE LAUNCH: ...]` for: legal business name, company number, registered address, customer-service address. **The site must not go live with real payment collection while these remain placeholders.** Once real values exist, a solicitor should confirm the entity described is the correct contracting party for consumer bookings.

## 4. Terms & Conditions / Refund Policy / Delivery Policy

All rewritten sections in this phase are marked as requiring review at the top of each legal page (existing `DRAFT` banners — confirm they're still present after edits). Specific clauses to flag for the solicitor:
- The "sole and exclusive remedy" language in both legal-refund.html and legal-terms.html section 12.
- The exclusions list (ID, dress code, conduct, app-transfer failure) — confirm enforceable and not an unfair contract term under CRA 2015.
- Governing law / jurisdiction clause (legal-terms.html section 13) — confirm correct once the legal operator's actual jurisdiction is known.

## 5. Checkout flow honesty

The custom-mode checkout (`checkout.html?mode=custom`) previously could imply a card payment succeeded via Stripe without ever contacting a backend to actually capture it. This has been changed (Phase 1, Task 11) to fall back to a booking-request flow when Stripe isn't fully configured. Before `ONERA_CONFIG.stripe.configured` is ever set to `true`, confirm: (a) a real backend creates and confirms a PaymentIntent server-side, (b) the customer only reaches a "pending"/"confirmed" state after that backend call succeeds, (c) standard payment-services disclosures (PCI scope, chargeback rights) are in place.

## 6. Prices "above or below face value" disclosure

Included in the core disclosure per the brief. Confirm this satisfies applicable secondary-ticketing disclosure requirements (in the UK, see CMA guidance on secondary ticketing and, where relevant, the Consumer Rights Act 2015 s.90/91 requirements for original face value, seat/box location, and any restrictions to be disclosed at the point of purchase — **not yet fully implemented on event.html; flagged for Phase 2**).
```

- [ ] **Step 2: Commit**

```bash
git add onera-tickets/LEGAL-REVIEW-REQUIRED.md
git commit -m "docs(onera): add LEGAL-REVIEW-REQUIRED.md capturing Phase 1 flagged wording and the marketplace-positioning override"
```

---

### Task 14: Update `OWNER-TODO.md` with Phase 1 completion + Phase 2-4 pointer

**Files:**
- Modify: `onera-tickets/OWNER-TODO.md` (read current content first, then append/restructure — don't blindly overwrite existing accurate entries about WhatsApp number, social handles, etc.)

**Interfaces:**
- Consumes: nothing.

- [ ] **Step 1: Read the current file in full before editing**

Run: `cat onera-tickets/OWNER-TODO.md` (33 lines — read all of it).

- [ ] **Step 2: Add a new top section (don't remove existing accurate entries) summarizing Phase 1 and what's still needed**

Insert at the top of the file, after the title line:
```markdown
## Phase 1 (trust & legal honesty) — status as of 2026-08-02

Done in code: 150% guarantee replaced sitewide with Onera Buyer Protection; central `js/business-config.js` created; core marketplace/pricing disclosure added to footer, event pages, checkout, FAQ; legal identity panel added to about.html; custom checkout no longer implies fake payment success.

Still needs YOU (the owner) before this can go live for real money:
- Fill in `js/business-config.js`: legal business name, company number, registered address, customer-service address, VAT status.
- Decide and instruct on the "secondary ticket marketplace" wording — flagged in `LEGAL-REVIEW-REQUIRED.md` as a deliberate departure from how the site actually operates (no seller accounts exist). Get this reviewed by a solicitor before relying on it commercially.
- Confirm Onera can operationally and financially honour Buyer Protection (replacement-first, refund-second) before removing the `[REQUIRED BEFORE LAUNCH]` marker on guarantee.html / legal-refund.html.
- See `LEGAL-REVIEW-REQUIRED.md` for the full list of wording needing solicitor sign-off.
- Phases 2–4 (delivery page, order tracking rebuild, browse/search polish, performance/accessibility/SEO) are planned but not yet built — see `docs/superpowers/specs/2026-08-02-onera-trust-overhaul-design.md`.
```

- [ ] **Step 3: Commit**

```bash
git add onera-tickets/OWNER-TODO.md
git commit -m "docs(onera): record Phase 1 completion and outstanding owner actions in OWNER-TODO.md"
```

---

## Post-plan verification (run once, after Task 14)

- [ ] Run `grep -rin "150%" onera-tickets/ --include="*.html" --include="*.js"` — expect zero output.
- [ ] Run `grep -rl "ONERA_CONFIG" onera-tickets/*.html | wc -l` — expect `80` (Task 2's pages) plus `checkout.html` = `81`.
- [ ] Start `node serve.mjs` and click through: `index.html` → `guarantee.html` → `about.html` → `event.html?id=fix-lfc-mci` → `checkout.html` → `faq.html`. No console errors on any page.
- [ ] Confirm `git log --oneline -14` shows all 14 task commits in order.

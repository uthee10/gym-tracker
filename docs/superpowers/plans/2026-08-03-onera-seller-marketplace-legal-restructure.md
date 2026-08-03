# Onera Seller-Attribution & UAE Legal Restructure Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make Onera's existing "marketplace / connects buyers and sellers" copy factually true by modeling its real multiple suppliers as backend-only `seller` records (never shown publicly), and strip every UK jurisdiction/company/regulator reference from the legal surface in favor of a UAE-based operator identity — without touching the site's frontend appearance, fixture data, or map logic.

**Architecture:** Static HTML/CSS/JS, no build step, no framework (matches existing site). New `js/sellers-config.js` follows the exact placeholder pattern of `js/business-config.js`. `js/data.js`'s existing `getFixtures()` localStorage-override pattern (used today for prices and fixture dates) gets one more override: `sellerId` per fixture, admin-settable, never rendered on any public page. `admin.html` gets a new "Sellers" tab using the same tab-switching/localStorage-save pattern as the existing "Ticket Prices" tab. Legal pages (`legal-terms.html`, `legal-privacy.html`) and `business-config.js` get their UK-specific wording replaced with UAE/generic wording, and `about.html`'s legal panel gets one label change.

**Tech Stack:** Vanilla JS (ES5-style, matches existing `nav.js`/`data.js`), static HTML, no npm packages required.

## Global Constraints

- Never fabricate a company name, licence number, address, seller identity, or count. Missing real values render as visible `[REQUIRED BEFORE LAUNCH: ...]` placeholders — same pattern already used in `js/business-config.js`.
- No seller identity (name, count, or any distinguishing detail) may appear anywhere a site visitor can see — not on event pages, checkout, footer, or named anywhere in legal copy. Seller data lives only in `js/sellers-config.js` and `admin.html`'s Sellers tab (password-gated, same as the existing admin panel).
- Zero UK references in legal/identity copy: no "UK-based," "United Kingdom," "England and Wales," "UK GDPR," "Data Protection Act 2018," "HMRC," or "ico.org.uk." This applies to jurisdiction, governing law, tax-authority, and regulator wording only — do **not** touch `index.html`'s venue-display logic (`f.country !== 'United Kingdom'`), which is about where a football match physically happens, not the operator's legal identity, and is out of scope.
- All rewritten legal copy keeps the existing `DRAFT — REQUIRES REVIEW BY A QUALIFIED SOLICITOR BEFORE PUBLICATION` banner already present on `legal-terms.html`, `legal-privacy.html`, `legal-refund.html`, `legal-cookies.html` — do not remove it, and do not add new legal claims that read as launch-ready.
- Marketplace core disclosure text in `oneraCoreDisclosure()` (`js/business-config.js`) already contains no UK reference and needs no wording change — only the surrounding identity fields in that file change.
- No automated test suite exists in this project. "Testing" in this plan means: `node --check` syntax validation for JS files, `grep` verification that old strings are gone / new strings present, and a local-server visual/functional check (`node serve.mjs` → `http://localhost:3000/<page>`) for admin.html and one event page.
- Don't touch stadium map JS, fixture data values (dates/venues/prices), `legal-refund.html`, `legal-cookies.html`, or the static architecture itself — those files were checked and contain no UK/marketplace/seller references needing changes for this spec.

---

### Task 1: Create `js/sellers-config.js`

**Files:**
- Create: `onera-tickets/js/sellers-config.js`

**Interfaces:**
- Produces: global `ONERA_SELLERS` array and global function `oneraGetSeller(sellerId)` — consumed by Task 3 (admin) and Task 2 (data.js resolution helper, read-only reference).

- [ ] **Step 1: Write the file**

```js
/* ═══════════════════════════════════════════════════════
   ONERA — Seller registry (backend-only)
   Models the real suppliers Onera sources tickets from.
   NEVER rendered on any public page — admin.html Sellers
   tab and js/data.js sellerId resolution are the only
   consumers. Missing real values stay as visible
   [REQUIRED BEFORE LAUNCH] placeholders — never fabricate
   a seller name, licence number, or address.

   Loaded before js/data.js and admin.html's inline scripts.
   No dependencies.
═══════════════════════════════════════════════════════ */

var ONERA_SELLERS = [
  {
    id:               'seller-primary',
    legalName:        '[REQUIRED BEFORE LAUNCH: primary supplier legal name]',
    jurisdiction:     '[REQUIRED BEFORE LAUNCH: primary supplier jurisdiction]',
    registeredAddress:'[REQUIRED BEFORE LAUNCH: primary supplier registered address]',
    disputeContact:   '[REQUIRED BEFORE LAUNCH: primary supplier dispute contact]',
    isDefault:        true
  }
];

/* Returns the seller record for a given id, or the default
   seller if the id is unset/unknown. Never returns undefined. */
function oneraGetSeller(sellerId) {
  var found = ONERA_SELLERS.filter(function (s) { return s.id === sellerId; })[0];
  if (found) return found;
  return ONERA_SELLERS.filter(function (s) { return s.isDefault; })[0] || ONERA_SELLERS[0];
}
```

- [ ] **Step 2: Validate syntax**

Run: `node --check "onera-tickets/js/sellers-config.js"`
Expected: no output, exit code 0.

- [ ] **Step 3: Commit**

```bash
git add onera-tickets/js/sellers-config.js
git commit -m "feat(onera): add backend-only seller registry (js/sellers-config.js)"
```

---

### Task 2: Wire `sellerId` resolution into `js/data.js`

**Files:**
- Modify: `onera-tickets/js/data.js:1145-1161` (the `getFixtures()` function)

**Interfaces:**
- Consumes: nothing new (uses plain localStorage, same as existing `onera_prices_*` overrides in this same function).
- Produces: every fixture object returned by `getFixtures()` now has a `sellerId` field (string, defaults to `'seller-primary'`) — consumed by Task 3's admin Sellers tab (reads/writes the same localStorage key) and available for any future backend/order-record work, but **not** read by any rendering code in this plan (no public UI change).

- [ ] **Step 1: Add the sellerId override read + merge**

In `getFixtures()`, immediately after the existing `var sched = getFixtureDates()[f.id] || null;` line (around line 1155), add:

```js
    var sellerOverride = null;
    try { sellerOverride = localStorage.getItem('onera_seller_' + f.id); } catch (e) {}
```

Then in the `base = Object.assign({}, f, { ... })` call immediately below it (around line 1157-1161), add `sellerId` to the merged object:

```js
    var base = Object.assign({}, f, {
      date:     sched ? sched.date    : (f.date    || 'TBC'),
      kickoff:  sched ? sched.kickoff : (f.kickoff || 'TBC'),
      tier:     f.tier || 'b6',
      sellerId: sellerOverride || f.sellerId || 'seller-primary',
    });
```

- [ ] **Step 2: Validate syntax**

Run: `node --check "onera-tickets/js/data.js"`
Expected: no output, exit code 0.

- [ ] **Step 3: Confirm the field resolves correctly**

Run: `node -e "global.localStorage = { getItem: () => null }; global.TEAM_LOGOS = new Proxy({}, {get:()=>''}); require('./onera-tickets/js/data.js'); var fx = getFixtures(); console.log(fx[0].sellerId);"`

Expected output: `seller-primary`

(This is a smoke check on the merge logic only — `data.js` isn't a real Node module and this command may need adjusting for whatever globals it references; if it errors on an unrelated missing global, fall back to the local-server check in Step 4 instead.)

- [ ] **Step 4: Local-server visual/functional check**

Run: `node serve.mjs` (skip if already running), then open `http://localhost:3000/event.html?id=fix-lfc-mci` in a browser and open devtools console. Run `getFixtures().find(f => f.id === 'fix-lfc-mci').sellerId` in the console.
Expected: `"seller-primary"`, and confirm nothing on the rendered page displays it (visually scan the page — no "Sold by," no seller name anywhere).

- [ ] **Step 5: Commit**

```bash
git add onera-tickets/js/data.js
git commit -m "feat(onera): resolve sellerId per fixture in getFixtures() (backend-only, admin-overridable)"
```

---

### Task 3: Add "Sellers" tab to `admin.html`

**Files:**
- Modify: `onera-tickets/admin.html`

**Interfaces:**
- Consumes: `ONERA_SELLERS` and `oneraGetSeller()` from Task 1; `FIXTURES_DEFAULT` / `getFixtures()` from `js/data.js` (already loaded on this page); the `onera_seller_<fixtureId>` localStorage key introduced in Task 2.
- Produces: nothing consumed by later tasks — this is a leaf UI addition.

- [ ] **Step 1: Load `sellers-config.js` on the admin page**

Find the existing `<script src="js/business-config.js">` (or equivalent data-script includes) near the top of `admin.html` and add immediately after it:

```html
<script src="js/sellers-config.js"></script>
```

- [ ] **Step 2: Add the Sellers tab button**

In the admin tab navigation block (`admin.html` around line 82-86), add a fourth tab button after the Fixture Watch one:

```html
      <button class="adm-tab" data-tab="sellers" onclick="switchTab('sellers')">Sellers</button>
```

- [ ] **Step 3: Add the Sellers tab content panel**

Immediately after the closing of the Fixture Watch tab's markup (find `</div><!-- /tab-fixturewatch -->` or the equivalent closing tag for `id="tab-fixturewatch"` — insert as a sibling, not nested inside it), add:

```html
    <!-- TAB: SELLERS (backend-only — never rendered on public pages) -->
    <div id="tab-sellers" style="display:none;">
      <div style="margin-bottom:20px;padding:14px 20px;background:var(--pitch);color:var(--bone);font-family:var(--font-mono);font-size:11px;letter-spacing:.1em;">
        Seller assignment is internal only. Nothing here is ever shown to site visitors.
      </div>
      <div id="seller-registry" style="margin-bottom:28px;"></div>
      <div id="seller-fixture-list"></div>
    </div><!-- /tab-sellers -->
```

- [ ] **Step 4: Register the tab in `switchTab()`**

In the existing `switchTab(tab)` function (`admin.html` around line 496-503), add the sellers case:

```js
  function switchTab(tab) {
    document.getElementById('tab-prices').style.display      = tab === 'prices'       ? '' : 'none';
    document.getElementById('tab-orders').style.display      = tab === 'orders'       ? '' : 'none';
    document.getElementById('tab-fixturewatch').style.display= tab === 'fixturewatch' ? '' : 'none';
    document.getElementById('tab-sellers').style.display     = tab === 'sellers'      ? '' : 'none';
    document.querySelectorAll('.adm-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    if (tab === 'orders')       { populateFixtureDropdown(); renderOrderList(); renderOrderStats(); }
    if (tab === 'fixturewatch') { fwRenderTBC(); fwRenderAutoResults(); }
    if (tab === 'sellers')      { renderSellerRegistry(); renderSellerFixtureList(); }
  }
```

- [ ] **Step 5: Write the render + save functions**

Add near the other tab-specific functions (e.g. after `exportPrices()`):

```js
  function renderSellerRegistry() {
    const el = document.getElementById('seller-registry');
    el.innerHTML = '<div style="font-family:var(--font-mono);font-size:11px;letter-spacing:.2em;text-transform:uppercase;font-weight:700;margin-bottom:10px;">Registered sellers</div>'
      + ONERA_SELLERS.map(s => `
        <div style="padding:10px 14px;border:1px solid var(--line);margin-bottom:6px;font-size:13px;">
          <strong>${s.id}</strong> — ${s.legalName}${s.isDefault ? ' <span style="color:var(--muted);">(default)</span>' : ''}
        </div>
      `).join('');
  }

  function renderSellerFixtureList() {
    const el = document.getElementById('seller-fixture-list');
    const fixtures = FIXTURES_DEFAULT;
    el.innerHTML = '<div style="font-family:var(--font-mono);font-size:11px;letter-spacing:.2em;text-transform:uppercase;font-weight:700;margin-bottom:10px;">Assign seller per fixture</div>'
      + fixtures.map(f => {
          const current = (() => { try { return localStorage.getItem('onera_seller_' + f.id) || 'seller-primary'; } catch (e) { return 'seller-primary'; } })();
          const options = ONERA_SELLERS.map(s => `<option value="${s.id}" ${s.id === current ? 'selected' : ''}>${s.id}</option>`).join('');
          return `
            <div style="display:flex;align-items:center;gap:14px;padding:8px 14px;border-top:1px solid var(--line);font-size:13px;">
              <span style="min-width:220px;">${f.home} vs ${f.away}</span>
              <select onchange="setFixtureSeller('${f.id}', this.value)" style="font-family:var(--font-body);font-size:13px;padding:4px 8px;">${options}</select>
            </div>
          `;
        }).join('');
  }

  function setFixtureSeller(fixtureId, sellerId) {
    try { localStorage.setItem('onera_seller_' + fixtureId, sellerId); } catch (e) {}
  }
```

- [ ] **Step 6: Validate the page loads without console errors**

Run: `node serve.mjs` (skip if already running), open `http://localhost:3000/admin.html`, log in with the existing admin credentials, click the "Sellers" tab.
Expected: no console errors, the tab shows the registered-sellers list and one row per fixture with a working dropdown. Change a dropdown value, reload the page, click Sellers again — the change persists.

- [ ] **Step 7: Confirm zero public leakage**

Run: `grep -rn "seller-fixture-list\|renderSellerRegistry\|ONERA_SELLERS" onera-tickets/*.html onera-tickets/js/nav.js onera-tickets/event.html onera-tickets/checkout.html`
Expected: matches only in `admin.html`. If any match appears in `event.html`, `checkout.html`, `nav.js`, or any club/hub page, that's a leak — remove it before proceeding.

- [ ] **Step 8: Commit**

```bash
git add onera-tickets/admin.html
git commit -m "feat(onera): add admin-only Sellers tab for per-fixture seller assignment"
```

---

### Task 4: Restructure `js/business-config.js` identity fields for UAE, zero UK references

**Files:**
- Modify: `onera-tickets/js/business-config.js:14-22`

**Interfaces:**
- Consumes: nothing new.
- Produces: `ONERA_CONFIG.jurisdiction`, `.companyNumber`, `.registeredAddress`, `.customerServiceAddress` values change — consumed by Task 7 (`about.html` legal panel, already reads these fields, no code change needed there beyond the label).

- [ ] **Step 1: Replace the identity block**

Replace lines 14-22 of `onera-tickets/js/business-config.js`:

```js
var ONERA_CONFIG = {
  legalName:               '[REQUIRED BEFORE LAUNCH: legal business name]',
  tradingName:              'Onera Hospitality',
  companyNumber:            '[REQUIRED BEFORE LAUNCH: Companies House number]',
  jurisdiction:             'England and Wales',
  registeredAddress:        '[REQUIRED BEFORE LAUNCH: registered or legally compliant service address]',
  customerServiceAddress:   '[REQUIRED BEFORE LAUNCH: registered or legally compliant service address]',
  vatNumber:                '',
  vatRegistered:            false,
  vatStatusConfirmed:       false,   // set true once the owner has actually confirmed VAT status either way
```

with:

```js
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
```

- [ ] **Step 2: Confirm no other UK reference remains in this file**

Run: `grep -in "uk\b\|united kingdom\|england\|wales\|companies house" onera-tickets/js/business-config.js`
Expected: no output (the placeholder text no longer says "Companies House").

- [ ] **Step 3: Validate syntax**

Run: `node --check "onera-tickets/js/business-config.js"`
Expected: no output, exit code 0.

- [ ] **Step 4: Commit**

```bash
git add onera-tickets/js/business-config.js
git commit -m "fix(onera): restructure legal identity placeholders around UAE entity, remove UK framing"
```

---

### Task 5: Rewrite `legal-terms.html` — remove UK framing, add generic Seller/contracting-party language, UAE governing law

**Files:**
- Modify: `onera-tickets/legal-terms.html` (sections 1, 3, 13 — lines ~52-56, ~66-76, ~151-153)

**Interfaces:**
- Consumes: nothing new (static copy only).
- Produces: nothing consumed by other tasks.

- [ ] **Step 1: Rewrite §1 "About Onera Hospitality" (line 52-56)**

Replace:
```html
      <p>Onera Hospitality ("we", "us", "our") is a UK-based ticket sourcing and hospitality service. We source and supply tickets and hospitality packages for Premier League football, boxing, concerts, tennis, Formula 1, and other live events. Our registered contact email is hosts@onera.co.uk.</p>
```
with:
```html
      <p>Onera Hospitality ("we", "us", "our", "the Site") operates a secondary ticket marketplace connecting buyers with independent third-party sellers of tickets and hospitality packages for Premier League football, boxing, concerts, tennis, Formula 1, and other live events. Our registered contact email is hosts@onera.co.uk.</p>
```

- [ ] **Step 2: Rewrite §3 "How Bookings Are Made" to add contracting-party language (line 66-76)**

Replace the whole section body:
```html
      <p>Onera operates on an enquiry basis. No payment is taken on the website. All bookings are confirmed via WhatsApp and email with an Onera host. A written confirmation is issued before any payment is requested.</p>
      <p>A booking is only confirmed once:</p>
      <ul>
        <li>You have received a written confirmation from an Onera host via WhatsApp and email</li>
        <li>Full payment has been received and cleared, as arranged directly with your named Onera host</li>
      </ul>
      <p>We reserve the right to decline any booking at our discretion.</p>
```
with:
```html
      <p>Onera operates on an enquiry basis. No payment is taken on the website. Tickets and hospitality packages available through Onera are supplied by independent third-party sellers ("Sellers"); Onera's role is to market listings, coordinate communication, and facilitate the transaction between you and the relevant Seller. Your purchase contract for a specific ticket or package is formed between you and the Seller supplying that listing once a written confirmation is issued — not with Onera directly, except where Onera itself is acting as the Seller of record for that listing.</p>
      <p>All bookings are confirmed via WhatsApp and email with an Onera host acting on behalf of the relevant Seller. A written confirmation is issued before any payment is requested.</p>
      <p>A booking is only confirmed once:</p>
      <ul>
        <li>You have received a written confirmation from an Onera host via WhatsApp and email</li>
        <li>Full payment has been received and cleared, as arranged directly with your named Onera host</li>
      </ul>
      <p>We reserve the right to decline any booking at our discretion.</p>
```

- [ ] **Step 3: Rewrite §13 "Governing Law" (line 151-153)**

Replace:
```html
    <div class="legal-h2">13. Governing Law</div>
    <div class="legal-body">
      <p>These Terms &amp; Conditions are governed by and construed in accordance with the laws of England and Wales. Any disputes shall be subject to the exclusive jurisdiction of the courts of England and Wales.</p>
```
with:
```html
    <div class="legal-h2">13. Governing Law</div>
    <div class="legal-body">
      <p>These Terms &amp; Conditions are governed by and construed in accordance with the laws of the United Arab Emirates. Any disputes shall be subject to the exclusive jurisdiction of the courts of the United Arab Emirates, save that nothing in this clause removes or limits any protection you are entitled to as a consumer under the mandatory laws of your own country of residence, which continue to apply regardless of this governing-law clause.</p>
```

- [ ] **Step 4: Confirm the DRAFT banner is still present and no UK reference remains**

Run: `grep -in "draft — requires review" onera-tickets/legal-terms.html`
Expected: one match.

Run: `grep -in "uk-based\|united kingdom\|england and wales" onera-tickets/legal-terms.html`
Expected: no output.

- [ ] **Step 5: Commit**

```bash
git add onera-tickets/legal-terms.html
git commit -m "fix(onera): add Seller contracting-party language, switch governing law to UAE, remove UK framing"
```

---

### Task 6: Rewrite `legal-privacy.html` — remove UK GDPR/ICO framing, add Seller data-sharing disclosure

**Files:**
- Modify: `onera-tickets/legal-privacy.html` (meta tags ~lines 7-9, §1 ~line 54, §6 ~lines 112-121, §7 ~lines 124-135, §8 ~lines 137-152)

**Interfaces:**
- Consumes: nothing new (static copy only).
- Produces: nothing consumed by other tasks.

- [ ] **Step 1: Update the meta description tags (lines 7, 9)**

Replace both occurrences of:
```
How Onera Hospitality collects, uses, and protects your personal data in accordance with UK GDPR and the Data Protection Act 2018.
```
with:
```
How Onera Hospitality collects, uses, and protects your personal data in accordance with applicable data protection laws.
```

- [ ] **Step 2: Rewrite §1 intro (line 54)**

Replace:
```html
      <p>Onera Hospitality ("we", "us", "our") is a UK-based ticket sourcing and hospitality service. We are committed to protecting your personal data and respecting your privacy in accordance with the UK General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018.</p>
```
with:
```html
      <p>Onera Hospitality ("we", "us", "our") operates a secondary ticket marketplace connecting buyers with independent third-party sellers of tickets and hospitality packages. We are committed to protecting your personal data and respecting your privacy in accordance with applicable data protection laws, including those of your country of residence where they apply to our processing of your data.</p>
```

- [ ] **Step 3: Rewrite §6 "Data Sharing" (lines 112-121) to add the Seller category and remove UK GDPR wording**

Replace:
```html
    <div class="legal-h2">6. Data Sharing</div>
    <div class="legal-body">
      <p>We do not sell your personal data. We may share it with:</p>
      <ul>
        <li><strong>Formspree:</strong> for handling enquiry form submissions from this website</li>
        <li><strong>Event organisers and venues:</strong> only where required to fulfil your booking (e.g. providing attendee names for entry)</li>
        <li><strong>Legal authorities:</strong> where required by law or court order</li>
      </ul>
      <p>All third-party processors are bound by data processing agreements and are required to handle your data securely and in accordance with UK GDPR.</p>
    </div>
```
with:
```html
    <div class="legal-h2">6. Data Sharing</div>
    <div class="legal-body">
      <p>We do not sell your personal data. We may share it with:</p>
      <ul>
        <li><strong>The Seller fulfilling your order:</strong> the third-party seller supplying your specific ticket or package, solely as needed to complete delivery. We do not publish or otherwise disclose Seller identities to the public.</li>
        <li><strong>Formspree:</strong> for handling enquiry form submissions from this website</li>
        <li><strong>Event organisers and venues:</strong> only where required to fulfil your booking (e.g. providing attendee names for entry)</li>
        <li><strong>Legal authorities:</strong> where required by law or court order</li>
      </ul>
      <p>All third parties we share data with are required to handle it securely and only for the purposes stated above.</p>
    </div>
```

- [ ] **Step 4: Rewrite §7 "Data Retention" (lines 124-135) to remove the HMRC reference**

Replace:
```html
        <li><strong>Booking and transaction records:</strong> 7 years (for HMRC tax and legal compliance)</li>
```
with:
```html
        <li><strong>Booking and transaction records:</strong> 7 years (for tax and legal compliance)</li>
```

- [ ] **Step 5: Rewrite §8 "Your Rights Under UK GDPR" (lines 137-152) to remove ICO-specific language**

Replace:
```html
    <div class="legal-h2">8. Your Rights Under UK GDPR</div>
    <div class="legal-body">
      <p>Under UK GDPR, you have the following rights regarding your personal data:</p>
      <ul>
        <li><strong>Right of access:</strong> request a copy of the data we hold about you</li>
        <li><strong>Right to rectification:</strong> ask us to correct inaccurate or incomplete data</li>
        <li><strong>Right to erasure:</strong> request deletion of your data in certain circumstances</li>
        <li><strong>Right to restriction:</strong> ask us to limit how we use your data</li>
        <li><strong>Right to data portability:</strong> receive your data in a structured, machine-readable format</li>
        <li><strong>Right to object:</strong> object to processing based on legitimate interests or direct marketing</li>
        <li><strong>Right to withdraw consent:</strong> at any time, where processing is based on consent</li>
        <li><strong>Right to complain:</strong> lodge a complaint with the ICO at ico.org.uk or by calling 0303 123 1113</li>
      </ul>
      <p>To exercise any of these rights, contact us at hosts@onera.co.uk. We will respond within 30 days.</p>
    </div>
```
with:
```html
    <div class="legal-h2">8. Your Data Protection Rights</div>
    <div class="legal-body">
      <p>Depending on where you live, you may have the following rights regarding your personal data:</p>
      <ul>
        <li><strong>Right of access:</strong> request a copy of the data we hold about you</li>
        <li><strong>Right to rectification:</strong> ask us to correct inaccurate or incomplete data</li>
        <li><strong>Right to erasure:</strong> request deletion of your data in certain circumstances</li>
        <li><strong>Right to restriction:</strong> ask us to limit how we use your data</li>
        <li><strong>Right to data portability:</strong> receive your data in a structured, machine-readable format</li>
        <li><strong>Right to object:</strong> object to processing based on legitimate interests or direct marketing</li>
        <li><strong>Right to withdraw consent:</strong> at any time, where processing is based on consent</li>
        <li><strong>Right to complain:</strong> lodge a complaint with your local data protection authority</li>
      </ul>
      <p>To exercise any of these rights, contact us at hosts@onera.co.uk. We will respond within 30 days.</p>
    </div>
```

- [ ] **Step 6: Confirm the DRAFT banner is still present and no UK reference remains**

Run: `grep -in "draft — requires review" onera-tickets/legal-privacy.html`
Expected: one match.

Run: `grep -in "uk-based\|united kingdom\|uk gdpr\|data protection act 2018\|hmrc\|ico\.org\.uk" onera-tickets/legal-privacy.html`
Expected: no output.

- [ ] **Step 7: Commit**

```bash
git add onera-tickets/legal-privacy.html
git commit -m "fix(onera): remove UK GDPR/ICO framing, add Seller data-sharing disclosure, genericize rights section"
```

---

### Task 7: Relabel `about.html` legal panel field for jurisdiction neutrality

**Files:**
- Modify: `onera-tickets/about.html:127`

**Interfaces:**
- Consumes: `ONERA_CONFIG.companyNumber` from Task 4 (field name unchanged, only the display label changes).
- Produces: nothing consumed by other tasks.

- [ ] **Step 1: Update the row label**

Replace line 127:
```js
          ['Company number', c.companyNumber],
```
with:
```js
          ['Registration / licence number', c.companyNumber],
```

- [ ] **Step 2: Validate in browser**

Run: `node serve.mjs` (skip if already running), open `http://localhost:3000/about.html`, confirm the legal panel renders the row with the new label and the placeholder value from Task 4.

- [ ] **Step 3: Commit**

```bash
git add onera-tickets/about.html
git commit -m "fix(onera): relabel legal panel field for jurisdiction-neutral display"
```

---

### Task 8: Update `LEGAL-REVIEW-REQUIRED.md`

**Files:**
- Modify: `LEGAL-REVIEW-REQUIRED.md` (repo root)

**Interfaces:**
- Consumes: nothing (documentation only).
- Produces: nothing consumed by other tasks.

- [ ] **Step 1: Update §1 "Secondary ticket marketplace" positioning**

Find the section starting `## 1. "Secondary ticket marketplace" positioning` and replace its body text with:

```markdown
**Update 2026-08-03:** The owner has confirmed Onera genuinely sources from multiple independent suppliers, so the marketplace/"connects buyers and sellers" wording now has a real factual basis (previously it did not — see the original note below, preserved for record). Suppliers are modeled as backend-only `Seller` records (`js/sellers-config.js`, `admin.html` Sellers tab) and are never named publicly — legal copy (`legal-terms.html` §3) now uses generic "the Seller" language without disclosing which seller fulfils a given order, matching the pattern observed at both Football Ticket Net and LiveFootballTickets (neither names individual sellers publicly either).

A solicitor should still confirm: (a) generic, non-individualized Seller disclosure is sufficient for contract-formation purposes under the laws governing the relevant transaction, and (b) Onera's operational role (sourcing, coordinating, facilitating) is accurately described relative to how much control it actually exercises over fulfillment — the more control Onera exercises over an order in practice, the harder "the Seller, not us" becomes to sustain as the contracting party.

**Original note (superseded, kept for record):** [previous body text about Onera having no seller-account infrastructure]
```

(Keep the original paragraph text that was in this section beneath the "Original note" heading, don't delete it — it's the historical record of the gap that's now being closed.)

- [ ] **Step 2: Update §3 "Legal operator identity"**

Add a new paragraph at the end of the existing §3 body:

```markdown
**Update 2026-08-03:** The real operating entity is UAE-registered under a different legal name than "Onera Hospitality" (which remains the trading name). `js/business-config.js` placeholders have been reworded to expect a UAE trade licence number, UAE jurisdiction, and UAE registered address rather than UK Companies House details — still unfilled pending the owner supplying real values. A solicitor and the UAE-side company/trade-licence provider should confirm the licence's activity scope actually covers selling event tickets/hospitality to consumers outside the UAE before these placeholders are filled in and the site goes live for real payments.
```

- [ ] **Step 3: Add a new §7 "Governing law and UK consumer protection"**

Append a new section at the end of the file:

```markdown
## 7. Governing law and UK-resident consumers (HIGH PRIORITY — cross-border risk)

`legal-terms.html` §13 now specifies UAE law and UAE courts, with a carve-out preserving mandatory consumer protections in the buyer's own country of residence. As discussed in this project's legal review conversation (2026-08-03): UK consumer-protection law (CPUT Regs 2008, Consumer Rights Act 2015, Consumer Contracts Regs 2013) attaches based on who is being targeted, not where the trader is incorporated — a UAE entity marketing in English, pricing in GBP, and selling tickets to UK-located events is very likely "directing activity" at UK consumers, meaning the UAE governing-law clause may not actually displace UK mandatory protections for UK buyers, regardless of what the clause says. A solicitor with cross-border consumer-law experience should confirm the carve-out clause is sufficient, or advise stronger wording.

Separately, `legal-privacy.html` §8 has been reworded to remove explicit "UK GDPR" / ICO references (owner instruction — no UK mentions anywhere on the legal surface). This is a **business decision with a real transparency-law tension**: UK GDPR applies extraterritorially to processing of UK residents' data regardless of what the privacy policy says, so removing the UK-specific rights language doesn't remove the underlying obligation — it may remove the mechanism by which UK data subjects learn how to exercise those rights, and Article 27 UK GDPR may still require a UK representative to be appointed even though the policy no longer names one. Flagged as the highest-priority item in this update for solicitor sign-off before real UK customer data is processed.

**Also flagged:** the site's WhatsApp contact number is a UK mobile number (+44 7359 915354) and the support email uses a `.co.uk` domain — both UK-signaling operational choices left unchanged by this update (owner's "no UK mentions" instruction was scoped to legal/jurisdictional copy, not contact channels). Worth the owner and solicitor jointly deciding whether this sits oddly next to a UAE-only legal identity, or whether it's fine as an operational detail unrelated to legal claims.
```

- [ ] **Step 4: Commit**

```bash
git add LEGAL-REVIEW-REQUIRED.md
git commit -m "docs(onera): update legal review notes for seller-attribution model and UAE restructure"
```

---

### Task 9: Update `OWNER-TODO.md`

**Files:**
- Modify: `OWNER-TODO.md` (repo root)

**Interfaces:**
- Consumes: nothing (documentation only).
- Produces: nothing consumed by other tasks.

- [ ] **Step 1: Add a new bullet list under the existing "Still needs YOU" section**

Find the `Still needs YOU (the owner) before this can go live for real money:` list and add these items to it:

```markdown
- Provide the real UAE entity's legal name, trade licence number, jurisdiction (which emirate/free zone), and registered address for `js/business-config.js` — currently `[REQUIRED BEFORE LAUNCH]` placeholders.
- Provide real names/details for the suppliers Onera sources from, to fill in `js/sellers-config.js` (`ONERA_SELLERS`) — currently one placeholder "primary seller" entry. Use `admin.html` → Sellers tab to assign which seller fulfils which fixture once real seller records exist.
- Confirm with UAE counsel that the entity's trade licence covers selling event tickets/hospitality to consumers outside the UAE.
- Confirm UK VAT registration status (non-established taxable person — no threshold applies) and whether a UK GDPR Article 27 representative needs appointing, per the flagged item in `LEGAL-REVIEW-REQUIRED.md` §7.
- Decide whether the UK WhatsApp number (+44 7359 915354) and `.co.uk` support email should change to match the "no UK legal identity" positioning, or stay as-is — flagged, not decided, in `LEGAL-REVIEW-REQUIRED.md` §7.
```

- [ ] **Step 2: Commit**

```bash
git add OWNER-TODO.md
git commit -m "docs(onera): add UAE entity and seller-registry items to owner to-do list"
```

---

## Self-review notes (completed during plan authoring)

- **Spec coverage:** Workstream A → Tasks 1-3. Workstream B ("no visible attribution") → verified via Task 3 Step 7's grep check and Task 2 Step 4's visual check; no separate frontend task needed since the spec's B is "confirm nothing leaks," not "build UI." Workstream C → Tasks 4-7. Workstream D → Tasks 8-9. The spec's "flagged inconsistency" (WhatsApp/.co.uk) and the UK-GDPR-removal tension are both carried into Task 8 rather than silently dropped.
- **Placeholder scan:** No TBDs; every placeholder string follows the existing `[REQUIRED BEFORE LAUNCH: ...]` convention already used in this codebase.
- **Type/name consistency:** `sellerId` (data.js/sellers-config.js) matches across Tasks 1-3. `ONERA_CONFIG.companyNumber` field name is unchanged (only its placeholder text and about.html's label change) — verified against the single existing reference in `about.html:127` and the single definition in `business-config.js:16`, no other call sites exist.

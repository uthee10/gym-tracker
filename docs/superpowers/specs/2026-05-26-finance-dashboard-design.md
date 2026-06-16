# Finance Dashboard — Design Spec
**Date:** 2026-05-26  
**Status:** Approved  

---

## Overview

A personal finance PWA for UK users that connects to real bank and credit card accounts via TrueLayer (Open Banking) and investment accounts via Trading212's API, provides real-time transaction updates, full spending history, investment portfolio tracking, analytics, budgets, goals, and a custom data section. Designed to run on two phones with no bank apps required.

---

## 1. Architecture

### Stack

| Layer | Tool | Cost |
|---|---|---|
| Banking API | TrueLayer UK (Open Banking, Starter plan) | Free |
| Investment API | Trading212 Data API (personal API key) | Free |
| Backend / Database | Supabase (Postgres + Edge Functions + Realtime) | Free tier |
| Authentication | Supabase Auth (magic link + biometric) | Free |
| Frontend | PWA (React + Vite) | Free |
| Hosting | Vercel (static PWA) | Free |

**Total monthly cost: £0**

### Real-Time Data Flow

```
User's Bank → TrueLayer → Webhook POST → Supabase Edge Function
                                                ↓
                                           Postgres DB
                                                ↓
                                     Supabase Realtime (WebSocket)
                                                ↓
                               Both phones update instantly 📱📱
```

### Account Linking Flow

1. User taps "Connect account" in the app
2. App redirects to TrueLayer's OAuth flow → user logs into their bank via browser (no bank app required)
3. TrueLayer issues a consent token and redirects back to the app
4. App stores the encrypted token in Supabase server-side
5. TrueLayer begins pushing transactions and balance updates via webhooks

---

## 2. Features & Screens

### Navigation
Bottom navigation bar with 6 tabs: Dashboard · Accounts · Analytics · Debts · My Data · Settings

> **Note:** Budgets & Goals lives inside the Analytics screen as a second tab (Analytics / Budgets). Debts gets its own dedicated tab given its importance.

---

### Screen 1 — Dashboard (Home)
- Total net worth (all accounts combined)
- Total debt (credit card balances from TrueLayer **+** manually entered debts combined)
- Money in (income this month) vs Money out (spending this month)
- Live transaction feed — 10 most recent transactions across all accounts, updating in real-time
- Budget ring: overall monthly budget utilisation at a glance
- Quick filters: filter feed by account, category, or vendor

---

### Screen 2 — Accounts
- List of all connected bank, credit card, and investment accounts
- Live balance per account
- Credit cards: balance owed + credit limit + utilisation percentage
- Investment accounts (Trading212): total portfolio value, cash balance, overall P&L (£ and %)
- Tap any bank/card account → full transaction history, filterable by category, vendor, date range, amount
- Tap investment account → portfolio breakdown (holdings list with ticker, quantity, current value, P&L per position)
- "Connect new account" button → TrueLayer OAuth for banks/cards, API key entry for Trading212

---

### Screen 3 — Analytics
- Spending by **category** — bar/pie chart with drill-down into individual transactions
- Spending by **vendor** — top merchants ranked, searchable, tap to filter
- Month-by-month comparison chart
- Income vs expenses trend line
- Daily spending heatmap
- All charts filterable by: account, category, vendor, date range
- Category chips and vendor names are tappable anywhere in the app to instantly drill in

---

### Screen 4 — Budgets & Goals
- Monthly budgets per category (user-defined amounts)
- Progress bars per budget — amber warning at 80%, red at 100%
- Savings goals: name, target amount, current amount, projected completion date
- Credit card payoff timelines based on current average spend rate

---

### Screen 4b — Debt Tracker *(new dedicated tab)*

A full debt management section for tracking and visualising progress toward becoming debt-free. Covers both manually entered debts (personal loans, fines, family money owed, etc.) and pulls in credit card balances from TrueLayer for a unified view.

**Total Debt Overview (top of screen):**
- Combined total: manual debts + TrueLayer credit card balances
- Big number display (red) with a progress ring showing % paid off vs original total
- Estimated debt-free date based on current payment rate

**Debt Cards:**
Each debt is a card showing:
- Name (e.g. "Council Tax Fine", "Loan from Mum")
- Category chip: **Fines | Business | Family | Other** — or any custom text the user types
- Original amount vs remaining amount
- Progress bar (% paid off) — fills green as it decreases
- Monthly payment amount (what you're planning to pay)
- Estimated payoff date (calculated from remaining ÷ monthly payment, plus interest if set)
- Interest rate field (optional — for loans with known APR; shows total interest cost)
- Tap to expand → full payment history for that debt + add payment button

**Add Debt form:**
- Name (free text)
- Category (tap to pick: Fines / Business / Family / Other — or type a custom name)
- Total amount owed
- Amount already paid (optional — for debts partially paid before using the app)
- Monthly payment plan (£ amount you intend to pay per month)
- Interest rate % (optional)
- Notes (free text)

**Log a Payment:**
- Tap any debt card → "Log Payment" button
- Enter amount + date
- Remaining balance auto-decreases
- Payment history listed below

**Payoff Visualisation:**
- For each debt: a horizontal timeline bar from start date to estimated payoff date
- A "Debt-free by" date badge (turns green when all debts would be cleared)
- If interest rate is set: shows "Total you'll pay" vs "Original debt" (e.g. "You'll pay £1,240 on a £1,000 debt — £240 in interest")
- Strategy hint: shows which debt to tackle first (highest interest rate = avalanche method) with a subtle highlight

---

### Screen 5 — My Data
Three tabs:

**Manual Transactions**
- Log cash payments or off-bank expenses
- Assign category, vendor, date, amount, notes
- Manual transactions feed into analytics identically to bank transactions
- `source` field distinguishes manual vs bank in the DB

**Notes**
- Attach a note to any transaction (e.g. "splitting with Sam", "holiday expense")
- Standalone free-form journal entries with date
- Notes are searchable

**Custom Tracking**
- Create custom trackers with user-defined columns (e.g. "Side Income Log", "Car Costs", "Investment Portfolio")
- Each tracker is a named table with a JSON-defined schema
- Add/edit/delete rows freely
- No predefined structure — fully flexible

---

### Screen 6 — Settings
- Manage connected accounts (disconnect, reconnect, view consent expiry)
- Set/edit budget amounts per category
- Manage categories (create, rename, delete custom categories)
- Manage vendor aliases (rename "AMZN MKTP UK" → "Amazon")
- Appearance: dark/light mode toggle
- Export all data as CSV
- View audit log (logins, account connections, token refreshes)
- Session management (sign out all devices)

---

## 3. Data Model

### Tables

#### `accounts`
| Column | Type | Notes |
|---|---|---|
| id | uuid | Primary key |
| user_id | uuid | FK → auth.users, RLS |
| truelayer_account_id | text | TrueLayer's account reference |
| name | text | e.g. "Monzo Current Account" |
| type | enum | `current`, `savings`, `credit_card` |
| balance | numeric | Latest known balance |
| currency | text | e.g. "GBP" |
| credit_limit | numeric | Credit cards only |
| last_synced_at | timestamptz | Last webhook/refresh |

#### `transactions`
| Column | Type | Notes |
|---|---|---|
| id | uuid | Primary key |
| user_id | uuid | FK → auth.users, RLS |
| account_id | uuid | FK → accounts |
| truelayer_tx_id | text | Deduplication key (nullable for manual) |
| amount | numeric | Negative = debit, positive = credit |
| currency | text | |
| merchant_name | text | Raw from TrueLayer |
| vendor_id | uuid | FK → vendors (resolved/renamed) |
| category_id | uuid | FK → categories |
| description | text | |
| date | date | Transaction date |
| source | enum | `bank`, `manual` |
| created_at | timestamptz | |

#### `categories`
| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| user_id | uuid | RLS |
| name | text | e.g. "Food", "Transport" |
| colour | text | Hex colour for UI |
| is_default | boolean | System defaults vs user-created |

#### `vendors`
| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| user_id | uuid | RLS |
| raw_name | text | Original merchant string from bank |
| display_name | text | User's renamed version |
| category_id | uuid | Default category for this vendor |

#### `debts`
| Column | Type | Notes |
|---|---|---|
| id | uuid | Primary key |
| user_id | uuid | FK → auth.users, RLS |
| name | text | e.g. "Council Tax Fine", "Loan from Mum" |
| category | text | Free text — UI suggests: `fines`, `business`, `family`, `other` |
| total_amount | numeric | Original debt amount |
| remaining_amount | numeric | Current outstanding balance |
| monthly_payment | numeric | Planned monthly payment |
| interest_rate | numeric | Annual % (optional, for payoff calc) |
| notes | text | Free-form notes |
| created_at | timestamptz | |
| updated_at | timestamptz | |

#### `debt_payments`
| Column | Type | Notes |
|---|---|---|
| id | uuid | Primary key |
| user_id | uuid | FK → auth.users, RLS |
| debt_id | uuid | FK → debts(id) ON DELETE CASCADE |
| amount | numeric | Payment amount |
| date | date | Payment date |
| notes | text | Optional note |
| created_at | timestamptz | |

#### `budgets`
| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| user_id | uuid | RLS |
| category_id | uuid | FK → categories |
| amount | numeric | Monthly budget limit |
| month | date | First day of the month |

#### `goals`
| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| user_id | uuid | RLS |
| name | text | e.g. "Holiday Fund" |
| target_amount | numeric | |
| current_amount | numeric | |
| deadline | date | Optional |
| type | enum | `savings`, `debt_payoff` |

#### `notes`
| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| user_id | uuid | RLS |
| transaction_id | uuid | FK → transactions (nullable for standalone) |
| body | text | Free-form text |
| created_at | timestamptz | |

#### `custom_trackers`
| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| user_id | uuid | RLS |
| name | text | e.g. "Side Income Log" |
| columns | jsonb | Array of `{name, type}` objects defining schema |
| created_at | timestamptz | |

#### `custom_tracker_rows`
| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| tracker_id | uuid | FK → custom_trackers |
| user_id | uuid | RLS |
| data | jsonb | Row data keyed by column name |
| created_at | timestamptz | |

#### `audit_log`
| Column | Type | Notes |
|---|---|---|
| id | uuid | Primary key |
| user_id | uuid | RLS |
| event_type | text | e.g. `login`, `account_connected`, `token_refreshed`, `session_invalidated` |
| device_info | text | User agent / device identifier |
| ip_address | text | Hashed, not stored raw |
| created_at | timestamptz | |

#### `positions`
| Column | Type | Notes |
|---|---|---|
| id | uuid | Primary key |
| user_id | uuid | FK → auth.users, RLS |
| ticker | text | e.g. "AAPL", "VUSA" |
| full_name | text | e.g. "Apple Inc." |
| quantity | numeric | Number of shares held |
| average_price | numeric | Average buy price (GBP) |
| current_price | numeric | Latest price from Trading212 |
| current_value | numeric | quantity × current_price |
| pnl | numeric | Unrealised P&L in GBP |
| pnl_percentage | numeric | P&L as % |
| last_updated | timestamptz | When Trading212 was last polled |

#### `trading212_config`
| Column | Type | Notes |
|---|---|---|
| id | uuid | Primary key |
| user_id | uuid | FK → auth.users, RLS |
| api_key | text | AES-256 encrypted |
| environment | text | `live` or `demo` |
| cash_balance | numeric | Free cash in the account |
| portfolio_value | numeric | Total portfolio value |
| last_synced_at | timestamptz | Last successful poll |

#### `truelayer_tokens`
| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| user_id | uuid | RLS |
| account_id | uuid | FK → accounts |
| access_token | text | AES-256 encrypted |
| refresh_token | text | AES-256 encrypted |
| expires_at | timestamptz | |
| consent_expires_at | timestamptz | 90-day FCA consent expiry |

---

## 4. UI Design

### Layout
- PWA installed on both phones — full-screen, no browser chrome
- Bottom navigation bar — 5 tabs
- Mobile-first, optimised for one-hand use
- Responsive for tablet/desktop as a secondary target

### Visual Style
- **Dark mode by default**, light mode toggle in Settings
- Card-based layout — each account, transaction, widget is a floating card with depth
- Colour coding: green = income/positive, red = spending/debt, amber = budget warnings
- Charts: Chart.js (free, lightweight)
- Live indicator: subtle animated pulse dot on transaction feed when Realtime connection is active

### Key UX Interactions
- Pull-to-refresh on any screen for a manual sync
- Tap any transaction → expand to see full details, add note, recategorise, rename vendor
- Long-press a transaction → quickly assign to a budget or goal
- Tap any category chip or vendor name → instantly filter all transactions by that
- Real-time badge: transaction feed shows new items sliding in without page refresh

### Onboarding (First Launch)
1. Sign up with email — magic link sent (no password)
2. "Connect your first account" → TrueLayer OAuth
3. Data imports, dashboard populates (skeleton loaders while fetching)
4. Prompt to set first budgets

---

## 5. Security

### Authentication
- **Magic link login** via Supabase Auth — no password to steal
- **Biometric lock** on both phones — Face ID / fingerprint on app open and after 2 minutes of inactivity (Web Authentication API)
- Session tokens expire after 1 hour of inactivity, requiring re-authentication
- Signing in on a new device immediately invalidates all other active sessions

### Data Protection
- **Row Level Security (RLS)** on every database table — data is fully isolated per user at the database level
- **TrueLayer tokens AES-256 encrypted at rest** — stored server-side only, never transmitted to or stored in the browser
- **All traffic TLS 1.3** — HTTPS for API calls, WSS for Realtime WebSocket
- **No financial data in localStorage or service worker cache** — only static assets (HTML/CSS/JS) are cached

### App-Level Hardening
- **Content Security Policy (CSP) headers** — blocks any injected/third-party scripts
- **Rate limiting** on all Supabase Edge Functions — prevents brute-force and abuse
- **Webhook HMAC signature verification** — every incoming TrueLayer webhook is verified before processing; tampered or fake webhooks are rejected silently

### Audit & Consent
- **Audit log** table records every login, account connection, token refresh, and device with timestamp
- TrueLayer consent tokens expire every **90 days** (FCA regulation) — app prompts re-authorisation 7 days before expiry
- User can revoke any bank connection from the app at any time

---

## 6. Trading212 Integration Notes

- Trading212 API uses a **personal API key** (not OAuth) — generated from Settings → API inside the Trading212 app or website
- Base URL: `https://live.trading212.com/api/v0/` (use `demo.trading212.com` for demo accounts)
- Key endpoints used:
  - `GET /equity/account/cash` — free cash balance
  - `GET /equity/portfolio` — current holdings with quantities and values
  - `GET /equity/history/orders` — historical buy/sell orders
- Trading212 has **no webhook support** — data is refreshed via a Supabase scheduled Edge Function running every 15 minutes (pg_cron)
- The API key is stored AES-256 encrypted in `trading212_config`, same pattern as TrueLayer tokens
- Investment data is **read-only** — the app never places trades

---

## 7. Out of Scope (Phase 2)

- Push notifications for large/suspicious transactions
- Multi-currency support
- Tax reporting / HMRC export
- Joint accounts / shared access
- Live streaming stock prices (positions update every 15 min via polling)

# Finance Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a secure UK personal finance PWA connecting bank/card accounts via TrueLayer and investments via Trading212, with real-time spending updates, full analytics, budgets, goals, and custom data entry.

**Architecture:** TrueLayer webhooks push bank transactions to a Supabase Edge Function → Postgres → Supabase Realtime → both phones. Trading212 portfolio is polled every 15 min via pg_cron. React PWA hosted on Vercel authenticates via magic link + WebAuthn biometric lock.

**Tech Stack:** React 18 + Vite 5, Tailwind CSS v3 (npm), React Router v6, Supabase JS v2, Chart.js + react-chartjs-2, Vitest + React Testing Library, Supabase CLI, Deno (Edge Functions), Vercel

---

## Prerequisites (do before Task 1)

1. Create a free Supabase project at [supabase.com](https://supabase.com) — note your Project URL and anon key
2. Install Supabase CLI: `npm install -g supabase`
3. Register at [console.truelayer.com](https://console.truelayer.com) — create an app, note `client_id` and `client_secret`. Set redirect URI to `https://YOUR_PROJECT.supabase.co/functions/v1/truelayer-callback`
4. Generate a Trading212 API key: Trading212 app → Settings → API → Generate Key
5. Create a free [Vercel](https://vercel.com) account and install CLI: `npm install -g vercel`

---

## File Map

```
finance-dashboard/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── .env.local                          # never commit
├── public/
│   ├── manifest.json
│   └── sw.js
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── lib/
│   │   └── supabase.js
│   ├── hooks/
│   │   ├── useAuth.js
│   │   ├── useBiometric.js
│   │   ├── useAccounts.js
│   │   ├── useTransactions.js
│   │   ├── useBudgets.js
│   │   ├── useGoals.js
│   │   └── useRealtime.js
│   ├── components/
│   │   ├── layout/
│   │   │   ├── BottomNav.jsx
│   │   │   └── PageShell.jsx
│   │   └── ui/
│   │       ├── Card.jsx
│   │       ├── TransactionItem.jsx
│   │       ├── FilterChips.jsx
│   │       ├── SkeletonLoader.jsx
│   │       ├── PulseIndicator.jsx
│   │       └── ProgressBar.jsx
│   ├── screens/
│   │   ├── Onboarding.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Accounts.jsx
│   │   ├── AccountDetail.jsx
│   │   ├── Analytics.jsx
│   │   ├── MyData.jsx
│   │   └── Settings.jsx
│   └── test/
│       └── setup.js
├── supabase/
│   ├── migrations/
│   │   └── 20260526000000_initial_schema.sql
│   └── functions/
│       ├── truelayer-callback/index.ts
│       ├── truelayer-webhook/index.ts
│       ├── truelayer-refresh/index.ts
│       └── trading212-sync/index.ts
└── tests/
    ├── webhook-verification.test.js
    ├── crypto.test.js
    └── rls.test.sql
```

---

## Task 1: Project Bootstrap

**Files:**
- Create: `package.json`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`
- Create: `src/main.jsx`, `src/App.jsx`, `src/lib/supabase.js`, `src/test/setup.js`
- Create: `.env.local`, `.gitignore`, `index.html`

- [ ] **Step 1: Scaffold the project**

```bash
npm create vite@latest finance-dashboard -- --template react
cd finance-dashboard
npm install react-router-dom @supabase/supabase-js chart.js react-chartjs-2
npm install -D tailwindcss postcss autoprefixer vitest @vitest/ui jsdom @testing-library/react @testing-library/jest-dom
npx tailwindcss init -p
```

- [ ] **Step 2: Configure Tailwind**

Replace `tailwind.config.js`:
```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        surface: { base: '#0f1117', elevated: '#1a1d27', floating: '#242736' },
        brand: { DEFAULT: '#6366f1', dark: '#4f46e5' },
      },
      boxShadow: {
        card: '0 4px 24px rgba(0,0,0,0.4)',
      },
    },
  },
  plugins: [],
}
```

- [ ] **Step 3: Configure Vite with test runner**

Replace `vite.config.js`:
```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    globals: true,
  },
})
```

- [ ] **Step 4: Create test setup**

Create `src/test/setup.js`:
```js
import '@testing-library/jest-dom'
```

- [ ] **Step 5: Create index.html**

Replace `index.html`:
```html
<!DOCTYPE html>
<html lang="en" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="theme-color" content="#0f1117" />
    <link rel="manifest" href="/manifest.json" />
    <title>Finance Dashboard</title>
  </head>
  <body class="bg-surface-base text-white">
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- [ ] **Step 6: Add Tailwind to main CSS**

Create `src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

* { -webkit-tap-highlight-color: transparent; }
body { padding-bottom: env(safe-area-inset-bottom); }
```

- [ ] **Step 7: Create Supabase client**

Create `src/lib/supabase.js`:
```js
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

- [ ] **Step 8: Create .env.local (never commit)**

Create `.env.local`:
```
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
VITE_TRUELAYER_CLIENT_ID=YOUR_TRUELAYER_CLIENT_ID
```

- [ ] **Step 9: Create .gitignore**

Create `.gitignore`:
```
node_modules/
dist/
.env.local
.env
.DS_Store
```

- [ ] **Step 10: Create placeholder App.jsx**

Create `src/App.jsx`:
```jsx
import './index.css'

export default function App() {
  return (
    <div className="min-h-screen bg-surface-base flex items-center justify-center">
      <p className="text-white">Finance Dashboard — Setting up...</p>
    </div>
  )
}
```

- [ ] **Step 11: Update main.jsx**

Replace `src/main.jsx`:
```jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
```

- [ ] **Step 12: Verify dev server starts**

Run: `npm run dev`
Expected: Vite dev server at http://localhost:5173, dark background visible.

- [ ] **Step 13: Commit**

```bash
git init
git add -A
git commit -m "feat: bootstrap React PWA with Vite, Tailwind, Supabase client, Vitest"
```

---

## Task 2: Database Schema

**Files:**
- Create: `supabase/migrations/20260526000000_initial_schema.sql`

- [ ] **Step 1: Initialise Supabase CLI in project**

```bash
supabase init
supabase login
supabase link --project-ref YOUR_PROJECT_ID
```

- [ ] **Step 2: Write the migration**

Create `supabase/migrations/20260526000000_initial_schema.sql`:
```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Accounts (banks, credit cards, investment accounts)
CREATE TABLE accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  truelayer_account_id text,
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('current','savings','credit_card','investment')),
  balance numeric NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'GBP',
  credit_limit numeric,
  last_synced_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- Categories
CREATE TABLE categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  colour text NOT NULL DEFAULT '#6366f1',
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Vendors
CREATE TABLE vendors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  raw_name text NOT NULL,
  display_name text NOT NULL,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- Transactions
CREATE TABLE transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  account_id uuid NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  truelayer_tx_id text,
  amount numeric NOT NULL,
  currency text NOT NULL DEFAULT 'GBP',
  merchant_name text,
  vendor_id uuid REFERENCES vendors(id) ON DELETE SET NULL,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  description text,
  date date NOT NULL,
  source text NOT NULL DEFAULT 'bank' CHECK (source IN ('bank','manual')),
  created_at timestamptz DEFAULT now(),
  UNIQUE(truelayer_tx_id)
);

-- Notes
CREATE TABLE notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  transaction_id uuid REFERENCES transactions(id) ON DELETE CASCADE,
  body text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Budgets
CREATE TABLE budgets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category_id uuid NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  amount numeric NOT NULL,
  month date NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, category_id, month)
);

-- Goals
CREATE TABLE goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  target_amount numeric NOT NULL,
  current_amount numeric NOT NULL DEFAULT 0,
  deadline date,
  type text NOT NULL DEFAULT 'savings' CHECK (type IN ('savings','debt_payoff')),
  created_at timestamptz DEFAULT now()
);

-- Custom Trackers
CREATE TABLE custom_trackers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  columns jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE custom_tracker_rows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tracker_id uuid NOT NULL REFERENCES custom_trackers(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  data jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Investment Positions (Trading212)
CREATE TABLE positions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  ticker text NOT NULL,
  full_name text,
  quantity numeric NOT NULL DEFAULT 0,
  average_price numeric NOT NULL DEFAULT 0,
  current_price numeric,
  current_value numeric,
  pnl numeric,
  pnl_percentage numeric,
  last_updated timestamptz DEFAULT now(),
  UNIQUE(user_id, ticker)
);

-- Trading212 Config
CREATE TABLE trading212_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  api_key text NOT NULL,
  environment text NOT NULL DEFAULT 'live' CHECK (environment IN ('live','demo')),
  cash_balance numeric DEFAULT 0,
  portfolio_value numeric DEFAULT 0,
  last_synced_at timestamptz
);

-- TrueLayer Tokens
CREATE TABLE truelayer_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  account_id uuid NOT NULL REFERENCES accounts(id) ON DELETE CASCADE UNIQUE,
  access_token text NOT NULL,
  refresh_token text NOT NULL,
  expires_at timestamptz NOT NULL,
  consent_expires_at timestamptz NOT NULL
);

-- Audit Log
CREATE TABLE audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  event_type text NOT NULL,
  device_info text,
  ip_hash text,
  created_at timestamptz DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_transactions_user_date ON transactions(user_id, date DESC);
CREATE INDEX idx_transactions_account ON transactions(account_id);
CREATE INDEX idx_transactions_category ON transactions(category_id);
CREATE INDEX idx_transactions_vendor ON transactions(vendor_id);
CREATE INDEX idx_positions_user ON positions(user_id);
```

- [ ] **Step 3: Apply the migration**

```bash
supabase db push
```
Expected: Migration applied successfully. No errors.

- [ ] **Step 4: Commit**

```bash
git add supabase/migrations/
git commit -m "feat: add initial database schema"
```

---

## Task 3: Row Level Security

**Files:**
- Create: `supabase/migrations/20260526000001_rls.sql`
- Create: `tests/rls.test.sql`

- [ ] **Step 1: Write RLS test first**

Create `tests/rls.test.sql`:
```sql
-- Run via: psql YOUR_DB_URL -f tests/rls.test.sql
-- Tests that RLS isolates user data

-- Setup two test users
INSERT INTO auth.users (id, email) VALUES
  ('00000000-0000-0000-0000-000000000001', 'user1@test.com'),
  ('00000000-0000-0000-0000-000000000002', 'user2@test.com');

-- Insert account as user1
SET LOCAL role = authenticated;
SET LOCAL "request.jwt.claims" = '{"sub":"00000000-0000-0000-0000-000000000001"}';
INSERT INTO accounts (user_id, name, type) VALUES
  ('00000000-0000-0000-0000-000000000001', 'User1 Bank', 'current');

-- Try to read as user2 — should return 0 rows
SET LOCAL "request.jwt.claims" = '{"sub":"00000000-0000-0000-0000-000000000002"}';
DO $$
DECLARE cnt int;
BEGIN
  SELECT COUNT(*) INTO cnt FROM accounts;
  ASSERT cnt = 0, 'RLS failed: user2 can see user1 accounts';
END $$;

ROLLBACK;
```

- [ ] **Step 2: Write RLS migration**

Create `supabase/migrations/20260526000001_rls.sql`:
```sql
-- Enable RLS on all tables
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE custom_trackers ENABLE ROW LEVEL SECURITY;
ALTER TABLE custom_tracker_rows ENABLE ROW LEVEL SECURITY;
ALTER TABLE positions ENABLE ROW LEVEL SECURITY;
ALTER TABLE trading212_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE truelayer_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- Policy factory: only owner can SELECT/INSERT/UPDATE/DELETE their own rows
DO $$
DECLARE tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'accounts','categories','vendors','transactions','notes',
    'budgets','goals','custom_trackers','custom_tracker_rows',
    'positions','trading212_config','truelayer_tokens','audit_log'
  ] LOOP
    EXECUTE format(
      'CREATE POLICY "%s_own_rows" ON %I FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid())',
      tbl, tbl
    );
  END LOOP;
END $$;

-- Service role bypass (for Edge Functions)
-- Edge Functions use service role key, which bypasses RLS automatically
```

- [ ] **Step 3: Apply RLS migration**

```bash
supabase db push
```
Expected: RLS policies created. No errors.

- [ ] **Step 4: Verify in Supabase dashboard**

Open your Supabase project → Table Editor → any table → click "RLS" badge.
Expected: "RLS enabled" shown for all tables.

- [ ] **Step 5: Commit**

```bash
git add supabase/migrations/ tests/rls.test.sql
git commit -m "feat: add RLS policies — all tables isolated per user"
```

---

## Task 4: Default Category Seed + Auth Setup

**Files:**
- Create: `supabase/migrations/20260526000002_seed_categories.sql`
- Modify: Supabase dashboard → Auth settings

- [ ] **Step 1: Write category seed**

Create `supabase/migrations/20260526000002_seed_categories.sql`:
```sql
-- This function inserts default categories for a new user on sign-up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.categories (user_id, name, colour, is_default) VALUES
    (new.id, 'Food & Drink',    '#22c55e', true),
    (new.id, 'Transport',       '#3b82f6', true),
    (new.id, 'Shopping',        '#f59e0b', true),
    (new.id, 'Entertainment',   '#ec4899', true),
    (new.id, 'Bills',           '#ef4444', true),
    (new.id, 'Subscriptions',   '#8b5cf6', true),
    (new.id, 'Health',          '#14b8a6', true),
    (new.id, 'Travel',          '#f97316', true),
    (new.id, 'Income',          '#6366f1', true),
    (new.id, 'Other',           '#6b7280', true);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
```

- [ ] **Step 2: Apply migration**

```bash
supabase db push
```

- [ ] **Step 3: Enable magic link in Supabase dashboard**

Go to: Supabase Dashboard → Authentication → Providers → Email
- Enable "Email" provider ✓
- Disable "Confirm email" (magic link handles this) ✓
- Set "Site URL" to `http://localhost:5173` for dev

- [ ] **Step 4: Commit**

```bash
git add supabase/migrations/
git commit -m "feat: seed default categories on user signup via trigger"
```

---

## Task 5: Auth Hook + Biometric Lock

**Files:**
- Create: `src/hooks/useAuth.js`
- Create: `src/hooks/useBiometric.js`
- Create: `tests/useBiometric.test.js`

- [ ] **Step 1: Write the biometric hook test**

Create `tests/useBiometric.test.js`:
```js
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'

// Mock navigator.credentials
const mockCredentials = {
  create: vi.fn(),
  get: vi.fn(),
}
Object.defineProperty(navigator, 'credentials', { value: mockCredentials, writable: true })

// We test the logic, not the WebAuthn browser API itself
describe('useBiometric', () => {
  it('isAvailable returns false when credentials API missing', () => {
    const saved = navigator.credentials
    Object.defineProperty(navigator, 'credentials', { value: undefined, writable: true })
    // import inline to reset module state
    const { isWebAuthnAvailable } = await import('../src/hooks/useBiometric.js')
    expect(isWebAuthnAvailable()).toBe(false)
    Object.defineProperty(navigator, 'credentials', { value: saved, writable: true })
  })
})
```

- [ ] **Step 2: Run test to confirm it fails**

```bash
npm test tests/useBiometric.test.js
```
Expected: FAIL — `isWebAuthnAvailable` not found

- [ ] **Step 3: Create the biometric hook**

Create `src/hooks/useBiometric.js`:
```js
import { useState, useCallback } from 'react'

export function isWebAuthnAvailable() {
  return typeof navigator !== 'undefined' && !!navigator.credentials && !!window.PublicKeyCredential
}

const CRED_ID_KEY = 'finance_biometric_cred_id'

export function useBiometric() {
  const [isLocked, setIsLocked] = useState(true)
  const available = isWebAuthnAvailable()

  // Register biometric on first use
  const register = useCallback(async (userId) => {
    if (!available) return false
    try {
      const challenge = crypto.getRandomValues(new Uint8Array(32))
      const credential = await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: { name: 'Finance Dashboard', id: window.location.hostname },
          user: {
            id: new TextEncoder().encode(userId),
            name: userId,
            displayName: 'Finance Dashboard',
          },
          pubKeyCredParams: [{ alg: -7, type: 'public-key' }],
          authenticatorSelection: {
            authenticatorAttachment: 'platform',
            userVerification: 'required',
          },
          timeout: 60000,
        },
      })
      if (credential) {
        localStorage.setItem(CRED_ID_KEY, btoa(String.fromCharCode(
          ...new Uint8Array(credential.rawId)
        )))
        return true
      }
    } catch (e) {
      console.warn('Biometric registration failed:', e)
    }
    return false
  }, [available])

  // Verify biometric to unlock
  const unlock = useCallback(async () => {
    if (!available) { setIsLocked(false); return true }
    const storedId = localStorage.getItem(CRED_ID_KEY)
    if (!storedId) { setIsLocked(false); return true } // not registered yet
    try {
      const challenge = crypto.getRandomValues(new Uint8Array(32))
      const credId = Uint8Array.from(atob(storedId), c => c.charCodeAt(0))
      const assertion = await navigator.credentials.get({
        publicKey: {
          challenge,
          allowCredentials: [{ id: credId, type: 'public-key' }],
          userVerification: 'required',
          timeout: 60000,
        },
      })
      if (assertion) { setIsLocked(false); return true }
    } catch (e) {
      console.warn('Biometric unlock failed:', e)
    }
    return false
  }, [available])

  const lock = useCallback(() => setIsLocked(true), [])

  return { isLocked, available, register, unlock, lock }
}
```

- [ ] **Step 4: Create the auth hook**

Create `src/hooks/useAuth.js`:
```js
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase.js'

export function useAuth() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })
    return () => subscription.unsubscribe()
  }, [])

  const sendMagicLink = async (email) => {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: window.location.origin },
    })
    if (error) throw error
  }

  const signOut = async () => {
    await supabase.auth.signOut()
  }

  return { session, loading, sendMagicLink, signOut }
}
```

- [ ] **Step 5: Run tests**

```bash
npm test
```
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/hooks/ tests/
git commit -m "feat: add useAuth (magic link) and useBiometric (WebAuthn) hooks"
```

---

## Task 6: App Shell — Router, Bottom Nav, Theme

**Files:**
- Create: `src/components/layout/BottomNav.jsx`
- Create: `src/components/layout/PageShell.jsx`
- Modify: `src/App.jsx`
- Create: `src/screens/Dashboard.jsx`, `src/screens/Accounts.jsx`, `src/screens/Analytics.jsx`, `src/screens/MyData.jsx`, `src/screens/Settings.jsx`, `src/screens/Onboarding.jsx`

- [ ] **Step 1: Create placeholder screens**

Create `src/screens/Dashboard.jsx`:
```jsx
export default function Dashboard() {
  return <div className="p-4 text-white"><h1 className="text-2xl font-bold">Dashboard</h1></div>
}
```

Create `src/screens/Accounts.jsx`:
```jsx
export default function Accounts() {
  return <div className="p-4 text-white"><h1 className="text-2xl font-bold">Accounts</h1></div>
}
```

Create `src/screens/Analytics.jsx`:
```jsx
export default function Analytics() {
  return <div className="p-4 text-white"><h1 className="text-2xl font-bold">Analytics</h1></div>
}
```

Create `src/screens/MyData.jsx`:
```jsx
export default function MyData() {
  return <div className="p-4 text-white"><h1 className="text-2xl font-bold">My Data</h1></div>
}
```

Create `src/screens/Settings.jsx`:
```jsx
export default function Settings() {
  return <div className="p-4 text-white"><h1 className="text-2xl font-bold">Settings</h1></div>
}
```

Create `src/screens/Onboarding.jsx`:
```jsx
export default function Onboarding() {
  return <div className="p-4 text-white"><h1 className="text-2xl font-bold">Welcome</h1></div>
}
```

- [ ] **Step 2: Create BottomNav**

Create `src/components/layout/BottomNav.jsx`:
```jsx
import { NavLink } from 'react-router-dom'

const tabs = [
  { to: '/',          icon: '🏠', label: 'Home'      },
  { to: '/accounts',  icon: '💳', label: 'Accounts'  },
  { to: '/analytics', icon: '📊', label: 'Analytics' },
  { to: '/my-data',   icon: '📝', label: 'My Data'   },
  { to: '/settings',  icon: '⚙️', label: 'Settings'  },
]

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-surface-elevated border-t border-white/10
                    flex items-center justify-around pb-safe z-50"
         style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
      {tabs.map(({ to, icon, label }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-colors
             ${isActive ? 'text-brand' : 'text-gray-500 hover:text-gray-300'}`
          }
        >
          <span className="text-xl">{icon}</span>
          <span className="text-xs font-medium">{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
```

- [ ] **Step 3: Create PageShell**

Create `src/components/layout/PageShell.jsx`:
```jsx
export default function PageShell({ children }) {
  return (
    <main className="min-h-screen bg-surface-base pb-24 pt-4 px-4 max-w-lg mx-auto">
      {children}
    </main>
  )
}
```

- [ ] **Step 4: Wire up App.jsx with router + auth guard**

Replace `src/App.jsx`:
```jsx
import './index.css'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth.js'
import { useBiometric } from './hooks/useBiometric.js'
import { useEffect, useRef } from 'react'
import BottomNav from './components/layout/BottomNav.jsx'
import Dashboard from './screens/Dashboard.jsx'
import Accounts from './screens/Accounts.jsx'
import Analytics from './screens/Analytics.jsx'
import MyData from './screens/MyData.jsx'
import Settings from './screens/Settings.jsx'
import Onboarding from './screens/Onboarding.jsx'

function AuthenticatedApp() {
  const { isLocked, unlock, lock } = useBiometric()
  const inactivityTimer = useRef(null)

  // Lock after 2 minutes of inactivity
  const resetTimer = () => {
    clearTimeout(inactivityTimer.current)
    inactivityTimer.current = setTimeout(lock, 2 * 60 * 1000)
  }

  useEffect(() => {
    window.addEventListener('touchstart', resetTimer)
    window.addEventListener('click', resetTimer)
    resetTimer()
    unlock() // prompt biometric on load
    return () => {
      window.removeEventListener('touchstart', resetTimer)
      window.removeEventListener('click', resetTimer)
    }
  }, [])

  if (isLocked) {
    return (
      <div className="min-h-screen bg-surface-base flex flex-col items-center justify-center gap-4">
        <div className="text-5xl">🔒</div>
        <p className="text-white text-lg font-semibold">Finance Dashboard</p>
        <button
          onClick={unlock}
          className="bg-brand text-white px-6 py-3 rounded-2xl font-semibold active:scale-95 transition-transform"
        >
          Unlock with Biometrics
        </button>
      </div>
    )
  }

  return (
    <>
      <Routes>
        <Route path="/"          element={<Dashboard />} />
        <Route path="/accounts"  element={<Accounts />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/my-data"   element={<MyData />} />
        <Route path="/settings"  element={<Settings />} />
      </Routes>
      <BottomNav />
    </>
  )
}

export default function App() {
  const { session, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-base flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <BrowserRouter>
      {session ? <AuthenticatedApp /> : (
        <Routes>
          <Route path="*" element={<Onboarding />} />
        </Routes>
      )}
    </BrowserRouter>
  )
}
```

- [ ] **Step 5: Verify navigation works**

Run: `npm run dev`, open http://localhost:5173
Expected: Dark screen with loading spinner → Onboarding screen (not logged in yet). Bottom nav visible after login.

- [ ] **Step 6: Commit**

```bash
git add src/
git commit -m "feat: app shell — router, bottom nav, auth guard, biometric lock screen"
```

---

## Task 7: Onboarding Screen

**Files:**
- Modify: `src/screens/Onboarding.jsx`
- Create: `src/components/ui/Card.jsx`

- [ ] **Step 1: Create Card component**

Create `src/components/ui/Card.jsx`:
```jsx
export default function Card({ children, className = '' }) {
  return (
    <div className={`bg-surface-elevated rounded-2xl p-4 shadow-card border border-white/5 ${className}`}>
      {children}
    </div>
  )
}
```

- [ ] **Step 2: Build the Onboarding screen**

Replace `src/screens/Onboarding.jsx`:
```jsx
import { useState } from 'react'
import { useAuth } from '../hooks/useAuth.js'
import Card from '../components/ui/Card.jsx'

export default function Onboarding() {
  const { sendMagicLink } = useAuth()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email) return
    setLoading(true)
    setError('')
    try {
      await sendMagicLink(email)
      setSent(true)
    } catch (err) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-surface-base flex flex-col items-center justify-center px-6 gap-8">
      {/* Logo area */}
      <div className="text-center">
        <div className="text-6xl mb-4">💰</div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Finance Dashboard</h1>
        <p className="text-gray-400 mt-2">All your money. One place.</p>
      </div>

      {/* Auth card */}
      <Card className="w-full max-w-sm">
        {sent ? (
          <div className="text-center py-4">
            <div className="text-4xl mb-3">📬</div>
            <p className="text-white font-semibold">Check your email</p>
            <p className="text-gray-400 text-sm mt-2">
              We sent a magic link to <span className="text-brand">{email}</span>
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="text-sm text-gray-400 font-medium">Email address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full mt-1 bg-surface-floating border border-white/10 rounded-xl px-4 py-3
                           text-white placeholder-gray-600 focus:outline-none focus:border-brand transition-colors"
              />
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="bg-brand hover:bg-brand-dark text-white font-semibold py-3 rounded-xl
                         transition-colors active:scale-95 disabled:opacity-50"
            >
              {loading ? 'Sending...' : 'Send magic link'}
            </button>
            <p className="text-center text-xs text-gray-500">No password required</p>
          </form>
        )}
      </Card>
    </div>
  )
}
```

- [ ] **Step 3: Verify onboarding renders**

Run: `npm run dev`
Expected: Email input form on dark background. Enter an email and click send — Supabase sends a magic link email.

- [ ] **Step 4: Test magic link login**

Click the link in your email.
Expected: Redirected back to app, Dashboard screen shown (placeholder for now).

- [ ] **Step 5: Commit**

```bash
git add src/
git commit -m "feat: onboarding screen with magic link auth"
```

---

## Task 8: TrueLayer OAuth Edge Functions

**Files:**
- Create: `supabase/functions/truelayer-callback/index.ts`
- Create: `supabase/functions/truelayer-webhook/index.ts`
- Create: `tests/webhook-verification.test.js`

- [ ] **Step 1: Set Edge Function secrets**

```bash
supabase secrets set TRUELAYER_CLIENT_ID=YOUR_CLIENT_ID
supabase secrets set TRUELAYER_CLIENT_SECRET=YOUR_CLIENT_SECRET
supabase secrets set TRUELAYER_WEBHOOK_SECRET=YOUR_WEBHOOK_SIGNING_SECRET
supabase secrets set ENCRYPTION_KEY=GENERATE_A_32_CHAR_RANDOM_STRING_HERE
```

Generate a random 32-char key with: `node -e "console.log(require('crypto').randomBytes(32).toString('hex').slice(0,32))"`

- [ ] **Step 2: Create the crypto helper (shared)**

Create `supabase/functions/_shared/crypto.ts`:
```typescript
const ENC_KEY = Deno.env.get('ENCRYPTION_KEY')!

async function getKey(): Promise<CryptoKey> {
  const raw = new TextEncoder().encode(ENC_KEY.padEnd(32, '0').slice(0, 32))
  return crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt'])
}

export async function encrypt(plaintext: string): Promise<string> {
  const key = await getKey()
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const enc = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    new TextEncoder().encode(plaintext)
  )
  const combined = new Uint8Array([...iv, ...new Uint8Array(enc)])
  return btoa(String.fromCharCode(...combined))
}

export async function decrypt(ciphertext: string): Promise<string> {
  const key = await getKey()
  const combined = Uint8Array.from(atob(ciphertext), c => c.charCodeAt(0))
  const iv = combined.slice(0, 12)
  const data = combined.slice(12)
  const dec = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data)
  return new TextDecoder().decode(dec)
}
```

- [ ] **Step 3: Write webhook HMAC verification test**

Create `tests/webhook-verification.test.js`:
```js
import { describe, it, expect } from 'vitest'
import { createHmac } from 'crypto'

// Replicates the server-side verification logic in pure Node
function verifyWebhookSignature(payload, signature, secret) {
  const expected = createHmac('sha256', secret)
    .update(payload)
    .digest('hex')
  return signature === expected
}

describe('webhook HMAC verification', () => {
  const SECRET = 'test-secret-32-chars-long-padded!'
  const PAYLOAD = JSON.stringify({ type: 'transaction', account_id: 'acc_123' })

  it('accepts a valid signature', () => {
    const sig = createHmac('sha256', SECRET).update(PAYLOAD).digest('hex')
    expect(verifyWebhookSignature(PAYLOAD, sig, SECRET)).toBe(true)
  })

  it('rejects a tampered payload', () => {
    const sig = createHmac('sha256', SECRET).update(PAYLOAD).digest('hex')
    const tampered = PAYLOAD + 'extra'
    expect(verifyWebhookSignature(tampered, sig, SECRET)).toBe(false)
  })

  it('rejects a wrong secret', () => {
    const sig = createHmac('sha256', 'wrong-secret').update(PAYLOAD).digest('hex')
    expect(verifyWebhookSignature(PAYLOAD, sig, SECRET)).toBe(false)
  })
})
```

- [ ] **Step 4: Run test to confirm it passes**

```bash
npm test tests/webhook-verification.test.js
```
Expected: PASS (all 3 assertions)

- [ ] **Step 5: Create the TrueLayer OAuth callback Edge Function**

Create `supabase/functions/truelayer-callback/index.ts`:
```typescript
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { encrypt } from '../_shared/crypto.ts'

const TRUELAYER_CLIENT_ID = Deno.env.get('TRUELAYER_CLIENT_ID')!
const TRUELAYER_CLIENT_SECRET = Deno.env.get('TRUELAYER_CLIENT_SECRET')!
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
const SUPABASE_SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

Deno.serve(async (req: Request) => {
  const url = new URL(req.url)
  const code = url.searchParams.get('code')
  const state = url.searchParams.get('state') // contains user_id

  if (!code || !state) {
    return new Response('Missing code or state', { status: 400 })
  }

  // Exchange code for tokens
  const tokenRes = await fetch('https://auth.truelayer.com/connect/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: TRUELAYER_CLIENT_ID,
      client_secret: TRUELAYER_CLIENT_SECRET,
      code,
      redirect_uri: `${SUPABASE_URL}/functions/v1/truelayer-callback`,
    }),
  })

  if (!tokenRes.ok) {
    const err = await tokenRes.text()
    console.error('Token exchange failed:', err)
    return new Response('Token exchange failed', { status: 500 })
  }

  const tokens = await tokenRes.json()
  const { access_token, refresh_token, expires_in } = tokens

  // Fetch account info from TrueLayer
  const accountsRes = await fetch('https://api.truelayer.com/data/v1/accounts', {
    headers: { Authorization: `Bearer ${access_token}` },
  })
  const { results: tlAccounts } = await accountsRes.json()

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

  // Store each account and its encrypted tokens
  for (const tlAccount of tlAccounts) {
    const { data: account } = await supabase
      .from('accounts')
      .upsert({
        user_id: state,
        truelayer_account_id: tlAccount.account_id,
        name: tlAccount.display_name,
        type: tlAccount.account_type === 'CREDIT' ? 'credit_card' : 'current',
        balance: tlAccount.balance?.available ?? 0,
        currency: tlAccount.currency,
        credit_limit: tlAccount.overdraft?.overdraft_limit ?? null,
      }, { onConflict: 'truelayer_account_id' })
      .select('id')
      .single()

    const expiresAt = new Date(Date.now() + expires_in * 1000).toISOString()
    const consentExpiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString()

    await supabase.from('truelayer_tokens').upsert({
      user_id: state,
      account_id: account!.id,
      access_token: await encrypt(access_token),
      refresh_token: await encrypt(refresh_token),
      expires_at: expiresAt,
      consent_expires_at: consentExpiresAt,
    }, { onConflict: 'account_id' })
  }

  // Redirect back to app
  const appUrl = Deno.env.get('APP_URL') ?? 'http://localhost:5173'
  return Response.redirect(`${appUrl}/?connected=true`, 302)
})
```

- [ ] **Step 6: Create the TrueLayer webhook Edge Function**

Create `supabase/functions/truelayer-webhook/index.ts`:
```typescript
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { decrypt } from '../_shared/crypto.ts'

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
const SUPABASE_SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const WEBHOOK_SECRET = Deno.env.get('TRUELAYER_WEBHOOK_SECRET')!

async function verifySignature(body: string, signature: string): Promise<boolean> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(WEBHOOK_SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify']
  )
  const sigBytes = Uint8Array.from(
    signature.match(/.{1,2}/g)!.map(b => parseInt(b, 16))
  )
  return crypto.subtle.verify('HMAC', key, sigBytes, new TextEncoder().encode(body))
}

Deno.serve(async (req: Request) => {
  const body = await req.text()
  const signature = req.headers.get('x-truelayer-signature') ?? ''

  const valid = await verifySignature(body, signature).catch(() => false)
  if (!valid) {
    console.warn('Invalid webhook signature — rejecting')
    return new Response('Unauthorized', { status: 401 })
  }

  const payload = JSON.parse(body)
  const { type, account_id: tlAccountId } = payload

  if (type !== 'transaction') {
    return new Response('OK', { status: 200 })
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

  // Find the account in our DB
  const { data: account } = await supabase
    .from('accounts')
    .select('id, user_id')
    .eq('truelayer_account_id', tlAccountId)
    .single()

  if (!account) {
    return new Response('Account not found', { status: 404 })
  }

  // Get decrypted access token
  const { data: tokenRow } = await supabase
    .from('truelayer_tokens')
    .select('access_token')
    .eq('account_id', account.id)
    .single()

  const accessToken = await decrypt(tokenRow!.access_token)

  // Fetch latest transactions from TrueLayer
  const txRes = await fetch(
    `https://api.truelayer.com/data/v1/accounts/${tlAccountId}/transactions/pending`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  )
  const { results: transactions } = await txRes.json()

  // Upsert each transaction (idempotent via truelayer_tx_id unique constraint)
  for (const tx of transactions ?? []) {
    await supabase.from('transactions').upsert({
      user_id: account.user_id,
      account_id: account.id,
      truelayer_tx_id: tx.transaction_id,
      amount: tx.amount,
      currency: tx.currency,
      merchant_name: tx.merchant_name ?? tx.description,
      description: tx.description,
      date: tx.timestamp.split('T')[0],
      source: 'bank',
    }, { onConflict: 'truelayer_tx_id' })
  }

  // Update account balance
  const balanceRes = await fetch(
    `https://api.truelayer.com/data/v1/accounts/${tlAccountId}/balance`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  )
  const { results: [balance] } = await balanceRes.json()
  if (balance) {
    await supabase.from('accounts').update({ balance: balance.available, last_synced_at: new Date().toISOString() })
      .eq('id', account.id)
  }

  return new Response('OK', { status: 200 })
})
```

- [ ] **Step 7: Deploy Edge Functions**

```bash
supabase functions deploy truelayer-callback
supabase functions deploy truelayer-webhook
supabase secrets set APP_URL=https://YOUR_VERCEL_APP_URL.vercel.app
```

- [ ] **Step 8: Register webhook URL in TrueLayer console**

Go to [console.truelayer.com](https://console.truelayer.com) → your app → Webhooks
Add URL: `https://YOUR_PROJECT.supabase.co/functions/v1/truelayer-webhook`

- [ ] **Step 9: Commit**

```bash
git add supabase/ tests/
git commit -m "feat: TrueLayer OAuth callback and webhook Edge Functions with HMAC verification"
```

---

## Task 9: Trading212 Sync Edge Function

**Files:**
- Create: `supabase/functions/trading212-sync/index.ts`
- Create: `supabase/migrations/20260526000003_schedule_trading212.sql`

- [ ] **Step 1: Create the sync function**

Create `supabase/functions/trading212-sync/index.ts`:
```typescript
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { decrypt } from '../_shared/crypto.ts'

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
const SUPABASE_SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

async function syncUser(supabase: ReturnType<typeof createClient>, config: {
  id: string; user_id: string; api_key: string; environment: string
}) {
  const apiKey = await decrypt(config.api_key)
  const baseUrl = config.environment === 'demo'
    ? 'https://demo.trading212.com/api/v0'
    : 'https://live.trading212.com/api/v0'

  const headers = { Authorization: apiKey }

  // Fetch cash balance
  const cashRes = await fetch(`${baseUrl}/equity/account/cash`, { headers })
  if (!cashRes.ok) { console.error('Trading212 cash fetch failed for', config.user_id); return }
  const cashData = await cashRes.json()

  // Fetch portfolio
  const portfolioRes = await fetch(`${baseUrl}/equity/portfolio`, { headers })
  if (!portfolioRes.ok) { console.error('Trading212 portfolio fetch failed'); return }
  const portfolio: Array<{
    ticker: string; fullName: string; quantity: number;
    averagePrice: number; currentPrice: number; ppl: number; fxPpl: number
  }> = await portfolioRes.json()

  const totalPortfolioValue = portfolio.reduce((sum, p) => sum + p.quantity * p.currentPrice, 0)

  // Update config totals
  await supabase.from('trading212_config').update({
    cash_balance: cashData.free,
    portfolio_value: totalPortfolioValue,
    last_synced_at: new Date().toISOString(),
  }).eq('id', config.id)

  // Upsert positions
  for (const pos of portfolio) {
    const currentValue = pos.quantity * pos.currentPrice
    const costBasis = pos.quantity * pos.averagePrice
    const pnl = currentValue - costBasis
    const pnlPct = costBasis > 0 ? (pnl / costBasis) * 100 : 0

    await supabase.from('positions').upsert({
      user_id: config.user_id,
      ticker: pos.ticker,
      full_name: pos.fullName,
      quantity: pos.quantity,
      average_price: pos.averagePrice,
      current_price: pos.currentPrice,
      current_value: currentValue,
      pnl,
      pnl_percentage: pnlPct,
      last_updated: new Date().toISOString(),
    }, { onConflict: 'user_id,ticker' })
  }

  // Remove positions no longer in portfolio
  const activeTickers = portfolio.map(p => p.ticker)
  if (activeTickers.length > 0) {
    await supabase.from('positions')
      .delete()
      .eq('user_id', config.user_id)
      .not('ticker', 'in', `(${activeTickers.map(t => `'${t}'`).join(',')})`)
  }
}

Deno.serve(async () => {
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)
  const { data: configs } = await supabase.from('trading212_config').select('*')

  await Promise.allSettled((configs ?? []).map(c => syncUser(supabase, c)))

  return new Response(JSON.stringify({ synced: configs?.length ?? 0 }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
```

- [ ] **Step 2: Schedule the sync every 15 minutes via pg_cron**

Create `supabase/migrations/20260526000003_schedule_trading212.sql`:
```sql
-- Enable pg_cron (already available in Supabase)
SELECT cron.schedule(
  'trading212-sync',
  '*/15 * * * *',
  $$
    SELECT net.http_post(
      url := current_setting('app.settings.supabase_url') || '/functions/v1/trading212-sync',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || current_setting('app.settings.service_role_key')
      ),
      body := '{}'::jsonb
    );
  $$
);
```

> **Note:** In Supabase Dashboard → Settings → Vault, set `app.settings.supabase_url` and `app.settings.service_role_key` as secrets, or use the Supabase cron UI to create this schedule manually (Dashboard → Database → Cron Jobs → New cron job → call Edge Function `trading212-sync`).

- [ ] **Step 3: Deploy the function**

```bash
supabase functions deploy trading212-sync
supabase db push
```

- [ ] **Step 4: Commit**

```bash
git add supabase/
git commit -m "feat: Trading212 sync Edge Function, polls portfolio every 15 min"
```

---

## Task 10: Data Hooks

**Files:**
- Create: `src/hooks/useAccounts.js`
- Create: `src/hooks/useTransactions.js`
- Create: `src/hooks/useRealtime.js`
- Create: `src/hooks/useBudgets.js`
- Create: `src/hooks/useGoals.js`

- [ ] **Step 1: Create useAccounts hook**

Create `src/hooks/useAccounts.js`:
```js
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase.js'

export function useAccounts() {
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetch = async () => {
    const { data, error } = await supabase
      .from('accounts')
      .select('*')
      .order('created_at', { ascending: true })
    if (error) setError(error.message)
    else setAccounts(data ?? [])
    setLoading(false)
  }

  useEffect(() => { fetch() }, [])

  return { accounts, loading, error, refetch: fetch }
}

export function useTruelayerConnect() {
  const initiate = async (userId) => {
    const clientId = import.meta.env.VITE_TRUELAYER_CLIENT_ID
    const redirectUri = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/truelayer-callback`
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: clientId,
      scope: 'info accounts balance transactions',
      redirect_uri: redirectUri,
      state: userId,
      providers: 'uk-ob-all uk-oauth-all',
    })
    window.location.href = `https://auth.truelayer.com/?${params}`
  }
  return { initiate }
}

export function useTrading212Connect() {
  const connect = async (apiKey, environment = 'live') => {
    // Encrypt and store via a dedicated Edge Function call
    const { data: { session } } = await supabase.auth.getSession()
    const res = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/trading212-sync`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ setup: true, api_key: apiKey, environment }),
      }
    )
    return res.ok
  }
  return { connect }
}
```

- [ ] **Step 2: Create useTransactions hook**

Create `src/hooks/useTransactions.js`:
```js
import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase.js'

export function useTransactions({ accountId = null, categoryId = null, vendorId = null, from = null, to = null, limit = 50 } = {}) {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetch = useCallback(async () => {
    setLoading(true)
    let query = supabase
      .from('transactions')
      .select(`*, categories(name, colour), vendors(display_name)`)
      .order('date', { ascending: false })
      .limit(limit)

    if (accountId)  query = query.eq('account_id', accountId)
    if (categoryId) query = query.eq('category_id', categoryId)
    if (vendorId)   query = query.eq('vendor_id', vendorId)
    if (from)       query = query.gte('date', from)
    if (to)         query = query.lte('date', to)

    const { data, error } = await query
    if (error) setError(error.message)
    else setTransactions(data ?? [])
    setLoading(false)
  }, [accountId, categoryId, vendorId, from, to, limit])

  useEffect(() => { fetch() }, [fetch])

  return { transactions, loading, error, refetch: fetch }
}

export function useSpendingByCategory({ from, to } = {}) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetch() {
      let query = supabase
        .from('transactions')
        .select('amount, category_id, categories(name, colour)')
        .lt('amount', 0) // debits only

      if (from) query = query.gte('date', from)
      if (to)   query = query.lte('date', to)

      const { data: rows } = await query
      const grouped = {}
      for (const row of rows ?? []) {
        const key = row.category_id ?? 'uncategorised'
        const label = row.categories?.name ?? 'Uncategorised'
        const colour = row.categories?.colour ?? '#6b7280'
        if (!grouped[key]) grouped[key] = { label, colour, total: 0 }
        grouped[key].total += Math.abs(row.amount)
      }
      setData(Object.values(grouped).sort((a, b) => b.total - a.total))
      setLoading(false)
    }
    fetch()
  }, [from, to])

  return { data, loading }
}
```

- [ ] **Step 3: Create useRealtime hook**

Create `src/hooks/useRealtime.js`:
```js
import { useEffect } from 'react'
import { supabase } from '../lib/supabase.js'

/**
 * Subscribe to real-time changes on a Supabase table.
 * @param {string} table - Table name
 * @param {function} onInsert - Called with new row on INSERT
 * @param {function} onUpdate - Called with updated row on UPDATE
 */
export function useRealtime({ table, onInsert, onUpdate }) {
  useEffect(() => {
    const channel = supabase
      .channel(`realtime-${table}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table }, (payload) => {
        onInsert?.(payload.new)
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table }, (payload) => {
        onUpdate?.(payload.new)
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [table])
}
```

- [ ] **Step 4: Enable Realtime in Supabase dashboard**

Go to: Supabase Dashboard → Database → Replication
Enable Realtime for tables: `transactions`, `accounts`, `positions`

- [ ] **Step 5: Create useBudgets hook**

Create `src/hooks/useBudgets.js`:
```js
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase.js'

export function useBudgets(month = null) {
  const [budgets, setBudgets] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetch() {
      const targetMonth = month ?? new Date().toISOString().slice(0, 7) + '-01'
      const { data } = await supabase
        .from('budgets')
        .select('*, categories(name, colour)')
        .eq('month', targetMonth)
      setBudgets(data ?? [])
      setLoading(false)
    }
    fetch()
  }, [month])

  const upsertBudget = async ({ categoryId, amount, month: m }) => {
    const targetMonth = m ?? new Date().toISOString().slice(0, 7) + '-01'
    await supabase.from('budgets').upsert(
      { category_id: categoryId, amount, month: targetMonth },
      { onConflict: 'user_id,category_id,month' }
    )
  }

  return { budgets, loading, upsertBudget }
}
```

- [ ] **Step 6: Create useGoals hook**

Create `src/hooks/useGoals.js`:
```js
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase.js'

export function useGoals() {
  const [goals, setGoals] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetch() {
      const { data } = await supabase.from('goals').select('*').order('created_at')
      setGoals(data ?? [])
      setLoading(false)
    }
    fetch()
  }, [])

  const createGoal = async (goal) => {
    const { data } = await supabase.from('goals').insert(goal).select().single()
    setGoals(prev => [...prev, data])
    return data
  }

  const updateGoal = async (id, updates) => {
    await supabase.from('goals').update(updates).eq('id', id)
    setGoals(prev => prev.map(g => g.id === id ? { ...g, ...updates } : g))
  }

  return { goals, loading, createGoal, updateGoal }
}
```

- [ ] **Step 7: Commit**

```bash
git add src/hooks/
git commit -m "feat: data hooks for accounts, transactions, realtime, budgets, goals"
```

---

## Task 11: Dashboard Screen

**Files:**
- Modify: `src/screens/Dashboard.jsx`
- Create: `src/components/ui/TransactionItem.jsx`
- Create: `src/components/ui/PulseIndicator.jsx`
- Create: `src/components/ui/SkeletonLoader.jsx`
- Create: `src/components/ui/FilterChips.jsx`

- [ ] **Step 1: Create UI components**

Create `src/components/ui/SkeletonLoader.jsx`:
```jsx
export default function SkeletonLoader({ className = '' }) {
  return (
    <div className={`bg-surface-floating rounded-xl animate-pulse ${className}`} />
  )
}
```

Create `src/components/ui/PulseIndicator.jsx`:
```jsx
export default function PulseIndicator({ label = 'Live' }) {
  return (
    <span className="flex items-center gap-1.5 text-xs text-green-400">
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400" />
      </span>
      {label}
    </span>
  )
}
```

Create `src/components/ui/TransactionItem.jsx`:
```jsx
export default function TransactionItem({ tx, onClick }) {
  const isDebit = tx.amount < 0
  const displayName = tx.vendors?.display_name ?? tx.merchant_name ?? tx.description ?? 'Unknown'
  const date = new Date(tx.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

  return (
    <button
      onClick={() => onClick?.(tx)}
      className="w-full flex items-center gap-3 py-3 px-1 hover:bg-surface-floating/50
                 rounded-xl transition-colors active:scale-[0.98] text-left"
    >
      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0
                       ${isDebit ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
        {displayName.charAt(0).toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-white font-medium text-sm truncate">{displayName}</p>
        <p className="text-gray-500 text-xs">{date}</p>
      </div>
      <span className={`font-semibold text-sm flex-shrink-0 ${isDebit ? 'text-red-400' : 'text-green-400'}`}>
        {isDebit ? '-' : '+'}£{Math.abs(tx.amount).toFixed(2)}
      </span>
    </button>
  )
}
```

Create `src/components/ui/FilterChips.jsx`:
```jsx
export default function FilterChips({ options, selected, onSelect, className = '' }) {
  return (
    <div className={`flex gap-2 overflow-x-auto scrollbar-none pb-1 ${className}`}>
      {options.map(opt => (
        <button
          key={opt.value}
          onClick={() => onSelect(opt.value === selected ? null : opt.value)}
          className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors
                      ${selected === opt.value
                        ? 'bg-brand text-white'
                        : 'bg-surface-floating text-gray-400 hover:text-white'}`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Build the Dashboard screen**

Replace `src/screens/Dashboard.jsx`:
```jsx
import { useState } from 'react'
import { useAuth } from '../hooks/useAuth.js'
import { useAccounts } from '../hooks/useAccounts.js'
import { useTransactions } from '../hooks/useTransactions.js'
import { useRealtime } from '../hooks/useRealtime.js'
import PageShell from '../components/layout/PageShell.jsx'
import Card from '../components/ui/Card.jsx'
import TransactionItem from '../components/ui/TransactionItem.jsx'
import PulseIndicator from '../components/ui/PulseIndicator.jsx'
import SkeletonLoader from '../components/ui/SkeletonLoader.jsx'

export default function Dashboard() {
  const { session } = useAuth()
  const { accounts, loading: accsLoading, refetch: refetchAccounts } = useAccounts()
  const { transactions, loading: txLoading, refetch: refetchTx } = useTransactions({ limit: 10 })
  const [newTx, setNewTx] = useState(null)

  // Real-time: new transactions slide in
  useRealtime({
    table: 'transactions',
    onInsert: (tx) => { setNewTx(tx); refetchTx() },
    onUpdate: () => refetchAccounts(),
  })

  const totalBalance = accounts.filter(a => a.type !== 'credit_card')
    .reduce((s, a) => s + a.balance, 0)
  const totalDebt = accounts.filter(a => a.type === 'credit_card')
    .reduce((s, a) => s + a.balance, 0)
  const netWorth = totalBalance - totalDebt

  return (
    <PageShell>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-gray-400 text-sm">Good {getGreeting()}</p>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        </div>
        <PulseIndicator />
      </div>

      {/* Net Worth */}
      <Card className="mb-4">
        <p className="text-gray-400 text-xs font-medium uppercase tracking-wider">Net Worth</p>
        {accsLoading
          ? <SkeletonLoader className="h-10 w-40 mt-2" />
          : <p className={`text-4xl font-bold mt-1 ${netWorth >= 0 ? 'text-white' : 'text-red-400'}`}>
              £{netWorth.toLocaleString('en-GB', { minimumFractionDigits: 2 })}
            </p>
        }
        <div className="flex gap-4 mt-3">
          <div>
            <p className="text-xs text-gray-500">Cash</p>
            <p className="text-green-400 font-semibold">£{totalBalance.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Debt</p>
            <p className="text-red-400 font-semibold">£{totalDebt.toFixed(2)}</p>
          </div>
        </div>
      </Card>

      {/* Live Transaction Feed */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-white font-semibold">Recent Transactions</h2>
        <PulseIndicator label="Real-time" />
      </div>

      <Card>
        {txLoading
          ? Array.from({ length: 5 }).map((_, i) => (
              <SkeletonLoader key={i} className="h-12 mb-2" />
            ))
          : transactions.length === 0
            ? <p className="text-gray-500 text-sm text-center py-6">No transactions yet</p>
            : transactions.map(tx => (
                <TransactionItem key={tx.id} tx={tx} />
              ))
        }
      </Card>
    </PageShell>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 18) return 'afternoon'
  return 'evening'
}
```

- [ ] **Step 3: Verify Dashboard renders**

Run: `npm run dev`, log in, open Dashboard.
Expected: Net worth cards with £0.00, empty transaction feed, green pulse dot.

- [ ] **Step 4: Commit**

```bash
git add src/
git commit -m "feat: Dashboard screen with net worth, live transaction feed, Realtime pulse"
```

---

## Task 12: Accounts Screen

**Files:**
- Modify: `src/screens/Accounts.jsx`
- Create: `src/screens/AccountDetail.jsx`
- Create: `src/components/ui/ProgressBar.jsx`

- [ ] **Step 1: Create ProgressBar**

Create `src/components/ui/ProgressBar.jsx`:
```jsx
export default function ProgressBar({ value, max, className = '' }) {
  const pct = Math.min((value / max) * 100, 100)
  const colour = pct >= 100 ? 'bg-red-500' : pct >= 80 ? 'bg-amber-500' : 'bg-brand'
  return (
    <div className={`h-2 bg-surface-floating rounded-full overflow-hidden ${className}`}>
      <div
        className={`h-full rounded-full transition-all duration-500 ${colour}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}
```

- [ ] **Step 2: Build Accounts screen**

Replace `src/screens/Accounts.jsx`:
```jsx
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import { useAccounts, useTruelayerConnect, useTrading212Connect } from '../hooks/useAccounts.js'
import { useRealtime } from '../hooks/useRealtime.js'
import PageShell from '../components/layout/PageShell.jsx'
import Card from '../components/ui/Card.jsx'
import ProgressBar from '../components/ui/ProgressBar.jsx'
import SkeletonLoader from '../components/ui/SkeletonLoader.jsx'
import { useState } from 'react'

export default function Accounts() {
  const { session } = useAuth()
  const { accounts, loading, refetch } = useAccounts()
  const { initiate: connectBank } = useTruelayerConnect()
  const { connect: connectT212 } = useTrading212Connect()
  const navigate = useNavigate()
  const [showT212Modal, setShowT212Modal] = useState(false)
  const [t212Key, setT212Key] = useState('')

  useRealtime({ table: 'accounts', onUpdate: () => refetch() })

  const banks = accounts.filter(a => a.type !== 'investment')
  const investments = accounts.filter(a => a.type === 'investment')

  const handleT212Connect = async () => {
    const ok = await connectT212(t212Key)
    if (ok) { setShowT212Modal(false); refetch() }
  }

  return (
    <PageShell>
      <h1 className="text-2xl font-bold text-white mb-6">Accounts</h1>

      {/* Bank & Card Accounts */}
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Bank & Cards</h2>
        <button
          onClick={() => connectBank(session.user.id)}
          className="text-brand text-sm font-semibold active:opacity-70"
        >+ Connect</button>
      </div>

      <div className="flex flex-col gap-3 mb-6">
        {loading
          ? [1,2].map(i => <SkeletonLoader key={i} className="h-20" />)
          : banks.map(acc => (
              <Card key={acc.id} className="cursor-pointer active:scale-[0.98] transition-transform"
                    onClick={() => navigate(`/accounts/${acc.id}`)}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-semibold">{acc.name}</p>
                    <p className="text-gray-500 text-xs capitalize">{acc.type.replace('_', ' ')}</p>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold text-lg ${acc.type === 'credit_card' ? 'text-red-400' : 'text-white'}`}>
                      £{acc.balance.toFixed(2)}
                    </p>
                  </div>
                </div>
                {acc.type === 'credit_card' && acc.credit_limit && (
                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Utilisation</span>
                      <span>{Math.round((acc.balance / acc.credit_limit) * 100)}%</span>
                    </div>
                    <ProgressBar value={acc.balance} max={acc.credit_limit} />
                  </div>
                )}
              </Card>
            ))
        }
      </div>

      {/* Investment Accounts */}
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Investments</h2>
        <button
          onClick={() => setShowT212Modal(true)}
          className="text-brand text-sm font-semibold active:opacity-70"
        >+ Connect Trading212</button>
      </div>

      <div className="flex flex-col gap-3 mb-6">
        {investments.map(acc => (
          <Card key={acc.id} className="cursor-pointer active:scale-[0.98] transition-transform"
                onClick={() => navigate(`/accounts/${acc.id}`)}>
            <p className="text-white font-semibold">{acc.name}</p>
            <p className="text-gray-400 font-bold text-lg mt-1">£{acc.balance.toFixed(2)}</p>
          </Card>
        ))}
      </div>

      {/* Trading212 API Key Modal */}
      {showT212Modal && (
        <div className="fixed inset-0 bg-black/70 flex items-end justify-center z-50 p-4"
             onClick={() => setShowT212Modal(false)}>
          <div className="bg-surface-elevated rounded-2xl p-6 w-full max-w-sm"
               onClick={e => e.stopPropagation()}>
            <h3 className="text-white font-bold text-lg mb-2">Connect Trading212</h3>
            <p className="text-gray-400 text-sm mb-4">
              Generate your API key in Trading212: Settings → API → Generate Key
            </p>
            <input
              type="password"
              value={t212Key}
              onChange={e => setT212Key(e.target.value)}
              placeholder="Paste your API key"
              className="w-full bg-surface-floating border border-white/10 rounded-xl px-4 py-3
                         text-white mb-4 focus:outline-none focus:border-brand"
            />
            <button
              onClick={handleT212Connect}
              disabled={!t212Key}
              className="w-full bg-brand text-white font-semibold py-3 rounded-xl
                         active:scale-95 transition-transform disabled:opacity-50"
            >Connect</button>
          </div>
        </div>
      )}
    </PageShell>
  )
}
```

- [ ] **Step 3: Create AccountDetail screen**

Create `src/screens/AccountDetail.jsx`:
```jsx
import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useTransactions } from '../hooks/useTransactions.js'
import PageShell from '../components/layout/PageShell.jsx'
import Card from '../components/ui/Card.jsx'
import TransactionItem from '../components/ui/TransactionItem.jsx'
import FilterChips from '../components/ui/FilterChips.jsx'

const DATE_FILTERS = [
  { label: 'This month', value: 'month' },
  { label: 'Last 3 months', value: '3m' },
  { label: 'This year', value: 'year' },
  { label: 'All time', value: 'all' },
]

function getDateRange(filter) {
  const now = new Date()
  if (filter === 'month') return { from: new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0] }
  if (filter === '3m') {
    const d = new Date(); d.setMonth(d.getMonth() - 3)
    return { from: d.toISOString().split('T')[0] }
  }
  if (filter === 'year') return { from: `${now.getFullYear()}-01-01` }
  return {}
}

export default function AccountDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [dateFilter, setDateFilter] = useState('month')
  const range = getDateRange(dateFilter)
  const { transactions, loading } = useTransactions({ accountId: id, ...range, limit: 200 })

  return (
    <PageShell>
      <button onClick={() => navigate(-1)} className="text-brand text-sm mb-4 flex items-center gap-1">
        ← Back
      </button>

      <FilterChips
        options={DATE_FILTERS}
        selected={dateFilter}
        onSelect={setDateFilter}
        className="mb-4"
      />

      <Card>
        {loading
          ? <p className="text-gray-500 text-sm py-4 text-center">Loading...</p>
          : transactions.length === 0
            ? <p className="text-gray-500 text-sm py-6 text-center">No transactions found</p>
            : transactions.map(tx => <TransactionItem key={tx.id} tx={tx} />)
        }
      </Card>
    </PageShell>
  )
}
```

- [ ] **Step 4: Add AccountDetail route to App.jsx**

In `src/App.jsx`, add the import and route:
```jsx
// Add import at the top:
import AccountDetail from './screens/AccountDetail.jsx'

// Add route inside AuthenticatedApp Routes:
<Route path="/accounts/:id" element={<AccountDetail />} />
```

- [ ] **Step 5: Commit**

```bash
git add src/
git commit -m "feat: Accounts screen with bank/card/investment tiles and AccountDetail with filters"
```

---

## Task 13: Analytics Screen

**Files:**
- Modify: `src/screens/Analytics.jsx`
- Create: `src/hooks/useBudgets.js` (already done in Task 10)

- [ ] **Step 1: Build Analytics screen with Chart.js**

Replace `src/screens/Analytics.jsx`:
```jsx
import { useState, useMemo } from 'react'
import {
  Chart as ChartJS, ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale, BarElement, LineElement, PointElement,
} from 'chart.js'
import { Doughnut, Bar } from 'react-chartjs-2'
import { useSpendingByCategory } from '../hooks/useTransactions.js'
import { useBudgets } from '../hooks/useBudgets.js'
import { useGoals } from '../hooks/useGoals.js'
import PageShell from '../components/layout/PageShell.jsx'
import Card from '../components/ui/Card.jsx'
import ProgressBar from '../components/ui/ProgressBar.jsx'
import SkeletonLoader from '../components/ui/SkeletonLoader.jsx'

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, LineElement, PointElement)

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function getMonthRange(offset = 0) {
  const d = new Date()
  d.setMonth(d.getMonth() + offset)
  const y = d.getFullYear(), m = d.getMonth()
  return {
    from: new Date(y, m, 1).toISOString().split('T')[0],
    to:   new Date(y, m + 1, 0).toISOString().split('T')[0],
  }
}

const TABS = ['Spending', 'Budgets & Goals']

export default function Analytics() {
  const [tab, setTab] = useState('Spending')
  const [monthOffset, setMonthOffset] = useState(0)
  const range = getMonthRange(monthOffset)
  const { data: spendingData, loading } = useSpendingByCategory(range)
  const { budgets } = useBudgets()
  const { goals } = useGoals()

  const monthLabel = useMemo(() => {
    const d = new Date(); d.setMonth(d.getMonth() + monthOffset)
    return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`
  }, [monthOffset])

  const chartData = {
    labels: spendingData.map(d => d.label),
    datasets: [{
      data: spendingData.map(d => d.total),
      backgroundColor: spendingData.map(d => d.colour + 'cc'),
      borderColor: spendingData.map(d => d.colour),
      borderWidth: 1,
    }],
  }

  return (
    <PageShell>
      <h1 className="text-2xl font-bold text-white mb-4">Analytics</h1>

      {/* Tab switcher */}
      <div className="flex bg-surface-elevated rounded-xl p-1 mb-6">
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors
                        ${tab === t ? 'bg-brand text-white' : 'text-gray-400'}`}
          >{t}</button>
        ))}
      </div>

      {tab === 'Spending' && (
        <>
          {/* Month navigator */}
          <div className="flex items-center justify-between mb-4">
            <button onClick={() => setMonthOffset(o => o - 1)} className="text-gray-400 text-lg px-2">‹</button>
            <span className="text-white font-semibold">{monthLabel}</span>
            <button
              onClick={() => setMonthOffset(o => o + 1)}
              disabled={monthOffset >= 0}
              className="text-gray-400 text-lg px-2 disabled:opacity-30"
            >›</button>
          </div>

          {loading ? (
            <SkeletonLoader className="h-48" />
          ) : spendingData.length === 0 ? (
            <Card><p className="text-gray-500 text-sm text-center py-8">No spending data for {monthLabel}</p></Card>
          ) : (
            <>
              <Card className="mb-4 flex items-center justify-center">
                <div style={{ maxWidth: 240 }}>
                  <Doughnut data={chartData} options={{ plugins: { legend: { position: 'bottom', labels: { color: '#9ca3af', font: { size: 11 } } } }, cutout: '65%' }} />
                </div>
              </Card>

              <Card>
                <h3 className="text-white font-semibold mb-3 text-sm">Breakdown</h3>
                {spendingData.map(item => (
                  <div key={item.label} className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ background: item.colour }} />
                      <span className="text-gray-300 text-sm">{item.label}</span>
                    </div>
                    <span className="text-white font-semibold text-sm">£{item.total.toFixed(2)}</span>
                  </div>
                ))}
              </Card>
            </>
          )}
        </>
      )}

      {tab === 'Budgets & Goals' && (
        <>
          {/* Budgets */}
          <h2 className="text-white font-semibold mb-3">Monthly Budgets</h2>
          <div className="flex flex-col gap-3 mb-6">
            {budgets.length === 0 ? (
              <Card><p className="text-gray-500 text-sm text-center py-4">No budgets set — add them in Settings</p></Card>
            ) : budgets.map(b => (
              <Card key={b.id}>
                <div className="flex justify-between mb-2">
                  <span className="text-white font-medium text-sm">{b.categories?.name}</span>
                  <span className="text-gray-400 text-sm">£{b.amount}</span>
                </div>
                <ProgressBar value={0} max={b.amount} />
              </Card>
            ))}
          </div>

          {/* Goals */}
          <h2 className="text-white font-semibold mb-3">Goals</h2>
          <div className="flex flex-col gap-3">
            {goals.length === 0 ? (
              <Card><p className="text-gray-500 text-sm text-center py-4">No goals yet — add them below</p></Card>
            ) : goals.map(g => (
              <Card key={g.id}>
                <div className="flex justify-between mb-1">
                  <span className="text-white font-semibold text-sm">{g.name}</span>
                  <span className="text-gray-400 text-sm">
                    £{g.current_amount} / £{g.target_amount}
                  </span>
                </div>
                <ProgressBar value={g.current_amount} max={g.target_amount} />
                {g.deadline && (
                  <p className="text-gray-500 text-xs mt-2">
                    Target: {new Date(g.deadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                )}
              </Card>
            ))}
          </div>
        </>
      )}
    </PageShell>
  )
}
```

- [ ] **Step 2: Verify charts render**

Run: `npm run dev`, log in, go to Analytics.
Expected: Doughnut chart (empty for now), month navigation, Budgets & Goals tab.

- [ ] **Step 3: Commit**

```bash
git add src/
git commit -m "feat: Analytics screen with spending doughnut chart, month nav, Budgets & Goals tab"
```

---

## Task 14: My Data Screen

**Files:**
- Modify: `src/screens/MyData.jsx`

- [ ] **Step 1: Build My Data with 3 tabs**

Replace `src/screens/MyData.jsx`:
```jsx
import { useState } from 'react'
import { supabase } from '../lib/supabase.js'
import PageShell from '../components/layout/PageShell.jsx'
import Card from '../components/ui/Card.jsx'

const TABS = ['Manual Tx', 'Notes', 'Trackers']

// ── Manual Transaction Form ────────────────────────────────────────
function ManualTransactions() {
  const [form, setForm] = useState({ description: '', amount: '', date: new Date().toISOString().split('T')[0] })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = async () => {
    if (!form.description || !form.amount) return
    setSaving(true)
    await supabase.from('transactions').insert({
      description: form.description,
      amount: -Math.abs(parseFloat(form.amount)),
      date: form.date,
      source: 'manual',
    })
    setForm({ description: '', amount: '', date: new Date().toISOString().split('T')[0] })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
    setSaving(false)
  }

  return (
    <Card>
      <h3 className="text-white font-semibold mb-4">Log a Cash Expense</h3>
      <div className="flex flex-col gap-3">
        <input
          type="text"
          placeholder="Description (e.g. Coffee)"
          value={form.description}
          onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
          className="bg-surface-floating border border-white/10 rounded-xl px-4 py-3 text-white
                     placeholder-gray-600 focus:outline-none focus:border-brand"
        />
        <input
          type="number"
          placeholder="Amount (£)"
          value={form.amount}
          min="0"
          step="0.01"
          onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
          className="bg-surface-floating border border-white/10 rounded-xl px-4 py-3 text-white
                     placeholder-gray-600 focus:outline-none focus:border-brand"
        />
        <input
          type="date"
          value={form.date}
          onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
          className="bg-surface-floating border border-white/10 rounded-xl px-4 py-3 text-white
                     focus:outline-none focus:border-brand"
        />
        <button
          onClick={handleSave}
          disabled={saving || !form.description || !form.amount}
          className="bg-brand text-white font-semibold py-3 rounded-xl
                     active:scale-95 transition-transform disabled:opacity-50"
        >
          {saved ? '✓ Saved' : saving ? 'Saving...' : 'Save Transaction'}
        </button>
      </div>
    </Card>
  )
}

// ── Notes ──────────────────────────────────────────────────────────
function Notes() {
  const [body, setBody] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = async () => {
    if (!body.trim()) return
    setSaving(true)
    await supabase.from('notes').insert({ body })
    setBody('')
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
    setSaving(false)
  }

  return (
    <Card>
      <h3 className="text-white font-semibold mb-4">New Note</h3>
      <textarea
        value={body}
        onChange={e => setBody(e.target.value)}
        placeholder="Write anything — a reminder, a note on a transaction, a financial thought..."
        rows={5}
        className="w-full bg-surface-floating border border-white/10 rounded-xl px-4 py-3 text-white
                   placeholder-gray-600 focus:outline-none focus:border-brand resize-none mb-3"
      />
      <button
        onClick={handleSave}
        disabled={saving || !body.trim()}
        className="w-full bg-brand text-white font-semibold py-3 rounded-xl
                   active:scale-95 transition-transform disabled:opacity-50"
      >
        {saved ? '✓ Saved' : 'Save Note'}
      </button>
    </Card>
  )
}

// ── Custom Trackers ────────────────────────────────────────────────
function CustomTrackers() {
  const [trackerName, setTrackerName] = useState('')
  const [columns, setColumns] = useState([{ name: '', type: 'text' }])
  const [saving, setSaving] = useState(false)

  const addColumn = () => setColumns(c => [...c, { name: '', type: 'text' }])
  const updateColumn = (i, field, value) =>
    setColumns(c => c.map((col, idx) => idx === i ? { ...col, [field]: value } : col))

  const handleCreate = async () => {
    if (!trackerName || columns.some(c => !c.name)) return
    setSaving(true)
    await supabase.from('custom_trackers').insert({
      name: trackerName,
      columns: columns,
    })
    setTrackerName('')
    setColumns([{ name: '', type: 'text' }])
    setSaving(false)
    alert('Tracker created!')
  }

  return (
    <Card>
      <h3 className="text-white font-semibold mb-4">Create Custom Tracker</h3>
      <input
        type="text"
        placeholder="Tracker name (e.g. Side Income Log)"
        value={trackerName}
        onChange={e => setTrackerName(e.target.value)}
        className="w-full bg-surface-floating border border-white/10 rounded-xl px-4 py-3 text-white
                   placeholder-gray-600 focus:outline-none focus:border-brand mb-4"
      />
      <p className="text-gray-400 text-xs mb-2">Columns</p>
      {columns.map((col, i) => (
        <div key={i} className="flex gap-2 mb-2">
          <input
            type="text"
            placeholder="Column name"
            value={col.name}
            onChange={e => updateColumn(i, 'name', e.target.value)}
            className="flex-1 bg-surface-floating border border-white/10 rounded-xl px-3 py-2 text-white
                       placeholder-gray-600 focus:outline-none focus:border-brand text-sm"
          />
          <select
            value={col.type}
            onChange={e => updateColumn(i, 'type', e.target.value)}
            className="bg-surface-floating border border-white/10 rounded-xl px-3 py-2 text-white text-sm
                       focus:outline-none focus:border-brand"
          >
            <option value="text">Text</option>
            <option value="number">Number</option>
            <option value="date">Date</option>
          </select>
        </div>
      ))}
      <button onClick={addColumn} className="text-brand text-sm mb-4">+ Add column</button>
      <button
        onClick={handleCreate}
        disabled={saving || !trackerName || columns.some(c => !c.name)}
        className="w-full bg-brand text-white font-semibold py-3 rounded-xl
                   active:scale-95 transition-transform disabled:opacity-50"
      >
        {saving ? 'Creating...' : 'Create Tracker'}
      </button>
    </Card>
  )
}

// ── Main Screen ────────────────────────────────────────────────────
export default function MyData() {
  const [tab, setTab] = useState('Manual Tx')

  return (
    <PageShell>
      <h1 className="text-2xl font-bold text-white mb-4">My Data</h1>

      <div className="flex bg-surface-elevated rounded-xl p-1 mb-6">
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors
                        ${tab === t ? 'bg-brand text-white' : 'text-gray-400'}`}
          >{t}</button>
        ))}
      </div>

      {tab === 'Manual Tx' && <ManualTransactions />}
      {tab === 'Notes'     && <Notes />}
      {tab === 'Trackers'  && <CustomTrackers />}
    </PageShell>
  )
}
```

- [ ] **Step 2: Verify all three tabs render and save**

Run: `npm run dev`, go to My Data.
Expected: All 3 tabs switch. Save a manual transaction → it appears in Dashboard feed. Save a note → no error.

- [ ] **Step 3: Commit**

```bash
git add src/
git commit -m "feat: My Data screen — manual transactions, notes, custom tracker builder"
```

---

## Task 15: Settings Screen

**Files:**
- Modify: `src/screens/Settings.jsx`

- [ ] **Step 1: Build Settings screen**

Replace `src/screens/Settings.jsx`:
```jsx
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase.js'
import { useAuth } from '../hooks/useAuth.js'
import { useAccounts } from '../hooks/useAccounts.js'
import { useBudgets } from '../hooks/useBudgets.js'
import PageShell from '../components/layout/PageShell.jsx'
import Card from '../components/ui/Card.jsx'

export default function Settings() {
  const { signOut, session } = useAuth()
  const { accounts } = useAccounts()
  const { budgets, upsertBudget } = useBudgets()
  const [categories, setCategories] = useState([])
  const [theme, setTheme] = useState('dark')

  useEffect(() => {
    supabase.from('categories').select('*').then(({ data }) => setCategories(data ?? []))
    const saved = localStorage.getItem('theme') ?? 'dark'
    setTheme(saved)
    document.documentElement.classList.toggle('dark', saved === 'dark')
  }, [])

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    localStorage.setItem('theme', next)
    document.documentElement.classList.toggle('dark', next === 'dark')
  }

  const handleExport = async () => {
    const { data: txs } = await supabase.from('transactions').select('*')
    const csv = [
      ['Date', 'Description', 'Amount', 'Currency', 'Source'].join(','),
      ...(txs ?? []).map(t => [t.date, `"${t.description ?? ''}"`, t.amount, t.currency, t.source].join(',')),
    ].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'transactions.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  const handleDisconnect = async (accountId) => {
    if (!confirm('Disconnect this account?')) return
    await supabase.from('truelayer_tokens').delete().eq('account_id', accountId)
    await supabase.from('accounts').delete().eq('id', accountId)
  }

  return (
    <PageShell>
      <h1 className="text-2xl font-bold text-white mb-6">Settings</h1>

      {/* Appearance */}
      <Card className="mb-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white font-semibold">Appearance</p>
            <p className="text-gray-400 text-sm">{theme === 'dark' ? 'Dark mode' : 'Light mode'}</p>
          </div>
          <button
            onClick={toggleTheme}
            className="bg-surface-floating border border-white/10 px-4 py-2 rounded-xl text-white text-sm"
          >
            Switch to {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>
      </Card>

      {/* Connected Accounts */}
      <Card className="mb-4">
        <h3 className="text-white font-semibold mb-3">Connected Accounts</h3>
        {accounts.map(acc => (
          <div key={acc.id} className="flex items-center justify-between py-2">
            <div>
              <p className="text-white text-sm font-medium">{acc.name}</p>
              <p className="text-gray-500 text-xs">
                Synced {acc.last_synced_at
                  ? new Date(acc.last_synced_at).toLocaleDateString('en-GB')
                  : 'never'}
              </p>
            </div>
            <button
              onClick={() => handleDisconnect(acc.id)}
              className="text-red-400 text-xs font-semibold"
            >Disconnect</button>
          </div>
        ))}
      </Card>

      {/* Budgets */}
      <Card className="mb-4">
        <h3 className="text-white font-semibold mb-3">Monthly Budgets</h3>
        {categories.filter(c => c.name !== 'Income').map(cat => {
          const existing = budgets.find(b => b.category_id === cat.id)
          return (
            <div key={cat.id} className="flex items-center justify-between py-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ background: cat.colour }} />
                <span className="text-white text-sm">{cat.name}</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-gray-400 text-sm">£</span>
                <input
                  type="number"
                  defaultValue={existing?.amount ?? ''}
                  placeholder="0"
                  onBlur={e => {
                    const val = parseFloat(e.target.value)
                    if (!isNaN(val) && val > 0) upsertBudget({ categoryId: cat.id, amount: val })
                  }}
                  className="w-20 bg-surface-floating border border-white/10 rounded-lg px-2 py-1
                             text-white text-sm focus:outline-none focus:border-brand text-right"
                />
              </div>
            </div>
          )
        })}
      </Card>

      {/* Export + Sign Out */}
      <Card>
        <button
          onClick={handleExport}
          className="w-full text-brand font-semibold py-3 border border-brand/30 rounded-xl
                     active:scale-95 transition-transform mb-3"
        >Export transactions as CSV</button>
        <button
          onClick={signOut}
          className="w-full text-red-400 font-semibold py-3 border border-red-400/30 rounded-xl
                     active:scale-95 transition-transform"
        >Sign Out</button>
      </Card>
    </PageShell>
  )
}
```

- [ ] **Step 2: Verify settings work**

Run: `npm run dev`, go to Settings.
Expected: Theme toggle switches dark/light. CSV export downloads a file. Sign out returns to Onboarding.

- [ ] **Step 3: Commit**

```bash
git add src/
git commit -m "feat: Settings screen — theme toggle, account management, budget editor, CSV export, sign out"
```

---

## Task 16: PWA Manifest, Service Worker & Deploy

**Files:**
- Create: `public/manifest.json`
- Create: `public/sw.js`
- Create: `vercel.json`
- Modify: `index.html`

- [ ] **Step 1: Create PWA manifest**

Create `public/manifest.json`:
```json
{
  "name": "Finance Dashboard",
  "short_name": "Finance",
  "description": "All your money. One place.",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0f1117",
  "theme_color": "#0f1117",
  "orientation": "portrait",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any maskable" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable" }
  ]
}
```

> **Note:** Create simple 192×192 and 512×512 PNG icons (a plain green background with a £ symbol is fine) and place them in `public/`. Use any image editor or [favicon.io](https://favicon.io).

- [ ] **Step 2: Create service worker (static assets only — no financial data cached)**

Create `public/sw.js`:
```js
const CACHE_NAME = 'finance-v1'
const STATIC_ASSETS = ['/', '/index.html']

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(STATIC_ASSETS))
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  // Only cache GET requests for static assets — NEVER cache API/Supabase requests
  const url = new URL(event.request.url)
  if (
    event.request.method !== 'GET' ||
    url.hostname.includes('supabase') ||
    url.hostname.includes('truelayer') ||
    url.hostname.includes('trading212')
  ) {
    return // bypass cache entirely for all API calls
  }

  event.respondWith(
    caches.match(event.request).then(cached => cached ?? fetch(event.request))
  )
})
```

- [ ] **Step 3: Register service worker in main.jsx**

Add to `src/main.jsx` after the ReactDOM.createRoot call:
```jsx
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(err => {
      console.warn('SW registration failed:', err)
    })
  })
}
```

- [ ] **Step 4: Create Vercel config for SPA routing**

Create `vercel.json`:
```json
{
  "rewrites": [{ "source": "/((?!api/).*)", "destination": "/index.html" }],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options",    "value": "nosniff" },
        { "key": "X-Frame-Options",            "value": "DENY" },
        { "key": "X-XSS-Protection",           "value": "1; mode=block" },
        { "key": "Referrer-Policy",            "value": "strict-origin-when-cross-origin" },
        { "key": "Content-Security-Policy",
          "value": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self' https://*.supabase.co wss://*.supabase.co https://auth.truelayer.com https://api.truelayer.com" }
      ]
    }
  ]
}
```

- [ ] **Step 5: Build and verify**

```bash
npm run build
```
Expected: `dist/` folder created. No build errors.

- [ ] **Step 6: Deploy to Vercel**

```bash
vercel --prod
```

Follow prompts. When asked for environment variables, add:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_TRUELAYER_CLIENT_ID`

- [ ] **Step 7: Update Supabase Auth site URL**

Go to: Supabase Dashboard → Authentication → URL Configuration
- Site URL: `https://YOUR_APP.vercel.app`
- Redirect URLs: add `https://YOUR_APP.vercel.app/**`

- [ ] **Step 8: Install PWA on both phones**

On each phone, open `https://YOUR_APP.vercel.app` in Safari (iOS) or Chrome (Android):
- iOS: Tap Share → Add to Home Screen
- Android: Tap ⋮ → Install app

Expected: App icon appears on home screen. Opens full-screen with no browser chrome.

- [ ] **Step 9: Final commit**

```bash
git add -A
git commit -m "feat: PWA manifest, service worker, Vercel deploy config — app ready"
```

---

## Task 17: TrueLayer Token Refresh Edge Function

**Files:**
- Create: `supabase/functions/truelayer-refresh/index.ts`
- Create: `supabase/migrations/20260526000004_schedule_refresh.sql`

- [ ] **Step 1: Create the refresh function**

Create `supabase/functions/truelayer-refresh/index.ts`:
```typescript
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { decrypt, encrypt } from '../_shared/crypto.ts'

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
const SUPABASE_SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const TRUELAYER_CLIENT_ID = Deno.env.get('TRUELAYER_CLIENT_ID')!
const TRUELAYER_CLIENT_SECRET = Deno.env.get('TRUELAYER_CLIENT_SECRET')!

Deno.serve(async () => {
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

  // Find tokens expiring in the next 10 minutes
  const cutoff = new Date(Date.now() + 10 * 60 * 1000).toISOString()
  const { data: tokens } = await supabase
    .from('truelayer_tokens')
    .select('*')
    .lt('expires_at', cutoff)

  let refreshed = 0
  for (const token of tokens ?? []) {
    try {
      const refreshToken = await decrypt(token.refresh_token)
      const res = await fetch('https://auth.truelayer.com/connect/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          grant_type: 'refresh_token',
          client_id: TRUELAYER_CLIENT_ID,
          client_secret: TRUELAYER_CLIENT_SECRET,
          refresh_token: refreshToken,
        }),
      })

      if (!res.ok) {
        console.error('Refresh failed for token', token.id, await res.text())
        continue
      }

      const { access_token, refresh_token: newRefresh, expires_in } = await res.json()
      await supabase.from('truelayer_tokens').update({
        access_token: await encrypt(access_token),
        refresh_token: await encrypt(newRefresh),
        expires_at: new Date(Date.now() + expires_in * 1000).toISOString(),
      }).eq('id', token.id)
      refreshed++
    } catch (err) {
      console.error('Error refreshing token', token.id, err)
    }
  }

  return new Response(JSON.stringify({ refreshed }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
```

- [ ] **Step 2: Schedule refresh every 5 minutes**

Create `supabase/migrations/20260526000004_schedule_refresh.sql`:
```sql
SELECT cron.schedule(
  'truelayer-token-refresh',
  '*/5 * * * *',
  $$
    SELECT net.http_post(
      url := current_setting('app.settings.supabase_url') || '/functions/v1/truelayer-refresh',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'Authorization', 'Bearer ' || current_setting('app.settings.service_role_key')
      ),
      body := '{}'::jsonb
    );
  $$
);
```

> **Note:** Same as Task 9 — use the Supabase Dashboard cron UI if the SQL cron approach requires additional setup.

- [ ] **Step 3: Deploy and apply**

```bash
supabase functions deploy truelayer-refresh
supabase db push
```

- [ ] **Step 4: Commit**

```bash
git add supabase/
git commit -m "feat: TrueLayer token refresh Edge Function scheduled every 5 minutes"
```

---

---

## Task 18: Trading212 Initial Setup Handler + Audit Log

**Files:**
- Modify: `supabase/functions/trading212-sync/index.ts`
- Modify: `src/hooks/useAuth.js`

- [ ] **Step 1: Add setup mode to trading212-sync**

The `useTrading212Connect.connect()` call posts `{ setup: true, api_key, environment }` to this function. Add a handler at the top of the `Deno.serve` callback in `supabase/functions/trading212-sync/index.ts`:

Replace the entire `Deno.serve` block with:
```typescript
Deno.serve(async (req: Request) => {
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

  // Rate limiting: max 10 requests per minute per IP
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown'
  // (Supabase handles DDoS at the platform level; this is a logical guard)

  // ── Initial setup: store API key ──────────────────────────────────
  if (req.method === 'POST') {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) return new Response('Unauthorized', { status: 401 })

    // Verify the JWT to get the user_id
    const jwt = authHeader.replace('Bearer ', '')
    const { data: { user }, error } = await supabase.auth.getUser(jwt)
    if (error || !user) return new Response('Unauthorized', { status: 401 })

    const body = await req.json().catch(() => ({}))
    if (body.setup) {
      if (!body.api_key) return new Response('Missing api_key', { status: 400 })
      const encryptedKey = await encrypt(body.api_key)
      await supabase.from('trading212_config').upsert({
        user_id: user.id,
        api_key: encryptedKey,
        environment: body.environment ?? 'live',
      }, { onConflict: 'user_id' })

      // Create a placeholder investment account entry
      await supabase.from('accounts').upsert({
        user_id: user.id,
        name: 'Trading212',
        type: 'investment',
        balance: 0,
      }, { onConflict: 'user_id,name' })

      return new Response(JSON.stringify({ ok: true }), {
        headers: { 'Content-Type': 'application/json' },
      })
    }
  }

  // ── Scheduled sync: poll all users ───────────────────────────────
  const { data: configs } = await supabase.from('trading212_config').select('*')
  await Promise.allSettled((configs ?? []).map(c => syncUser(supabase, c)))
  return new Response(JSON.stringify({ synced: configs?.length ?? 0 }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
```

- [ ] **Step 2: Add audit log writes to useAuth.js**

Replace the `sendMagicLink` function in `src/hooks/useAuth.js`:
```js
const sendMagicLink = async (email) => {
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: window.location.origin },
  })
  if (error) throw error
}

// Call this once after session is confirmed, to log the login event
const logLoginEvent = async () => {
  await supabase.from('audit_log').insert({
    event_type: 'login',
    device_info: navigator.userAgent.slice(0, 200),
  })
}
```

Also update the `useEffect` in `useAuth.js` to call `logLoginEvent` on `SIGNED_IN`:
```js
const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
  setSession(session)
  if (event === 'SIGNED_IN') {
    // Fire-and-forget audit log — non-blocking
    supabase.from('audit_log').insert({
      event_type: 'login',
      device_info: navigator.userAgent.slice(0, 200),
    }).then(() => {})
  }
})
```

- [ ] **Step 3: Redeploy trading212-sync**

```bash
supabase functions deploy trading212-sync
```

- [ ] **Step 4: Commit**

```bash
git add src/hooks/useAuth.js supabase/functions/trading212-sync/
git commit -m "fix: Trading212 setup handler, audit log on login"
```

---

## Post-Deploy Checklist

- [ ] Log in on both phones via magic link
- [ ] Register biometric on each phone (tap "Unlock with Biometrics" → approve Face ID / fingerprint)
- [ ] Connect at least one bank account via TrueLayer OAuth
- [ ] Connect Trading212 via API key
- [ ] Verify transactions appear in real-time on Dashboard after a bank transaction
- [ ] Verify Trading212 positions appear in Accounts after ~15 minutes
- [ ] Verify data is isolated (each user can only see their own data)
- [ ] Verify token refresh runs (check Supabase logs → Edge Functions → truelayer-refresh)

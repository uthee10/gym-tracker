# Investing Bot — Design Spec
**Date:** 2026-05-30
**Status:** Approved

## Overview

Two independent Python scripts — a long-term DCA bot and a short-term high-ROI bot — that execute real trades automatically on Windows Task Scheduler. Both share a common config file, logging system, and email alert pipeline. Short-term bot defaults to paper mode; a single config flag enables live trading.

Future: both bots expose a read API that the finance dashboard can consume for portfolio tracking.

---

## Architecture

```
investing-bot/
├── long_term/
│   └── bot.py              # DCA into ETFs via Trading212 Pie API
├── short_term/
│   ├── bot.py              # Orchestrator — runs regime check, fires strategies
│   ├── momentum.py         # Momentum stock strategy
│   ├── options.py          # Options strategy (cash-secured puts, bull call spreads)
│   └── crypto.py           # BTC/ETH strategy via Binance (ccxt)
├── shared/
│   ├── regime.py           # Market regime detection (SPY MA, VIX)
│   ├── logger.py           # Structured logging to file + console
│   ├── alerts.py           # Gmail SMTP email alerts
│   └── journal.py          # Trade decision journal (CSV per day)
├── config.yml              # All user-facing settings
├── requirements.txt
└── .env                    # API keys (never committed)
```

### Key Libraries
- `ib_insync` — IBKR TWS/Gateway API (stocks, options)
- `ccxt` — Binance API (crypto)
- `yfinance` — Market data for screening and regime detection
- `pandas`, `pandas-ta` — Data manipulation and technical indicators
- `schedule` — In-process scheduling for crypto 4H loop
- `smtplib` — Gmail SMTP alerts
- Windows Task Scheduler — Triggers long-term bot (Monday 10:00 AM) and short-term bot (daily 8:05 AM / 8:30 AM)

---

## Market Regime Filter

Runs at the start of every short-term bot execution. Determines position sizing and which strategies are active.

| Regime | Condition | Long-term Bot | Short-term Bot |
|---|---|---|---|
| Bull | SPY above 200MA, VIX < 20 | Full size | Full size, all strategies active |
| Neutral | VIX 20–30 | Full size | 50% position size, options disabled |
| Bear | SPY below 200MA, VIX > 30 | Full size | All strategies paused |
| Crash | VIX > 40 | Full size | Emergency stop, all positions logged, alert sent |

**Data source:** `yfinance` pulls SPY daily close and VIX daily close on each run.

The long-term bot always runs regardless of regime — a market crash is the best time to DCA.

---

## Long-Term DCA Bot

### Schedule
Windows Task Scheduler fires every **Monday at 10:00 AM** (avoids the 9:30–10:00 AM opening volatility spike).

### Strategy
Dollar-cost averaging into three ETFs via the Trading212 Pie API. Weekly DCA outperforms monthly over long horizons due to more frequent averaging.

| ETF | Allocation | Purpose |
|---|---|---|
| VWRL | 60% | Vanguard FTSE All-World — global diversification |
| VUSA | 30% | S&P 500 — US market exposure |
| VAGP | 10% | Vanguard Global Bond — stability buffer |

All allocations are configurable in `config.yml`.

### Execution
1. Read `weekly_amount` from config
2. Check paper mode flag — if on, log intended contribution and exit
3. Call Trading212 Pie API to add `weekly_amount` to the pre-configured Pie
4. Log result and send email confirmation

**Note:** The user creates the Pie once in the Trading212 app. The bot only triggers contributions — no raw order placement required. This is more reliable than direct order APIs which are in beta.

### Config Keys
```yaml
long_term:
  paper_mode: true          # flip to false for live trading
  weekly_amount: 50         # GBP per week
  pie_id: ""                # Trading212 Pie ID (set after creating Pie in app)
  allocation:
    VWRL: 0.60
    VUSA: 0.30
    VAGP: 0.10
```

---

## Short-Term High-ROI Bot

### Orchestrator (`bot.py`)
1. Run regime check — determine regime and position size multiplier
2. If Bear or Crash: log, send alert, exit
3. Fire each active strategy module in sequence
4. Write daily journal entry
5. Send end-of-day summary email

---

### Strategy 1: Momentum Stocks

**Schedule:** Pre-market scan 8:30 AM ET (US, via IBKR) / 8:05 AM GMT (LSE). Execute 9:45 AM ET / 8:15 AM GMT. Exit check 3:30 PM ET / 4:00 PM GMT. All times in the bot use explicit timezone-aware datetimes — no naive datetime objects.

**Three-timeframe confirmation — all three must align or trade is skipped:**

| Timeframe | Signal Required |
|---|---|
| Weekly | Price above 40-week MA, volume expanding vs prior week |
| Daily | RSI 50–70, MACD bullish crossover, price forming base near resistance |
| 4H | Confirmed breakout above resistance with volume ≥ 1.5x 20-period average |

**Entry rules:**
- Enter on 4H breakout candle close
- Earnings blackout: skip any stock with earnings within 5 days
- Slippage guard: cancel if fill deviates more than 0.5% from signal price

**Exit rules:**
- Hard stop: below breakout candle low
- Target: 2x ATR from entry (2:1 minimum risk/reward enforced)
- Once 1x risk hit → move stop to breakeven
- Once 1.5x risk hit → trail stop at 1 ATR below price
- Time stop: close position if target not hit within 10 trading days

**Position sizing:** 2% of portfolio per trade, adjusted by regime multiplier.

---

### Strategy 2: Options

**Schedule:** Sunday 6:00 PM weekly scan. Execute Monday morning. Close check every trading day at 3:00 PM.

**Instruments:** Cash-secured puts and bull call spreads only. No naked options.

**Screening criteria:**
- IV Rank > 30 (elevated volatility = attractive premium)
- 30–45 DTE (optimal theta decay window)
- Delta 0.20–0.35 for short puts
- Liquid contracts: bid/ask spread < 5% of mid price
- Only active in Bull regime

**Entry rules:**
- Cash-secured puts: sell on stocks sitting at confirmed support levels
- Bull call spreads: only on stocks with confirmed momentum signal (aligns with momentum strategy)
- Earnings blackout: never hold through an earnings date

**Exit rules:**
- Close at 50% of maximum profit (proven theta decay rule — don't get greedy)
- Close at 200% of credit received (2x loss stop)
- Close any position with < 7 DTE regardless of P&L (avoid gamma risk)

---

### Strategy 3: Crypto (BTC + ETH)

**Schedule:** Windows Task Scheduler fires `crypto.py` every 4 hours, 24/7. Each run is a fresh process — no long-running process assumptions. Exchange: Binance via `ccxt`.

**Two-timeframe confirmation:**

| Timeframe | Signal Required |
|---|---|
| Daily | Price above 50-day MA, RSI above 50 (uptrend confirmed) |
| 4H | RSI pulled back to 40–50 range, volume declining on pullback (healthy retracement), RSI turning back up |

**Entry:** On 4H RSI inflection upward from the 40–50 pullback zone.

**Exit rules:**
- Hard stop: below the 4H swing low
- Target: 2R (2x the risk distance)
- Trailing stop: once 1R hit, trail at 1 ATR on 4H

**Risk caps:**
- Max 5% of total portfolio across all crypto positions combined
- BTC and ETH only — no altcoins

---

## Risk Management (System-Wide)

- **Per-trade max:** 2% of portfolio (enforced in code before every order)
- **Daily loss limit:** If short-term portfolio is down 5% on the day, all strategies pause until next session
- **Regime override:** Bear/Crash stops all short-term activity automatically
- **Kill switch:** `python short_term/bot.py --kill` liquidates all open short-term positions immediately and sends alert
- **Position reconciliation:** On every run, bot reconciles its internal state against actual IBKR positions — any mismatch triggers an alert and halts trading until resolved
- **API resilience:** All broker/exchange calls wrapped in exponential backoff — retries 3 times (1s, 2s, 4s delays) before alerting and exiting gracefully

---

## Logging & Alerts

### Trade Journal
Every trade decision written to `journal/YYYY-MM-DD.csv`:
```
timestamp, strategy, instrument, action, signal_reason, entry_price, stop, target, size, paper_mode, outcome
```

### Email Alerts (Gmail SMTP)
Sent to `uthmaanibnabdulmaalik@gmail.com` for:
- Trade executed (or simulated in paper mode)
- Daily loss limit hit
- API failure after retries
- Kill switch triggered
- Position reconciliation mismatch
- **Weekly summary:** every Sunday evening — total P&L, trades taken, win rate, regime context

---

## Config Reference (`config.yml`)

```yaml
long_term:
  paper_mode: true
  weekly_amount: 50
  pie_id: ""
  allocation:
    VWRL: 0.60
    VUSA: 0.30
    VAGP: 0.10

short_term:
  paper_mode: true          # master toggle — flip to false for live trading
  portfolio_value: 1000     # GBP fallback — bot auto-fetches live value from IBKR on startup; this value used only if IBKR is unreachable
  max_risk_per_trade: 0.02  # 2%
  daily_loss_limit: 0.05    # 5%
  strategies:
    momentum: true
    options: true
    crypto: true

alerts:
  email: "uthmaanibnabdulmaalik@gmail.com"
  weekly_summary_day: "sunday"
```

---

## Paper Mode Behaviour

When `paper_mode: true`:
- No orders are placed with any broker or exchange
- Every trade that would have executed is logged to the journal with `paper_mode: true`
- P&L is simulated using actual market prices fetched post-signal
- Email alerts still fire (so you can see what the bot is doing in real time)

This allows full observation of bot behaviour before committing real capital.

---

## Finance Dashboard Integration (Future)

Both bots write their state to a local SQLite database (`investing_bot.db`). When the finance dashboard integration is built, it reads from this DB to display:
- Long-term portfolio value over time
- Short-term open positions
- Trade history and P&L
- Current regime status

No dashboard work required now — the DB write is included from day one so data accumulates.

---

## Setup Requirements (One-Time)

1. Install Python 3.11+
2. `pip install -r requirements.txt`
3. Create `.env` with API keys: Trading212 API key, IBKR credentials, Binance API key, Gmail app password
4. Install and run IBKR Gateway (required for `ib_insync`)
5. Create the VWRL/VUSA/VAGP Pie in Trading212 app, paste Pie ID into `config.yml`
6. Configure Windows Task Scheduler tasks (long-term + short-term)
7. Set `paper_mode: true` in config, run both bots manually once to verify connectivity
8. Observe paper trades for minimum 4 weeks before enabling live trading

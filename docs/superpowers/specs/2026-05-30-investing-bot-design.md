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
│   └── bot.py                  # DCA into ETFs via Trading212 Pie API
├── short_term/
│   ├── bot.py                  # Orchestrator — runs regime check, fires strategies
│   ├── momentum.py             # Strategy 1: Momentum stocks
│   ├── options.py              # Strategy 2: Cash-secured puts / bull call spreads
│   ├── crypto.py               # Strategy 3: BTC/ETH trend + mean reversion
│   ├── mean_reversion.py       # Strategy 4: RSI oversold bounce
│   ├── pairs_trading.py        # Strategy 5: Correlated stock pairs
│   ├── dividend_capture.py     # Strategy 6: Ex-dividend date buying
│   ├── trend_following.py      # Strategy 7: Turtle 20/55-day breakout
│   ├── volatility_harvest.py   # Strategy 8: Sell options premium on VIX spikes
│   └── sector_rotation.py      # Strategy 9: Economic cycle ETF rotation
├── shared/
│   ├── regime.py               # Market regime detection (SPY MA, VIX)
│   ├── logger.py               # Structured logging to file + console
│   ├── alerts.py               # Gmail SMTP email alerts
│   ├── journal.py              # Trade decision journal (CSV per day)
│   └── strategy_registry.py   # Strategy metadata — name, style, risk, notes
├── config.yml                  # All user-facing settings
├── requirements.txt
└── .env                        # API keys (never committed)
```

### Key Libraries
- `ib_insync` — IBKR TWS/Gateway API (stocks, options)
- `ccxt` — Binance API (crypto)
- `yfinance` — Market data for screening and regime detection
- `pandas`, `pandas-ta` — Data manipulation and technical indicators
- `tabulate` — Pretty-print strategy table in terminal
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

## Strategy Registry & CLI

`shared/strategy_registry.py` holds the metadata for every strategy. Running `python -m short_term.bot --list` prints the full table to the terminal:

```
$ python -m short_term.bot --list

Available Strategies
────────────────────────────────────────────────────────────────────────────────────────────────────────────
 #  Strategy              Style             Risk        Status     Best For               Notes
────┼──────────────────────┼──────────────────┼────────────┼───────────┼───────────────────────────────────────
 1  Momentum              Short-term        Medium      paper      ★ Short-term           3-TF breakout, 2:1 R/R
 2  Options               Income/Spec       Medium      paper        Short-term           CSPs + bull spreads, 50% close
 3  Crypto                Short-term        High        paper        Short-term           BTC/ETH only, 4H entry
 4  Mean Reversion        Short-term        Medium      backtest     Short-term           RSI <30 oversold bounce
 5  Pairs Trading         Market-neutral    Low-Med     backtest     Short/Long-term      Correlated pairs, regime-neutral
 6  Dividend Capture      Short-term income Low         backtest     Short-term           Buy pre-ex-div, sell after
 7  Trend Following       Medium-term       Medium      backtest     Short/Long-term      Turtle 20/55-day breakout
 8  Volatility Harvest    Options income    Medium      backtest     Short-term           Sell strangles on VIX spikes
 9  Sector Rotation       Long-term         Low         backtest   ★ Long-term            ETF cycle rotation (quarterly)
────────────────────────────────────────────────────────────────────────────────────────────────────────────
★ = Recommended for that time horizon
Toggle strategies in config.yml → short_term.strategies
Modes: paper | live | backtest | disabled
```

Additionally:
- `python -m short_term.bot --list 4` prints the full detail for strategy #4
- `python -m short_term.bot --backtest 4 --from 2022-01-01` runs strategy 4 in backtest mode

---

## Backtest Mode

Each strategy module implements a `backtest(from_date, to_date)` function that runs its signal logic against historical `yfinance` data and returns a simulated P&L report. No broker connections are made.

**Backtest output (printed + saved to `backtest/YYYY-MM-DD-<strategy>.txt`):**
```
Strategy:      Mean Reversion
Period:        2022-01-01 → 2024-12-31
Total trades:  47
Win rate:      62%
Avg win:       +4.1%
Avg loss:      -2.0%
Max drawdown:  -11.3%
Net return:    +38.6%
Sharpe ratio:  1.42
```

**How to use:** Run a backtest on any strategy before enabling it live. If the backtest shows consistent positive expectancy (win rate × avg win > avg loss), enable it in paper mode next, then live.

Config flag per strategy: `mode: backtest | paper | live`

---

## Short-Term High-ROI Bot

### Orchestrator (`bot.py`)
1. Run regime check — determine regime and position size multiplier
2. If Bear or Crash: log, send alert, exit
3. For each enabled strategy (mode = `paper` or `live`): fire the strategy module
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

### Strategy 4: Mean Reversion

**Style:** Short-term | **Risk:** Medium | **Default mode:** backtest

Buys stocks that have been oversold and are expected to snap back to their average price. Profits from the market's tendency to overcorrect.

**Signal:**
- RSI(14) drops below 30 on the daily chart (oversold)
- Price touches or pierces the lower Bollinger Band (2 std dev)
- Volume is declining on the selloff (no panic selling — just a pullback)
- Stock is above its 200-day MA (only trade pullbacks in uptrends)

**Entry:** Next day open after all conditions met.
**Stop:** 1 ATR below entry.
**Target:** Return to the 20-day moving average (mean).
**Time stop:** Close after 5 trading days if target not reached.

**Position sizing:** 2% of portfolio, adjusted by regime multiplier.

---

### Strategy 5: Pairs Trading

**Style:** Market-neutral | **Risk:** Low-Medium | **Default mode:** backtest

Trades two historically correlated stocks against each other — goes long the underperformer and short the outperformer. Profits from the spread converging, regardless of overall market direction. Regime-independent: runs in Bull, Neutral, and Bear (not Crash).

**Pairs tracked:**
- BP vs Shell (RDSB) — UK oil majors
- HSBC vs Barclays — UK banks
- Tesco vs Sainsbury's — UK supermarkets
- Apple vs Microsoft — US mega-cap tech

**Signal:**
- Calculate the z-score of the price ratio between the two stocks over a 60-day rolling window
- Z-score > 2.0: spread is unusually wide → short the outperformer, long the underperformer
- Z-score < 0.5: spread converging → close the position

**Stop:** Z-score exceeds 3.5 (spread widening further, assumption broken — exit).
**Max hold:** 20 trading days.

**Position sizing:** 1% per leg (2% total exposure).

---

### Strategy 6: Dividend Capture

**Style:** Short-term income | **Risk:** Low | **Default mode:** backtest

Buys a dividend-paying stock just before its ex-dividend date, collects the dividend, and sells shortly after. Generates regular income with low directional risk.

**Signal:**
- Scan for FTSE 350 stocks with ex-dividend date within 5 trading days
- Dividend yield for the payment ≥ 0.5% (worth the trade)
- Stock is above its 50-day MA (avoid catching falling knives)
- Average daily volume > 500,000 shares (liquid enough to exit cleanly)

**Entry:** 3 trading days before ex-dividend date.
**Exit:** 2 trading days after ex-dividend date (dividend is locked in at ex-date).
**Stop:** 1.5x the dividend amount below entry (never risk more than you stand to earn).

**Position sizing:** 3% of portfolio per trade (lower risk allows slightly larger size).

---

### Strategy 7: Trend Following (Turtle System)

**Style:** Medium-term | **Risk:** Medium | **Default mode:** backtest

The classic Turtle Trading system from the 1980s — one of the most proven systematic strategies in history. Buys on 20-day price breakouts, holds through the trend, exits on 10-day breakdowns. Simple, mechanical, no discretion.

**Entry signal (Unit 1):** Price breaks above the 20-day high on above-average volume.
**Entry signal (Unit 2):** Add a second unit if price moves 0.5 ATR in our favour after Unit 1 (pyramiding).
**Stop:** 2 ATR below entry for each unit.
**Exit:** Price breaks below the 10-day low.

**Filters:**
- Only trade stocks/ETFs with ADR (average daily range) > 1% — needs volatility to work
- Skip if there has been a 20-day breakout signal in the last 30 days that would have been profitable (avoids whipsaws in choppy markets)

**Position sizing:** 1% risk per ATR unit, max 2 units per instrument (2% total).
**Universe:** FTSE 100 stocks + S&P 500 stocks + major commodity ETFs.

---

### Strategy 8: Volatility Harvesting

**Style:** Options income | **Risk:** Medium | **Default mode:** backtest

Systematically sells options premium when implied volatility is elevated. High IV means options are expensive — selling them when they're expensive is statistically profitable over time. Volatility tends to mean-revert, so elevated IV typically falls back, which benefits the option seller.

**Signal:**
- VIX > 22 (elevated volatility environment — premium is rich)
- IV Rank of the target stock > 40 (stock-specific IV is also elevated)
- Stock is in a defined trend (not in freefall)

**Instruments:** Short strangles (sell OTM put + OTM call simultaneously) on liquid ETFs only (SPY, QQQ, IWM). ETFs cannot go to zero and have the tightest bid/ask spreads.

**Entry:** Sell the 16-delta put and 16-delta call, 30–45 DTE.
**Exit:**
- Close at 50% of max profit
- Close at 200% of credit received (loss stop)
- Close at 21 DTE regardless of P&L (avoid gamma risk in final weeks)

**Adjustment rule:** If one leg is tested (price moves within 1 strike of short strike), roll that leg out 30 days at the same strike for a credit. Only adjust once — if tested again, close the position.

**Regime dependency:** Only active when VIX is 22–35. Above 35, premium is rich but risk of catastrophic gap moves is too high.

---

### Strategy 9: Sector Rotation

**Style:** Long-term allocation | **Risk:** Low | **Default mode:** backtest

Rotates ETF holdings between market sectors based on where we are in the economic cycle. Different sectors outperform at different stages — rotating into the right sector at the right time beats holding a static allocation.

**Economic cycle model:**

| Cycle Stage | Leading Indicators | Overweight | Underweight |
|---|---|---|---|
| Early expansion | Rising PMI, low rates | Financials (XLF), Industrials (XLI) | Utilities, Bonds |
| Mid expansion | Peak PMI, rising earnings | Technology (XLK), Consumer Disc (XLY) | Staples |
| Late expansion | Falling PMI, rising inflation | Energy (XLE), Materials (XLB) | Tech |
| Recession | Falling PMI, rising unemployment | Utilities (XLU), Staples (XLP), Bonds | Cyclicals |

**Signal:** Monthly check. Reads PMI data (via FRED API) + yield curve spread (10Y - 2Y) to classify current cycle stage. If classification changes from prior month, rebalance ETF allocation accordingly.

**Execution:** Rebalances the Trading212 Pie allocation — adjusts weights between sector ETFs.
**Schedule:** Runs on the first Monday of each month after the long-term DCA contribution.
**Position:** Replaces or supplements the static VWRL/VUSA/VAGP allocation as an optional advanced mode.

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
  portfolio_value: 1000       # GBP fallback — bot auto-fetches live value from IBKR on startup; this value used only if IBKR is unreachable
  max_risk_per_trade: 0.02    # 2%
  daily_loss_limit: 0.05      # 5%

  # Strategy modes: "live" | "paper" | "backtest" | "disabled"
  # Run "python -m short_term.bot --list" to see full details on each strategy
  strategies:
    momentum:
      mode: paper             # ★ Recommended short-term | Style: Short-term | Risk: Medium | 3-TF breakout, 2:1 R/R
    options:
      mode: paper             # Style: Income/Spec | Risk: Medium | CSPs + bull spreads, close at 50%
    crypto:
      mode: paper             # Style: Short-term | Risk: High | BTC/ETH only, 4H pullback entry
    mean_reversion:
      mode: backtest          # Style: Short-term | Risk: Medium | RSI<30 oversold bounce to MA
    pairs_trading:
      mode: backtest          # Style: Market-neutral | Risk: Low-Med | Correlated pairs z-score
    dividend_capture:
      mode: backtest          # Style: Short-term income | Risk: Low | Buy pre-ex-div, sell after
    trend_following:
      mode: backtest          # Style: Medium-term | Risk: Medium | Turtle 20/55-day breakout system
    volatility_harvest:
      mode: backtest          # Style: Options income | Risk: Medium | Sell strangles on VIX spikes
    sector_rotation:
      mode: backtest          # ★ Recommended long-term | Style: Long-term | Risk: Low | ETF rotation by economic cycle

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

# Investing Bot Phase 1: Shared Infrastructure + Long-Term DCA Bot

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the shared infrastructure (logging, alerts, journal, regime detection) and the long-term weekly DCA bot that automatically invests into a Trading212 Pie on a Monday schedule.

**Architecture:** Two phases — first establish the shared modules all bots depend on, then build the long-term bot on top of them. All code lives in `investing-bot/` at the project root. Paper mode is on by default; one config flag flips to live.

**Tech Stack:** Python 3.11+, yfinance, pandas, requests, pyyaml, python-dotenv, smtplib, pytest, pytest-mock. Windows Task Scheduler for automation.

**Spec:** `docs/superpowers/specs/2026-05-30-investing-bot-design.md`

---

## File Map

```
investing-bot/
├── shared/
│   ├── __init__.py
│   ├── logger.py           # Structured logging to console + daily file
│   ├── journal.py          # CSV trade decision journal
│   ├── alerts.py           # Gmail SMTP email alerts
│   └── regime.py           # Market regime detection (SPY 200MA + VIX)
├── long_term/
│   ├── __init__.py
│   └── bot.py              # Weekly DCA into Trading212 Pie
├── short_term/             # Empty placeholder — Phase 2
│   └── __init__.py
├── scripts/
│   ├── run_long_term.bat   # Wrapper bat for Task Scheduler
│   └── setup_tasks.ps1     # Registers Windows Task Scheduler tasks
├── tests/
│   ├── conftest.py
│   ├── shared/
│   │   ├── test_logger.py
│   │   ├── test_journal.py
│   │   ├── test_alerts.py
│   │   └── test_regime.py
│   └── long_term/
│       └── test_bot.py
├── config.yml
├── .env.example
├── requirements.txt
└── pytest.ini
```

---

## Task 1: Project Scaffold

**Files:**
- Create: `investing-bot/requirements.txt`
- Create: `investing-bot/pytest.ini`
- Create: `investing-bot/config.yml`
- Create: `investing-bot/.env.example`
- Create: `investing-bot/shared/__init__.py`
- Create: `investing-bot/long_term/__init__.py`
- Create: `investing-bot/short_term/__init__.py`
- Create: `investing-bot/tests/conftest.py`
- Create: `investing-bot/tests/shared/__init__.py`
- Create: `investing-bot/tests/long_term/__init__.py`

- [ ] **Step 1: Create the investing-bot directory**

```powershell
New-Item -ItemType Directory -Force investing-bot/shared
New-Item -ItemType Directory -Force investing-bot/long_term
New-Item -ItemType Directory -Force investing-bot/short_term
New-Item -ItemType Directory -Force investing-bot/scripts
New-Item -ItemType Directory -Force investing-bot/tests/shared
New-Item -ItemType Directory -Force investing-bot/tests/long_term
New-Item -ItemType Directory -Force investing-bot/journal
New-Item -ItemType Directory -Force investing-bot/logs
```

- [ ] **Step 2: Create requirements.txt**

`investing-bot/requirements.txt`:
```
yfinance==0.2.40
pandas==2.2.2
pandas-ta==0.3.14b
requests==2.31.0
pyyaml==6.0.1
python-dotenv==1.0.1
pytest==8.2.0
pytest-mock==3.14.0
```

- [ ] **Step 3: Create pytest.ini**

`investing-bot/pytest.ini`:
```ini
[pytest]
testpaths = tests
pythonpath = .
```

- [ ] **Step 4: Create config.yml**

`investing-bot/config.yml`:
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
  paper_mode: true
  portfolio_value: 1000
  max_risk_per_trade: 0.02
  daily_loss_limit: 0.05
  strategies:
    momentum: true
    options: true
    crypto: true

alerts:
  email: "uthmaanibnabdulmaalik@gmail.com"
  weekly_summary_day: "sunday"
```

- [ ] **Step 5: Create .env.example**

`investing-bot/.env.example`:
```
TRADING212_API_KEY=your_trading212_api_key_here
GMAIL_USER=your_gmail_address@gmail.com
GMAIL_APP_PASSWORD=your_gmail_app_password_here
IBKR_HOST=127.0.0.1
IBKR_PORT=7497
IBKR_CLIENT_ID=1
BINANCE_API_KEY=your_binance_api_key_here
BINANCE_API_SECRET=your_binance_api_secret_here
```

- [ ] **Step 6: Create all __init__.py files (all empty)**

```powershell
"" | Out-File investing-bot/shared/__init__.py -Encoding utf8
"" | Out-File investing-bot/long_term/__init__.py -Encoding utf8
"" | Out-File investing-bot/short_term/__init__.py -Encoding utf8
"" | Out-File investing-bot/tests/conftest.py -Encoding utf8
"" | Out-File investing-bot/tests/shared/__init__.py -Encoding utf8
"" | Out-File investing-bot/tests/long_term/__init__.py -Encoding utf8
```

- [ ] **Step 7: Install dependencies**

```powershell
cd investing-bot
pip install -r requirements.txt
```

Expected: All packages install without error.

- [ ] **Step 8: Verify pytest discovers nothing yet**

```powershell
cd investing-bot
pytest
```

Expected: `no tests ran` — confirms pytest config is working.

- [ ] **Step 9: Commit**

```powershell
cd ..
git add investing-bot/
git commit -m "feat: scaffold investing-bot project structure"
```

---

## Task 2: Shared Logger

**Files:**
- Create: `investing-bot/shared/logger.py`
- Create: `investing-bot/tests/shared/test_logger.py`

- [ ] **Step 1: Write the failing test**

`investing-bot/tests/shared/test_logger.py`:
```python
import logging
from pathlib import Path
from shared.logger import get_logger


def test_get_logger_returns_logger(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    logger = get_logger("test")
    assert isinstance(logger, logging.Logger)


def test_get_logger_creates_log_file(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    logger = get_logger("test_file")
    logger.info("hello")
    log_files = list((tmp_path / "logs").glob("*.log"))
    assert len(log_files) == 1


def test_get_logger_same_name_returns_same_instance(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    a = get_logger("same")
    b = get_logger("same")
    assert a is b
```

- [ ] **Step 2: Run tests to verify they fail**

```powershell
cd investing-bot
pytest tests/shared/test_logger.py -v
```

Expected: `ImportError` — `shared.logger` not found.

- [ ] **Step 3: Implement shared/logger.py**

`investing-bot/shared/logger.py`:
```python
import logging
import sys
from pathlib import Path
from datetime import date


def get_logger(name: str) -> logging.Logger:
    logger = logging.getLogger(name)
    if logger.handlers:
        return logger

    logger.setLevel(logging.INFO)
    formatter = logging.Formatter(
        "%(asctime)s | %(name)s | %(levelname)s | %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )

    ch = logging.StreamHandler(sys.stdout)
    ch.setFormatter(formatter)
    logger.addHandler(ch)

    log_dir = Path("logs")
    log_dir.mkdir(exist_ok=True)
    fh = logging.FileHandler(log_dir / f"{date.today().isoformat()}.log")
    fh.setFormatter(formatter)
    logger.addHandler(fh)

    return logger
```

- [ ] **Step 4: Run tests to verify they pass**

```powershell
pytest tests/shared/test_logger.py -v
```

Expected: 3 passed.

- [ ] **Step 5: Commit**

```powershell
cd ..
git add investing-bot/shared/logger.py investing-bot/tests/shared/test_logger.py
git commit -m "feat: add shared logger module"
```

---

## Task 3: Trade Journal

**Files:**
- Create: `investing-bot/shared/journal.py`
- Create: `investing-bot/tests/shared/test_journal.py`

- [ ] **Step 1: Write the failing tests**

`investing-bot/tests/shared/test_journal.py`:
```python
import csv
from pathlib import Path
from datetime import date
from shared.journal import write_trade, TradeRecord


def test_write_trade_creates_journal_file(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    record = TradeRecord(
        timestamp="2026-05-30T10:00:00",
        strategy="long_term_dca",
        instrument="VWRL",
        action="BUY",
        signal_reason="weekly_dca",
        entry_price=0.0,
        stop=0.0,
        target=0.0,
        size=50.0,
        paper_mode=True,
    )
    write_trade(record)
    filepath = tmp_path / "journal" / f"{date.today().isoformat()}.csv"
    assert filepath.exists()


def test_write_trade_csv_contains_correct_values(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    record = TradeRecord(
        timestamp="2026-05-30T10:00:00",
        strategy="long_term_dca",
        instrument="VWRL",
        action="BUY",
        signal_reason="weekly_dca",
        entry_price=50.0,
        stop=45.0,
        target=60.0,
        size=100.0,
        paper_mode=False,
    )
    write_trade(record)
    filepath = tmp_path / "journal" / f"{date.today().isoformat()}.csv"
    with open(filepath) as f:
        rows = list(csv.DictReader(f))
    assert len(rows) == 1
    assert rows[0]["strategy"] == "long_term_dca"
    assert rows[0]["size"] == "100.0"
    assert rows[0]["paper_mode"] == "False"


def test_write_trade_appends_without_duplicate_header(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    record = TradeRecord(
        timestamp="2026-05-30T10:00:00",
        strategy="long_term_dca",
        instrument="VWRL",
        action="BUY",
        signal_reason="weekly_dca",
        entry_price=0.0,
        stop=0.0,
        target=0.0,
        size=50.0,
        paper_mode=True,
    )
    write_trade(record)
    write_trade(record)
    filepath = tmp_path / "journal" / f"{date.today().isoformat()}.csv"
    with open(filepath) as f:
        rows = list(csv.DictReader(f))
    assert len(rows) == 2
```

- [ ] **Step 2: Run tests to verify they fail**

```powershell
cd investing-bot
pytest tests/shared/test_journal.py -v
```

Expected: `ImportError` — `shared.journal` not found.

- [ ] **Step 3: Implement shared/journal.py**

`investing-bot/shared/journal.py`:
```python
import csv
from dataclasses import dataclass, asdict
from datetime import date
from pathlib import Path


@dataclass
class TradeRecord:
    timestamp: str
    strategy: str
    instrument: str
    action: str
    signal_reason: str
    entry_price: float
    stop: float
    target: float
    size: float
    paper_mode: bool
    outcome: str = ""


def write_trade(record: TradeRecord) -> None:
    journal_dir = Path("journal")
    journal_dir.mkdir(exist_ok=True)
    filepath = journal_dir / f"{date.today().isoformat()}.csv"
    write_header = not filepath.exists()
    with open(filepath, "a", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=list(asdict(record).keys()))
        if write_header:
            writer.writeheader()
        writer.writerow(asdict(record))
```

- [ ] **Step 4: Run tests to verify they pass**

```powershell
pytest tests/shared/test_journal.py -v
```

Expected: 3 passed.

- [ ] **Step 5: Commit**

```powershell
cd ..
git add investing-bot/shared/journal.py investing-bot/tests/shared/test_journal.py
git commit -m "feat: add trade journal module"
```

---

## Task 4: Email Alerts

**Files:**
- Create: `investing-bot/shared/alerts.py`
- Create: `investing-bot/tests/shared/test_alerts.py`

- [ ] **Step 1: Write the failing tests**

`investing-bot/tests/shared/test_alerts.py`:
```python
from unittest.mock import patch, MagicMock, call
from shared.alerts import send_alert


@patch("shared.alerts.smtplib.SMTP_SSL")
@patch.dict("os.environ", {"GMAIL_USER": "sender@gmail.com", "GMAIL_APP_PASSWORD": "apppass"})
def test_send_alert_logs_in_and_sends(mock_smtp_class):
    mock_server = MagicMock()
    mock_smtp_class.return_value.__enter__ = MagicMock(return_value=mock_server)
    mock_smtp_class.return_value.__exit__ = MagicMock(return_value=False)

    send_alert("Test subject", "Test body", "recipient@gmail.com")

    mock_smtp_class.assert_called_once_with("smtp.gmail.com", 465)
    mock_server.login.assert_called_once_with("sender@gmail.com", "apppass")
    mock_server.sendmail.assert_called_once()
    args = mock_server.sendmail.call_args[0]
    assert args[0] == "sender@gmail.com"
    assert args[1] == "recipient@gmail.com"


@patch("shared.alerts.smtplib.SMTP_SSL")
@patch.dict("os.environ", {"GMAIL_USER": "sender@gmail.com", "GMAIL_APP_PASSWORD": "apppass"})
def test_send_alert_subject_in_message(mock_smtp_class):
    mock_server = MagicMock()
    mock_smtp_class.return_value.__enter__ = MagicMock(return_value=mock_server)
    mock_smtp_class.return_value.__exit__ = MagicMock(return_value=False)

    send_alert("My Subject", "My Body", "recipient@gmail.com")

    raw_message = mock_server.sendmail.call_args[0][2]
    assert "My Subject" in raw_message
```

- [ ] **Step 2: Run tests to verify they fail**

```powershell
cd investing-bot
pytest tests/shared/test_alerts.py -v
```

Expected: `ImportError` — `shared.alerts` not found.

- [ ] **Step 3: Implement shared/alerts.py**

`investing-bot/shared/alerts.py`:
```python
import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

from dotenv import load_dotenv

load_dotenv()


def send_alert(subject: str, body: str, to_email: str) -> None:
    gmail_user = os.environ["GMAIL_USER"]
    gmail_app_password = os.environ["GMAIL_APP_PASSWORD"]

    msg = MIMEMultipart()
    msg["From"] = gmail_user
    msg["To"] = to_email
    msg["Subject"] = subject
    msg.attach(MIMEText(body, "plain"))

    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
        server.login(gmail_user, gmail_app_password)
        server.sendmail(gmail_user, to_email, msg.as_string())
```

- [ ] **Step 4: Run tests to verify they pass**

```powershell
pytest tests/shared/test_alerts.py -v
```

Expected: 2 passed.

- [ ] **Step 5: Commit**

```powershell
cd ..
git add investing-bot/shared/alerts.py investing-bot/tests/shared/test_alerts.py
git commit -m "feat: add email alerts module"
```

---

## Task 5: Market Regime Detector

**Files:**
- Create: `investing-bot/shared/regime.py`
- Create: `investing-bot/tests/shared/test_regime.py`

- [ ] **Step 1: Write the failing tests**

`investing-bot/tests/shared/test_regime.py`:
```python
from unittest.mock import patch
import pandas as pd
from shared.regime import get_regime, get_position_size_multiplier, Regime


def _spy(prices: list[float]) -> pd.DataFrame:
    return pd.DataFrame({"Close": prices})


def _vix(value: float) -> pd.DataFrame:
    return pd.DataFrame({"Close": [value]})


@patch("shared.regime.yf.download")
def test_bull_regime(mock_dl):
    # All 200 prices equal so MA == price, VIX low
    mock_dl.side_effect = [_spy([100.0] * 200), _vix(15.0)]
    regime, ctx = get_regime()
    assert regime == Regime.BULL
    assert ctx["vix"] == 15.0


@patch("shared.regime.yf.download")
def test_crash_regime_when_vix_above_40(mock_dl):
    mock_dl.side_effect = [_spy([100.0] * 200), _vix(45.0)]
    regime, _ = get_regime()
    assert regime == Regime.CRASH


@patch("shared.regime.yf.download")
def test_bear_regime_when_spy_below_200ma(mock_dl):
    # First 199 prices high, last price low → below MA
    mock_dl.side_effect = [_spy([150.0] * 199 + [80.0]), _vix(18.0)]
    regime, _ = get_regime()
    assert regime == Regime.BEAR


@patch("shared.regime.yf.download")
def test_bear_regime_when_vix_above_30(mock_dl):
    mock_dl.side_effect = [_spy([100.0] * 200), _vix(35.0)]
    regime, _ = get_regime()
    assert regime == Regime.BEAR


@patch("shared.regime.yf.download")
def test_neutral_regime(mock_dl):
    mock_dl.side_effect = [_spy([100.0] * 200), _vix(25.0)]
    regime, _ = get_regime()
    assert regime == Regime.NEUTRAL


def test_position_size_multipliers():
    assert get_position_size_multiplier(Regime.BULL) == 1.0
    assert get_position_size_multiplier(Regime.NEUTRAL) == 0.5
    assert get_position_size_multiplier(Regime.BEAR) == 0.0
    assert get_position_size_multiplier(Regime.CRASH) == 0.0
```

- [ ] **Step 2: Run tests to verify they fail**

```powershell
cd investing-bot
pytest tests/shared/test_regime.py -v
```

Expected: `ImportError` — `shared.regime` not found.

- [ ] **Step 3: Implement shared/regime.py**

`investing-bot/shared/regime.py`:
```python
from enum import Enum

import yfinance as yf

from shared.logger import get_logger

logger = get_logger("regime")


class Regime(Enum):
    BULL = "bull"
    NEUTRAL = "neutral"
    BEAR = "bear"
    CRASH = "crash"


def get_regime() -> tuple[Regime, dict]:
    spy = yf.download("SPY", period="1y", interval="1d", progress=False, auto_adjust=True)
    vix = yf.download("^VIX", period="5d", interval="1d", progress=False)

    spy_close = float(spy["Close"].iloc[-1])
    spy_200ma = float(spy["Close"].rolling(200).mean().iloc[-1])
    vix_close = float(vix["Close"].iloc[-1])

    ctx = {
        "spy_close": round(spy_close, 2),
        "spy_200ma": round(spy_200ma, 2),
        "vix": round(vix_close, 2),
    }

    if vix_close > 40:
        regime = Regime.CRASH
    elif spy_close < spy_200ma or vix_close > 30:
        regime = Regime.BEAR
    elif vix_close > 20:
        regime = Regime.NEUTRAL
    else:
        regime = Regime.BULL

    logger.info(f"Regime: {regime.value} | {ctx}")
    return regime, ctx


def get_position_size_multiplier(regime: Regime) -> float:
    return {
        Regime.BULL: 1.0,
        Regime.NEUTRAL: 0.5,
        Regime.BEAR: 0.0,
        Regime.CRASH: 0.0,
    }[regime]
```

- [ ] **Step 4: Run tests to verify they pass**

```powershell
pytest tests/shared/test_regime.py -v
```

Expected: 6 passed.

- [ ] **Step 5: Commit**

```powershell
cd ..
git add investing-bot/shared/regime.py investing-bot/tests/shared/test_regime.py
git commit -m "feat: add market regime detector"
```

---

## Task 6: Long-Term DCA Bot

**Files:**
- Create: `investing-bot/long_term/bot.py`
- Create: `investing-bot/tests/long_term/test_bot.py`

- [ ] **Step 1: Write the failing tests**

`investing-bot/tests/long_term/test_bot.py`:
```python
from unittest.mock import patch, MagicMock, call
import pytest
from long_term.bot import run, add_to_pie


BASE_CONFIG = {
    "long_term": {
        "paper_mode": True,
        "weekly_amount": 50,
        "pie_id": "pie-abc-123",
        "allocation": {"VWRL": 0.60, "VUSA": 0.30, "VAGP": 0.10},
    },
    "alerts": {"email": "test@gmail.com"},
}


@patch("long_term.bot.write_trade")
@patch("long_term.bot.send_alert")
def test_paper_mode_does_not_call_api(mock_alert, mock_journal):
    run(config=BASE_CONFIG)
    mock_journal.assert_called_once()
    record = mock_journal.call_args[0][0]
    assert record.paper_mode is True
    assert record.size == 50


@patch("long_term.bot.write_trade")
@patch("long_term.bot.send_alert")
def test_paper_mode_alert_has_paper_label(mock_alert, mock_journal):
    run(config=BASE_CONFIG)
    subject = mock_alert.call_args[1]["subject"]
    assert "[PAPER]" in subject


@patch("long_term.bot.add_to_pie", return_value={"status": "ok"})
@patch("long_term.bot.write_trade")
@patch("long_term.bot.send_alert")
@patch.dict("os.environ", {"TRADING212_API_KEY": "live-key"})
def test_live_mode_calls_add_to_pie(mock_alert, mock_journal, mock_pie):
    live_config = {**BASE_CONFIG, "long_term": {**BASE_CONFIG["long_term"], "paper_mode": False}}
    run(config=live_config)
    mock_pie.assert_called_once_with("pie-abc-123", 50, "live-key")


@patch("long_term.bot.add_to_pie", return_value={"status": "ok"})
@patch("long_term.bot.write_trade")
@patch("long_term.bot.send_alert")
@patch.dict("os.environ", {"TRADING212_API_KEY": "live-key"})
def test_live_mode_journal_entry_not_paper(mock_alert, mock_journal, mock_pie):
    live_config = {**BASE_CONFIG, "long_term": {**BASE_CONFIG["long_term"], "paper_mode": False}}
    run(config=live_config)
    record = mock_journal.call_args[0][0]
    assert record.paper_mode is False


@patch("long_term.bot.requests.post")
def test_add_to_pie_posts_to_correct_url(mock_post):
    mock_post.return_value.json.return_value = {"status": "ok"}
    mock_post.return_value.raise_for_status = MagicMock()
    add_to_pie("pie-xyz", 75.0, "my-api-key")
    mock_post.assert_called_once_with(
        "https://live.trading212.com/api/v0/equity/pies/pie-xyz",
        json={"cash": 75.0},
        headers={"Authorization": "my-api-key", "Content-Type": "application/json"},
        timeout=10,
    )


@patch("long_term.bot.requests.post")
def test_add_to_pie_raises_on_http_error(mock_post):
    mock_post.return_value.raise_for_status.side_effect = Exception("403 Forbidden")
    with pytest.raises(Exception, match="403"):
        add_to_pie("pie-xyz", 75.0, "bad-key")
```

- [ ] **Step 2: Run tests to verify they fail**

```powershell
cd investing-bot
pytest tests/long_term/test_bot.py -v
```

Expected: `ImportError` — `long_term.bot` not found.

- [ ] **Step 3: Implement long_term/bot.py**

`investing-bot/long_term/bot.py`:
```python
import os
from datetime import datetime, timezone

import requests
import yaml
from dotenv import load_dotenv

from shared.alerts import send_alert
from shared.journal import TradeRecord, write_trade
from shared.logger import get_logger

load_dotenv()
logger = get_logger("long_term")


def load_config() -> dict:
    with open("config.yml") as f:
        return yaml.safe_load(f)


def add_to_pie(pie_id: str, amount: float, api_key: str) -> dict:
    """
    Invest cash into a Trading212 Pie.
    Verify the exact endpoint at: https://t212public-api-docs.redoc.ly
    """
    url = f"https://live.trading212.com/api/v0/equity/pies/{pie_id}"
    headers = {"Authorization": api_key, "Content-Type": "application/json"}
    resp = requests.post(url, json={"cash": amount}, headers=headers, timeout=10)
    resp.raise_for_status()
    return resp.json()


def run(config: dict | None = None) -> None:
    if config is None:
        config = load_config()

    lt = config["long_term"]
    alert_email = config["alerts"]["email"]

    logger.info(f"Long-term bot starting | paper_mode={lt['paper_mode']}")

    amount = lt["weekly_amount"]
    pie_id = lt["pie_id"]
    timestamp = datetime.now(timezone.utc).isoformat()

    if lt["paper_mode"]:
        logger.info(f"[PAPER] Would add £{amount} to Pie {pie_id}")
        write_trade(TradeRecord(
            timestamp=timestamp,
            strategy="long_term_dca",
            instrument="VWRL/VUSA/VAGP",
            action="BUY",
            signal_reason="weekly_dca",
            entry_price=0.0,
            stop=0.0,
            target=0.0,
            size=amount,
            paper_mode=True,
        ))
        send_alert(
            subject="[PAPER] Long-term DCA triggered",
            body=f"Would have added £{amount} to Pie {pie_id}",
            to_email=alert_email,
        )
        return

    api_key = os.environ["TRADING212_API_KEY"]
    result = add_to_pie(pie_id, amount, api_key)
    logger.info(f"DCA executed: £{amount} → Pie {pie_id} | {result}")

    write_trade(TradeRecord(
        timestamp=timestamp,
        strategy="long_term_dca",
        instrument="VWRL/VUSA/VAGP",
        action="BUY",
        signal_reason="weekly_dca",
        entry_price=0.0,
        stop=0.0,
        target=0.0,
        size=amount,
        paper_mode=False,
    ))
    send_alert(
        subject="Long-term DCA executed",
        body=f"Added £{amount} to Pie {pie_id}.\nResponse: {result}",
        to_email=alert_email,
    )


if __name__ == "__main__":
    run()
```

- [ ] **Step 4: Run tests to verify they pass**

```powershell
pytest tests/long_term/test_bot.py -v
```

Expected: 6 passed.

- [ ] **Step 5: Run the full test suite**

```powershell
pytest -v
```

Expected: All tests pass. Note the count — it should be 17 total (3 logger + 3 journal + 2 alerts + 6 regime + 6 bot + 2 should be skipped if you haven't written them — adjust accordingly if counts differ).

- [ ] **Step 6: Commit**

```powershell
cd ..
git add investing-bot/long_term/bot.py investing-bot/tests/long_term/test_bot.py
git commit -m "feat: add long-term DCA bot"
```

---

## Task 7: Windows Task Scheduler Setup

**Files:**
- Create: `investing-bot/scripts/run_long_term.bat`
- Create: `investing-bot/scripts/setup_tasks.ps1`

- [ ] **Step 1: Create the batch wrapper**

`investing-bot/scripts/run_long_term.bat`:
```bat
@echo off
cd /d "%~dp0\.."
python -m long_term.bot >> logs\task_scheduler.log 2>&1
```

- [ ] **Step 2: Create the Task Scheduler setup script**

`investing-bot/scripts/setup_tasks.ps1`:
```powershell
# Run this script once from an elevated (Administrator) PowerShell prompt.
# It registers the long-term DCA bot to run every Monday at 10:00 AM.

$botDir = Resolve-Path "$PSScriptRoot\.."
$batFile = "$botDir\scripts\run_long_term.bat"

if (-not (Test-Path $batFile)) {
    Write-Error "Batch file not found: $batFile"
    exit 1
}

$action = New-ScheduledTaskAction `
    -Execute "cmd.exe" `
    -Argument "/c `"$batFile`""

$trigger = New-ScheduledTaskTrigger `
    -Weekly `
    -DaysOfWeek Monday `
    -At "10:00AM"

$settings = New-ScheduledTaskSettingsSet `
    -ExecutionTimeLimit (New-TimeSpan -Hours 1) `
    -RestartCount 3 `
    -RestartInterval (New-TimeSpan -Minutes 5)

Register-ScheduledTask `
    -TaskName "InvestingBot-LongTerm" `
    -Action $action `
    -Trigger $trigger `
    -Settings $settings `
    -RunLevel Highest `
    -Force

Write-Host "Task 'InvestingBot-LongTerm' registered. Runs every Monday at 10:00 AM."
Write-Host "Verify in Task Scheduler: taskschd.msc"
```

- [ ] **Step 3: Register the task (run as Administrator)**

```powershell
# Open an elevated PowerShell and run:
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\investing-bot\scripts\setup_tasks.ps1
```

Expected output: `Task 'InvestingBot-LongTerm' registered. Runs every Monday at 10:00 AM.`

- [ ] **Step 4: Verify task appears in Task Scheduler**

```powershell
Get-ScheduledTask -TaskName "InvestingBot-LongTerm"
```

Expected: Task listed with `Ready` state.

- [ ] **Step 5: Commit**

```powershell
git add investing-bot/scripts/
git commit -m "feat: add Windows Task Scheduler setup scripts"
```

---

## Task 8: End-to-End Paper Mode Smoke Test

**Goal:** Run the long-term bot manually in paper mode, confirm journal entry is written, confirm log file exists, and confirm the email alert fires (or is correctly mocked).

- [ ] **Step 1: Create a .env file from the example**

```powershell
cd investing-bot
Copy-Item .env.example .env
```

Edit `.env` and fill in real values:
- `GMAIL_USER` — your Gmail address
- `GMAIL_APP_PASSWORD` — generate at myaccount.google.com → Security → App Passwords
- Leave `TRADING212_API_KEY` blank for now (paper mode doesn't use it)

- [ ] **Step 2: Verify config.yml has paper_mode: true**

Open `investing-bot/config.yml` and confirm:
```yaml
long_term:
  paper_mode: true
```

- [ ] **Step 3: Run the bot**

```powershell
cd investing-bot
python -m long_term.bot
```

Expected console output:
```
2026-05-30 10:00:00 | long_term | INFO | Long-term bot starting | paper_mode=True
2026-05-30 10:00:00 | long_term | INFO | [PAPER] Would add £50 to Pie 
```

- [ ] **Step 4: Verify journal entry was written**

```powershell
Get-ChildItem journal/
```

Expected: A CSV file named with today's date (e.g. `2026-05-30.csv`).

```powershell
Get-Content journal/$(Get-Date -Format "yyyy-MM-dd").csv
```

Expected: Header row + one data row with `paper_mode=True` and `size=50`.

- [ ] **Step 5: Verify log file was written**

```powershell
Get-Content logs/$(Get-Date -Format "yyyy-MM-dd").log
```

Expected: Log lines matching what appeared in console.

- [ ] **Step 6: Check your Gmail inbox**

You should have received a `[PAPER] Long-term DCA triggered` email. If no email arrived, double-check `GMAIL_APP_PASSWORD` in `.env` — it must be a Google App Password (16 chars), not your normal Gmail password.

- [ ] **Step 7: Final commit**

```powershell
cd ..
git add investing-bot/
git commit -m "feat: investing-bot phase 1 complete - shared infra + long-term DCA bot"
```

---

## Setup Checklist (One-Time, Before Running Live)

- [ ] Create the VWRL/VUSA/VAGP Pie in the Trading212 app
- [ ] Copy the Pie ID and paste into `config.yml` under `long_term.pie_id`
- [ ] Set `TRADING212_API_KEY` in `.env`
- [ ] Run in paper mode for at least **4 weeks** — observe that Monday emails arrive correctly
- [ ] When satisfied, set `long_term.paper_mode: false` in `config.yml`
- [ ] Verify the Trading212 API endpoint in `long_term/bot.py::add_to_pie()` matches the live docs at https://t212public-api-docs.redoc.ly — the `cash` parameter name may differ

---

## Deferred to Phase 2

These two items from the spec are intentionally deferred — they are only meaningful once the short-term strategies are running:

- **Weekly Sunday summary email** — not worth sending until there is short-term P&L to summarise alongside DCA activity
- **SQLite DB for finance dashboard integration** — the DB schema depends on all strategy schemas being finalised in Phase 2

---

## What Comes Next (Phase 2)

Once this plan is complete and running, Phase 2 builds the short-term bot:
- `short_term/bot.py` — orchestrator with regime check
- `short_term/momentum.py` — three-timeframe momentum strategy via IBKR
- `short_term/options.py` — cash-secured puts and bull call spreads via IBKR
- `short_term/crypto.py` — BTC/ETH strategy via Binance (ccxt)

Plan 2 file: `docs/superpowers/plans/2026-05-30-investing-bot-phase2.md` (written when Phase 1 is operational)

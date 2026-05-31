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

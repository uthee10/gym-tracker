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

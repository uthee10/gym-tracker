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

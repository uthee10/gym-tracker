from unittest.mock import patch, MagicMock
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

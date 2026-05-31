from unittest.mock import patch, MagicMock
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

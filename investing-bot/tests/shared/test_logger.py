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

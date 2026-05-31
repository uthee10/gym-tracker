from unittest.mock import patch
import pandas as pd
from shared.regime import get_regime, get_position_size_multiplier, Regime


def _spy(prices: list[float]) -> pd.DataFrame:
    return pd.DataFrame({"Close": prices})


def _vix(value: float) -> pd.DataFrame:
    return pd.DataFrame({"Close": [value]})


@patch("shared.regime.yf.download")
def test_bull_regime(mock_dl):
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

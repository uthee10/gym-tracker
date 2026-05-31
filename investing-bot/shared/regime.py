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

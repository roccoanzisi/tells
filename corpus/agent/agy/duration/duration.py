from decimal import Decimal
import re

_UNIT_SECONDS: dict[str, Decimal] = {
    "w": Decimal(604800),
    "d": Decimal(86400),
    "h": Decimal(3600),
    "m": Decimal(60),
    "s": Decimal(1),
    "ms": Decimal("0.001"),
}

_NUMBER_PATTERN = r"(?:\d+(?:\.\d+)?|\.\d+)"
_UNIT_PATTERN = r"ms|[wdhms]"
_TOKEN_RE = re.compile(rf"\s*({_NUMBER_PATTERN})\s*({_UNIT_PATTERN})")
_FULL_RE = re.compile(rf"(?:\s*{_NUMBER_PATTERN}\s*(?:{_UNIT_PATTERN}))+\s*")


def parse_duration(s: str) -> int | float:
    """Parse a duration string like '1h30m', '45s', or '2h' into seconds.

    Supports weeks ('w'), days ('d'), hours ('h'), minutes ('m'),
    seconds ('s'), and milliseconds ('ms'), with optional whitespace and
    non-negative decimal values.

    Raises:
        TypeError: If ``s`` is not a string.
        ValueError: If ``s`` is empty or not a valid duration string.
    """
    if not isinstance(s, str):
        raise TypeError(f"Expected str, got {type(s).__name__}")

    normalized = s.strip().lower()
    if not normalized or not _FULL_RE.fullmatch(normalized):
        raise ValueError(f"Invalid duration string: {s!r}")

    total = Decimal(0)
    for value_str, unit in _TOKEN_RE.findall(normalized):
        total += Decimal(value_str) * _UNIT_SECONDS[unit]

    if total == total.to_integral_value():
        return int(total)
    return float(total)

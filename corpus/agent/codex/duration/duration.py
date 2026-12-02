"""Parse compact durations expressed in hours, minutes, and seconds."""

import re


_DURATION = re.compile(r"(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?", re.ASCII)


def parse_duration(s: str) -> int:
    """Return seconds for a duration such as ``'1h30m'`` or ``'45s'``.

    Components are nonnegative integers in h, m, s order; each unit may
    appear once. At least one component is required. Whitespace, fractions,
    signs, and uppercase units are not accepted. Values may exceed 59.

    Raise ValueError for malformed strings and TypeError for non-strings.
    """
    if not isinstance(s, str):
        raise TypeError("duration must be a string")
    match = _DURATION.fullmatch(s)
    if not s or match is None:
        raise ValueError(f"invalid duration: {s!r}")
    hours, minutes, seconds = (int(value or 0) for value in match.groups())
    return hours * 3600 + minutes * 60 + seconds

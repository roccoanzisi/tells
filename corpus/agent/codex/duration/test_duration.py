import pytest

from duration import parse_duration


@pytest.mark.parametrize(
    ("duration", "expected"),
    [
        ("1h30m", 5400),
        ("45s", 45),
        ("2h", 7200),
        ("1m", 60),
        ("1h2m3s", 3723),
        ("2m5s", 125),
        ("1h5s", 3605),
        ("0s", 0),
        ("0h0m0s", 0),
        ("90m", 5400),
        ("120s", 120),
        ("01h02m03s", 3723),
    ],
)
def test_parse_duration(duration, expected):
    assert parse_duration(duration) == expected


@pytest.mark.parametrize(
    "duration",
    [
        "", " ", "10", "h", "-1h", "+1h", "1.5h", "1H", "1d",
        "1h 30m", " 45s", "45s ", "45s\n", "1m2h", "1h2h",
        "1s2m", "1hgarbage", "garbage45s", "١h",
    ],
)
def test_rejects_malformed_duration(duration):
    with pytest.raises(ValueError):
        parse_duration(duration)


@pytest.mark.parametrize("duration", [None, 45, 1.5, b"45s", []])
def test_rejects_non_string_duration(duration):
    with pytest.raises(TypeError):
        parse_duration(duration)

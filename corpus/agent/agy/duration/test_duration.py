import pytest

from duration import parse_duration


@pytest.mark.parametrize(
    ("raw", "expected"),
    [
        ("45s", 45),
        ("2h", 7200),
        ("1h30m", 5400),
        ("0s", 0),
        ("5m", 300),
        ("1d", 86400),
        ("1w", 604800),
        ("1w2d3h4m5s", 788645),
        ("1h 30m 15s", 5415),
        ("  2H 15M  ", 8100),
        ("1.5h", 5400),
        ("2.5s", 2.5),
        (".5m", 30),
        ("500ms", 0.5),
        ("1000ms", 1),
        ("1s500ms", 1.5),
    ],
)
def test_parse_duration_valid(raw: str, expected: int | float) -> None:
    result = parse_duration(raw)
    assert result == expected
    assert type(result) is type(expected)


@pytest.mark.parametrize(
    "raw",
    [
        "",
        "   ",
        "45",
        "1h30",
        "abc",
        "10x",
        "-5s",
        "1h-30m",
        ".s",
        "1.s",
        "1.2.3s",
        "1sm",
        "h",
        "1h foo",
    ],
)
def test_parse_duration_invalid_value(raw: str) -> None:
    with pytest.raises(ValueError):
        parse_duration(raw)


@pytest.mark.parametrize("raw", [None, 123, 1.5, ["1h"]])
def test_parse_duration_invalid_type(raw: object) -> None:
    with pytest.raises(TypeError):
        parse_duration(raw)  # type: ignore[arg-type]

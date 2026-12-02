#!/usr/bin/env python3
"""Command-line tool to compute total monthly spending from a bank transactions CSV."""

from __future__ import annotations

import argparse
import csv
from collections import defaultdict
from datetime import datetime
from decimal import Decimal, InvalidOperation
from pathlib import Path
import re
import sys
from typing import Iterable, Sequence, TextIO

DATE_FORMATS: tuple[str, ...] = (
    "%Y-%m-%d",
    "%Y/%m/%d",
    "%m/%d/%Y",
    "%m-%d-%Y",
    "%Y-%m-%dT%H:%M:%S",
    "%Y-%m-%d %H:%M:%S",
)

CURRENCY_RE = re.compile(r"[$€£¥,\s]")


class TransactionParseError(ValueError):
    """Raised when a CSV file or transaction row cannot be parsed."""


def parse_date(raw: str, date_format: str | None = None) -> datetime:
    """Parse a transaction date string into a datetime object."""
    value = raw.strip()
    if not value:
        raise TransactionParseError("Empty date value")

    if date_format:
        try:
            return datetime.strptime(value, date_format)
        except ValueError as exc:
            raise TransactionParseError(
                f"Date {value!r} does not match format {date_format!r}"
            ) from exc

    for fmt in DATE_FORMATS:
        try:
            return datetime.strptime(value, fmt)
        except ValueError:
            continue

    try:
        return datetime.fromisoformat(value)
    except ValueError as exc:
        raise TransactionParseError(f"Unrecognized date format: {value!r}") from exc


def parse_amount(raw: str) -> Decimal:
    """Parse a currency/amount string into a Decimal.

    Supports leading/trailing whitespace, commas, common currency symbols,
    and accounting parentheses such as '(42.50)' for -42.50.
    """
    value = raw.strip()
    if not value:
        raise TransactionParseError("Empty amount value")

    negative = False
    if value.startswith("(") and value.endswith(")"):
        negative = True
        value = value[1:-1].strip()

    cleaned = CURRENCY_RE.sub("", value)
    if not cleaned:
        raise TransactionParseError(f"Invalid amount value: {raw!r}")

    try:
        amount = Decimal(cleaned)
    except InvalidOperation as exc:
        raise TransactionParseError(f"Invalid amount value: {raw!r}") from exc

    if not amount.is_finite():
        raise TransactionParseError(f"Non-finite amount value: {raw!r}")

    return -abs(amount) if negative else amount


def _normalize_headers(fieldnames: Sequence[str] | None) -> dict[str, str]:
    """Map lowercased, stripped header names to their original CSV column names."""
    if not fieldnames:
        raise TransactionParseError("CSV file is empty or missing a header row")

    mapping: dict[str, str] = {}
    for name in fieldnames:
        normalized = name.lstrip("\ufeff").strip().lower()
        if normalized and normalized not in mapping:
            mapping[normalized] = name

    missing = [col for col in ("date", "amount") if col not in mapping]
    if missing:
        raise TransactionParseError(
            f"CSV is missing required column(s): {', '.join(missing)}"
        )

    return mapping


def _is_blank_row(row: dict[str | None, str | list[str] | None]) -> bool:
    for value in row.values():
        if isinstance(value, list):
            if any(item.strip() for item in value):
                return False
        elif value is not None and value.strip():
            return False
    return True


def calculate_monthly_spending(
    stream: Iterable[str],
    *,
    mode: str = "auto",
    date_format: str | None = None,
) -> dict[str, Decimal]:
    """Read CSV lines and return total spending per month ('YYYY-MM'), sorted chronologically.

    Modes:
      - 'auto': if any negative amounts exist, sum abs(amount) for negative amounts
        (treating positive amounts as income/credits); otherwise sum positive amounts.
      - 'negative': count only negative amounts as spending (returned as positive totals).
      - 'positive': count only positive amounts as spending.
      - 'net': sum all amounts as-is per month.
    """
    if mode not in {"auto", "negative", "positive", "net"}:
        raise ValueError(f"Unsupported mode: {mode!r}")

    reader = csv.DictReader(stream)
    headers = _normalize_headers(reader.fieldnames)
    date_col = headers["date"]
    amount_col = headers["amount"]

    entries: list[tuple[str, Decimal]] = []
    has_negative = False

    for row_num, row in enumerate(reader, start=2):
        if _is_blank_row(row):
            continue

        raw_date = row.get(date_col) or ""
        raw_amount = row.get(amount_col) or ""
        try:
            dt = parse_date(raw_date, date_format=date_format)
            amount = parse_amount(raw_amount)
        except TransactionParseError as exc:
            raise TransactionParseError(f"Row {row_num}: {exc}") from exc

        if amount < 0:
            has_negative = True
        entries.append((dt.strftime("%Y-%m"), amount))

    effective_mode = mode
    if effective_mode == "auto":
        effective_mode = "negative" if has_negative else "positive"

    totals: dict[str, Decimal] = defaultdict(lambda: Decimal("0.00"))
    for month, amount in entries:
        # Ensure every month present in the file appears in the output
        _ = totals[month]
        if effective_mode == "negative":
            if amount < 0:
                totals[month] += -amount
        elif effective_mode == "positive":
            if amount > 0:
                totals[month] += amount
        else:  # 'net'
            totals[month] += amount

    return dict(sorted(totals.items()))


def format_report(monthly_totals: dict[str, Decimal]) -> str:
    """Format monthly totals into lines of 'YYYY-MM: <amount>'."""
    if not monthly_totals:
        return "No transactions found."
    return "\n".join(
        f"{month}: {total:.2f}" for month, total in monthly_totals.items()
    )


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Calculate total bank transaction spending per month from a CSV file."
    )
    parser.add_argument(
        "csv_file",
        help="Path to the transactions CSV file (or '-' to read from stdin).",
    )
    parser.add_argument(
        "--mode",
        choices=("auto", "negative", "positive", "net"),
        default="auto",
        help=(
            "How to interpret transaction signs (default: auto). "
            "'auto' treats negative amounts as spending when present, "
            "otherwise treats positive amounts as spending."
        ),
    )
    parser.add_argument(
        "--date-format",
        default=None,
        help="Explicit strptime format for the date column (e.g. '%%d/%%m/%%Y').",
    )
    return parser


def _open_input(csv_file: str) -> TextIO:
    if csv_file == "-":
        return sys.stdin
    return Path(csv_file).open("r", encoding="utf-8-sig", newline="")


def main(argv: Sequence[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)

    try:
        if args.csv_file == "-":
            totals = calculate_monthly_spending(
                sys.stdin, mode=args.mode, date_format=args.date_format
            )
        else:
            with _open_input(args.csv_file) as f:
                totals = calculate_monthly_spending(
                    f, mode=args.mode, date_format=args.date_format
                )
    except OSError as exc:
        print(f"Error reading {args.csv_file!r}: {exc}", file=sys.stderr)
        return 1
    except TransactionParseError as exc:
        print(f"Error parsing CSV: {exc}", file=sys.stderr)
        return 1

    print(format_report(totals))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

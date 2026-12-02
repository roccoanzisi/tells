#!/usr/bin/env python3
"""Summarize negative transaction amounts as positive monthly spending."""

import argparse
import csv
from datetime import date
from decimal import Decimal, InvalidOperation
from pathlib import Path
from typing import TextIO


def monthly_spending(source: TextIO) -> dict[str, Decimal]:
    """Read date,description,amount CSV; return totals keyed by YYYY-MM.

    Dates must use YYYY-MM-DD. Amounts must be finite decimal numbers with
    at most two fractional digits. Positive amounts (including refunds) are
    excluded; months containing only income have zero spending.
    """
    reader = csv.DictReader(source, strict=True)
    required = {"date", "description", "amount"}
    if reader.fieldnames is None or not required.issubset(reader.fieldnames):
        raise ValueError("CSV must have date, description, and amount headers")
    if len(reader.fieldnames) != len(set(reader.fieldnames)):
        raise ValueError("CSV headers must be unique")

    # Accumulate integer cents to avoid floating-point and decimal-context loss.
    totals: dict[str, int] = {}
    for row in reader:
        line = reader.line_num
        if None in row or any(value is None for value in row.values()):
            raise ValueError(f"line {line}: wrong number of CSV fields")
        raw_date = row["date"].strip()
        try:
            parsed_date = date.fromisoformat(raw_date)
            if parsed_date.isoformat() != raw_date:
                raise ValueError
        except ValueError as exc:
            raise ValueError(f"line {line}: date must be valid YYYY-MM-DD") from exc

        try:
            amount = Decimal(row["amount"].strip())
            if not amount.is_finite():
                raise ValueError
            numerator, denominator = amount.as_integer_ratio()
            cents, remainder = divmod(numerator * 100, denominator)
            if remainder:
                raise ValueError
        except (InvalidOperation, ValueError) as exc:
            raise ValueError(
                f"line {line}: amount must be a finite number with at most two decimal places"
            ) from exc

        month = raw_date[:7]
        totals.setdefault(month, 0)
        if cents < 0:
            totals[month] -= cents

    return {
        month: Decimal(f"{cents // 100}.{cents % 100:02d}")
        for month, cents in sorted(totals.items())
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("csv_file", type=Path, help="CSV with date,description,amount headers")
    args = parser.parse_args()
    try:
        with args.csv_file.open(encoding="utf-8-sig", newline="") as source:
            totals = monthly_spending(source)
    except (OSError, UnicodeError, ValueError, csv.Error) as exc:
        parser.exit(1, f"error: {exc}\n")

    print("month,total_spending")
    for month, total in totals.items():
        print(f"{month},{total:.2f}")


if __name__ == "__main__":
    main()

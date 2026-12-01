from datetime import date
from decimal import Decimal
from pathlib import Path

import pytest

from expense_csv_parser import (
    Expense,
    ExpenseParseError,
    parse_expenses_csv,
    summarize_by_category,
)


def write_csv(tmp_path: Path, content: str) -> Path:
    csv_file = tmp_path / "expenses.csv"
    csv_file.write_text(content, encoding="utf-8")
    return csv_file


def test_parse_valid_expenses_csv(tmp_path: Path) -> None:
    csv_file = write_csv(
        tmp_path,
        (
            "date,category,description,amount,currency\n"
            "2026-01-15,Food,Lunch at cafe,14.50,usd\n"
            "2026-01-16,Transport,Metro ticket,3.25,\n"
        ),
    )

    expenses = parse_expenses_csv(csv_file)

    assert expenses == [
        Expense(
            date=date(2026, 1, 15),
            category="Food",
            description="Lunch at cafe",
            amount=Decimal("14.50"),
            currency="USD",
        ),
        Expense(
            date=date(2026, 1, 16),
            category="Transport",
            description="Metro ticket",
            amount=Decimal("3.25"),
            currency="USD",
        ),
    ]


def test_parse_missing_required_columns_raises(tmp_path: Path) -> None:
    csv_file = write_csv(tmp_path, "date,description,amount\n2026-01-15,Coffee,4.00\n")

    with pytest.raises(ExpenseParseError, match="required columns"):
        parse_expenses_csv(csv_file)


def test_parse_invalid_row_raises_by_default(tmp_path: Path) -> None:
    csv_file = write_csv(
        tmp_path,
        (
            "date,category,description,amount\n"
            "2026-01-15,Food,Dinner,-10.00\n"
        ),
    )

    with pytest.raises(ExpenseParseError, match="non-negative"):
        parse_expenses_csv(csv_file)


def test_parse_skip_invalid_rows(tmp_path: Path) -> None:
    csv_file = write_csv(
        tmp_path,
        (
            "date,category,description,amount\n"
            "bad-date,Food,Breakfast,8.00\n"
            "2026-01-15,Food,Lunch,12.00\n"
            "2026-01-16,,Missing category,5.00\n"
            "2026-01-17,Books,Python book,abc\n"
        ),
    )

    expenses = parse_expenses_csv(csv_file, skip_invalid=True)

    assert len(expenses) == 1
    assert expenses[0].description == "Lunch"
    assert expenses[0].amount == Decimal("12.00")


def test_summarize_by_category_with_currency_filter() -> None:
    expenses = [
        Expense(date(2026, 1, 1), "Food", "Groceries", Decimal("45.00"), "USD"),
        Expense(date(2026, 1, 2), "Food", "Snacks", Decimal("5.50"), "USD"),
        Expense(date(2026, 1, 3), "Travel", "Train", Decimal("30.00"), "EUR"),
    ]

    all_totals = summarize_by_category(expenses)
    usd_totals = summarize_by_category(expenses, currency="usd")

    assert all_totals == {
        "Food": Decimal("50.50"),
        "Travel": Decimal("30.00"),
    }
    assert usd_totals == {"Food": Decimal("50.50")}

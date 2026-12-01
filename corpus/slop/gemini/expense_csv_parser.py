import csv
from dataclasses import dataclass
from datetime import date, datetime
from decimal import Decimal, InvalidOperation
from pathlib import Path
from typing import Dict, List, Optional


@dataclass(frozen=True)
class Expense:
    """Represents a single parsed expense record."""

    date: date
    category: str
    description: str
    amount: Decimal
    currency: str = "USD"


class ExpenseParseError(ValueError):
    """Raised when an expense CSV row cannot be parsed."""


def parse_expense_row(row: Dict[str, str], row_number: int) -> Expense:
    """Parse and validate a single CSV row dictionary into an Expense."""
    raw_date = (row.get("date") or "").strip()
    if not raw_date:
        raise ExpenseParseError(f"Row {row_number}: missing 'date'")
    try:
        parsed_date = datetime.strptime(raw_date, "%Y-%m-%d").date()
    except ValueError as exc:
        raise ExpenseParseError(
            f"Row {row_number}: invalid date '{raw_date}', expected YYYY-MM-DD"
        ) from exc

    category = (row.get("category") or "").strip()
    if not category:
        raise ExpenseParseError(f"Row {row_number}: missing 'category'")

    description = (row.get("description") or "").strip()

    raw_amount = (row.get("amount") or "").strip()
    if not raw_amount:
        raise ExpenseParseError(f"Row {row_number}: missing 'amount'")
    try:
        amount = Decimal(raw_amount)
    except InvalidOperation as exc:
        raise ExpenseParseError(
            f"Row {row_number}: invalid amount '{raw_amount}'"
        ) from exc

    if amount < 0:
        raise ExpenseParseError(
            f"Row {row_number}: amount must be non-negative, got {amount}"
        )

    currency = (row.get("currency") or "USD").strip().upper() or "USD"

    return Expense(
        date=parsed_date,
        category=category,
        description=description,
        amount=amount,
        currency=currency,
    )


def parse_expenses_csv(
    file_path: Path | str, skip_invalid: bool = False
) -> List[Expense]:
    """Read an expense CSV file and return a list of Expense objects."""
    path = Path(file_path)
    expenses: List[Expense] = []

    with path.open("r", encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle)
        required = {"date", "category", "amount"}
        if reader.fieldnames is None or not required.issubset(set(reader.fieldnames)):
            raise ExpenseParseError(
                f"CSV must contain required columns: {sorted(required)}"
            )

        for idx, row in enumerate(reader, start=2):
            try:
                expenses.append(parse_expense_row(row, idx))
            except ExpenseParseError:
                if not skip_invalid:
                    raise

    return expenses


def summarize_by_category(
    expenses: List[Expense], currency: Optional[str] = None
) -> Dict[str, Decimal]:
    """Aggregate total expenses by category, optionally filtered by currency."""
    totals: Dict[str, Decimal] = {}
    target_currency = currency.upper() if currency else None

    for expense in expenses:
        if target_currency and expense.currency != target_currency:
            continue
        totals[expense.category] = totals.get(expense.category, Decimal("0")) + expense.amount

    return totals

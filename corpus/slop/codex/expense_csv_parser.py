"""Lee gastos CSV (date,category,amount[,description]) y resume por categoría.

Uso: python expense_csv_parser.py gastos.csv [--encoding utf-8-sig]
Las fechas usan YYYY-MM-DD, los importes punto decimal y una única moneda.
Los importes negativos representan devoluciones. No se redondea al sumar.
"""
from __future__ import annotations

import argparse
import csv
import json
import re
from dataclasses import dataclass
from datetime import date
from decimal import Decimal, InvalidOperation, localcontext
from pathlib import Path
from typing import Iterable


class ExpenseCSVError(ValueError):
    """El archivo no cumple el formato de gastos esperado."""


@dataclass(frozen=True)
class Expense:
    date: date
    category: str
    amount: Decimal
    description: str = ""


@dataclass(frozen=True)
class Summary:
    count: int
    total: Decimal
    by_category: dict[str, Decimal]


def parse_expenses(path: str | Path, *, encoding: str = "utf-8-sig") -> list[Expense]:
    """Valida todo el CSV antes de devolver gastos; no omite filas defectuosas.

    Se aceptan columnas adicionales con nombre, pero no celdas sin cabecera.
    Los encabezados y categorías se limpian de espacios exteriores.
    """
    expenses: list[Expense] = []
    with Path(path).open(newline="", encoding=encoding) as stream:
        reader = csv.DictReader(stream, strict=True)
        try:
            if reader.fieldnames is None:
                raise ExpenseCSVError("El CSV está vacío: faltan los encabezados")
            headers = [name.strip() for name in reader.fieldnames]
            if not all(headers) or len(set(headers)) != len(headers):
                raise ExpenseCSVError("Los encabezados deben ser únicos y no vacíos")
            missing = {"date", "category", "amount"} - set(headers)
            if missing:
                raise ExpenseCSVError("Faltan columnas: " + ", ".join(sorted(missing)))
            reader.fieldnames = headers
            for row in reader:
                try:
                    if None in row or any(value is None for value in row.values()):
                        raise ValueError("cantidad de celdas distinta a los encabezados")
                    raw_date = row["date"].strip()
                    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", raw_date):
                        raise ValueError("la fecha debe tener formato YYYY-MM-DD")
                    expense_date = date.fromisoformat(raw_date)
                    category = row["category"].strip()
                    if not category:
                        raise ValueError("la categoría está vacía")
                    raw_amount = row["amount"].strip()
                    if not re.fullmatch(r"[+-]?\d+(?:\.\d+)?", raw_amount):
                        raise ValueError("el importe debe ser un decimal finito con punto")
                    amount = Decimal(raw_amount)
                    expenses.append(Expense(expense_date, category, amount,
                                            row.get("description", "").strip()))
                except (ValueError, InvalidOperation) as exc:
                    raise ExpenseCSVError(f"Línea {reader.line_num}: {exc}") from exc
        except csv.Error as exc:
            raise ExpenseCSVError(f"Línea {reader.line_num}: CSV inválido: {exc}") from exc
    return expenses


def _exact_add(left: Decimal, right: Decimal) -> Decimal:
    # Decimal's default precision is 28; extend it to preserve arbitrary totals.
    exponent = min(left.as_tuple().exponent, right.as_tuple().exponent)
    digits = max(left.adjusted(), right.adjusted()) - exponent + 2
    with localcontext() as context:
        context.prec = max(1, digits)
        return left + right


def summarize_expenses(expenses: Iterable[Expense]) -> Summary:
    """Suma con Decimal exacto; devuelve categorías ordenadas y admite generadores."""
    total = Decimal("0")
    categories: dict[str, Decimal] = {}
    count = 0
    for expense in expenses:
        if not expense.amount.is_finite():
            raise ValueError("Todos los importes deben ser finitos")
        total = _exact_add(total, expense.amount)
        categories[expense.category] = _exact_add(
            categories.get(expense.category, Decimal("0")), expense.amount
        )
        count += 1
    return Summary(count, total, dict(sorted(categories.items())))


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file", type=Path, help="CSV con date, category y amount")
    parser.add_argument("--encoding", default="utf-8-sig")
    args = parser.parse_args(argv)
    try:
        summary = summarize_expenses(parse_expenses(args.file, encoding=args.encoding))
    except (OSError, UnicodeError, LookupError, ExpenseCSVError) as exc:
        parser.exit(1, f"Error: {exc}\n")
    print(json.dumps({"count": summary.count, "total": str(summary.total),
                      "by_category": {key: str(value)
                                      for key, value in summary.by_category.items()}},
                     ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

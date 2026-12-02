"""Tests for monthly_spending.py."""

from __future__ import annotations

from decimal import Decimal
import io
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

import monthly_spending as ms


class ParseHelpersTests(unittest.TestCase):
    def test_parse_date_supported_formats(self) -> None:
        self.assertEqual(ms.parse_date("2026-01-15").strftime("%Y-%m"), "2026-01")
        self.assertEqual(ms.parse_date("2026/02/03").strftime("%Y-%m"), "2026-02")
        self.assertEqual(ms.parse_date("03/25/2026").strftime("%Y-%m"), "2026-03")
        self.assertEqual(
            ms.parse_date("2026-04-01T14:30:00").strftime("%Y-%m"), "2026-04"
        )

    def test_parse_date_custom_format(self) -> None:
        dt = ms.parse_date("25/01/2026", date_format="%d/%m/%Y")
        self.assertEqual((dt.year, dt.month, dt.day), (2026, 1, 25))

    def test_parse_date_invalid(self) -> None:
        with self.assertRaises(ms.TransactionParseError):
            ms.parse_date("")
        with self.assertRaises(ms.TransactionParseError):
            ms.parse_date("not-a-date")
        with self.assertRaises(ms.TransactionParseError):
            ms.parse_date("2026-01-15", date_format="%d/%m/%Y")

    def test_parse_amount_formats(self) -> None:
        self.assertEqual(ms.parse_amount("-42.50"), Decimal("-42.50"))
        self.assertEqual(ms.parse_amount("  $1,234.56 "), Decimal("1234.56"))
        self.assertEqual(ms.parse_amount("-$19.99"), Decimal("-19.99"))
        self.assertEqual(ms.parse_amount("$-19.99"), Decimal("-19.99"))
        self.assertEqual(ms.parse_amount("($42.50)"), Decimal("-42.50"))

    def test_parse_amount_invalid(self) -> None:
        for bad in ("", "abc", "$", "NaN", "Infinity"):
            with self.assertRaises(ms.TransactionParseError):
                ms.parse_amount(bad)


class CalculateMonthlySpendingTests(unittest.TestCase):
    def test_auto_mode_with_debits_and_credits(self) -> None:
        csv_data = (
            "date,description,amount\n"
            "2026-02-05,Coffee,-4.50\n"
            "2026-01-10,Salary,3000.00\n"
            "2026-01-12,Groceries,-85.20\n"
            "2026-01-20,Utilities,-120.10\n"
            "2026-02-14,Dinner,-45.00\n"
        )
        totals = ms.calculate_monthly_spending(io.StringIO(csv_data))
        self.assertEqual(
            list(totals.items()),
            [
                ("2026-01", Decimal("205.30")),
                ("2026-02", Decimal("49.50")),
            ],
        )

    def test_auto_mode_positive_only_expenses(self) -> None:
        csv_data = (
            "date,description,amount\n"
            "2026-03-01,Lunch,12.10\n"
            "2026-03-02,Book,18.20\n"
            "2026-01-15,Train,25.00\n"
        )
        totals = ms.calculate_monthly_spending(io.StringIO(csv_data))
        self.assertEqual(
            list(totals.items()),
            [
                ("2026-01", Decimal("25.00")),
                ("2026-03", Decimal("30.30")),
            ],
        )

    def test_explicit_modes(self) -> None:
        csv_data = (
            "date,description,amount\n"
            "2026-01-01,Paycheck,1000.00\n"
            "2026-01-02,Rent,-700.00\n"
            "2026-02-01,Paycheck,1000.00\n"
        )
        self.assertEqual(
            ms.calculate_monthly_spending(io.StringIO(csv_data), mode="negative"),
            {"2026-01": Decimal("700.00"), "2026-02": Decimal("0.00")},
        )
        self.assertEqual(
            ms.calculate_monthly_spending(io.StringIO(csv_data), mode="positive"),
            {"2026-01": Decimal("1000.00"), "2026-02": Decimal("1000.00")},
        )
        self.assertEqual(
            ms.calculate_monthly_spending(io.StringIO(csv_data), mode="net"),
            {"2026-01": Decimal("300.00"), "2026-02": Decimal("1000.00")},
        )

    def test_decimal_precision(self) -> None:
        csv_data = (
            "date,description,amount\n"
            "2026-05-01,Item A,-0.10\n"
            "2026-05-02,Item B,-0.20\n"
        )
        totals = ms.calculate_monthly_spending(io.StringIO(csv_data))
        self.assertEqual(totals, {"2026-05": Decimal("0.30")})

    def test_bom_case_insensitive_headers_blank_lines_and_extra_cols(self) -> None:
        csv_data = (
            "\ufeff Date , Description , AMOUNT , Category \n"
            "01/15/2026,Market,\"($1,000.50)\",Food,extra\n"
            "\n"
            " , , \n"
            "01/20/2026,Cafe,-4.50,Food\n"
        )
        totals = ms.calculate_monthly_spending(io.StringIO(csv_data))
        self.assertEqual(totals, {"2026-01": Decimal("1005.00")})

    def test_header_only_returns_empty_dict(self) -> None:
        csv_data = "date,description,amount\n"
        self.assertEqual(ms.calculate_monthly_spending(io.StringIO(csv_data)), {})

    def test_errors_on_invalid_csv(self) -> None:
        with self.assertRaises(ms.TransactionParseError):
            ms.calculate_monthly_spending(io.StringIO(""))

        with self.assertRaises(ms.TransactionParseError):
            ms.calculate_monthly_spending(io.StringIO("date,description\n2026-01-01,x\n"))

        with self.assertRaisesRegex(ms.TransactionParseError, "Row 2"):
            ms.calculate_monthly_spending(
                io.StringIO("date,description,amount\n2026-01-01,x,bad\n")
            )


class CLITests(unittest.TestCase):
    def test_cli_with_file(self) -> None:
        csv_content = (
            "date,description,amount\n"
            "2026-01-03,Coffee,-3.50\n"
            "2026-01-10,Groceries,-46.50\n"
            "2026-02-01,Rent,-1200.00\n"
        )
        with tempfile.TemporaryDirectory() as tmpdir:
            csv_path = Path(tmpdir) / "tx.csv"
            csv_path.write_text(csv_content, encoding="utf-8-sig")

            script = Path(__file__).with_name("monthly_spending.py")
            proc = subprocess.run(
                [sys.executable, str(script), str(csv_path)],
                capture_output=True,
                text=True,
                check=False,
            )

        self.assertEqual(proc.returncode, 0, msg=proc.stderr)
        self.assertEqual(proc.stdout.strip(), "2026-01: 50.00\n2026-02: 1200.00")

    def test_cli_with_stdin_and_custom_date_format(self) -> None:
        csv_content = (
            "date,description,amount\n"
            "31/01/2026,Book,-15.00\n"
            "01/02/2026,Tea,-5.00\n"
        )
        script = Path(__file__).with_name("monthly_spending.py")
        proc = subprocess.run(
            [sys.executable, str(script), "-", "--date-format", "%d/%m/%Y"],
            input=csv_content,
            capture_output=True,
            text=True,
            check=False,
        )

        self.assertEqual(proc.returncode, 0, msg=proc.stderr)
        self.assertEqual(proc.stdout.strip(), "2026-01: 15.00\n2026-02: 5.00")

    def test_cli_missing_file_returns_nonzero(self) -> None:
        script = Path(__file__).with_name("monthly_spending.py")
        proc = subprocess.run(
            [sys.executable, str(script), "/nonexistent/transactions.csv"],
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(proc.returncode, 1)
        self.assertIn("Error reading", proc.stderr)


if __name__ == "__main__":
    unittest.main()

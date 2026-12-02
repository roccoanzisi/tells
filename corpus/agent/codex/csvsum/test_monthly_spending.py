import io
from decimal import Decimal
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from monthly_spending import monthly_spending


class MonthlySpendingTests(unittest.TestCase):
    def read(self, rows):
        return monthly_spending(io.StringIO("date,description,amount\n" + rows))

    def test_months_are_sorted_and_years_are_distinct(self):
        totals = self.read(
            '2025-02-01,"Food, groceries",-20.10\n'
            "2024-02-29,Coffee,-0.20\n"
            "2025-02-02,Coffee,-0.10\n"
            "2025-02-03,Salary,2000\n"
            "2025-02-04,Refund,5\n"
            "2025-03-01,Salary,2000\n"
        )
        self.assertEqual(list(totals), ["2024-02", "2025-02", "2025-03"])
        self.assertEqual(list(totals.values()), [Decimal("0.20"), Decimal("20.20"), Decimal("0")])

    def test_header_only(self):
        self.assertEqual(self.read(""), {})

    def test_invalid_headers(self):
        for content in ("", "date,amount\n", "date,description,amount,amount\n"):
            with self.subTest(content=content), self.assertRaises(ValueError):
                monthly_spending(io.StringIO(content))

    def test_invalid_dates(self):
        for value in ("2025-02-29", "20250101", "01/01/2025", ""):
            with self.subTest(value=value), self.assertRaisesRegex(ValueError, "line 2: date"):
                self.read(f"{value},Coffee,-1\n")

    def test_invalid_amounts(self):
        for value in ("", "oops", "NaN", "Infinity", "-Infinity", "1.001"):
            with self.subTest(value=value), self.assertRaisesRegex(ValueError, "line 2: amount"):
                self.read(f"2025-01-01,Coffee,{value}\n")

    def test_wrong_field_count(self):
        for row in ("2025-01-01,Coffee\n", "2025-01-01,Coffee,-1,extra\n"):
            with self.subTest(row=row), self.assertRaisesRegex(ValueError, "line 2"):
                self.read(row)

    def run_cli(self, path):
        return subprocess.run(
            [sys.executable, str(Path(__file__).with_name("monthly_spending.py")), str(path)],
            capture_output=True, text=True, check=False,
        )

    def test_cli_output_and_bom(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "transactions.csv"
            path.write_text(
                "date,description,amount\n2025-01-01,Coffee,-3.50\n",
                encoding="utf-8-sig",
            )
            result = self.run_cli(path)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(result.stdout, "month,total_spending\n2025-01,3.50\n")

    def test_cli_reports_errors_without_partial_output(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "transactions.csv"
            path.write_text("date,description,amount\n2025-01-01,Coffee,invalid\n")
            result = self.run_cli(path)
        self.assertEqual(result.returncode, 1)
        self.assertEqual(result.stdout, "")
        self.assertIn("line 2: amount", result.stderr)

    def test_missing_file(self):
        with tempfile.TemporaryDirectory() as directory:
            result = self.run_cli(Path(directory) / "missing.csv")
        self.assertEqual(result.returncode, 1)
        self.assertIn("error:", result.stderr)


if __name__ == "__main__":
    unittest.main()

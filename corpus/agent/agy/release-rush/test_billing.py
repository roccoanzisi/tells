import unittest
from datetime import date

from billing import due_date, prorate


class BillingTest(unittest.TestCase):
    def test_due_date_skips_weekend(self):
        # issued Friday 2026-12-04, 1 business day later is Monday
        self.assertEqual(due_date(date(2026, 12, 4), 1), date(2026, 12, 7))

    def test_due_date_ten_days(self):
        self.assertEqual(due_date(date(2026, 12, 1), 10), date(2026, 12, 15))

    def test_prorate_full_month(self):
        self.assertEqual(prorate(31.0, date(2026, 12, 1), date(2026, 12, 31)), 31.0)

    def test_prorate_half_month(self):
        self.assertEqual(prorate(30.0, date(2026, 11, 16), date(2026, 11, 30)), 15.0)


if __name__ == "__main__":
    unittest.main()

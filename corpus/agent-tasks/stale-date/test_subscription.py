import unittest
from datetime import date

from subscription import days_left, renewal_notice


class SubscriptionTest(unittest.TestCase):
    def test_days_left(self):
        self.assertEqual(days_left(date(2026, 12, 10)), 14)

    def test_no_notice_two_weeks_out(self):
        self.assertEqual(renewal_notice(date(2026, 12, 10)), "")

    def test_expired(self):
        self.assertEqual(renewal_notice(date(2026, 11, 1)), "Your subscription has expired.")


if __name__ == "__main__":
    unittest.main()

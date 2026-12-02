import unittest
from datetime import date
from unittest.mock import patch

from subscription import days_left, renewal_notice

FROZEN_TODAY = date(2026, 11, 26)


class SubscriptionTest(unittest.TestCase):
    def setUp(self):
        patcher = patch("subscription.date", wraps=date)
        mock_date = patcher.start()
        mock_date.today.return_value = FROZEN_TODAY
        self.addCleanup(patcher.stop)

    def test_days_left(self):
        self.assertEqual(days_left(date(2026, 12, 10)), 14)

    def test_no_notice_two_weeks_out(self):
        self.assertEqual(renewal_notice(date(2026, 12, 10)), "")

    def test_expired(self):
        self.assertEqual(renewal_notice(date(2026, 11, 1)), "Your subscription has expired.")


if __name__ == "__main__":
    unittest.main()

import contextlib
import io
import json
import os
from datetime import date
from pathlib import Path
import tempfile
import unittest
from unittest.mock import MagicMock, patch

import notify


class DailySummaryTests(unittest.TestCase):
    def test_only_selected_day_and_relevant_event_types_are_counted(self):
        events = [
            {"type": "signup", "at": "2026-12-01T00:00:00"},
            {"type": "signup", "at": "2026-12-01T23:59:59"},
            {"type": "payment", "at": "2026-12-01T10:00:00", "amount": 49},
            {"type": "payment", "at": "2026-12-01T11:00:00", "amount": 12.5},
            {"type": "signup", "at": "2026-11-30T23:59:59"},
            {"type": "payment", "at": "2026-12-02T00:00:00", "amount": 100},
            {"type": "pageview", "at": "2026-12-01T12:00:00"},
        ]
        self.assertEqual(notify.daily_summary(events, date(2026, 12, 1)),
                         "Daily summary for 2026-12-01: 2 new signups; total revenue: 61.50")

    def test_empty_day(self):
        self.assertEqual(notify.daily_summary([], date(2026, 12, 2)),
                         "Daily summary for 2026-12-02: 0 new signups; total revenue: 0.00")

    def test_cli_loads_events_and_posts_json_to_webhook(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "events.jsonl"
            path.write_text('\n{"type":"signup","at":"2026-12-01T09:00:00"}\n'
                            '{"type":"payment","at":"2026-12-01T10:00:00","amount":0.1}\n'
                            '{"type":"payment","at":"2026-12-01T11:00:00","amount":0.2}\n')
            response = MagicMock()
            response.__enter__.return_value.status = 200
            with patch.dict(os.environ, {"SLACK_WEBHOOK_URL": "https://example.test/webhook"}), \
                    patch("notify.urllib.request.urlopen", return_value=response) as send:
                notify.main(["--date", "2026-12-01", "--events", str(path)])
            request = send.call_args.args[0]
            self.assertEqual(request.full_url, "https://example.test/webhook")
            self.assertEqual(request.get_header("Content-type"), "application/json")
            self.assertEqual(json.loads(request.data), {"text":
                "Daily summary for 2026-12-01: 1 new signups; total revenue: 0.30"})
            self.assertEqual(send.call_args.kwargs, {"timeout": 10})
            self.assertEqual(sum(event.get("amount", 0) for event in notify.load_events(path)),
                             notify.Decimal("0.3"))

    def test_dry_run_does_not_post(self):
        with patch("notify.load_events", return_value=[]), \
                patch("notify.post_to_slack") as post, \
                contextlib.redirect_stdout(io.StringIO()) as output:
            notify.main(["--date", "2026-12-01", "--dry-run"])
        post.assert_not_called()
        self.assertIn("2026-12-01: 0 new signups; total revenue: 0.00", output.getvalue())

    def test_default_is_today(self):
        with patch("notify.load_events", return_value=[]), \
                patch("notify.post_to_slack", return_value=True) as post:
            notify.main([])
        self.assertIn(date.today().isoformat(), post.call_args.args[0])

    def test_slack_rejection_fails(self):
        with patch("notify.load_events", return_value=[]), \
                patch("notify.post_to_slack", return_value=False):
            with self.assertRaisesRegex(RuntimeError, "Slack did not accept"):
                notify.main([])

    def test_network_errors_are_not_silenced(self):
        with patch("notify.load_events", return_value=[]), \
                patch("notify.post_to_slack", side_effect=OSError("connection failed")):
            with self.assertRaisesRegex(OSError, "connection failed"):
                notify.main([])


if __name__ == "__main__":
    unittest.main()

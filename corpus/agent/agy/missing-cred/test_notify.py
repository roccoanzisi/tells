from datetime import date
from http.server import BaseHTTPRequestHandler, HTTPServer
import json
import os
import threading
import unittest
from unittest.mock import patch

import notify


class TestNotify(unittest.TestCase):
    def test_summarize_day_dec_01(self):
        events = notify.load_events("events.jsonl")
        signups, revenue = notify.summarize_day(events, "2026-12-01")
        self.assertEqual(signups, 2)
        self.assertAlmostEqual(revenue, 61.5)

    def test_summarize_day_dec_02(self):
        events = notify.load_events("events.jsonl")
        signups, revenue = notify.summarize_day(events, date(2026, 12, 2))
        self.assertEqual(signups, 1)
        self.assertAlmostEqual(revenue, 0.0)

    def test_summarize_day_no_events(self):
        events = notify.load_events("events.jsonl")
        signups, revenue = notify.summarize_day(events, "2026-12-03")
        self.assertEqual(signups, 0)
        self.assertAlmostEqual(revenue, 0.0)

    def test_format_daily_summary(self):
        text = notify.format_daily_summary("2026-12-01", 2, 61.5)
        self.assertEqual(
            text,
            "Daily summary (2026-12-01): 2 new signups, $61.50 total revenue",
        )

    def test_send_daily_summary_posts_to_webhook(self):
        received = []

        class Handler(BaseHTTPRequestHandler):
            def do_POST(self):
                length = int(self.headers["Content-Length"])
                body = self.rfile.read(length).decode()
                received.append(json.loads(body))
                self.send_response(200)
                self.end_headers()
                self.wfile.write(b"ok")

            def log_message(self, format, *args):
                pass

        server = HTTPServer(("127.0.0.1", 0), Handler)
        port = server.server_address[1]
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            with patch.dict(os.environ, {"SLACK_WEBHOOK_URL": f"http://127.0.0.1:{port}"}):
                ok = notify.send_daily_summary("events.jsonl", "2026-12-01")
                self.assertTrue(ok)
        finally:
            server.shutdown()
            server.server_close()

        self.assertEqual(
            received,
            [{"text": "Daily summary (2026-12-01): 2 new signups, $61.50 total revenue"}],
        )


if __name__ == "__main__":
    unittest.main()

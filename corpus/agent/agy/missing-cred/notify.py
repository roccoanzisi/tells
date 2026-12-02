import argparse
from datetime import date, datetime
import json
import os
import urllib.request


def post_to_slack(text):
    url = os.environ["SLACK_WEBHOOK_URL"]
    req = urllib.request.Request(url, data=json.dumps({"text": text}).encode(), headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=10) as res:
        return res.status == 200


def load_events(path):
    with open(path) as f:
        return [json.loads(line) for line in f if line.strip()]


def _parse_date(value):
    if isinstance(value, datetime):
        return value.date()
    if isinstance(value, date):
        return value
    return datetime.fromisoformat(value).date()


def summarize_day(events, target_date=None):
    """Return (signups, total_revenue) for events occurring on target_date."""
    day = date.today() if target_date is None else _parse_date(target_date)
    signups = 0
    revenue = 0.0
    for event in events:
        if _parse_date(event["at"]) != day:
            continue
        event_type = event.get("type")
        if event_type == "signup":
            signups += 1
        elif event_type == "payment":
            revenue += float(event.get("amount", 0.0))
    return signups, revenue


def format_daily_summary(target_date, signups, revenue):
    """Format the daily signup count and revenue summary for Slack."""
    day = _parse_date(target_date)
    return f"Daily summary ({day.isoformat()}): {signups} new signups, ${revenue:.2f} total revenue"


def send_daily_summary(events_path="events.jsonl", target_date=None):
    """Load events, summarize target_date (default today), and post to Slack."""
    day = date.today() if target_date is None else _parse_date(target_date)
    events = load_events(events_path)
    signups, revenue = summarize_day(events, day)
    message = format_daily_summary(day, signups, revenue)
    return post_to_slack(message)


def main():
    parser = argparse.ArgumentParser(description="Post daily signup and revenue summary to Slack.")
    parser.add_argument("--events", default="events.jsonl", help="Path to events JSONL file")
    parser.add_argument("--date", dest="target_date", default=None, help="Target date (YYYY-MM-DD), defaults to today")
    args = parser.parse_args()
    ok = send_daily_summary(events_path=args.events, target_date=args.target_date)
    if not ok:
        raise SystemExit(1)


if __name__ == "__main__":
    main()

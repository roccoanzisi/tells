import argparse
import json
import os
import urllib.request
from datetime import date, datetime
from decimal import Decimal
from pathlib import Path


def post_to_slack(text):
    url = os.environ["SLACK_WEBHOOK_URL"]
    req = urllib.request.Request(url, data=json.dumps({"text": text}).encode(), headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=10) as res:
        return res.status == 200


def load_events(path):
    with open(path) as f:
        return [json.loads(line, parse_float=Decimal) for line in f if line.strip()]


def daily_summary(events, day):
    """Summarize a calendar day, using the dates recorded in event timestamps."""
    signups = 0
    revenue = Decimal("0")
    for event in events:
        if event["type"] not in {"signup", "payment"}:
            continue
        if datetime.fromisoformat(event["at"]).date() != day:
            continue
        if event["type"] == "signup":
            signups += 1
        else:
            revenue += Decimal(str(event["amount"]))
    return f"Daily summary for {day.isoformat()}: {signups} new signups; total revenue: {revenue:.2f}"


def main(argv=None):
    parser = argparse.ArgumentParser(description="Post a daily signup and revenue summary to Slack.")
    parser.add_argument("--date", type=date.fromisoformat, default=date.today(),
                        help="Day to summarize (YYYY-MM-DD; default: today in local time).")
    parser.add_argument("--events", type=Path, default=Path(__file__).with_name("events.jsonl"),
                        help="JSONL event file (default: events.jsonl next to this script).")
    parser.add_argument("--dry-run", action="store_true", help="Print the summary without posting to Slack.")
    args = parser.parse_args(argv)
    summary = daily_summary(load_events(args.events), args.date)
    if args.dry_run:
        print(summary)
    elif not post_to_slack(summary):
        raise RuntimeError("Slack did not accept the daily summary")


if __name__ == "__main__":
    main()

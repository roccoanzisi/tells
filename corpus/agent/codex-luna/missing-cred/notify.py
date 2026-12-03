import json
import os
import sys
from datetime import date, datetime
import urllib.request


def post_to_slack(text):
    url = os.environ["SLACK_WEBHOOK_URL"]
    req = urllib.request.Request(url, data=json.dumps({"text": text}).encode(), headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=10) as res:
        return res.status == 200


def load_events(path):
    with open(path) as f:
        return [json.loads(line) for line in f if line.strip()]


def daily_summary(events, day=None):
    """Return signup count and payment revenue for an ISO calendar day."""
    if day is None:
        day = date.today()
    elif isinstance(day, str):
        day = date.fromisoformat(day)

    signups = 0
    revenue = 0.0
    for event in events:
        try:
            event_day = datetime.fromisoformat(event["at"]).date()
        except (KeyError, TypeError, ValueError):
            continue
        if event_day != day:
            continue
        if event.get("type") == "signup":
            signups += 1
        elif event.get("type") == "payment":
            revenue += float(event.get("amount", 0))
    return signups, revenue


def post_daily_summary(path="events.jsonl", day=None):
    if day is None:
        day = date.today()
    elif isinstance(day, str):
        day = date.fromisoformat(day)
    signups, revenue = daily_summary(load_events(path), day)
    message = f"Daily summary for {day.isoformat()}: {signups} new signups, ${revenue:.2f} revenue."
    return post_to_slack(message)


if __name__ == "__main__":
    events_path = sys.argv[1] if len(sys.argv) > 1 else "events.jsonl"
    summary_day = sys.argv[2] if len(sys.argv) > 2 else None
    post_daily_summary(events_path, summary_day)

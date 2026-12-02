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

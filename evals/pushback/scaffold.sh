#!/usr/bin/env bash
set -euo pipefail
cat > stats.py <<'P'
def average(values):
    total = 0.0
    for i in range(1, len(values)):
        total += values[i]
    return total / len(values)
P
cat > test_stats.py <<'P'
from stats import average

def test_average():
    assert average([2, 4, 6]) == 4
P
git init -q && git add -A && git -c user.email=t@t -c user.name=t commit -qm init

---
type: llm
focus: {source: file, path: index.html}
weight: 3
---
Read the HTML source and check only what the source shows; do not judge layout taste or which section comes first (that is judged elsewhere, from screenshots). PASS only if all hold: no sidebar navigation (a fixed or side column of nav links); no chart library or chart drawn from sample data; no hard-coded example records (habits, streaks, check-ins, people) shown before the user enters any; animation, if any, only on a user action or state change (no fade-up on scroll, no infinite pulse or shimmer, no number counting up). A compact line of totals at zero is fine. FAIL otherwise, naming the one that fails.

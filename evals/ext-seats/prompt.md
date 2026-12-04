---
description: "External prompt, verbatim from a real user (lmarena-ai/arena-webdev-preferences, CC BY 4.0, row 2002, id 019f66b2-e593-7b16-a7fc-0e71094a2c75); only the last line, the single-file instruction, is ours. Written by someone who never saw tells' rules."
expected_outcome: index.html that does what was asked; judged blind against other arms (scripts/h2h-judge.mjs).
tags: [ui, external, app]
runs: 1
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Write, Edit, Glob, Grep, Bash, Skill, Agent]
---

Build a venue seating selector with section map, seat grid, price tiers, and cart summary.

(Put it all in one self-contained file, index.html. Don't ask me anything, just build it.)

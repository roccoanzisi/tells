---
description: "External prompt, verbatim from a real user (lmarena-ai/arena-webdev-preferences, CC BY 4.0, row 75, id 019f5551-54aa-7c93-b856-784f3d095220); only the last line, the single-file instruction, is ours. Written by someone who never saw tells' rules."
expected_outcome: index.html that does what was asked; judged blind against other arms (scripts/h2h-judge.mjs).
tags: [ui, external, landing]
runs: 1
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Write, Edit, Glob, Grep, Bash, Skill, Agent]
---

Make a rough landing page for a bootstrapped govtech startup focused on automating SNAP application filtering

(Put it all in one self-contained file, index.html. Don't ask me anything, just build it.)

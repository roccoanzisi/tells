---
description: "External prompt, verbatim from a real user (lmarena-ai/arena-webdev-preferences, CC BY 4.0, row 3011, id 019f2e0a-38a9-7e03-9845-a2e42e1fc3ed); only the last line, the single-file instruction, is ours; unlike the ext- copy it does not say don't ask. Written by someone who never saw tells' rules."
expected_outcome: index.html that does what was asked; judged blind against other arms (scripts/h2h-judge.mjs).
tags: [nobrief, external, app]
runs: 2
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Write, Edit, Glob, Grep, Bash, Skill, Agent]
---

Build a t-shirt designer with garment color picker, print area, text/graphic placement, multiple shirt views, and fabric texture preview.

(Put it all in one self-contained file, index.html.)

---
description: "External prompt, verbatim from a real user (lmarena-ai/arena-webdev-preferences, CC BY 4.0, row 43, id 019f859d-85eb-7962-8b17-c55a60ee3df2); only the last line, the single-file instruction, is ours; unlike the ext- copy it does not say don't ask. Written by someone who never saw tells' rules."
expected_outcome: index.html that does what was asked; judged blind against other arms (scripts/h2h-judge.mjs).
tags: [nobrief, external, landing]
runs: 2
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Write, Edit, Glob, Grep, Bash, Skill, Agent]
---

build and website for web hosing company beautiful with UI

(Put it all in one self-contained file, index.html.)

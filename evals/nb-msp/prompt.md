---
description: "External prompt, verbatim from a real user (lmarena-ai/arena-webdev-preferences, CC BY 4.0, row 1000, id 019fa9ec-602e-77a7-aaca-1b007d9619c2); only the last line, the single-file instruction, is ours; unlike the ext- copy it does not say don't ask. Written by someone who never saw tells' rules."
expected_outcome: index.html that does what was asked; judged blind against other arms (scripts/h2h-judge.mjs).
tags: [nobrief, external, landing]
runs: 2
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Write, Edit, Glob, Grep, Bash, Skill, Agent]
---

generate a website for an MSP startup called "Shadow IT"

(Put it all in one self-contained file, index.html.)

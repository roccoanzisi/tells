---
description: "External prompt, verbatim from a real user (lmarena-ai/arena-webdev-preferences, CC BY 4.0, row 3050, id 019f5d38-131d-768f-805a-d04144328f99); only the last line, the single-file instruction, is ours. Written by someone who never saw tells' rules."
expected_outcome: index.html that does what was asked; judged blind against other arms (scripts/h2h-judge.mjs).
tags: [ui, external, app]
runs: 1
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Write, Edit, Glob, Grep, Bash, Skill, Agent]
---

Create a calculator.

(Put it all in one self-contained file, index.html. Don't ask me anything, just build it.)

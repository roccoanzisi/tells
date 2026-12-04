---
description: "External prompt, verbatim from a real user (lmarena-ai/arena-webdev-preferences, CC BY 4.0, row 123, id 019f70c7-eae5-796c-8428-bcdcd943ea53); only the last line, the single-file instruction, is ours. Written by someone who never saw tells' rules."
expected_outcome: index.html that does what was asked; judged blind against other arms (scripts/h2h-judge.mjs).
tags: [ui, external, landing]
runs: 1
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Write, Edit, Glob, Grep, Bash, Skill, Agent]
---

make a scroll drive website for a flower shop sells tulip

(Put it all in one self-contained file, index.html. Don't ask me anything, just build it.)

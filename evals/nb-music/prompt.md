---
description: "External prompt, verbatim from a real user (lmarena-ai/arena-webdev-preferences, CC BY 4.0, row 3006, id 019f7128-f75f-75ed-b602-994290eb7563); only the last line, the single-file instruction, is ours; unlike the ext- copy it does not say don't ask. Written by someone who never saw tells' rules."
expected_outcome: index.html that does what was asked; judged blind against other arms (scripts/h2h-judge.mjs).
tags: [nobrief, external, app]
runs: 2
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Write, Edit, Glob, Grep, Bash, Skill, Agent]
---

Create a procedural music machine! Have different sliders and buttons that can affect how the music sounds.

(Put it all in one self-contained file, index.html.)

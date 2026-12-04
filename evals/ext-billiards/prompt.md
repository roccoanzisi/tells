---
description: "External prompt, verbatim from a real user (lmarena-ai/arena-webdev-preferences, CC BY 4.0, row 365, id 019f2ad6-5ada-739d-9e09-cf12bc426c2d); only the last line, the single-file instruction, is ours. Written by someone who never saw tells' rules."
expected_outcome: index.html that does what was asked; judged blind against other arms (scripts/h2h-judge.mjs).
tags: [ui, external, game]
runs: 1
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Write, Edit, Glob, Grep, Bash, Skill, Agent]
---

Create a 2D billiards game with cue stick aiming, power slider, realistic ball physics, pocket detection, ball spin effects, and smooth collision animations.

(Put it all in one self-contained file, index.html. Don't ask me anything, just build it.)

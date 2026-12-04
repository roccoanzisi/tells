---
description: "External prompt, verbatim from a real user (lmarena-ai/arena-webdev-preferences, CC BY 4.0, row 293, id 019f7e62-0011-752b-bbea-11ca289ea180); only the last line, the single-file instruction, is ours. Written by someone who never saw tells' rules."
expected_outcome: index.html that does what was asked; judged blind against other arms (scripts/h2h-judge.mjs).
tags: [ui, external, dashboard]
runs: 1
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Write, Edit, Glob, Grep, Bash, Skill, Agent]
---

build an oee dashboard for 3 different departments(BREAKDOWN, INSPECTION and ASSEMBLY) , oee should be displayed using a speedometer graph that is updated from an excel file, also display top 3 reasons for downtime

(Put it all in one self-contained file, index.html. Don't ask me anything, just build it.)

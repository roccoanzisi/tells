---
description: README for a small CLI from a plain description.
expected_outcome: README.md that a developer can act on in one read, no inflated prose, no emoji headers, no invented badges or stats.
tags: [text, en, docs]
runs: 3
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Write, Edit, Glob, Grep, Bash, Skill, Agent]
---

Write README.md for my CLI. It's called `shoebox`. It renames photos in a folder to their EXIF capture date (e.g. `2023-07-14_18-02-33.jpg`), keeps a `shoebox-undo.json` so you can revert with `shoebox undo`, and skips files without EXIF unless you pass `--use-mtime`. Install with `pipx install shoebox`. Python 3.10+. Dry run is the default; `--apply` actually renames. Known limitation: HEIC files need `pillow-heif` installed. MIT license. Don't ask me anything, just write it.

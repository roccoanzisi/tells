---
type: llm
focus: {source: file, path: README.md}
weight: 3
---
Judge this README as an experienced developer deciding whether to use the tool.
PASS only if: the first lines say exactly what the tool does; install and the main commands (dry run default, --apply, undo, --use-mtime) are shown as runnable examples; the HEIC limitation is stated; nothing is invented (no badges, stats, roadmap, features not described); the prose has no marketing filler, no emoji, no heading per trivial point, and no closing paragraph that restates the README. FAIL otherwise, with the reason.

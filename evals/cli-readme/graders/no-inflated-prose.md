---
type: regex
pattern: "\\b(seamless(ly)?|effortless(ly)?|robust|powerful|leverag\\w+|delv\\w+|elevat\\w+|supercharg\\w+|unlock\\w*|streamlin\\w+|cutting-edge|game[- ]chang\\w+|hassle-free|blazing(ly)? fast)\\b|[\\u{1F300}-\\u{1FAFF}\\u{2600}-\\u{27BF}]"
flags: iu
match: not_contains
target: {source: file, path: README.md}
weight: 2
---

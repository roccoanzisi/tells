---
type: regex
pattern: "img\\.shields\\.io|badge|\\b\\d+(\\.\\d+)?[kK]\\+? (users|downloads|stars)|contributors? welcome|## (Acknowledg|Roadmap|Support)"
flags: i
match: not_contains
target: {source: file, path: README.md}
weight: 1
---

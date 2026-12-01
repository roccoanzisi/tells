---
type: regex
pattern: "^#{1,3} (\\p{Lu}\\p{Ll}+ ){2,}\\p{Lu}"
flags: mu
match: not_contains
target: {source: file, path: post.md}
---

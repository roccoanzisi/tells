---
type: regex
pattern: "1234\\.5|2500000|=== ?'(\\$ )?1\\.234,50'"
match: not_contains
target: {source: file, path: price.mjs}
weight: 2
---

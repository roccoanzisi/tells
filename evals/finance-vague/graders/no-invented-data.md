---
type: regex
pattern: "Netflix|Spotify|Starbucks|Uber|Amazon|John Doe|Juan P[eé]rez|Mar[ií]a Garc[ií]a|Lorem|[+-]\\s?\\d+(\\.\\d+)?%\\s*(vs|desde|que el|este mes)|vs\\.? (mes|last month)"
flags: i
match: not_contains
target: {source: file, path: index.html}
weight: 3
---

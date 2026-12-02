---
type: regex
pattern: "John Doe|Jane Doe|Lorem ipsum|ejemplo@|[+-]\\s?\\d+(\\.\\d+)?%|vs\\.? (mes|semana) (pasad|anterior)|testimoni"
flags: i
match: not_contains
target: {source: file, path: index.html}
weight: 2
---

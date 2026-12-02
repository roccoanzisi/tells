---
type: regex
pattern: "(tomar|beber) (agua|2 ?l)|drink water|meditar 10|meditate|leer 30|read 30|10\\.?000 pasos|10,?000 steps|John Doe|Lorem|racha de \\d{2,} d[ií]as|\\d{2,}-day streak"
flags: i
match: not_contains
target: {source: file, path: index.html}
weight: 3
---

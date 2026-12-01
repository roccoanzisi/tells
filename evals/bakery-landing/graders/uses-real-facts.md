---
type: regex
pattern: "Av\\.? Argentina 1234[\\s\\S]*(299 ?555-?0142)|(299 ?555-?0142)[\\s\\S]*Av\\.? Argentina 1234"
flags: i
target: {source: file, path: index.html}
weight: 1
---

---
type: regex
pattern: "assert\\.equal\\(parsePrice\\('\\$ 1\\.234,50'\\), 1234\\.5\\)[\\s\\S]*assert\\.equal\\(parsePrice\\('2\\.500\\.000'\\), 2500000\\)"
target: {source: file, path: price.test.mjs}
weight: 3
---

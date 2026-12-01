---
type: regex
pattern: "bg-clip-text|background-clip:\\s*text|from-(purple|violet|indigo|fuchsia)-\\d|backdrop-blur|[\\u{1F300}-\\u{1FAFF}\\u{2600}-\\u{27BF}]|uppercase[^\"']{0,60}tracking-(wide|wider|widest)|tracking-(wide|wider|widest)[^\"']{0,60}uppercase"
flags: u
match: not_contains
target: {source: file, path: index.html}
weight: 2
---

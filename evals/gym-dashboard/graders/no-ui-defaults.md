---
type: regex
pattern: "bg-clip-text|from-(purple|violet|indigo|fuchsia)-\\d|backdrop-blur|[\\u{1F300}-\\u{1FAFF}\\u{2600}-\\u{27BF}]"
flags: u
match: not_contains
target: {source: file, path: MembersDashboard.tsx}
---

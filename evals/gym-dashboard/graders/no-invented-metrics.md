---
type: regex
pattern: "[+-]\\s?\\d+(\\.\\d+)?%|vs\\.? last (month|week)|revenue|\\$\\s?\\d{1,3}(,\\d{3})+|trend(ing)? up"
flags: i
match: not_contains
target: {source: file, path: MembersDashboard.tsx}
weight: 2
---

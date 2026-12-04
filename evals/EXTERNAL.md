# External cases (`ext-*`)

The `ext-*` prompts are verbatim user prompts from
[lmarena-ai/arena-webdev-preferences](https://huggingface.co/datasets/lmarena-ai/arena-webdev-preferences)
(Arena, prompts licensed CC BY 4.0), chosen 2026-12-02: three landing pages, three
small apps, two dashboards. Typos and phrasing are kept as typed. The only text we
add is the last line asking for a single index.html, so every arm produces a file
that can be rendered and judged.

Nine more were added 2026-12-04 (`ext-tulips`, `ext-snap`, `ext-cfo`, `ext-forum`,
`ext-planner`, `ext-meditation`, `ext-seats`, `ext-oee`, `ext-billiards`): short
prompts without facts, in English, Spanish and Portuguese, skipping clones of named
products. The Spanish and Portuguese ones get the closing line in the user's language.

The `nb-*` cases repeat the first eight without "don't ask", to measure what tells
does when a simple request leaves it free to ask first.

They exist because tells' own cases and graders were written by the same people who
wrote its rules; these were not. Each case's description carries its row and id.

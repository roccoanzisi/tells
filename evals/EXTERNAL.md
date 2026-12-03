# External cases (`ext-*`)

The `ext-*` prompts are verbatim user prompts from
[lmarena-ai/arena-webdev-preferences](https://huggingface.co/datasets/lmarena-ai/arena-webdev-preferences)
(Arena, prompts licensed CC BY 4.0), chosen 2026-12-02: three landing pages, three
small apps, two dashboards. Typos and phrasing are kept as typed. The only text we
add is the last line asking for a single index.html, so every arm produces a file
that can be rendered and judged.

They exist because tells' own cases and graders were written by the same people who
wrote its rules; these were not. Each case's description carries its row and id.

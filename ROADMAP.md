# tells — roadmap

Long project, improved in measured rounds. Every round: measure → change → measure again.
A change that does not move the eval numbers (or that adds false positives) is reverted.

## Method per round

1. Run the eval suite (`claude plugin eval . --ablation with-without`) and the
   false-positive corpus (`npm run fp`). Record numbers in `CHANGELOG.md`.
2. Pick the biggest gap (worst case, noisiest rule, missed tell).
3. Change one thing. Re-run. Keep it only if with-plugin score rises and
   false positives do not.
4. Blind review of outputs (Claude subagent; Codex/agy/Gemini when installed).

## Rounds

- [ ] R0 — Research (agy): text, design, code, agent-behavior tells; plugin format.
- [ ] R1 — Architecture + rule format + detector core (zero deps, Node).
- [ ] R2 — Rule packs: text (en/es/pt), UI (HTML/CSS/JSX/Tailwind), code (JS/TS/Python), agent conduct.
- [ ] R3 — Hooks: PostToolUse feedback, Stop check, prompt-time brief reminder.
- [ ] R4 — Skills/commands: brief, check, judge, rewrite, registry.
- [ ] R5 — Blind judges: Claude subagents; optional Codex/agy/Gemini.
- [ ] R6 — Eval suite + false-positive corpus (human text/code from before 2022).
- [ ] R7 — First measured baseline vs plugin. Iterate.
- [ ] R8 — README (en + es), examples, publish to GitHub (ask first).

## Status

Started 2026-12-01. Currently: R0.

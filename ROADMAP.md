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
- [ ] R9 — No-Node path: bundle engine + rules into a mod (`hooks/register.js`,
      runs in-process). Caveats: Team/Enterprise `sec-default` skips user mods,
      no WSL / Desktop-SSH. Command hooks must stand down when the mod is active.

## Decisions

- 2026-12-01 Runtime: Node command hooks (exec via `bin/run.sh`). Node is not
  bundled with Claude Code (native binary), so without Node the hooks no-op and
  SessionStart says so once; skills fall back to reading files by hand.
- Stop hook reads `last_assistant_message` (documented); the transcript is not
  guaranteed complete at Stop time, so the unverified-claim check only blocks
  when the transcript is readable and shows no verification command this turn.
- Prompt/agent hook types cost a model call per event: not used by default.
- Closest prior art: zacharyinserra/ai-tells (MIT, detector + PostToolUse hook,
  ~80 rules prose/UI/code). tells differs by: brief + registry (before),
  conduct and commit hooks, test/reward-hacking rules, blind judges, es/pt,
  measured with/without via `claude plugin eval`. Credit it in the README.

## Status

Started 2026-12-01. Currently: R0.

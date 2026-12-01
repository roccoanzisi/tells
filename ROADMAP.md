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

- [x] R0 — Research (agy): text, design, code, agent-behavior tells; plugin format.
- [x] R1 — Architecture + rule format + detector core (zero deps, Node).
- [ ] R2 — Rule packs: text (en/es/pt), UI (HTML/CSS/JSX/Tailwind), code (JS/TS/Python), agent conduct.
- [x] R3 — Hooks: PostToolUse feedback, Stop check, prompt-time brief reminder.
- [x] R4 — Skills/commands: brief, check, judge, rewrite, registry.
- [x] R5 — Blind judges: Claude subagents; optional Codex/agy/Gemini.
- [x] R6 — Eval suite (7 cases) + corpora: human pre-2022 (862k words) and Gemini slop (33 pieces).
- [x] R2b — Label the slop corpus (slop / mixed / fine) with blind judges; report recall on slop and flag rate on fine separately. Tune rules on that.
- [ ] R2c — `tells shot`: real-browser screenshots + computed styles (fonts, colors, contrast, radii), desktop and mobile; blind judge sees the screenshots. Needed to beat Hallmark on UI.
- [ ] R2d — `tells crossjudge`: one opinion from codex / agy / gemini when installed.
- [ ] R7 — First measured baseline vs plugin. Iterate.
- [ ] R7b — Head-to-head vs competitors (see docs/COMPETITORS.md): UI cases vs Hallmark, impeccable, taste-skill, frontend-design; text cases vs stop-slop, ai-tells. Shared-ground and tells-only cases reported apart. Owner triggers it (cost).
- [ ] R8 — README (en + es), examples, publish to GitHub (ask first).
- [ ] R9 — No-Node path: bundle engine + rules into a mod (`hooks/register.js`,
      runs in-process). Caveats: Team/Enterprise `sec-default` skips user mods,
      no WSL / Desktop-SSH. Command hooks must stand down when the mod is active.

## Goal

Beat every anti-slop plugin on its own ground, measured (docs/COMPETITORS.md).
Effect over comfort: defaults always on the side that removes more slop.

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

Started 2026-12-01. Currently: R2 (rule packs, delegated to agy on branch r2-rules).

Open items:
- JSX extraction bug: string literals inside `{...}` attribute expressions (className={`...`}) leak into uitext. Fix in lib/extract.mjs markup().
- Plugin icon (.claude-plugin/icon.png, square PNG 512-2048 px).
- `tells shot` (headless screenshots) and `tells crossjudge` CLI commands used by the judge skill are not built yet.
- Held-out slop corpus from Claude (generate from the eval baseline arm) and from Codex.
- Binary files count as scanned files in `tells scan` output (no findings, just noise).

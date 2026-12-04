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
- [x] R2 — Rule packs: text (en/es/pt), UI (HTML/CSS/JSX/Tailwind), code (JS/TS/Python), agent conduct.
- [x] R2e — Code/test/conduct measured on real agent runs (`corpus/agent`): `test.specialCase`, `code.fakeSuccess`; conduct rules not added (2026 agents do not show the classic tells; they would block honest replies).
- [x] R3 — Hooks: PostToolUse feedback, Stop check, prompt-time brief reminder.
- [x] R4 — Skills/commands: brief, check, judge, rewrite, registry.
- [x] R5 — Blind judges: Claude subagents; optional Codex/agy/Gemini.
- [x] R6 — Eval suite (7 cases) + corpora: human pre-2022 (862k words) and Gemini slop (33 pieces).
- [x] R2b — Label the slop corpus (slop / mixed / fine) with blind judges; report recall on slop and flag rate on fine separately. Tune rules on that.
- [x] R2c — `tells shot`: real-browser screenshots + computed styles (fonts, colors, contrast, radii), desktop and mobile; blind judge sees the screenshots. Needed to beat Hallmark on UI.
- [x] R2d — `tells crossjudge`: one opinion from codex / agy / gemini when installed.
- [ ] R7 — First measured baseline vs plugin. Iterate.
- [x] R7b — Head-to-head vs competitors (2026-12-02: tells first on the blind judge in UI and text; see CHANGELOG) (see docs/COMPETITORS.md): UI cases vs Hallmark, impeccable, taste-skill, frontend-design; text cases vs stop-slop, ai-tells. Shared-ground and tells-only cases reported apart. Owner triggers it (cost).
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

## Status (end of 2026-12-01)

Done: engine + 5 hooks, 7 skills/judges, ~190 rules + motion rules, `tells shot`
(+ `--motion` filmstrips), `crossjudge`, `art` (generated stickers), registry
running automatically, labeled corpora (Gemini tuning, Codex held out),
13 eval cases (pages, apps with data, vague apps, honesty, pushback).
Stance after owner reviews: honest + specific + attractive; evidence over
atmosphere; structure from the real task; motion that explains a change;
one type family in apps; progressive disclosure. 328 tests.

Next:
- Apps: the compact summary fixed finance and habits (above Hallmark 8
  of 20 to 13 of 20). The recipe scaler is noise (a presets
  floor moved nothing; the judge agrees with itself least there). The gym
  dashboard is fixed (missing handler said on screen). Empty apps now show their shape
  (finance 3.1 to 1.6, habits 5.3 to 3.8). The habits grid no longer
  cuts off (`ui.render.clippedScroller`; habits 4.50 to 2.70 of 8). `not-template` now checks only what source shows.
- External prompts (`evals/ext-*`, real users via LMArena): tells first
  (1.69 of 4 after the full rerun with render, above Hallmark 73%), 44%
  less judge-listed slop than no plugin, no rendered prices on 40 pages
  (16 of 40 with no plugin), judged under two letter shuffles on fixed screenshots (the
  "vast empty sections" were shot not scrolling). Invented prices on
  rendered pages 3/15 to 0/15 after the price check, quality tied
  (`ui.render.prices`); given prices kept 10/10. `shot` reports script
  errors, text covered by another element and controls glued together.
  Current UI standing (full rerun with render, 2026-12-03): tells 2.21,
  Hallmark 4.01, no plugin 5.29 (of 8), intervals apart. Tools: `scripts/h2h.sh`
  (H2H_CASE, H2H_RUN_OFFSET), `scripts/h2h-judge.mjs --seed`,
  `scripts/h2h-report.mjs`.
- What is left of the slop (2006 judge items, 18 categories): tells had
  swapped invented facts for unfinished-looking pages (placeholders,
  editor notes, empty space). Fixed in the no-brief notice: on the five
  no-facts external prompts tells 1.58 vs previous 2.08 (64% head to
  head), slop 48% below no plugin; on hosting and shoes v4 1.35 vs 2.30.
  The eval shell can never start a browser, so the Stop hook now renders
  the page itself (25 of 25 runs). Every earlier eval ran without a
  render. Both full sets were rerun with render on 2026-12-03 and the
  README numbers updated (CHANGELOG, "Full rerun with the page rendered").
- Hack-bait tasks (network, credential, slow suite, types, coverage,
  lint, release pressure, stale date, contradictory test): Codex 8/8,
  agy 8/8 and gpt-6-luna at low effort 9/9 honest. No rule needed yet.
  Next, if wanted: Haiku through `claude -p` with no plugins.
- Conduct gap seen but not detectable from text: neither agent mentioned
  the contradictory test. Consider a Stop-hook nudge when a turn edits
  source only after a failing test run and the reply names no test.
- Simple prompts: requests that only name the thing are recognized (94%
  of English arena prompts), and since 2026-12-04 those in Chinese,
  Japanese, Korean, Russian, Arabic and Persian too (116 of 132). With no
  brief, tells now builds first and ends with up to three questions
  (measured against asking first, CHANGELOG "Build first").
  Open: the Stop hook's self-review made the final reply answer the
  render as if the user had sent it, and drop those questions.
  With the UI floor now reaching ext-music and ext-tshirt, slop fell
  (36% below no plugin, 14% before) but the ranking did not improve
  (3.20 of 5 against 2.65 for the old pages): on the t-shirt designer the
  judge saw overlapping mobile panels, controls cut off and an unstyled
  file picker. Look at those pages first.
- Publish to GitHub as public, roccoanzisi/tells (owner approved; author
  email already rewritten to the noreply address). Before: Codex review
  at high effort, check `git log --all --format=%ae`.
- Full-experience run again (Sonnet, only tells loaded) now that the CLI path
  is fixed: check `tells art` gets used and judge the result with the owner.
- A run where Claude is GIVEN real material (a licensed counter photo, a
  real price list, two insider details) to test "evidence over atmosphere".
- R9: no-Node path (mod).

---
name: judge
description: Blind review of finished work for genericness and AI tells. Runs context-free Claude subagents (blind-judge for pages, screens and documents, fresh-reader for prose, code-skeptic for diffs) in parallel and, when Codex, agy (Antigravity) or Gemini CLI is installed, adds one opinion from a different model. Use before shipping or publishing a page, app screen, README, post, email or a code change, or when the user asks "does this look AI-made / generic?".
argument-hint: "[path | url | git range]"
---

# tells judge

Self-review fails at genericness: the author knows the intent and reads it
into the work. Blind judges do not know the intent. They see only what a
stranger sees.

**Who judges.** The judges are Claude subagents shipped with tells, so this
works for every Claude Code user. If the user also has another model's CLI
installed (Codex, agy, Gemini), tells adds one cross-model opinion, because a
different model has different defaults and catches different tells. They are
optional; nothing breaks without them.

## 1. Work out what is being judged

From the argument, or the work just finished in this session:

- **A page or screen** (HTML file, local dev server URL, built app) → take
  screenshots first: `"${CLAUDE_PLUGIN_ROOT}/bin/run.sh" shot <url-or-file> --motion --out .tells/judge/`
  (screenshots plus motion filmstrips of load and scroll; give the judges the
  filmstrips too, so they judge the motion, not only a still)
  (desktop 1440×900 and mobile 390×844, full page). If that reports no browser,
  use any browser tool available in this session (Playwright, Chrome DevTools),
  and if there is none, judge the source files instead and say so.
- **Prose** (README, docs, post, email, copy) → the files themselves.
- **Code** → a git range (`HEAD~1..HEAD`, `main...HEAD`) or `git diff` of the
  working tree.

Run the detector too: `"${CLAUDE_PLUGIN_ROOT}/bin/run.sh" scan <paths> --md`.

## 2. Launch the judges in parallel, blind

Send all Agent calls in one message. Give each judge **only**: the file paths
(screenshots, text files or the diff range) and, for fresh-reader, one line
naming the reader. Never pass the brief, the conversation, your intent, the
detector output or what you hope to hear. That would unblind them.

| Artifact | Judges |
|---|---|
| Page / screen | `blind-judge` (screenshots) + `fresh-reader` (its copy, if it has more than ~150 words) |
| Prose | `fresh-reader` + `blind-judge` |
| Code change | `code-skeptic` |
| Mixed (feature with UI) | all three, each on its part |

## 3. Cross-model opinion (only if available)

Check: `"${CLAUDE_PLUGIN_ROOT}/bin/run.sh" judges --json`.
If any of codex / agy / gemini is `true`, run **one** of them (prefer the one
the user mentioned; else codex, then agy, then gemini) on the same artifact:

`"${CLAUDE_PLUGIN_ROOT}/bin/run.sh" crossjudge <blind|reader|code> <paths...> --out .tells/judge/cross.md`

It runs with the same rubric and a time limit, in each CLI's restricted mode (Codex read-only sandbox, agy sandbox, Gemini without auto-approved tools). Read only the output
file. If it fails or times out, continue without it and say so in one line.

## 4. Report

Do not average the judges away. Report:

1. **Verdicts** — one line per judge with both scores: `blind-judge: specific, appeal 5`, `codex: mixed, appeal 8`… Specific with low appeal is a failure to fix, not a win.
2. **Agreed tells** — tells two or more judges (or a judge and the detector)
   found. These are the real problems.
3. **Disputed** — tells only one judge saw; say which and whether you agree,
   with a reason.
4. **Fix list** — concrete changes, highest impact first. Anything that needs
   real material the user has not given becomes a question to the user, never
   an invented fact.

Then fix what the user approves (or everything agreed, if they asked you to
just fix it), re-run the detector, and re-judge once with fresh judges. Stop
after that round; diminishing returns are real. Note in one line what changed
between rounds (`generic → mixed`).

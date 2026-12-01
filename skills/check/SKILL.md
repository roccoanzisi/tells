---
name: check
description: Scan files, a folder or the current git diff for AI tells (prose, UI copy, interface code, source code, tests) with the tells detector, triage every finding as real or false positive, fix the real ones and re-scan. Use when the user asks to check, lint or "deslop" work, before a commit or release, or after tells hooks reported findings you have not handled yet.
argument-hint: "[path ... | --diff [ref]]"
---

# tells check

## 1. Scan

```
"${CLAUDE_PLUGIN_ROOT}/bin/run.sh" scan <paths>      # files or folders
"${CLAUDE_PLUGIN_ROOT}/bin/run.sh" scan --diff       # only lines added since HEAD
"${CLAUDE_PLUGIN_ROOT}/bin/run.sh" scan --diff main  # only lines added since main
```

No argument: scan the diff if this is a git repo with changes, otherwise ask
what to scan. Add `--md` for a table, `--json` if you need to process it.

If the run script prints nothing and exits 0 because Node is missing, say so
and do the check by reading the files against the `tells` skill instead.

## 2. Triage, one finding at a time

For each finding read the surrounding code or text and decide:

- **Real** → fix it (step 3).
- **False positive** → leave the text alone and add a waiver with the reason,
  so the next scan is quiet and the reason is on record:
  `tells-ignore <rule-id> -- <why>` in a comment on that line or the line
  above (in Markdown: `<!-- tells-ignore <rule-id> -- <why> -->`).
  Waive only with a reason a reviewer would accept ("quoting the phrase in a
  style guide", "real status indicator backed by live data"). "Not slop" is
  not a reason.

A cluster finding (several weak hits together) is real when the passage reads
inflated as a whole; fix the passage, not each word.

`"${CLAUDE_PLUGIN_ROOT}/bin/run.sh" explain <rule-id>` prints what a rule
looks for, why, its known false positives and its source.

## 3. Fix without making new slop

- Replace with information, not with a synonym. "Seamless integration" →
  what it integrates with and how many steps it takes. Swapping "delve" for
  "dive deep" fixes nothing.
- Never invent the missing fact. If the fix needs a number, a name, a quote or
  a screenshot that does not exist, leave a visible placeholder
  (`[needs: real monthly price]`) and list it for the user.
- In code, fixing a tell usually means deleting: the narrating comment, the
  wrapper used once, the catch that hides an error. For skipped or weakened
  tests, restore the real assertion and make the code pass it, or report that
  it cannot pass yet. Never weaken a test to make it green.
- Keep the author's voice and the project's brief (`.tells/brief.md`).

## 4. Re-scan and report

Run the same scan again. Report in a few lines: findings before → after,
what was fixed, what was waived and why, and what needs material from the
user. If the work is user-facing and about to ship, offer `/tells:judge`.

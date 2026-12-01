# tells — architecture

## Thesis

Slop is not a list of banned words. It is the absence of specific decisions:
the output could belong to any project, so it belongs to none. A tool that only
bans words produces the next wave of slop (purple gradients banned → cream,
terracotta and Fraunces everywhere). So tells works on three layers:

1. **Anchor** — make the work specific *before* it is written: a brief built
   from real facts (who, what material exists, what real-world thing it is
   like, what it must never look/sound like) and a registry of past projects
   so consecutive work does not converge.
2. **Catch** — a deterministic detector that runs on every edit and on the
   agent's own messages, reporting only what it is confident about.
3. **Judge** — blind reviewers with fresh context who see only the artifact
   and answer "what template is this?" Claude subagents always; Codex, agy or
   Gemini CLI as a cross-model second opinion when the user has them.

Hallmark and impeccable already go deep on web page design. tells covers the
whole surface an agent produces: prose, UI copy, interfaces, code, tests,
commit messages, and the agent's own conduct (claiming work it did not verify).
It coexists with them; it does not replace them.

## Runtime

- Node >= 18, zero dependencies. If Node is missing, hooks no-op and the
  session start message says so once.
- Every hook command is wrapped so a crash never blocks the user's work.
- Everything that runs per edit must finish in < 150 ms on a 2,000-line file.

## Layout

```
.claude-plugin/plugin.json      manifest (+ userConfig)
.claude-plugin/marketplace.json single-plugin marketplace for /plugin install
bin/tells.mjs                   CLI: scan, hook, brief, registry, judge helpers
lib/                            extractors, engine, scoring, config, report
rules/                          rule packs (JSON, data only)
hooks/hooks.json                event wiring
skills/<name>/SKILL.md          brief, check, judge, rewrite, registry, tells (floor)
agents/*.md                     blind-judge, fresh-reader, code-skeptic
evals/                          claude plugin eval cases (with/without plugin)
corpus/                         false-positive (human, pre-2022) and slop corpora
test/                           node:test unit tests per rule (bad/good examples)
```

## Rule format

Rules are data. Each rule carries its own evidence so it can be tested and
argued with:

```json
{
  "id": "text.en.delve",
  "domain": "text",            // text | copy | ui | code | test | conduct
  "langs": ["en"],
  "scope": "prose",            // prose | comment | string | css | class | html | code | message
  "severity": "weak",          // strong: report alone · weak: only in clusters · info
  "match": { "regex": "\\bdelv(e|es|ed|ing)\\b", "flags": "i" },
  "message": "\"delve\" is a top excess word in LLM prose since 2023.",
  "fix": "Say what you will actually do: look at, compare, measure.",
  "fp": "Fine in a quote or a text about the word itself.",
  "source": "https://...",
  "examples": { "bad": ["Let's delve into..."], "good": ["Here is how the cache fails."] }
}
```

Every rule must ship at least one bad and one good example; the test suite
fails otherwise.

## Scoring

- **strong** hits are reported individually.
- **weak** hits only count in density: more than N per 1,000 words (or per
  file for UI/code) within one domain. One "crucial" is a word; six "crucial,
  seamless, robust, leverage, elevate, delve" in 300 words is a tell.
- Output: findings plus a 0–100 "specificity" score per file, so rounds can be
  compared.

## Extraction (what each rule sees)

- `.md .mdx .txt .rst` → prose (code fences dropped).
- `.html .jsx .tsx .vue .svelte .astro` → visible text nodes (copy), class
  lists (Tailwind), inline styles and `<style>` (css), markup structure (html).
- `.css .scss .less` → css.
- Code files → comments, docstrings, string literals, identifiers, and
  structural checks (empty catch, skipped tests, ignore pragmas).
- Bash tool calls with `git commit -m` / `gh pr create --body` → message.
- The agent's final message (Stop hook, from the transcript) → conduct.

## Hooks

| Event | What it does | Blocks? |
|---|---|---|
| SessionStart | Injects the project brief (`.tells/brief.md`) if present, compact. Notes if Node is missing. | no |
| UserPromptSubmit | When the prompt asks to build/write something new and there is no brief, injects a 3-line reminder to anchor first. | no |
| PostToolUse Write/Edit/MultiEdit | Scans only the new content; returns findings as `additionalContext`. | no (opt-in block) |
| PreToolUse Bash | Commit/PR text with strong tells → deny with the reason, so it is rewritten. | yes, strong only |
| Stop | Checks the final message for unverified success claims and sycophancy. Asks once to fix (`stop_hook_active` guard). | once |

Quiet by default: no output when nothing strong was found.

## Configuration

- Plugin `userConfig`: mode (`coach` | `strict` | `off`), languages, domains, stop check on/off.
- Project `.tells/config.json`: disable rules, add banned/allowed words, thresholds.
- Inline waiver: `tells-ignore <rule-id> -- <reason>` on the line or the line above.

## Judges

- `agents/blind-judge.md`: gets only file paths or screenshots, never the
  brief or the conversation. Answers: what template/product does this look
  like; would a reader guess it is AI-made (0–10, why); the three most generic
  decisions; one concrete change that would make it unmistakably this project.
- `agents/fresh-reader.md`: reads prose as the intended audience.
- `agents/code-skeptic.md`: reads a diff looking for slop and reward hacking
  (weakened tests, swallowed errors, hardcoded expectations).
- The `judge` skill runs the Claude judges in parallel and, if `codex`, `agy`
  or `gemini` is on PATH, adds one cross-model opinion. Disagreement is reported,
  not averaged away.

## Measurement

`claude plugin eval . --ablation with-without` runs every case with and
without tells. Graders: a script grader (detector findings + specificity
score) and an LLM grader with the blind-judge rubric. The false-positive
corpus (human writing and code from before 2022) must stay under 1 strong
finding per 10,000 words.

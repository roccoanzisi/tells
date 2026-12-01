---
name: rewrite
description: Rewrite a text so it stops reading as AI-made, keeping every fact and the author's voice and adding none. For drafts, posts, emails, READMEs, docs, UI copy, bios and replies, in English, Spanish, Portuguese or any language. Use when the user asks to humanize, deslop, de-AI, clean up or "make it sound like me", or pastes a draft that reads generated.
argument-hint: "[file | pasted text]"
---

# tells rewrite

The goal is not to fool a detector. It is a text that carries information in
the author's own voice. A rewrite that swaps flagged words for synonyms keeps
every tell that matters: the shape, the padding, the claims with nothing
behind them.

## 1. Read for content first

List, for yourself, what the text actually says: facts, numbers, names,
decisions, asks. That list is the contract: the rewrite keeps all of it and
adds nothing. If the original has almost no content under the phrasing, say
so to the user instead of polishing air.

Find the voice: earlier messages by the same person, the project brief
(`.tells/brief.md`), their other writing in the repo. Match it. When there is
none, write plainly.

## 2. Scan

Save the text to a file if it is not one, then
`"${CLAUDE_PLUGIN_ROOT}/bin/run.sh" scan <file> --md`. The findings tell you
where to look; the rewrite fixes the passage, not the word.

## 3. Rewrite

- Lead with the point. Cut openers that announce what is coming, and closers
  that summarise what was just said or ask a question nobody needed.
- One claim per sentence, with its evidence or without the claim.
- Concrete over abstract: the number, the name, the example. Missing → mark
  `[needs: …]`, never invent.
- Vary sentence length because the content varies, not as decoration. Do not
  force lists into threes.
- Formatting only where it helps the reader: no bold scattered through
  sentences, no emoji bullets, no headings on a five-sentence text.
- Punctuation the language really uses. In Spanish and Portuguese, avoid
  calques from English (Title Case headings, em dashes where a comma or
  period belongs).
- Do not overcorrect: plain words like "important" or a single dash are fine.
  The test is whether a careful human writer would write this sentence here.

## 4. Verify

Re-scan the rewrite. Then compare against the content list from step 1:
nothing lost, nothing added. Show the user the rewrite, then a short list of
what changed in kind (not every edit) and any `[needs: …]` markers.

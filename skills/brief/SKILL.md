---
name: brief
description: Anchor a project in real specifics before anything is designed or written, so the result cannot be mistaken for any other project. Works for apps, tools, dashboards, games, sites, documents and campaigns. Writes .tells/brief.md (audience, real material, real-world referent, voice, anti-references, one signature) which tells then loads every session. Use when starting a new site, app, UI, document, README, post or campaign, when the user asks for something "not generic", or when tells reminds you there is no brief.
argument-hint: "[what is being made]"
---

# tells brief

Generic output comes from missing facts. When the model does not know who it
is for, what exists and what it should resemble, it fills every gap with the
average of everything it has seen. The brief closes those gaps before the
first line is written.

## 1. Read before asking

Look at what already exists: the repo (README, package.json, existing pages,
copy, assets, fonts, colors), any `DESIGN.md`/`design.md`, the user's message,
attached files. Run `"${CLAUDE_PLUGIN_ROOT}/bin/run.sh" registry check` to see
which past projects this one could be confused with.

## 2. Ask once, only for what you could not find

One message, numbered, skippable. Never ask what the repo already answers.

> Before I build, a few things so this does not come out generic:
> 1. **Who** is it for, and what do they do most often with it (the one task
>    that must be fastest)?
> 2. **Real material**: what do we actually have? The minimum that makes it
>    yours. For an app or tool: a sample of the real data it will handle
>    (a few rows, a screenshot of the spreadsheet or paper it replaces). For
>    a business or sales page: a phone photo of the place or product, the
>    current prices, and two or three details only an insider would tell.
>    I will not invent any of these.
> 3. **Referent**: what real-world thing or routine does it replace or
>    resemble? (a paper agenda, a ledger, a lab notebook, a train timetable,
>    a scoreboard, ordering at a counter)
> 4. **Not like**: what should it never look or sound like? A competitor, a
>    style you are tired of.
> 5. **Voice**: how does the person or company really talk? Paste a message
>    they wrote, if you can.
> Or say "go ahead" and I will infer and tell you what I assumed.

If the user says go ahead, infer, and mark every inferred line `(assumed)`.
Facts are never inferred: an unknown number, quote, logo or testimonial is
absent, not guessed.

## 3. Write `.tells/brief.md`

Start it with `"${CLAUDE_PLUGIN_ROOT}/bin/run.sh" brief init` (copies the template) or write it by hand from `${CLAUDE_PLUGIN_ROOT}/templates/brief.md`. Rules for filling it:

- **Every line must fail the swap test**: if the line would be true of a
  competitor or of any project in the category, it is not specific enough.
  "Modern, clean and user-friendly" fails. "For a 64-year-old who plans her
  week on paper and wants it to feel like her notebook" passes.
- **Material inventory** splits real (we have it), stand-in (placeholder slot,
  clearly marked) and absent (will not appear: no fake logos, metrics,
  testimonials).
- **Referent** is a physical or cultural thing, not an adjective. It gives
  materials, textures, words and structure to borrow from.
- **Signature**: the one thing someone would remember and describe to a
  friend. It must come from the real material or the referent.
- **Anti-references** include the closest generic template for the category
  and every registry project it overlaps with.
- **Mirror test**: write down what a different project in the same category
  would get from the same prompt. Then change one decision so this one would
  not.

## 4. Register and confirm

Show the user the brief in a few lines (not the whole file) and ask for
corrections once. When the project has visual identity, after the first
build run `"${CLAUDE_PLUGIN_ROOT}/bin/run.sh" registry add` so future projects
are kept from converging on it.

From now on the brief is loaded at session start. When a decision in the work
contradicts it, either follow the brief or update it on purpose; never drift.

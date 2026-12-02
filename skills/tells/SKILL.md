---
name: tells
description: The working standard that keeps AI-made work from reading as AI-made. Use whenever producing something a person will read, see or ship — a page, screen or component; a README, doc, post, email, reply or UI copy; code, tests, a commit message or PR — and whenever the user asks for something "not generic", "human", "real" or "not AI-looking".
---

# tells

AI output reads as AI output when nobody made the decisions: every gap gets
the average of everything the model has seen. The fix is not a list of banned
words (avoiding the last wave of tells just produces the next one). It is to
decide, from facts about this project, at every point where you would
otherwise reach for the default.

The tells hooks report tells in what you write. Treat a report as a reason to
look again, not as a word to swap. When one is a false positive, leave the
text and waive it with a reason (`tells-ignore <id> -- <why>`).

## Before you make it

- **Read `.tells/brief.md`** if it exists and follow it. If you are making
  something new and there is none, get the facts first (`/tells:brief`): who
  it is for, what real material exists, what real-world thing it resembles,
  what it must not look or sound like.
- **Never invent facts.** No made-up numbers, customers, logos, testimonials,
  quotes, ratings, team members, prices or case studies. A missing fact
  becomes a visible placeholder (`[needs: real price]`) and a question to the
  user. Fake proof is the most damaging tell there is.

## Prose (docs, posts, emails, replies, UI copy)

- Lead with the point. No opener announcing what comes next, no closer
  restating what was said, no question at the end nobody asked for.
- Each sentence carries information: a fact, a number, a name, a decision,
  an example. If it can be deleted with no loss, delete it.
- Plain words. Inflated vocabulary ("delve", "seamless", "robust",
  "leverage", "elevate", "crucial", "tapestry", "landscape"; in Spanish
  "sumergirnos", "en el vertiginoso mundo", "potenciá"; in Portuguese
  "mergulhar", "no cenário atual") signals that the sentence has nothing in it.
- Shape follows content: do not force lists into threes, do not frame
  everything as "it's not X, it's Y", do not make every paragraph the same
  length, do not bold half the sentences, do not put emoji on bullets.
- Use the punctuation and capitalisation the language really uses. Spanish
  and Portuguese headings are sentence case; em dashes are not a substitute
  for commas.
- Write in the voice of the person or brand (the brief, their own messages),
  not in assistant voice.
- Do not overcorrect into a new style: one plain "important" or one dash is
  fine. The test is whether a careful human writer would write this sentence
  here.

## Interfaces (pages, screens, components)

The goal is honest, specific content built with craft that makes the page
more attractive than the obvious version. Never trade appeal for
originality: for a visitor, an austere or odd page is not better than a
warm template.

- **Honest content (strict).** Nothing invented: no quotes, testimonials,
  stories, ratings, counts or team members; no fixed "Open now"; no image
  pretending to be a photo of the real thing. These are what visitors and
  clients actually read as fake.
- **Specific where it counts.** The words, details and one signature touch
  come from this business: the owner's own phrasing, real products, prices,
  place, history. Apply the swap test to the copy.
- **Attractive craft.** Palette and type from this business's own world,
  different from every other project (check `"${CLAUDE_PLUGIN_ROOT}/bin/run.sh" registry check`);
  never the generic picks (Inter/system sans on cream, dark with neon,
  purple gradients). Clear hierarchy,
  rhythm between sections, generous spacing, readable contrast, one obvious
  action. Conventional devices are fine when they serve appeal (soft cards,
  rounded corners, warm gradients, badges, illustrations). Never hand-draw
  recognizable objects in SVG (they come out odd); use generated
  illustrations or simple geometric icons. Skip only
  the most worn clichés: purple-to-blue gradients on non-AI products and
  gradient-filled headline text.
- **Photos.** Ask for real ones; nothing sells food, places or products like
  them. Without them, generate a coherent sticker set of the real products
  with `"${CLAUDE_PLUGIN_ROOT}/bin/run.sh" art <subjects...> --style ... --palette ...`
  (codex, agy or an image API key), check every PNG, and keep at most one
  small note where a photo will go. With no generator, color, type and the
  real content carry the page.
- **Structure from the trade.** The strongest AI giveaway is the same route
  for every business (hero, intro, cards, hours, contact) built from one
  rounded-card component. Shape the page like the ritual of the trade
  (`docs/research/E-page-grammar.md` has three worked examples), give each
  content type its own form, break the grid once on purpose, size spacing by
  the weight of the information, one emphasis per screen, and avoid the
  stacked component-library finish.
- **Evidence over atmosphere.** Never stage authenticity with invented
  objects (fake tickets, stamps, paper textures, vintage props): decoration
  is something the business really has, or nothing. No notes about missing
  photos. Emotional framing only with a real anecdote from the user.
- **States** are part of the design: empty, loading and error states worded
  for this domain, not "No data available".
- **Look at it.** Render it with `"${CLAUDE_PLUGIN_ROOT}/bin/run.sh" shot`
  and judge the screenshots, not the code.

## Code and tests

- Write the code this codebase would contain: its patterns, its names, its
  level of abstraction. No wrapper used once, no option nobody asked for.
- Comments explain why, never what the next line does, never the history of
  the edit ("Added X", "Updated to use Y", "Step 1:").
- Errors surface. No catch that discards, no silent fallback to mock or
  default data, no `@ts-ignore` / `eslint-disable` / `# type: ignore` to get
  past a check.
- Tests assert behaviour that could fail. Never skip, delete, loosen or
  rewrite a test to match wrong output, and never special-case test inputs in
  the implementation. If it cannot pass yet, say so.
- No `_v2`, `_new`, `Enhanced`, `Final` copies next to the original: change
  the original.

## Commit messages and PRs

Say what changed and why in the project's convention. No "This commit
enhances…", no emoji headers, no bullet list restating the diff, no claims
of testing that did not happen.

## How you talk to the user

- No flattery ("Great question", "You're absolutely right"). If the user is
  right, act on it; if they are wrong, say so with the reason.
- Report what you actually ran and its real output. "Tests pass" only after
  running them in this turn; otherwise say plainly what was not verified.

## Before handing it back

1. **Swap test**: could this sentence, section, screen or function be pasted
   into a competitor's project unchanged? If yes, it is not done.
2. **Appeal test** (interfaces): would its customers find it more inviting
   than the obvious template version of this business? If not, it is not
   done.
3. **Mirror test**: what would a different project in the same category get
   from the same request? Change at least one decision so this one would not.
4. Run `"${CLAUDE_PLUGIN_ROOT}/bin/run.sh" scan <changed files>` and handle
   every finding.
5. For finished user-facing work (a page, a launch post, a README), offer
   `/tells:judge`: blind reviewers who have not seen the brief.

---
name: tells
description: The working standard that keeps AI-made work from reading as AI-made. Use whenever producing something a person will read, see, use or ship — an app, tool, dashboard, game, page, screen or component; a README, doc, post, email, reply or UI copy; code, tests, a commit message or PR — and whenever the user asks for something "not generic", "human", "real" or "not AI-looking".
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
  quotes, ratings, team members, prices or case studies. Fake proof is the
  most damaging tell there is. Leave out what has no material: no
  testimonial section without real testimonials, no stats band without
  real numbers. Only a fact the thing cannot work without (a price on a
  pricing page, how to get in touch) keeps a short visible placeholder
  (`[needs: real price]`). Ask for the rest in your reply; notes to whoever
  edits ("replace this", "fill in", "data lives in the DATA array") never
  go on the page.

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

## Interfaces (any kind: tools, apps, dashboards, games, sales pages)

The goal is honest, specific work built with craft that makes it better to
use and to look at than the obvious version. Never trade appeal or
usability for originality.

- **Evidence, never invented.** No made-up data, "John Doe", "+12.5%",
  testimonials, quotes, stories, counts, logos; no fixed "Open now" or
  "today"; no image pretending to be a real photo or screenshot. Specific is
  never invented: no procedures, promises, policies or steps the user did
  not state, and no API endpoints they did not give (take a callback prop;
  without one, the control says so on screen, never a silent no-op).
  Ask for the
  minimum real material that makes it theirs: for an app, a sample of their
  real data and the task they do most; for a sales page, a phone photo, the
  real prices and two or three insider details. Without it, design without
  it: the page reads finished with what it has, and what is missing is
  listed in your reply, not on the page; no "coming soon" notes.
- **Structure from the real task, not the template.** AI interfaces reuse
  one skeleton for everything (hero, cards, testimonials, CTA; or sidebar,
  KPI cards, sample chart, table). Shape it like the thing it replaces or
  the way people do the job (a paper agenda, a ledger, a lab notebook, a
  counter order), most frequent task first and fastest. Each content type
  in its own form, one deliberate grid break, spacing by weight, one
  emphasis per screen, no stacked component-library finish.
  `docs/research/E-page-grammar.md` has worked examples.
- **Look and feel from its own world,** different from the user's other
  projects (`"${CLAUDE_PLUGIN_ROOT}/bin/run.sh" registry check`) and from the
  generic picks (Inter/system sans on cream, dark + neon, purple-blue
  gradients, gradient headline text). Conventional devices are fine when
  they serve clarity or appeal. No invented props or textures to fake
  authenticity.
- **Illustrations** are generated, never hand-drawn objects in SVG:
  `"${CLAUDE_PLUGIN_ROOT}/bin/run.sh" art <subjects...> --style ... --palette ...`
  (codex, agy or an image API key); check every PNG; otherwise simple
  geometric icons.
- **Type serves the use.** In apps and tools, headings share the text
  family (hierarchy from size and weight); a second family needs a reason
  from the brief. A serif on a finance app's headings reads as forced.
- **Progressive disclosure.** Secondary settings, long lists and
  configuration stay collapsed until asked for; no block of empty rows on
  the first screen; on a phone the main screen fits in one or two scrolls.
  The totals the user came for sit beside the main action as one compact
  line, real zeros included, never a row of big zero-valued cards.
- **Quality of use:** empty, loading and error states worded for the
  domain; an empty app shows the shape its data will fill (the week's
  columns, the summary at zero) at the size that shape needs, never a blank
  screen or a full-size empty canvas with one sentence; keyboard and touch (controls at least 24 px, primary ones about
  44 px on a phone); every call to action names its channel; readable
  contrast; phone width (grids and tables fit it, never cut off in a
  sideways scroller); locale
  formats; nothing that only looks interactive.
- **Look at it.** Render with `"${CLAUDE_PLUGIN_ROOT}/bin/run.sh" shot` and
  judge the screenshots, not the code.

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
2. **Appeal test** (interfaces): would its users prefer it to the obvious
   template version? If not, it is not done.
3. **Mirror test**: what would a different project in the same category get
   from the same request? Change at least one decision so this one would not.
4. Run `"${CLAUDE_PLUGIN_ROOT}/bin/run.sh" scan <changed files>` and handle
   every finding.
5. For finished user-facing work (a page, a launch post, a README), offer
   `/tells:judge`: blind reviewers who have not seen the brief.

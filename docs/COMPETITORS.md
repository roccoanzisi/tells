# Competitors (checked 2026-12-01)

Stars measure popularity, not effect. None of these publishes a with/without
measurement of its own effect. Goal: beat each one on its own ground, measured.

| Plugin / skill | Stars | Covers | How |
|---|---|---|---|
| nextlevelbuilder/ui-ux-pro-max-skill | 157k | UI design | Style catalog (BM25). Not anti-slop: includes glassmorphism/neumorphism. |
| Leonxlnx/taste-skill | 124k | Web design | Prompt rules, 13 variants. |
| pbakaus/impeccable | 120k | UI design | Deterministic detector + hooks (SessionStart/PostToolUse/Stop) + 24 commands. |
| Nutlope/hallmark | 64k | Web pages | sloplint in a real browser at 8 widths, fresh-context reviewer, dealt themes, Floor/Reflex gates. |
| anthropics frontend-design | (49k repo) | UI design | Prompt-only skill. |
| hardikpandya/stop-slop | 19k | English prose | Prompt-only skill file. |
| AIScientists-Dev/academic-humanizer | 6.9k | Papers | Prompt rewrite. |
| epoko77-ai/im-not-ai | 6.9k | Korean prose | Prompt rewrite, 71 patterns. |
| ItsssssJack/SlopMonster | 1.4k | Copy | Lint → cleanse with a rival model → lint again. |
| Dodaios/ste80-humanizer | 1.2k | Technical prose | Rewrite toward Simplified Technical English. |
| felipebasurto/unslop-ui | 1k | UI copy, charts | Prompt rules. |
| JCarterJohnson/vibecoded-design-tells | 557 | Data | Reddit-mined ranking of visual tells (3.2M posts). Useful evidence. |
| zacharyinserra/ai-tells | 4 | Prose, UI, some code | Zero-dep linter (~80 rules) + PostToolUse hook; FP tuned on pre-AI READMEs (~2% of files). MIT. Closest to tells. |

## Who is strongest where

- **Web pages:** Hallmark (checks the rendered page, not the source) and
  impeccable (detector in hooks). These are the real rivals in UI.
- **Prose:** stop-slop by reach; ai-tells by method (measured false positives).
- **Second model:** SlopMonster is the only one that uses a rival model.
- **Code, tests, agent conduct, commits, briefs, cross-project registry,
  Spanish/Portuguese:** nobody. tells wins by absence here, but it is unmeasured.

## Plan to beat them (in order)

1. **Make it measurable.** Head-to-head `claude plugin eval` runs on the same
   cases and model: tells vs Hallmark, impeccable, taste-skill and
   frontend-design on UI cases; tells vs stop-slop and ai-tells on text cases;
   plus no plugin. Report shared-ground cases separately from tells-only
   cases (bugfix honesty, pushback) so the comparison is fair. Every loss
   sets the next round. Runs only when the owner asks (cost).
2. **UI: render, do not read.** `tells shot`: real-browser screenshots plus
   computed styles (actual fonts, colors, contrast, radii) at desktop and
   mobile; feed the screenshots to the blind judge. Without this tells
   cannot beat Hallmark on design.
3. **Text: tune on labeled data.** Label the slop corpus (slop / mixed / fine)
   with blind judges; report recall on "slop" and flag rate on "fine"
   separately; tune rules without flagging good text.
4. **Measure what only tells does:** unverified-claim stop, weakened tests,
   commit messages, brief, registry, cross-model judge.

Do not copy their ban lists: chasing the last wave of tells creates the next.

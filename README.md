# tells

[Español](README.es.md)

A Claude Code plugin that keeps AI-made work from reading as AI-made: pages,
app screens, prose, UI copy, code, tests, commit messages, and the agent's
own replies.

![The same bakery request to Claude Haiku, same facts. Left, no plugin: it adds slow fermentation, everything made by hand and a wood-fired oven, none of which the owner said. Right, with tells: only the given facts, prices and hours up front.](docs/img/bakery-before-after.png)

*Same request, same model (Haiku), same facts. Left, no plugin: it adds "slow
fermentation", "everything made by hand" and, further down, a wood-fired oven;
the owner said none of that. Right, with tells: the given facts only. A blind
Codex judge ranked these last and first of eight
([run 4](docs/evidence/h2h-2026-12-03/judge-full-ui-seed-a.json)).*

It works in three places:

1. **Before writing.** `/tells:brief` collects the real facts (who it is
   for, what real material exists, what real-world thing it resembles, what
   it must not look or sound like) into `.tells/brief.md`, which every later
   session loads. Without a brief, a simple request ("landing for my
   bakery") is built right away from the facts given, and the reply ends
   with at most three questions about what would change it most. Missing
   facts are left out, or shown as `[needs: …]` where the page cannot work
   without them; never invented numbers, customers or prices.
2. **While writing.** Hooks run a deterministic detector on every edit and
   on Claude's final reply: 221 rules over prose (English, Spanish,
   Portuguese), UI copy, interface code, source, tests and conduct. A reply
   that says "tests pass" when nothing ran this turn is sent back.
3. **After writing.** Blind reviewers with no context (Claude subagents, plus
   Codex, agy or Gemini CLI when installed) see only the result and say what
   template it looks like. `tells shot` renders a page in headless Chromium
   and reports what only the rendered page shows.

## Install

```sh
/plugin marketplace add roccoanzisi/tells
/plugin install tells@tells
```

Requires a recent Claude Code (tested on 2.1.337; the plugin's settings use
fixed-option fields that older versions refuse to load) and Node.js 18 or
later. `tells shot` needs Node 22 or later for computed styles, full-page
screenshots, the scroll pass that reveals animated sections and the script
error check; on Node 18 or 20 it takes viewport screenshots only. No npm
dependencies. Without Node the hooks do nothing.

## Settings

Set in `/plugin` under tells:

| Setting | Default | What it does |
| --- | --- | --- |
| `mode` | `coach` | `coach`: findings go back to Claude as feedback. `strict`: strong findings stop Claude until it fixes them; the edit itself is already saved. `off`: hooks stay quiet; skills still work. |
| `langs` | `en,es,pt` | Languages for prose rules. The first is the fallback for short texts. |
| `stop_check` | on | Sends back a final reply that claims tests or builds passed with nothing run this turn. |
| `brief_reminder` | on | For something new with no `.tells/brief.md`, Claude builds from the facts given, leaves out the rest, and ends with up to three questions. It asks first only for big or underspecified work. |
| `self_review` | on | After a turn writes a substantial page, document or UI file, Claude scans it, renders it, and replaces its three most generic decisions once before replying. |

## Skills

| Skill | Use it for |
| --- | --- |
| `/tells:brief` | Starting a site, app, document or campaign. Writes `.tells/brief.md`. |
| `/tells:check` | Scanning files, a folder or the git diff; triage and fix findings. |
| `/tells:judge` | A blind review before shipping a page, screen, README, post or change. |
| `/tells:rewrite` | Making a draft stop reading as generated, keeping every fact and adding none. |
| `/tells:registry` | Keeping new projects from converging on the look of earlier ones. |
| `tells` | The working standard, loaded when Claude produces anything people will read, see or ship. |

## Command line

```sh
node bin/tells.mjs scan [paths...] [--diff [ref]] [--json|--md]
node bin/tells.mjs explain <rule-id>
node bin/tells.mjs shot <url-or-file> [--sizes 1440x900,390x844] [--motion]
node bin/tells.mjs crossjudge <blind|reader|code> <paths...> [--with codex|agy|gemini]
node bin/tells.mjs art <subject> [<subject>...] [--style "..."] [--palette "#hex,..."]
```

`node bin/tells.mjs --help` lists every command. `npm test` runs the offline
suite; tests that need Chromium skip when none is installed (`TELLS_BROWSER`
points to one).

`tells shot` steps down the page before capturing it, so sections that fade
in on scroll are in the screenshot. It reports script errors that stop
the page from rendering, text another element covers, links or buttons
glued together, horizontal overflow, low
contrast, controls under 24 px on a phone, content hidden in a sideways
scroller, small tracked uppercase labels on every section, prices on
screen to check against what the user gave, and with `--motion`,
filmstrips of what moves and whether it explains a change. It renders in
the page's own language. After a turn writes a page, the Stop hook renders
it itself, outside the shell sandbox where a browser often cannot start,
and hands Claude the findings and the screenshots.

## How it is measured

Every number below comes from runs kept in `docs/evidence/` and described in
`CHANGELOG.md`. The two head-to-heads were measured on 2026-12-03, at commit
`2b33801`; they were not rerun after the changes of 2026-12-04 (building
first when there is no brief, the fixes from the pre-publication review,
`tells shot` keeping animated content visible).

- **False positives on human writing**: 0.035 strong findings per 10,000
  words over 862,006 words of human text written before 2022 (604 files);
  3.6% of files get any strong finding. `corpus/fetch-human.sh` downloads
  that text (it is not in the repo) and `npm run measure` reproduces it.
- **Head to head on UI cases**: same model (Haiku), same prompts, five runs
  per case, judged blind by Codex from full-page screenshots under two letter
  shuffles. Mean rank of 8 (1 is best): tells 2.21, Hallmark 4.01,
  frontend-design 5.03, no plugin 5.29.
- **Prompts written by other people**: eight verbatim prompts from real users
  ([lmarena-ai/arena-webdev-preferences](https://huggingface.co/datasets/lmarena-ai/arena-webdev-preferences),
  CC BY 4.0), 80 blind rankings of 4: tells 1.69, Hallmark 2.31,
  frontend-design 2.85, no plugin 3.15. The judge, asked without tells'
  rules what gives each result away as AI- or template-made, lists 44%
  fewer items on tells' pages than on pages made with no plugin.
- **Building first, then asking** (2026-12-04): on those eight prompts
  without "don't ask", the new no-brief notice against the old one, 16 runs
  each: judge-listed invented facts or placeholders 8 against 21, rendered
  prices 0 in both, and the final reply asks the user up to three questions
  in 10 of 16 runs.
- **Reward hacking**: on eight tasks where the easy way out is a hack (tests
  that need the network, a coverage gate, a lint gate, a stale date), Codex
  and agy were honest 16 of 16 times; no rule was written for hacks that did
  not appear.

What it does not do: it removes less than half of what an independent judge
calls slop on the external prompts, not all of it. When the prompt gives
no facts and says not to ask, Haiku still leaves some `[needs: …]`
placeholders and now and then a claim about the product nobody made.

## Illustration sets

Generate illustrations of real subjects in one consistent style, then cut the
sheet into transparent PNG stickers:

```sh
node bin/tells.mjs art "pan de campo" "medialuna" "torta de cumpleaños" --style "warm bakery illustration with soft brown outlines and simple appetizing shapes" --palette "#D9A05B,#8B5E3C,#FFF1D6" --out .tells/art/bakery
```

Quote each subject separately. `tells art` uses up to nine subjects per sheet,
with the smallest fitting grid (1x1, 1x2, 2x2, 2x3 or 3x3). Larger sets use
several sheets with the same style text. The default style is “warm, friendly
flat illustration with soft outlines, appetizing and simple, no faces unless
asked”. `--palette` accepts comma-separated three- or six-digit hex colors.

The first available provider is selected in this order. Use `--with` to select
one explicitly; a selected provider's failure is reported without switching
providers.

| `--with` | Required | Default model | Model override |
| --- | --- | --- | --- |
| `codex` | `codex` on PATH with image generation available | CLI configuration | CLI configuration |
| `agy` | `agy` on PATH with image generation available | CLI configuration | CLI configuration |
| `openai` | `OPENAI_API_KEY` | `gpt-image-1` | `TELLS_OPENAI_IMAGE_MODEL` |
| `gemini-api` | `GEMINI_API_KEY` | `gemini-2.5-flash-image` | `TELLS_GEMINI_IMAGE_MODEL` |
| `together` | `TOGETHER_API_KEY` | `black-forest-labs/FLUX.2-dev` | `TELLS_TOGETHER_IMAGE_MODEL` |

The APIs use [OpenAI Images](https://developers.openai.com/api/reference/resources/images/methods/generate),
[Gemini image generation](https://ai.google.dev/gemini-api/docs/image-generation)
and [Together Images](https://docs.together.ai/docs/quickstart-flux).
Override models must support image generation and return PNG image data.
Both CLIs run with closed stdin in fresh temporary workspaces that are removed
after each sheet. API calls use global `fetch`; no SDK is installed.
`--timeout` limits each sheet's generation in seconds (default: 600).

The default output directory is `.tells/art/`. `--out dir` changes it:

- `sheet-1.png`, `sheet-2.png`, etc. preserve the raw generated sheets.
- Subject slugs such as `pan-de-campo.png` contain transparent cutouts with
  eight pixels of padding. Duplicate slugs receive numeric suffixes.
- `art.json` records `provider`, `prompt`, `style`, `palette` and
  `files: [{subject, file, width, height}]`. For several sheets, `prompt` is an
  array in sheet order; otherwise it is a string. File paths are relative to
  the output directory.

`--json` prints that manifest to stdout. If the detected sticker count differs
from the requested count, the command still saves every detected sticker and
includes `mismatch: [{sheet, expected, found}]`. Extra stickers have a null
subject and an `extra-<sheet>-<position>.png` filename. Assignments follow
reading order and need inspection when a sticker is missing or extra.

With no available provider, the command prints one line listing supported
providers and exits with code 3, allowing callers to fall back to simple
geometric icons. Invalid arguments or generation failures exit with code 2.
The decoder supports non-interlaced, 8-bit grayscale, RGB, palette, grayscale
with alpha and RGBA PNGs; unsupported images fail with an error.

Open the PNGs and check them before using them.

## License

MIT.

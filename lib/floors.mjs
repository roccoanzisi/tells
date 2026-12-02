// What tells injects at the moment the user asks for new work. Kept short:
// it is read on every matching prompt, and it is the main lever on the output.

// JavaScript's \b and \w are ASCII-only, so "creá" or "diseñá" would not match: use Unicode letters.
const unicode = re => new RegExp(re.source.replaceAll('\\b', '(?:(?<![\\p{L}\\p{N}_])(?=[\\p{L}\\p{N}_])|(?<=[\\p{L}\\p{N}_])(?![\\p{L}\\p{N}_]))').replaceAll('\\w', '[\\p{L}\\p{N}_]'), 'iu');

const rawIntents = {
  ui: /\b(?:landing|website|web ?site|site|web ?page|page|homepage|home page|screen|ui|interface|component|dashboard|layout|portfolio|template|mockup|app|apps|pwa|webapp|tool|tracker|calculator|converter|planner|editor|game|extension|widget|form|p[aá]gina|sitio|web|pantalla|interfaz|componente|tablero|plantilla|aplicaci[oó]n|herramienta|calculadora|conversor|planificador|agenda|juego|extensi[oó]n|formulario|tela|painel|aplicativo|ferramenta|jogo)\b/iu,
  prose: /\b(?:readme|docs?|documentation|post|blog|article|essay|newsletter|email|e-mail|mail|letter|bio|copy|announcement|press release|changelog|tweet|thread|linkedin|caption|description|art[ií]culo|nota|correo|carta|mensaje|anuncio|rese[ñn]a|descripci[oó]n|publicaci[oó]n|artigo|mensagem|legenda|descri[cç][aã]o|publica[cç][aã]o|texto|text)\b/iu,
  code: /\b(?:fix|bug|implement|refactor|feature|function|endpoint|api|test|tests|failing|error|crash|ci|arregl\w*|correg\w*|implement\w*|funci[oó]n|prueba|pruebas|falla|conserta\w*|corrig\w*|fun[cç][aã]o|teste|testes)\b/iu,
  create: /\b(?:build|create|make|design|write|draft|generate|redesign|rewrite|compose|need|want|cre[aá]\w*|hac\w*|haz|arm\w*|dise[ñn]\w*|escrib\w*|redact\w*|gener\w*|necesito|quiero|cri\w*|fa[cz]\w*|escrev\w*|redij\w*|ger\w*|preciso|quero)\b/iu,
};
export const intents = Object.fromEntries(Object.entries(rawIntents).map(([k, re]) => [k, unicode(re)]));

export function classify(prompt) {
  const text = String(prompt || '');
  const kinds = [];
  if (intents.create.test(text) && intents.ui.test(text)) kinds.push('ui');
  if (intents.create.test(text) && intents.prose.test(text)) kinds.push('prose');
  if (intents.code.test(text)) kinds.push('code');
  return kinds;
}

export const floors = {
  ui: `tells — new interface (any kind: a tool, an app, a dashboard, a game, a sales page). Goal: honest and specific, with craft that makes it better to use and to look at than the obvious version. Never trade appeal or usability for originality.
1. Evidence, never invented: use only what the user gave or the repo holds. No made-up data, names ("John Doe"), metrics ("+12.5%"), testimonials, ratings, quotes, stories, counts, team members or logos; no hardcoded live status ("Open now", "3 online", a weekday highlighted as "today"); no image pretending to be a real photo or screenshot. Ask for the minimum real material that makes it theirs (for an app: a sample of their real data and the task they do most often; for a sales page: a phone photo, the real prices, two or three details only an insider knows). Missing → ask, or design without it and list it in your reply; never notes like "photos coming soon".
2. Structure from the real task or ritual, not the template. AI interfaces give themselves away by using the same skeleton for everything: hero + cards + testimonials + CTA for pages; sidebar + KPI cards + sample chart + table for apps. Instead, shape it like the thing it replaces or the way people actually do the job (a paper agenda's week spread, a ledger, a lab notebook, a counter order, a scoreboard), with the most frequent task first and fastest (in an app, the first screen is that action, e.g. logging an expense; never a row of zero-valued metrics or empty charts before the user has any data). Give each content type its own form (a timetable, a list, a form, a canvas), break the grid once on purpose, spacing by the weight of the information, one emphasis per screen, no stacked component-library finish (pill buttons + soft shadows + faint borders + rounded panels everywhere).
3. Look and feel from its own world: palette and type from the subject, its users and the feeling it should give, different from the user's other projects and from the generic picks (Inter/system sans on cream, dark + neon accent, purple-blue gradients, gradient headline text). Type serves the use: in apps and tools, headings use the same family as the text and hierarchy comes from size and weight; add a second family only for a reason you can state from the brief (a brand logotype, a game's world), never to give a utility "character". A serif or display face on the headings of a finance or productivity app reads as forced. Conventional devices (cards, rounded corners, gradients, icons) are fine when they serve clarity or appeal. Evidence over atmosphere: no invented props or textures to fake authenticity.
4. Illustrations: never hand-draw recognizable objects in SVG (they come out wrong). Generate a coherent set with \`"\${CLAUDE_PLUGIN_ROOT}/bin/run.sh" art "<subject>" ... --style "<one sentence>" --palette "<colors>"\` (needs codex, agy or an image API key), check every PNG, or use simple geometric icons.
5. Motion, where generated interfaces give themselves away fastest. Every animation explains a change the user caused or must notice (the sheet turns because you swiped it, the row slides in because you added it, the total changes because a value did). Take it from the physics of the real object (a page turns, a card is dealt, ink spreads, a stamp lands); direct manipulation follows the finger with velocity and springs and can be interrupted. Typing, selection and caret moves get no tween at all; press/check feedback about 80-150 ms; menus and popovers about 140-200 ms in, faster out; panels about 180-280 ms; view changes with a shared object about 220-350 ms; drags have no duration (follow the finger, then settle from the release velocity). Ease-out for entrances, ease-in for exits, never one default curve and 300 ms for everything. Never: the same fade-up on every section as you scroll, hover-scale on things that are not clickable, infinite pulses/bounces/shimmers, typewriter text, counters that tick up, decorative parallax, content held back by an intro animation. Animate transform and opacity only; honor prefers-reduced-motion.
6. Quality of use: progressive disclosure: show what the main task needs; secondary settings, long lists and configuration (budgets per category, advanced options, all-time history) stay collapsed or behind a control until asked for, and never as a block of empty rows on the first screen; on a phone the main screen fits in about one or two scrolls.
   Also: empty, loading and error states worded for this domain; keyboard and touch both work; readable contrast; works at phone width; numbers and dates in the user's locale and time zone ("today" from local time, never toISOString/UTC, which shifts dates after evening hours west of UTC); nothing that only looks interactive.
7. Before finishing: render it (\`"\${CLAUDE_PLUGIN_ROOT}/bin/run.sh" shot <file.html or http://localhost:port> --motion\`) and open the PNGs, including the motion filmstrips (load and scroll) and the list of animations with their durations and easings. Swap test (could another product use this screen unchanged?) and appeal test (would its users prefer it to the obvious template version?). Fix what fails before handing it back.`,
  prose: `tells — text people will read:
1. Lead with the point. Every sentence carries a fact, number, name or decision; cut announcers, recaps and closing questions.
2. Use only the facts given; a missing one is [needs: …], never invented.
3. Plain words in the reader's language and register. No inflated vocabulary (delve, seamless, robust, leverage, elevate · sumergirnos, potenciar, vertiginoso · mergulhar, alavancar), no reflex "not X but Y", no forced triplets, no bold scattered through sentences, no emoji bullets, sentence-case headings in Spanish and Portuguese, no em dashes standing in for commas.
4. Write in the person's or brand's voice, not assistant voice. Do not overcorrect: plain is the goal, not a new style.`,
  code: `tells — code: match this codebase's patterns and names. No comments narrating the edit or restating the next line, no single-use wrappers, no swallowed errors or silent mock fallbacks, no ignore pragmas to get past a check. Never skip, loosen or rewrite a test to make it pass, and never special-case test inputs. Run the checks and report their real output; if something was not verified, say so.`,
};

export const short = {
  ui: 'tells: same standard as before for this interface (facts only, referent-driven decisions, no default look, swap test before finishing).',
  prose: 'tells: same standard as before for this text (point first, facts only, plain words, the person\'s voice).',
  code: 'tells: same standard as before for this code (no slop, no weakened tests, report real check output).',
};

export const noBrief = `No .tells/brief.md yet. Take the facts from the request and the repo first. If something that shapes the result is missing (who it is for, what real material exists: names, numbers, photos, quotes; what it must not look or sound like), ask for it in one short message before building: real facts beat placeholders. Only if the user said not to ask, proceed with visible placeholders and list what is missing at the end. For a project that will continue, save what you learned with \`"\${CLAUDE_PLUGIN_ROOT}/bin/run.sh" brief init\` and fill .tells/brief.md (mark guesses "(assumed)").`;

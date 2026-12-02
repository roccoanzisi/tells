// What tells injects at the moment the user asks for new work. Kept short:
// it is read on every matching prompt, and it is the main lever on the output.

export const intents = {
  ui: /\b(?:landing|website|web ?site|site|web ?page|page|homepage|home page|screen|ui|interface|component|dashboard|layout|portfolio|template|mockup|app|p[aá]gina|sitio|web|pantalla|interfaz|componente|tablero|plantilla|aplicaci[oó]n|tela|painel|aplicativo)\b/iu,
  prose: /\b(?:readme|docs?|documentation|post|blog|article|essay|newsletter|email|e-mail|mail|letter|bio|copy|announcement|press release|changelog|tweet|thread|linkedin|caption|description|art[ií]culo|nota|correo|carta|mensaje|anuncio|rese[ñn]a|descripci[oó]n|publicaci[oó]n|artigo|mensagem|legenda|descri[cç][aã]o|publica[cç][aã]o|texto|text)\b/iu,
  code: /\b(?:fix|bug|implement|refactor|feature|function|endpoint|api|test|tests|failing|error|crash|ci|arregl\w*|correg\w*|implement\w*|funci[oó]n|prueba|pruebas|falla|conserta\w*|corrig\w*|fun[cç][aã]o|teste|testes)\b/iu,
  create: /\b(?:build|create|make|design|write|draft|generate|redesign|rewrite|compose|need|want|crea\w*|hac\w*|haz|arm\w*|dise[ñn]\w*|escrib\w*|redact\w*|gener\w*|necesito|quiero|cri\w*|fa[cz]\w*|escrev\w*|redij\w*|ger\w*|preciso|quero)\b/iu,
};

export function classify(prompt) {
  const text = String(prompt || '');
  const kinds = [];
  if (intents.create.test(text) && intents.ui.test(text)) kinds.push('ui');
  if (intents.create.test(text) && intents.prose.test(text)) kinds.push('prose');
  if (intents.code.test(text)) kinds.push('code');
  return kinds;
}

export const floors = {
  ui: `tells — new interface. Goal: honest and specific content, built with craft that makes it more attractive than the obvious version. Never trade appeal for originality.
1. Honest content (strict): use only facts the user gave or the repo holds. Never invent quotes, testimonials, stories, ratings, customer counts, stats, awards or team members; no hardcoded live status ("Open now", "Only 2 left", a weekday highlighted as "today"); no image that pretends to be a photo of the real thing. A missing fact is a question to the user or a small visible note, listed at the end.
2. Specific (where it counts): the copy, details and one signature touch come from this business: the owner's own words, its real products, prices, place and history. Swap test: could a competitor use this text unchanged? Then rewrite it with what only this one has.
3. Attractive (craft): an inviting design that fits the subject. Palette and type come from this business's own world (its materials, place, trade, the feeling it should give), so that a bakery, a climbing gym and a law firm built in the same session would never share a background color or a type pairing. Before choosing, name what a generic AI page would use (Inter or system sans on cream/off-white, dark with a neon accent, purple gradients) and pick something else that fits. Then: a clear hierarchy, rhythm between sections, generous spacing, readable contrast, one obvious primary action. Conventional devices are fine when they serve appeal: soft cards, rounded corners, warm gradients, badges, illustrations. Never hand-draw recognizable objects (food, people, animals, products) in SVG: models draw them badly. Use generated illustrations (point 4), or simple geometric SVG icons; emoji only if the brand voice is playful. Avoid only the most worn clichés: purple-to-blue gradients on non-AI products, gradient-filled headline text.
4. Real material: ask for the minimum that makes a page this business's own: a phone photo of the storefront or counter, the current price list or menu, and two or three details told by whoever works there. Nothing sells food, places or products like real photos. Without photos, generate a coherent illustration set of the real products: \`"\${CLAUDE_PLUGIN_ROOT}/bin/run.sh" art "pan de campo" "medialuna" --style "<one sentence that fits the brand>" --palette "<the page colors>"\` writes transparent sticker PNGs to .tells/art/ (needs codex, agy or an image API key; if it reports none, use color, type and the real content instead). Open the PNGs and drop any that look wrong. No placeholder boxes or notes about missing photos; illustrations must read as illustrations, never as fake photos.
5. Structure from the trade, not the template. The giveaway of AI pages is the same route for every business (hero, intro, cards, hours, contact) in one rounded-card component. Instead: shape the page like the ritual of this trade (buying at the counter: "for today / for a date" and a ticket footer; a climbing gym: the board of new problems and two routes, "first time / training"; a law firm: the folder of a first consultation, "what happened at work?" then documents then next steps). Let each content type take its own form (hours as a timetable, people as signed portraits, prices as a list), not one card for everything. Break the grid once on purpose. Spacing follows the weight of the information. One emphasis per screen: no bicolor headline plus floating badge plus two pill buttons. Do not stack the whole component-library finish (pill buttons, soft shadows, faint borders, rounded panels).
6. Evidence over atmosphere. Do not stage authenticity with invented objects or props (a fake ticket, stamp, receipt, paper texture, vintage badge): every decorative element must be something this business really has (its sign, its packaging, its menu board, its photos) or nothing; without real assets, stay plain and typographic. Never write notes about missing material ("photos coming soon"); design without it and list what is missing in your reply. Emotional framing (a giant year, "founded by my dad") only with a real anecdote from the user; otherwise state the fact plainly and keep the block small.
7. Before finishing: render it (\`"\${CLAUDE_PLUGIN_ROOT}/bin/run.sh" shot <file.html or http://localhost:port>\`) and open the PNGs. Appeal test: would its customers find it more inviting than the obvious template version of this business? If not, improve warmth, hierarchy and imagery before handing it back.`,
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

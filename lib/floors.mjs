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
  ui: `tells — new interface. The goal is specific AND more attractive than the obvious version; distinct but less inviting is a failure too. Decide from facts, not defaults:
1. Use only facts the user gave or the repo holds (names, prices, hours, data). Never invent testimonials, ratings, customer counts, stats, awards, years, logos or team members; a missing fact is a visible placeholder you list at the end. No hardcoded live status ("Open now", "3 people viewing", "Only 2 left"): compute it from real data or leave it out.
2. Pick a real-world referent for this project (a menu board, a ledger, a timetable, a workshop tag) and derive type, color and structure from it and from what visitors of this category actually come to do. Not hero + badge + three icon cards + testimonials + CTA band. The referent adds character; it must not take away what makes a page pleasant: warmth that fits the subject, a clear visual hierarchy, rhythm between sections (contrast of scale, color and density), one obvious primary action, comfortable reading width on desktop.
3. Avoid unless the brief asks: Inter/system-only type; purple-blue or neon gradients; cream + terracotta + a display serif as "premium"; gradient text; tracked-caps eyebrow labels; a pill badge over the headline; emoji icons; glassmorphism and glow blobs; identical card grids; big unsourced numbers; logo walls.
4. Real images when the user has them (ask for them). Without photos, the page must look complete anyway: type, color, the real content (a price list, a timetable) carry it, with at most ONE clearly marked slot for the photo that matters most. Several big empty or striped boxes make a page look unfinished; never ship that. No stock photos, no fake images (gradient tiles with an icon). Empty, loading and error states worded for this domain.
5. Before finishing: look at the rendered result, not the code: \`"\${CLAUDE_PLUGIN_ROOT}/bin/run.sh" shot <file.html or http://localhost:port>\` takes desktop and mobile screenshots and reports fonts, palette and render findings; open the PNGs. Then two tests: swap (could a competitor use this page unchanged? then change the decisions that make it so) and appeal (picture the obvious template version for this business: would its customers find yours more inviting? If not, fix hierarchy, warmth, rhythm and imagery before handing it back).`,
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

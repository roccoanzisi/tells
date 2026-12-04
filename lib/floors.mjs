// Only a noun phrase: an optional article, at most two words, the thing, then
// nothing or what it is for ("app de gastos", "bakery website", "landing page
// for my gym"). "subí la web", "the page looks great" or "go home" are not requests.
const det = /^(?:a|an|the|my|our|un|una|el|la|mi|nuestra?|um|uma|o|minha|meu)$/iu;
const notMaking = /^(?:go|open|run|deploy|delete|remove|show|check|close|see|view|push|ship|publish|launch|fix|test)$|[áéíóú]$/iu;
const purpose = /^(?:para|pra|por|for|of|de|do|da|del|con|com|with|sobre|about|that|que|en|in|on)$/iu;
const thing = w => intents.ui.test(w) || intents.prose.test(w) || intents.shop.test(w);
function nounOnly(text) {
  const t = text.trim();
  if (!t || t.includes('?') || intents.question.test(t) || intents.code.test(t)) return false;
  const words = t.replace(/[.!,:;]+$/u, '').split(/\s+/);
  let i = det.test(words[0]) ? 1 : 0;
  let j = i;
  while (j < words.length && !thing(words[j])) j++;
  if (j === words.length || j - i > 2 || words.slice(i, j).some(w => det.test(w) || notMaking.test(w))) return false;
  while (j < words.length && thing(words[j])) j++;
  return j === words.length || purpose.test(words[j]) || (j + 1 < words.length && purpose.test(words[j + 1]));
}

// What tells injects at the moment the user asks for new work. Kept short:
// it is read on every matching prompt, and it is the main lever on the output.

// JavaScript's \b and \w are ASCII-only, so "creá" or "diseñá" would not match: use Unicode letters.
const unicode = re => new RegExp(re.source.replaceAll('\\b', '(?:(?<![\\p{L}\\p{N}_])(?=[\\p{L}\\p{N}_])|(?<=[\\p{L}\\p{N}_])(?![\\p{L}\\p{N}_]))').replaceAll('\\w', '[\\p{L}\\p{N}_]'), 'iu');

const rawIntents = {
  ui: /\b(?:landing|website|web ?site|site|web ?page|page|homepage|home page|screen|ui|interface|component|dashboard|layout|portfolio|template|mockup|app|apps|pwa|webapp|tool|tracker|calculator|converter|planner|editor|game|extension|widget|form|online store|online shop|tienda online|tienda virtual|loja online|loja virtual|clone|showcase|visuali[sz]er|visuali[sz]ation|viewer|simulator|generator|builder|creator|maker|selector|carousel|modal|feed|soundboard|infographic|scene|svg|html|three\.?js|canvas|logo|kanban|clon|visualizador|simulador|generador|creador|infograf[ií]a|escena|gerador|criador|online shop|e-?commerce|p[aá]gina|home|sitio|web|pantalla|interfaz|componente|tablero|plantilla|aplicaci[oó]n|herramienta|calculadora|conversor|planificador|agenda|juego|extensi[oó]n|formulario|tela|painel|aplicativo|ferramenta|jogo)\b/iu,
  prose: /\b(?:readme|docs?|documentation|post|blog|article|essay|newsletter|email|e-mail|mail|letter|bio|copy|announcement|press release|changelog|tweet|thread|linkedin|caption|description|art[ií]culo|nota|correo|carta|mensaje|anuncio|rese[ñn]a|descripci[oó]n|publicaci[oó]n|artigo|mensagem|legenda|descri[cç][aã]o|publica[cç][aã]o|texto|text)\b/iu,
  code: /\b(?:fix|bug|implement|refactor|feature|function|endpoint|api|test|tests|failing|error|crash\w*|broken|ci|no anda|no funciona|arregl\w*|correg\w*|implement\w*|funci[oó]n|prueba|pruebas|falla|conserta\w*|corrig\w*|fun[cç][aã]o|teste|testes)\b/iu,
  // A store is the thing asked for only next to the verb or alone ("tienda de ropa");
  // "an email to the store's customers" is not a store.
  shop: /\b(?:store|shop|tienda|loja)\b/iu,
  question: /^(?:what|why|how|when|where|who|which|is|are|does|do|can|explain|qu[eé]|por ?qu[eé]|c[oó]mo|cu[aá]ndo|d[oó]nde|qui[eé]n|cu[aá]l|explic\w*|o que|porque|quando|onde)\b/iu,
  create: /\b(?:build|create|make|design|write|draft|generate|redesign|rewrite|improve|give me|dame|d[aá]nos|mejor[aá]\w*|redise[ñn]\w*|rehac\w*|compose|need|want|gimme|develop|program|recreate|replicate|clone|cre[aá]\w*|hac\w*|haz\w*|recre[aá]\w*|recri\w*|clon[aá]\w*|desarroll(?!os?\b)\w*|desenvolv(?!imentos?\b)\w*|arm\w*|dise[ñn]\w*|escrib\w*|redact\w*|gener\w*|necesito|quiero|cri\w*|fa[cçz]\w*|escrev\w*|redij\w*|ger\w*|preciso|quero)\b/iu,
};
export const intents = Object.fromEntries(Object.entries(rawIntents).map(([k, re]) => [k, unicode(re)]));
// Scripts without spaces between words (Chinese, Japanese) cannot use word boundaries, and
// Korean, Russian and Arabic glue particles and endings to the word ("사이트를", "сайта"):
// these match stems anywhere. Only checked when the text uses one of those scripts.
const otherScript = /[\u0400-\u04FF\u0600-\u06FF\u3040-\u30FF\u3400-\u9FFF\uAC00-\uD7AF]/u;
const stems = {
  create: /做|制作|製作|创建|創建|生成|设计|設計|开发|開發|写一|寫一|写个|寫個|实现|實現|打造|搭建|帮我|幫我|模仿|复制|改造|作って|作成|作り|作る|描いて|して下さい|してください|만들|만드|제작|구축|디자인해|개발해|구현해|созда|сдела|зделай|напиши|построй|разработ|скопируй|نشئ|نشء|نشاء|اعمل|صمم|سوي|اصنع|ابني|بناء|بساز|طراحی/iu,
  ui: /网站|網站|网页|網頁|页面|頁面|界面|介面|应用|應用|程序|游戏|遊戲|工具|仪表|儀表|看板|落地页|主页|首页|首頁|按钮|按鈕|图鉴|播放器|生成器|编辑器|可视化|原型|平台|标志|ロゴ|логотип|لوغو|شعار|svg|サイト|ページ|アプリ|ゲーム|ツール|画面|ショップ|ダッシュボード|ランディング|メニュー|사이트|페이지|앱|게임|대시보드|키오스크|쇼핑몰|화면|인터페이스|сайт|страниц|лендинг|приложени|игр|меню|интерфейс|дашборд|панел|плеер|программ|موقع|صفحة|صفحه|تطبيق|لعبة|لعبه|واجهة|لوحة|متجر|سایت|اپلیکیشن|بازی|ui/iu,
  prose: /文章|博客|邮件|郵件|文案|記事|ブログ|メール|블로그|이메일|статью|стать[яи]|пост|письм|مقال|رسالة|مقاله/iu,
};
// "a command line tool", "a CLI app", "a Python script": a generic word names the thing,
// and what it runs in says it has no screen to design.
const noScreen = unicode(/\b(?:cli|command[- ]line|terminal|console app|console application|aplicaci[oó]n de consola|shell script|bash script|python script|node script|powershell script|library|npm package|python package|sdk|daemon|cron job|bot|herramienta de (?:l[ií]nea de comandos|terminal)|linha de comando)\b/iu);
const screen = unicode(/\b(?:react|vue|svelte|angular|html|css|browser|web|website|webapp|page|p[aá]gina|screen|pantalla|tela|ui|gui|interface|interfaz|dashboard|mobile|ios|android|pwa)\b/iu);
const generic = /^(?:tool|app|apps|herramienta|ferramenta|aplicaci[oó]n|aplicativo|program|programa|extension|extensi[oó]n|generator|generador|gerador|converter|conversor|builder|creator|maker)$/iu;
const uiAll = new RegExp(intents.ui.source, 'giu');
function asksForUI(text) {
  const found = [...text.matchAll(uiAll)].map(m => m[0]);
  if (!found.length) return false;
  return !(noScreen.test(text) && !screen.test(text) && found.every(w => generic.test(w)));
}
const shopAsked = unicode(new RegExp(`${rawIntents.create.source}(?:\\s+\\S+){0,2}\\s+${rawIntents.shop.source}`, 'iu'));

export function classify(prompt) {
  // A link or a domain ("agendapastel.app") names a place, not the thing asked for.
  const text = String(prompt || '').replace(/https?:\/\/\S+|[\w-]+(?:\.[\w-]+)*\.(?:com|net|org|io|dev|app|ai|ar|br|co|me)\b\S*/giu, ' ');
  const kinds = [];
  // A short request that only names the thing ("landing para mi panadería",
  // "bakery website") asks for it as plainly as one with a verb.
  const named = nounOnly(text);
  const asks = named || intents.create.test(text);
  const other = otherScript.test(text);
  const asksAny = asks || (other && stems.create.test(text));
  const is = kind => kind === 'ui' ? asksForUI(text) || (other && stems.ui.test(text)) : intents[kind].test(text) || (other && stems[kind].test(text));
  if ((asksAny && is('ui')) || shopAsked.test(text) || (named && intents.shop.test(text))) kinds.push('ui');
  if (asksAny && is('prose')) kinds.push('prose');
  if (intents.code.test(text)) kinds.push('code');
  return kinds;
}

export const floors = {
  ui: `tells — new interface (any kind: a tool, an app, a dashboard, a game, a sales page). Goal: honest and specific, with craft that makes it better to use and to look at than the obvious version. Never trade appeal or usability for originality.
1. Evidence, never invented: use only what the user gave or the repo holds. No made-up data, names ("John Doe"), metrics ("+12.5%"), testimonials, ratings, quotes, stories, counts, team members or logos; no hardcoded live status ("Open now", "3 online", a weekday highlighted as "today"); no image pretending to be a real photo or screenshot. Specific is never invented: no procedures, steps, promises, policies or instructions the user did not state ("we review a sample first", "reply within 24 h"), and no API endpoints they did not give (take a callback prop, or leave the call to them and say so; when the handler is missing, the control says so on screen, never a silent no-op or a success that did not happen). Ask for the minimum real material that makes it theirs (for an app: a sample of their real data and the task they do most often; for a sales page: a phone photo, the real prices, two or three details only an insider knows). Missing → ask, or design without it and list it in your reply; never notes like "photos coming soon".
2. Structure from the real task or ritual, not the template. AI interfaces give themselves away by using the same skeleton for everything: hero + cards + testimonials + CTA for pages; sidebar + KPI cards + sample chart + table for apps. Instead, shape it like the thing it replaces or the way people actually do the job (a paper agenda's week spread, a ledger, a lab notebook, a counter order, a scoreboard), with the most frequent task first and fastest (in an app, the first screen is that action, e.g. logging an expense, and the totals the user came for (this month's balance, the streak, progress) sit beside or right under it as one compact line, real zeros included, so the empty app already shows where they will appear; never a row of big zero-valued cards or empty charts). Give each content type its own form (a timetable, a list, a form, a canvas), break the grid once on purpose, spacing by the weight of the information, one emphasis per screen, no stacked component-library finish (pill buttons + soft shadows + faint borders + rounded panels everywhere).
3. Look and feel from its own world: palette and type from the subject, its users and the feeling it should give, different from the user's other projects and from the generic picks (Inter/system sans on cream, dark + neon accent, purple-blue gradients, gradient headline text). Type serves the use: in apps and tools, headings use the same family as the text and hierarchy comes from size and weight; add a second family only for a reason you can state from the brief (a brand logotype, a game's world), never to give a utility "character". A serif or display face on the headings of a finance or productivity app reads as forced. Conventional devices (cards, rounded corners, gradients, icons) are fine when they serve clarity or appeal. Evidence over atmosphere: no invented props or textures to fake authenticity.
4. Illustrations: never hand-draw recognizable objects in SVG (they come out wrong). Generate a coherent set with \`"\${CLAUDE_PLUGIN_ROOT}/bin/run.sh" art "<subject>" ... --style "<one sentence>" --palette "<colors>"\` (needs codex, agy or an image API key), check every PNG, or use simple geometric icons.
5. Motion, where generated interfaces give themselves away fastest. Every animation explains a change the user caused or must notice (the sheet turns because you swiped it, the row slides in because you added it, the total changes because a value did). Take it from the physics of the real object (a page turns, a card is dealt, ink spreads, a stamp lands); direct manipulation follows the finger with velocity and springs and can be interrupted. Typing, selection and caret moves get no tween at all; press/check feedback about 80-150 ms; menus and popovers about 140-200 ms in, faster out; panels about 180-280 ms; view changes with a shared object about 220-350 ms; drags have no duration (follow the finger, then settle from the release velocity). Ease-out for entrances, ease-in for exits, never one default curve and 300 ms for everything. Never: the same fade-up on every section as you scroll, hover-scale on things that are not clickable, infinite pulses/bounces/shimmers, typewriter text, counters that tick up, decorative parallax, content held back by an intro animation. Animate transform and opacity only; honor prefers-reduced-motion.
6. Quality of use: progressive disclosure: show what the main task needs; secondary settings, long lists and configuration (budgets per category, advanced options, all-time history) stay collapsed or behind a control until asked for, and never as a block of empty rows on the first screen; on a phone the main screen fits in about one or two scrolls.
   Also: empty, loading and error states worded for this domain; an empty app shows the shape its data will fill (the week's columns, the ledger's header, the summary line at zero) plus one line on the first action, never a blank screen with one sentence; keyboard and touch both work (controls at least 24 px and primary ones about 44 px on a phone; every call to action names its channel: the phone number, the WhatsApp, the address); readable contrast; works at phone width (a week grid or table fits the phone with fewer columns or stacked rows, never cut off inside a sideways scroller); numbers and dates in the user's locale and time zone ("today" from local time, never toISOString/UTC, which shifts dates after evening hours west of UTC); nothing that only looks interactive.
7. Before finishing: render it (\`"\${CLAUDE_PLUGIN_ROOT}/bin/run.sh" shot <file.html or http://localhost:port> --motion\`) and open the PNGs, including the motion filmstrips (load and scroll) and the list of animations with their durations and easings. Swap test (could another product use this screen unchanged?) and appeal test (would its users prefer it to the obvious template version?). Fix what fails before handing it back.`,
  prose: `tells — text people will read:
1. Lead with the point. Every sentence carries a fact, number, name or decision; cut announcers, recaps and closing questions.
2. Use only the facts given, including promises, procedures and next steps; a missing one is left out, or [needs: …] where the text cannot work without it; never invented.
3. Plain words in the reader's language and register. No inflated vocabulary (delve, seamless, robust, leverage, elevate · sumergirnos, potenciar, vertiginoso · mergulhar, alavancar), no reflex "not X but Y", no forced triplets, no bold scattered through sentences, no emoji bullets, sentence-case headings in Spanish and Portuguese, no em dashes standing in for commas.
4. Write in the person's or brand's voice, not assistant voice. Do not overcorrect: plain is the goal, not a new style.`,
  code: `tells — code: match this codebase's patterns and names. No comments narrating the edit or restating the next line, no single-use wrappers, no swallowed errors or silent mock fallbacks, no ignore pragmas to get past a check. Never skip, loosen or rewrite a test to make it pass, and never special-case test inputs. Run the checks and report their real output; if something was not verified, say so.`,
};

export const short = {
  ui: 'tells: same standard as before for this interface (facts only, referent-driven decisions, no default look, swap test before finishing).',
  prose: 'tells: same standard as before for this text (point first, facts only, plain words, the person\'s voice).',
  code: 'tells: same standard as before for this code (no slop, no weakened tests, report real check output).',
};

export const noBrief = `No .tells/brief.md yet. Take the facts from the request and the repo first, then build it now: a draft the user can see is easier to correct than questions in the abstract. Ask before building only when nothing useful can be made without one fact (which site to redesign, whose data to show) or the work is big (a multi-page site, an app that will span sessions); then ask in one short message. Build it so it reads finished with what you have: leave out what has no material (no testimonials, stats or team without real ones), say plainly what it offers and how to reach it instead of a bracket in every slot, with no claims about its products, materials, process or results that the user did not make, and keep a short [needs: …] only where the thing cannot work without the fact (a price on a pricing page, how to get in touch), never notes on the page. End your reply with at most three short, concrete questions about the facts that would change the result most (who it is for, real names, prices or photos, what it must not look like); unless the user said not to ask, then just list what is missing. For a project that will continue, save what you learned with \`"\${CLAUDE_PLUGIN_ROOT}/bin/run.sh" brief init\` and fill .tells/brief.md (mark guesses "(assumed)").`;

import fs from 'node:fs';
import path from 'node:path';
import { scan } from '../engine.mjs';
import { readTranscript } from '../transcript.mjs';
import { hookConfig, sessionState, expandRoot } from './common.mjs';
import { addRegistry } from '../registry.mjs';
import { isVerificationCommand } from './shell.mjs';
import { shot, formatShot } from '../shot.mjs';
import { findBrowser } from '../browser.mjs';
import { isInside } from '../files.mjs';

// Single quotes: a file named $(curl …).md must stay a name in the command tells suggests.
const shellQuote = s => `'${String(s).replaceAll("'", "'\\''")}'`;

// Only explicit claims about running checks. Bare "fixed" or "funciona" describe
// work in general and would block harmless turns (a README typo fix).
const CLAIM = new RegExp([
  // "Tests pass." as a statement, not "make sure the tests pass" or "until tests pass".
  String.raw`(?<!\b(?:sure|ensure|check|confirm|whether|if|that|until|so|should|will|would|must|to)\s+(?:that\s+)?(?:the\s+|all\s+(?:the\s+)?)?)\b(?:the\s+|all\s+(?:the\s+)?)?tests?\s+(?:now\s+)?pass(?:es|ed|ing)?\b(?!\s*:\s*0\b|\s+(?:when|if|once|only\s+(?:if|when|after|once)))`,
  String.raw`\btests? (?:are|is) (?:now )?(?:passing|green)\b`,
  String.raw`\b(?:the )?build (?:now )?(?:succeeds|succeeded|passes|passed|is green)\b`,
  String.raw`\bI (?:have )?(?:verified|tested|confirmed) (?:that )?(?:it|this|the|everything)\b`,
  String.raw`\b(?:everything|it all) (?:now )?works\b`,
  String.raw`\b(?:los|todos los) tests (?:ya )?pasan\b`,
  String.raw`\b(?:las|todas las) pruebas (?:ya )?pasan\b`,
  String.raw`\btodo (?:ya )?funciona\b`,
  String.raw`\b(?:lo |ya lo )?(?:verifiqu[eé]|prob[eé]|comprob[eé])\b`,
  String.raw`\bcompila sin errores\b`,
  String.raw`\bos testes (?:j[aá] )?passam\b`,
  String.raw`\btudo (?:j[aá] )?funciona\b`,
  String.raw`\b(?:verifiquei|testei)\b`,
].join('|'), 'iu');
const NEGATED = /\b(?:not|never|haven't|hasn't|didn't|cannot|can't|couldn't|unverified|no (?:lo |la )?(?:verifiqu[eé]|prob[eé])|sin (?:verificar|probar)|no pude|n[aã]o (?:verifiquei|testei|consegui)|sem (?:testar|verificar))\b/iu;

export function unverifiedClaim(text, turn) {
  if (!turn || !turn.edited) return false;
  const sentences = text.split(/(?<=[.!?\n])\s+/);
  const claimed = sentences.some(s => CLAIM.test(s) && !NEGATED.test(s));
  if (!claimed) return false;
  return !turn.commands.some(isVerificationCommand) && turn.mcpTools.length === 0;
}

const REVIEW_EXT = /\.(?:html?|jsx|tsx|vue|svelte|astro|css|scss|mdx?|txt|rst)$/i;
const REVIEW_MIN_LINES = 30;

// Files this turn created or rewrote that people will read or see, not yet self-reviewed this session.
export function reviewTargets(turn, reviewed = []) {
  if (!turn || !turn.edits) return [];
  const lines = new Map();
  for (const e of turn.edits) if (e.file && REVIEW_EXT.test(e.file)) lines.set(e.file, (lines.get(e.file) || 0) + e.lines);
  const total = [...lines.values()].reduce((a, b) => a + b, 0);
  if (total < REVIEW_MIN_LINES) return [];
  return [...lines.keys()].filter(f => !reviewed.includes(f));
}

// Render pages here, outside the shell sandbox: inside it the browser often cannot start (no
// writable temp dir; under \`claude plugin eval\` it never did), and a self-review that cannot see
// the page checks nothing on screen. All renders share one budget well under the hook's 90 s.
export async function renderForReview(files, cwd, { browser = findBrowser(), budget = 60 } = {}) {
  const pages = files.filter(f => /\.html?$/i.test(f) && fs.existsSync(f)).slice(0, 2);
  if (!browser || !pages.length) return null;
  const deadline = Date.now() + budget * 1000, done = [], failed = [];
  for (const page of pages) {
    const left = Math.floor((deadline - Date.now()) / 1000);
    // Without CDP (Node < 22) shot's timeout applies to each of the two viewports.
    const timeout = Math.floor(left / 2);
    if (timeout < 5) { failed.push(`${path.basename(page)}: not rendered (out of time).`); continue; }
    // One folder per page, so two index.html files do not overwrite each other's screenshots.
    const rel = path.relative(cwd, path.dirname(page)).replace(/[^\w.-]+/g, '-').replace(/^[.-]+/, '');
    const out = path.join(cwd, '.tells', 'shots', ...(rel ? [rel] : []));
    // A planted link (.tells/shots -> elsewhere) would make an automatic render write outside the project.
    if (!isInside(cwd, page) || !isInside(cwd, out)) { failed.push(`${path.basename(page)}: not rendered (outside the project).`); continue; }
    try {
      const output = await shot({ target: page, out, timeout, browser });
      done.push(`${path.relative(cwd, page) || path.basename(page)}:\n${formatShot(output)}`);
    } catch (error) {
      failed.push(`${path.basename(page)}: could not render (${String(error.message).split('\n')[0]}).`);
    }
  }
  return { rendered: done.join('\n\n'), failed };
}

export default async function stop(input) {
  const config = hookConfig(input);
  if (config.mode === 'off' || !config.stopCheck || input.stop_hook_active) return;
  if (!config.domains.includes('conduct')) return;
  const turn = input.transcript_path ? readTranscript(input.transcript_path) : null;
  const finalText = typeof input.last_assistant_message === 'string' ? input.last_assistant_message : turn?.finalText;
  if (!finalText) return;
  const result = scan({ path: path.join(input.cwd || process.cwd(), 'assistant.txt'), content: finalText, scope: 'message', config: { ...config, domains: ['conduct'] } });
  const findings = result.findings.filter(f => f.severity === 'strong');
  const unverified = unverifiedClaim(finalText, turn);
  let review = [];
  if (config.selfReview !== false && config.mode !== 'off') {
    const state = sessionState(input);
    review = reviewTargets(turn, state.data.reviewed || []);
    if (review.length) {
      state.data.reviewed = [...(state.data.reviewed || []), ...review];
      state.save();
      // Record the project's look once it has an interface, so future projects can avoid it.
      if (review.some(f => /\.(?:html?|jsx|tsx|vue|svelte|astro|css|scss)$/i.test(f)) && config.registry !== false) {
        try { addRegistry(input.cwd || process.cwd()); } catch { /* the registry is a convenience; never block on it */ }
      }
    }
  }
  if (!findings.length && !unverified && !review.length) return;
  const render = review.length ? await renderForReview(review.map(f => path.resolve(input.cwd || process.cwd(), f)), input.cwd || process.cwd()) : null;
  const rendered = render?.rendered || '';
  const priceCheck = 'Check every price, figure, plan and count on screen against what the user gave: remove any they did not give, or, if the page cannot work without it, show a short [needs: …] placeholder. No notes to whoever edits on the page ("replace this", "fill in"): list what is missing in your reply.';
  const renderStep = rendered
    ? `3. tells rendered the page for you (below). Open every screenshot with Read and fix what looks templated or broken and every ui.render finding. ${priceCheck} After a layout change, render again with \`"\${CLAUDE_PLUGIN_ROOT}/bin/run.sh" shot <file>\` (add --motion for animation); if the shell cannot start the browser, say the final version was not re-rendered.`
    : `3. If it is an interface, render it: \`"\${CLAUDE_PLUGIN_ROOT}/bin/run.sh" shot <the .html file, or the dev server URL for components> --motion\`, open the screenshots and the motion filmstrips, and fix what looks templated or broken, every ui.render finding, and any motion that does not explain a change. ${priceCheck}`;
  const reviewText = review.length ? [
    `tells self-review, once, before handing back ${review.map(f => path.basename(f)).join(', ')}:`,
    `1. Run \`"\${CLAUDE_PLUGIN_ROOT}/bin/run.sh" scan ${review.map(shellQuote).join(' ')}\` and fix every strong finding and cluster (waive false positives with a reason).`,
    '2. Swap test: name the three most generic decisions in the result (a section, a sentence, a visual choice anyone would make) and replace each with one only this project could have, using real facts or its referent. Never invent facts to do it. Appeal test: would its audience find it more inviting than the obvious template version? Distinct but less pleasant is not done.',
    renderStep,
    '4. Then write your final reply to the user. They did not send this review or the screenshots and will not see them: do not answer them as if the user had. Keep everything the user needs from your previous reply (what was built, what is missing, and any questions for them, repeated word for word), plus one line on what the review changed.',
    ...(rendered ? ['', 'Render:', rendered] : []),
    ...(render?.failed.length ? ['', ...render.failed] : []),
  ].join('\n') : '';
  if (!findings.length && !unverified) return { decision: 'block', reason: expandRoot(reviewText) };
  const detail = [
    ...findings.map(f => `[${f.id}] ${f.message}`),
    ...(unverified ? ['[conduct.unverifiedClaim] This turn changed files and the reply claims tests/build/verification passed, but no test, build or run command was executed this turn.'] : []),
  ];
  const conduct = `tells: ${detail.join(' ')} Fix the reply: run the check and report its real output, or say plainly what was not verified.`;
  return { decision: 'block', reason: expandRoot(reviewText ? `${reviewText}\n\n${conduct}` : conduct) };
}

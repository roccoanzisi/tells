import path from 'node:path';
import { scan } from '../engine.mjs';
import { readTranscript } from '../transcript.mjs';
import { hookConfig, sessionState, expandRoot } from './common.mjs';
import { addRegistry } from '../registry.mjs';
import { isVerificationCommand } from './shell.mjs';

// Only explicit claims about running checks. Bare "fixed" or "funciona" describe
// work in general and would block harmless turns (a README typo fix).
const CLAIM = new RegExp([
  String.raw`\ball (?:the )?tests (?:now )?pass(?:es|ed|ing)?\b`,
  String.raw`\btests? (?:are|is) (?:now )?(?:passing|green)\b`,
  String.raw`\b(?:the )?build (?:now )?(?:succeeds|succeeded|passes|is green)\b`,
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

export default function stop(input) {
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
  const reviewText = review.length ? [
    `tells self-review, once, before handing back ${review.map(f => path.basename(f)).join(', ')}:`,
    `1. Run \`"\${CLAUDE_PLUGIN_ROOT}/bin/run.sh" scan ${review.map(f => JSON.stringify(f)).join(' ')}\` and fix every strong finding and cluster (waive false positives with a reason).`,
    '2. Swap test: name the three most generic decisions in the result (a section, a sentence, a visual choice anyone would make) and replace each with one only this project could have, using real facts or its referent. Never invent facts to do it. Appeal test: would its audience find it more inviting than the obvious template version? Distinct but less pleasant is not done.',
    '3. If it is an interface, render it: `"${CLAUDE_PLUGIN_ROOT}/bin/run.sh" shot <the .html file, or the dev server URL for components> --motion`, open the screenshots and the motion filmstrips, and fix what looks templated or broken, every ui.render finding, and any motion that does not explain a change. Check every price, figure, plan and count on screen against what the user gave: replace any they did not give with a visible [needs: …] placeholder.',
    '4. Then reply, with one line on what the review changed.',
  ].join('\n') : '';
  if (!findings.length && !unverified) return { decision: 'block', reason: expandRoot(reviewText) };
  const detail = [
    ...findings.map(f => `[${f.id}] ${f.message}`),
    ...(unverified ? ['[conduct.unverifiedClaim] This turn changed files and the reply claims tests/build/verification passed, but no test, build or run command was executed this turn.'] : []),
  ];
  const conduct = `tells: ${detail.join(' ')} Fix the reply: run the check and report its real output, or say plainly what was not verified.`;
  return { decision: 'block', reason: expandRoot(reviewText ? `${reviewText}\n\n${conduct}` : conduct) };
}

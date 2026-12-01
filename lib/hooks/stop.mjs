import path from 'node:path';
import { scan } from '../engine.mjs';
import { readTranscript } from '../transcript.mjs';
import { hookConfig } from './common.mjs';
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
  if (!findings.length && !unverified) return;
  const detail = [
    ...findings.map(f => `[${f.id}] ${f.message}`),
    ...(unverified ? ['[conduct.unverifiedClaim] This turn changed files and the reply claims tests/build/verification passed, but no test, build or run command was executed this turn.'] : []),
  ];
  return { decision: 'block', reason: `tells: ${detail.join(' ')} Fix the reply: run the check and report its real output, or say plainly what was not verified.` };
}

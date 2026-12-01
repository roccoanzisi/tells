import fs from 'node:fs';
import path from 'node:path';
import { context, hookConfig, sessionState } from './common.mjs';
import { classify, floors, short, noBrief } from '../floors.mjs';

// Injects the standard for the kind of work the prompt asks for, at the moment
// it is asked: skills load only when the model decides they apply, hooks always run.
export default function userPrompt(input) {
  const config = hookConfig(input);
  if (config.mode === 'off') return;
  const kinds = classify(input.prompt).filter(k => config.floors !== false && (k !== 'code' || config.domains.includes('code')));
  if (!kinds.length) return;
  const state = sessionState(input);
  const seen = state.data.floors || {};
  const parts = kinds.map(k => (seen[k] ? short[k] : floors[k]));
  const creative = kinds.some(k => k !== 'code');
  const hasBrief = fs.existsSync(path.join(input.cwd || process.cwd(), '.tells', 'brief.md'));
  if (creative && !hasBrief && config.briefReminder && !state.data.reminded) {
    parts.push(noBrief);
    state.data.reminded = true;
  }
  for (const k of kinds) seen[k] = true;
  state.data.floors = seen;
  state.save();
  return context('UserPromptSubmit', parts.join('\n\n'));
}

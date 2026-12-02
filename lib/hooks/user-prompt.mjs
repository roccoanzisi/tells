import fs from 'node:fs';
import path from 'node:path';
import { context, hookConfig, sessionState } from './common.mjs';
import { classify, floors, short, noBrief } from '../floors.mjs';
import { readRegistry } from '../registry.mjs';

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
  if (kinds.includes('ui')) {
    const used = usedLooks(input.cwd || process.cwd());
    if (used) parts.push(used);
  }
  for (const k of kinds) seen[k] = true;
  state.data.floors = seen;
  state.save();
  return context('UserPromptSubmit', parts.join('\n\n'));
}

// What the user's other projects already look like, so a new one does not converge on them.
export function usedLooks(cwd) {
  let entries;
  try { entries = readRegistry().filter(e => e.path !== path.resolve(cwd)); } catch { return ''; }
  if (!entries.length) return '';
  const fonts = [...new Set(entries.flatMap(e => e.fonts || []))].slice(0, 10);
  const colors = [...new Set(entries.flatMap(e => (e.colors || []).slice(0, 3)))].slice(0, 12);
  return `tells registry: the user's other ${entries.length} project(s) already use fonts ${fonts.join(', ') || '-'} and colors ${colors.join(' ') || '-'}. Pick type and palette that are clearly different from these unless this project belongs to the same brand.`;
}

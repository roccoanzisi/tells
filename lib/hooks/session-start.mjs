import fs from 'node:fs';
import path from 'node:path';
import { context, hookConfig, sessionState, pluginRoot } from './common.mjs';
import { readInside } from '../files.mjs';

export default function sessionStart(input) {
  if (hookConfig(input).mode === 'off') return;
  // After compaction the injected standard may be gone from context: inject it in full again next time.
  if (input.source === 'compact') {
    const state = sessionState(input);
    state.data.floors = {};
    state.save();
  }
  // One line so skills and Claude can find the CLI: CLAUDE_PLUGIN_ROOT is not set in Claude's shell.
  const tool = `tells CLI: "${path.join(pluginRoot, 'bin', 'run.sh')}" (tells skills write it as "\${CLAUDE_PLUGIN_ROOT}/bin/run.sh"; that variable is not set in your shell, use this path).`;
  const cwd = input.cwd || process.cwd();
  // Only a regular file inside the project: a cloned repo could plant brief.md as a link to a secret.
  const brief = readInside(cwd, path.join(cwd, '.tells', 'brief.md'), 1800);
  if (brief) return context('SessionStart', `${tool}\n\ntells brief for this project (follow it; update it on purpose, never drift):\n${brief}`);
  return context('SessionStart', tool);
}

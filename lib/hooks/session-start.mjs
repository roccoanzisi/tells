import fs from 'node:fs';
import path from 'node:path';
import { context, hookConfig, sessionState, pluginRoot } from './common.mjs';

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
  const file = path.join(input.cwd || process.cwd(), '.tells', 'brief.md');
  if (fs.existsSync(file)) return context('SessionStart', `${tool}\n\ntells brief for this project (follow it; update it on purpose, never drift):\n${fs.readFileSync(file, 'utf8').slice(0, 1800)}`);
  return context('SessionStart', tool);
}

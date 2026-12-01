import fs from 'node:fs';
import path from 'node:path';
import { context, hookConfig, sessionState } from './common.mjs';

export default function sessionStart(input) {
  if (hookConfig(input).mode === 'off') return;
  // After compaction the injected standard may be gone from context: inject it in full again next time.
  if (input.source === 'compact') {
    const state = sessionState(input);
    state.data.floors = {};
    state.save();
  }
  const file = path.join(input.cwd || process.cwd(), '.tells', 'brief.md');
  if (fs.existsSync(file)) return context('SessionStart', `tells brief for this project (follow it; update it on purpose, never drift):\n${fs.readFileSync(file, 'utf8').slice(0, 1800)}`);
}

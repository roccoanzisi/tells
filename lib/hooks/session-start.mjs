import fs from 'node:fs';
import path from 'node:path';
import { context, hookConfig } from './common.mjs';

export default function sessionStart(input) {
  if (hookConfig(input).mode === 'off') return;
  const file = path.join(input.cwd || process.cwd(), '.tells', 'brief.md');
  if (fs.existsSync(file)) return context('SessionStart', `tells brief for this project:\n${fs.readFileSync(file, 'utf8').slice(0, 1800)}`);
}

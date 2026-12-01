import path from 'node:path';
import { scan } from '../engine.mjs';
import { formatHook } from '../report.mjs';
import { hookConfig } from './common.mjs';
import { messageTexts } from './shell.mjs';

export default function preBash(input) {
  const config = hookConfig(input);
  if (config.mode === 'off' || typeof input.tool_input?.command !== 'string') return;
  const results = messageTexts(input.tool_input.command).map(content => scan({ path: path.join(input.cwd || process.cwd(), 'message.txt'), content, config, scope: 'message' }));
  if (!results.some(r => r.findings.some(f => f.severity === 'strong'))) return;
  return { hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: `tells: rewrite this message before sending it.\n${formatHook(results, config)}` } };
}

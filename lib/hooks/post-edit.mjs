import path from 'node:path';
import { scan } from '../engine.mjs';
import { formatHook } from '../report.mjs';
import { loadConfig } from '../config.mjs';
import { context, sessionState } from './common.mjs';

export default function postEdit(input) {
  const tool = input.tool_input || {};
  if (!tool.file_path && !tool.notebook_path) return;
  const file = path.resolve(input.cwd || process.cwd(), tool.file_path || tool.notebook_path);
  const config = loadConfig(file);
  if (config.mode === 'off') return;
  let content;
  switch (input.tool_name) {
    case 'Write': content = tool.content; break;
    case 'Edit': content = tool.new_string; break;
    case 'MultiEdit': content = tool.edits?.map(e => e.new_string || '').join('\n'); break;
    case 'NotebookEdit': content = tool.new_source; break;
    default: content = tool.content ?? tool.new_string ?? tool.new_source ?? tool.edits?.map(e => e.new_string || '').join('\n');
  }
  if (typeof content !== 'string' || !content) return;
  const result = scan({ path: file, content, config });
  if (!result.findings.length && !result.clusters.length) return;
  const state = sessionState(input);
  const reported = new Set(state.data.reported);
  const key = f => JSON.stringify([file, f.id, f.excerpt]);
  result.findings = result.findings.filter(f => !reported.has(key(f)));
  result.clusters = result.clusters.map(c => ({ ...c, findings: c.findings.filter(f => !reported.has(key(f))) })).filter(c => c.findings.length).map(c => ({ ...c, count: c.findings.length, ids: [...new Set(c.findings.map(f => f.id))], line: c.findings[0].line }));
  if (!result.findings.length && !result.clusters.length) return;
  for (const f of result.findings) reported.add(key(f));
  state.data.reported = [...reported];
  state.save();
  const message = formatHook([result], config);
  // PostToolUse runs after the write: strict cannot undo it, it stops Claude until the strong findings are fixed.
  const strong = result.findings.some(f => f.severity === 'strong');
  return config.mode === 'strict' && strong ? { decision: 'block', reason: message } : context('PostToolUse', message);
}

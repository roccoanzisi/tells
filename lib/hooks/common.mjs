import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash, randomUUID } from 'node:crypto';
import { loadConfig } from '../config.mjs';

export function hookConfig(input) { return loadConfig(path.join(input.cwd || process.cwd(), '__tells_hook__')); }
// CLAUDE_PLUGIN_ROOT exists in hook processes but not in Claude's own shell, so every
// command tells recommends must carry the real absolute path.
export const pluginRoot = process.env.CLAUDE_PLUGIN_ROOT || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const expandRoot = text => String(text).replaceAll('${CLAUDE_PLUGIN_ROOT}', pluginRoot);
export function context(event, text) { return { hookSpecificOutput: { hookEventName: event, additionalContext: expandRoot(text) } }; }
export function sessionState(input) {
  const raw = String(input.session_id || 'default');
  const id = /^[a-zA-Z0-9_-]{1,160}$/.test(raw) ? raw : createHash('sha256').update(raw).digest('hex');
  const dir = path.join(process.env.CLAUDE_PLUGIN_DATA || path.join(os.tmpdir(), 'tells'), 'sessions');
  const file = path.join(dir, `${id}.json`);
  let data = { reported: [], reminded: false };
  try { data = { ...data, ...JSON.parse(fs.readFileSync(file, 'utf8')) }; }
  catch (error) { if (error.code !== 'ENOENT' && !(error instanceof SyntaxError)) throw error; }
  return {
    data,
    save() {
      fs.mkdirSync(dir, { recursive: true });
      const temp = `${file}.${randomUUID()}.tmp`;
      fs.writeFileSync(temp, JSON.stringify(data), { mode: 0o600 });
      fs.renameSync(temp, file);
    },
  };
}

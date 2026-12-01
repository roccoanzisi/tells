import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findExecutable } from './executables.mjs';
import { runProcess } from './process.mjs';

const agents = { blind: 'blind-judge', reader: 'fresh-reader', code: 'code-skeptic' };

export async function crossjudge({ kind, paths, with: preferred, out = `.tells/judge/cross-${kind}.md`, timeout = 300, reader }) {
  if (!agents[kind] || !paths.length || (preferred && !['codex', 'agy', 'gemini'].includes(preferred)) || (reader !== undefined && kind !== 'reader')) {
    throw Object.assign(new Error('Usage: tells crossjudge <blind|reader|code> <paths...> [--with codex|agy|gemini] [--out file] [--timeout 300] [--reader "one line"]'), { exitCode: 2 });
  }
  if (reader && /[\r\n]/.test(reader)) throw Object.assign(new Error('--reader must be one line'), { exitCode: 2 });
  const cli = (preferred ? [preferred] : ['codex', 'agy', 'gemini']).find(name => findExecutable(name));
  if (!cli) throw Object.assign(new Error('No cross-model CLI found (codex, agy or gemini).'), { exitCode: 1 });
  const body = fs.readFileSync(fileURLToPath(new URL(`../agents/${agents[kind]}.md`, import.meta.url)), 'utf8').replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '').trim();
  const references = paths.map(file => cli === 'gemini' ? `@${file}` : file);
  let prompt = [body, references.join('\n'), ...(kind === 'reader' && reader ? [reader] : [])].join('\n\n');
  if (cli === 'agy') prompt += '\n\nDo not edit any file.';
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'tells-crossjudge-'));
  try {
    const opinionFile = path.join(temp, 'opinion.md');
    const args = cli === 'codex' ? ['exec', '-s', 'read-only', '--skip-git-repo-check', '-C', process.cwd(), '-o', opinionFile, ...paths.filter(file => /\.png$/i.test(file)).flatMap(file => ['-i', file]), '--', prompt]
      : cli === 'agy' ? ['-p', prompt, ...[...new Set(paths.map(file => path.dirname(path.resolve(file))))].flatMap(dir => ['--add-dir', dir]), '--print-timeout', `${timeout}s`]
        : ['-p', prompt];
    const stdout = await runProcess(findExecutable(cli), args, { timeout: timeout * 1000 });
    const opinion = cli === 'codex' ? fs.readFileSync(opinionFile, 'utf8') : stdout;
    if (!opinion.trim()) throw new Error(`${cli} returned an empty opinion`);
    fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
    fs.writeFileSync(out, `<!-- crossjudge: ${cli} ${kind} -->\n${opinion.trim()}\n`);
    return path.resolve(out);
  } catch (error) { error.exitCode = 1; throw error; }
  finally { fs.rmSync(temp, { recursive: true, force: true }); }
}

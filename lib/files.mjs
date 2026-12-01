import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

export const skippedDirs = new Set(['.git', 'node_modules', 'dist', 'build', 'coverage', 'vendor', '.next']);
const lockfile = /^(?:package-lock\.json|npm-shrinkwrap\.json|yarn\.lock|pnpm-lock\.yaml|bun\.lockb?|Cargo\.lock|Gemfile\.lock|poetry\.lock|composer\.lock|Pipfile\.lock|uv\.lock)$/i;
export function skipPath(file) {
  const parts = file.replaceAll('\\', '/').split('/');
  return parts.some(p => skippedDirs.has(p)) || /\.min\./i.test(parts.at(-1)) || lockfile.test(parts.at(-1));
}
function globRegex(pattern) {
  let source = '';
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i];
    if (c === '*' && pattern[i + 1] === '*') { i++; if (pattern[i + 1] === '/') { i++; source += '(?:.*/)?'; } else source += '.*'; }
    else if (c === '*') source += '[^/]*';
    else if (c === '?') source += '[^/]';
    else source += c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  return source;
}
export function ignoreMatcher(root) {
  let text = '';
  try { text = fs.readFileSync(path.join(root, '.gitignore'), 'utf8'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  const patterns = text.split(/\r?\n/).filter(p => p && !p.startsWith('#')).map(raw => {
    const negate = raw.startsWith('!');
    if (negate) raw = raw.slice(1);
    const anchored = raw.startsWith('/') || raw.replace(/\/$/, '').includes('/');
    raw = raw.replace(/^\//, '').replace(/\/$/, '');
    return { negate, regex: new RegExp(`${anchored ? '^' : '(?:^|/)'}${globRegex(raw)}(?:/|$)`) };
  });
  return file => {
    const relative = path.relative(root, file).split(path.sep).join('/');
    if (relative.startsWith('../')) return false;
    let ignored = false;
    for (const p of patterns) if (p.regex.test(relative)) ignored = !p.negate;
    return ignored;
  };
}
export function projectRoot(cwd = process.cwd()) {
  try { return execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); }
  catch { return cwd; }
}
export function walkFiles(inputs, { root = projectRoot(), ignore = true } = {}) {
  const isIgnored = ignore ? ignoreMatcher(root) : () => false;
  const found = new Set();
  function visit(file) {
    if (skipPath(path.relative(root, file)) || isIgnored(file)) return;
    const stat = fs.lstatSync(file);
    if (stat.isSymbolicLink()) return;
    if (stat.isDirectory()) {
      for (const name of fs.readdirSync(file).sort()) visit(path.join(file, name));
    } else if (stat.isFile()) found.add(file);
  }
  inputs.forEach(p => visit(path.resolve(p)));
  return [...found];
}

export function diffLines(ref = 'HEAD', cwd = process.cwd()) {
  const root = projectRoot(cwd);
  const paths = execFileSync('git', ['diff', '--name-only', '-z', ref, '--'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
  const changed = new Map();
  for (const relative of paths) {
    const file = path.resolve(root, relative);
    if (!fs.existsSync(file)) continue;
    const diff = execFileSync('git', ['diff', '--no-ext-diff', '--no-color', '--unified=0', ref, '--', relative], { cwd: root, encoding: 'utf8' });
    const lines = new Set();
    for (const match of diff.matchAll(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/gm)) {
      const start = Number(match[1]), count = match[2] === undefined ? 1 : Number(match[2]);
      for (let n = start; n < start + count; n++) lines.add(n);
    }
    if (lines.size) changed.set(file, lines);
  }
  const untracked = execFileSync('git', ['ls-files', '--others', '--exclude-standard', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter(Boolean);
  for (const file of untracked) changed.set(path.resolve(root, file), null);
  return changed;
}

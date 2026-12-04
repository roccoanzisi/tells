import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync, execFileSync } from 'node:child_process';

const cli = fileURLToPath(new URL('../bin/tells.mjs', import.meta.url));
function fixture(t) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'tells-cli-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const run = (args, input) => spawnSync(process.execPath, [cli, ...args], { cwd, input, encoding: 'utf8', env: { ...process.env, CLAUDE_PLUGIN_DATA: path.join(cwd, 'data'), TELLS_REGISTRY: path.join(cwd, 'data', 'registry.json'), CLAUDE_PLUGIN_OPTION_MODE: 'coach' } });
  return { cwd, run };
}

test('CLI scan exits on strong findings and produces valid JSON and markdown', t => {
  const { cwd, run } = fixture(t);
  fs.writeFileSync(path.join(cwd, 'bad.md'), 'I hope this helps');
  fs.writeFileSync(path.join(cwd, 'good.md'), 'The queue expires after eight seconds.');
  const bad = run(['scan', 'bad.md', '--json']);
  assert.equal(bad.status, 1, bad.stderr);
  assert.equal(JSON.parse(bad.stdout)[0].findings[0].id, 'text.en.hopeHelps');
  assert.equal(run(['scan', 'good.md']).status, 0);
  assert.match(run(['scan', 'bad.md', '--md']).stdout, /\| File \|/);
  assert.equal(run(['scan', '--stdin', '--as', 'note.md', '--json'], 'I hope this helps').status, 1);
  assert.equal(run(['scan', 'bad.md', '--domain', 'code']).status, 0);
  assert.equal(run(['scan', '--not-a-flag']).status, 2);
});

test('recursive scan respects ignored paths, minified files, binary and symlinks', t => {
  const { cwd, run } = fixture(t);
  fs.writeFileSync(path.join(cwd, '.gitignore'), 'ignored/\n*.draft.md\n');
  for (const dir of ['ignored', 'node_modules', 'dist']) { fs.mkdirSync(path.join(cwd, dir)); fs.writeFileSync(path.join(cwd, dir, 'bad.md'), 'I hope this helps'); }
  fs.writeFileSync(path.join(cwd, 'note.draft.md'), 'I hope this helps');
  fs.writeFileSync(path.join(cwd, 'bundle.min.js'), '// Added a cache');
  fs.writeFileSync(path.join(cwd, 'clean.md'), 'A documented queue.');
  fs.writeFileSync(path.join(cwd, 'image.bin'), 'hello\0world');
  const result = run(['scan', '.', '--json']);
  assert.equal(result.status, 0, result.stderr);
  assert.ok(JSON.parse(result.stdout).every(r => !r.file.includes('ignored')));
});

test('diff scans added lines including untracked files and staged changes', t => {
  const { cwd, run } = fixture(t);
  const git = args => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  git(['init', '-q']);
  fs.writeFileSync(path.join(cwd, 'note.md'), 'I hope this helps\nOriginal line.\n');
  git(['add', '.']);
  git(['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.com', 'commit', '-qm', 'Initial fixture']);
  fs.appendFileSync(path.join(cwd, 'note.md'), 'A concrete detail.\n');
  let result = run(['scan', '--diff', '--json']);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout)[0].findings.length, 0);
  fs.appendFileSync(path.join(cwd, 'note.md'), 'I hope this helps\n');
  git(['add', 'note.md']);
  result = run(['scan', '--diff', 'HEAD', '--json']);
  assert.equal(result.status, 1, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout)[0].findings.map(f => f.line), [4]);
  fs.writeFileSync(path.join(cwd, 'untracked.md'), 'I hope this helps');
  result = run(['scan', '--diff', '--json']);
  assert.equal(JSON.parse(result.stdout).filter(r => r.findings.length).length, 2);
});

test('rules, explain, brief, judges, registry and corpus commands', t => {
  const { cwd, run } = fixture(t);
  const rules = run(['rules', '--json']);
  assert.equal(rules.status, 0, rules.stderr);
  assert.ok(JSON.parse(rules.stdout).length >= 20);
  assert.match(run(['explain', 'text.en.delve']).stdout, /False positives:.*\nSource: tells/);
  assert.equal(run(['explain', 'text.missing']).status, 2);
  assert.equal(run(['brief', 'init']).status, 0);
  assert.equal(run(['brief', 'init']).status, 2);
  assert.equal(run(['brief', 'init', '--force']).status, 0);
  const judges = JSON.parse(run(['judges', '--json']).stdout);
  assert.deepEqual(Object.keys(judges), ['codex', 'agy', 'gemini']);
  assert.ok(Object.values(judges).every(v => typeof v === 'boolean'));
  fs.mkdirSync(path.join(cwd, 'corpus'));
  fs.writeFileSync(path.join(cwd, 'corpus/sample.md'), 'I hope this helps');
  const corpus = JSON.parse(run(['corpus', 'corpus', '--json']).stdout);
  assert.equal(corpus.strong, 1);
  assert.equal(corpus.words, 4);
  assert.equal(corpus.strongPer10k, 2500);
  assert.equal(run(['registry', 'add', '--json']).status, 0);
  assert.equal(JSON.parse(run(['registry', 'list', '--json']).stdout).length, 1);
  assert.deepEqual(JSON.parse(run(['registry', 'check', '--json']).stdout), []);
});

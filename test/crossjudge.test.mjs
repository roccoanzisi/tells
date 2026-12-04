import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { resolveLauncher } from '../lib/process.mjs';

const cli = fileURLToPath(new URL('../bin/tells.mjs', import.meta.url));
const agent = kind => fs.readFileSync(new URL(`../agents/${{ blind: 'blind-judge', reader: 'fresh-reader', code: 'code-skeptic' }[kind]}.md`, import.meta.url), 'utf8').replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '').trim();

function fixture(t, names = ['codex', 'agy', 'gemini']) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'tells-cross-test-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const bin = path.join(cwd, 'bin'); fs.mkdirSync(bin);
  const record = path.join(cwd, 'argv.json');
  for (const name of names) {
    const source = `#!${process.execPath}\nconst fs = require('node:fs');
const args = process.argv.slice(2);
fs.writeFileSync(process.env.TELLS_TEST_RECORD, JSON.stringify({name:${JSON.stringify(name)},args}));
if(process.env.TELLS_TEST_HANG) setInterval(()=>{}, 1000);
else if(process.env.TELLS_TEST_FAIL) { console.error('fixture failure'); process.exitCode=7; }
else { const i=args.indexOf('-o'); if(i>=0) fs.writeFileSync(args[i+1], 'VERDICT: specific'); else console.log('VERDICT: specific'); }
`;
    fs.writeFileSync(path.join(bin, name), source, { mode: 0o755 });
    if (process.platform === 'win32') {
      fs.writeFileSync(path.join(bin, `${name}.cjs`), source);
      fs.writeFileSync(path.join(bin, `${name}.cmd`), `@echo off\r\n"${process.execPath}" "%~dp0\\${name}.cjs" %*\r\n`);
      fs.unlinkSync(path.join(bin, name));
    }
  }
  const env = { ...process.env, PATH: bin, TELLS_TEST_RECORD: record };
  const run = (args, extraEnv = {}) => spawnSync(process.execPath, [cli, 'crossjudge', ...args], { cwd, env: { ...env, ...extraEnv }, encoding: 'utf8', timeout: 10000 });
  const argv = () => JSON.parse(fs.readFileSync(record, 'utf8'));
  return { cwd, run, argv, bin, env };
}

test('crossjudge codex uses only blind rubric and artifacts, passes PNGs and sandbox flags', t => {
  const { cwd, run, argv } = fixture(t);
  const paths = ['screen one.png', 'copy.md'];
  const result = run(['blind', ...paths]);
  assert.equal(result.status, 0, result.stderr);
  const { name, args } = argv();
  assert.equal(name, 'codex');
  assert.deepEqual(args.slice(0, 6), ['exec', '-s', 'read-only', '--skip-git-repo-check', '-C', cwd]);
  assert.deepEqual(args.slice(8, -2), ['-i', paths[0]]);
  assert.equal(args.at(-2), '--');
  assert.equal(args.at(-1), `${agent('blind')}\n\n${paths.join('\n')}`);
  const file = path.join(cwd, '.tells/judge/cross-blind.md');
  assert.equal(result.stdout.trim(), file);
  assert.equal(fs.readFileSync(file, 'utf8'), '<!-- crossjudge: codex blind -->\nVERDICT: specific\n');
});

test('crossjudge agy preserves reader blindness, adds distinct parent dirs and read-only instruction', t => {
  const { cwd, run, argv } = fixture(t);
  const paths = ['docs/one.md', 'docs/two.md', 'other/three.md'], reader = 'A backend developer evaluating a CLI';
  const result = run(['reader', ...paths, '--with', 'agy', '--out', 'opinion.md', '--timeout', '12', '--reader', reader]);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(argv().args, ['-p', `${agent('reader')}\n\n${paths.join('\n')}\n\n${reader}\n\nDo not edit any file.`, '--sandbox', '--add-dir', path.join(cwd, 'docs'), '--add-dir', path.join(cwd, 'other'), '--print-timeout', '12s']);
  assert.match(fs.readFileSync(path.join(cwd, 'opinion.md'), 'utf8'), /^<!-- crossjudge: agy reader -->/);
});

test('crossjudge gemini references each artifact with @ and no extra context', t => {
  const { run, argv } = fixture(t);
  const paths = ['docs/one.md', 'screen.png'];
  const result = run(['blind', ...paths, '--with', 'gemini']);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(argv(), { name: 'gemini', args: ['-p', `${agent('blind')}\n\n${paths.map(p => '@' + p).join('\n')}`, '--approval-mode', 'default'] });
});

test('crossjudge passes git ranges untouched to the code skeptic', t => {
  const { run, argv } = fixture(t);
  const result = run(['code', 'HEAD~1..HEAD']);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(argv().args.at(-1), `${agent('code')}\n\nHEAD~1..HEAD`);
});

test('crossjudge selects the first available CLI and reports absence', t => {
  const f = fixture(t, ['gemini']);
  assert.equal(f.run(['blind', 'copy.md']).status, 0);
  assert.equal(f.argv().name, 'gemini');
  const result = f.run(['blind', 'copy.md', '--with', 'codex']);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /No cross-model CLI/);
});

test('crossjudge kills timed-out processes and does not publish partial opinions', t => {
  const { cwd, run } = fixture(t);
  const started = Date.now();
  const result = run(['blind', 'copy.md', '--timeout', '0.2'], { TELLS_TEST_HANG: '1' });
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /Timed out after 0.2s/);
  assert.ok(Date.now() - started < 5000);
  assert.equal(fs.existsSync(path.join(cwd, '.tells/judge/cross-blind.md')), false);
});

test('crossjudge reports CLI failures in one line', t => {
  const { run } = fixture(t);
  const result = run(['blind', 'copy.md', '--with', 'agy'], { TELLS_TEST_FAIL: '1' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /exited 7: fixture failure/);
  assert.equal(result.stderr.trim().split('\n').length, 1);
});

test('crossjudge rejects invalid kinds, flags, missing paths, and multiline readers', t => {
  const { run } = fixture(t);
  for (const args of [[], ['blind'], ['unknown', 'file'], ['blind', 'file', '--with', 'unknown'], ['blind', 'file', '--json'], ['reader', 'file', '--reader', 'one\ntwo'], ['code', 'HEAD', '--reader', 'reader'], ['blind', 'file', '--timeout', '0']]) {
    const result = run(args);
    assert.equal(result.status, 2, `${args}: ${result.stderr}`);
  }
});

test('Windows npm launchers resolve to Node scripts without shell interpolation', t => {
  const { bin } = fixture(t, []);
  const entry = path.join(bin, 'judge.cjs'), launcher = path.join(bin, 'judge.cmd');
  fs.writeFileSync(entry, '');
  for (const prefix of ['%~dp0', '%dp0%']) {
    fs.writeFileSync(launcher, `@echo off\r\nnode "${prefix}\\judge.cjs" %*`);
    assert.deepEqual(resolveLauncher(launcher, ['$(literal)', 'a & b', '"quoted"'], 'win32'), { command: process.execPath, args: [entry, '$(literal)', 'a & b', '"quoted"'] });
  }
  fs.writeFileSync(launcher, '@echo off\r\nunknown %*');
  assert.throws(() => resolveLauncher(launcher, [], 'win32'), /without a shell/);
});

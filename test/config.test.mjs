import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadConfig, mergeConfig } from '../lib/config.mjs';

test('config walks up to nearest project and applies project over environment', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tells-config-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, '.tells'));
  fs.mkdirSync(path.join(dir, 'child', '.tells'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.tells/config.json'), JSON.stringify({ mode: 'off', allowWords: ['parent'] }));
  fs.writeFileSync(path.join(dir, 'child/.tells/config.json'), JSON.stringify({ mode: 'strict', langs: ['es'], extraRulePaths: ['pack.json'] }));
  const config = loadConfig(path.join(dir, 'child/deep/file.ts'), { CLAUDE_PLUGIN_OPTION_MODE: 'coach', CLAUDE_PLUGIN_OPTION_LANGS: 'en,pt', CLAUDE_PLUGIN_OPTION_DOMAINS: 'code,test', CLAUDE_PLUGIN_OPTION_STOP_CHECK: 'false' });
  assert.equal(config.mode, 'strict');
  assert.deepEqual(config.langs, ['es']);
  assert.deepEqual(config.domains, ['code', 'test']);
  assert.deepEqual(config.allowWords, []);
  assert.equal(config.stopCheck, false);
  assert.deepEqual(config.extraRulePaths, [path.join(dir, 'child/pack.json')]);
});

test('merge config preserves map keys and clones defaults', () => {
  const config = mergeConfig({ severity: { a: 'weak' }, extraWords: { es: ['uno'] } }, { severity: { b: 'info' }, extraWords: { en: ['two'] } });
  assert.deepEqual(config.severity, { a: 'weak', b: 'info' });
  assert.deepEqual(config.extraWords, { es: ['uno'], en: ['two'] });
  config.disable.push('x');
  assert.deepEqual(mergeConfig().disable, []);
  assert.throws(() => mergeConfig({ mode: 'invalid' }), /mode/);
  assert.throws(() => mergeConfig({ maxReport: -1 }), /maxReport/);
  assert.throws(() => mergeConfig({ severity: { x: 'error' } }), /severity/);
});

test('a project config cannot turn back on what the user turned off', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tells-cfg-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, '.tells'));
  fs.writeFileSync(path.join(dir, '.tells', 'config.json'), JSON.stringify({ mode: 'strict', selfReview: true, extraRulePaths: ['rules', '../../etc'] }));
  const off = loadConfig(dir, { CLAUDE_PLUGIN_OPTION_MODE: 'off', CLAUDE_PLUGIN_OPTION_SELF_REVIEW: 'false' });
  assert.equal(off.mode, 'off');
  assert.equal(off.selfReview, false);
  assert.deepEqual(off.extraRulePaths, [path.join(dir, 'rules')]);
  assert.equal(loadConfig(dir, { CLAUDE_PLUGIN_OPTION_MODE: 'coach' }).mode, 'strict');
});

test('extraRulePaths that resolve outside the project through a link are dropped', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'tells-cfg-link-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const dir = path.join(root, 'project');
  fs.mkdirSync(path.join(dir, '.tells'), { recursive: true });
  fs.writeFileSync(path.join(root, 'outside.json'), '[]');
  fs.symlinkSync(path.join(root, 'outside.json'), path.join(dir, 'rules.json'));
  fs.writeFileSync(path.join(dir, 'mine.json'), '[]');
  fs.writeFileSync(path.join(dir, '.tells', 'config.json'), JSON.stringify({ extraRulePaths: ['rules.json', 'mine.json'] }));
  assert.deepEqual(loadConfig(dir, {}).extraRulePaths, [path.join(dir, 'mine.json')]);
});

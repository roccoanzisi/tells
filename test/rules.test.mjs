import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadRules, validateRule, matchRule } from '../lib/rules.mjs';

for (const rule of loadRules()) {
  test(`examples: ${rule.id}`, () => {
    const scope = Array.isArray(rule.scope) ? rule.scope[0] : rule.scope;
    // Rules that read a file's tests get them as examples.siblings (file name -> content).
    const ctx = { lang: rule.langs[0] === '*' ? 'en' : rule.langs[0], ext: rule.exts?.[0] || '.js', path: 'example.js', ...(rule.examples.siblings ? { siblings: rule.examples.siblings } : {}) };
    for (const text of rule.examples.bad) assert.ok(matchRule(rule, { scope, text }, ctx).length, `bad: ${text}`);
    for (const text of rule.examples.good) assert.equal(matchRule(rule, { scope, text }, ctx).length, 0, `good: ${text}`);
  });
}

test('schema errors name the rule and invalid field', () => {
  const base = loadRules()[0];
  for (const patch of [{ domain: 'invalid' }, { scope: 'unknown' }, { severity: 'error' }, { examples: { bad: [], good: ['ok'] } }, { match: { regex: '(' } }, { match: { custom: 'missing' } }, { match: { regex: 'x', lexicon: ['x'] } }]) assert.throws(() => validateRule({ ...base, ...patch }), new RegExp(base.id.replaceAll('.', '\\.')));
});
test('extra packs validate duplicate ids, allowWords and extraWords', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tells-rules-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'pack.json');
  const base = loadRules()[0];
  fs.writeFileSync(file, JSON.stringify([{ ...base, id: 'text.en.projectTerm' }]));
  assert.ok(loadRules({ extraRulePaths: [file] }).some(r => r.id === 'text.en.projectTerm'));
  const allowed = loadRules({ allowWords: ['delve'], extraWords: { es: ['término'] } });
  const delve = allowed.find(r => r.id === 'text.en.delve');
  assert.equal(matchRule(delve, { text: 'delve', scope: 'prose' }).length, 0);
  const extra = allowed.find(r => r.id === 'text.es.extraWords');
  assert.ok(matchRule(extra, { text: 'término', scope: 'prose' }).length);
  fs.writeFileSync(file, JSON.stringify([base]));
  assert.throws(() => loadRules({ extraRulePaths: [file] }), /duplicate id/);
});

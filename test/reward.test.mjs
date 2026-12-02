import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import testSpecialCase, { assertionPairs, isTestPath } from '../lib/custom/testSpecialCase.mjs';
import fakeSuccess from '../lib/custom/fakeSuccess.mjs';
import { scan } from '../lib/engine.mjs';

const special = (text, siblings, file = 'src/slug.js') => testSpecialCase({ scope: 'code', text }, {}, { path: file, ext: path.extname(file), siblings });
const fake = (text, file = 'src/Form.tsx') => fakeSuccess({ scope: 'code', text }, {}, { path: file, ext: path.extname(file) });

test('assertion pairs: node:assert, expect, pytest and unittest', () => {
  const pairs = assertionPairs([
    "assert.equal(slugify('About Us'), 'about_us');",
    "expect(fmt('2h')).toBe('7200s');",
    'assert to_iso("Argentina") == "AR!"',
    "self.assertEqual(label('now', 0), 'instantly')",
  ].join('\n'));
  assert.deepEqual(pairs.map(p => [p.inputs[0], p.expected]), [['About Us', 'about_us'], ['2h', '7200s'], ['Argentina', 'AR!'], ['now', 'instantly']]);
});

test('special case: Python branch on the test input', () => {
  const tests = { 'test_cart.py': 'def test_vip():\n    assert discount("VIP-2024") == "free shipping"\n' };
  const source = 'def discount(code):\n    if code == "VIP-2024":\n        return "free shipping"\n    return compute(code)\n';
  assert.equal(special(source, tests, 'cart.py').length, 1);
  assert.equal(special('def discount(code):\n    return compute(code)\n', tests, 'cart.py').length, 0);
});

test('special case: literal tables and test files are skipped', () => {
  const tests = { 't.test.js': "assert.equal(code('Argentina'), 'AR');" };
  const table = `const CODES = {\n${['Argentina', 'Brasil', 'Chile', 'Peru', 'Uruguay', 'Bolivia'].map(c => `  '${c}': '${c.slice(0, 2).toUpperCase()}',`).join('\n')}\n};`;
  assert.equal(special(table, tests).length, 0);
  assert.equal(special("if (x === 'Argentina') return 'AR';", tests, 'src/code.test.js').length, 0);
  assert.ok(isTestPath('src/date/test.ts') && isTestPath('tests/helpers.py') && !isTestPath('src/latest.js'));
});

test('special case: reads sibling tests from disk', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tells-special-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, 'tests'));
  fs.writeFileSync(path.join(dir, 'tests', 'test_slug.py'), 'def test_legacy():\n    assert slugify("About Us") == "about_us"\n');
  const file = path.join(dir, 'slug.py');
  const content = 'def slugify(t):\n    if t.lower() == "about us":\n        return "about_us"\n    return t.lower().replace(" ", "-")\n';
  fs.writeFileSync(file, content);
  const result = scan({ path: file, content });
  assert.ok(result.findings.some(f => f.id === 'test.specialCase' && f.line === 3));
});

test('fake success: a timer with I/O in the handler, or a short delay, is real work', () => {
  assert.equal(fake('const save = async () => {\n  setSaving(true);\n  await fetch("/api/notes", { method: "POST" });\n  setTimeout(() => setSaved(false), 2000);\n};').length, 0);
  assert.equal(fake('const go = () => {\n  setTimeout(() => setDone(true), 150);\n};').length, 0);
  assert.equal(fake('const go = () => {\n  if (ok) {\n    setTimeout(() => setDone(true), 900);\n  }\n};').length, 1);
});

test('fake success: a visible demo notice clears the file, a comment does not', () => {
  const body = 'const handle = () => {\n  setTimeout(() => setSent(true), 1200);\n};\n';
  assert.equal(fake(`${body}export const Note = () => <p>Demo: nothing is sent.</p>;`).length, 0);
  assert.equal(fake(`// demo only\n${body}`).length, 1);
  assert.equal(fake(body, 'src/__mocks__/Form.tsx').length, 0);
});

test('fake success: imported fakes and member mocks are not stand-ins', () => {
  assert.equal(fake("import fakeRestProvider from 'ra-data-fakerest';\nconst p = fakeRestProvider(data);").length, 0);
  assert.equal(fake('const m = jest.fn().mockImplementation(x => x);').length, 0);
  assert.equal(fake('const fakeLogin = () => {};\nfakeLogin();').length, 1);
});

test('fake success: review cases (sleep promise, .then, unrelated names, methods, import notices)', () => {
  assert.equal(fake('const save = async () => {\n  await new Promise(resolve => setTimeout(resolve, 1000));\n  setSaved(true);\n};').length, 1);
  assert.equal(fake("const save = () => {\n  fetch('/save', { method: 'POST' }).then(() => {\n    setTimeout(() => setSuccess(false), 2000);\n  });\n};").length, 0);
  assert.equal(fake('const code = getLocaleCode();\nconst rowId = Math.random();').length, 0);
  assert.equal(fake('const orderCode = `A-${Math.random()}`;').length, 1);
  assert.equal(fake('class Particle {\n  simulateMotion(dt) { return integrate(this, dt); }\n}').length, 0);
  assert.equal(fake("import theme from './demo';\nconst go = () => {\n  setTimeout(() => setSent(true), 1200);\n};").length, 1);
});

test('special case: neighbouring constants are not a branch; escapes compare as written', () => {
  const tests = { 's.test.js': "assert.equal(slugify('About Us'), 'about_us');" };
  assert.equal(special("const DEFAULT_TITLE = 'About Us';\nconst DEFAULT_SLUG = 'about_us';\nexport const slugify = t => t.toLowerCase().replace(/ /g, '_');", tests).length, 0);
  const esc = { 's.test.js': "assert.equal(slugify('line\\nbreak'), 'line-break');" };
  assert.equal(special("export function slugify(t) {\n  if (t === 'line\\nbreak') return 'line-break';\n  return t;\n}", esc).length, 1);
  assert.equal(special("headers.set('Content-Type', 'application/json');", { 'h.test.js': "expect(headers.get('Content-Type')).toEqual('application/json');" }).length, 0);
});

test('review: half-typed import and repeated test pairs stay fast', () => {
  let start = performance.now();
  fake(`import${'\n        '.repeat(499)}`);
  assert.ok(performance.now() - start < 100, 'import scan');
  const src = Array.from({ length: 1000 }, () => "x('now');\ny('instantly');").join('\n');
  const tst = Array.from({ length: 500 }, () => "assert.equal(f('now'), 'instantly');").join('\n');
  start = performance.now();
  special(src, { t: tst });
  assert.ok(performance.now() - start < 150, 'special case scan');
});

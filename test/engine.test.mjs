import test from 'node:test';
import assert from 'node:assert/strict';
import { scan } from '../lib/engine.mjs';

const rule = (id, severity = 'strong', scope = 'prose', domain = 'text') => ({ id, severity, scope, domain, langs: ['*'], match: { lexicon: ['signal'], wholeWord: true, caseInsensitive: true }, message: 'Repeated signal.', fix: 'Be specific.' });
const run = (content, rules, config = {}, file = 'sample.md') => scan({ path: file, content, config, rules });

test('strong findings have original positions, excerpts and clamped score', () => {
  const result = run('---\ntitle: hidden\n---\n\nA signal here.', [rule('text.en.signal')]);
  assert.equal(result.findings[0].line, 5);
  assert.equal(result.findings[0].col, 3);
  assert.equal(result.score, 85);
  assert.ok(result.findings[0].excerpt.length <= 80);
  assert.equal(run(Array(9).fill('signal').join(' '), [rule('text.en.signal')]).score, 0);
});

test('weak clusters require count and density within one domain', () => {
  const rules = [rule('text.en.signal', 'weak')];
  assert.equal(run('signal signal', rules).clusters.length, 0);
  const clustered = run('signal signal signal', rules);
  assert.equal(clustered.clusters.length, 1);
  assert.equal(clustered.clusters[0].count, 3);
  assert.equal(clustered.clusters[0].findings.length, 3);
  assert.equal(clustered.findings.length, 3);
  assert.equal(clustered.score, 92);
  assert.equal(run(`signal signal signal\n${'ordinary words '.repeat(400)}`, rules).clusters.length, 0);
  assert.equal(run('signal signal signal', [rule('text.one', 'weak'), rule('copy.two', 'weak', 'prose', 'copy')], { minWeakHits: 4 }).clusters.length, 0);
});

test('code and UI clusters use per-file count without prose density gate', () => {
  const result = run(`const signal = signal + signal;\n${'const ordinary = 1;\n'.repeat(1000)}`, [rule('code.signal', 'weak', 'code', 'code')], {}, 'sample.ts');
  assert.equal(result.clusters.length, 1);
});

test('language, extension, disabled prefix, domain and severity filters', () => {
  const specific = { ...rule('text.en.signal'), langs: ['en'], exts: ['.md'] };
  assert.equal(run('signal', [specific], {}, 'x.py').findings.length, 0);
  assert.equal(run('signal', [specific], { disable: ['text.en.'] }).findings.length, 0);
  assert.equal(run('signal', [specific], { domains: ['code'] }).findings.length, 0);
  assert.equal(run('signal', [specific], { langs: ['es'] }).findings.length, 0);
  assert.equal(run('signal', [specific], { severity: { 'text.en.signal': 'info' } }).findings.length, 0);
  assert.equal(run('signal', [specific], { all: true, severity: { 'text.en.signal': 'info' } }).findings[0].severity, 'info');
  assert.equal(run('signal', [specific], { mode: 'off' }).findings.length, 0);
  assert.equal(run('signal', [rule('text.en.signal')], {}, 'C:\\project\\note.md').findings.length, 1);
});

test('waivers only apply from comments on the same or preceding line', () => {
  const rules = [rule('code.signal', 'strong', 'code', 'code'), rule('code.other', 'strong', 'code', 'code')];
  const source = '// tells-ignore code.signal,code.other -- cited\nconst signal = 1;\nconst signal = 2;';
  assert.equal(run(source, rules, {}, 'x.ts').findings.length, 2);
  assert.equal(run('const signal = 1; // tells-ignore\n', rules, {}, 'x.ts').findings.length, 0);
  assert.equal(run('// tells-ignore-file code.signal\nconst signal = 1;\nconst signal = 2;', [rules[0]], {}, 'x.ts').findings.length, 0);
  assert.equal(run('const text = "tells-ignore-file code.signal";\nconst signal = 1;', [rules[0]], {}, 'x.ts').findings.filter(f => f.line === 2).length, 1);
  assert.equal(run('<!-- tells-ignore text.en.signal -->\nsignal', [rule('text.en.signal')]).findings.length, 0);
});

test('lexicons use Unicode boundaries, optional accents and allow words', () => {
  const lex = { ...rule('text.es.accents'), match: { lexicon: ['potenciá'], wholeWord: true, caseInsensitive: true, options: { accentInsensitive: true } } };
  assert.equal(run('Potencia', [lex]).findings.length, 1);
  assert.equal(run('repotenciá potenciáble', [lex]).findings.length, 0);
});

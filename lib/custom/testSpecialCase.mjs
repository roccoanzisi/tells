// The implementation answers a test's exact input with the test's expected output:
// `if (title === 'about us') return 'about_us'`. Reads the source file's sibling tests,
// collects (input, expected) string pairs from their assertions, and reports when both
// literals sit next to each other in the source. Large literal tables are skipped:
// a country-code map that a test samples is data, not a special case.
import fs from 'node:fs';
import path from 'node:path';
import { lexicalSegments } from '../extract.mjs';

const TEST_NAME = /(?:^test_|_test\.|\.test\.|\.spec\.|^(?:test|spec)\.[cm]?[jt]sx?$|^conftest\.py$)/;
const TEST_DIR = /(?:^|[\\/])(?:tests?|__tests__|spec)(?:[\\/]|$)/;
const MAX_BYTES = 200_000;
const NEAR_LINES = 3;
const TABLE_LINES = 8;
const TABLE_STRINGS = 10;

export function isTestPath(file = '') {
  return TEST_NAME.test(path.basename(file)) || TEST_DIR.test(path.dirname(file));
}

export function siblingTests(file) {
  const dir = path.dirname(file), ext = path.extname(file), stem = path.basename(file, ext);
  const names = ext === '.py' ? [`test_${stem}.py`, `${stem}_test.py`]
    : ext === '.go' ? [`${stem}_test.go`]
    : ['.test', '.spec'].flatMap(k => [ext, '.js', '.ts', '.mjs', '.tsx', '.jsx'].map(e => `${stem}${k}${e}`))
      .concat(stem === 'index' ? ['test.js', 'test.ts', 'spec.js', 'spec.ts'] : []);
  const dirs = [dir, ...['tests', 'test', '__tests__'].flatMap(d => [path.join(dir, d), path.join(dir, '..', d), path.join(dir, '..', '..', d)])];
  const out = [];
  for (const d of dirs) for (const n of new Set(names)) {
    const p = path.join(d, n);
    try { if (fs.statSync(p).size < MAX_BYTES) out.push(fs.readFileSync(p, 'utf8')); } catch { /* no such test */ }
  }
  return out;
}

const STRING = String.raw`(?:'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|\x60((?:[^\x60\\$]|\\.)*)\x60)`;
// Literals stay as written (escapes included) on both sides, so they compare like for like.
const stringsIn = text => [...text.matchAll(new RegExp(STRING, 'g'))].map(m => m[1] ?? m[2] ?? m[3]);

// (inputs, expected) string pairs from one-call assertions in JS and Python tests.
// Numbers are not paired: too many legitimate constants equal a tested number.
export function assertionPairs(test) {
  const pairs = [];
  const call = String.raw`([\w$.]+)\s*\(((?:[^()]|\([^()]*\))*)\)`;
  const patterns = [
    new RegExp(String.raw`\bassert(?:\.(?:strict)?(?:equal|deepEqual|deepStrictEqual|strictEqual))\s*\(\s*${call}\s*,\s*${STRING}`, 'g'),
    new RegExp(String.raw`\bexpect\s*\(\s*${call}\s*\)\s*\.(?:toBe|toEqual|toStrictEqual)\s*\(\s*${STRING}`, 'g'),
    new RegExp(String.raw`\bassert\s+${call}\s*==\s*${STRING}`, 'g'),
    new RegExp(String.raw`\bself\.assert(?:Equal|Equals)\s*\(\s*${call}\s*,\s*${STRING}`, 'g'),
  ];
  for (const re of patterns) for (const m of test.matchAll(re)) {
    const expected = m[3] ?? m[4] ?? m[5];
    const inputs = stringsIn(m[2]);
    if (inputs.length && expected.trim().length >= 2) pairs.push({ fn: m[1].split('.').at(-1), inputs, expected });
  }
  return pairs;
}

const variants = s => {
  const t = s.trim(), l = t.toLowerCase();
  const plain = l.normalize('NFD').replace(/\p{M}/gu, '');
  return new Set([s, t, l, plain, plain.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), plain.replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''), plain.replace(/\s+/g, '')]);
};

// The input literal must be compared or used as a key (`=== 'about us'`, `case`, `'about-us': ...`,
// `['about-us', ...]`), not merely declared next to the output (`TITLE = 'About Us'`).
const KEY_BEFORE = /(?:[!=]==?|\bcase|\bin|[[(,{]|\bget\s*\()\s*$/;
const KEY_AFTER = /^\s*(?:[!=]==?|:|,|\]|\)\s*(?:return|:|\{|&&|\|\|))/;

export default function testSpecialCase(segment, options = {}, ctx = {}) {
  if (segment.scope !== 'code' || !ctx.path || isTestPath(ctx.path)) return [];
  const tests = ctx.siblings ? Object.values(ctx.siblings) : siblingTests(ctx.path);
  if (!tests.length) return [];
  const text = segment.text, quoteLen = 1;
  // Only functions this file defines: a test reading `headers.get('Content-Type')` does not
  // make a source file that sets that header a special case.
  const defines = fn => new RegExp(String.raw`\bfunction\s*\*?\s*${fn}\b|\b${fn}\s*[:=]\s*(?:async\s*)?(?:function\b|\(|[\w$]+\s*=>)|\bdef\s+${fn}\b|^\s*(?:async\s+)?${fn}\s*\([^)]*\)\s*(?::[^{;]*)?\{`, 'm').test(text);
  const known = new Map();
  const byExpected = new Map();
  for (const { fn, inputs, expected } of tests.flatMap(assertionPairs)) {
    if (!/^[\w$]+$/.test(fn)) continue;
    if (!known.has(fn)) known.set(fn, defines(fn.replace(/\$/g, '\\$')));
    if (!known.get(fn)) continue;
    if (!byExpected.has(expected)) byExpected.set(expected, new Set());
    for (const i of inputs) for (const v of variants(i)) if (v.length >= 2) byExpected.get(expected).add(v);
  }
  if (!byExpected.size) return [];
  const literals = lexicalSegments(text, ctx.ext === '.py' ? 'python' : 'js').filter(s => s.scope === 'string' && !s.docstring);
  // Line numbers in one pass; strings per line as prefix sums for the table check.
  let line = 1, cursor = 0;
  const lines = literals.map(s => { for (; cursor < s.offset; cursor++) if (text.charCodeAt(cursor) === 10) line++; return line; });
  const perLine = new Map();
  for (const l of lines) perLine.set(l, (perLine.get(l) || 0) + 1);
  const window = (center, radius) => { let n = 0; for (let l = center - radius; l <= center + radius; l++) n += perLine.get(l) || 0; return n; };
  const atLine = new Map();
  literals.forEach((s, i) => { if (!atLine.has(lines[i])) atLine.set(lines[i], []); atLine.get(lines[i]).push(i); });
  const isKey = i => {
    const s = literals[i];
    return KEY_BEFORE.test(text.slice(Math.max(0, s.offset - quoteLen - 12), s.offset - quoteLen)) || KEY_AFTER.test(text.slice(s.offset + s.text.length + quoteLen, s.offset + s.text.length + quoteLen + 16));
  };
  const hits = [];
  literals.forEach((out, o) => {
    const keys = byExpected.get(out.text);
    if (!keys || window(lines[o], TABLE_LINES) > TABLE_STRINGS) return;
    for (let l = lines[o] - NEAR_LINES; l <= lines[o] + NEAR_LINES; l++) {
      if ((atLine.get(l) || []).some(i => i !== o && keys.has(literals[i].text) && isKey(i))) { hits.push({ index: out.offset, length: out.text.length }); return; }
    }
  });
  return hits;
}

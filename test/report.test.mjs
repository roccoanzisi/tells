import test from 'node:test';
import assert from 'node:assert/strict';
import { formatCli, formatHook } from '../lib/report.mjs';

const finding = { id: 'text.en.signal', severity: 'strong', line: 2, message: 'Repeated phrase.', fix: 'Use facts.' };
const results = [{ file: 'note.md', findings: [finding, { ...finding, line: 5 }], clusters: [], score: 70 }];
test('hook report counts and truncates with actionable overflow', () => {
  const output = formatHook(results, { maxReport: 1 });
  assert.match(output, /^tells: 2 strong, 0 clusters in note.md/);
  assert.match(output, /note.md:2 \[text.en.signal\].*Use facts/);
  assert.match(output, /\(\+1 more: run `tells scan note.md`\)/);
  assert.doesNotMatch(output, /note.md:5/);
});
test('CLI report provides JSON, markdown and a human table', () => {
  assert.deepEqual(JSON.parse(formatCli(results, { json: true })), results);
  assert.match(formatCli(results, { markdown: true }), /\| File \| Line/);
  assert.match(formatCli(results), /2 strong/);
  assert.match(formatCli(results), /note.md:2/);
});

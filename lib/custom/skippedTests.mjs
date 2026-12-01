import { maskCode, closingBrace, hitsOf } from './_syntax.mjs';
export default function skippedTests(segment, options = {}, ctx = {}) {
  const text = segment.text;
  const masked = maskCode(text, ctx.ext === '.py' ? 'python' : 'js');
  const hits = hitsOf(masked, /\b(?:(?:it|describe|test)\.skip|xit)\s*\(/g);
  for (const m of text.matchAll(/@pytest\.mark\.skip\b(?:\s*\(([^\n]*)\))?/g)) if (!/\breason\s*=\s*['"][^'"]+['"]/.test(m[1] || '')) hits.push({ index: m.index, length: m[0].length });
  for (const m of masked.matchAll(/\bif\s*\(\s*false\s*\)\s*\{/g)) {
    const start = m.index + m[0].length - 1, end = closingBrace(masked, start);
    if (end >= 0 && /\b(?:expect|assert)\s*\(/.test(masked.slice(start + 1, end))) hits.push({ index: m.index, length: end + 1 - m.index });
  }
  return hits;
}

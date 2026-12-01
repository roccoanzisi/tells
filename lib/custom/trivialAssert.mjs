import { maskCode, closingBrace, hitsOf } from './_syntax.mjs';
export default function trivialAssert(segment, options = {}, ctx = {}) {
  const masked = maskCode(segment.text, ctx.ext === '.py' ? 'python' : 'js');
  const hits = hitsOf(masked, /\bexpect\s*\(\s*true\s*\)\s*\.toBe\s*\(\s*true\s*\)|\bassert\s+(?:True\b|1\s*==\s*1\b)/g);
  for (const m of masked.matchAll(/\b(?:it|test)\s*\([^{}]*?(?:=>|function\s*\([^)]*\))\s*\{/g)) {
    const start = m.index + m[0].length - 1, end = closingBrace(masked, start);
    if (end < 0) continue;
    const body = masked.slice(start + 1, end);
    const assertions = [...body.matchAll(/\b(?:expect|assert)\s*\(/g)];
    if (assertions.length !== 1) continue;
    for (const assertion of body.matchAll(/\bexpect\s*\([^()]*\)\s*\.toBeDefined\s*\(\s*\)/g)) hits.push({ index: start + 1 + assertion.index, length: assertion[0].length });
  }
  return hits;
}

import { maskCode, closingBrace } from './_syntax.mjs';
export default function emptyCatch(segment, options = {}, ctx = {}) {
  const text = segment.text, hits = [];
  if (ctx.ext === '.py' || /^\s*except\b/m.test(text)) {
    const masked = maskCode(text, 'python');
    for (const m of masked.matchAll(/^(\s*)except(?:\s+Exception(?:\s+as\s+\w+)?)?\s*:\s*(?:pass\b|\n[ \t]+pass\b)/gm)) {
      hits.push({ index: m.index + m[0].indexOf('except'), length: m[0].trimEnd().length });
    }
    return hits;
  }
  const masked = maskCode(text);
  for (const m of masked.matchAll(/\bcatch\s*(?:\([^)]*\))?\s*\{/g)) {
    const start = m.index + m[0].length - 1, end = closingBrace(masked, start);
    if (end < 0) continue;
    const body = masked.slice(start + 1, end).replace(/\bconsole\.\w+\s*\((?:[^()]|\([^()]*\))*\)\s*;?/g, '').trim();
    if (!body) hits.push({ index: m.index, length: end + 1 - m.index });
  }
  return hits;
}

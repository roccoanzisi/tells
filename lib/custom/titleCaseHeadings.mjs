export default function titleCaseHeadings(segment, options = {}, ctx = {}) {
  if (ctx.lang && ctx.lang !== 'en') return [];
  const hits = [];
  for (const m of segment.text.matchAll(/^ {0,3}#{1,6}\s+(.+?)\s*#*\s*$/gm)) {
    const words = m[1].match(/[\p{L}]+(?:['’][\p{L}]+)*/gu) || [];
    if (words.length < 4) continue;
    const minor = new Set(['a', 'an', 'the', 'and', 'but', 'or', 'for', 'nor', 'on', 'at', 'to', 'by', 'of', 'in', 'with']);
    if (words.every((w, i) => /^[A-Z][a-z]+(?:['’][a-z]+)?$/.test(w) || (i > 0 && minor.has(w))) && words.filter(w => /^[A-Z]/.test(w)).length >= 3) hits.push({ index: m.index, length: m[0].trimEnd().length });
  }
  return hits;
}

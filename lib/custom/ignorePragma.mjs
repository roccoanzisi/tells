export default function ignorePragma(segment) {
  const hits = [];
  for (const m of segment.text.matchAll(/@ts-(?:ignore|nocheck)\b|eslint-disable(?:-next-line|-line)?\b|#\s*type:\s*ignore(?:\[[^\]]+\])?|#\s*noqa\b/gi)) {
    const end = segment.text.indexOf('\n', m.index);
    const tail = segment.text.slice(m.index + m[0].length, end < 0 ? undefined : end).replace(/\*\/$/, '').trim();
    const pragma = m[0];
    let explained;
    if (/noqa/i.test(pragma)) explained = /^:\s*[A-Z]\d+(?:\s*,\s*[A-Z]\d+)*/.test(tail);
    else if (/eslint/i.test(pragma)) explained = /--\s*\S/.test(tail);
    else explained = /^(?::|--|#|\/\/)?\s*[\p{L}][\s\S]*\s+[\p{L}]/u.test(tail.replace(/^(?::|--|#|\/\/)\s*/, ''));
    if (!explained) hits.push({ index: m.index, length: m[0].length });
  }
  return hits;
}

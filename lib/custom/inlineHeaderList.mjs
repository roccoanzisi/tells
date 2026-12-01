export default function inlineHeaderList(segment, options = {}) {
  if (segment.scope !== 'prose') return [];
  const minHits = options.minHits ?? 3;
  const minRatio = options.minRatio ?? 0.6;
  const lines = segment.text.split('\n');
  let offset = 0;
  let listItems = 0;
  const hits = [];
  for (const line of lines) {
    const li = line.match(/^\s*(?:[-*+]|\d+[.)])\s+(.*)$/);
    if (li) {
      listItems++;
      if (/^\*\*[^*\n]+\*\*\s*[:—–-]/.test(li[1]) || /^\*\*[^*\n]+:\*\*/.test(li[1])) {
        hits.push({ index: offset + line.search(/\S/), length: Math.min(line.trim().length, 60) });
      }
    }
    offset += line.length + 1;
  }
  if (hits.length < minHits || hits.length / Math.max(1, listItems) < minRatio) return [];
  return [hits[0]];
}

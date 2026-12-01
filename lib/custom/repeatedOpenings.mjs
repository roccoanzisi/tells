import { splitSentences } from './_prose.mjs';

const ARTICLES = new Set(['the', 'a', 'an', 'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'o', 'os', 'as', 'um', 'uma', 'uns', 'umas']);

export default function repeatedOpenings(segment, options = {}) {
  if (segment.scope !== 'prose') return [];
  const minRun = options.minRun ?? 3;
  const sents = splitSentences(segment.text);
  const hits = [];
  let run = 1;
  let prev = '';
  let searchFrom = 0;
  for (let i = 0; i < sents.length; i++) {
    const first = (sents[i].match(/^["“'‘(¿¡]*([\p{L}'’]+)/u)?.[1] || '').toLowerCase();
    if (first && first === prev && !ARTICLES.has(first)) run++;
    else run = 1;
    prev = first;
    if (run === minRun) {
      const target = sents[i - minRun + 1].slice(0, 28);
      const found = segment.text.indexOf(target, searchFrom);
      const index = found >= 0 ? found : searchFrom;
      searchFrom = index + 1;
      hits.push({ index, length: first.length });
    }
  }
  return hits;
}

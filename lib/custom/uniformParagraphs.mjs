import { mdBlocks, countWords } from './_prose.mjs';

export default function uniformParagraphs(segment, options = {}) {
  if (segment.scope !== 'prose') return [];
  const minWords = options.minWords ?? 12;
  const minParas = options.minParas ?? 6;
  const minMean = options.minMean ?? 20;
  const maxCv = options.maxCv ?? 0.18;
  const paras = mdBlocks(segment.text)
    .filter(b => b.kind === 'para')
    .map(b => ({ ...b, n: countWords(b.text) }))
    .filter(b => b.n >= minWords);
  if (paras.length < minParas) return [];
  const mean = paras.reduce((sum, p) => sum + p.n, 0) / paras.length;
  if (mean < minMean) return [];
  const variance = paras.reduce((sum, p) => sum + (p.n - mean) ** 2, 0) / paras.length;
  const cv = Math.sqrt(variance) / mean;
  if (cv >= maxCv) return [];
  const first = paras[0];
  const lineEnd = segment.text.indexOf('\n', first.index);
  return [{ index: first.index, length: Math.max(1, (lineEnd < 0 ? segment.text.length : lineEnd) - first.index) }];
}

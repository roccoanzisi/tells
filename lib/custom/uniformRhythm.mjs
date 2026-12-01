import { countWords, splitSentences } from './_prose.mjs';

export default function uniformRhythm(segment, options = {}) {
  if (segment.scope !== 'prose') return [];
  const minSentences = options.minSentences ?? 12;
  const maxCv = options.maxCv ?? 0.25;
  const body = segment.text
    .split('\n')
    .filter(l => !/^\s*(?:#{1,6}\s|[-*+]\s|\d+[.)]\s|>)/.test(l))
    .join('\n');
  const lengths = splitSentences(body).map(countWords).filter(n => n >= 3);
  if (lengths.length < minSentences) return [];
  const mean = lengths.reduce((sum, n) => sum + n, 0) / lengths.length;
  if (mean <= 0) return [];
  const variance = lengths.reduce((sum, n) => sum + (n - mean) ** 2, 0) / lengths.length;
  const cv = Math.sqrt(variance) / mean;
  if (cv >= maxCv) return [];
  const first = segment.text.search(/\S/);
  return [{ index: Math.max(0, first), length: 20 }];
}

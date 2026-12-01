import { words, hitsOf } from './_syntax.mjs';
export default function boldDensity(segment, options = {}) {
  if (segment.scope !== 'prose') return [];
  const hits = hitsOf(segment.text, /\*\*[^*\n]+\*\*|__[^_\n]+__/g);
  return hits.length * 100 / Math.max(1, words(segment.text)) > (options.per100 ?? options.threshold ?? 5) ? hits : [];
}

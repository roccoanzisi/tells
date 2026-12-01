import { words, hitsOf } from './_syntax.mjs';
export default function emDashDensity(segment, options = {}) {
  const hits = hitsOf(segment.text, /—/g);
  return hits.length * 1000 / Math.max(1, words(segment.text)) > (options.per1k ?? 6) ? hits : [];
}

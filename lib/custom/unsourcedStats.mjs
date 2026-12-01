const STAT_RE = /(?<![\p{L}\p{N}.-])(?:[~≈]?\$?\d[\d,.]*\s*(?:\+|%|x|×|[kKmMbB]\+?)|\d(?:\.\d)?\s*\/\s*5|24\s*\/\s*7)(?![\p{L}\p{N}.])/gu;

export default function unsourcedStats(segment, options = {}) {
  if (segment.scope !== 'uitext') return [];
  const minHits = options.minHits ?? 3;
  const hits = [...segment.text.matchAll(STAT_RE)].map(m => ({ index: m.index, length: m[0].length }));
  return hits.length >= minHits ? hits : [];
}

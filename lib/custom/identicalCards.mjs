import { classAttrs } from './_ui.mjs';

export default function identicalCards(segment, options = {}) {
  if (segment.scope !== 'html') return [];
  const minCount = options.minCount ?? 3;
  const groups = new Map();
  for (const { cls, index, end } of classAttrs(segment.text)) {
    if (!/\brounded-(?:lg|xl|2xl|3xl)\b/.test(cls)) continue;
    if (!/\b(?:border|shadow(?:-\w+)?)\b/.test(cls)) continue;
    if (!/\bp(?:x|y)?-\d+\b/.test(cls)) continue;
    const key = cls.trim().split(/\s+/).sort().join(' ');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ index, length: end - index });
  }
  const hits = [];
  for (const entries of groups.values()) {
    if (entries.length >= minCount) hits.push(entries[0]);
  }
  return hits;
}

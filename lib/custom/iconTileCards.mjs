import { classAttrs } from './_ui.mjs';

export default function iconTileCards(segment, options = {}) {
  if (segment.scope !== 'html') return [];
  const minCount = options.minCount ?? 3;
  const hits = [];
  for (const { cls, index, end } of classAttrs(segment.text)) {
    if (
      /\b(?:h|w|size)-(?:8|10|11|12|14)\b/.test(cls)
      && /\brounded-(?:md|lg|xl|2xl)\b/.test(cls)
      && /\bjustify-center\b/.test(cls)
      && /\bbg-/.test(cls)
      && /<h[2-4]\b/i.test(segment.text.slice(end, end + 250))
    ) {
      hits.push({ index, length: end - index });
    }
  }
  return hits.length >= minCount ? [hits[0]] : [];
}

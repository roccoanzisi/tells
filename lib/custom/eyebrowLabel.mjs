import { classAttrs, cssBlocks } from './_ui.mjs';

export default function eyebrowLabel(segment) {
  if (segment.scope === 'html') {
    const hits = [];
    for (const { cls, index, end } of classAttrs(segment.text)) {
      if (/\buppercase\b/.test(cls) && /\btracking-(?:wide|wider|widest|\[[^\]]+\])\b/.test(cls) && /\btext-(?:xs|sm|\[1[0-3]px\])\b/.test(cls)) {
        if (/<h[12]\b/i.test(segment.text.slice(end, end + 400))) {
          hits.push({ index, length: end - index });
        }
      }
    }
    return hits;
  }
  if (segment.scope === 'css') {
    const hits = [];
    for (const { body, index } of cssBlocks(segment.text)) {
      const upper = /text-transform\s*:\s*uppercase\b/i.exec(body);
      if (upper && /letter-spacing\s*:/i.test(body)) {
        hits.push({ index: index + (segment.text.includes('{') ? 1 : 0) + upper.index, length: upper[0].length });
      }
    }
    return hits;
  }
  return [];
}

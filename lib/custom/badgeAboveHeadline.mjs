import { classAttrs } from './_ui.mjs';

export default function badgeAboveHeadline(segment) {
  if (segment.scope !== 'html') return [];
  const hits = [];
  for (const { cls, index, end } of classAttrs(segment.text)) {
    if (
      /\brounded-full\b/.test(cls)
      && /\bpx-[1-4](?:\.5)?\b/.test(cls)
      && /\btext-(?:xs|sm)\b/.test(cls)
      && (/\bborder\b/.test(cls) || /\bbg-/.test(cls))
      && /<h1\b/i.test(segment.text.slice(end, end + 400))
    ) {
      hits.push({ index, length: end - index });
    }
  }
  return hits;
}

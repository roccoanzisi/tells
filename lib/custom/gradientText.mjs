import { cssBlocks } from './_ui.mjs';

export default function gradientText(segment) {
  if (segment.scope === 'class') {
    if (/\bbg-clip-text\b/.test(segment.text) && /\btext-transparent\b/.test(segment.text)) {
      return [{ index: 0, length: segment.text.length }];
    }
    return [];
  }
  if (segment.scope === 'css') {
    const hits = [];
    for (const { body, index } of cssBlocks(segment.text)) {
      const m = /(?:-\w+-)?background-clip\s*:\s*text\b/i.exec(body);
      if (m) hits.push({ index: index + (segment.text.includes('{') ? 1 : 0) + m.index, length: m[0].length });
    }
    return hits;
  }
  return [];
}

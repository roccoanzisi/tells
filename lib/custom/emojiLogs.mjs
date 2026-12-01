const LOG_CALL_RE = /\b(?:console\.(?:log|info|warn|error|debug)|print|logger\.\w+|logging\.\w+|log\.\w+)\s*\(([^)\n]*)/g;
const EMOJI_RE = /\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F/u;

export default function emojiLogs(segment, options = {}) {
  if (segment.scope !== 'code') return [];
  const minHits = options.minHits ?? 2;
  const hits = [];
  for (const m of segment.text.matchAll(LOG_CALL_RE)) {
    if (EMOJI_RE.test(m[1])) hits.push({ index: m.index, length: Math.min(m[0].length, 60) });
  }
  return hits.length >= minHits ? hits : [];
}

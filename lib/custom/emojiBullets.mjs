export default function emojiBullets(segment) {
  const hits = [];
  for (const m of segment.text.matchAll(/^\s*(?:[-*+]\s+|\d+[.)]\s+|#{1,6}\s+)(\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier}|\u200D\p{Extended_Pictographic})*)/gmu)) {
    hits.push({ index: m.index + m[0].indexOf(m[1]), length: m[1].length });
  }
  return hits;
}

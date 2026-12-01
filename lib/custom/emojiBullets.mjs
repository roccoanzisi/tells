// An emoji used as the bullet or the heading ornament: "- 🚀 Fast", "## ✨ Features",
// or a line that simply starts with one ("✅ Reconciliation time dropped").
export default function emojiBullets(segment) {
  const hits = [];
  for (const m of segment.text.matchAll(/^[ \t]*(?:[-*+][ \t]+|\d+[.)][ \t]+|#{1,6}[ \t]+)?(\p{Extended_Pictographic}(?:️|\p{Emoji_Modifier}|‍\p{Extended_Pictographic})*)/gmu)) {
    hits.push({ index: m.index + m[0].indexOf(m[1]), length: m[1].length });
  }
  return hits;
}

// Three or more hashtags in a row, the closing block of a generated social post.
export default function hashtagBlock(segment) {
  const hits = [];
  for (const m of segment.text.matchAll(/(?:^|\s)#\p{L}[\p{L}\p{N}_]*(?:\s+#\p{L}[\p{L}\p{N}_]*){2,}/gmu)) {
    const start = m[0].search(/#/);
    hits.push({ index: m.index + start, length: m[0].length - start });
  }
  return hits;
}

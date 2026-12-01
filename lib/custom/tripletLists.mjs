import { mdBlocks } from './_prose.mjs';

export default function tripletLists(segment, options = {}) {
  if (segment.scope !== 'prose') return [];
  const blocks = mdBlocks(segment.text);
  const lists = blocks.filter(b => b.kind === 'list' && b.items >= 2);
  const threes = lists.filter(b => b.items === 3);
  const minAllThree = options.minAllThree ?? 3;
  const minMixed = options.minMixed ?? 4;
  const minRatio = options.minRatio ?? 0.6;
  const hit = (threes.length >= minMixed && threes.length / lists.length >= minRatio)
    || (threes.length >= minAllThree && threes.length === lists.length);
  if (!hit) return [];
  const first = threes[0];
  const lineEnd = segment.text.indexOf('\n', first.index);
  return [{ index: first.index, length: Math.max(1, (lineEnd < 0 ? segment.text.length : lineEnd) - first.index) }];
}

import { lexicalSegments } from '../extract.mjs';

const COMMENT_STUB_RE = /(?:\/\/|#|\/\*+|\*)\s*(?:TODO\s*:?\s*)?(?:implement (?:this|me|here|the logic|functionality)|implementation here|your code here|add (?:your )?(?:logic|code|implementation) here|rest of (?:the )?code|replace with (?:your|actual) )\b/i;
const PASS_TODO_RE = /\bpass\s*#\s*(?:TODO|FIXME|stub|placeholder|implement)\b/i;
// Python's `raise NotImplementedError` is the idiomatic abstract method, so it is not a stub.
const THROW_STUB_RE = /\bthrow\s+new\s+Error\s*\(\s*['"`](?:not implemented|todo|stub)['"`]\s*\)/i;

export default function placeholderStub(segment, options = {}, ctx = {}) {
  if (segment.scope !== 'code' && segment.scope !== 'comment') return [];
  const hits = [];
  const family = ctx.ext === '.py' ? 'python' : 'js';
  const comments = segment.scope === 'comment'
    ? [{ text: segment.text, offset: 0 }]
    : lexicalSegments(segment.text, family).filter(s => s.scope === 'comment');

  for (const c of comments) {
    const m = COMMENT_STUB_RE.exec(c.text);
    if (m) hits.push({ index: c.offset + m.index, length: m[0].length });
  }
  if (segment.scope === 'code') {
    for (const m of segment.text.matchAll(new RegExp(PASS_TODO_RE.source, 'gi'))) {
      hits.push({ index: m.index, length: m[0].length });
    }
    for (const m of segment.text.matchAll(new RegExp(THROW_STUB_RE.source, 'gi'))) {
      const before = segment.text.slice(Math.max(0, m.index - 240), m.index);
      if (/@abstractmethod\b|class\s+(?:Base|Abstract)\w*/.test(before)) continue;
      hits.push({ index: m.index, length: m[0].length });
    }
  }
  return hits;
}

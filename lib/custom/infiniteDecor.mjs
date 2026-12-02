import { tags, prop, cssRules, matchesTag, loading, hit } from './_motion.mjs';

export default function infiniteDecor(segment, options, ctx = {}) {
  const text = segment.text;
  if (!/infinite|Infinity|repeat\s*:\s*-1|animate-(?:pulse|bounce|ping)/.test(text)) return [];
  const rules = cssRules(text).filter(r => /animation(?:-iteration-count)?\s*:[^;]*\binfinite\b/.test(r.body) && !loading(r.selector));
  const result = [];
  for (const tag of tags(text)) {
    if (!/^(?:motion\.)?(?:body|main|section|article|div|h[1-6]|p|span)$/.test(tag.name) || loading(tag.text)) continue;
    const close = text.indexOf(`</${tag.name}`, tag.end);
    const content = text.slice(tag.end, close < 0 ? tag.end : close);
    if (loading(content.slice(0, 200)) || !/[\p{L}\p{N}]/u.test(content.replace(/<[^>]*>/g, ''))) continue;
    if (/\banimate-(?:pulse|bounce|ping)\b|animate__infinite/.test(prop(tag.text, 'class') || prop(tag.text, 'className')) || /repeat\s*:\s*(?:Infinity|-1)\b/.test(prop(tag.text, 'transition')) || rules.some(r => matchesTag(r.selector, tag))) result.push(hit(tag.index, tag.text.length));
  }
  if (segment.scope === 'css' && !/<[A-Za-z]/.test(ctx.content || '')) for (const r of rules) {
    if (/^(?:body|main|h[1-6]|p|\.hero|\.content)$/.test(r.selector)) result.push(hit(r.index, r.length));
  }
  return result;
}

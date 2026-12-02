import { reduced, tags, prop, cssRules, matchesTag, hit } from './_motion.mjs';

export default function hiddenMotionContent(segment, options, ctx = {}) {
  if (reduced(ctx.content || segment.text)) return [];
  const text = segment.text;
  const rules = cssRules(text).filter(r => /opacity\s*:\s*0(?:[;\s]|$)|visibility\s*:\s*hidden/.test(r.body) && /(?:animation|transition)\s*:/.test(r.body));
  const result = [];
  for (const tag of tags(text)) {
    if (!/^(?:motion\.)?(?:body|main|section|article|h[1-6]|p)$/.test(tag.name)) continue;
    if (/opacity\s*:\s*0\b/.test(prop(tag.text, 'initial')) && (prop(tag.text, 'animate') || prop(tag.text, 'whileInView'))) result.push(hit(tag.index, tag.text.length));
    else if (rules.some(r => matchesTag(r.selector, tag))) result.push(hit(tag.index, tag.text.length));
  }
  if (segment.scope === 'css' && !/<[A-Za-z]/.test(ctx.content || '')) for (const r of rules) {
    if (/^(?:body|main|h1|\.hero)(?:\s*,\s*(?:body|main|h1|\.hero))*$/.test(r.selector)) result.push(hit(r.index, r.length));
  }
  return result;
}

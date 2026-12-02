import { tags, prop, interactive, cssRules, matchesTag, hit } from './_motion.mjs';

export default function hoverLiftNonInteractive(segment) {
  if (!/hover|whileHover/.test(segment.text)) return [];
  const rules = cssRules(segment.text).filter(r => /:hover/.test(r.selector) && /(?:transform\s*:[^;]*(?:scale|translateY)|box-shadow\s*:)/.test(r.body));
  const result = [];
  const nodes = tags(segment.text);
  let ancestors = [];
  for (const tag of nodes) {
    ancestors = ancestors.filter(end => end > tag.index);
    if (interactive(tag)) {
      const close = segment.text.indexOf(`</${tag.name}`, tag.end);
      if (close >= 0) ancestors.push(close);
      continue;
    }
    if (ancestors.length) continue;
    const classes = prop(tag.text, 'class') || prop(tag.text, 'className');
    const hover = prop(tag.text, 'whileHover');
    const lift = /(?:^|\s)(?:group-)?hover:(?:scale-(?!100(?:\s|$))[^\s]+|-translate-y-|shadow-(?:lg|xl|2xl|lift))/.test(classes) || [...hover.matchAll(/\b(scale|y)\s*:\s*(-?[\d.]+)/g)].some(m => m[1] === 'scale' ? Number(m[2]) !== 1 : Number(m[2]) < 0);
    if (lift || rules.some(r => matchesTag(r.selector.replace(/:hover/g, ''), tag))) result.push(hit(tag.index, tag.text.length));
  }
  return result;
}

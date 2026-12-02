import { tags, prop, canonical, cssRules, matchesTag, endOf, hit } from './_motion.mjs';

export default function sameEntranceEverywhere(segment, options = {}, ctx = {}) {
  const text = segment.text;
  if (!/whileInView|data-aos|animate__|ScrollTrigger|scrollTrigger|reveal|fade[-_]?(?:in[-_]?)?up/i.test(text)) return [];
  const groups = new Map();
  const add = (key, index, length) => {
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(hit(index, length));
  };
  const rules = cssRules(ctx.content || text).filter(r => /opacity\s*:\s*0(?:[;\s}]|$)/.test(r.body) && /transform\s*:/.test(r.body));
  for (const tag of tags(text)) {
    const initial = prop(tag.text, 'initial'), view = prop(tag.text, 'whileInView');
    if (initial && view && /opacity\s*:\s*0\b/.test(initial)) add(`motion:${canonical(initial)}:${canonical(view)}:${canonical(prop(tag.text, 'transition'))}`, tag.index, tag.text.length);
    const aos = prop(tag.text, 'data-aos');
    if (aos) add(`aos:${aos}`, tag.index, tag.text.length);
    const classes = (prop(tag.text, 'class') || prop(tag.text, 'className')).split(/\s+/);
    const entrance = classes.filter(c => /^animate__(?:fadeIn|slideIn|zoomIn|bounceIn)/.test(c)).sort();
    if (entrance.length) add(`animate:${entrance.join(' ')}`, tag.index, tag.text.length);
    for (const rule of rules) if (matchesTag(rule.selector, tag)) add(`css:${canonical(rule.body)}`, tag.index, tag.text.length);
  }
  // GSAP from/fromTo calls must carry their own scroll trigger and initial state.
  for (const m of text.matchAll(/\bgsap\.(?:from|fromTo)\s*\(/g)) {
    const start = m.index + m[0].length - 1, end = endOf(text, start, '(', ')');
    const call = text.slice(start, end), object = call.indexOf('{');
    if (object < 0 || !/scrollTrigger\s*:/.test(call)) continue;
    const spec = call.slice(object, endOf(call, object)).replace(/scrollTrigger\s*:\s*(?:\{[^{}]*\}|["'][^"']*["'])\s*,?/, '');
    if (!/(?:opacity|autoAlpha)\s*:\s*0\b/.test(spec)) continue;
    add(`gsap:${canonical(spec)}`, m.index, end - m.index);
  }
  return [...groups.values()].filter(g => g.length >= (options.minCount || 3)).map(g => g[0]);
}

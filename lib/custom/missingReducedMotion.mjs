import { reduced, ms, hit } from './_motion.mjs';

let previous, cached;
function firstMotion(whole) {
  if (reduced(whole)) return null;
  const candidates = [];
  for (const m of whole.matchAll(/@(?:-webkit-)?keyframes\b/g)) candidates.push(hit(m.index, m[0].length));
  for (const m of whole.matchAll(/\b(?:transition|animation)(?:-duration)?\s*:\s*([^;}\n]+)/g)) {
    if ([...m[1].matchAll(/([\d.]+)(ms|s)\b/g)].some(v => ms(v[1], v[2]) > 150)) candidates.push(hit(m.index, m[0].length));
  }
  for (const m of whole.matchAll(/\bduration-(\d+)\b|\bduration\s*:\s*([\d.]+)/g)) {
    if ((m[1] ? Number(m[1]) : ms(m[2])) > 150) candidates.push(hit(m.index, m[0].length));
  }
  return candidates.sort((a, b) => a.index - b.index)[0];
}

export default function missingReducedMotion(segment, options, ctx = {}) {
  const whole = ctx.content || segment.text;
  if (whole !== previous) { previous = whole; cached = firstMotion(whole); }
  const first = cached;
  if (!first) return [];
  const offset = ctx.content ? segment.offset || 0 : 0;
  return first.index >= offset && first.index < offset + segment.text.length ? [hit(first.index - offset, first.length)] : [];
}

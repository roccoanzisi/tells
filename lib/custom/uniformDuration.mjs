import { ms, hit, endOf } from './_motion.mjs';

export default function uniformDuration(segment, options = {}) {
  const entries = [], text = segment.text;
  const isDefault = value => !/ease-(?:in|out)|linear|steps\(|spring|cubic-bezier\((?!\s*0?\.25\s*,\s*0?\.1\s*,\s*0?\.25\s*,\s*1\s*\))/.test(value);
  for (const m of text.matchAll(/\b(?:transition|animation)(?:-duration)?\s*:\s*([^;}\n]+)/g)) {
    const value = m[1], duration = /([\d.]+)(ms|s)\b/.exec(value);
    if (!duration) continue;
    const blockEnd = text.indexOf('}', m.index), blockStart = text.lastIndexOf('{', m.index);
    const block = text.slice(blockStart + 1, blockEnd < 0 ? text.length : blockEnd);
    const easing = /(?:transition|animation)-timing-function\s*:\s*([^;}]*)/.exec(block)?.[1] || '';
    entries.push({ duration: ms(duration[1], duration[2]), default: isDefault(value + easing), index: m.index, length: m[0].length });
  }
  for (const m of text.matchAll(/\bclass(?:Name)?\s*=\s*["']([^"']+)["']/g)) {
    if (!/\btransition(?:-[\w]+)?\b/.test(m[1])) continue;
    const d = /\bduration-(\d+)\b/.exec(m[1]);
    if (d) entries.push({ duration: Number(d[1]), default: !/\bease-(?:linear|in|out)|ease-\[/.test(m[1]), index: m.index, length: m[0].length });
  }
  for (const m of text.matchAll(/\btransition\s*[:=]\s*\{|\bgsap\.(?:from|to|fromTo)\s*\(/g)) {
    const start = m.index + m[0].length - 1, object = text[start] === '{';
    const end = endOf(text, start, object ? '{' : '(', object ? '}' : ')');
    const spec = text.slice(start, end), d = /duration\s*:\s*([\d.]+)/.exec(spec);
    if (d) entries.push({ duration: ms(d[1]), default: !/\b(?:ease|type)\s*:/.test(spec), index: m.index, length: end - m.index });
  }
  if (entries.length < (options.minCount || 6) || entries.some(e => !e.default) || new Set(entries.map(e => e.duration)).size !== 1) return [];
  return [hit(entries[0].index, entries[0].length)];
}

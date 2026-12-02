// Small balanced scanners preserve source offsets without a parser dependency.
export const hit = (index, length = 1) => ({ index, length });
export const reduced = text => /prefers-reduced-motion|useReducedMotion|motion-(?:safe|reduce):|reducedMotion\s*[:=]|gsap\.matchMedia|animate\.css|animate\.style/i.test(text);
export const loading = text => /loader|loading|spinner|progress|skeleton|busy|pending|clock|timer|role\s*=\s*["']status/i.test(text);
export function endOf(text, start, open = '{', close = '}') {
  let depth = 0, quote = '';
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (quote) { if (c === '\\') i++; else if (c === quote) quote = ''; continue; }
    if ('"\'`'.includes(c)) { quote = c; continue; }
    if (c === open) depth++;
    if (c === close && --depth === 0) return i + 1;
  }
  return text.length;
}
export function tags(text) {
  const result = [];
  const re = /<([A-Za-z][\w.:-]*)\b/g;
  for (let m; (m = re.exec(text));) {
    let i = re.lastIndex, quote = '';
    for (; i < text.length; i++) {
      const c = text[i];
      if (quote) { if (c === '\\') i++; else if (c === quote) quote = ''; }
      else if ('"\'`'.includes(c)) quote = c;
      else if (c === '{') i = endOf(text, i) - 1;
      else if (c === '>') break;
    }
    result.push({ name: m[1].toLowerCase(), text: text.slice(m.index, i + 1), index: m.index, end: i + 1 });
    re.lastIndex = i + 1;
  }
  return result;
}
export function prop(text, name) {
  const m = new RegExp(`\\b${name}\\s*=\\s*`).exec(text);
  if (!m) return '';
  const start = m.index + m[0].length;
  if (text[start] === '{') return text.slice(start + 1, endOf(text, start) - 1).trim();
  const q = text[start];
  if (q === '"' || q === "'") return text.slice(start + 1, text.indexOf(q, start + 1));
  return text.slice(start).match(/^[^\s>]+/)?.[0] || '';
}
export function canonical(text) {
  return text.replace(/[{}"'\s]/g, '').split(',').filter(Boolean).sort().join(',');
}
export function cssRules(text) {
  return [...text.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => {
    const selector = m[1].trim().replace(/^.*[;}>]/s, '').trim();
    const shift = m[1].lastIndexOf(selector);
    return { selector, body: m[2], index: m.index + shift, length: m[0].length - shift };
  });
}
export function matchesTag(selector, tag) {
  return selector.split(',').some(part => {
    const s = part.trim();
    // Complex selectors need a real DOM; avoid attributing their animation to unrelated nodes.
    if (!s || /[\s>+~:[\]]/.test(s)) return false;
    const type = s.match(/^[\w-]+/)?.[0];
    if (type && type.toLowerCase() !== tag.name.replace(/^motion\./, '')) return false;
    const id = s.match(/#([\w-]+)/)?.[1];
    if (id && prop(tag.text, 'id') !== id) return false;
    const classes = prop(tag.text, 'class') || prop(tag.text, 'className');
    return [...s.matchAll(/\.([\w-]+)/g)].every(m => classes.split(/\s+/).includes(m[1]));
  });
}
export function interactive(tag) {
  return /^(?:a|button|label|input|select|textarea|summary)$/.test(tag.name.replace(/^motion\./, '')) || /\b(?:onClick|onclick|href|onPointerDown|onMouseDown)\s*=/.test(tag.text) || prop(tag.text, 'role') === 'button' || /\bdrag(?:\s|=|>)/.test(tag.text);
}
export const ms = (value, unit = 's') => Number(value) * (unit.toLowerCase() === 'ms' ? 1 : 1000);

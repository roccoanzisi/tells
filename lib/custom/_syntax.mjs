import { lexicalSegments } from '../extract.mjs';

export function maskCode(text, family = 'js') {
  const chars = text.split('');
  for (const segment of lexicalSegments(text, family)) {
    for (let i = segment.offset; i < segment.offset + segment.text.length; i++) if (chars[i] !== '\n' && chars[i] !== '\r') chars[i] = ' ';
  }
  return chars.join('');
}
export function closingBrace(text, start) {
  let depth = 1;
  for (let i = start + 1; i < text.length; i++) { if (text[i] === '{') depth++; if (text[i] === '}' && --depth === 0) return i; }
  return -1;
}
export const hitsOf = (text, regex) => [...text.matchAll(regex)].map(m => ({ index: m.index, length: m[0].length }));
export const words = text => (text.match(/[\p{L}\p{N}]+/gu) || []).length;

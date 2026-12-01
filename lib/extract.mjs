import path from 'node:path';
import { skipPath } from './files.mjs';

const proseExts = new Set(['.md', '.mdx', '.markdown', '.txt', '.rst']);
const markupExts = new Set(['.html', '.htm', '.jsx', '.tsx', '.vue', '.svelte', '.astro']);
const jsExts = new Set(['.js', '.mjs', '.cjs', '.ts', '.mts', '.cts', '.jsx', '.tsx', '.vue', '.svelte', '.astro']);
const cssExts = new Set(['.css', '.scss', '.sass', '.less', '.styl']);
const hashExts = new Set(['.rb', '.sh', '.bash', '.zsh', '.ex', '.exs']);
const codeExts = new Set(['.go', '.rs', '.java', '.kt', '.swift', '.c', '.cc', '.cpp', '.h', '.cs', '.rb', '.php', '.sh', '.bash', '.zsh', '.lua', '.sql', '.dart', '.scala', '.ex', '.exs']);
const blank = text => text.replace(/[^\r\n]/g, ' ');

function mapper(source) {
  const starts = [0];
  for (let i = 0; i < source.length; i++) if (source[i] === '\n') starts.push(i + 1);
  return (scope, text, offset = 0, extra = {}) => {
    let lo = 0, hi = starts.length;
    while (lo + 1 < hi) { const mid = (lo + hi) >>> 1; if (starts[mid] <= offset) lo = mid; else hi = mid; }
    return { scope, text, line: lo + 1, col: offset - starts[lo] + 1, offset, ...extra };
  };
}

export function lexicalSegments(source, family = 'js') {
  const make = mapper(source), segments = [];
  const python = family === 'python';
  const hash = python || family === 'hash' || family === 'php';
  const slash = family === 'js' || family === 'css' || family === 'php';
  const dash = family === 'dash' || family === 'lua';
  let i = 0;
  function quoted(quote, prefixStart = i) {
    const start = i;
    const triple = python && source.slice(i, i + 3) === quote.repeat(3);
    const delimiter = triple ? quote.repeat(3) : quote;
    const width = delimiter.length;
    i += width;
    const textStart = i;
    while (i < source.length && source.slice(i, i + width) !== delimiter) {
      if (source[i] === '\\') i += Math.min(2, source.length - i); else i++;
    }
    const before = source.slice(0, prefixStart).trimEnd();
    const linePrefix = source.slice(source.lastIndexOf('\n', prefixStart - 1) + 1, prefixStart);
    const docstring = python && triple && !linePrefix.trim() && (!before || /(?:^|\n)\s*(?:async\s+)?(?:def|class)\b[^\n]*:\s*$/.test(before));
    segments.push(make('string', source.slice(textStart, i), textStart, docstring ? { docstring: true } : {}));
    const end = Math.min(source.length, i + width);
    i = end;
    return { start, end };
  }
  function template() {
    i++;
    let start = i;
    while (i < source.length) {
      if (source[i] === '\\') { i += 2; continue; }
      if (source[i] === '`') { if (i > start) segments.push(make('string', source.slice(start, i), start)); i++; return; }
      if (source[i] === '$' && source[i + 1] === '{') {
        if (i > start) segments.push(make('string', source.slice(start, i), start));
        i += 2;
        walk(true);
        start = i;
      } else i++;
    }
    if (i > start) segments.push(make('string', source.slice(start, i), start));
  }
  function walk(interpolation = false) {
    let depth = 0;
    while (i < source.length) {
      const c = source[i], next = source[i + 1];
      if (interpolation && c === '}' && depth === 0) { i++; return; }
      if (c === '{') depth++;
      if (c === '}') depth--;
      if ((slash && c === '/' && next === '*') || (family === 'lua' && source.slice(i, i + 4) === '--[[')) {
        const start = i, endToken = c === '/' ? '*/' : ']]';
        const end = source.indexOf(endToken, i + (c === '/' ? 2 : 4));
        i = end < 0 ? source.length : end + 2;
        segments.push(make('comment', source.slice(start, i), start));
      } else if ((slash && family !== 'css' && c === '/' && next === '/') || (hash && c === '#') || (dash && c === '-' && next === '-')) {
        const start = i, end = source.indexOf('\n', i);
        i = end < 0 ? source.length : end;
        segments.push(make('comment', source.slice(start, i), start));
      } else if (c === '"' || c === "'") quoted(c);
      else if (family === 'js' && c === '`') template();
      else if (family === 'js' && c === '/' && /(?:^|[=(:,!&|?;{}\[]|\breturn|\bthrow)\s*$/.test(source.slice(Math.max(0, i - 30), i))) {
        i++;
        let charClass = false;
        while (i < source.length && source[i] !== '\n') {
          if (source[i] === '\\') { i += 2; continue; }
          if (source[i] === '[') charClass = true;
          if (source[i] === ']') charClass = false;
          if (source[i++] === '/' && !charClass) break;
        }
      } else i++;
    }
  }
  walk();
  return segments;
}

function markdown(content) {
  let text = content;
  if (/^\uFEFF?---\s*\r?\n/.test(text)) text = text.replace(/^\uFEFF?---[^\n]*\n[\s\S]*?\n(?:---|\.\.\.)[^\n]*(?:\n|$)/, blank);
  text = text.replace(/^( {0,3})(`{3,}|~{3,})[^\n]*(?:\n|$)[\s\S]*?(?:^ {0,3}\2[^\n]*(?:\n|$)|$(?![\s\S]))/gm, blank);
  text = text.replace(/<!--[\s\S]*?(?:-->|$)/g, blank);
  text = text.replace(/(`+)([^`]|(?!\1)`)*?\1/g, blank);
  text = text.replace(/\b(?:https?:\/\/|www\.)[^\s<>]+/gi, blank);
  return text;
}

function markup(content, ext, make) {
  const segments = [];
  const masked = blank(content).split('');
  const reveal = (start, end) => { for (let n = start; n < end; n++) masked[n] = content[n]; };
  const plainHtml = ['.html', '.htm'].includes(ext);
  let depth = 0, lastEnd = 0;
  const mask = (start, end) => { for (let n = start; n < end; n++) if (masked[n] !== '\n' && masked[n] !== '\r') masked[n] = ' '; };
  const excluded = [];
  for (const match of content.matchAll(/<(script|style)\b[^>]*>([\s\S]*?)<\/\1\s*>|<!--[\s\S]*?(?:-->|$)/gi)) {
    const offset = match.index;
    if (match[1]?.toLowerCase() === 'style') {
      const bodyOffset = offset + match[0].indexOf('>') + 1;
      segments.push(make('css', match[2], bodyOffset));
    }
    if (match[0].startsWith('<!--')) segments.push(make('comment', match[0], offset));
    mask(offset, offset + match[0].length);
    excluded.push([offset, offset + match[0].length]);
  }
  const isExcluded = offset => excluded.some(([a, b]) => offset >= a && offset < b);
  for (const tag of content.matchAll(/<(?:\/?[A-Za-z][\w:.-]*(?:[^'"`>{}]|'[^']*'|"[^"]*"|`[^`]*`|\{(?:[^{}]|\{[^{}]*\})*\})*|\/?)>/g)) {
    if (isExcluded(tag.index)) continue;
    if (plainHtml || depth > 0) reveal(lastEnd, tag.index);
    lastEnd = tag.index + tag[0].length;
    if (/^<\//.test(tag[0])) depth = Math.max(0, depth - 1);
    else if (!/\/\s*>$/.test(tag[0]) && !/^<(?:area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)\b/i.test(tag[0])) depth++;
    const attrs = /\b(className|class|style|alt|title|placeholder|aria-label)\s*=\s*("[^"]*"|'[^']*'|`[^`]*`|\{(?:[^{}]|\{[^{}]*\})*\}|[^\s>]+)/g;
    for (const attr of tag[0].matchAll(attrs)) {
      const value = attr[2];
      const start = tag.index + attr.index + attr[0].indexOf('=') + 1 + attr[0].slice(attr[0].indexOf('=') + 1).search(/\S/);
      const scope = /^class/.test(attr[1]) ? 'class' : attr[1] === 'style' ? 'css' : 'uitext';
      if (value.startsWith('{') || value.startsWith('`')) {
        const inner = value.startsWith('{') ? value.slice(1, -1) : value;
        const shift = value.startsWith('{') ? 1 : 0;
        for (const piece of lexicalSegments(inner)) if (piece.scope === 'string') segments.push(make(scope, piece.text, start + shift + piece.offset));
      } else {
        const quoted = value.startsWith('"') || value.startsWith("'");
        segments.push(make(scope, quoted ? value.slice(1, -1) : value, start + (quoted ? 1 : 0)));
      }
    }
  }
  if (plainHtml || depth > 0) reveal(lastEnd, content.length);
  for (const [start, end] of excluded) mask(start, end);
  if (!plainHtml) {
    for (let i = 0; i < content.length; i++) {
      if (masked[i] !== '{') continue;
      const start = i;
      let depth = 1, quote = '';
      while (++i < content.length && depth) {
        const c = content[i];
        if (quote) { if (c === '\\') i++; else if (c === quote) quote = ''; }
        else if (['"', "'", '`'].includes(c)) quote = c;
        else if (c === '{') depth++;
        else if (c === '}') depth--;
      }
      const end = Math.min(content.length, i);
      for (const piece of lexicalSegments(content.slice(start + 1, end))) if (piece.scope === 'string') segments.push(make('uitext', piece.text, start + 1 + piece.offset));
      mask(start, Math.min(content.length, end + 1));
    }
  }
  const visible = masked.join('');
  if (visible.trim()) segments.push(make('uitext', visible));
  segments.push(make('html', content));
  return segments;
}

export function extract(filePath, content) {
  if (!content || skipPath(filePath) || /\0/.test(content)) return [];
  const ext = path.posix.extname(filePath.replaceAll('\\', '/')).toLowerCase();
  // Minified/generated output has very long average lines. Prose does too (one line per
  // paragraph), so the check only applies to code, with a higher bar for markup.
  if (!proseExts.has(ext)) {
    const avg = content.length / content.split('\n').length;
    if (avg > (markupExts.has(ext) ? 1000 : 300)) return [];
  }
  const make = mapper(content);
  const base = path.posix.basename(filePath.replaceAll('\\', '/'));
  if (['COMMIT_EDITMSG', 'MERGE_MSG', 'TAG_EDITMSG'].includes(base) || ext === '.gitmsg') {
    return [make('message', content.split('\n').filter(l => !l.startsWith('#')).join('\n'))];
  }
  if (proseExts.has(ext)) return [make('prose', markdown(content))];
  const segments = [];
  if (markupExts.has(ext)) segments.push(...markup(content, ext, make));
  if (jsExts.has(ext)) segments.push(...lexicalSegments(content), make('code', content));
  else if (ext === '.py') segments.push(...lexicalSegments(content, 'python'), make('code', content));
  else if (cssExts.has(ext)) segments.push(make('css', content), ...lexicalSegments(content, 'css').filter(s => s.scope === 'comment'));
  else if (codeExts.has(ext)) {
    const family = hashExts.has(ext) ? 'hash' : ext === '.lua' ? 'lua' : ext === '.sql' ? 'dash' : ext === '.php' ? 'php' : 'js';
    segments.push(...lexicalSegments(content, family).filter(s => s.scope === 'comment'), make('code', content));
  } else if (!markupExts.has(ext)) {
    const controls = content.match(/[\x01-\x08\x0b\x0c\x0e-\x1f\ufffd]/g)?.length || 0;
    if (controls / content.length < 0.01) segments.push(make('prose', markdown(content)));
  }
  return segments.filter(s => s.text.trim());
}

import { maskCode, closingBrace } from './_syntax.mjs';

const FALLBACK_EXPR = '(?:null|undefined|false|true|0|-1|\\[\\s*\\]|\\{\\s*\\}|\\{\\s*(?:ok|success)\\s*:\\s*true\\s*\\}|MOCK_\\w+|DEFAULT_\\w+|FALLBACK_\\w+|(?:[mM]ock|[fF]ake|[dD]ummy|[sS]ample|[sS]tub)[A-Z_]\\w*)';
const JS_RETURN_FALLBACK_RE = new RegExp(`^(?:console\\.\\w+\\s*\\([^)]*\\)\\s*;?\\s*)*(?:return\\s+${FALLBACK_EXPR}\\s*;?\\s*)$`);
const JS_GENERIC_LOG_RE = /^console\.(?:log|warn|error)\s*\(\s*["'`](?:An )?(?:error|something went wrong)[^"'`]*["'`]\s*(?:,\s*\w+\s*)?\)\s*;?\s*$/i;
const JS_PROMISE_SWALLOW_RE = new RegExp(`\\.catch\\s*\\(\\s*(?:\\(\\s*\\w*\\s*\\)|\\w+)\\s*=>\\s*(?:\\{\\s*\\}|${FALLBACK_EXPR})\\s*\\)`, 'g');

const PY_EXCEPT_RE = /^([ \t]*)except(?:\s+(?:Exception|BaseException)(?:\s+as\s+\w+)?)?\s*:\s*(.*)$/gm;
const PY_FALLBACK_RETURN_RE = /^(?:return\s+(?:None|False|True|0|-1|\[\s*\]|\{\s*\}|""|''|MOCK_\w+|DEFAULT_\w+|FALLBACK_\w+|(?:mock|fake|dummy|sample|stub)_\w+)|continue|break)$/;
const PY_GENERIC_PRINT_RE = /^print\s*\(\s*f?["'](?:An )?(?:error|something went wrong)/i;

function pythonSwallowed(text) {
  const hits = [];
  const lines = text.split('\n');
  let offset = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const m = /^([ \t]*)except(?:\s+(?:Exception|BaseException)(?:\s+as\s+\w+)?)?\s*:\s*(.*)$/.exec(line);
    if (m) {
      const baseIndent = m[1].length;
      const inline = m[2].replace(/#.*$/, '').trim();
      if (inline && PY_FALLBACK_RETURN_RE.test(inline)) {
        hits.push({ index: offset + baseIndent, length: line.trimEnd().length - baseIndent });
      } else if (!inline) {
        const body = [];
        let endLine = i;
        for (let j = i + 1; j < lines.length; j++) {
          const next = lines[j];
          if (!next.trim()) continue;
          const indent = next.match(/^[ \t]*/)[0].length;
          if (indent <= baseIndent) break;
          const cleaned = next.replace(/#.*$/, '').trim();
          if (cleaned) body.push(cleaned);
          endLine = j;
        }
        const nonLog = body.filter(stmt => !/^(?:print|logging\.\w+|logger\.\w+)\s*\(/.test(stmt));
        if (
          (nonLog.length === 1 && PY_FALLBACK_RETURN_RE.test(nonLog[0]))
          || (body.length === 1 && PY_GENERIC_PRINT_RE.test(body[0]))
        ) {
          hits.push({ index: offset + baseIndent, length: line.trimEnd().length - baseIndent });
        }
        i = endLine;
      }
    }
    offset += line.length + 1;
  }
  return hits;
}

// A fallback that fabricates data (mock/fake/sample, {success: true}) hides a failure
// from the user; returning null/undefined is often a deliberate existence check.
const FABRICATED = /\b(?:mock|fake|dummy|sample|stub)\w*|MOCK_|success\s*:\s*true|ok\s*:\s*true/i;

export default function swallowedError(segment, options = {}, ctx = {}) {
  const hits = findSwallowed(segment, ctx);
  if (!options.fabricatedOnly) return hits;
  return hits.filter(h => FABRICATED.test(segment.text.slice(h.index, h.index + Math.max(h.length, 160))));
}

function findSwallowed(segment, ctx) {
  if (segment.scope !== 'code') return [];
  const text = segment.text;
  if (ctx.ext === '.py' || /^\s*except\b/m.test(text)) return pythonSwallowed(text);

  const hits = [];
  const masked = maskCode(text, 'js');
  for (const m of masked.matchAll(/\bcatch\s*(?:\([^)]*\))?\s*\{/g)) {
    const start = m.index + m[0].length - 1;
    const end = closingBrace(masked, start);
    if (end < 0) continue;
    const rawBody = text.slice(start + 1, end).replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '').trim();
    if (!rawBody) continue;
    if (JS_RETURN_FALLBACK_RE.test(rawBody) || JS_GENERIC_LOG_RE.test(rawBody)) {
      hits.push({ index: m.index, length: end + 1 - m.index });
    }
  }
  for (const m of text.matchAll(JS_PROMISE_SWALLOW_RE)) {
    hits.push({ index: m.index, length: m[0].length });
  }
  return hits;
}

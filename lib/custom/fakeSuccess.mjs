// An interface that reports success nothing produced: a timer standing in for the
// request, a confirmation code from Math.random(), a simulate*/fake*/mock* call on the
// real path. A visible demo notice (UI text, not a comment) clears the file: a labeled
// demo is honest, an unlabeled one tells the user their booking went through.
import { lexicalSegments } from '../extract.mjs';
import { maskCode, closingBrace } from './_syntax.mjs';
import { isTestPath } from './testSpecialCase.mjs';

const NOTICE = /\b(?:demo|demonstration|demostraci[oó]n|demonstra[cç][aã]o|simulad[oa]s?|simulated|mock(?:ed)? data|sample data|datos de (?:ejemplo|prueba)|dados de exemplo|no se envi[oó]|not (?:sent|saved|submitted|charged|connected)|n[aã]o (?:foi )?enviad[oa])\b/iu;
const REFERENCE = /\b\w*(?:confirm|codigo|código|code|order|pedido|booking|reserva|ticket|tracking|reference|referencia|receipt|recibo|protocol|localizador)\w*\s*(?:=|:|\(|\+=)/iu;
const STATE = /\bset\w*(?:loading|submitting|submitted|success|sent|done|status|confirm\w*|saved|complete\w*|enviad\w*|exito|cargando|guardad\w*|carregando|sucesso)\s*\(/i;
const IO = /\b(?:fetch|axios|XMLHttpRequest|supabase|firebase|graphql|mutate|mutation|api\w*\.\w+|navigator\.sendBeacon)\b|\bon[A-Z]\w*\s*\??\.?\s*\(|\bprops\.on[A-Z]|\bawait\s+(?!new Promise)\w/;

// Strings a user could see: not module specifiers (`import theme from './demo'`).
function visibleText(text, masked) {
  const strings = lexicalSegments(text, 'js').filter(s => s.scope === 'string')
    .filter(s => !/(?:\bfrom|\bimport|\brequire\s*\(|\bimport\s*\()\s*['"`]?$/.test(masked.slice(Math.max(0, s.offset - 12), s.offset))).map(s => s.text);
  const jsx = [...masked.matchAll(/>([^<>{}]+)</g)].map(m => text.slice(m.index + 1, m.index + 1 + m[1].length));
  return [...strings, ...jsx].join('\n');
}

function matchingParen(masked, open) {
  for (let i = open, depth = 0; i < masked.length; i++) { if (masked[i] === '(') depth++; if (masked[i] === ')' && --depth === 0) return i; }
  return -1;
}

// The body of the function around index (control blocks are passed through),
// or the 1,500 characters above it when braces do not resolve.
function enclosing(masked, index) {
  for (let i = index, depth = 0; i >= 0; i--) {
    if (masked[i] === '}') depth++;
    else if (masked[i] === '{') {
      if (depth > 0) { depth--; continue; }
      const head = masked.slice(Math.max(0, i - 200), i);
      if (/\b(?:if|for|while|switch|catch|with)\s*\([^{}]*\)\s*$|\b(?:else|try|finally|do)\s*$/.test(head)) continue;
      // A callback chained on a promise belongs to the request around it: `fetch(...).then(() => {...})`.
      if (/\.(?:then|finally|catch)\s*\(\s*(?:async\s*)?(?:\([^()]*\)|[\w$]+)?\s*=>\s*$/.test(head)) continue;
      if (/=>\s*$|\)\s*$/.test(head)) { const end = closingBrace(masked, i); if (end > 0) return masked.slice(i, end + 1); }
    }
  }
  return masked.slice(Math.max(0, index - 1500), index + 400);
}

export default function fakeSuccess(segment, options = {}, ctx = {}) {
  if (segment.scope !== 'code' || isTestPath(ctx.path) || /\.(?:stories|mock|fixture)s?\.|[\\/](?:mocks?|__mocks__|fixtures|stories|examples?)[\\/]/i.test(ctx.path || '')) return [];
  const text = segment.text;
  const masked = maskCode(text, 'js');
  if (NOTICE.test(visibleText(text, masked))) return [];
  const hits = [];
  // simulate*/fake*/mock* written in this project and called (not defined) outside tests.
  // Methods (jest's .mockImplementation) and imported libraries (a fake REST provider) are not stand-ins.
  // One character class per match keeps these linear on half-typed imports.
  const imported = new Set([...text.matchAll(/\bimport\b([^;'"]*)\bfrom\s*['"]|\b(?:const|let|var)\b([^=;]*)=\s*require\s*\(/g)].flatMap(m => (m[1] || m[2]).match(/[\w$]+/g) || []));
  for (const m of masked.matchAll(/(?<![.\w$])(?:simulate|fake|mock)[A-Z_]\w*\s*\(/g)) {
    if (/\bfunction\s+$|\b(?:const|let|var)\s+$/.test(masked.slice(Math.max(0, m.index - 12), m.index))) continue;
    // A method definition (`simulateMotion(dt) { ... }`) is not a call.
    const close = matchingParen(masked, m.index + m[0].length - 1);
    if (close > 0 && /^\s*(?::[^;{}=()]*)?\{/.test(masked.slice(close + 1, close + 80))) continue;
    if (imported.has(m[0].replace(/\s*\($/, ''))) continue;
    hits.push({ index: m.index, length: m[0].length - 1 });
  }
  // A reference number shown to the user but made up: assigned to a code/order/booking name
  // on the same line, or returned by a function with such a name.
  for (const m of masked.matchAll(/\bMath\.random\s*\(\s*\)/g)) {
    const lineStart = masked.lastIndexOf('\n', m.index - 1) + 1;
    const before = masked.slice(lineStart, m.index);
    let named = REFERENCE.test(before);
    if (!named && /^\s*return\b/.test(before)) {
      const above = masked.slice(Math.max(0, lineStart - 300), lineStart);
      const header = [...above.matchAll(/\bfunction\s+([\w$]+)|\b(?:const|let|var)\s+([\w$]+)\s*=/g)].at(-1);
      named = !!header && REFERENCE.test(`${header[1] || header[2]}(`);
    }
    if (named) hits.push({ index: m.index, length: m[0].length });
  }
  // A timer in place of the request: delay, then success or loading state, no I/O in the handler.
  for (const m of masked.matchAll(/\bsetTimeout\s*\(/g)) {
    const open = m.index + m[0].length - 1;
    const close = matchingParen(masked, open);
    if (close < 0) continue;
    const call = masked.slice(open, close + 1);
    const delay = Number(/,\s*(\d+)\s*\)$/.exec(call)?.[1] || 0);
    if (delay < 300) continue;
    // `setTimeout(resolve, 900)` or `setTimeout(() => resolve(), 900)` inside a sleep promise:
    // the state change follows on the next lines.
    const after = /^\s*(?:[\w$]+|\(?\s*[\w$]*\s*\)?\s*=>\s*[\w$]+\s*\(\s*\))\s*,/.test(call.slice(1)) ? masked.slice(close, close + 400) : '';
    if (!STATE.test(call) && !STATE.test(after.split('\n').slice(0, 4).join('\n'))) continue;
    if (IO.test(enclosing(masked, m.index))) continue;
    hits.push({ index: m.index, length: m[0].length - 1 });
  }
  return hits;
}

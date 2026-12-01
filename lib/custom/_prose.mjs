const WORD_RE = /[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu;
const LETTER_WORD_RE = /[\p{L}]+(?:['’-][\p{L}]+)*/gu;

export const countWords = text => (text.match(WORD_RE) || []).length;

export function splitSentences(text) {
  const flat = text.replace(/\s+/g, ' ').trim();
  if (!flat) return [];
  return flat
    .split(/(?<=[.!?])\s+(?=[\p{Lu}"“'‘(¿¡])/u)
    .map(s => s.trim())
    .filter(s => countWords(s) >= 3);
}

export function mdBlocks(text) {
  const blocks = [];
  const lines = text.split('\n');
  let offset = 0;
  let cur = null;
  const close = () => {
    if (cur) blocks.push(cur);
    cur = null;
  };
  for (const line of lines) {
    const at = offset;
    offset += line.length + 1;
    if (!line.trim()) {
      if (cur && cur.kind === 'para') close();
      if (cur && cur.kind === 'list') cur.gap = true;
      continue;
    }
    const heading = line.match(/^ {0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (heading) {
      close();
      blocks.push({ kind: 'heading', text: heading[2], index: at, level: heading[1].length });
      continue;
    }
    if (/^\s*\|/.test(line) || /^\s*>/.test(line) || /^ {0,3}(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      close();
      continue;
    }
    const listItem = line.match(/^(\s*)(?:[-*+]|\d+[.)])\s+(.*)$/);
    if (listItem) {
      const topLevel = listItem[1].length < 2;
      if (cur && cur.kind === 'list') {
        if (topLevel) cur.items++;
        cur.gap = false;
        continue;
      }
      close();
      cur = { kind: 'list', items: 1, index: at, gap: false };
      continue;
    }
    if (cur && cur.kind === 'list') {
      if (!cur.gap || /^\s{2,}/.test(line)) continue;
      close();
    }
    if (!cur) cur = { kind: 'para', text: '', index: at };
    cur.text += line + ' ';
  }
  close();
  return blocks;
}

const STOP = new Set([
  // EN
  'the', 'and', 'for', 'nor', 'but', 'with', 'from', 'into', 'via', 'you', 'your', 'what', 'why', 'how', 'when',
  'where', 'which', 'who', 'does', 'can', 'should', 'are', 'was', 'were', 'its', 'this', 'that', 'our', 'not',
  'about', 'use', 'using', 'have', 'has', 'had', 'will', 'would', 'could', 'they', 'their', 'them', 'there',
  // ES
  'que', 'los', 'las', 'una', 'uno', 'unos', 'unas', 'con', 'por', 'para', 'como', 'cómo', 'qué', 'cuál',
  'cuando', 'cuándo', 'donde', 'dónde', 'quien', 'quién', 'sobre', 'entre', 'desde', 'hasta', 'hacia', 'sin',
  'más', 'pero', 'sino', 'aunque', 'porque', 'sus', 'del', 'esta', 'este', 'esto', 'estos', 'estas', 'ese',
  'esa', 'eso', 'esos', 'esas', 'son', 'ser', 'estar', 'está', 'están', 'hay', 'tiene', 'tienen', 'puede',
  // PT
  'com', 'por', 'para', 'como', 'qual', 'quais', 'quando', 'onde', 'quem', 'sobre', 'entre', 'desde', 'até',
  'sem', 'mais', 'mas', 'porém', 'porque', 'seus', 'suas', 'dos', 'das', 'numa', 'num', 'esta', 'este',
  'isto', 'estes', 'estas', 'esse', 'essa', 'isso', 'esses', 'essas', 'são', 'ser', 'estar', 'está', 'estão',
  'tem', 'têm', 'pode', 'podem', 'você', 'vocês',
]);

const stem = word => word.toLowerCase().replace(/(?:ing|ed|es|s|mente|ción|sión|ções|ção)$/u, '');

export function contentWords(text) {
  return (text.match(LETTER_WORD_RE) || [])
    .map(w => w.toLowerCase())
    .filter(w => w.length >= 3 && !STOP.has(w))
    .map(stem);
}

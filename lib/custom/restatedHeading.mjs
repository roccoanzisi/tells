import { mdBlocks, contentWords, countWords, splitSentences } from './_prose.mjs';

const QUESTION_HEADING_RE = /^(?:(?:so,?\s+)?(?:why|what|how|when|where|who|is|are|can|should|do|does)|(?:¿|por qué|qué|cómo|cuándo|dónde|es|son|puede|pueden)|(?:por que|o que|como|quando|onde|é|são|pode|podem))\b.*\?$/iu;
const RESTATE_LEAD_RE = /^(?:there (?:are|is) (?:several|many|a few|three|two)|here(?:'s|’s| is| are)|this (?:section|article|guide|is)|when it comes to|(?:great|good) question|hay (?:varios|varias|muchos|muchas|tres|dos|algunos|algunas)|en esta sección|cuando se trata de|(?:excelente|buena) pregunta|há (?:vários|várias|muitos|muitas|três|dois|alguns|algumas)|nesta seção|quando se trata de|(?:ótima|boa) pergunta)/iu;

export default function restatedHeading(segment) {
  if (segment.scope !== 'prose') return [];
  const blocks = mdBlocks(segment.text);
  const hits = [];
  for (let i = 0; i < blocks.length - 1; i++) {
    const h = blocks[i];
    const p = blocks[i + 1];
    if (h.kind !== 'heading' || p.kind !== 'para') continue;
    const hw = [...new Set(contentWords(h.text))];
    const first = splitSentences(p.text)[0] || p.text.trim();
    if (hw.length < 2 || countWords(first) > 25) continue;
    const fw = new Set(contentWords(first));
    const overlap = hw.filter(w => fw.has(w)).length;
    const restatey = QUESTION_HEADING_RE.test(h.text.trim()) || RESTATE_LEAD_RE.test(first);
    if (restatey && overlap / hw.length >= 0.75) {
      const lead = p.text.search(/\S/);
      const index = p.index + Math.max(0, lead);
      hits.push({ index, length: Math.min(first.length, 60) });
    }
  }
  return hits;
}

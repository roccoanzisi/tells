import { mdBlocks, splitSentences } from './_prose.mjs';

const READER_RE = /\b(?:you|your|anyone|anybody|everyone|y['’]all|thoughts|folks|tú|tu|tus|vos|ustedes|alguien|pensás|piensas|opinas|opinás|probaste|has probado|contame|cuéntame|opiniones|você|vocês|seu|sua|seus|suas|alguém|acha|acham|pensa|pensam|opinião|já tentou)\b/iu;
const CLICHE_RE = /\b(?:what do you think|what are your thoughts|have you (?:ever|tried)|what['’]?s your|how do you|would you|anyone else|let me know|qué pensás|qué piensas|qué opinás|qué opinas|alguna vez|has probado|deja tu comentario|o que você acha|qual (?:é )?(?:a )?sua opinião|já tentou|me conte|deixe nos comentários)\b|^thoughts\??$/iu;

export default function closingQuestion(segment, options = {}) {
  if (segment.scope !== 'prose') return [];
  const blocks = mdBlocks(segment.text);
  const paras = blocks.filter(b => b.kind === 'para');
  if (paras.length < (options.minParas ?? 2)) return [];
  const lastPara = paras[paras.length - 1];
  if (/^\s*(?:Q:|P:|\*\*Q\b)/i.test(lastPara.text)) return [];
  const sents = splitSentences(lastPara.text);
  const last = (sents[sents.length - 1] || lastPara.text).trim();
  if (!/\?["”)']*$/.test(last)) return [];
  if (!READER_RE.test(last) && !CLICHE_RE.test(last)) return [];
  const posInPara = lastPara.text.lastIndexOf(last.slice(0, 20));
  const index = lastPara.index + Math.max(0, posInPara);
  return [{ index, length: Math.min(last.length, 80) }];
}

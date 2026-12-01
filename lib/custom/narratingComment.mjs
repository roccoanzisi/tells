const STEP_RE = /^\s*(?:\/\/|#|\/\*+|\*)\s*Step\s*\d+\s*[:.)-]/i;
const CHANGELOG_RE = /^\s*(?:\/\/|#|\/\*+|\*)\s*(?:Added|Updated|Changed|Modified|Removed|Fixed|Implemented|Refactored)\s+(?:a|an|the|new|this)\b/i;
const LEAD_VERB_RE = /^(?:increment|decrement|initialize|init|create|set|check|validate|return|iterate|loop|fetch|load|save|parse|convert|calculate|compute|update|delete|remove|handle|process|define|declare|append|push|filter|sort|map|format|log|print|raise|throw)\b/i;
const STOP = new Set(['the', 'a', 'an', 'for', 'to', 'from', 'with', 'of', 'in', 'into', 'on', 'by', 'and', 'or', 'is', 'are', 'if', 'new', 'all', 'each', 'every', 'current', 'value', 'values', 'item', 'items', 'data']);

const splitIdentWords = text => text
  .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
  .toLowerCase()
  .match(/[a-z]{3,}/g) || [];

function nextCodeLine(segment, ctx) {
  if (segment.text.includes('\n')) {
    const rest = segment.text.slice(segment.text.indexOf('\n') + 1);
    return rest.split('\n').find(l => l.trim()) || '';
  }
  if (typeof ctx.content === 'string' && typeof segment.offset === 'number') {
    const rest = ctx.content.slice(segment.offset + segment.text.length);
    for (const line of rest.split('\n')) {
      const t = line.trim();
      if (t && !/^(?:\/\/|#|\/\*|\*)/.test(t)) return t;
    }
  }
  return '';
}

export default function narratingComment(segment, options = {}, ctx = {}) {
  if (segment.scope !== 'comment') return [];
  const lines = segment.text.split('\n');
  const firstLine = lines[0];
  if (STEP_RE.test(firstLine)) {
    if (typeof ctx.content === 'string') {
      const stepCount = (ctx.content.match(/(?:\/\/|#|\/\*)\s*Step\s*\d+\s*[:.)-]/gi) || []).length;
      if (stepCount < (options.minSteps ?? 2)) return [];
    }
    return [{ index: 0, length: firstLine.trimEnd().length }];
  }
  if (CHANGELOG_RE.test(firstLine)) {
    return [{ index: 0, length: firstLine.trimEnd().length }];
  }
  const stripped = firstLine.replace(/^\s*(?:\/\/|#|\/\*+|\*+)\s*/, '').replace(/\*\/\s*$/, '').trim();
  const commentWords = stripped.split(/\s+/).filter(Boolean);
  if (commentWords.length < 2 || commentWords.length > 7 || !LEAD_VERB_RE.test(commentWords[0])) return [];
  const next = nextCodeLine(segment, ctx);
  if (!next) return [];
  const nouns = splitIdentWords(commentWords.slice(1).join(' ')).filter(w => !STOP.has(w));
  if (!nouns.length) return [];
  const codeWords = new Set(splitIdentWords(next));
  const verb = commentWords[0].toLowerCase();
  const verbMatches = codeWords.has(verb)
    || (verb === 'increment' && /\+\+|\+=\s*1\b/.test(next))
    || (verb === 'decrement' && /--|-=\s*1\b/.test(next))
    || (verb === 'initialize' && /=/.test(next))
    || (verb === 'set' && /=/.test(next));
  if (verbMatches && nouns.every(w => codeWords.has(w))) {
    return [{ index: 0, length: firstLine.trimEnd().length }];
  }
  return [];
}

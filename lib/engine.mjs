import path from 'node:path';
import { extract } from './extract.mjs';
import { detectLang } from './lang.mjs';
import { loadRules, matchRule } from './rules.mjs';
import { mergeConfig } from './config.mjs';

export const countWords = text => (text.match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu) || []).length;
const family = scope => ['class', 'css', 'html', 'code'].includes(scope) ? scope : 'text';

function waiverMap(content, segments) {
  const local = new Map();
  const file = new Set();
  const comments = segments.filter(s => s.scope === 'comment');
  for (const match of content.matchAll(/<!--[\s\S]*?-->/g)) comments.push({ text: match[0], line: content.slice(0, match.index).split('\n').length });
  for (const segment of comments) {
    const lines = segment.text.split('\n');
    lines.forEach((line, index) => {
      const match = /\btells-ignore(-file)?\b(?:\s+((?!\-\-)[\w.*-]+(?:\s*,\s*[\w.*-]+)*))?/.exec(line);
      if (!match) return;
      const ids = match[2] ? match[2].split(/\s*,\s*/) : ['*'];
      if (match[1]) ids.forEach(id => file.add(id));
      else {
        const lineNumber = segment.line + index;
        if (!local.has(lineNumber)) local.set(lineNumber, new Set());
        ids.forEach(id => local.get(lineNumber).add(id));
      }
    });
  }
  return (id, line) => [file, local.get(line), local.get(line - 1)].some(set => set?.has('*') || set?.has(id));
}

export function scan({ path: file, content, config: inputConfig = {}, langHint, scope, rules: suppliedRules }) {
  const config = mergeConfig(inputConfig);
  const lang = langHint || detectLang(content, config.langs[0] || 'en');
  const result = { file, lang, words: 0, findings: [], clusters: [], score: 100 };
  if (config.mode === 'off') return result;
  const segments = scope ? [{ scope, text: content, line: 1, col: 1, offset: 0 }] : extract(file, content);
  const lineStarts = [0];
  for (let i = 0; i < content.length; i++) if (content[i] === '\n') lineStarts.push(i + 1);
  const position = offset => {
    let lo = 0, hi = lineStarts.length;
    while (lo + 1 < hi) { const mid = (lo + hi) >>> 1; if (lineStarts[mid] <= offset) lo = mid; else hi = mid; }
    return { line: lo + 1, col: offset - lineStarts[lo] + 1 };
  };
  // Count each source word once even when scopes overlap (e.g. JSX and code).
  const wordPositions = new Set();
  const familyPositions = new Map();
  for (const segment of segments) {
    const offset = segment.offset ?? (lineStarts[segment.line - 1] || 0) + segment.col - 1;
    segment._offset = offset;
    const key = family(segment.scope);
    if (!familyPositions.has(key)) familyPositions.set(key, new Set());
    for (const m of segment.text.matchAll(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu)) {
      wordPositions.add(offset + m.index);
      familyPositions.get(key).add(offset + m.index);
    }
  }
  result.words = wordPositions.size;
  const waived = waiverMap(content, segments);
  const rules = suppliedRules || loadRules(config);
  const weak = new Map();
  const seen = new Set();
  const ext = path.posix.extname(file.replaceAll('\\', '/')).toLowerCase();
  for (const segment of segments) {
    const segmentLang = langHint || detectLang(segment.text, config.langs[0] || 'en');
    for (const rule of rules) {
      if (!config.domains.includes(rule.domain) || config.disable.some(id => rule.id === id || rule.id.startsWith(id.endsWith('.') ? id : `${id}.`))) continue;
      if (!(Array.isArray(rule.scope) ? rule.scope : [rule.scope]).includes(segment.scope)) continue;
      if (!rule.langs.includes('*') && (!rule.langs.includes(segmentLang) || !config.langs.includes(segmentLang))) continue;
      if (rule.exts && !rule.exts.some(e => (e.startsWith('.') ? e : `.${e}`).toLowerCase() === ext)) continue;
      const severity = config.severity[rule.id] || rule.severity;
      if (severity === 'info' && !config.all) continue;
      const hits = matchRule(rule, segment, { lang: segmentLang, path: file, config, content, ext });
      for (const hit of hits) {
        const pos = position(segment._offset + hit.index);
        if (waived(rule.id, pos.line)) continue;
        const unique = `${rule.id}:${pos.line}:${pos.col}`;
        if (seen.has(unique)) continue;
        seen.add(unique);
        const excerpt = segment.text.slice(Math.max(0, hit.index - 20), hit.index + Math.max(hit.length, 30)).replace(/\s+/g, ' ').trim().slice(0, 80);
        const finding = { id: rule.id, domain: rule.domain, severity, scope: segment.scope, ...pos, excerpt, message: rule.message, fix: rule.fix };
        if (severity === 'weak') {
          const key = `${rule.domain}:${segmentLang}`;
          if (!weak.has(key)) weak.set(key, { domain: rule.domain, lang: segmentLang, hits: [], families: new Set() });
          weak.get(key).hits.push(finding);
          weak.get(key).families.add(family(segment.scope));
        } else result.findings.push(finding);
      }
    }
  }
  // Unclustered weak hits stay available so other evidence (rendered UI) can join the same cluster rule.
  result.weakHits = [...weak.values()].flatMap(g => g.hits);
  for (const group of weak.values()) {
    const positions = new Set();
    for (const f of group.families) for (const p of familyPositions.get(f) || []) positions.add(p);
    const count = group.hits.length;
    const per1k = positions.size ? count * 1000 / positions.size : 0;
    const perFile = ['ui', 'code', 'test'].includes(group.domain);
    if (count < config.minWeakHits || (!perFile && per1k < config.weakPer1k)) continue;
    group.hits.sort((a, b) => a.line - b.line || a.col - b.col);
    result.findings.push(...group.hits);
    result.clusters.push({ domain: group.domain, lang: group.lang, count, per1k, ids: [...new Set(group.hits.map(h => h.id))], line: group.hits[0].line, findings: group.hits });
  }
  result.findings.sort((a, b) => a.line - b.line || a.col - b.col || a.id.localeCompare(b.id));
  result.score = Math.max(0, 100 - 15 * result.findings.filter(f => f.severity === 'strong').length - 8 * result.clusters.length);
  return result;
}

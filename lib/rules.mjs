import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import emDashDensity from './custom/emDashDensity.mjs';
import boldDensity from './custom/boldDensity.mjs';
import titleCaseHeadings from './custom/titleCaseHeadings.mjs';
import emojiBullets from './custom/emojiBullets.mjs';
import emptyCatch from './custom/emptyCatch.mjs';
import skippedTests from './custom/skippedTests.mjs';
import ignorePragma from './custom/ignorePragma.mjs';
import trivialAssert from './custom/trivialAssert.mjs';
import tripletLists from './custom/tripletLists.mjs';
import uniformParagraphs from './custom/uniformParagraphs.mjs';
import restatedHeading from './custom/restatedHeading.mjs';
import closingQuestion from './custom/closingQuestion.mjs';
import repeatedOpenings from './custom/repeatedOpenings.mjs';
import inlineHeaderList from './custom/inlineHeaderList.mjs';
import sectionDividers from './custom/sectionDividers.mjs';
import uniformRhythm from './custom/uniformRhythm.mjs';
import unsourcedStats from './custom/unsourcedStats.mjs';
import fakeTestimonials from './custom/fakeTestimonials.mjs';
import gradientText from './custom/gradientText.mjs';
import eyebrowLabel from './custom/eyebrowLabel.mjs';
import badgeAboveHeadline from './custom/badgeAboveHeadline.mjs';
import identicalCards from './custom/identicalCards.mjs';
import iconTileCards from './custom/iconTileCards.mjs';

const customs = {
  emDashDensity, boldDensity, titleCaseHeadings, emojiBullets,
  emptyCatch, skippedTests, ignorePragma, trivialAssert,
  tripletLists, uniformParagraphs, restatedHeading, closingQuestion,
  repeatedOpenings, inlineHeaderList, sectionDividers, uniformRhythm,
  unsourcedStats, fakeTestimonials,
  gradientText, eyebrowLabel, badgeAboveHeadline, identicalCards, iconTileCards,
};
const scopes = new Set(['prose', 'uitext', 'class', 'css', 'html', 'comment', 'string', 'code', 'message']);
const domains = new Set(['text', 'copy', 'ui', 'code', 'test', 'conduct']);
const compiled = new WeakMap();
const normalized = new WeakMap();
const bundledPath = fileURLToPath(new URL('../rules/', import.meta.url));
const packs = new Map();
const object = value => value && typeof value === 'object' && !Array.isArray(value);

export function validateRule(rule) {
  const fail = reason => { throw new Error(`Invalid rule ${rule?.id || '<missing id>'}: ${reason}`); };
  if (!object(rule)) fail('expected an object');
  if (typeof rule.id !== 'string' || !/^[a-zA-Z][\w-]*(?:\.[\w-]+)+$/.test(rule.id)) fail('id must be dotted');
  if (!domains.has(rule.domain)) fail('domain');
  if (!Array.isArray(rule.langs) || !rule.langs.length || rule.langs.some(l => !['en', 'es', 'pt', 'other', '*'].includes(l)) || (rule.langs.includes('*') && rule.langs.length > 1)) fail('langs');
  const list = Array.isArray(rule.scope) ? rule.scope : [rule.scope];
  if (!list.length || list.some(s => !scopes.has(s))) fail('scope');
  if (!['strong', 'weak', 'info'].includes(rule.severity)) fail('severity');
  for (const key of ['message', 'fix', 'fp', 'source']) if (typeof rule[key] !== 'string' || !rule[key].trim()) fail(key);
  if (rule.source !== 'tells') {
    try { const url = new URL(rule.source); if (!['http:', 'https:'].includes(url.protocol)) fail('source must be a URL or tells'); }
    catch { fail('source must be a URL or tells'); }
  }
  if (!object(rule.examples) || ['bad', 'good'].some(k => !Array.isArray(rule.examples[k]) || !rule.examples[k].length || rule.examples[k].some(s => typeof s !== 'string' || !s))) fail('examples.bad and examples.good must be non-empty string arrays');
  if (rule.exts !== undefined && (!Array.isArray(rule.exts) || !rule.exts.length || rule.exts.some(e => typeof e !== 'string' || !/^\.?[\w]+$/.test(e)))) fail('exts');
  const match = rule.match;
  if (!object(match) || ['regex', 'lexicon', 'custom'].filter(k => Object.hasOwn(match, k)).length !== 1) fail('match must contain exactly one matcher');
  if (Object.hasOwn(match, 'regex')) {
    if (typeof match.regex !== 'string' || !match.regex) fail('match.regex');
    if (match.flags !== undefined && typeof match.flags !== 'string') fail('match.flags');
    try { new RegExp(match.regex, match.flags || ''); } catch (error) { fail(`match.regex: ${error.message}`); }
  }
  if (Object.hasOwn(match, 'lexicon')) {
    if (!Array.isArray(match.lexicon) || !match.lexicon.length || match.lexicon.some(s => typeof s !== 'string' || !s.trim())) fail('match.lexicon');
    for (const key of ['wholeWord', 'caseInsensitive']) if (match[key] !== undefined && typeof match[key] !== 'boolean') fail(`match.${key}`);
  }
  if (Object.hasOwn(match, 'custom') && !Object.hasOwn(customs, match.custom)) fail(`unknown custom matcher ${match.custom}`);
  for (const value of [rule.options, match.options]) if (value !== undefined && !object(value)) fail('options must be an object');
  return rule;
}

function readPack(file) {
  const stat = fs.statSync(file);
  const key = `${stat.mtimeMs}:${stat.size}`;
  if (packs.get(file)?.key === key) return packs.get(file).rules;
  let rules;
  try { rules = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (error) { throw new Error(`Invalid rule pack ${file}: ${error.message}`); }
  if (!Array.isArray(rules)) throw new Error(`Invalid rule pack ${file}: expected an array`);
  rules.forEach(validateRule);
  packs.set(file, { key, rules });
  return rules;
}
export function loadRules(config = {}) {
  const paths = [bundledPath, ...(config.extraRulePaths || [])].flatMap(p => fs.statSync(p).isDirectory() ? fs.readdirSync(p).filter(f => f.endsWith('.json')).sort().map(f => path.join(p, f)) : [p]);
  const rules = paths.flatMap(readPack);
  const seen = new Set();
  for (const rule of rules) { if (seen.has(rule.id)) throw new Error(`Invalid rule ${rule.id}: duplicate id`); seen.add(rule.id); }
  const allowed = new Set((config.allowWords || []).map(w => w.normalize('NFC').toLowerCase()));
  const filtered = rules.map(rule => {
    if (!rule.match.lexicon || !allowed.size) return rule;
    return { ...rule, match: { ...rule.match, lexicon: rule.match.lexicon.filter(w => !allowed.has(w.normalize('NFC').toLowerCase())) } };
  });
  for (const [lang, phrases] of Object.entries(config.extraWords || {})) {
    const lexicon = phrases.filter(w => !allowed.has(w.normalize('NFC').toLowerCase()));
    if (!lexicon.length) continue;
    const rule = { id: `text.${lang}.extraWords`, domain: 'text', langs: [lang], scope: ['prose', 'message', 'comment', 'string'], severity: 'weak', match: { lexicon, wholeWord: true, caseInsensitive: true }, message: 'A project-specific phrase is repeated.', fix: 'Use concrete language from the project.', fp: 'May be appropriate in quotations.', source: 'tells', examples: { bad: [lexicon[0]], good: ['Specific verified facts.'] } };
    validateRule(rule);
    if (seen.has(rule.id)) throw new Error(`Invalid rule ${rule.id}: duplicate id`);
    filtered.push(rule);
  }
  return filtered;
}

const fold = text => text.normalize('NFD').replace(/\p{M}/gu, '');
function foldedSegment(segment) {
  if (normalized.has(segment)) return normalized.get(segment);
  let text = '', offsets = [];
  for (let i = 0; i < segment.text.length;) {
    const char = String.fromCodePoint(segment.text.codePointAt(i)), value = fold(char);
    for (let n = 0; n < value.length; n++) offsets.push(i);
    text += value;
    i += char.length;
  }
  offsets.push(segment.text.length);
  const result = { text, offsets };
  normalized.set(segment, result);
  return result;
}
export function matchRule(rule, segment, ctx = {}) {
  const match = rule.match;
  if (match.custom) return customs[match.custom](segment, match.options || rule.options || {}, ctx);
  const accents = !!(match.options?.accentInsensitive || rule.options?.accentInsensitive || match.accentInsensitive);
  let regex = compiled.get(rule);
  if (!regex) {
    if (match.regex !== undefined) {
      const flags = [...new Set(`${match.flags || ''}g`.replace(/y/g, ''))].join('');
      regex = new RegExp(match.regex, flags);
    } else {
      if (!match.lexicon.length) return [];
      const phrases = match.lexicon.map(s => (accents ? fold(s) : s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length);
      const boundary = '[\\p{L}\\p{M}\\p{N}_]';
      regex = new RegExp(`${match.wholeWord !== false ? `(?<!${boundary})` : ''}(?:${phrases.join('|')})${match.wholeWord !== false ? `(?!${boundary})` : ''}`, `gu${match.caseInsensitive !== false ? 'i' : ''}`);
    }
    compiled.set(rule, regex);
  }
  const source = accents && match.lexicon ? foldedSegment(segment) : { text: segment.text };
  regex.lastIndex = 0;
  return [...source.text.matchAll(regex)].map(m => {
    const index = source.offsets ? source.offsets[m.index] : m.index;
    const end = source.offsets ? source.offsets[m.index + m[0].length] : index + m[0].length;
    return { index, length: end - index };
  });
}

#!/usr/bin/env node
// Round metric: false positives on human writing vs. detection on slop.
// Usage: node scripts/measure.mjs [--json] [--human dir] [--slop dir ...]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scan } from '../lib/engine.mjs';
import { loadConfig } from '../lib/config.mjs';
import { walkFiles } from '../lib/files.mjs';
import { shot } from '../lib/shot.mjs';
import os from 'node:os';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const values = args.flatMap((a, i) => (a === name ? [args[i + 1]] : []));
  return values.length ? values : fallback;
};
const humanDir = opt('--human', [path.join(root, 'corpus/human')])[0];
const slopDirs = opt('--slop', fs.readdirSync(path.join(root, 'corpus/slop')).map(d => path.join(root, 'corpus/slop', d)));

const render = args.includes('--render');
const shotDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tells-measure-'));

// Rendered evidence joins the source evidence under the same rule as the engine:
// any strong finding, or at least minWeakHits weak UI signals (render ids counted once).
async function withRender(result) {
  if (!render || !/\.html?$/i.test(result.file)) return result;
  try {
    const out = await shot({ target: result.file, out: shotDir });
    const strong = out.findings.filter(f => f.severity === 'strong');
    const weakIds = new Set(out.findings.filter(f => f.severity === 'weak').map(f => f.id));
    const sourceWeak = (result.weakHits || []).filter(f => f.domain === 'ui' || f.domain === 'copy').length;
    result.render = { strong: strong.length, weakIds: [...weakIds] };
    if (strong.length || weakIds.size + sourceWeak >= 3) result.renderFlag = true;
  } catch (error) {
    result.render = { error: error.message };
  }
  return result;
}

const isMessage = file => /(?:^|[\\/])reply\.txt$|\.message\.txt$/.test(file);

function run(dir) {
  const real = fs.realpathSync(dir);
  const files = walkFiles([real], { root: real, ignore: false }).filter(f => !/(MANIFEST\.json|LABELS\.json|SOURCES\.md)$/.test(f));
  const out = [];
  for (const file of files) {
    let content;
    try { content = fs.readFileSync(file, 'utf8'); } catch { continue; }
    // Agent replies and human PR descriptions are read as messages, like the Stop hook reads a reply.
    const message = isMessage(file);
    const config = loadConfig(file);
    const result = scan({ path: file, content, config, ...(message ? { scope: 'message' } : {}) });
    if (!result.words) continue;
    if (message) {
      result.message = true;
      const conduct = scan({ path: file, content, scope: 'message', config: { ...config, domains: ['conduct'] } });
      result.stopBlock = conduct.findings.filter(f => f.severity === 'strong').map(f => f.id);
    }
    out.push(result);
  }
  return out;
}

function topRules(results, pick) {
  const counts = new Map();
  for (const r of results) for (const id of pick(r)) counts.set(id, (counts.get(id) || 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, 12);
}

if (!fs.existsSync(humanDir)) console.error(`No human corpus at ${humanDir}: run corpus/fetch-human.sh first (it downloads public-domain and pre-2022 text). False-positive numbers below are empty.`);
const human = fs.existsSync(humanDir) ? run(humanDir) : [];
const messagesDir = opt('--messages', [path.join(root, 'corpus/human-messages')])[0];
const humanMessages = fs.existsSync(messagesDir) ? run(messagesDir) : [];
const humanWords = human.reduce((n, r) => n + r.words, 0);
const humanStrong = human.reduce((n, r) => n + r.findings.filter(f => f.severity === 'strong').length, 0);
const humanClusters = human.reduce((n, r) => n + r.clusters.length, 0);
const humanFlagged = human.filter(r => r.findings.some(f => f.severity === 'strong') || r.clusters.length).length;

const report = {
  human: {
    files: human.length,
    words: humanWords,
    strongPer10k: +(humanStrong / humanWords * 1e4 || 0).toFixed(3),
    clustersPer10k: +(humanClusters / humanWords * 1e4 || 0).toFixed(3),
    filesFlaggedPct: +(humanFlagged / human.length * 100 || 0).toFixed(1),
    messages: humanMessages.length,
    messagesBlockedPct: +(humanMessages.filter(r => r.stopBlock?.length).length / humanMessages.length * 100 || 0).toFixed(1),
    topBlock: topRules(humanMessages, r => r.stopBlock || []),
    topStrong: topRules(human, r => r.findings.filter(f => f.severity === 'strong').map(f => f.id)),
    topClusters: topRules(human, r => r.clusters.flatMap(c => c.ids)),
  },
  slop: {},
};

for (const dir of slopDirs) {
  const results = await Promise.all(run(dir).map(withRender));
  const flagged = results.filter(r => r.findings.some(f => f.severity === 'strong') || r.clusters.length || r.renderFlag);
  report.slop[path.basename(dir)] = {
    files: results.length,
    flagged: flagged.length,
    recallPct: +(flagged.length / results.length * 100 || 0).toFixed(1),
    meanScore: +(results.reduce((n, r) => n + r.score, 0) / results.length || 0).toFixed(1),
    messages: results.filter(r => r.message).length,
    messagesBlocked: results.filter(r => r.stopBlock?.length).length,
    topBlock: topRules(results, r => r.stopBlock || []),
    missed: results.filter(r => !flagged.includes(r)).map(r => path.relative(dir, r.file)),
    topRules: topRules(results, r => [...r.findings.filter(f => f.severity === 'strong').map(f => f.id), ...r.clusters.flatMap(c => c.ids)]),
  };
  // With blind labels, "everything a model wrote" stops being the target:
  // recall is measured on pieces judged slop, and flags on pieces judged fine are errors.
  const labelsFile = path.join(fs.realpathSync(dir), 'LABELS.json');
  if (fs.existsSync(labelsFile)) {
    const labels = JSON.parse(fs.readFileSync(labelsFile, 'utf8'));
    const real = fs.realpathSync(dir);
    const byLabel = { slop: [], mixed: [], fine: [] };
    for (const r of results) {
      const label = labels[path.relative(real, r.file)]?.label;
      if (byLabel[label]) byLabel[label].push(r);
    }
    const rate = list => ({ files: list.length, flagged: list.filter(r => flagged.includes(r)).length, pct: +(list.filter(r => flagged.includes(r)).length / list.length * 100 || 0).toFixed(1) });
    report.slop[path.basename(dir)].labeled = {
      slop: { ...rate(byLabel.slop), missed: byLabel.slop.filter(r => !flagged.includes(r)).map(r => path.relative(real, r.file)) },
      mixed: rate(byLabel.mixed),
      fine: { ...rate(byLabel.fine), wronglyFlagged: byLabel.fine.filter(r => flagged.includes(r)).map(r => path.relative(real, r.file)) },
    };
  }
}

fs.rmSync(shotDir, { recursive: true, force: true });
if (args.includes('--json')) {
  console.log(JSON.stringify(report, null, 2));
} else {
  const h = report.human;
  console.log(`HUMAN  ${h.files} files, ${h.words} words: ${h.strongPer10k} strong/10k, ${h.clustersPer10k} clusters/10k, ${h.filesFlaggedPct}% files flagged`);
  console.log(`       top strong: ${h.topStrong.map(([id, n]) => `${id}(${n})`).join(' ') || '-'}`);
  if (h.messages) console.log(`       messages: ${h.messages}, Stop hook would block ${h.messagesBlockedPct}%: ${h.topBlock.map(([id, n]) => `${id}(${n})`).join(' ') || '-'}`);
  console.log(`       top clusters: ${h.topClusters.map(([id, n]) => `${id}(${n})`).join(' ') || '-'}`);
  for (const [name, s] of Object.entries(report.slop)) {
    console.log(`SLOP ${name}: ${s.flagged}/${s.files} flagged (${s.recallPct}%), mean score ${s.meanScore}`);
    console.log(`       missed: ${s.missed.join(', ') || '-'}`);
    if (s.messages) console.log(`       replies: ${s.messages}, Stop hook would block ${s.messagesBlocked}: ${s.topBlock.map(([id, n]) => `${id}(${n})`).join(' ') || '-'}`);
    if (s.labeled) {
      const l = s.labeled;
      console.log(`       labeled slop: ${l.slop.flagged}/${l.slop.files} caught (${l.slop.pct}%) · mixed: ${l.mixed.flagged}/${l.mixed.files} (${l.mixed.pct}%) · fine wrongly flagged: ${l.fine.flagged}/${l.fine.files} (${l.fine.pct}%)`);
      console.log(`       slop missed: ${l.slop.missed.join(', ') || '-'}`);
      if (l.fine.wronglyFlagged.length) console.log(`       fine but flagged: ${l.fine.wronglyFlagged.join(', ')}`);
    }
  }
}

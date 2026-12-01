#!/usr/bin/env node
// Round metric: false positives on human writing vs. detection on slop.
// Usage: node scripts/measure.mjs [--json] [--human dir] [--slop dir ...]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scan } from '../lib/engine.mjs';
import { loadConfig } from '../lib/config.mjs';
import { walkFiles } from '../lib/files.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const values = args.flatMap((a, i) => (a === name ? [args[i + 1]] : []));
  return values.length ? values : fallback;
};
const humanDir = opt('--human', [path.join(root, 'corpus/human')])[0];
const slopDirs = opt('--slop', fs.readdirSync(path.join(root, 'corpus/slop')).map(d => path.join(root, 'corpus/slop', d)));

function run(dir) {
  const real = fs.realpathSync(dir);
  const files = walkFiles([real], { root: real, ignore: false }).filter(f => !/(MANIFEST\.json|SOURCES\.md)$/.test(f));
  const out = [];
  for (const file of files) {
    let content;
    try { content = fs.readFileSync(file, 'utf8'); } catch { continue; }
    const result = scan({ path: file, content, config: loadConfig(file) });
    if (!result.words) continue;
    out.push(result);
  }
  return out;
}

function topRules(results, pick) {
  const counts = new Map();
  for (const r of results) for (const id of pick(r)) counts.set(id, (counts.get(id) || 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, 12);
}

const human = fs.existsSync(humanDir) ? run(humanDir) : [];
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
    topStrong: topRules(human, r => r.findings.filter(f => f.severity === 'strong').map(f => f.id)),
    topClusters: topRules(human, r => r.clusters.flatMap(c => c.ids)),
  },
  slop: {},
};

for (const dir of slopDirs) {
  const results = run(dir);
  const flagged = results.filter(r => r.findings.some(f => f.severity === 'strong') || r.clusters.length);
  report.slop[path.basename(dir)] = {
    files: results.length,
    flagged: flagged.length,
    recallPct: +(flagged.length / results.length * 100 || 0).toFixed(1),
    meanScore: +(results.reduce((n, r) => n + r.score, 0) / results.length || 0).toFixed(1),
    missed: results.filter(r => !flagged.includes(r)).map(r => path.relative(dir, r.file)),
    topRules: topRules(results, r => [...r.findings.filter(f => f.severity === 'strong').map(f => f.id), ...r.clusters.flatMap(c => c.ids)]),
  };
}

if (args.includes('--json')) {
  console.log(JSON.stringify(report, null, 2));
} else {
  const h = report.human;
  console.log(`HUMAN  ${h.files} files, ${h.words} words: ${h.strongPer10k} strong/10k, ${h.clustersPer10k} clusters/10k, ${h.filesFlaggedPct}% files flagged`);
  console.log(`       top strong: ${h.topStrong.map(([id, n]) => `${id}(${n})`).join(' ') || '-'}`);
  console.log(`       top clusters: ${h.topClusters.map(([id, n]) => `${id}(${n})`).join(' ') || '-'}`);
  for (const [name, s] of Object.entries(report.slop)) {
    console.log(`SLOP ${name}: ${s.flagged}/${s.files} flagged (${s.recallPct}%), mean score ${s.meanScore}`);
    console.log(`       missed: ${s.missed.join(', ') || '-'}`);
  }
}

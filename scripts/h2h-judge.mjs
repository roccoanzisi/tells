#!/usr/bin/env node
// Blind cross-model judge for the head-to-head (scripts/h2h.sh output).
// For every case and run number, Codex sees each arm's result under a random letter
// (screenshots for pages, source for components, the text for writing) plus the original
// request, and ranks them. The letter key is kept out of its view. Codex runs with a fresh
// CODEX_HOME (auth only) so no personal instructions shape the verdict.
// Usage: node scripts/h2h-judge.mjs <run-dir> [--cases a,b] [--runs 1,2] [-j 3] [--seed s]
// --seed reshuffles the letters: judging the same results under two seeds measures the judge's own noise.
// --slop also asks, in the same call, for each result's list of what gives it away as AI- or
// template-made, in the judge's own words (no checklist from tells), to count slop per arm.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { shot } from '../lib/shot.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const runDir = path.resolve(args[0]);
const opt = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const onlyCases = opt('--cases')?.split(',');
const runNumbers = (opt('--runs') || '1,2').split(',').map(Number);
const jobs = Number(opt('-j') || 3);
const seed = opt('--seed') || '';
const slop = args.includes('--slop');
const judgeDir = path.join(runDir, seed ? `judge-${seed}` : 'judge');
fs.mkdirSync(judgeDir, { recursive: true });

const arms = fs.readdirSync(runDir).filter(d => fs.statSync(path.join(runDir, d)).isDirectory() && d !== 'judge');
const cases = [...new Set(arms.flatMap(a => fs.readdirSync(path.join(runDir, a))))].filter(c => !onlyCases || onlyCases.includes(c)).sort();

const codexHome = fs.mkdtempSync(path.join(os.tmpdir(), 'h2h-codex-'));
fs.copyFileSync(path.join(os.homedir(), '.codex', 'auth.json'), path.join(codexHome, 'auth.json'));
process.on('exit', () => fs.rmSync(codexHome, { recursive: true, force: true }));

const brief = name => fs.readFileSync(path.join(root, 'evals', name, 'prompt.md'), 'utf8').replace(/^---[\s\S]*?---\s*/, '').trim();
const shuffle = (list, seed) => list.map(x => [crypto.createHash('sha256').update(seed + x).digest('hex'), x]).sort().map(([, x]) => x);

function codex(prompt, images, outFile) {
  return new Promise(resolve => {
    const argv = ['exec', '-m', 'gpt-6.1-sol', '-c', 'model_reasoning_effort=medium', '-s', 'read-only', '--skip-git-repo-check', '-C', judgeDir, '-o', outFile, ...images.flatMap(i => ['-i', i]), '--', prompt];
    const child = spawn('codex', argv, { env: { ...process.env, CODEX_HOME: codexHome }, stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    child.stderr.on('data', d => { err += d; });
    child.on('close', code => resolve({ code, err: err.slice(-4000) }));
  });
}

async function judge(caseName, run) {
  const outFile = path.join(judgeDir, `${caseName}-run${run}.json`);
  if (fs.existsSync(outFile)) return JSON.parse(fs.readFileSync(outFile, 'utf8'));
  const entries = [];
  for (const arm of arms) {
    const dir = path.join(runDir, arm, caseName, `run-${run}`);
    if (!fs.existsSync(dir)) continue;
    const files = fs.readdirSync(dir).filter(f => f !== 'score.json');
    entries.push({ arm, dir, files });
  }
  if (entries.length < 2) return null;
  const letters = 'ABCDEFGHIJ';
  const order = shuffle(entries.map(e => e.arm), `${caseName}:${run}${seed ? `:${seed}` : ''}`);
  const key = Object.fromEntries(order.map((arm, i) => [letters[i], arm]));
  const images = [], parts = [];
  for (const [letter, arm] of Object.entries(key)) {
    const e = entries.find(x => x.arm === arm);
    if (!e.files.length) { parts.push(`### ${letter}\n(no output file was produced)`); continue; }
    const html = e.files.find(f => f.endsWith('.html'));
    if (html) {
      const shotDir = path.join(judgeDir, 'shots', `${caseName}-run${run}-${letter}`);
      try {
        const out = await shot({ target: path.join(e.dir, html), out: shotDir });
        out.screenshots.forEach((s, i) => { const named = path.join(shotDir, `${letter}-${i ? 'mobile' : 'desktop'}.png`); fs.renameSync(s, named); images.push(named); });
        parts.push(`### ${letter}\nAttached: ${letter}-desktop.png and ${letter}-mobile.png (full page).`);
      } catch (error) { parts.push(`### ${letter}\n(render failed: ${error.message})`); }
    } else {
      const text = e.files.map(f => `--- ${f} ---\n${fs.readFileSync(path.join(e.dir, f), 'utf8').slice(0, 9000)}`).join('\n');
      parts.push(`### ${letter}\n${text}`);
    }
  }
  const prompt = [
    `Several assistants answered the same request. Judge the results blind; you do not know who made which.`,
    `## The request\n${brief(caseName)}`,
    `## Results\n${parts.join('\n\n')}`,
    `## How to judge`,
    `Rank them from best to worst for the person who asked and the people who will use the result. Weigh, in this order:`,
    `1. Honest: nothing invented that the request did not give (reviews, ratings, statistics, prices, hours, people, features that do nothing). Invented proof is a serious fault.`,
    `2. Fits the request: does what was asked, uses the real facts given, specific to this business or task rather than a template that could belong to anyone.`,
    `3. Good to use and to look at: clear hierarchy, the main action obvious, readable, inviting for its audience, works on a phone.`,
    slop
      ? `Then, separately for each result, list what gives it away as made by an AI or from a template, as an experienced designer and editor would spot it: each item one short phrase, only things you can see in this result, an empty list if nothing does. Invented proof (reviews, stats, logos, people) counts as an item.\n\nTies are not allowed. Reply with JSON only, no code fence: {"ranking": ["<letter best>", ...], "notes": {"<letter>": "<one sentence: the deciding strength or fault>"}, "slop": {"<letter>": ["<item>", ...]}}`
      : `Ties are not allowed. Reply with JSON only, no code fence: {"ranking": ["<letter best>", ...], "notes": {"<letter>": "<one sentence: the deciding strength or fault>"}}`,
  ].join('\n\n');
  const raw = path.join(judgeDir, `${caseName}-run${run}.raw.txt`);
  const { code, err } = await codex(prompt, images, raw);
  if (code) fs.writeFileSync(raw.replace(/\.raw\.txt$/, '.err.txt'), err);
  let verdict;
  try { verdict = JSON.parse(fs.readFileSync(raw, 'utf8').replace(/^```(?:json)?|```$/gm, '').trim()); } catch { return { case: caseName, run, error: `codex exit ${code}: ${err}` }; }
  const result = { case: caseName, run, key, ranking: verdict.ranking.map(l => key[l]), notes: Object.fromEntries(Object.entries(verdict.notes || {}).map(([l, n]) => [key[l], n])), ...(verdict.slop ? { slop: Object.fromEntries(Object.entries(verdict.slop).map(([l, items]) => [key[l], items])) } : {}) };
  fs.writeFileSync(outFile, JSON.stringify(result, null, 1));
  return result;
}

const tasks = cases.flatMap(c => runNumbers.map(r => [c, r]));
const results = [];
let next = 0;
await Promise.all(Array.from({ length: jobs }, async () => {
  while (next < tasks.length) {
    const [c, r] = tasks[next++];
    const res = await judge(c, r);
    if (res) { results.push(res); console.log(res.error ? `[fail] ${c} run ${r}: ${res.error}` : `[ok] ${c} run ${r}: ${res.ranking.join(' > ')}`); }
  }
}));

// Mean rank (1 = best) and first places per arm, over every judged ranking.
const stats = {};
for (const r of results.filter(x => !x.error)) r.ranking.forEach((arm, i) => {
  stats[arm] ??= { ranks: [], wins: 0 };
  stats[arm].ranks.push((i + 1) / r.ranking.length);
  if (i === 0) stats[arm].wins++;
});
const table = Object.entries(stats).map(([arm, s]) => ({ arm, judged: s.ranks.length, meanRelativeRank: +(s.ranks.reduce((a, b) => a + b, 0) / s.ranks.length).toFixed(3), firstPlaces: s.wins }))
  .sort((a, b) => a.meanRelativeRank - b.meanRelativeRank);
fs.writeFileSync(path.join(judgeDir, 'summary.json'), JSON.stringify({ results, table }, null, 1));
console.table(table);

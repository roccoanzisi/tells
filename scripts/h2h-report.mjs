#!/usr/bin/env node
// Head-to-head report: blind-judge ranks with bootstrap intervals, tells' pairwise record against
// each rival, the judge's agreement with itself across seeds, and grader scores, per ground (UI, text).
// Usage: node scripts/h2h-report.mjs <run-dir> [--focus tells] [--json out.json]
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const runDir = path.resolve(args[0]);
const opt = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const focus = opt('--focus') || 'tells';
const TEXT = new Set(['blog-es', 'cli-readme', 'email-pt']);
const ground = c => (TEXT.has(c) ? 'text' : c.startsWith('ext-') ? 'external' : 'ui');

const judgeDirs = fs.readdirSync(runDir).filter(d => /^judge(?:-|$)/.test(d) && fs.existsSync(path.join(runDir, d, 'summary.json')));
const verdicts = judgeDirs.flatMap(d => JSON.parse(fs.readFileSync(path.join(runDir, d, 'summary.json'), 'utf8')).results.filter(r => !r.error).map(r => ({ ...r, seed: d })));

// Deterministic resampling so the report is reproducible.
let state = 42;
const rand = () => { state = (state * 1664525 + 1013904223) % 4294967296; return state / 4294967296; };

function meanRanks(list) {
  const out = {};
  for (const v of list) v.ranking.forEach((arm, i) => { (out[arm] ??= []).push(i + 1); });
  return out;
}

const report = {};
for (const g of ['ui', 'text', 'external']) {
  const list = verdicts.filter(v => ground(v.case) === g);
  if (!list.length) continue;
  const arms = [...new Set(list.flatMap(v => v.ranking))];
  const n = list[0].ranking.length;
  const ranks = meanRanks(list);
  // Bootstrap over (case, run) units; both seeds of a unit move together.
  const units = [...new Set(list.map(v => `${v.case}:${v.run}`))];
  const byUnit = Object.fromEntries(units.map(u => [u, list.filter(v => `${v.case}:${v.run}` === u)]));
  const boot = Object.fromEntries(arms.map(a => [a, []]));
  for (let b = 0; b < 2000; b++) {
    const sample = Array.from({ length: units.length }, () => byUnit[units[Math.floor(rand() * units.length)]]).flat();
    const r = meanRanks(sample);
    for (const a of arms) if (r[a]) boot[a].push(r[a].reduce((x, y) => x + y, 0) / r[a].length);
  }
  const ci = a => { const s = boot[a].sort((x, y) => x - y); return [s[Math.floor(s.length * 0.025)], s[Math.floor(s.length * 0.975)]].map(x => +x.toFixed(2)); };
  const table = arms.map(a => ({ arm: a, meanRank: +(ranks[a].reduce((x, y) => x + y, 0) / ranks[a].length).toFixed(2), ci95: ci(a), firsts: list.filter(v => v.ranking[0] === a).length, judged: ranks[a].length }))
    .sort((x, y) => x.meanRank - y.meanRank);
  // Pairwise: share of rankings where the focus arm is above each rival.
  const pairwise = arms.filter(a => a !== focus).map(a => {
    const both = list.filter(v => v.ranking.includes(a) && v.ranking.includes(focus));
    const wins = both.filter(v => v.ranking.indexOf(focus) < v.ranking.indexOf(a)).length;
    return { rival: a, focusWins: wins, of: both.length, pct: +(wins / both.length * 100).toFixed(0) };
  }).sort((x, y) => x.pct - y.pct);
  // Judge self-agreement: same results, different letters.
  const seeds = [...new Set(list.map(v => v.seed))];
  let agree = null;
  if (seeds.length >= 2) {
    const taus = [], sameTop = [];
    for (const u of units) {
      const [a, b] = seeds.map(s => list.find(v => `${v.case}:${v.run}` === u && v.seed === s));
      if (!a || !b) continue;
      let concordant = 0, discordant = 0;
      const items = a.ranking;
      for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
        const sa = Math.sign(a.ranking.indexOf(items[i]) - a.ranking.indexOf(items[j]));
        const sb = Math.sign(b.ranking.indexOf(items[i]) - b.ranking.indexOf(items[j]));
        if (sa === sb) concordant++; else discordant++;
      }
      taus.push((concordant - discordant) / (concordant + discordant));
      sameTop.push(a.ranking[0] === b.ranking[0]);
    }
    agree = { units: taus.length, meanKendallTau: +(taus.reduce((x, y) => x + y, 0) / taus.length).toFixed(2), sameWinnerPct: +(sameTop.filter(Boolean).length / sameTop.length * 100).toFixed(0) };
  }
  // Slop items per result (judge-listed, --slop), and the share removed relative to the no-plugin arm.
  let slopTable = null;
  if (list.some(v => v.slop)) {
    const per = {};
    for (const v of list) if (v.slop) for (const a of v.ranking) (per[a] ??= []).push((v.slop[a] || []).length);
    const base = per.none ? per.none.reduce((x, y) => x + y, 0) / per.none.length : null;
    slopTable = Object.entries(per).map(([a, c]) => { const m = c.reduce((x, y) => x + y, 0) / c.length; return { arm: a, meanItems: +m.toFixed(2), clean: c.filter(x => x === 0).length, results: c.length, removedVsNone: base ? +((1 - m / base) * 100).toFixed(0) : null }; }).sort((x, y) => x.meanItems - y.meanItems);
  }
  report[g] = { arms: n, rankings: list.length, table, pairwise, judgeAgreement: agree, slop: slopTable };
}

// Grader scores from the eval JSON files (label "tells" = with, "none" = without).
const graders = {};
for (const f of fs.readdirSync(runDir).filter(f => f.endsWith('.json'))) {
  const data = JSON.parse(fs.readFileSync(path.join(runDir, f), 'utf8'));
  const arm = f.replace(/-(?:ui|text)(?:-from\d+)?\.json$/, '');
  for (const c of data.cases || []) for (const [k, runs] of Object.entries(c.arms)) {
    const label = arm === 'tells' ? (k === 'with' ? 'tells' : 'none') : arm;
    for (const r of runs) ((graders[ground(c.name)] ??= {})[label] ??= []).push(r.score);
  }
}
for (const [g, byArm] of Object.entries(graders)) if (report[g]) report[g].graders = Object.fromEntries(Object.entries(byArm).map(([a, s]) => [a, { mean: +(s.reduce((x, y) => x + y, 0) / s.length).toFixed(2), runs: s.length }]));

if (opt('--json')) fs.writeFileSync(opt('--json'), JSON.stringify(report, null, 1));
for (const [g, r] of Object.entries(report)) {
  console.log(`\n${g.toUpperCase()}: ${r.rankings} blind rankings of ${r.arms} arms`);
  for (const t of r.table) console.log(`  ${t.arm.padEnd(16)} rank ${t.meanRank.toFixed(2)}  95% ${t.ci95.join('-')}  firsts ${t.firsts}  graders ${r.graders?.[t.arm]?.mean ?? '-'}`);
  console.log(`  ${focus} above each rival: ${r.pairwise.map(p => `${p.rival} ${p.pct}%`).join(', ')}`);
  if (r.slop) for (const t of r.slop) console.log(`  slop ${t.arm.padEnd(16)} ${t.meanItems} items per result, ${t.clean} of ${t.results} with none${t.removedVsNone !== null && t.arm !== 'none' ? `, ${t.removedVsNone}% fewer than no plugin` : ''}`);
  if (r.judgeAgreement) console.log(`  judge vs itself (new letters): Kendall tau ${r.judgeAgreement.meanKendallTau}, same winner ${r.judgeAgreement.sameWinnerPct}% of ${r.judgeAgreement.units}`);
}

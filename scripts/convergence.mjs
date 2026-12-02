#!/usr/bin/env node
// How alike are pages built for different businesses? Visual slop is sameness:
// each page can look fine alone while every business gets the same fonts,
// palette and structure. Usage: node scripts/convergence.mjs <label>=<a.html,b.html,c.html> ...
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { shot } from '../lib/shot.mjs';

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const colorDistance = (a, b) => Math.hypot(...hex(a).map((v, i) => v - hex(b)[i]));

function fingerprint(report) {
  const r = report[0];
  return {
    fonts: r.fonts.map(f => f.family.toLowerCase()),
    // Background colors carry the look; text colors add the accent.
    palette: [...(r.colors?.background || []), ...(r.colors?.text || [])].map(c => c.hex).filter(c => /^#[0-9a-f]{6}$/i.test(c)).slice(0, 6),
    centered: r.hero?.centered ?? null,
    badge: r.hero?.badgeAbove ?? null,
    cardGrids: (r.repetition || []).length,
  };
}

// 0 = nothing shared, 1 = same fonts, same palette, same structure.
function similarity(a, b) {
  const fa = new Set(a.fonts.slice(0, 3)), fb = new Set(b.fonts.slice(0, 3));
  const fonts = [...fa].filter(f => fb.has(f)).length / (new Set([...fa, ...fb]).size || 1);
  const near = a.palette.filter(c => b.palette.some(d => colorDistance(c, d) < 40)).length;
  const palette = near / (Math.max(a.palette.length, b.palette.length) || 1);
  const structure = [a.centered === b.centered, a.badge === b.badge, (a.cardGrids > 0) === (b.cardGrids > 0)].filter(Boolean).length / 3;
  return { fonts, palette, structure, total: (fonts + palette + structure) / 3 };
}

const out = fs.mkdtempSync(path.join(os.tmpdir(), 'tells-convergence-'));
const groups = process.argv.slice(2).map(arg => {
  const [label, list] = arg.split('=');
  return { label, files: list.split(',') };
});
for (const group of groups) {
  const prints = [];
  for (const file of group.files) {
    const result = await shot({ target: file, out, sizes: [{ width: 1280, height: 800 }] });
    prints.push({ file: path.basename(path.dirname(file)) + '/' + path.basename(file), ...fingerprint(result.report) });
  }
  const pairs = [];
  for (let i = 0; i < prints.length; i++) for (let j = i + 1; j < prints.length; j++) pairs.push({ a: prints[i].file, b: prints[j].file, ...similarity(prints[i], prints[j]) });
  const mean = pairs.reduce((n, p) => n + p.total, 0) / (pairs.length || 1);
  console.log(`\n${group.label}: mean pairwise similarity ${mean.toFixed(2)} (0 = all different, 1 = same page)`);
  for (const p of prints) console.log(`  ${p.file}: fonts ${p.fonts.slice(0, 3).join(', ')} | palette ${p.palette.join(' ')} | centered hero ${p.centered} | badge ${p.badge} | card grids ${p.cardGrids}`);
  for (const p of pairs) console.log(`  ${p.a} ~ ${p.b}: fonts ${p.fonts.toFixed(2)}, palette ${p.palette.toFixed(2)}, structure ${p.structure.toFixed(2)} -> ${p.total.toFixed(2)}`);
}
fs.rmSync(out, { recursive: true, force: true });

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fingerprint, addRegistry, checkRegistry, readRegistry, compareFingerprint, colorRGB } from '../lib/registry.mjs';

test('registry fingerprints CSS, Google Fonts, next/font and Tailwind', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tells-registry-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const a = path.join(dir, 'museum'), b = path.join(dir, 'gallery'), registry = path.join(dir, 'data/registry.json');
  for (const project of [a, b]) {
    fs.mkdirSync(path.join(project, '.tells'), { recursive: true });
    fs.writeFileSync(path.join(project, '.tells/brief.md'), 'For local museum visitors.\nReal collection photographs.');
    fs.writeFileSync(path.join(project, 'style.css'), ':root { --ink: #123456; --accent: rgb(180, 40, 20); --paper: hsl(40, 20%, 90%); }\nbody { font-family: Inter, "Source Serif 4", serif; border-radius: 8px; }');
  }
  fs.writeFileSync(path.join(a, 'fonts.ts'), "import { Roboto_Mono as Mono } from 'next/font/google';\nconst url = 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400&family=Lora';");
  fs.writeFileSync(path.join(a, 'tailwind.config.js'), "export default { theme: { fontFamily: { display: ['Fraunces', 'serif'] } } };");
  const fp = fingerprint(a);
  for (const family of ['Inter', 'Source Serif 4', 'Roboto Mono', 'DM Sans', 'Lora', 'Fraunces']) assert.ok(fp.fonts.includes(family), family);
  assert.equal(fp.colors.length, 3);
  assert.deepEqual(fp.radii, ['8px']);
  assert.equal(fp.brief, 'For local museum visitors.');
  assert.equal(fp.properties['--ink'], '#123456');
  addRegistry(a, registry);
  addRegistry(a, registry);
  assert.equal(readRegistry(registry).length, 1);
  const matches = checkRegistry(b, registry);
  assert.equal(matches.length, 1);
  assert.equal(matches[0].fonts.length, 2);
  assert.equal(matches[0].colors.length, 3);
  assert.equal(checkRegistry(a, registry).length, 0);
});
test('near colors are one-to-one and support modern color syntax', () => {
  assert.deepEqual(colorRGB('#fff'), [255, 255, 255]);
  assert.deepEqual(colorRGB('rgb(100% 0% 0%)').map(Math.round), [255, 0, 0]);
  assert.deepEqual(colorRGB('hsl(0 100% 50%)').map(Math.round), [255, 0, 0]);
  assert.deepEqual(colorRGB('oklch(100% 0 0)').map(Math.round), [255, 255, 255]);
  const one = { fonts: [], colors: ['#111111', '#121212', '#131313'] };
  const two = { fonts: [], colors: ['#111111'] };
  assert.equal(compareFingerprint(one, two).similar, false);
  assert.equal(compareFingerprint(one, two).colors.length, 1);
});

test('the shared registry starts from every earlier plugin-data registry, even from the shell', t => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'tells-home-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const legacy = path.join(home, '.claude', 'plugins', 'data', 'tells-inline');
  fs.mkdirSync(legacy, { recursive: true });
  fs.writeFileSync(path.join(legacy, 'registry.json'), JSON.stringify([{ name: 'old', path: '/projects/old', date: '2026-12-01', fonts: [], colors: [] }]));
  const project = path.join(home, 'new');
  fs.mkdirSync(project);
  const cli = new URL('../bin/tells.mjs', import.meta.url).pathname;
  const env = { ...process.env, HOME: home, USERPROFILE: home };
  delete env.TELLS_REGISTRY; delete env.CLAUDE_PLUGIN_DATA;
  const add = spawnSync(process.execPath, [cli, 'registry', 'add'], { cwd: project, env, encoding: 'utf8' });
  assert.equal(add.status, 0, add.stderr);
  const shared = JSON.parse(fs.readFileSync(path.join(home, '.claude', 'tells', 'registry.json'), 'utf8'));
  assert.deepEqual(shared.map(e => e.name).sort(), ['new', 'old']);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { loadRules, matchRule } from '../lib/rules.mjs';
import { scan } from '../lib/engine.mjs';
import { encodePNG, decodePNG } from '../lib/png.mjs';
import { composeFilmstrip, captureMotion, motionFindings, formatMotion } from '../lib/motion.mjs';
import { shot } from '../lib/shot.mjs';
import { findBrowser } from '../lib/browser.mjs';

const rules = loadRules().filter(r => r.id.startsWith('ui.motion.'));
const hits = (name, text, scope = 'html') => matchRule(rules.find(r => r.id === `ui.motion.${name}`), { text, scope });
const fixture = name => fileURLToPath(new URL(`./fixtures/render/motion-${name}.html`, import.meta.url));
const recipe = (target, more = {}) => ({ name: 'enter', type: 'CSSAnimation', target, duration: 300, delay: 0, easing: 'ease', iterations: 1, infinite: false, entrance: true, recipe: 'opacity:0->1', properties: ['opacity'], layoutProperties: [], phase: 'load', ...more });

function browserTest(t) {
  if (!findBrowser()) { t.skip('Motion requires an installed Chromium browser'); return null; }
  if (Number(process.versions.node.split('.')[0]) < 22 || typeof WebSocket !== 'function') { t.skip('Motion requires Node >= 22 with global WebSocket and CDP'); return null; }
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'tells-motion-'));
  t.after(() => fs.rmSync(out, { recursive: true, force: true }));
  return out;
}

test('motion pack covers all 24 research patterns and keeps severity narrow', () => {
  assert.deepEqual(rules.map(r => r.catalog), Array.from({ length: 24 }, (_, i) => `M${String(i + 1).padStart(2, '0')}`));
  assert.deepEqual(rules.filter(r => r.severity === 'strong').map(r => r.id), ['ui.motion.infiniteDecor', 'ui.motion.hiddenContent']);
});

test('shared entrances require three matching objects and keep sources separate', () => {
  const aos = '<section data-aos="fade-up"></section>\n';
  assert.equal(hits('sameEntranceEverywhere', aos.repeat(2)).length, 0);
  assert.equal(hits('sameEntranceEverywhere', aos.repeat(3)).length, 1);
  assert.equal(hits('sameEntranceEverywhere', aos + aos.replace('up', 'down') + aos.replace('up', 'left')).length, 0);
  const motion = '<motion.section initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: .3 }} />\n';
  assert.equal(hits('sameEntranceEverywhere', motion.repeat(3)).length, 1);
  assert.equal(hits('sameEntranceEverywhere', motion.repeat(2) + motion.replace('y: 20', 'y: 40')).length, 0);
  const animate = '<div class="animate__animated animate__fadeInUp">Hello</div>\n';
  assert.equal(hits('sameEntranceEverywhere', animate.repeat(3)).length, 1);
  const gsap = ['#a', '#b', '#c'].map(target => `gsap.from('${target}', { opacity: 0, y: 20, scrollTrigger: '${target}' });`).join('\n');
  assert.equal(hits('sameEntranceEverywhere', gsap, 'code').length, 1);
  assert.equal(hits('sameEntranceEverywhere', "gsap.from('section', {opacity:0, y:20, scrollTrigger:'section'});", 'code').length, 0);
});

test('CSS reveal repetition resolves the actual class recipe', () => {
  const text = '<style>.reveal { opacity: 0; transform: translateY(24px); transition: all .3s; }</style>\n' + '<section class="reveal">Read</section>\n'.repeat(3);
  assert.equal(hits('sameEntranceEverywhere', text).length, 1);
  assert.equal(hits('sameEntranceEverywhere', text.replace('opacity: 0', 'opacity: 1')).length, 0);
});

test('hover lift respects interactive semantics and real handler attributes', () => {
  for (const attr of ['onClick={open}', 'onclick="open()"', 'href="/item"', 'role="button"', 'drag']) {
    assert.equal(hits('hoverLiftNonInteractive', `<div ${attr} class="hover:scale-105">Open</div>`).length, 0, attr);
  }
  for (const tag of ['a', 'button', 'input', 'label']) assert.equal(hits('hoverLiftNonInteractive', `<${tag} class="hover:-translate-y-1">Open</${tag}>`).length, 0);
  assert.equal(hits('hoverLiftNonInteractive', '<div class="hover:shadow-lift">Read</div>').length, 1);
  assert.equal(hits('hoverLiftNonInteractive', '<div whileHover={{ scale: 1.05 }}>Read</div>').length, 1);
  assert.equal(hits('hoverLiftNonInteractive', '<style>.card:hover { transform: scale(1.05); }</style><div class="card">Read</div>').length, 1);
  assert.equal(hits('hoverLiftNonInteractive', '<div class="hover:scale-100">Read</div>').length, 0);
  assert.equal(hits('hoverLiftNonInteractive', '<button><div class="hover:scale-105">Open</div></button>').length, 0);
  assert.equal(hits('hoverLiftNonInteractive', '<div class="hover:scale-[1.05]">Read</div>').length, 1);
});

test('missing reduced motion has a strict duration threshold and file-wide coverage', () => {
  assert.equal(hits('missingReducedMotion', 'transition: transform 150ms;', 'css').length, 0);
  assert.equal(hits('missingReducedMotion', 'transition: transform .151s;', 'css').length, 1);
  assert.equal(hits('missingReducedMotion', '@keyframes enter { from { transform: none; } }', 'css').length, 1);
  for (const fallback of ['prefers-reduced-motion', 'useReducedMotion', 'motion-safe:', 'motion-reduce:', 'reducedMotion="user"', 'import "animate.css";']) {
    assert.equal(hits('missingReducedMotion', `${fallback}\n transition: all 300ms;`, 'css').length, 0, fallback);
  }
  const result = scan({ path: 'card.html', content: '<style>.a { transition: all 300ms; } .b { transition: all 300ms; }</style><div class="duration-300">Read</div>', config: { all: true } });
  assert.equal(result.weakHits.filter(h => h.id === 'ui.motion.missingReducedMotion').length, 1);
});

test('uniform duration normalizes milliseconds and seconds but rejects timing exceptions', () => {
  const css = Array.from({ length: 6 }, (_, i) => `.x${i} { transition: opacity ${i % 2 ? '300ms' : '.3s'}; }`).join('\n');
  assert.equal(hits('uniformDuration', css, 'css').length, 1);
  assert.equal(hits('uniformDuration', css.slice(css.indexOf('\n') + 1), 'css').length, 0);
  assert.equal(hits('uniformDuration', css.replace('300ms', '220ms'), 'css').length, 0);
  assert.equal(hits('uniformDuration', css + '\n.panel { transition: transform .3s ease-out; }', 'css').length, 0);
  assert.equal(hits('uniformDuration', css.replace('opacity .3s;', 'opacity .3s; transition-timing-function: ease-out;'), 'css').length, 0);
  assert.equal(hits('uniformDuration', '<div class="transition-all duration-300"></div>\n'.repeat(6)).length, 1);
  assert.equal(hits('uniformDuration', '<motion.div transition={{ duration: .3 }} />\n'.repeat(6)).length, 1);
  assert.equal(hits('uniformDuration', 'const enter = { transition: { duration: .3 } };\n'.repeat(6), 'code').length, 1);
  assert.equal(hits('uniformDuration', 'gsap.to(panel, { x: 0, duration: .3 });\n'.repeat(6), 'code').length, 1);
});

test('strong static rules exempt real loading roles and reduced-motion entrances', () => {
  for (const text of ['<div class="spinner animate-pulse">Loading</div>', '<div role="progressbar" class="animate-pulse">42</div>', '<div aria-busy="true" class="animate-bounce">Fetching</div>']) assert.equal(hits('infiniteDecor', text).length, 0);
  assert.equal(hits('infiniteDecor', '<motion.h1 transition={{ repeat: Infinity }}>Read</motion.h1>').length, 1);
  assert.equal(hits('infiniteDecor', 'h1 { animation: pulse 2s infinite; }', 'css').length, 1);
  assert.equal(hits('hiddenContent', 'body { opacity: 0; animation: intro 2s; }', 'css').length, 1);
  assert.equal(hits('hiddenContent', '<motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Read</motion.h1>\nconst reduced = useReducedMotion();').length, 0);
});

test('static motion fixtures distinguish repeated decoration from purposeful feedback', () => {
  const bad = scan({ path: fixture('slop'), content: fs.readFileSync(fixture('slop'), 'utf8'), config: { all: true } });
  const ids = new Set([...bad.findings, ...bad.weakHits].map(f => f.id));
  for (const name of ['sameEntranceEverywhere', 'hoverLiftNonInteractive', 'infiniteDecor', 'transitionAll', 'missingReducedMotion']) assert.ok(ids.has(`ui.motion.${name}`), name);
  const good = scan({ path: fixture('good'), content: fs.readFileSync(fixture('good'), 'utf8'), config: { all: true } });
  assert.deepEqual([...good.findings, ...good.weakHits].filter(f => f.id.startsWith('ui.motion.')), []);
});

test('filmstrip copies decoded RGBA frames into ordered cells and pads the last row', () => {
  const frames = [10, 20, 30].map(r => encodePNG({ width: 2, height: 1, data: Buffer.from([r, 0, 0, 255, r, 1, 0, 255]) }));
  const grid = decodePNG(composeFilmstrip(frames, 2));
  assert.deepEqual([grid.width, grid.height], [4, 2]);
  assert.deepEqual([...grid.data].filter((_, i) => i % 4 === 0), [10, 10, 20, 20, 30, 30, 255, 255]);
  assert.throws(() => composeFilmstrip([]), /needs frames/);
  assert.throws(() => composeFilmstrip(frames, 0), /positive/);
  assert.throws(() => composeFilmstrip([frames[0], encodePNG({ width: 1, height: 1, data: Buffer.from([0, 0, 0, 255]) })]), /dimensions/);
});

test('motion findings group entrances and exempt loaders and short reduced feedback', () => {
  const animations = [recipe('#a'), recipe('#b'), recipe('#c'), recipe('#loader', { infinite: true, loader: true, decorative: true, entrance: false }), recipe('#press', { duration: 120, entrance: false })];
  const report = { animations, content: [{ target: 'h1', hiddenAfterLoad: 600 }], reduced: { animations: [animations[3], animations[4]] } };
  assert.deepEqual(motionFindings(report).map(f => f.id), ['ui.render.motionEntranceEverywhere']);
  report.animations.push(recipe('h1', { infinite: true, iterations: 'infinite', decorative: true, entrance: false, layoutProperties: ['width'] }));
  report.content[0].hiddenAfterLoad = 601;
  report.reduced.animations.push(animations[0]);
  assert.deepEqual(motionFindings(report).map(f => f.id), ['ui.render.motionEntranceEverywhere', 'ui.render.infiniteDecor', 'ui.render.layoutAnimation', 'ui.render.contentDelayed', 'ui.render.noReducedMotion']);
  assert.match(formatMotion({ ...report, filmstrips: ['load.png', 'scroll.png'] }).join('\n'), /CSSAnimation.*iterations infinite.*layout \(width\)/s);
});

test('motion reports why an unavailable CDP Animation domain was skipped', async () => {
  const result = await captureMotion({ send: async () => { throw new Error('Animation domain not found'); } });
  assert.match(result.skipped, /Motion was skipped.*CDP Animation.*not found/);
});

test('real motion probe captures load, scroll, hover, reduced motion and two PNG grids', { timeout: 40000 }, async t => {
  const out = browserTest(t);
  if (!out) return;
  const result = await shot({ target: fixture('slop'), motion: true, sizes: [{ width: 480, height: 360 }], out });
  if (!result.motion) { assert.match(result.notes.join(' '), /Motion was skipped/); t.skip(result.notes.join(' ')); return; }
  const ids = new Set(result.findings.map(f => f.id));
  for (const name of ['motionEntranceEverywhere', 'infiniteDecor', 'layoutAnimation', 'contentDelayed', 'noReducedMotion']) assert.ok(ids.has(`ui.render.${name}`), name);
  assert.match(result.motion.browser, /Chrome|Chromium/);
  assert.equal(result.motion.filmstrips.length, 2);
  for (const [i, file] of result.motion.filmstrips.entries()) {
    const grid = decodePNG(fs.readFileSync(file));
    assert.deepEqual([grid.width, grid.height], [1920, 1080]);
    assert.match(file, new RegExp(`-motion-${i ? 'scroll' : 'load'}\\.png$`));
  }
  assert.equal(result.motion.samples.load.length, 12);
  assert.equal(result.motion.samples.scroll.length, 12);
  for (const phase of ['load', 'scroll', 'hover']) assert.ok(result.motion.animations.some(a => a.phase === phase), phase);
  assert.ok(result.motion.animations.some(a => a.cdp?.length), 'CDP events provide source timing');
  assert.ok(result.motion.animations.some(a => a.layoutProperties.includes('width')));
  assert.ok(result.motion.reduced.animations.length > 0);
  assert.ok(result.motion.animations.every(a => a.target && Number.isFinite(a.duration) && typeof a.easing === 'string'));
});

test('real motion probe leaves purposeful motion without motion findings and respects reduce', { timeout: 40000 }, async t => {
  const out = browserTest(t);
  if (!out) return;
  const result = await shot({ target: fixture('good'), motion: true, sizes: [{ width: 480, height: 360 }], out });
  if (!result.motion) { t.skip(result.notes.join(' ')); return; }
  assert.deepEqual(result.findings.filter(f => /motionEntrance|infiniteDecor|layoutAnimation|contentDelayed|noReducedMotion/.test(f.id)), []);
  assert.ok(result.motion.animations.some(a => a.name === 'panel-in' && a.duration === 220));
  assert.ok(result.motion.animations.some(a => a.phase === 'hover' && a.duration <= 120));
  assert.deepEqual(result.motion.reduced.animations, []);
});

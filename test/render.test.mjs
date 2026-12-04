import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { findBrowser } from '../lib/browser.mjs';
import { shot, parseSizes, formatShot } from '../lib/shot.mjs';
import { decodePNG } from '../lib/png.mjs';

const cli = fileURLToPath(new URL('../bin/tells.mjs', import.meta.url));
const fixture = name => fileURLToPath(new URL(`./fixtures/render/${name}.html`, import.meta.url));
const browser = findBrowser();
const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
function temp(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tells-render-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}
function requiresBrowser(t, styles = false) {
  if (!browser) { t.skip('No Chromium browser installed'); return false; }
  if (styles && typeof WebSocket !== 'function') { t.skip('Computed styles require global WebSocket (Node >= 22)'); return false; }
  return true;
}

test('viewport sizes reject malformed, zero, excessive and ambiguous dimensions', () => {
  for (const value of ['', '390', '390X844', '0x100', '100x0', '99999x100', '390x844,']) assert.throws(() => parseSizes(value));
  assert.deepEqual(parseSizes('390x844,390x844'), [{ width: 390, height: 844 }]);
});

test('real render probe identifies visual tells and layout problems', async t => {
  if (!requiresBrowser(t, true)) return;
  const result = await shot({ target: fixture('slop'), out: temp(t), timeout: 30 });
  const ids = new Set(result.findings.map(f => f.id));
  for (const id of ['gradientText', 'eyebrow', 'purpleBlueGradient', 'emojiIcons', 'cardGrid', 'glassmorphism', 'horizontalOverflow', 'contrast', 'missingAlt']) assert.ok(ids.has(`ui.render.${id}`), id);
  assert.ok(result.findings.some(f => f.id === 'ui.render.contrast' && f.severity === 'strong'));
  assert.ok(result.findings.some(f => f.id === 'ui.render.horizontalOverflow' && f.viewport.width === 390));
  assert.ok(!result.findings.some(f => f.id === 'ui.render.horizontalOverflow' && f.viewport.width === 1440));
  assert.ok(result.report.every(r => r.hero.centered && r.hero.badgeAbove && r.hero.ctas === 2));
  for (const report of result.report) {
    assert.ok(report.fonts.some(f => f.family === 'Arial' && f.share > 0));
    assert.ok(report.colors.text.every(c => /^#[a-f0-9]{6}$/.test(c.hex)));
    assert.equal(report.repetition[0].count, 3);
    assert.ok(report.effects.boxShadow >= 3);
  }
  assert.equal(formatShot(result).split('\n').length, 12);
});

test('real render probe leaves a clean interface without findings', async t => {
  if (!requiresBrowser(t, true)) return;
  const result = await shot({ target: fixture('clean'), out: temp(t) });
  assert.deepEqual(result.findings, []);
  assert.ok(result.report.every(r => !r.hero.badgeAbove && r.gradients.count === 0));
  assert.ok(result.report.every(r => r.colors.text.some(color => color.hex === '#1a1a1a')));
});

test('shot CLI writes valid PNG files and JSON', t => {
  if (!requiresBrowser(t)) return;
  const out = temp(t);
  const result = spawnSync(process.execPath, [cli, 'shot', fixture('slop'), '--out', out, '--json'], { encoding: 'utf8', timeout: 45000 });
  assert.equal(result.status, typeof WebSocket === 'function' ? 1 : 0, result.stderr);
  const data = JSON.parse(result.stdout);
  assert.equal(data.screenshots.length, 2);
  for (const file of data.screenshots) {
    assert.deepEqual(fs.readFileSync(file).subarray(0, 8), signature);
    assert.match(path.basename(file), /^slop-(1440x900|390x844)\.png$/);
  }
});

test('shot reports styles skipped on runtimes without global WebSocket', async t => {
  if (!requiresBrowser(t)) return;
  const original = globalThis.WebSocket;
  try {
    globalThis.WebSocket = undefined;
    const result = await shot({ target: fixture('clean'), out: temp(t), sizes: parseSizes('390x844'), motion: true });
    assert.match(result.notes.join(' '), /Computed styles were skipped/);
    assert.match(result.notes.join(' '), /Motion was skipped/);
    assert.equal(result.motion, undefined);
    assert.deepEqual(fs.readFileSync(result.screenshots[0]).subarray(0, 8), signature);
    assert.deepEqual(result.report, []);
  } finally { globalThis.WebSocket = original; }
});

test('shot validates CLI usage before browser launch', () => {
  for (const args of [[], ['a', 'b'], ['a', '--timeout', '0'], ['a', '--timeout', 'NaN'], ['a', '--sizes', 'bad'], ['a', '--out']]) {
    const result = spawnSync(process.execPath, [cli, 'shot', ...args], { encoding: 'utf8' });
    assert.equal(result.status, 2, result.stderr);
  }
});

test('shot explains missing browsers with exit code 3', async () => {
  await assert.rejects(shot({ target: fixture('clean'), browser: null }), error => error.exitCode === 3 && /TELLS_BROWSER/.test(error.message));
});

test('shot times out stalled page loads and closes the browser', async t => {
  if (!requiresBrowser(t, true)) return;
  const server = http.createServer((request, response) => {
    response.writeHead(200, { 'Content-Type': 'text/html' });
    response.write('<!doctype html><h1>Waiting for the rest of this response</h1>');
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => { server.closeAllConnections(); server.close(); });
  const started = Date.now();
  await assert.rejects(shot({ target: `http://127.0.0.1:${server.address().port}`, out: temp(t), timeout: 1 }), /timed out after 1s/);
  assert.ok(Date.now() - started < 5000);
});

test('render probe flags controls under 24 px on a phone only', async t => {
  if (!requiresBrowser(t, true)) return;
  const result = await shot({ target: fixture('small-targets'), out: temp(t) });
  const small = result.findings.filter(f => f.id === 'ui.render.smallTargets');
  assert.equal(small.length, 1);
  assert.equal(small[0].viewport.width, 390);
  assert.equal(small[0].severity, 'strong');
  assert.match(small[0].message, /^3 controls/);
});

test('render probe flags main content hidden in a sideways scroller on a phone, not code', async t => {
  if (!requiresBrowser(t, true)) return;
  const result = await shot({ target: fixture('clipped-grid'), out: temp(t) });
  const clipped = result.findings.filter(f => f.id === 'ui.render.clippedScroller');
  assert.equal(clipped.length, 1);
  assert.equal(clipped[0].viewport.width, 390);
  assert.equal(clipped[0].severity, 'strong');
  assert.match(clipped[0].message, /^div\.scroll hides/);
  assert.ok(!result.findings.some(f => f.id === 'ui.render.horizontalOverflow'));
});

test('full-page capture shows sections revealed on scroll', async t => {
  if (!requiresBrowser(t)) return;
  const result = await shot({ target: fixture('scroll-reveal'), out: temp(t), sizes: parseSizes('1280x800') });
  const image = decodePNG(fs.readFileSync(result.screenshots[0]));
  const at = (x, y) => [...image.data.subarray((y * image.width + x) * 4, (y * image.width + x) * 4 + 3)];
  assert.deepEqual(at(640, 3150), [200, 30, 30]);
});

test('render probe lists prices a visitor can read, including ones rendered from data', async t => {
  if (!requiresBrowser(t)) return;
  const result = await shot({ target: fixture('prices'), out: temp(t), sizes: parseSizes('1280x800') });
  assert.deepEqual(result.report[0].prices, ['$6', '$14', '1 000 €']);
  const prices = result.findings.filter(f => f.id === 'ui.render.prices');
  assert.equal(prices.length, 1);
  assert.equal(prices[0].severity, 'strong');
  assert.match(prices[0].fix, /\[needs: real price\]/);
});

test('shot reports a script that throws, once across viewports', async t => {
  if (!requiresBrowser(t, true)) return;
  const result = await shot({ target: fixture('script-error'), out: temp(t) });
  const errors = result.findings.filter(f => f.id === 'ui.render.scriptError');
  assert.equal(errors.length, 1);
  assert.equal(errors[0].severity, 'strong');
  assert.match(errors[0].message, /Identifier 'top' has already been declared \(in the script that starts at line 6\)/);
  const clean = await shot({ target: fixture('clean'), out: temp(t) });
  assert.deepEqual(clean.scriptErrors, []);
});

test('shot flags small tracked uppercase labels repeated across the page, not links or a page with few', async t => {
  if (!requiresBrowser(t)) return;
  const result = await shot({ target: fixture('tracked-caps'), out: temp(t), sizes: parseSizes('1280x800') });
  assert.deepEqual(result.report[0].trackedCaps.map(c => c.text), ['01 / Overview', '02 / Process', '03 / Pricing', '04 / Team', '05 / Contact']);
  const caps = result.findings.filter(f => f.id === 'ui.render.trackedCaps');
  assert.equal(caps.length, 1);
  assert.equal(caps[0].severity, 'weak');
  const clean = await shot({ target: fixture('clean'), out: temp(t), sizes: parseSizes('1280x800') });
  assert.equal(clean.findings.filter(f => f.id === 'ui.render.trackedCaps').length, 0);
});

test('shot renders a page in its own language, whatever the machine locale', async t => {
  if (!requiresBrowser(t, true)) return;
  for (const name of ['locale', 'locale-es']) {
    const result = await shot({ target: fixture(name), out: temp(t), sizes: parseSizes('400x300') });
    assert.deepEqual(result.scriptErrors, [], name);
  }
});

test('render probe flags text another element paints over and controls glued together, not boxes that show nothing', async t => {
  if (!requiresBrowser(t, true)) return;
  const result = await shot({ target: fixture('covered'), out: temp(t), sizes: parseSizes('1280x800') });
  const covered = result.findings.filter(f => f.id === 'ui.render.textCovered');
  assert.deepEqual(covered.map(f => f.evidence.element), ['h1#title', 'h2#two']);
  // One of two lines covered is half the heading, not all of it.
  assert.equal(covered[1].evidence.share, 0.5);
  assert.equal(covered[1].severity, 'strong');
  assert.equal(covered[0].severity, 'strong');
  assert.equal(covered[0].evidence.coveredBy, 'div.panel');
  const crowded = result.findings.filter(f => f.id === 'ui.render.textCrowded');
  assert.equal(crowded.length, 1);
  assert.match(crowded[0].message, /"BLOQUE\.SUR" then "Horarios"/);
  // Buttons whose padded spans touch while their words sit 20 px apart are not crowded.
  assert.deepEqual(result.report[0].layout.crowdedText.map(c => c.text), ['BLOQUE.SUR']);
});

test('animations end in their final frame: content revealed by "forwards" is captured', async t => {
  if (!requiresBrowser(t, true)) return;
  const out = temp(t);
  const result = await shot({ target: fixture('reveal'), out, sizes: parseSizes('600x200') });
  const png = decodePNG(fs.readFileSync(result.screenshots[0]));
  // The headline sits in the top-left; with the animation removed it stays at opacity 0 (all white).
  let dark = 0;
  for (let y = 15; y < 45; y++) for (let x = 5; x < 180; x++) { const i = (y * png.width + x) * 4; if (png.data[i] < 128) dark++; }
  assert.ok(dark > 50, `headline not visible (${dark} dark pixels)`);
});

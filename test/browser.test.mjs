import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { findBrowser } from '../lib/browser.mjs';

function temp(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tells-discovery-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}
function binary(file) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, '', { mode: 0o755 }); return file; }

test('browser discovery honors TELLS_BROWSER before PATH and skips invalid overrides', t => {
  const dir = temp(t), override = binary(path.join(dir, 'custom-browser'));
  const first = binary(path.join(dir, 'chromium')), second = binary(path.join(dir, 'google-chrome'));
  const options = { env: { TELLS_BROWSER: override, PATH: dir }, home: dir, platform: 'linux' };
  assert.equal(findBrowser(options), override);
  options.env.TELLS_BROWSER = path.join(dir, 'missing');
  assert.equal(findBrowser(options), first);
  fs.unlinkSync(first);
  assert.equal(findBrowser(options), second);
  fs.unlinkSync(second);
  assert.equal(findBrowser(options), null);
});

test('browser discovery finds Playwright legacy and current Chromium layouts', t => {
  const home = temp(t), options = { env: { PATH: '' }, home, platform: 'linux' };
  const legacy = binary(path.join(home, '.cache/ms-playwright/chromium-100/chrome-linux/chrome'));
  assert.equal(findBrowser(options), legacy);
  fs.unlinkSync(legacy);
  const current = binary(path.join(home, '.cache/ms-playwright/chromium-200/chrome-linux64/chrome'));
  assert.equal(findBrowser(options), current);
});

test('browser discovery checks Windows installation locations', t => {
  const home = temp(t), browser = binary(path.join(home, 'Google/Chrome/Application/chrome.exe'));
  assert.equal(findBrowser({ env: { PATH: '', ProgramFiles: home }, home, platform: 'win32' }), browser);
});

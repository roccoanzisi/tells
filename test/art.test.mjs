import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { art, defaultStyle, imageModels, sheetPrompt } from '../lib/art.mjs';
import { encodePNG, decodePNG } from '../lib/png.mjs';

const cli = fileURLToPath(new URL('../bin/tells.mjs', import.meta.url));

function image(count = 1) {
  const width = 240, height = 240, data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < data.length; i += 4) data.set([255, 0, 255, 255], i);
  const columns = Math.ceil(Math.sqrt(count)), rows = Math.ceil(count / columns);
  for (let i = 0; i < count; i++) {
    const cx = Math.floor((i % columns + 0.5) * width / columns), cy = Math.floor((Math.floor(i / columns) + 0.5) * height / rows);
    for (let y = cy - 15; y < cy + 15; y++) for (let x = cx - 15; x < cx + 15; x++) data.set([20, 80 + i * 10, 100, 255], (y * width + x) * 4);
  }
  return encodePNG({ width, height, data });
}

function fixture(t, names = []) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'tells-art-test-')), bin = path.join(cwd, 'bin');
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  fs.mkdirSync(bin);
  const source = path.join(cwd, 'known.png'), record = path.join(cwd, 'calls.jsonl');
  fs.writeFileSync(source, image());
  for (const name of names) {
    const code = `#!${process.execPath}\nconst fs = require('node:fs');
const args = process.argv.slice(2);
fs.appendFileSync(process.env.TELLS_ART_RECORD, JSON.stringify({ name: ${JSON.stringify(name)}, args, cwd: process.cwd(), stdin: fs.readFileSync(0, 'utf8') }) + '\\n');
if (process.env.TELLS_ART_HANG) setInterval(() => {}, 1000);
else if (process.env.TELLS_ART_FAIL) { console.error('fixture failure'); process.exitCode = 7; }
else if (!process.env.TELLS_ART_MISSING) fs.copyFileSync(process.env.TELLS_ART_SOURCE, 'sheet.png');
`;
    fs.writeFileSync(path.join(bin, name), code, { mode: 0o755 });
    if (process.platform === 'win32') {
      fs.writeFileSync(path.join(bin, `${name}.cjs`), code);
      fs.writeFileSync(path.join(bin, `${name}.cmd`), `@echo off\r\n"${process.execPath}" "%~dp0\\${name}.cjs" %*\r\n`);
      fs.unlinkSync(path.join(bin, name));
    }
  }
  const env = { ...process.env, PATH: bin, OPENAI_API_KEY: '', GEMINI_API_KEY: '', TOGETHER_API_KEY: '', TELLS_ART_SOURCE: source, TELLS_ART_RECORD: record };
  const run = (args, extra = {}) => spawnSync(process.execPath, [cli, 'art', ...args], { cwd, env: { ...env, ...extra }, encoding: 'utf8', timeout: 10000 });
  return { cwd, source, env, run, calls: () => fs.readFileSync(record, 'utf8').trim().split('\n').map(line => JSON.parse(line)) };
}

function assertPrompt(prompt) {
  for (const value of ['pan de campo', 'medialuna', 'warm bakery illustration', '#aabbcc', '#FF00FF', 'pure flat magenta', 'no text', 'no letters', 'thick white border', '1x2 grid']) assert.ok(prompt.includes(value), value);
}

test('art codex uses an isolated workspace, closed stdin and writes raw sheet, cutouts and JSON', t => {
  const f = fixture(t, ['codex', 'agy']);
  fs.writeFileSync(f.source, image(2));
  const result = f.run(['pan de campo', 'medialuna', '--style', 'warm bakery illustration', '--palette', '#aabbcc,#123', '--json']);
  assert.equal(result.status, 0, result.stderr);
  const manifest = JSON.parse(result.stdout), [call] = f.calls();
  assert.equal(manifest.provider, 'codex');
  assert.equal(call.name, 'codex');
  assert.equal(call.stdin, '');
  assert.notEqual(call.cwd, f.cwd);
  assert.equal(fs.existsSync(call.cwd), false);
  assert.deepEqual(call.args.slice(0, 7), ['exec', '-s', 'workspace-write', '--skip-git-repo-check', '-C', call.cwd, '--']);
  assertPrompt(call.args.at(-1));
  assert.match(call.args.at(-1), /Generate it with your image generation tool and save it as sheet.png in the current directory\./);
  assert.deepEqual(manifest.files.map(item => [item.subject, item.file]), [['pan de campo', 'pan-de-campo.png'], ['medialuna', 'medialuna.png']]);
  assert.deepEqual(fs.readFileSync(path.join(f.cwd, '.tells/art/sheet-1.png')), fs.readFileSync(f.source));
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(f.cwd, '.tells/art/art.json'))), manifest);
  const cut = decodePNG(fs.readFileSync(path.join(f.cwd, '.tells/art/pan-de-campo.png')));
  assert.equal(cut.width, manifest.files[0].width);
  assert.equal(cut.data[3], 0);
});

test('art agy runs only in the fresh temp directory and prints review guidance', t => {
  const f = fixture(t, ['agy']);
  const result = f.run(['bread', '--with', 'agy', '--out', 'bakery art', '--timeout', '12']);
  assert.equal(result.status, 0, result.stderr);
  const [call] = f.calls();
  assert.equal(call.name, 'agy');
  assert.deepEqual(call.args.slice(2), ['--sandbox', '--dangerously-skip-permissions', '--print-timeout', '12s']);
  assert.equal(call.args[0], '-p');
  assert.ok(call.args[1].includes(defaultStyle));
  assert.match(call.args[1], /Save it as sheet.png in the current directory\./);
  assert.notEqual(call.cwd, f.cwd);
  assert.equal(call.stdin, '');
  assert.equal(fs.existsSync(call.cwd), false);
  assert.match(result.stdout, /Provider: agy/);
  assert.match(result.stdout, /bread.png/);
  assert.match(result.stdout, /Open the PNGs and check them before using them\./);
});

test('art splits more than nine subjects into sheets with identical style and collision-free filenames', async t => {
  const f = fixture(t), subjects = ['tórta', 'torta', 'sheet-1', 'CON', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const requests = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    requests.push(JSON.parse(options.body));
    return { ok: true, json: async () => ({ data: [{ b64_json: image(requests.length === 1 ? 9 : 1).toString('base64') }] }) };
  });
  const result = await art({ subjects, style: 'same bakery style', out: path.join(f.cwd, 'out'), env: { PATH: '', OPENAI_API_KEY: 'key' } });
  assert.equal(requests.length, 2);
  assert.match(requests[0].prompt, /3x3 grid/);
  assert.match(requests[1].prompt, /1x1 grid/);
  assert.ok(requests.every(request => request.prompt.includes('same bakery style')));
  assert.equal(result.prompt.length, 2);
  assert.equal(result.files.length, 10);
  assert.equal(new Set(result.files.map(item => item.file)).size, 10);
  assert.equal(result.files[0].file, 'torta.png');
  assert.equal(result.files[1].file, 'torta-2.png');
  assert.equal(result.files[2].file, 'sheet-1-2.png');
  assert.equal(result.files[3].file, 'sticker-con.png');
  assert.equal(fs.existsSync(path.join(f.cwd, 'out/sheet-2.png')), true);
});

test('art API providers use environment keys, model overrides and inline image data without network', async t => {
  for (const provider of ['openai', 'gemini-api', 'together']) await t.test(provider, async t => {
    const f = fixture(t), png = image(2).toString('base64'), requests = [];
    t.mock.method(globalThis, 'fetch', async (url, options) => {
      requests.push({ url, ...options, body: JSON.parse(options.body) });
      return { ok: true, json: async () => provider === 'gemini-api' ? { candidates: [{ content: { parts: [{ text: 'Done' }, { inlineData: { mimeType: 'image/png', data: png } }] } }] } : { data: [{ b64_json: png }] } };
    });
    const env = { PATH: '', OPENAI_API_KEY: 'openai-secret', GEMINI_API_KEY: 'gemini-secret', TOGETHER_API_KEY: 'together-secret' };
    const options = { subjects: ['pan de campo', 'medialuna'], style: 'warm bakery illustration', palette: '#aabbcc,#123', with: provider, out: path.join(f.cwd, 'out'), env };
    const result = await art(options), request = requests[0];
    assert.equal(result.provider, provider);
    assert.equal(result.files.length, 2);
    assert.equal(result.mismatch, undefined);
    assert.equal(request.method, 'POST');
    assert.ok(request.signal instanceof AbortSignal);
    if (provider === 'gemini-api') {
      assert.equal(request.url, `https://generativelanguage.googleapis.com/v1beta/models/${imageModels[provider]}:generateContent`);
      assert.equal(request.headers['x-goog-api-key'], 'gemini-secret');
      assert.deepEqual(request.body.generationConfig.responseModalities, ['TEXT', 'IMAGE']);
      assertPrompt(request.body.contents[0].parts[0].text);
    } else {
      assert.equal(request.url, provider === 'openai' ? 'https://api.openai.com/v1/images/generations' : 'https://api.together.xyz/v1/images/generations');
      assert.equal(request.headers.Authorization, `Bearer ${provider}-secret`);
      assert.equal(request.body.model, imageModels[provider]);
      assertPrompt(request.body.prompt);
      if (provider === 'openai') assert.equal(request.body.size, '1024x1024');
      else {
        assert.equal(request.body.width, 1024);
        assert.equal(request.body.height, 1024);
        assert.equal(request.body.response_format, 'b64_json');
        assert.equal(request.body.output_format, 'png');
      }
    }
    assert.ok(!JSON.stringify(result).includes('secret'));
    env[{ openai: 'TELLS_OPENAI_IMAGE_MODEL', 'gemini-api': 'TELLS_GEMINI_IMAGE_MODEL', together: 'TELLS_TOGETHER_IMAGE_MODEL' }[provider]] = 'custom-image-model';
    await art(options);
    if (provider === 'gemini-api') assert.match(requests[1].url, /custom-image-model:generateContent$/);
    else assert.equal(requests[1].body.model, 'custom-image-model');
  });
});

test('art picks API providers in order when CLIs are unavailable', async t => {
  const f = fixture(t), calls = [];
  t.mock.method(globalThis, 'fetch', async url => {
    calls.push(url);
    return { ok: true, json: async () => ({ data: [{ b64_json: image().toString('base64') }], candidates: [{ content: { parts: [{ inline_data: { mime_type: 'image/png', data: image().toString('base64') } }] } }] }) };
  });
  const env = { PATH: '', OPENAI_API_KEY: 'a', GEMINI_API_KEY: 'b', TOGETHER_API_KEY: 'c' };
  for (const provider of ['openai', 'gemini-api', 'together']) {
    assert.equal((await art({ subjects: ['bread'], env, out: path.join(f.cwd, provider) })).provider, provider);
    delete env[{ openai: 'OPENAI_API_KEY', 'gemini-api': 'GEMINI_API_KEY', together: 'TOGETHER_API_KEY' }[provider]];
  }
  assert.equal(calls.length, 3);
});

test('art writes actual cutouts and reports missing or surplus stickers in manifest and human output', t => {
  const f = fixture(t, ['codex']);
  let result = f.run(['bread', 'cake']);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /expected 2, found 1/);
  let manifest = JSON.parse(fs.readFileSync(path.join(f.cwd, '.tells/art/art.json')));
  assert.deepEqual(manifest.mismatch, [{ sheet: 1, expected: 2, found: 1 }]);
  assert.equal(manifest.files.length, 1);
  fs.writeFileSync(f.source, image(2));
  result = f.run(['bread', '--json']);
  assert.equal(result.status, 0, result.stderr);
  manifest = JSON.parse(result.stdout);
  assert.deepEqual(manifest.mismatch, [{ sheet: 1, expected: 1, found: 2 }]);
  assert.equal(manifest.files[1].subject, null);
  assert.equal(fs.existsSync(path.join(f.cwd, '.tells/art', manifest.files[1].file)), true);
});

test('art exits 3 with a one-line provider list when none is available or selected provider is absent', t => {
  const f = fixture(t);
  for (const args of [['bread'], ['bread', '--with', 'codex']]) {
    const result = f.run(args);
    assert.equal(result.status, 3);
    assert.equal(result.stderr.trim().split('\n').length, 1);
    for (const name of ['codex', 'agy', 'OPENAI_API_KEY', 'GEMINI_API_KEY', 'TOGETHER_API_KEY']) assert.ok(result.stderr.includes(name));
    assert.equal(fs.existsSync(path.join(f.cwd, '.tells/art')), false);
  }
});

test('art rejects bad arguments, missing PNGs, non-PNG output and times out CLIs', t => {
  const f = fixture(t, ['codex']);
  for (const args of [[], [''], ['bread', '--with', 'unknown'], ['bread', '--palette', '#oops'], ['bread', '--style', 'two\nlines'], ['bread', '--timeout', '0'], ['bread', '--timeout', 'Infinity'], ['bread', '--style'], ['bread', '--unknown']]) assert.equal(f.run(args).status, 2, args.join(' '));
  assert.match(f.run(['bread'], { TELLS_ART_MISSING: '1' }).stderr, /did not create sheet.png/);
  assert.match(f.run(['bread'], { TELLS_ART_FAIL: '1' }).stderr, /exited 7: fixture failure/);
  const timed = f.run(['bread', '--timeout', '0.2'], { TELLS_ART_HANG: '1' });
  assert.equal(timed.status, 2);
  assert.match(timed.stderr, /Timed out after 0.2s/);
  fs.writeFileSync(f.source, 'not a PNG');
  assert.match(f.run(['bread']).stderr, /Not a PNG/);
  assert.equal(fs.existsSync(path.join(f.cwd, '.tells/art/art.json')), false);
  assert.ok(f.calls().every(call => !fs.existsSync(call.cwd)));
});

test('art API failures and timeouts do not expose keys or publish output', async t => {
  const f = fixture(t), options = { subjects: ['bread'], env: { PATH: '', OPENAI_API_KEY: 'private-key' }, out: path.join(f.cwd, 'out') };
  t.mock.method(globalThis, 'fetch', async () => ({ ok: false, status: 401, json: async () => ({ error: 'private-key' }) }));
  await assert.rejects(art(options), error => /HTTP 401/.test(error.message) && !error.message.includes('private-key'));
  globalThis.fetch = async () => { throw new Error('transport private-key'); };
  await assert.rejects(art(options), error => !error.message.includes('private-key'));
  globalThis.fetch = async () => ({ ok: true, json: async () => ({ data: [] }) });
  await assert.rejects(art(options), /no inline image/);
  globalThis.fetch = async (url, { signal }) => new Promise((resolve, reject) => signal.addEventListener('abort', () => reject(new Error('aborted private-key')), { once: true }));
  await assert.rejects(art({ ...options, timeout: 0.02 }), /Timed out after 0.02s/);
  assert.equal(fs.existsSync(path.join(f.cwd, 'out')), false);
});

test('art help documents model defaults and sheet grids use the smallest fitting dimensions', () => {
  const help = spawnSync(process.execPath, [cli, '--help'], { encoding: 'utf8' });
  assert.equal(help.status, 0, help.stderr);
  assert.match(help.stdout, /tells art <subject>/);
  for (const model of Object.values(imageModels)) assert.ok(help.stdout.includes(model));
  for (const [count, grid] of [[1, '1x1'], [2, '1x2'], [3, '2x2'], [4, '2x2'], [5, '2x3'], [6, '2x3'], [7, '3x3'], [9, '3x3']]) assert.ok(sheetPrompt(Array(count).fill('bread')).includes(`${grid} grid`));
});

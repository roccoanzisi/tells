import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { findExecutable } from './executables.mjs';
import { runProcess, withoutSecrets } from './process.mjs';
import { decodePNG, encodePNG } from './png.mjs';
import { cutStickers } from './stickers.mjs';
import { writeNoFollow } from './files.mjs';

export const defaultStyle = 'warm, friendly flat illustration with soft outlines, appetizing and simple, no faces unless asked';
export const imageModels = { openai: 'gpt-image-1', 'gemini-api': 'gemini-2.5-flash-image', together: 'black-forest-labs/FLUX.2-dev' };
const apiKeys = { openai: 'OPENAI_API_KEY', 'gemini-api': 'GEMINI_API_KEY', together: 'TOGETHER_API_KEY' };
const providers = ['codex', 'agy', ...Object.keys(apiKeys)];

export function sheetPrompt(subjects, { style = defaultStyle, palette = [] } = {}) {
  const columns = Math.ceil(Math.sqrt(subjects.length)), rows = Math.ceil(subjects.length / columns);
  return `Flat digital illustration: a sheet of ${subjects.length} stickers in a ${rows}x${columns} grid, all in one consistent style. ${style}. ${palette.length ? `Palette: ${palette.join(', ')}. ` : ''}Each sticker is die-cut with a thick white border, all well separated with generous space and away from the edges, on a pure flat magenta #FF00FF background, completely uniform, no shadows on the background, no text, no letters, square format. The stickers, in reading order: ${subjects.map((subject, i) => `${i + 1}) ${subject}`).join(' ')}.`;
}

function selectProvider(preferred, env) {
  if (preferred && !providers.includes(preferred)) throw new Error(`Unknown art provider: ${preferred}`);
  const provider = (preferred ? [preferred] : providers).find(name => apiKeys[name] ? env[apiKeys[name]]?.trim() : findExecutable(name, { env }));
  if (!provider) throw Object.assign(new Error('No art provider available: codex, agy, OPENAI_API_KEY, GEMINI_API_KEY, TOGETHER_API_KEY.'), { exitCode: 3 });
  return provider;
}

async function generateAPI(provider, prompt, timeout, env) {
  let url, body;
  const headers = { 'Content-Type': 'application/json' };
  if (provider === 'gemini-api') {
    const model = env.TELLS_GEMINI_IMAGE_MODEL || imageModels[provider];
    url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    headers['x-goog-api-key'] = env.GEMINI_API_KEY;
    body = { contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseModalities: ['TEXT', 'IMAGE'] } };
  } else {
    const openai = provider === 'openai';
    url = openai ? 'https://api.openai.com/v1/images/generations' : 'https://api.together.xyz/v1/images/generations';
    headers.Authorization = `Bearer ${env[apiKeys[provider]]}`;
    body = openai
      ? { model: env.TELLS_OPENAI_IMAGE_MODEL || imageModels[provider], prompt, size: '1024x1024' }
      : { model: env.TELLS_TOGETHER_IMAGE_MODEL || imageModels[provider], prompt, width: 1024, height: 1024, response_format: 'b64_json', output_format: 'png' };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout * 1000);
  try {
    const response = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body), signal: controller.signal });
    if (!response.ok) throw new Error(`${provider} image generation failed (HTTP ${response.status})`);
    const result = await response.json();
    const inline = result.candidates?.flatMap(candidate => candidate.content?.parts || []).map(part => part.inlineData || part.inline_data).find(part => part && /^image\//.test(part.mimeType || part.mime_type));
    const base64 = provider === 'gemini-api' ? inline?.data : result.data?.[0]?.b64_json;
    if (typeof base64 !== 'string' || !base64.length) throw new Error(`${provider} returned no inline image data`);
    return Buffer.from(base64, 'base64');
  } catch (error) {
    if (controller.signal.aborted) throw new Error(`Timed out after ${timeout}s`);
    // Provider error bodies and transport errors can echo authorization credentials.
    if (!error.message.startsWith(`${provider} `)) throw new Error(`${provider} image request failed`);
    throw error;
  } finally { clearTimeout(timer); }
}

async function generateSheet(provider, prompt, timeout, env) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'tells-art-'));
  try {
    if (provider === 'codex' || provider === 'agy') {
      const args = provider === 'codex'
        ? ['exec', '-s', 'workspace-write', '--skip-git-repo-check', '-C', temp, '--', `${prompt} Generate it with your image generation tool and save it as sheet.png in the current directory.`]
        : ['-p', `${prompt} Save it as sheet.png in the current directory.`, '--sandbox', '--dangerously-skip-permissions', '--print-timeout', `${timeout}s`];
      // The fresh temporary directory is agy's only workspace; never add the project. agy approves its
      // own tools here, so it also gets a sandboxed terminal and no secrets in its environment.
      await runProcess(findExecutable(provider, { env }), args, { cwd: temp, timeout: timeout * 1000, env: provider === 'agy' ? withoutSecrets(env) : env });
      const file = path.join(temp, 'sheet.png');
      if (!fs.existsSync(file) || !fs.statSync(file).isFile()) throw new Error(`${provider} did not create sheet.png`);
      return fs.readFileSync(file);
    }
    const image = await generateAPI(provider, prompt, timeout, env);
    fs.writeFileSync(path.join(temp, 'sheet.png'), image);
    return image;
  } catch (error) {
    for (const name of Object.values(apiKeys)) if (env[name]) error.message = error.message.replaceAll(env[name], '[redacted]');
    throw error;
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
}

function slug(subject) {
  const value = subject.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 100).replace(/-$/g, '') || 'sticker';
  // Windows reserves device names even when they have a file extension.
  return /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(value) ? `sticker-${value}` : value;
}

export async function art({ subjects, style = defaultStyle, palette = [], out = '.tells/art/', with: preferred, timeout = 600, env = process.env }) {
  if (!Array.isArray(subjects) || !subjects.length || subjects.some(subject => typeof subject !== 'string' || !subject.trim())) throw new Error('Usage: tells art <subject> [<subject>...] [--style "one sentence"] [--palette "#hex,#hex,..."] [--out dir] [--with codex|agy|openai|gemini-api|together] [--json] [--timeout 600]');
  if (typeof style !== 'string' || !style.trim() || /[\r\n]/.test(style)) throw new Error('--style must be one nonempty line');
  if (typeof palette === 'string') palette = palette.split(',').map(color => color.trim());
  if (!Array.isArray(palette) || palette.some(color => !/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(color))) throw new Error('--palette must contain comma-separated hex colors');
  if (!Number.isFinite(timeout) || timeout <= 0 || timeout * 1000 > 2147483647) throw new Error('--timeout must be a positive number of seconds (at most 2147483)');
  const provider = selectProvider(preferred, env), prompts = [], files = [], mismatch = [];
  const directory = path.resolve(out), used = new Set(['art.json']);
  const sheetCount = Math.ceil(subjects.length / 9);
  for (let sheet = 1; sheet <= sheetCount; sheet++) used.add(`sheet-${sheet}.png`);
  for (let start = 0; start < subjects.length; start += 9) {
    const batch = subjects.slice(start, start + 9), sheet = start / 9 + 1, prompt = sheetPrompt(batch, { style, palette });
    prompts.push(prompt);
    const raw = await generateSheet(provider, prompt, timeout, env), rgba = decodePNG(raw);
    fs.mkdirSync(directory, { recursive: true });
    writeNoFollow(path.join(directory, `sheet-${sheet}.png`), raw);
    const stickers = cutStickers(rgba, { expected: batch.length });
    if (stickers.length !== batch.length) mismatch.push({ sheet, expected: batch.length, found: stickers.length });
    for (const [i, sticker] of stickers.entries()) {
      const subject = batch[i] ?? null, base = subject === null ? `extra-${sheet}-${i + 1}` : slug(subject);
      let file = `${base}.png`, suffix = 2;
      while (used.has(file)) file = `${base}-${suffix++}.png`;
      used.add(file);
      writeNoFollow(path.join(directory, file), encodePNG(sticker));
      files.push({ subject, file, width: sticker.width, height: sticker.height });
    }
  }
  const manifest = { provider, prompt: prompts.length === 1 ? prompts[0] : prompts, style, palette, files, ...(mismatch.length ? { mismatch } : {}) };
  writeNoFollow(path.join(directory, 'art.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  return manifest;
}

export function formatArt(result, out = '.tells/art/') {
  const prompts = Array.isArray(result.prompt) ? result.prompt : [result.prompt];
  return [`Provider: ${result.provider}`, ...prompts.map((_, i) => `Written: ${path.join(out, `sheet-${i + 1}.png`)}`), ...result.files.map(item => `Written: ${path.join(out, item.file)} (${item.width}x${item.height})`), `Written: ${path.join(out, 'art.json')}`, ...(result.mismatch || []).map(item => `Sticker count mismatch on sheet ${item.sheet}: expected ${item.expected}, found ${item.found}. Check subject assignments in art.json.`), 'Open the PNGs and check them before using them.'].join('\n');
}

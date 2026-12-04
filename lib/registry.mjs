import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { randomUUID } from 'node:crypto';
import { walkFiles, readInside } from './files.mjs';

const colorPattern = /#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{4}|[\da-f]{3})\b|\b(?:rgba?|hsla?|oklch)\([^)]*\)/gi;
const normalizeFont = font => font.replace(/["'`]/g, '').trim().replace(/[_+]/g, ' ').replace(/\s+/g, ' ');
const genericFonts = new Set(['serif', 'sans-serif', 'monospace', 'system-ui', 'inherit', 'initial', 'unset', 'var', 'ui-sans-serif', 'ui-serif', 'ui-monospace']);

export function fingerprint(cwd = process.cwd()) {
  const fonts = new Map(), colors = new Map(), radii = new Map(), properties = {};
  const addFont = font => { const value = normalizeFont(font); if (value && !genericFonts.has(value.toLowerCase()) && !value.includes('(')) fonts.set(value.toLowerCase(), value); };
  const addColors = text => { for (const match of text.matchAll(colorPattern)) { const color = match[0].toLowerCase().replace(/\s+/g, ' '); colors.set(color, (colors.get(color) || 0) + 1); } };
  for (const file of walkFiles([cwd], { root: cwd })) {
    if (!/\.(?:css|scss|sass|less|styl|html|htm|jsx|tsx|js|ts|mjs|cjs|vue|svelte|astro|json)$/i.test(file) || fs.statSync(file).size > 2_000_000 || /[/\\]\.tells[/\\]/.test(file)) continue;
    const text = fs.readFileSync(file, 'utf8');
    for (const match of text.matchAll(/font-family\s*:\s*([^;}\n]+)/gi)) match[1].split(',').forEach(addFont);
    for (const match of text.matchAll(/https?:\/\/fonts\.googleapis\.com\/[^\s"'<>`]+/gi)) {
      const url = new URL(match[0].replaceAll('&amp;', '&'));
      for (const value of url.searchParams.getAll('family')) value.split('|').forEach(f => addFont(f.split(':')[0]));
    }
    for (const match of text.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"]next\/font\/google['"]/g)) match[1].split(',').forEach(f => addFont(f.split(/\s+as\s+/)[0]));
    for (const match of text.matchAll(/fontFamily\s*:\s*\{([\s\S]*?)\}/g)) {
      for (const list of match[1].matchAll(/:\s*(\[[^\]]*\]|['"][^'"]+['"])/g)) for (const font of list[1].matchAll(/['"]([^'"]+)['"]/g)) font[1].split(',').forEach(addFont);
    }
    addColors(text);
    for (const root of text.matchAll(/:root\s*\{([^}]+)\}/g)) for (const prop of root[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);?/g)) properties[prop[1]] = prop[2].trim();
    for (const match of text.matchAll(/(?:border-radius|borderRadius)\s*:\s*['"]?([^;}\n'"]+)/gi)) { const radius = match[1].trim(); radii.set(radius, (radii.get(radius) || 0) + 1); }
  }
  let brief = '';
  brief = readInside(cwd, path.join(cwd, '.tells', 'brief.md'), 4096).split(/\r?\n/).find(s => s.trim()) || '';
  return { name: path.basename(cwd), path: path.resolve(cwd), date: new Date().toISOString(), fonts: [...fonts.values()].sort(), colors: [...colors].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([c]) => c), radii: [...radii].sort((a, b) => b[1] - a[1]).map(([r]) => r), properties, brief };
}

export function colorRGB(color) {
  if (color.startsWith('#')) {
    let hex = color.slice(1);
    if (hex.length <= 4) hex = [...hex].map(c => c + c).join('');
    return [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16));
  }
  const values = color.match(/[-+]?(?:\d*\.)?\d+%?/g);
  if (!values || values.length < 3) return null;
  if (/^rgb/i.test(color)) return values.slice(0, 3).map(v => parseFloat(v) * (v.endsWith('%') ? 2.55 : 1));
  if (/^hsl/i.test(color)) {
    const [h, s, l] = [parseFloat(values[0]) / 360, parseFloat(values[1]) / 100, parseFloat(values[2]) / 100];
    const a = s * Math.min(l, 1 - l);
    return [0, 8, 4].map(n => { const k = (n + h * 12) % 12; return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); });
  }
  if (/^oklch/i.test(color)) {
    const l = parseFloat(values[0]) / (values[0].endsWith('%') ? 100 : 1), c = parseFloat(values[1]), h = parseFloat(values[2]) * Math.PI / 180;
    const a = c * Math.cos(h), b = c * Math.sin(h);
    const ll = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [4.0767416621 * ll - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * ll + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * ll - 0.7034186147 * m + 1.707614701 * s].map(v => 255 * Math.max(0, Math.min(1, v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)));
  }
  return null;
}

export function compareFingerprint(current, previous) {
  const fonts = current.fonts.filter(f => previous.fonts.some(p => p.toLowerCase() === f.toLowerCase()));
  const used = new Set();
  const colors = [];
  for (const value of current.colors) {
    const rgb = colorRGB(value);
    if (!rgb) continue;
    const index = previous.colors.findIndex((p, i) => {
      const other = colorRGB(p);
      return !used.has(i) && other && Math.hypot(...rgb.map((c, n) => c - other[n])) < 20;
    });
    if (index !== -1) { used.add(index); colors.push([value, previous.colors[index]]); }
  }
  return { fonts, colors, similar: fonts.length >= 2 || colors.length >= 3 };
}
// One file for hooks and the CLI: CLAUDE_PLUGIN_DATA is set for hooks but not in Claude's shell,
// so a registry kept there would differ from what /tells:registry lists. TELLS_REGISTRY is for tests.
export function registryPath(env = process.env) { return env.TELLS_REGISTRY || path.join(os.homedir(), '.claude', 'tells', 'registry.json'); }
function readFile(file) {
  try {
    const value = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!Array.isArray(value)) throw new Error('Invalid tells registry: expected an array');
    return value;
  } catch (error) { if (error.code === 'ENOENT') return []; throw error; }
}
// Earlier versions kept the hooks' registry in the plugin data folder (CLAUDE_PLUGIN_DATA, under
// ~/.claude/plugins/data/tells-*). Until the shared file exists, read those too, from hooks or the
// shell, so the first write carries every earlier project over.
function legacyFiles() {
  const dirs = new Set();
  if (process.env.CLAUDE_PLUGIN_DATA) dirs.add(process.env.CLAUDE_PLUGIN_DATA);
  const data = path.join(os.homedir(), '.claude', 'plugins', 'data');
  try { for (const d of fs.readdirSync(data)) if (/^tells(?:-|$)/.test(d)) dirs.add(path.join(data, d)); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  return [...dirs].map(d => path.join(d, 'registry.json'));
}
export function readRegistry(file = registryPath()) {
  if (fs.existsSync(file) || file !== registryPath() || process.env.TELLS_REGISTRY) return readFile(file);
  const byPath = new Map();
  for (const entry of legacyFiles().flatMap(f => { try { return readFile(f); } catch { return []; } })) {
    const seen = byPath.get(entry.path);
    if (!seen || String(entry.date) > String(seen.date)) byPath.set(entry.path, entry);
  }
  return [...byPath.values()];
}
export function addRegistry(cwd = process.cwd(), file = registryPath()) {
  const current = fingerprint(cwd);
  const entries = readRegistry(file).filter(e => e.path !== current.path);
  entries.push(current);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temp = `${file}.${randomUUID()}.tmp`;
  fs.writeFileSync(temp, JSON.stringify(entries, null, 2), { mode: 0o600 });
  fs.renameSync(temp, file);
  return current;
}
export function checkRegistry(cwd = process.cwd(), file = registryPath()) {
  const current = fingerprint(cwd);
  return readRegistry(file).filter(e => e.path !== current.path).map(project => ({ project, ...compareFingerprint(current, project) })).filter(r => r.similar);
}

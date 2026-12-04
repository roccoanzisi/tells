import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { findBrowser } from './browser.mjs';
import { runProcess } from './process.mjs';
import { captureMotion, formatMotion } from './motion.mjs';
import { writeNoFollow, unlinkIfLink } from './files.mjs';

const probe = fs.readFileSync(new URL('./render-probe.js', import.meta.url), 'utf8');
// Steps down the page one screen at a time (capped for endless feeds), then returns to the top.
export const revealPass = `(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); const step = Math.max(200, Math.floor(innerHeight * 0.8)); for (let y = 0, n = 0; y < document.documentElement.scrollHeight && n < 40; y += step, n++) { scrollTo(0, y); await wait(120); } scrollTo(0, document.documentElement.scrollHeight); await wait(120); scrollTo(0, 0); await wait(250); return true; })()`;
// Jump every animation to its end instead of removing it: "opacity:0; animation: reveal .4s forwards"
// must show the revealed state, as a real browser does once the animation has run.
const freeze = `const s = document.createElement('style'); s.textContent = '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:0s!important;transition-delay:0s!important;scroll-behavior:auto!important}'; (document.head || document.documentElement).append(s);`;

export function parseSizes(value = '1440x900,390x844') {
  const sizes = value.split(',').map(size => {
    const match = /^(\d+)x(\d+)$/.exec(size);
    if (!match || Number(match[1]) < 1 || Number(match[2]) < 1 || Number(match[1]) > 16384 || Number(match[2]) > 16384) {
      throw new Error('--sizes must contain dimensions from 1 to 16384, for example 1440x900,390x844');
    }
    return { width: Number(match[1]), height: Number(match[2]) };
  });
  return [...new Map(sizes.map(size => [`${size.width}x${size.height}`, size])).values()];
}

export function renderFindings(report) {
  const findings = [];
  const add = (name, severity, message, fix, evidence) => findings.push({ id: `ui.render.${name}`, domain: 'ui', scope: 'render', severity, line: 1, col: 1, excerpt: evidence?.text || evidence?.element || '', message, fix, ...(evidence ? { evidence } : {}) });
  if (report.layout.horizontalOverflow) add('horizontalOverflow', 'strong', `Horizontal overflow at ${report.viewport.width}px (${report.layout.scrollWidth}px content).`, 'Make the layout fit this viewport.');
  for (const item of report.layout.contrast) add('contrast', item.ratio < 3 ? 'strong' : 'weak', `Text contrast is ${item.ratio.toFixed(2)}:1; requires ${item.threshold}:1.`, 'Adjust the text or background color.', item);
  // A phone screen that scrolls for many viewports usually shows secondary content that should be collapsed.
  // Apps (several form controls) should keep the main screen short; pages may run longer.
  const screensAllowed = report.layout.formControls >= 3 ? 2 : 4;
  if (report.viewport.width < 600 && report.layout.scrollHeight > report.viewport.height * screensAllowed) add('longMobilePage', 'weak', `At ${report.viewport.width}px the page is ${(report.layout.scrollHeight / report.viewport.height).toFixed(1)} screens long.`, 'Keep the main task in view; collapse secondary settings, long lists and configuration until asked for.');
  // Small controls matter on a phone, where the finger is the pointer.
  for (const c of report.layout.clippedScrollers || []) {
    if ((report.size?.width ?? report.viewport.width) >= 600) continue;
    add('clippedScroller', c.hiddenShare >= 0.2 && c.columns < 9 ? 'strong' : 'weak', `${c.element} hides ${Math.round(c.hiddenShare * 100)}% of its content sideways at ${report.size?.width ?? report.viewport.width}px (${c.scrollWidth}px in ${c.clientWidth}px).`, 'Fit it to the phone (fewer columns, stack the rows, wrap): the main content must not sit off screen in a sideways scroller.', c);
  }
  // Text hidden whole is often hidden on purpose (stacked carousel slides); a defect usually shows part of it.
  for (const c of report.layout.coveredText || []) add('textCovered', c.share < 1 && (c.heading || c.share >= 0.25) ? 'strong' : 'weak', `"${c.text}" (${c.element}) is ${Math.round(c.share * 100)}% covered by ${c.coveredBy} at ${report.size?.width ?? report.viewport.width}px.`, 'Keep text inside its own column: size the heading to fit (clamp, fewer letters per line) or move the element that sits on top of it.', c);
  const crowded = report.layout.crowdedText || [];
  if (crowded.length) add('textCrowded', 'strong', `${crowded.length === 1 ? 'Two controls run' : `${crowded.length} pairs of controls run`} into each other at ${report.size?.width ?? report.viewport.width}px: ${crowded.slice(0, 3).map(c => `"${c.text}" then "${c.next}" (${c.gap} px apart)`).join('; ')}.`, 'Leave clear space between them, or move the second to a menu at this width.', crowded[0]);
  const prices = report.prices || [];
  if (prices.length) add('prices', prices.length >= 2 ? 'strong' : 'weak', `Prices on screen: ${prices.join(', ')}. Each must come from the user or their material; a price they did not give is invented.`, 'Keep only prices the user gave. Remove any other, or where the page cannot work without it, show [needs: real price]; ask for it in your reply.', { text: prices.join(', ') });
  const small = report.layout.smallTargets || [];
  const phone = (report.size?.width ?? report.viewport.width) < 600;
  if (phone && small.length) add('smallTargets', small.length >= 3 ? 'strong' : 'weak', `${small.length} controls are smaller than 24 px at ${report.size?.width ?? report.viewport.width}px (${small.slice(0, 3).map(t => `${t.text || t.element} ${t.width}x${t.height}`).join(', ')}).`, 'Give every control at least 24 px, and primary ones about 44 px, on a phone.', small[0]);
  for (const item of report.layout.imagesWithoutAlt) add('missingAlt', 'weak', 'Image has no alt attribute.', 'Describe the image, or use empty alt for decoration.', item);
  if (report.gradients.text) add('gradientText', 'weak', `${report.gradients.text} elements use gradient text.`, 'Use typography and project-specific content to establish emphasis.');
  if (report.gradients.purpleBlueDominant) add('purpleBlueGradient', 'weak', 'Purple or blue dominates the gradient palette.', 'Choose colors grounded in the project.');
  // One on every section is how templates label; human sites rarely set more than a few (16 of 17 had none).
  const caps = report.trackedCaps || [];
  if (caps.length >= 5) add('trackedCaps', 'weak', `${caps.length} small tracked uppercase labels (${[...new Set(caps.map(c => c.text))].slice(0, 4).map(text => `"${text}"`).join(', ')}): a label on every section is the template's way of marking them.`, 'Keep only labels that tell the reader something the heading does not, in the text\'s own case; drop the rest.', caps[0]);
  for (const item of report.labels) add('eyebrow', 'info', 'Small tracked uppercase label above a heading.', 'Make this label carry information or remove it.', item);
  for (const item of report.repetition) add('cardGrid', 'info', `${item.count} sibling cards share classes and dimensions.`, 'Let the content determine grouping and size.', item);
  if (report.emojiIcons.length) add('emojiIcons', 'info', `${report.emojiIcons.length} elements use emoji as icons.`, 'Choose visual material specific to the content.');
  if (report.effects.backdropFilter) add('glassmorphism', 'info', `${report.effects.backdropFilter} elements use backdrop filters.`, 'Use surfaces that support the information hierarchy.');
  return findings;
}

export function scriptErrorFindings(errors) {
  if (!errors.length) return [];
  return [{ id: 'ui.render.scriptError', domain: 'ui', scope: 'render', severity: 'strong', line: 1, col: 1, excerpt: errors[0], message: `The page throws ${errors.length === 1 ? 'an error' : `${errors.length} errors`}: ${errors.slice(0, 3).join('; ')}. Everything that script should do after the error (content it renders, handlers, reveal on scroll) is missing.`, fix: 'Fix the error and shoot again; a top-level let, const or class named top, location, document or window collides with the browser\'s own and stops the whole script.', evidence: { errors } }];
}

class CDP {
  constructor(url) {
    this.socket = new WebSocket(url);
    this.pending = new Map();
    this.events = new Set();
    this.listeners = new Set();
    this.id = 0;
    this.socket.addEventListener('message', event => {
      const data = JSON.parse(event.data);
      if (!data.id) {
        for (const entry of this.listeners) if (entry.method === data.method && entry.sessionId === data.sessionId) entry.listener(data.params);
        for (const entry of this.events) {
          if (entry.method === data.method && entry.sessionId === data.sessionId) {
            this.events.delete(entry);
            entry.resolve(data.params);
          }
        }
        return;
      }
      const entry = this.pending.get(data.id);
      if (!entry) return;
      this.pending.delete(data.id);
      if (data.error) entry.reject(new Error(data.error.message));
      else entry.resolve(data.result);
    });
    const fail = () => this.abort(new Error('Browser DevTools connection closed'));
    this.socket.addEventListener('close', fail);
    this.socket.addEventListener('error', fail);
  }
  async open() {
    await new Promise((resolve, reject) => {
      this.socket.addEventListener('open', resolve, { once: true });
      this.socket.addEventListener('error', () => reject(new Error('Could not connect to browser DevTools')), { once: true });
    });
  }
  send(method, params = {}, sessionId) {
    return new Promise((resolve, reject) => {
      const id = ++this.id;
      this.pending.set(id, { resolve, reject });
      this.socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
  }
  waitFor(method, sessionId) {
    return new Promise((resolve, reject) => this.events.add({ method, sessionId, resolve, reject }));
  }
  on(method, sessionId, listener) {
    const entry = { method, sessionId, listener };
    this.listeners.add(entry);
    return () => this.listeners.delete(entry);
  }
  abort(error) {
    for (const entry of this.pending.values()) entry.reject(error);
    this.pending.clear();
    for (const entry of this.events) entry.reject(error);
    this.events.clear();
    this.listeners.clear();
  }
  close() { this.abort(new Error('Browser session ended')); this.socket.close(); }
}

export async function pageLang(url, { timeout = 5000 } = {}) {
  let html = '';
  try {
    if (url.startsWith('file:')) {
      const fd = fs.openSync(new URL(url), 'r'), buf = Buffer.alloc(65536);
      try { html = buf.subarray(0, fs.readSync(fd, buf, 0, buf.length, 0)).toString('utf8'); } finally { fs.closeSync(fd); }
    } else {
      // Read only until the <html> tag: a page that streams slowly must not hold up the shot.
      const response = await fetch(url, { signal: AbortSignal.timeout(timeout) }), reader = response.body.getReader(), decoder = new TextDecoder();
      try {
        while (html.length < 65536 && !/<html\b[^>]*>/i.test(html)) {
          const { done, value } = await reader.read();
          if (done) break;
          html += decoder.decode(value, { stream: true });
        }
      } finally { reader.cancel().catch(() => {}); }
    }
  } catch { if (!/<html\b[^>]*>/i.test(html)) return null; }
  const m = /<html\b[^>]*?\slang\s*=\s*["']?([a-z]{2,3}(?:-[a-z0-9]{2,8})*)/i.exec(html);
  return m ? m[1] : null;
}

export async function shot({ target, out = '.tells/shots', sizes = parseSizes(), timeout = 30, browser = findBrowser(), motion = false }) {
  if (!browser) throw Object.assign(new Error(`No Chromium browser found; install Chrome/Chromium or set TELLS_BROWSER.${motion ? ' Motion was skipped: no browser/CDP.' : ''}`), { exitCode: 3 });
  const url = /^(https?|file):\/\//i.test(target) ? new URL(target).href : pathToFileURL(path.resolve(target)).href;
  if (url.startsWith('file:')) fs.accessSync(new URL(url));
  const stem = decodeURIComponent(new URL(url).pathname.split('/').filter(Boolean).at(-1) || new URL(url).hostname || 'page').replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '-') || 'page';
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'tells-browser-'));
  const output = { url, screenshots: [], report: [], findings: [], notes: [] };
  let child, cdp, timer;
  const launchArgs = ['--headless', '--disable-gpu', '--no-first-run', '--no-default-browser-check', `--user-data-dir=${profile}`, '--hide-scrollbars'];
  // Render in the page's own language: otherwise dates, numbers and native controls (the file
  // picker's button) follow the machine's locale and an English page shows Spanish dates.
  const lang = await pageLang(url, { timeout: Math.min(3000, timeout * 500) });
  const browserEnv = lang ? { ...process.env, LANGUAGE: lang.replace('-', '_'), LC_ALL: '', LC_MESSAGES: '' } : process.env;
  if (lang) launchArgs.push(`--lang=${lang}`, `--accept-lang=${lang}`);
  try {
    fs.mkdirSync(out, { recursive: true });
    if (Number(process.versions.node.split('.')[0]) < 22 || typeof WebSocket !== 'function') {
      output.notes.push('Computed styles were skipped: global WebSocket requires Node >= 22. CLI screenshots only.');
      if (motion) output.notes.push('Motion was skipped: Node >= 22 and a CDP connection are required.');
      for (const { width, height } of sizes) {
        const file = path.resolve(out, `${stem}-${width}x${height}.png`);
        unlinkIfLink(file);
        await runProcess(browser, [...launchArgs, `--screenshot=${file}`, `--window-size=${width},${height}`, '--timeout=' + timeout * 1000, '--virtual-time-budget=500', url], { timeout: timeout * 1000, env: browserEnv });
        fs.accessSync(file);
        output.screenshots.push(file);
      }
      return output;
    }
    const work = async () => {
      child = spawn(browser, [...launchArgs, '--remote-debugging-port=0', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true, env: browserEnv });
      const endpoint = await new Promise((resolve, reject) => {
        let stderr = '';
        child.stderr.on('data', data => {
          stderr = (stderr + data).slice(-16384);
          const match = /DevTools listening on (ws:\/\/\S+)/.exec(stderr);
          if (match) resolve(match[1]);
        });
        child.once('error', reject);
        child.once('exit', code => reject(new Error(`Browser exited ${code}: ${stderr.trim()}`)));
      });
      cdp = new CDP(endpoint);
      await cdp.open();
      const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
      const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
      const send = (method, params) => cdp.send(method, params, sessionId);
      await send('Page.enable');
      if (motion) {
        const captured = await captureMotion({ send, cdp, sessionId, url, out, stem });
        if (captured.skipped) output.notes.push(captured.skipped);
        else {
          output.motion = captured.report;
          output.findings.push(...captured.findings);
        }
      }
      // A script that throws stops everything after it (rendered content, handlers, reveal on
      // scroll); the page then looks empty or dead, and only the console says why.
      const errors = new Map();
      cdp.on('Runtime.exceptionThrown', sessionId, ({ exceptionDetails: d }) => {
        const text = (d.exception?.description || d.text || 'Uncaught error').split('\n')[0];
        // A syntax error is reported at the start of its script, not at the offending line.
        const line = d.lineNumber + 1, key = `${text} (${/^SyntaxError/.test(text) ? `in the script that starts at line ${line}` : `line ${line}`})`;
        errors.set(key, (errors.get(key) || 0) + 1);
      });
      await send('Runtime.enable');
      await send('Page.addScriptToEvaluateOnNewDocument', { source: `document.addEventListener('DOMContentLoaded', () => { ${freeze} }, {once:true});` });
      for (const { width, height } of sizes) {
        await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
        const loaded = cdp.waitFor('Page.loadEventFired', sessionId);
        // The navigation command and event can arrive in either order.
        loaded.catch(() => {});
        const navigation = await send('Page.navigate', { url });
        if (navigation.errorText) throw new Error(`Navigation failed: ${navigation.errorText}`);
        if (navigation.loaderId) await loaded;
        const settled = await send('Runtime.evaluate', { expression: `(async () => { await document.fonts.ready; ${freeze} scrollTo(0, 0); await new Promise(r => setTimeout(r, 500)); return true; })()`, awaitPromise: true, returnByValue: true });
        if (settled.exceptionDetails) throw new Error('Could not settle the rendered page');
        // Scroll-revealed sections (IntersectionObserver adding a class) stay invisible in a
        // full-page capture unless each part of the page has been in the viewport once.
        const revealed = await send('Runtime.evaluate', { expression: revealPass, awaitPromise: true, returnByValue: true });
        if (revealed.exceptionDetails) throw new Error('Could not scroll through the rendered page');
        const measured = await send('Runtime.evaluate', { expression: probe, returnByValue: true });
        if (measured.exceptionDetails) throw new Error(`Render probe failed: ${measured.exceptionDetails.exception?.description || measured.exceptionDetails.text}`);
        const report = { size: { width, height }, ...measured.result.value };
        output.report.push(report);
        output.findings.push(...renderFindings(report).map(finding => ({ ...finding, viewport: { width, height } })));
        const { cssContentSize } = await send('Page.getLayoutMetrics');
        const capture = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: Math.ceil(cssContentSize.width), height: Math.ceil(cssContentSize.height), scale: 1 } });
        const file = path.resolve(out, `${stem}-${width}x${height}.png`);
        writeNoFollow(file, Buffer.from(capture.data, 'base64'));
        output.screenshots.push(file);
      }
      output.scriptErrors = [...errors.keys()];
      if (errors.size) output.findings.push(...scriptErrorFindings(output.scriptErrors));
      return output;
    };
    return await Promise.race([work(), new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`Browser timed out after ${timeout}s`)), timeout * 1000); })]);
  } finally {
    clearTimeout(timer);
    cdp?.close();
    if (child && child.exitCode === null && child.signalCode === null) {
      // Chromium descendants can inherit stderr; do not wait for all those pipes to close.
      const exited = once(child, 'exit').catch(() => {});
      child.kill('SIGKILL');
      child.stderr.destroy();
      await exited;
    }
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
}

export function formatShot(output) {
  const fonts = [...new Map(output.report.flatMap(report => report.fonts).map(font => [font.family, font])).values()];
  const palette = [...new Set(output.report.flatMap(report => [...report.colors.text, ...report.colors.background]).map(color => color.hex))].slice(0, 8);
  const strong = output.findings.filter(f => f.severity === 'strong');
  const top = [...strong, ...output.findings].filter((finding, index, list) => list.findIndex(item => item.id === finding.id) === index).slice(0, 5);
  const summary = [
    `Viewports: ${output.report.map(r => `${r.size.width}x${r.size.height}`).join(', ') || 'CLI capture'}`,
    `Fonts: ${fonts.map(f => `${f.family} ${f.share}%`).join(', ') || 'skipped'}`,
    `Palette: ${palette.join(', ') || 'skipped'}`,
    `Findings: ${strong.length} strong, ${output.findings.length - strong.length} weak`,
    `Hero: ${output.report.map(r => `${r.size.width}px ${r.hero.centered ? 'centered' : 'uncentered'}, badge ${r.hero.badgeAbove ? 'yes' : 'no'}, ${r.hero.ctas} CTAs`).join('; ') || 'skipped'}`,
    ...(top.length ? top.slice(0, 5).map(f => `${f.id}: ${f.message}`) : ['No render findings.'])
  ];
  const motion = output.motion ? formatMotion(output.motion) : [];
  const motionFindings = output.findings.filter(f => /^ui\.render\.(?:motionEntranceEverywhere|infiniteDecor|layoutAnimation|contentDelayed|noReducedMotion)$/.test(f.id) && !top.includes(f));
  return [...output.screenshots, ...summary, ...motionFindings.map(f => `${f.id}: ${f.message}`), ...motion, ...output.notes].join('\n');
}

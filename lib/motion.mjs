import fs from 'node:fs';
import path from 'node:path';
import { decodePNG, encodePNG } from './png.mjs';
import { writeNoFollow } from './files.mjs';

const script = fs.readFileSync(new URL('./motion-probe.js', import.meta.url), 'utf8');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

export function composeFilmstrip(frames, columns = 4) {
  if (!frames.length || !Number.isInteger(columns) || columns < 1) throw new Error('A filmstrip needs frames and a positive column count');
  const decoded = frames.map(frame => decodePNG(frame));
  const { width: cellWidth, height: cellHeight } = decoded[0];
  if (decoded.some(f => f.width !== cellWidth || f.height !== cellHeight)) throw new Error('Filmstrip frame dimensions must agree');
  columns = Math.min(columns, frames.length);
  const width = cellWidth * columns, height = cellHeight * Math.ceil(frames.length / columns);
  if (width * height > 64 * 1024 * 1024) throw new Error('Filmstrip is too large');
  const data = Buffer.alloc(width * height * 4, 255);
  decoded.forEach((frame, i) => {
    const x = i % columns * cellWidth, y = Math.floor(i / columns) * cellHeight;
    for (let row = 0; row < cellHeight; row++) data.set(frame.data.subarray(row * cellWidth * 4, (row + 1) * cellWidth * 4), ((y + row) * width + x) * 4);
  });
  return encodePNG({ width, height, data });
}

export function motionFindings(report) {
  const findings = [];
  const add = (name, severity, message, fix, evidence) => findings.push({ id: `ui.render.${name}`, domain: 'ui', scope: 'render', severity, line: 1, col: 1, excerpt: evidence?.target || '', message, fix, evidence });
  const groups = new Map();
  for (const animation of report.animations) {
    if (animation.entrance) {
      const key = `${animation.recipe}:${animation.duration}:${animation.delay}:${animation.easing}`;
      if (!groups.has(key)) groups.set(key, new Map());
      groups.get(key).set(animation.target, animation);
    }
  }
  for (const group of groups.values()) if (group.size >= 3) add('motionEntranceEverywhere', 'weak', `${group.size} elements share an entrance animation.`, 'Keep reading content visible and animate only changes that explain a relationship.', { target: [...group.keys()].join(', '), count: group.size });
  const decor = report.animations.filter(a => a.infinite && a.decorative && !a.loader);
  if (decor.length) add('infiniteDecor', 'strong', `${new Set(decor.map(a => a.target)).size} text or content surfaces animate indefinitely.`, 'Keep reading surfaces still; end motion when its cause ends.', { target: [...new Set(decor.map(a => a.target))].join(', ') });
  const layout = report.animations.filter(a => a.layoutProperties.length);
  if (layout.length) add('layoutAnimation', 'weak', `${layout.length} animations change layout properties.`, 'Prefer transform/opacity when appropriate; verify geometry changes do not disturb reading.', { target: [...new Set(layout.map(a => a.target))].join(', '), properties: [...new Set(layout.flatMap(a => a.layoutProperties))] });
  for (const item of report.content.filter(c => c.hiddenAfterLoad > 600)) add('contentDelayed', 'strong', `Reading content remained invisible for ${Math.round(item.hiddenAfterLoad)}ms after load.`, 'Render useful content immediately and keep entrances on secondary material.', item);
  // Compare actual matching recipes. A short press or a real progress indicator may remain useful in reduce.
  const unwanted = report.reduced.animations.filter(a => !a.loader && (a.infinite || a.duration > 150) && report.animations.some(normal => normal.target === a.target && normal.name === a.name && normal.duration === a.duration && normal.recipe === a.recipe));
  if (unwanted.length) add('noReducedMotion', 'weak', `${unwanted.length} nonessential animations still run unchanged with reduced motion.`, 'Adapt motion to the system preference and verify all content remains visible and usable.', { target: [...new Set(unwanted.map(a => a.target))].join(', ') });
  return findings;
}

export async function captureMotion({ send, cdp, sessionId, url, out, stem }) {
  try { await send('Animation.enable'); }
  catch (error) { return { skipped: `Motion was skipped: CDP Animation is unavailable (${error.message}).` }; }
  const { identifier } = await send('Page.addScriptToEvaluateOnNewDocument', { source: script });
  const animations = [], pending = new Set();
  let phase = 'load', reduced = false, active = false;
  const navigated = cdp.on('Page.frameNavigated', sessionId, ({ frame }) => {
    if (!frame.parentId) active = true;
  });
  const unsubscribe = cdp.on('Animation.animationStarted', sessionId, ({ animation }) => {
    if (!active) return;
    const entry = { ...animation, phase, reduced };
    animations.push(entry);
    // Resolve immediately: short-lived transitions can disappear before a later inventory.
    const task = (async () => {
      try {
        const { remoteObject } = await send('Animation.resolveAnimation', { animationId: animation.id });
        try {
          const result = await send('Runtime.callFunctionOn', { objectId: remoteObject.objectId, functionDeclaration: 'function() { return globalThis.__tellsMotion?.describe(this); }', returnByValue: true });
          if (result.result?.value) entry.detail = result.result.value;
        } finally { if (remoteObject.objectId) await send('Runtime.releaseObject', { objectId: remoteObject.objectId }); }
      } catch { /* A transition may be canceled before its remote object is resolved. */ }
      if (!entry.detail && animation.source?.backendNodeId) {
        const { object } = await send('DOM.resolveNode', { backendNodeId: animation.source.backendNodeId });
        try {
          const result = await send('Runtime.callFunctionOn', {
            objectId: object.objectId,
            functionDeclaration: 'function(name) { const probe = globalThis.__tellsMotion; const animation = this.getAnimations().find(a => (a.animationName || a.transitionProperty || a.id) === name); return {target: probe.selector(this), detail: animation ? probe.describe(animation) : null}; }',
            arguments: [{ value: animation.name }], returnByValue: true
          });
          entry.target = result.result?.value?.target;
          entry.detail = result.result?.value?.detail;
        } finally { if (object.objectId) await send('Runtime.releaseObject', { objectId: object.objectId }); }
      }
    })();
    pending.add(task);
    task.catch(() => {}).finally(() => pending.delete(task));
  });
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(`Motion probe failed: ${result.exceptionDetails.exception?.description || result.exceptionDetails.text}`);
    return result.result?.value;
  };
  const navigate = async () => {
    const loaded = cdp.waitFor('Page.loadEventFired', sessionId);
    loaded.catch(() => {});
    const navigation = await send('Page.navigate', { url });
    if (navigation.errorText) throw new Error(`Navigation failed: ${navigation.errorText}`);
    if (navigation.loaderId) await loaded;
  };
  const frames = async (scroll, capture) => {
    const images = [], samples = [], started = Date.now();
    const distance = scroll ? await evaluate('Math.max(0, document.documentElement.scrollHeight - innerHeight)') : 0;
    for (let i = 0; i < 12; i++) {
      await sleep(Math.max(0, started + i * (1500 / 11) - Date.now()));
      if (scroll) await evaluate(`scrollTo({top:${Math.round(distance * i / 11)},behavior:'instant'})`);
      samples.push(await evaluate('globalThis.__tellsMotion.snapshot()'));
      if (capture) {
        const image = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
        images.push(Buffer.from(image.data, 'base64'));
      }
    }
    return { images, samples };
  };
  const hover = async () => {
    phase = 'hover';
    await evaluate('globalThis.__tellsMotion.setPhase("hover"); scrollTo({top:0,behavior:"instant"})');
    const count = await evaluate('Math.min(4, document.querySelectorAll("a[href],button,input,[role=button]").length)');
    for (let i = 0; i < count; i++) {
      const point = await evaluate(`(() => { const el = document.querySelectorAll('a[href],button,input,[role=button]')[${i}]; el.scrollIntoView({block:'center',behavior:'instant'}); const r = el.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...point });
      await sleep(160);
      await evaluate('globalThis.__tellsMotion.snapshot()');
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 0, y: 0 });
      // Flush the return transition before switching documents or reduced-motion runs.
      await sleep(60);
      await evaluate('globalThis.__tellsMotion.snapshot()');
    }
  };
  try {
    const version = await cdp.send('Browser.getVersion');
    await send('Emulation.setDeviceMetricsOverride', { width: 480, height: 360, deviceScaleFactor: 1, mobile: false });
    const runs = [];
    const filmstrips = [];
    for (const reduce of [false, true]) {
      active = false;
      reduced = reduce;
      phase = 'load';
      await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduce ? 'reduce' : 'no-preference' }] });
      await navigate();
      const load = await frames(false, !reduce);
      phase = 'scroll';
      await evaluate('globalThis.__tellsMotion.setPhase("scroll")');
      const scroll = await frames(true, !reduce);
      await hover();
      const snapshot = await evaluate('globalThis.__tellsMotion.snapshot()');
      await evaluate('globalThis.__tellsMotion.stop()');
      await Promise.allSettled([...pending]);
      // Merge CDP events with the sampled WAAPI inventory, retaining CDP source timing for every event.
      const events = animations.filter(a => a.reduced === reduce);
      const inventory = [...snapshot.animations];
      for (const event of events) {
        const detail = event.detail;
        const target = detail?.target || event.target;
        const match = target && inventory.find(a => a.target === target && a.name === (detail?.name || event.name) && a.phase === event.phase && a.duration === (detail?.duration ?? event.source?.duration));
        const metadata = { id: event.id, name: event.name, type: event.type, duration: event.source?.duration, delay: event.source?.delay, easing: event.source?.easing, iterations: event.source?.iterations === 0 ? 'infinite' : event.source?.iterations };
        if (match) { match.cdp ||= []; match.cdp.push(metadata); }
        else if (detail) inventory.push({ ...detail, phase: event.phase, cdp: [metadata] });
        else inventory.push({ name: event.name, type: event.type, target: target || '(detached target)', duration: event.source?.duration || 0, delay: event.source?.delay || 0, easing: event.source?.easing || 'linear', iterations: event.source?.iterations === 0 ? 'infinite' : event.source?.iterations, infinite: event.source?.iterations === 0, properties: [], layoutProperties: [], decorative: false, loader: false, phase: event.phase, cdp: [metadata] });
      }
      runs.push({ ...snapshot, animations: inventory, events: events.length, samples: { load: load.samples.map(s => s.elapsed), scroll: scroll.samples.map(s => s.elapsed) } });
      if (!reduce) for (const [name, sequence] of [['load', load], ['scroll', scroll]]) {
        const file = path.resolve(out, `${stem}-motion-${name}.png`);
        writeNoFollow(file, composeFilmstrip(sequence.images));
        filmstrips.push(file);
      }
    }
    const report = { browser: version.product, viewport: { width: 480, height: 360 }, ...runs[0], reduced: runs[1], filmstrips };
    return { report, findings: motionFindings(report) };
  } finally {
    unsubscribe();
    navigated();
    await send('Page.removeScriptToEvaluateOnNewDocument', { identifier });
    await send('Emulation.setEmulatedMedia', { features: [] });
    await send('Animation.disable');
  }
}

export function formatMotion(report) {
  const counts = new Map();
  for (const a of report.animations) counts.set(a.type, (counts.get(a.type) || 0) + 1);
  const longest = [...report.animations].sort((a, b) => b.duration - a.duration).slice(0, 3);
  const easings = [...new Set(report.animations.flatMap(a => [a.easing, ...(a.keyframeEasings || [])]))];
  return [
    `Motion: ${report.animations.length} animations (${[...counts].map(([kind, count]) => `${kind} ${count}`).join(', ') || 'none'}); ${report.animations.filter(a => a.infinite).length} infinite`,
    `Longest: ${longest.map(a => `${a.name} ${Math.round(a.duration)}ms on ${a.target}`).join('; ') || 'none'}`,
    `Easings: ${easings.join(', ') || 'none'}`,
    ...report.animations.map(a => `  [${a.phase}] ${a.type} ${a.name} → ${a.target}: ${Math.round(a.duration)}ms, delay ${Math.round(a.delay)}ms, ${a.easing}, iterations ${a.iterations}, ${a.layoutProperties.length ? `layout (${a.layoutProperties.join(', ')})` : a.compositedOnly ? 'transform/opacity' : a.properties.join(', ') || 'properties unresolved'}`),
    ...report.filmstrips
  ];
}

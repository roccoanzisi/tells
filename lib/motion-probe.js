(() => {
  const records = new Map(), content = new Map();
  let serial = 0, phase = 'load', loadedAt = null, stopped = false;
  const ids = new WeakMap();
  const selector = el => {
    if (!el) return '(unknown)';
    if (el.id) return `#${CSS.escape(el.id)}`.slice(0, 100);
    const parts = [];
    for (let node = el; node && parts.length < 5; node = node.parentElement) {
      const siblings = [...(node.parentElement?.children || [])].filter(n => n.tagName === node.tagName);
      parts.unshift(`${node.tagName.toLowerCase()}${siblings.length > 1 ? `:nth-of-type(${siblings.indexOf(node) + 1})` : ''}`);
      if (document.querySelectorAll(parts.join('>')).length === 1) break;
    }
    return parts.join('>').slice(0, 100);
  };
  const describe = animation => {
    const effect = animation.effect, el = effect?.target;
    if (!el || !effect.getKeyframes) return null;
    const timing = effect.getTiming(), computed = effect.getComputedTiming(), frames = effect.getKeyframes();
    const properties = [...new Set(frames.flatMap(f => Object.keys(f)))].filter(p => !['offset', 'computedOffset', 'easing', 'composite'].includes(p));
    const layout = properties.filter(p => /^(?:width|height|top|left|right|bottom|margin(?:[A-Z-]|$)|padding(?:[A-Z-]|$)|maxHeight|minHeight|maxWidth|minWidth)/.test(p));
    const name = animation.animationName || animation.transitionProperty || animation.id || '(script)';
    const kind = animation.constructor.name === 'CSSTransition' ? 'CSSTransition' : animation.constructor.name === 'CSSAnimation' ? 'CSSAnimation' : 'WebAnimation';
    const marker = `${name} ${el.id} ${el.className?.baseVal ?? el.className} ${el.getAttribute('aria-label') || ''}`;
    const loader = !!el.closest('[aria-busy="true"], [role="progressbar"], [role="status"]') || /loader|loading|spinner|progress|skeleton|busy|pending|clock|timer/i.test(marker);
    const interactive = !!el.closest('a,button,input,label,select,textarea,[role="button"]');
    const infinite = timing.iterations === Infinity;
    const entrance = !infinite && frames.some(f => f.opacity !== undefined && Number(f.opacity) <= .05) && frames.some(f => Number(f.opacity) >= .9);
    const recipe = JSON.stringify(frames.map(f => Object.fromEntries(Object.entries(f).filter(([key]) => key !== 'computedOffset').sort(([a], [b]) => a.localeCompare(b)))));
    const keyframeEasings = [...new Set(frames.map(f => f.easing))];
    const easing = timing.easing === 'linear' && keyframeEasings.length === 1 ? keyframeEasings[0] : timing.easing;
    return {
      name, type: kind, target: selector(el), duration: Number(computed.duration) || 0,
      delay: timing.delay, easing, timingEasing: timing.easing, keyframeEasings,
      iterations: infinite ? 'infinite' : timing.iterations, infinite, properties, layoutProperties: layout,
      compositedOnly: properties.length > 0 && properties.every(p => ['transform', 'opacity', 'translate', 'scale', 'rotate'].includes(p)),
      loader, decorative: !loader && !interactive && /^(?:H[1-6]|P|SPAN|DIV|MAIN|SECTION|ARTICLE|BODY)$/.test(el.tagName) && !!el.textContent.trim(),
      entrance, recipe, text: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 80), phase
    };
  };
  const invisible = el => {
    for (let node = el; node; node = node.parentElement) {
      const s = getComputedStyle(node);
      if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) <= .01) return true;
    }
    return false;
  };
  function sample() {
    if (stopped) return;
    for (const animation of document.getAnimations()) {
      if (!['running', 'pending'].includes(animation.playState) && !animation.pending) continue;
      if (!ids.has(animation)) ids.set(animation, ++serial);
      const record = describe(animation);
      if (record && record.duration > 0) {
        const id = ids.get(animation), old = records.get(id);
        records.set(id, { ...record, phase: old?.phase || phase, firstSeen: old?.firstSeen ?? performance.now(), lastSeen: performance.now() });
      }
    }
    if (phase === 'load') {
      const candidates = [document.querySelector('h1'), document.querySelector('main p') || document.querySelector('body p')].filter(Boolean);
      for (const el of candidates) {
        if (!el.textContent.trim()) continue;
        if (!content.has(el)) {
          const rect = el.getBoundingClientRect();
          if (rect.top >= innerHeight || rect.bottom < 0) continue;
          content.set(el, { target: selector(el), text: el.textContent.trim().slice(0, 80), hiddenAfterLoad: 0, visibleAt: null });
        }
        const entry = content.get(el), hidden = invisible(el);
        if (loadedAt !== null && entry.visibleAt === null) {
          if (hidden) entry.hiddenAfterLoad = performance.now() - loadedAt;
          else entry.visibleAt = Math.max(0, performance.now() - loadedAt);
        }
      }
    }
  }
  addEventListener('load', () => { loadedAt = performance.now(); sample(); }, { once: true });
  const interval = setInterval(sample, 25);
  globalThis.__tellsMotion = {
    describe, selector,
    setPhase(value) { phase = value; sample(); },
    snapshot() { sample(); return { animations: [...records.values()], content: [...content.values()], elapsed: loadedAt === null ? 0 : performance.now() - loadedAt }; },
    stop() { sample(); stopped = true; clearInterval(interval); }
  };
})()

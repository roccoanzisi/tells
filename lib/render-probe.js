(() => {
  const elements = [document.body, ...document.querySelectorAll('body *')];
  const viewportWidth = document.documentElement.clientWidth, viewportHeight = document.documentElement.clientHeight;
  const style = el => getComputedStyle(el);
  const visible = el => {
    const r = el.getBoundingClientRect(), s = style(el);
    return r.width > 0 && r.height > 0 && s.visibility === 'visible' && s.display !== 'none' && !el.closest('[hidden]') && [...ancestors(el)].every(node => Number(style(node).opacity) > 0);
  };
  function* ancestors(el) { for (; el; el = el.parentElement) yield el; }
  const ownText = el => [...el.childNodes].filter(n => n.nodeType === Node.TEXT_NODE).map(n => n.textContent).join(' ').trim();
  const label = el => `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : el.classList.length ? `.${[...el.classList].join('.')}` : ''}`;
  const sample = el => ({ element: label(el), text: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 100) });
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  const rgba = value => {
    if (/^rgba?\(/.test(value)) {
      const numbers = value.match(/[\d.]+/g).map(Number);
      return [...numbers.slice(0, 3), numbers[3] ?? 1];
    }
    // Canvas converts modern CSS color spaces to the sRGB pixels used for WCAG ratios.
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = value;
    context.fillRect(0, 0, 1, 1);
    const pixel = context.getImageData(0, 0, 1, 1).data;
    return [pixel[0], pixel[1], pixel[2], pixel[3] / 255];
  };
  const blend = (front, back) => {
    const alpha = front[3] + back[3] * (1 - front[3]);
    return [...front.slice(0, 3).map((n, i) => alpha ? (n * front[3] + back[i] * back[3] * (1 - front[3])) / alpha : 0), alpha];
  };
  const background = el => {
    let color = [0, 0, 0, 0], complex = false;
    for (const node of ancestors(el)) {
      const s = style(node);
      complex ||= s.backgroundImage !== 'none';
      color = blend(color, rgba(s.backgroundColor));
      if (color[3] >= 1) break;
    }
    return { color: blend(color, [255, 255, 255, 1]), complex };
  };
  const hex = color => `#${color.slice(0, 3).map(n => Math.round(n).toString(16).padStart(2, '0')).join('')}`;
  const luminance = color => color.slice(0, 3).map(n => n / 255).map(n => n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4).reduce((sum, n, i) => sum + n * [0.2126, 0.7152, 0.0722][i], 0);
  const fonts = new Map(), textColors = new Map(), backgrounds = new Map(), radii = new Map();
  const add = (map, key, weight) => map.set(key, (map.get(key) || 0) + weight);
  const top = (map, limit, key) => {
    const total = [...map.values()].reduce((a, b) => a + b, 0);
    return [...map].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([value, weight]) => ({ [key]: value, weight, share: Math.round(weight / total * 1000) / 10 }));
  };
  const gradients = [], labels = [], emojiIcons = [], contrast = [], missingAlt = [], repetition = [];
  let backdropFilter = 0, boxShadow = 0;
  const shown = elements.filter(visible);
  for (const el of shown) {
    const s = style(el), rect = el.getBoundingClientRect(), text = ownText(el), area = rect.width * rect.height;
    const bg = rgba(s.backgroundColor);
    if (bg[3] > 0) add(backgrounds, hex(background(el).color), area);
    if (s.backgroundImage.includes('gradient(')) {
      const colors = [...s.backgroundImage.matchAll(/(?:rgba?|(?:ok)?l(?:ab|ch)|color|hsla?|hwb)\([^)]+\)/g)].map(m => rgba(m[0]));
      const cool = colors.filter(([r, g, b]) => b > 100 && b > g * 1.15 && b > r * 0.9).length;
      gradients.push({ ...sample(el), image: s.backgroundImage, onText: s.backgroundClip === 'text' || s.webkitBackgroundClip === 'text', purpleBlue: colors.length > 0 && cool / colors.length >= 0.5, area });
    }
    if ((s.backdropFilter || s.webkitBackdropFilter || 'none') !== 'none') backdropFilter++;
    if (s.boxShadow !== 'none') boxShadow++;
    const radius = Math.max(...[s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomLeftRadius, s.borderBottomRightRadius].map(value => parseFloat(value) * (value.includes('%') ? Math.min(rect.width, rect.height) / 100 : 1)));
    add(radii, radius === 0 ? '0' : radius <= 4 ? '1-4' : radius <= 12 ? '5-12' : radius <= 24 ? '13-24' : '25+', 1);
    if (el.tagName === 'IMG' && !el.hasAttribute('alt')) missingAlt.push(sample(el));
    if (text) {
      const families = s.fontFamily.match(/"[^"]+"|'[^']+'|[^,]+/g) || [s.fontFamily];
      const font = families.find(family => document.fonts.check(`${s.fontSize} ${family.trim()}`, text)) || families.at(-1);
      add(fonts, font.trim().replace(/^['"]|['"]$/g, ''), text.length);
      const effective = background(el), foreground = rgba(s.color);
      add(textColors, hex(blend(foreground, effective.color)), area);
      const opacity = [...ancestors(el)].reduce((n, node) => n * Number(style(node).opacity), 1);
      foreground[3] *= opacity;
      const l1 = luminance(blend(foreground, effective.color)), l2 = luminance(effective.color);
      const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      const large = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && Number(s.fontWeight) >= 700);
      // Image and gradient backgrounds need pixel sampling; a flat-color ratio would invent evidence.
      if (!effective.complex && foreground[3] > 0 && ratio < (large ? 3 : 4.5)) contrast.push({ ...sample(el), ratio, threshold: large ? 3 : 4.5, foreground: hex(blend(foreground, effective.color)), background: hex(effective.color) });
    }
    if (parseFloat(s.fontSize) < 14 && s.textTransform === 'uppercase' && parseFloat(s.letterSpacing) / parseFloat(s.fontSize) > 0.05) {
      const next = el.nextElementSibling;
      if (next && /^H[1-6]$/.test(next.tagName) && rect.bottom <= next.getBoundingClientRect().top + 4) labels.push(sample(el));
    }
    if (/\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]/u.test(el.textContent) && (/^(H[1-6]|BUTTON)$/.test(el.tagName) || (rect.width <= 120 && rect.height <= 120 && /^[\s\p{Extended_Pictographic}\p{Emoji_Modifier}\uFE0F\u200D]+$/u.test(el.textContent)))) emojiIcons.push(sample(el));
    const groups = new Map();
    for (const child of el.children) {
      if (!visible(child) || !child.classList.length) continue;
      const key = [...child.classList].sort().join(' '), r = child.getBoundingClientRect();
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push({ child, width: r.width, height: r.height });
    }
    for (const group of groups.values()) {
      if (group.length < 3) continue;
      const matches = group.map(anchor => group.filter(item => Math.abs(item.width - anchor.width) <= Math.max(4, anchor.width * 0.15) && Math.abs(item.height - anchor.height) <= Math.max(4, anchor.height * 0.15))).sort((a, b) => b.length - a.length)[0];
      if (matches.length >= 3) repetition.push({ element: label(el), classes: [...matches[0].child.classList].sort(), count: matches.length });
    }
  }
  const heading = shown.find(el => el.tagName === 'H1' && el.getBoundingClientRect().top < viewportHeight);
  let hero = { heading: null, centered: false, badgeAbove: false, ctas: 0 };
  if (heading) {
    const rect = heading.getBoundingClientRect(), previous = heading.previousElementSibling;
    const range = document.createRange(); range.selectNodeContents(heading);
    const textRect = range.getBoundingClientRect();
    const badge = previous && visible(previous) && previous.getBoundingClientRect().bottom <= rect.top + 4 && previous.getBoundingClientRect().height <= 64 && parseFloat(style(previous).borderRadius) >= 10;
    hero = { heading: sample(heading), centered: Math.abs((textRect.left + textRect.right) / 2 - viewportWidth / 2) <= viewportWidth * 0.05, badgeAbove: !!badge, ctas: shown.filter(el => (el.matches('button, [role="button"], a[href]')) && el.getBoundingClientRect().top >= 0 && el.getBoundingClientRect().bottom <= viewportHeight).length };
  }
  // Controls too small to hit with a finger (WCAG 2.5.8: 24 px). Links inside running text are exempt;
  // a checkbox or radio counts by its label when the label wraps or names it.
  const smallTargets = [];
  for (const el of document.querySelectorAll('button, [role="button"], a[href], input:not([type=hidden]), select, summary')) {
    if (!visible(el)) continue;
    let r = el.getBoundingClientRect();
    if (el.matches('input[type=checkbox], input[type=radio]')) {
      const owner = el.closest('label') || (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`));
      if (owner) r = owner.getBoundingClientRect();
    }
    if (el.matches('a[href]') && el.parentElement && /^(?:P|LI|TD|SPAN|EM|STRONG|SMALL)$/.test(el.parentElement.tagName) && (el.parentElement.textContent || '').trim().length > (el.textContent || '').trim().length + 20) continue;
    if (r.width > 0 && r.height > 0 && (r.width < 24 || r.height < 24)) smallTargets.push({ element: label(el), text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 40), width: Math.round(r.width), height: Math.round(r.height) });
  }
  // Content hidden inside a sideways scroller (a week grid in overflow-x: auto): the page does not
  // overflow, so horizontalOverflow misses it, but part of the main content is off screen.
  const clippedScrollers = [];
  for (const el of document.querySelectorAll('body *')) {
    if (el.matches('pre, code, pre *, textarea, select, option') || !visible(el)) continue;
    const ox = getComputedStyle(el).overflowX;
    if (ox !== 'auto' && ox !== 'scroll') continue; // hidden is deliberate clipping (ellipsis, sprites)
    if (el.clientWidth < 120 || el.scrollWidth <= el.clientWidth + 8) continue;
    const hidden = (el.scrollWidth - el.clientWidth) / el.scrollWidth;
    if (hidden < 0.12) continue;
    if (clippedScrollers.some(c => c.node.contains(el))) continue;
    // Strips meant to slide (breadcrumbs, tabs, a row of chips or links) are navigation, not content.
    if (el.closest('nav, [role=navigation], [role=tablist]') || /breadcrumb/i.test(el.className) ||
        (el.children.length > 1 && [...el.children].every(ch => ch.matches('a, button, li') && (ch.matches('a, button') || ch.querySelector('a, button'))))) continue;
    // A dense reference table (nine or more columns, a league table) may slide; a week grid should fit.
    const table = el.matches('table') ? el : el.querySelector('table');
    const columns = table?.rows?.[0] ? [...table.rows[0].cells].reduce((n, c) => n + (c.colSpan || 1), 0) : 0;
    clippedScrollers.push({ node: el, element: label(el), scrollWidth: el.scrollWidth, clientWidth: el.clientWidth, hiddenShare: Math.round(hidden * 100) / 100, columns });
  }
  // Money amounts a visitor can read. A page cannot tell whether the user gave them, so the agent
  // that ran the shot must check each one against the request and the brief.
  const priceText = (document.body.innerText || '').match(/(?:US\$|R\$|A\$|C\$|[$€£¥₹])\s?\d[\d.,]*|\b\d[\d.,]*\s?(?:€|£|USD|EUR|GBP)(?![\p{L}])/gu) || [];
  const prices = [...new Set(priceText.map(p => p.replace(/\s+/g, ' ').replace(/[.,]$/, '')))].slice(0, 12);
  const gradientArea = gradients.reduce((n, g) => n + g.area, 0);
  return {
    ...(globalThis.__tellsMotion ? { motion: globalThis.__tellsMotion.snapshot() } : {}),
    viewport: { width: viewportWidth, height: viewportHeight }, fonts: top(fonts, 5, 'family'),
    colors: { text: top(textColors, 8, 'hex'), background: top(backgrounds, 8, 'hex') },
    gradients: { count: gradients.length, text: gradients.filter(g => g.onText).length, purpleBlueDominant: gradientArea > 0 && gradients.filter(g => g.purpleBlue).reduce((n, g) => n + g.area, 0) / gradientArea >= 0.5, elements: gradients },
    effects: { backdropFilter, boxShadow, borderRadius: Object.fromEntries(radii) }, labels, repetition, emojiIcons, prices,
    layout: { horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth, scrollHeight: document.documentElement.scrollHeight, formControls: document.querySelectorAll('input:not([type=hidden]),select,textarea').length, scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth, contrast, imagesWithoutAlt: missingAlt, smallTargets, clippedScrollers: clippedScrollers.map(({ node, ...rest }) => rest) }, hero
  };
})()

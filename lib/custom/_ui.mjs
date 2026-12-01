export function classAttrs(text) {
  const out = [];
  const attrRe = /\bclass(?:Name)?\s*=\s*(?:\{\s*)?(["'`])([^"'`]*)\1/g;
  let m;
  while ((m = attrRe.exec(text))) {
    out.push({ cls: m[2], index: m.index, end: m.index + m[0].length });
  }
  const helperRe = /\b(?:cn|clsx|cva|twMerge|classNames)\(([^)]*)\)/g;
  while ((m = helperRe.exec(text))) {
    const strs = m[1].match(/(["'`])([^"'`]*)\1/g) || [];
    if (strs.length) out.push({ cls: strs.map(s => s.slice(1, -1)).join(' '), index: m.index, end: m.index + m[0].length });
  }
  return out;
}

export function cssBlocks(text) {
  if (!text.includes('{')) return [{ body: text, index: 0 }];
  const out = [];
  const re = /\{([^{}]*)\}/g;
  let m;
  while ((m = re.exec(text))) out.push({ body: m[1], index: m.index });
  return out;
}

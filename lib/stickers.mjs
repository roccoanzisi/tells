export function cutStickers({ width: W, height: H, data }, { expected } = {}) {
  if (!Number.isInteger(W) || !Number.isInteger(H) || W < 1 || H < 1 || data?.length !== W * H * 4) throw new Error('Invalid sticker sheet RGBA data');
  if (expected !== undefined && (!Number.isInteger(expected) || expected < 1)) throw new Error('Expected sticker count must be a positive integer');
  const N = W * H, px = new Uint8ClampedArray(data), bg = [0, 0, 0], patchW = Math.min(12, W), patchH = Math.min(12, H);
  let samples = 0;
  for (const [cx, cy] of [[0, 0], [W - patchW, 0], [0, H - patchH], [W - patchW, H - patchH]]) {
    for (let y = cy; y < cy + patchH; y++) for (let x = cx; x < cx + patchW; x++) {
      const o = (y * W + x) * 4;
      for (let c = 0; c < 3; c++) bg[c] += px[o + c];
      samples++;
    }
  }
  for (let c = 0; c < 3; c++) bg[c] /= samples;
  const dist = i => Math.hypot(px[i * 4] - bg[0], px[i * 4 + 1] - bg[1], px[i * 4 + 2] - bg[2]);
  const background = new Uint8Array(N), queue = new Int32Array(N);
  let head = 0, tail = 0;
  const seed = i => { if (!background[i]) { background[i] = 1; queue[tail++] = i; } };
  const neighbors = (p, visit) => {
    const x = p % W;
    if (x) visit(p - 1);
    if (x < W - 1) visit(p + 1);
    if (p >= W) visit(p - W);
    if (p < N - W) visit(p + W);
  };
  for (let x = 0; x < W; x++) {
    if (dist(x) < 70) seed(x);
    if (dist(N - W + x) < 70) seed(N - W + x);
  }
  for (let y = 0; y < H; y++) {
    if (dist(y * W) < 70) seed(y * W);
    if (dist(y * W + W - 1) < 70) seed(y * W + W - 1);
  }
  // Exact background colors also identify enclosed holes without erasing other interiors.
  for (let i = 0; i < N; i++) if (dist(i) < 22) seed(i);
  while (head < tail) neighbors(queue[head++], q => { if (!background[q] && dist(q) < 120) seed(q); });
  // Antialiased edges mix the sticker's outer color with the key. Half white, half magenta is far
  // enough from the key to stop the flood, so it would stay an opaque pink halo: treat every pixel
  // within two pixels of the background as an edge, and unmix it against the solid color inside.
  const edge = background.slice();
  for (let pass = 0; pass < 2; pass++) {
    const grow = [];
    for (let i = 0; i < N; i++) if (edge[i]) neighbors(i, q => { if (!edge[q]) grow.push(q); });
    for (const q of grow) edge[q] = 1;
  }
  const inside = i => {
    const x0 = i % W, y0 = Math.floor(i / W), sum = [0, 0, 0];
    let n = 0;
    for (let y = Math.max(0, y0 - 3); y <= Math.min(H - 1, y0 + 3); y++) for (let x = Math.max(0, x0 - 3); x <= Math.min(W - 1, x0 + 3); x++) {
      const q = y * W + x;
      if (edge[q]) continue;
      for (let c = 0; c < 3; c++) sum[c] += px[q * 4 + c];
      n++;
    }
    return n ? sum.map(v => v / n) : null;
  };
  for (let i = 0; i < N; i++) {
    if (!edge[i]) continue;
    const o = i * 4, d = dist(i);
    if (d < 32) { px[o + 3] = 0; continue; }
    const fg = inside(i);
    if (fg) {
      const span = fg.map((v, c) => v - bg[c]), length2 = span.reduce((a, v) => a + v * v, 0);
      if (length2 >= 60 * 60) {
        const alpha = Math.max(0, Math.min(1, span.reduce((a, v, c) => a + (px[o + c] - bg[c]) * v, 0) / length2));
        // Only a pixel on the line between the key and the inner color is a blend; anything else is drawing.
        const residual = Math.hypot(...[0, 1, 2].map(c => px[o + c] - bg[c] - alpha * span[c]));
        if (residual < 40) {
          if (alpha >= 0.98) continue;
          for (let c = 0; c < 3; c++) px[o + c] = fg[c];
          px[o + 3] = Math.round(alpha * px[o + 3]);
          continue;
        }
      }
    }
    if (!background[i]) continue;
    const alpha = Math.min(1, (d - 32) / 88);
    for (let c = 0; c < 3; c++) px[o + c] = (px[o + c] - (1 - alpha) * bg[c]) / alpha;
    px[o + 3] = Math.round(alpha * px[o + 3]);
  }
  const labels = new Int32Array(N), components = [];
  for (let s = 0; s < N; s++) {
    if (labels[s] || px[s * 4 + 3] <= 128) continue;
    const id = components.length + 1, component = { ids: new Set([id]), area: 0, x0: W, y0: H, x1: 0, y1: 0 };
    head = 0; tail = 1; queue[0] = s; labels[s] = id;
    while (head < tail) {
      const p = queue[head++], x = p % W, y = Math.floor(p / W);
      component.area++;
      component.x0 = Math.min(component.x0, x); component.x1 = Math.max(component.x1, x);
      component.y0 = Math.min(component.y0, y); component.y1 = Math.max(component.y1, y);
      neighbors(p, q => { if (!labels[q] && px[q * 4 + 3] > 128) { labels[q] = id; queue[tail++] = q; } });
    }
    components.push(component);
  }
  const padding = 8, keep = components.filter(c => c.area >= N * 0.002);
  for (let i = 0; i < keep.length; i++) {
    for (let j = i + 1; j < keep.length; j++) {
      const a = keep[i], b = keep[j];
      if (a.x0 - padding > b.x1 + padding || b.x0 - padding > a.x1 + padding || a.y0 - padding > b.y1 + padding || b.y0 - padding > a.y1 + padding) continue;
      a.x0 = Math.min(a.x0, b.x0); a.x1 = Math.max(a.x1, b.x1);
      a.y0 = Math.min(a.y0, b.y0); a.y1 = Math.max(a.y1, b.y1);
      for (const id of b.ids) a.ids.add(id);
      keep.splice(j, 1);
      // A merged box may now overlap a box considered earlier.
      i = -1;
      break;
    }
  }
  const rows = [];
  for (const c of keep.sort((a, b) => (a.y0 + a.y1) - (b.y0 + b.y1))) {
    const center = (c.y0 + c.y1) / 2, height = c.y1 - c.y0 + 1;
    let row = rows.find(r => Math.abs(r.center - center) <= Math.max(r.height, height) / 2);
    if (!row) { row = { center, height, items: [] }; rows.push(row); }
    row.items.push(c);
    row.center = row.items.reduce((sum, item) => sum + (item.y0 + item.y1) / 2, 0) / row.items.length;
    row.height = Math.max(row.height, height);
  }
  return rows.sort((a, b) => a.center - b.center).flatMap(row => row.items.sort((a, b) => a.x0 - b.x0)).map(c => {
    let x0 = c.x0, y0 = c.y0, x1 = c.x1, y1 = c.y1;
    const own = p => c.ids.has(labels[p]) || (labels[p] === 0 && px[p * 4 + 3] > 0);
    // Include soft edges before adding padding so all eight outer pixels stay transparent.
    for (let sy = Math.max(0, c.y0 - padding); sy <= Math.min(H - 1, c.y1 + padding); sy++) {
      for (let sx = Math.max(0, c.x0 - padding); sx <= Math.min(W - 1, c.x1 + padding); sx++) {
        if (!own(sy * W + sx)) continue;
        x0 = Math.min(x0, sx); x1 = Math.max(x1, sx);
        y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
      }
    }
    const x = x0 - padding, y = y0 - padding, width = x1 - x0 + 1 + padding * 2, height = y1 - y0 + 1 + padding * 2;
    const crop = new Uint8ClampedArray(width * height * 4);
    for (let sy = y0; sy <= y1; sy++) for (let sx = x0; sx <= x1; sx++) {
      const p = sy * W + sx;
      if (own(p)) crop.set(px.subarray(p * 4, p * 4 + 4), ((sy - y) * width + sx - x) * 4);
    }
    return { x, y, width, height, data: crop };
  });
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { cutStickers } from '../lib/stickers.mjs';

function sheet(width = 600, height = 600) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < data.length; i += 4) data.set([255, 0, 255, 255], i);
  return { width, height, data };
}

function disc(image, cx, cy, radius, color, hole) {
  for (let y = cy - radius; y <= cy + radius; y++) for (let x = cx - radius; x <= cx + radius; x++) {
    const distance = Math.hypot(x - cx, y - cy);
    if (distance > radius) continue;
    const rgba = distance > radius - 9 ? [255, 255, 255, 255] : hole && distance < 15 ? [180, 80, 140, 255] : [...color, 255];
    image.data.set(rgba, (y * image.width + x) * 4);
  }
}

test('sticker cutouts drop specks, preserve nonbackground interiors and map subjects in row order', () => {
  const image = sheet(), colors = [[210, 40, 20], [40, 150, 40], [20, 60, 210], [200, 140, 20]];
  disc(image, 145, 160, 70, colors[0], true);
  disc(image, 445, 135, 90, colors[1]);
  disc(image, 145, 440, 80, colors[2]);
  disc(image, 445, 460, 60, colors[3]);
  disc(image, 300, 300, 5, [0, 0, 0]);
  const before = image.data.slice(), cuts = cutStickers(image, { expected: 4 });
  assert.equal(cuts.length, 4);
  assert.deepEqual(image.data, before);
  for (const [i, cut] of cuts.entries()) {
    const center = ((Math.floor(cut.height / 2) - 20) * cut.width + Math.floor(cut.width / 2)) * 4;
    assert.deepEqual([...cut.data.subarray(center, center + 4)], [...colors[i], 255]);
    assert.ok(cut.data.every((value, offset) => offset % 4 !== 3 || value === 0 || value === 255));
    for (let y = 0; y < cut.height; y++) for (let x = 0; x < cut.width; x++) {
      if (x < 8 || y < 8 || x >= cut.width - 8 || y >= cut.height - 8) assert.equal(cut.data[(y * cut.width + x) * 4 + 3], 0);
    }
  }
  const first = cuts[0], center = (Math.floor(first.height / 2) * first.width + Math.floor(first.width / 2)) * 4;
  assert.deepEqual([...first.data.subarray(center, center + 4)], [180, 80, 140, 255]);
});

test('sticker extraction removes enclosed exact magenta and unmattes connected soft edges', () => {
  const image = sheet(100, 100);
  disc(image, 50, 50, 25, [0, 150, 0]);
  image.data.set([255, 0, 255, 255], (50 * 100 + 50) * 4);
  image.data.set([255, 60, 255, 255], (24 * 100 + 50) * 4);
  const [cut] = cutStickers(image, { expected: 1 });
  const pixel = (x, y) => [...cut.data.subarray(((y - cut.y) * cut.width + x - cut.x) * 4, ((y - cut.y) * cut.width + x - cut.x) * 4 + 4)];
  assert.equal(pixel(50, 50)[3], 0);
  assert.deepEqual(pixel(50, 24), [255, 255, 255, 60]);
  assert.equal(pixel(50, 25)[3], 255);
  assert.equal(cut.y, 16);
  for (let y = 0; y < 8; y++) for (let x = 0; x < cut.width; x++) assert.equal(cut.data[(y * cut.width + x) * 4 + 3], 0);
});

test('sticker extraction leaves no pink halo where the white border blends into the key', () => {
  const image = sheet(120, 120);
  disc(image, 60, 60, 30, [20, 60, 210]);
  // A one-pixel antialiased ring, half white and half magenta, just outside the border.
  for (let y = 0; y < 120; y++) for (let x = 0; x < 120; x++) {
    const distance = Math.hypot(x - 60, y - 60);
    if (distance > 30 && distance <= 31.5) image.data.set([255, 128, 255, 255], (y * 120 + x) * 4);
  }
  const [cut] = cutStickers(image, { expected: 1 });
  let ring = 0;
  for (let i = 0; i < cut.data.length; i += 4) {
    const [r, g, b, a] = cut.data.subarray(i, i + 4);
    if (a === 0) continue;
    assert.ok(!(r - g > 40 && b - g > 40), `pink pixel ${[r, g, b, a]} at ${i / 4}`);
    if (a < 255) { ring++; assert.ok(Math.abs(a - 128) <= 2, `ring alpha ${a}`); }
  }
  assert.ok(ring > 100);
});

test('sticker extraction merges detached parts and leaves other stickers separate', () => {
  const image = sheet(300, 300);
  disc(image, 70, 100, 20, [20, 60, 210]);
  disc(image, 70, 148, 20, [20, 60, 210]);
  disc(image, 220, 100, 25, [210, 60, 20]);
  const cuts = cutStickers(image, { expected: 2 });
  assert.equal(cuts.length, 2);
  assert.equal(cuts[0].width, 57);
  assert.equal(cuts[0].height, 105);
  assert.ok(cuts[0].x < cuts[1].x);
});

test('sticker extraction returns actual counts and handles empty or edge-touching sheets', () => {
  assert.equal(cutStickers(sheet(20, 20), { expected: 4 }).length, 0);
  const image = sheet(100, 100);
  for (let y = 35; y < 65; y++) for (let x = 0; x < 30; x++) image.data.set([30, 60, 100, 255], (y * 100 + x) * 4);
  const [cut] = cutStickers(image, { expected: 9 });
  assert.equal(cut.width, 46);
  assert.equal(cut.x, -8);
  assert.equal(cut.data[(8 * cut.width + 7) * 4 + 3], 0);
  assert.equal(cut.data[(8 * cut.width + 8) * 4 + 3], 255);
});

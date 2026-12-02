import test from 'node:test';
import assert from 'node:assert/strict';
import { deflateSync } from 'node:zlib';
import { decodePNG, encodePNG } from '../lib/png.mjs';

function chunk(type, data) {
  const bytes = Buffer.concat([Buffer.from(type), data]);
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  }
  const length = Buffer.alloc(4), checksum = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  checksum.writeUInt32BE((crc ^ 0xffffffff) >>> 0);
  return Buffer.concat([length, bytes, checksum]);
}

function fixture({ type, width = 2, height = 1, raw, palette, transparency, depth = 8, interlace = 0 }) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width); header.writeUInt32BE(height, 4);
  header[8] = depth; header[9] = type; header[12] = interlace;
  const compressed = deflateSync(Buffer.from(raw)), split = Math.floor(compressed.length / 2);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), ...(palette ? [chunk('PLTE', Buffer.from(palette))] : []), ...(transparency ? [chunk('tRNS', Buffer.from(transparency))] : []), chunk('IDAT', compressed.subarray(0, split)), chunk('IDAT', compressed.subarray(split)), chunk('IEND', Buffer.alloc(0))]);
}

test('PNG RGBA round trip preserves color channels, transparency, dimensions and input', () => {
  const rgba = { width: 3, height: 2, data: Uint8ClampedArray.from([255, 0, 50, 0, 0, 255, 60, 128, 30, 40, 255, 255, 3, 4, 5, 17, 80, 90, 100, 200, 250, 240, 230, 255]) };
  const before = rgba.data.slice(), png = encodePNG(rgba);
  assert.deepEqual(decodePNG(png), rgba);
  assert.deepEqual(rgba.data, before);
  assert.equal(png.readUInt32BE(8), 13);
});

test('PNG decodes RGB, grayscale, grayscale-alpha and palette with tRNS fixtures', () => {
  const cases = [
    [{ type: 2, raw: [0, 10, 20, 30, 40, 50, 60] }, [10, 20, 30, 255, 40, 50, 60, 255]],
    [{ type: 0, raw: [0, 10, 200] }, [10, 10, 10, 255, 200, 200, 200, 255]],
    [{ type: 4, raw: [0, 10, 0, 200, 127] }, [10, 10, 10, 0, 200, 200, 200, 127]],
    [{ type: 3, raw: [0, 0, 1], palette: [10, 20, 30, 40, 50, 60], transparency: [0, 125] }, [10, 20, 30, 0, 40, 50, 60, 125]],
    [{ type: 3, raw: [0, 0, 1], palette: [10, 20, 30, 40, 50, 60], transparency: [0] }, [10, 20, 30, 0, 40, 50, 60, 255]],
    [{ type: 0, raw: [0, 10, 200], transparency: [0, 10] }, [10, 10, 10, 0, 200, 200, 200, 255]],
    [{ type: 2, raw: [0, 10, 20, 30, 40, 50, 60], transparency: [0, 10, 0, 20, 0, 30] }, [10, 20, 30, 0, 40, 50, 60, 255]],
  ];
  for (const [spec, pixels] of cases) {
    const decoded = decodePNG(fixture(spec));
    assert.equal(decoded.width, 2);
    assert.deepEqual([...decoded.data], pixels);
  }
});

test('PNG decodes all five filters with left, upper-left, first-row and wrapping bytes', () => {
  const raw = [
    0, 10, 20, 30, 40, 50, 60,
    1, 100, 110, 120, 100, 100, 100,
    2, 166, 166, 166, 97, 97, 97,
    3, 251, 251, 251, 247, 247, 247,
    4, 223, 223, 223, 50, 50, 50,
  ];
  const decoded = decodePNG(fixture({ type: 2, height: 5, raw }));
  assert.deepEqual([...decoded.data], [
    10, 20, 30, 255, 40, 50, 60, 255,
    100, 110, 120, 255, 200, 210, 220, 255,
    10, 20, 30, 255, 41, 51, 61, 255,
    0, 5, 10, 255, 11, 19, 26, 255,
    223, 228, 233, 255, 17, 22, 27, 255,
  ]);
  assert.deepEqual([...decodePNG(fixture({ type: 0, raw: [4, 100, 100] })).data], [100, 100, 100, 255, 200, 200, 200, 255]);
});

test('PNG rejects interlace, unsupported depths, corrupt chunks and truncated images clearly', () => {
  assert.throws(() => decodePNG(fixture({ type: 6, raw: [], interlace: 1 })), /Interlaced PNG/);
  assert.throws(() => decodePNG(fixture({ type: 0, raw: [0, 0], depth: 16 })), /bit depth/);
  assert.throws(() => decodePNG(Buffer.from('not a png')), /Not a PNG/);
  const valid = fixture({ type: 0, raw: [0, 12, 34] }), corrupt = Buffer.from(valid);
  corrupt[16] ^= 1;
  assert.throws(() => decodePNG(corrupt), /CRC/);
  assert.throws(() => decodePNG(valid.subarray(0, -5)), /Truncated|Incomplete/);
  assert.throws(() => decodePNG(fixture({ type: 0, raw: [5, 1, 2] })), /filter/);
  assert.throws(() => decodePNG(fixture({ type: 3, raw: [0, 0, 1] })), /palette/);
  assert.throws(() => encodePNG({ width: 0, height: 1, data: new Uint8ClampedArray() }), /dimensions/);
  assert.throws(() => encodePNG({ width: 2, height: 1, data: new Uint8ClampedArray(4) }), /RGBA/);
});

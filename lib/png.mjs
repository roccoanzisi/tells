import { deflateSync, inflateSync } from 'node:zlib';

const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const crcTable = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = crcTable[(crc ^ byte) & 255] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function dimensions(width, height) {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || width * height > 64 * 1024 * 1024) throw new Error('Invalid or oversized PNG dimensions');
}

function chunk(type, data) {
  const result = Buffer.alloc(data.length + 12);
  result.writeUInt32BE(data.length);
  result.write(type, 4, 4, 'ascii');
  data.copy(result, 8);
  result.writeUInt32BE(crc32(result.subarray(4, -4)), result.length - 4);
  return result;
}

export function encodePNG({ width, height, data }) {
  dimensions(width, height);
  if (!data || data.length !== width * height * 4) throw new Error('PNG data must contain width × height RGBA pixels');
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 6;
  const stride = width * 4, raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) raw.set(data.subarray(y * stride, (y + 1) * stride), y * (stride + 1) + 1);
  return Buffer.concat([signature, chunk('IHDR', header), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

function paeth(a, b, c) {
  const p = a + b - c, da = Math.abs(p - a), db = Math.abs(p - b), dc = Math.abs(p - c);
  return da <= db && da <= dc ? a : db <= dc ? b : c;
}

export function decodePNG(buffer) {
  const bytes = Buffer.from(buffer);
  if (!bytes.subarray(0, 8).equals(signature)) throw new Error('Not a PNG image');
  let header, palette, transparency, ended = false, offset = 8;
  const compressed = [];
  while (offset < bytes.length) {
    if (offset + 12 > bytes.length) throw new Error('Truncated PNG chunk');
    const length = bytes.readUInt32BE(offset), end = offset + 12 + length;
    if (end > bytes.length) throw new Error('Truncated PNG chunk');
    const type = bytes.toString('ascii', offset + 4, offset + 8), data = bytes.subarray(offset + 8, end - 4);
    if (crc32(bytes.subarray(offset + 4, end - 4)) !== bytes.readUInt32BE(end - 4)) throw new Error(`Invalid PNG CRC for ${type}`);
    if (!header && type !== 'IHDR') throw new Error('PNG must start with IHDR');
    if (type === 'IHDR') {
      if (header || length !== 13) throw new Error('Invalid PNG IHDR');
      header = data;
    } else if (type === 'PLTE') palette = data;
    else if (type === 'tRNS') transparency = data;
    else if (type === 'IDAT') compressed.push(data);
    else if (type === 'IEND') {
      if (length) throw new Error('Invalid PNG IEND');
      ended = true;
      break;
    } else if (/^[A-Z]/.test(type)) throw new Error(`Unsupported PNG chunk: ${type}`);
    offset = end;
  }
  if (!ended || !compressed.length) throw new Error('Incomplete PNG image');
  const width = header.readUInt32BE(0), height = header.readUInt32BE(4), depth = header[8], type = header[9];
  dimensions(width, height);
  if (header[12] !== 0) throw new Error('Interlaced PNG images are not supported');
  if (depth !== 8) throw new Error(`Unsupported PNG bit depth: ${depth}; expected 8`);
  const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[type];
  if (!channels || header[10] || header[11]) throw new Error('Unsupported PNG color type or compression/filter method');
  if (type === 3 && (!palette || !palette.length || palette.length % 3 || palette.length > 768)) throw new Error('Invalid PNG palette');
  const stride = width * channels, size = (stride + 1) * height;
  const raw = inflateSync(Buffer.concat(compressed), { maxOutputLength: size });
  if (raw.length !== size) throw new Error('Invalid PNG pixel data length');
  const pixels = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    if (filter > 4) throw new Error(`Unsupported PNG filter: ${filter}`);
    for (let x = 0; x < stride; x++) {
      const i = y * stride + x, a = x >= channels ? pixels[i - channels] : 0, b = y ? pixels[i - stride] : 0, c = y && x >= channels ? pixels[i - stride - channels] : 0;
      const prediction = [0, a, b, Math.floor((a + b) / 2), paeth(a, b, c)][filter];
      pixels[i] = (raw[y * (stride + 1) + x + 1] + prediction) & 255;
    }
  }
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const s = i * channels, d = i * 4;
    data[d + 3] = 255;
    if (type === 0 || type === 4) {
      data[d] = data[d + 1] = data[d + 2] = pixels[s];
      if (type === 4) data[d + 3] = pixels[s + 1];
      else if (transparency?.length === 2 && pixels[s] === transparency.readUInt16BE()) data[d + 3] = 0;
    } else if (type === 3) {
      const index = pixels[s];
      if (index * 3 >= palette.length) throw new Error('PNG palette index out of range');
      data.set(palette.subarray(index * 3, index * 3 + 3), d);
      data[d + 3] = transparency?.[index] ?? 255;
    } else {
      data.set(pixels.subarray(s, s + 3), d);
      if (type === 6) data[d + 3] = pixels[s + 3];
      else if (transparency?.length === 6 && [0, 1, 2].every(c => pixels[s + c] === transparency.readUInt16BE(c * 2))) data[d + 3] = 0;
    }
  }
  return { width, height, data };
}

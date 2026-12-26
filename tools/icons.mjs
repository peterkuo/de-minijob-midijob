// Custom geometric Minijob/Midijob sliding-scale step icon for de-minijob-midijob.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function u32(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([u32(data.length), input, u32(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const wx = px - x1;
  const wy = py - y1;
  const lenSq = vx * vx + vy * vy;
  const t = lenSq > 0 ? Math.max(0, Math.min(1, (wx * vx + wy * vy) / lenSq)) : 0;
  const dx = px - (x1 + t * vx);
  const dy = py - (y1 + t * vy);
  return Math.hypot(dx, dy);
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.036;
  const dotR = n * 0.055;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      // Three-zone curve: flat Minijob base -> linear Midijob ramp -> flat Regular plateau
      const d1 = distToSegment(u, v, n * 0.18, n * 0.68, n * 0.38, n * 0.68);
      const d2 = distToSegment(u, v, n * 0.38, n * 0.68, n * 0.66, n * 0.34);
      const d3 = distToSegment(u, v, n * 0.66, n * 0.34, n * 0.82, n * 0.34);
      // Baseline axis
      const dAxis = distToSegment(u, v, n * 0.18, n * 0.78, n * 0.82, n * 0.78);
      // Highlight dot at Midijob transition
      const dDot = Math.hypot(u - n * 0.52, v - n * 0.51);
      // Subtle rounded frame border
      const ink = Math.min(d1, d2, d3) < stroke || dAxis < stroke * 0.65 || dDot < dotR;
      data.writeUIntBE(ink ? 0xf5f3ec : 0x345747, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([u32(n), u32(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}

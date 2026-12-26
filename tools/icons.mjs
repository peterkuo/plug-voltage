// Original minimalist power-socket emblem for PlugVoltage.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}
function roundedRectSDF(x, y, cx, cy, hw, hh, r) {
  const qx = Math.abs(x - cx) - hw + r;
  const qy = Math.abs(y - cy) - hh + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const bg = 0x2c4c40;     // deep heritage sage
  const plate = 0xf6f4ee;  // warm alabaster faceplate
  const pin = 0x222925;    // charcoal ink slots
  const earth = 0x9d7533;  // subtle brass earth pin

  for (let y = 0; y < n; y++) {
    const row = y * (n * 3 + 1);
    data[row] = 0;
    for (let x = 0; x < n; x++) {
      const px = (x + 0.5) / n;
      const py = (y + 0.5) / n;
      const inPlate = roundedRectSDF(px, py, 0.5, 0.5, 0.30, 0.30, 0.085) <= 0;
      let color = bg;
      if (inPlate) {
        color = plate;
        const leftSlot = roundedRectSDF(px, py, 0.38, 0.42, 0.036, 0.115, 0.015) <= 0;
        const rightSlot = roundedRectSDF(px, py, 0.62, 0.42, 0.036, 0.105, 0.015) <= 0;
        const earthDist = Math.hypot(px - 0.5, py - 0.645);
        if (leftSlot || rightSlot) color = pin;
        else if (earthDist <= 0.062) color = earth;
      }
      data.writeUIntBE(color, row + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}

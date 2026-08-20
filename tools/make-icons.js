/* ============================================================
 * 况一承的小书桌 · 图标生成器（纯 Node，无依赖）
 * 生成：icons/icon-512.png、icons/icon-192.png、icons/icon-maskable-512.png
 * 用法：node tools/make-icons.js
 * 设计：蓝紫渐变圆角方块 + 白色翻开的书 + 橙色星星 + 书中"完成对勾"
 * ============================================================ */
'use strict';
const zlib = require('zlib');
const fs = require('fs');
const path = require('path');

/* ---------- PNG 编码 ---------- */
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}
function encodePNG(width, height, rgba) {
  const sig = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;  /* bit depth */
  ihdr[9] = 6;  /* RGBA */
  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    raw[y * stride] = 0; /* filter: none */
    rgba.copy(raw, y * stride + 1, y * width * 4, (y + 1) * width * 4);
  }
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/* ---------- 几何工具 ---------- */
function inPoly(px, py, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
    if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
  }
  return inside;
}
function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy;
  let t = len2 ? ((px - ax) * dx + (py - ay) * dy) / len2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
function inRoundedRect(px, py, x0, y0, x1, y1, r) {
  if (px < x0 || px > x1 || py < y0 || py > y1) return false;
  const cx = Math.max(x0 + r, Math.min(x1 - r, px));
  const cy = Math.max(y0 + r, Math.min(y1 - r, py));
  return Math.hypot(px - cx, py - cy) <= r;
}
function starPts(cx, cy, R, r, rotDeg) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const rad = (i % 2 === 0) ? R : r;
    const a = (rotDeg - 90 + i * 36) * Math.PI / 180;
    pts.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]);
  }
  return pts;
}

/* ---------- 绘制 ---------- */
const TOP = [30, 64, 175];    /* #1e40af */
const BOTTOM = [59, 130, 246];/* #3b82f6 */
const ORANGE = [245, 158, 11];
const BLUE = [37, 99, 235];
const DEEP = [30, 64, 175];
const WHITE = [255, 255, 255];

function drawIcon(size, { fullBleed = false, contentScale = 0.9 } = {}) {
  const buf = Buffer.alloc(size * size * 4);
  const inset = fullBleed ? 0 : 24;
  const rr0 = inset, rr1 = 512 - inset, rrR = fullBleed ? 0 : 96;
  const C = p => 256 + (p - 256) * contentScale; /* 内容坐标 → 512 坐标 */
  const book = { x0: C(140), x1: C(372), y0: C(228), y1: C(368), r: 14 * contentScale };
  const spine = { x0: C(252), x1: C(260) };
  const star = starPts(C(256), C(132), 48 * contentScale, 19 * contentScale, 0);
  const check = [
    [C(224), C(300)],
    [C(252), C(328)],
    [C(296), C(280)],
  ];
  const checkW = 10 * contentScale;

  const sample = (px, py) => {
    if (!inRoundedRect(px, py, rr0, rr0, rr1, rr1, rrR)) return [0, 0, 0, 0];
    if (inPoly(px, py, star)) return [...ORANGE, 255];
    if (inRoundedRect(px, py, book.x0, book.y0, book.x1, book.y1, book.r)) {
      if (px >= spine.x0 && px <= spine.x1) return [...BLUE, 255];
      const d1 = segDist(px, py, check[0][0], check[0][1], check[1][0], check[1][1]);
      const d2 = segDist(px, py, check[1][0], check[1][1], check[2][0], check[2][1]);
      if (Math.min(d1, d2) <= checkW) return [...DEEP, 255];
      return [...WHITE, 255];
    }
    const t = (py - rr0) / (rr1 - rr0);
    return [Math.round(TOP[0] + (BOTTOM[0] - TOP[0]) * t),
            Math.round(TOP[1] + (BOTTOM[1] - TOP[1]) * t),
            Math.round(TOP[2] + (BOTTOM[2] - TOP[2]) * t), 255];
  };

  const scale = 512 / size;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (const [ox, oy] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) {
        const s = sample((x + ox) * scale, (y + oy) * scale);
        r += s[0]; g += s[1]; b += s[2]; a += s[3];
      }
      const i = (y * size + x) * 4;
      buf[i] = Math.round(r / 4);
      buf[i + 1] = Math.round(g / 4);
      buf[i + 2] = Math.round(b / 4);
      buf[i + 3] = Math.round(a / 4);
    }
  }
  return buf;
}

/* ---------- 输出 ---------- */
const outDir = path.join(__dirname, '..', 'icons');
fs.mkdirSync(outDir, { recursive: true });
const jobs = [
  ['icon-512.png', 512, { fullBleed: false, contentScale: 0.9 }],
  ['icon-192.png', 192, { fullBleed: false, contentScale: 0.9 }],
  ['icon-maskable-512.png', 512, { fullBleed: true, contentScale: 0.8 }],
];
for (const [name, size, opts] of jobs) {
  const png = encodePNG(size, size, drawIcon(size, opts));
  fs.writeFileSync(path.join(outDir, name), png);
  console.log(`✓ ${name}  ${(png.length / 1024).toFixed(1)} KB`);
}
console.log('图标生成完成 →', outDir);

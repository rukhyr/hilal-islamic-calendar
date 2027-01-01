import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      const mask = -(crc & 1);
      crc = (crc >>> 1) ^ (0xedb88320 & mask);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  const combined = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(combined), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    raw[y * stride] = 0;
    rgba.copy(raw, y * stride + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', idat), pngChunk('IEND', Buffer.alloc(0))]);
}

function lerp(a, b, t) { return a + (b - a) * t; }
function clamp01(v) { return Math.max(0, Math.min(1, v)); }
function alphaOver(dst, sr, sg, sb, sa) {
  const a = clamp01(sa);
  if (a <= 0) return dst;
  const da = dst[3];
  const outA = a + da * (1 - a);
  if (outA <= 0) return [0, 0, 0, 0];
  return [
    (sr * a + dst[0] * da * (1 - a)) / outA,
    (sg * a + dst[1] * da * (1 - a)) / outA,
    (sb * a + dst[2] * da * (1 - a)) / outA,
    outA,
  ];
}

function drawGreenFlag(c, px, py, cx, cy, s, withShadow = true) {
  const nx = (px - cx) / s;
  const ny = (py - cy) / s;
  const poleX = -0.22;
  const poleHalfW = 0.032;
  const poleTop = -0.29;
  const poleBottom = 0.33;
  const finialR = 0.052;
  const finialCy = poleTop - 0.015;
  const flagLeft = poleX + poleHalfW * 0.7;
  const flagRight = 0.29;
  const flagWidth = flagRight - flagLeft;
  const flagBaseTop = -0.245;
  const flagBaseBottom = 0.105;

  if (withShadow) {
    const shx = (nx - (poleX + 0.08)) / 0.14;
    const shy = (ny - (poleBottom + 0.015)) / 0.028;
    const sd = shx * shx + shy * shy;
    if (sd < 1) {
      c = alphaOver(c, 6, 78, 59, (1 - sd) * 0.16);
    }
  }

  if (nx >= flagLeft && nx <= flagRight) {
    const u = (nx - flagLeft) / flagWidth;
    const waveAmp = 0.036 * Math.sin(u * Math.PI * 1.15);
    const wave = -Math.sin(u * Math.PI * 1.95) * (0.044 * (0.35 + 0.65 * u)) + waveAmp;
    const topY = flagBaseTop + wave;
    const botY = flagBaseBottom + wave - 0.012 * u;
    const cornerFade = u > 0.94 ? ((u - 0.94) / 0.06) * 0.016 : 0;
    if (ny >= topY + cornerFade && ny <= botY - cornerFade) {
      const v = clamp01((ny - topY) / Math.max(0.01, botY - topY));
      const slope = Math.cos(u * Math.PI * 1.95);
      const sheen = clamp01(0.5 + 0.42 * slope - 0.22 * v);
      const topRim = v < 0.08 ? (1 - v / 0.08) * 0.32 : 0;
      let fr = lerp(5, 32, sheen) + topRim * 115;
      let fg = lerp(102, 198, sheen) + topRim * 45;
      let fb = lerp(58, 114, sheen) + topRim * 78;
      const shade = 1 - u * 0.14 - v * 0.08;
      fr = clamp01((fr * shade) / 255) * 255;
      fg = clamp01((fg * shade) / 255) * 255;
      fb = clamp01((fb * shade) / 255) * 255;
      if (v > 0.94 || u > 0.965) {
        fr *= 0.8;
        fg *= 0.84;
        fb *= 0.82;
      }
      c = alphaOver(c, fr, fg, fb, 1);
    }
  }

  const dxPole = Math.abs(nx - poleX);
  const clampedPy = Math.max(poleTop, Math.min(poleBottom, ny));
  if (Math.hypot(dxPole, ny - clampedPy) <= poleHalfW) {
    const pt = clamp01((nx - (poleX - poleHalfW)) / (poleHalfW * 2));
    const highlight = Math.exp(-Math.pow((pt - 0.3) / 0.22, 2));
    const pr = lerp(158, 232, 1 - pt) + highlight * 22;
    const pg = lerp(112, 186, 1 - pt) + highlight * 28;
    const pb = lerp(24, 78, 1 - pt) + highlight * 45;
    c = alphaOver(c, Math.min(255, pr), Math.min(255, pg), Math.min(255, pb), 1);
  }

  const distFinial = Math.hypot(nx - poleX, ny - finialCy);
  if (distFinial <= finialR) {
    const hl = clamp01(1 - Math.hypot(nx - (poleX - finialR * 0.32), ny - (finialCy - finialR * 0.32)) / (finialR * 0.9));
    c = alphaOver(c, lerp(164, 255, hl), lerp(116, 238, hl), lerp(28, 178, hl), 1);
  }
  return c;
}

function makePlayIcon512() {
  const w = 512, h = 512;
  const buf = Buffer.alloc(w * h * 4);
  const samples = 2;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let rs = 0, gs = 0, bs = 0;
      for (let sy = 0; sy < samples; sy++) {
        for (let sx = 0; sx < samples; sx++) {
          const px = x + (sx + 0.5) / samples;
          const py = y + (sy + 0.5) / samples;
          const t = clamp01((px / w + py / h) * 0.5);
          const rad = clamp01(1 - Math.hypot(px - w / 2, py - h / 2) / (w * 0.72));
          let c = [
            clamp01((lerp(252, 232, t) + rad * 4) / 255) * 255,
            clamp01((lerp(248, 222, t) + rad * 3) / 255) * 255,
            clamp01((lerp(239, 199, t) + rad * 2) / 255) * 255,
            1,
          ];
          c = drawGreenFlag(c, px, py, w / 2, h / 2, w * 0.92, true);
          rs += c[0]; gs += c[1]; bs += c[2];
        }
      }
      const i = (y * w + x) * 4;
      buf[i] = Math.round(rs / 4);
      buf[i + 1] = Math.round(gs / 4);
      buf[i + 2] = Math.round(bs / 4);
      buf[i + 3] = 255;
    }
  }
  return encodePng(w, h, buf);
}

function makeFeatureGraphic() {
  const w = 1024, h = 500;
  const buf = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const t = clamp01((x / w) * 0.65 + (y / h) * 0.35);
      const glow = clamp01(1 - Math.hypot(x - 512, y - 250) / 520);
      let c = [
        lerp(12, 4, t) + glow * 8,
        lerp(71, 27, t) + glow * 26,
        lerp(53, 20, t) + glow * 18,
        1,
      ];

      // Subtle Islamic geometric Rub el Hizb border motif
      const cell = 88;
      const gx = ((x % cell) - cell / 2);
      const gy = ((y % cell) - cell / 2);
      const rx = gx * Math.SQRT1_2 - gy * Math.SQRT1_2;
      const ry = gx * Math.SQRT1_2 + gy * Math.SQRT1_2;
      const sq1 = Math.max(Math.abs(gx), Math.abs(gy));
      const sq2 = Math.max(Math.abs(rx), Math.abs(ry));
      if (Math.abs(sq1 - 28) < 1.1 || Math.abs(sq2 - 28) < 1.1) {
        c = alphaOver(c, 229, 194, 104, 0.08);
      }

      // Elegant outer double gold frame
      const m = Math.min(x, y, w - 1 - x, h - 1 - y);
      if (m >= 18 && m <= 21) c = alphaOver(c, 232, 198, 106, 0.45);
      if (m >= 28 && m <= 29) c = alphaOver(c, 232, 198, 106, 0.22);

      // Center ivory medallion holding our iconic waving Green Flag
      const d = Math.hypot(x - 512, y - 250);
      if (d <= 156 && d >= 149) {
        c = alphaOver(c, 242, 217, 139, 0.65);
      }
      if (d <= 146) {
        const mt = clamp01(((x - 366) / 292 + (y - 104) / 292) * 0.5);
        c = alphaOver(c, lerp(253, 235, mt), lerp(249, 226, mt), lerp(241, 205, mt), 1);
        c = drawGreenFlag(c, x, y, 512, 250, 265, true);
      }

      const i = (y * w + x) * 4;
      buf[i] = Math.round(clamp01(c[0] / 255) * 255);
      buf[i + 1] = Math.round(clamp01(c[1] / 255) * 255);
      buf[i + 2] = Math.round(clamp01(c[2] / 255) * 255);
      buf[i + 3] = 255;
    }
  }
  return encodePng(w, h, buf);
}

const outDir = path.resolve(process.cwd(), 'play-store');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'icon-512x512.png'), makePlayIcon512());
fs.writeFileSync(path.join(outDir, 'feature-graphic-1024x500.png'), makeFeatureGraphic());
console.log('Generated play-store/icon-512x512.png and play-store/feature-graphic-1024x500.png');

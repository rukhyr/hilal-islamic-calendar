import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

// Pure-Node PNG writer (no external dependencies)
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
    raw[y * stride] = 0; // filter: None
    rgba.copy(raw, y * stride + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', idat), pngChunk('IEND', Buffer.alloc(0))]);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function pointInStar(px, py, cx, cy, outerR, innerR) {
  const dx = px - cx;
  const dy = py - cy;
  const angle = Math.atan2(dy, dx) + Math.PI / 2;
  const dist = Math.hypot(dx, dy);
  const sector = (Math.PI * 2) / 5;
  let a = ((angle % sector) + sector) % sector;
  if (a > sector / 2) a = sector - a;
  // Interpolate boundary radius of straight star edge
  const x0 = 0, y0 = -outerR;
  const x1 = Math.sin(sector / 2) * innerR, y1 = -Math.cos(sector / 2) * innerR;
  const ux = Math.sin(a), uy = -Math.cos(a);
  const denom = (x1 - x0) * uy - (y1 - y0) * ux;
  if (Math.abs(denom) < 1e-6) return false;
  const rEdge = ((y1 - y0) * x0 - (x1 - x0) * y0) / denom;
  return dist <= Math.abs(rEdge);
}

function renderIcon(width, height, { transparentBg = false, roundMask = false, iconScale = 1 } = {}) {
  const buf = Buffer.alloc(width * height * 4);
  const cx = width / 2;
  const cy = height / 2;
  const minDim = Math.min(width, height);
  const s = minDim * iconScale;

  const moonCx = cx - s * 0.03;
  const moonCy = cy + s * 0.01;
  const outerR = s * 0.275;
  const cutoutCx = moonCx + s * 0.115;
  const cutoutCy = moonCy - s * 0.06;
  const cutoutR = s * 0.225;

  const starCx = cx + s * 0.175;
  const starCy = cy - s * 0.155;
  const starOuter = s * 0.09;
  const starInner = s * 0.038;

  const samples = 2; // 2x2 SSAA for smooth anti-aliasing

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let rSum = 0, gSum = 0, bSum = 0, aSum = 0;

      for (let sy = 0; sy < samples; sy++) {
        for (let sx = 0; sx < samples; sx++) {
          const px = x + (sx + 0.5) / samples;
          const py = y + (sy + 0.5) / samples;

          // Round launcher mask check
          let maskAlpha = 1;
          if (roundMask && Math.hypot(px - cx, py - cy) > minDim * 0.49) {
            maskAlpha = 0;
          }

          // Background emerald gradient
          let r = 0, g = 0, b = 0, a = 0;
          if (!transparentBg && maskAlpha > 0) {
            const t = clamp01((px / width + py / height) * 0.5);
            const radial = clamp01(1 - Math.hypot(px - cx, py - cy) / (minDim * 0.72));
            r = lerp(10, 4, t) + radial * 10;
            g = lerp(92, 34, t) + radial * 24;
            b = lerp(68, 25, t) + radial * 16;
            a = 255 * maskAlpha;

            // Subtle gold 8-point geometric frame border
            const dx = Math.abs(px - cx);
            const dy = Math.abs(py - cy);
            const rx = (px - cx) * Math.SQRT1_2 - (py - cy) * Math.SQRT1_2;
            const ry = (px - cx) * Math.SQRT1_2 + (py - cy) * Math.SQRT1_2;
            const sq1 = Math.max(dx, dy);
            const sq2 = Math.max(Math.abs(rx), Math.abs(ry));
            const frame = s * 0.315;
            const stroke = s * 0.011;
            if (Math.abs(sq1 - frame) < stroke || Math.abs(sq2 - frame) < stroke) {
              const alphaFrame = 0.22;
              r = lerp(r, 232, alphaFrame);
              g = lerp(g, 198, alphaFrame);
              b = lerp(b, 106, alphaFrame);
            }
          }

          // Crescent moon
          const dOuter = Math.hypot(px - moonCx, py - moonCy);
          const dCut = Math.hypot(px - cutoutCx, py - cutoutCy);
          const inMoon = dOuter <= outerR && dCut >= cutoutR;
          const inStar = pointInStar(px, py, starCx, starCy, starOuter, starInner);

          if ((inMoon || inStar) && maskAlpha > 0) {
            const tg = clamp01((py - (cy - s * 0.3)) / (s * 0.6));
            r = lerp(248, 198, tg);
            g = lerp(231, 148, tg);
            b = lerp(164, 46, tg);
            a = 255 * maskAlpha;
          }

          rSum += r;
          gSum += g;
          bSum += b;
          aSum += a;
        }
      }

      const idx = (y * width + x) * 4;
      const denom = samples * samples;
      buf[idx] = Math.round(rSum / denom);
      buf[idx + 1] = Math.round(gSum / denom);
      buf[idx + 2] = Math.round(bSum / denom);
      buf[idx + 3] = Math.round(aSum / denom);
    }
  }

  return encodePng(width, height, buf);
}

const androidRes = path.resolve(process.cwd(), 'android', 'app', 'src', 'main', 'res');
if (!fs.existsSync(androidRes)) {
  console.error('Android res directory not found:', androidRes);
  process.exit(1);
}

const densities = [
  { name: 'mdpi', icon: 48, fg: 108 },
  { name: 'hdpi', icon: 72, fg: 162 },
  { name: 'xhdpi', icon: 96, fg: 216 },
  { name: 'xxhdpi', icon: 144, fg: 324 },
  { name: 'xxxhdpi', icon: 192, fg: 432 },
];

for (const d of densities) {
  const dir = path.join(androidRes, `mipmap-${d.name}`);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'ic_launcher.png'), renderIcon(d.icon, d.icon, { iconScale: 0.96 }));
  fs.writeFileSync(
    path.join(dir, 'ic_launcher_round.png'),
    renderIcon(d.icon, d.icon, { roundMask: true, iconScale: 0.96 })
  );
  fs.writeFileSync(
    path.join(dir, 'ic_launcher_foreground.png'),
    renderIcon(d.fg, d.fg, { transparentBg: true, iconScale: 0.62 })
  );
}

// Splash screen drawables (portrait & landscape & default)
const splashTargets = [
  { dir: 'drawable', w: 480, h: 800, scale: 0.65 },
  { dir: 'drawable-port-mdpi', w: 320, h: 480, scale: 0.65 },
  { dir: 'drawable-port-hdpi', w: 480, h: 800, scale: 0.65 },
  { dir: 'drawable-port-xhdpi', w: 720, h: 1280, scale: 0.65 },
  { dir: 'drawable-port-xxhdpi', w: 960, h: 1600, scale: 0.65 },
  { dir: 'drawable-port-xxxhdpi', w: 1280, h: 1920, scale: 0.65 },
  { dir: 'drawable-land-mdpi', w: 480, h: 320, scale: 0.72 },
  { dir: 'drawable-land-hdpi', w: 800, h: 480, scale: 0.72 },
  { dir: 'drawable-land-xhdpi', w: 1280, h: 720, scale: 0.72 },
  { dir: 'drawable-land-xxhdpi', w: 1600, h: 960, scale: 0.72 },
  { dir: 'drawable-land-xxxhdpi', w: 1920, h: 1280, scale: 0.72 },
];

for (const s of splashTargets) {
  const dir = path.join(androidRes, s.dir);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'splash.png'), renderIcon(s.w, s.h, { iconScale: s.scale }));
}

console.log('Generated Hilal Android launcher icons & splash screens successfully.');

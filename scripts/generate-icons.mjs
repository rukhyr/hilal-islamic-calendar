import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

// Pure-Node PNG writer (zero external dependencies)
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

// Smooth waving green flag geometry in normalized icon space (0..1 centered at 0.5,0.5)
function renderGreenFlagIcon(width, height, { transparentBg = false, roundMask = false, iconScale = 1 } = {}) {
  const buf = Buffer.alloc(width * height * 4);
  const cx = width / 2;
  const cy = height / 2;
  const minDim = Math.min(width, height);
  const s = minDim * iconScale;

  // Pole normalized coordinates relative to (cx, cy) scaled by s
  const poleX = -0.22;
  const poleHalfW = 0.032;
  const poleTop = -0.29;
  const poleBottom = 0.33;
  const finialR = 0.052;
  const finialCy = poleTop - 0.015;

  // Flag cloth spans u = 0..1 from right edge of pole to waving right edge
  const flagLeft = poleX + poleHalfW * 0.7;
  const flagRight = 0.29;
  const flagWidth = flagRight - flagLeft;
  const flagBaseTop = -0.245;
  const flagBaseBottom = 0.105;

  const samples = 2; // 2x2 SSAA

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let rSum = 0, gSum = 0, bSum = 0, aSum = 0;

      for (let sy = 0; sy < samples; sy++) {
        for (let sx = 0; sx < samples; sx++) {
          const px = x + (sx + 0.5) / samples;
          const py = y + (sy + 0.5) / samples;

          if (roundMask && Math.hypot(px - cx, py - cy) > minDim * 0.49) {
            continue;
          }

          let c = [0, 0, 0, 0];

          // Warm cream-ivory background tile so the vibrant green flag pops sharply
          if (!transparentBg) {
            const gradT = clamp01((px / width + py / height) * 0.5);
            const radial = clamp01(1 - Math.hypot(px - cx, py - cy) / (minDim * 0.75));
            const br = lerp(252, 232, gradT) + radial * 4;
            const bg = lerp(248, 222, gradT) + radial * 3;
            const bb = lerp(239, 199, gradT) + radial * 2;
            c = [clamp01(br / 255) * 255, clamp01(bg / 255) * 255, clamp01(bb / 255) * 255, 1];
          }

          const nx = (px - cx) / s;
          const ny = (py - cy) / s;

          // Subtle grounded ellipse shadow below pole
          if (!transparentBg) {
            const shx = (nx - (poleX + 0.08)) / 0.14;
            const shy = (ny - (poleBottom + 0.015)) / 0.028;
            const sd = shx * shx + shy * shy;
            if (sd < 1) {
              c = alphaOver(c, 6, 78, 59, (1 - sd) * 0.16);
            }
          }

          // Waving flag cloth (smooth sinusoidal silk wave, zero moon, zero star)
          if (nx >= flagLeft && nx <= flagRight) {
            const u = (nx - flagLeft) / flagWidth;
            const waveAmp = 0.036 * Math.sin(u * Math.PI * 1.15);
            const wave = -Math.sin(u * Math.PI * 1.95) * (0.044 * (0.35 + 0.65 * u)) + waveAmp;
            const topY = flagBaseTop + wave;
            const botY = flagBaseBottom + wave - 0.012 * u;

            // Round trailing right corners subtly
            const cornerFade = u > 0.94 ? ((u - 0.94) / 0.06) * 0.016 : 0;
            if (ny >= topY + cornerFade && ny <= botY - cornerFade) {
              const v = clamp01((ny - topY) / Math.max(0.01, botY - topY));
              // Realistic silk ripple lighting along the wave slope
              const slope = Math.cos(u * Math.PI * 1.95);
              const sheen = clamp01(0.5 + 0.42 * slope - 0.22 * v);
              const topRim = v < 0.08 ? (1 - v / 0.08) * 0.32 : 0;

              let fr = lerp(5, 32, sheen) + topRim * 115;
              let fg = lerp(102, 198, sheen) + topRim * 45;
              let fb = lerp(58, 114, sheen) + topRim * 78;

              // Deepen fold shadow near trailing bottom-right
              const shade = 1 - u * 0.14 - v * 0.08;
              fr = clamp01((fr * shade) / 255) * 255;
              fg = clamp01((fg * shade) / 255) * 255;
              fb = clamp01((fb * shade) / 255) * 255;

              // Crisp slightly darker emerald hem along bottom/right
              if (v > 0.94 || u > 0.965) {
                fr *= 0.8;
                fg *= 0.84;
                fb *= 0.82;
              }
              c = alphaOver(c, fr, fg, fb, 1);
            }
          }

          // Antique Gold Flagpole (rounded vertical capsule)
          const dxPole = Math.abs(nx - poleX);
          const clampedPy = Math.max(poleTop, Math.min(poleBottom, ny));
          const distPole = Math.hypot(dxPole, ny - clampedPy);
          if (distPole <= poleHalfW) {
            const pt = clamp01((nx - (poleX - poleHalfW)) / (poleHalfW * 2));
            const highlight = Math.exp(-Math.pow((pt - 0.3) / 0.22, 2));
            const pr = lerp(158, 232, 1 - pt) + highlight * 22;
            const pg = lerp(112, 186, 1 - pt) + highlight * 28;
            const pb = lerp(24, 78, 1 - pt) + highlight * 45;
            c = alphaOver(c, Math.min(255, pr), Math.min(255, pg), Math.min(255, pb), 1);
          }

          // Golden finial sphere on top of pole
          const distFinial = Math.hypot(nx - poleX, ny - finialCy);
          if (distFinial <= finialR) {
            const hl = clamp01(1 - Math.hypot(nx - (poleX - finialR * 0.32), ny - (finialCy - finialR * 0.32)) / (finialR * 0.9));
            const fr = lerp(164, 255, hl);
            const fg = lerp(116, 238, hl);
            const fb = lerp(28, 178, hl);
            c = alphaOver(c, fr, fg, fb, 1);
          }

          rSum += c[0] * c[3];
          gSum += c[1] * c[3];
          bSum += c[2] * c[3];
          aSum += c[3] * 255;
        }
      }

      const idx = (y * width + x) * 4;
      const denom = samples * samples;
      const outA = aSum / denom;
      if (outA > 0) {
        const aNorm = outA / 255;
        buf[idx] = Math.round(clamp01(rSum / denom / aNorm / 255) * 255);
        buf[idx + 1] = Math.round(clamp01(gSum / denom / aNorm / 255) * 255);
        buf[idx + 2] = Math.round(clamp01(bSum / denom / aNorm / 255) * 255);
      } else {
        buf[idx] = 0;
        buf[idx + 1] = 0;
        buf[idx + 2] = 0;
      }
      buf[idx + 3] = Math.round(outA);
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
  fs.writeFileSync(path.join(dir, 'ic_launcher.png'), renderGreenFlagIcon(d.icon, d.icon, { iconScale: 0.94 }));
  fs.writeFileSync(
    path.join(dir, 'ic_launcher_round.png'),
    renderGreenFlagIcon(d.icon, d.icon, { roundMask: true, iconScale: 0.9 })
  );
  fs.writeFileSync(
    path.join(dir, 'ic_launcher_foreground.png'),
    renderGreenFlagIcon(d.fg, d.fg, { transparentBg: true, iconScale: 0.66 })
  );
}

const splashTargets = [
  { dir: 'drawable', w: 480, h: 800, scale: 0.56 },
  { dir: 'drawable-port-mdpi', w: 320, h: 480, scale: 0.56 },
  { dir: 'drawable-port-hdpi', w: 480, h: 800, scale: 0.56 },
  { dir: 'drawable-port-xhdpi', w: 720, h: 1280, scale: 0.56 },
  { dir: 'drawable-port-xxhdpi', w: 960, h: 1600, scale: 0.56 },
  { dir: 'drawable-port-xxxhdpi', w: 1280, h: 1920, scale: 0.56 },
  { dir: 'drawable-land-mdpi', w: 480, h: 320, scale: 0.66 },
  { dir: 'drawable-land-hdpi', w: 800, h: 480, scale: 0.66 },
  { dir: 'drawable-land-xhdpi', w: 1280, h: 720, scale: 0.66 },
  { dir: 'drawable-land-xxhdpi', w: 1600, h: 960, scale: 0.66 },
  { dir: 'drawable-land-xxxhdpi', w: 1920, h: 1280, scale: 0.66 },
];

for (const s of splashTargets) {
  const dir = path.join(androidRes, s.dir);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'splash.png'), renderGreenFlagIcon(s.w, s.h, { iconScale: s.scale }));
}

console.log('Generated Green Flag Android launcher icons & splash screens successfully.');

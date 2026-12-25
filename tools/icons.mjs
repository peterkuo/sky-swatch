// Minimalist archival sky swatch card icon generator (pure Node zlib PNG, zero deps).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function u32(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n >>> 0);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  return Buffer.concat([u32(data.length), input, u32(crc32(input))]);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function roundedMask(x, y, left, top, right, bottom, r) {
  const cx = clamp(x, left + r, right - r);
  const cy = clamp(y, top + r, bottom - r);
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= r * r;
}

function blend(bg, fg, alpha) {
  return [
    Math.round(lerp(bg[0], fg[0], alpha)),
    Math.round(lerp(bg[1], fg[1], alpha)),
    Math.round(lerp(bg[2], fg[2], alpha))
  ];
}

// Serene sky palette: slate-cerulean zenith -> misty horizon blue -> warm linen amber.
const STOPS = [
  [0.0, [58, 86, 122]],
  [0.46, [122, 152, 180]],
  [0.78, [202, 206, 204]],
  [1.0, [227, 198, 166]]
];

function sampleSky(t) {
  const u = clamp(t, 0, 1);
  for (let i = 0; i < STOPS.length - 1; i++) {
    const [t0, c0] = STOPS[i];
    const [t1, c1] = STOPS[i + 1];
    if (u >= t0 && u <= t1) {
      const k = (u - t0) / (t1 - t0);
      return [
        Math.round(lerp(c0[0], c1[0], k)),
        Math.round(lerp(c0[1], c1[1], k)),
        Math.round(lerp(c0[2], c1[2], k))
      ];
    }
  }
  return STOPS[STOPS.length - 1][1];
}

const PAPER = [245, 242, 235];
const MAT_LINE = [221, 216, 206];
const INK_BAR = [98, 108, 118];
const INK_SUB = [166, 168, 166];

mkdirSync('icons', { recursive: true });

for (const n of [180, 192, 512]) {
  const stride = n * 3 + 1;
  const raw = Buffer.alloc(stride * n);
  const padX = n * 0.145;
  const padTop = n * 0.135;
  const padBottom = n * 0.305;
  const radius = n * 0.045;
  const framePad = n * 0.03;
  const bar1Y0 = n * 0.765;
  const bar1Y1 = n * 0.798;
  const bar2Y0 = n * 0.822;
  const bar2Y1 = n * 0.844;
  const dotCx = n * 0.81;
  const dotCy = n * 0.804;
  const dotR = n * 0.022;

  for (let y = 0; y < n; y++) {
    raw[y * stride] = 0;
    for (let x = 0; x < n; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      let rgb = PAPER;

      // Subtle paper border hairline on outer frame (clean on dark/light home screens).
      if (px < framePad || px > n - framePad || py < framePad || py > n - framePad) {
        rgb = blend(PAPER, MAT_LINE, 0.32);
      }

      // Inner sky gradient swatch card window.
      if (roundedMask(px, py, padX, padTop, n - padX, n - padBottom, radius)) {
        const ty = (py - padTop) / (n - padBottom - padTop);
        const tx = (px - padX) / (n - padX * 2) - 0.5;
        rgb = sampleSky(ty + tx * 0.08);
        // Ultra-subtle horizon shimmer line near lower quarter of the sky field.
        const distHorizon = Math.abs(ty - 0.72);
        if (distHorizon < 0.012) {
          rgb = blend(rgb, [252, 249, 242], (1 - distHorizon / 0.012) * 0.28);
        }
      }

      // Minimalist archival chip caption lines in the lower paper mat.
      if (px >= padX && px <= n * 0.52 && py >= bar1Y0 && py <= bar1Y1) {
        rgb = INK_BAR;
      } else if (px >= padX && px <= n * 0.36 && py >= bar2Y0 && py <= bar2Y1) {
        rgb = INK_SUB;
      } else {
        const ddx = px - dotCx;
        const ddy = py - dotCy;
        if (ddx * ddx + ddy * ddy <= dotR * dotR) {
          rgb = [138, 158, 178];
        }
      }

      const off = y * stride + 1 + x * 3;
      raw[off] = rgb[0];
      raw[off + 1] = rgb[1];
      raw[off + 2] = rgb[2];
    }
  }

  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([u32(n), u32(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync(`icons/app-${n}.png`, png);
}
console.log('Generated icons/app-180.png, app-192.png, app-512.png');

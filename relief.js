// A height field in block coordinates. Each cell stores the last impression
// it prints. The uncut block starts at 0, the final raised details end at 4.
import { imageURL } from "./blocks.js";
const size = 640;
const margin = 32;
const width = size + 2 * margin;
const cells = width * width;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export async function carveMap(key) {
  const depth = new Uint8Array(cells);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = width;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  // Reverse the plate horizontally, as a printmaker would.
  ctx.translate(width, 0);
  ctx.scale(-1, 1);
  for (let i = 1; i <= 4; i++) {
    const img = new Image();
    const url = imageURL(key, 1 << (i - 1), Array(4).fill("#000000"));
    try {
      img.src = url;
      await img.decode();
      ctx.clearRect(0, 0, width, width);
      ctx.drawImage(img, margin, margin, size, size);
      const data = ctx.getImageData(0, 0, width, width).data;
      for (let j = 0; j < cells; j++) {
        if (depth[j] === i - 1 && data[4 * j + 3] >= 100) depth[j] = i;
      }
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  return depth;
}

function woodGrain() {
  const grain = new Int8Array(cells);
  let seed = 47;
  for (let y = 0; y < width; y++) {
    for (let x = 0; x < width; x++) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      const u =
        x +
        6 * Math.sin(y * 0.011 + x * 0.024) +
        2 * Math.sin(y * 0.036 + x * 0.075) +
        0.7 * Math.cos(y * 0.09 + x * 0.02);
      grain[y * width + x] =
        4 * Math.sin(u * 0.13) +
        3 * Math.sin(u * 0.66) +
        3 * Math.sin(u * 0.024) +
        4 * Math.sin(u * 1.9) +
        (seed / 4294967296 - 0.5) * 15;
    }
  }
  return grain;
}
let grain;
// Orthographic height-field renderer. Scan each column from the back of the
// block toward the viewer. A drop in height exposes a wall, a rise occludes it.
export function drawBlock(canvas, model, view, quick) {
  grain ??= woodGrain();
  const { depth, inks, position } = model;
  const { yaw, tilt } = view;
  const cos = Math.cos(yaw),
    sin = Math.sin(yaw),
    skew = Math.cos(tilt);
  const extent = Math.abs(cos) + Math.abs(sin);
  const dpr = quick ? 0.8 : Math.min(2.5, Math.max(1.6, devicePixelRatio));
  const W = Math.max(1, Math.round(canvas.clientWidth * dpr)),
    H = Math.max(1, Math.round(canvas.clientHeight * dpr));
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  const ctx = canvas.getContext("2d");
  const frame = ctx.createImageData(W, H),
    pixels = frame.data;
  const side = Math.min(W / extent, H / (skew * extent + 0.1)) * 0.96;
  const step = width / side;
  const cut = Math.max(1, Math.round(side * 0.024 * Math.sin(tilt)));
  const base = Math.round(side * 0.106 * Math.sin(tilt));
  const dx = (step * sin) / skew,
    dy = (step * cos) / skew;
  const pass = Math.ceil(position);
  const fraction = position - pass + 1;
  // The proof excludes the wood margin. Cut just ahead of the ink edge.
  const roller = margin + fraction * size;
  const wipe = fraction * (width + 10) + margin;
  const colors = inks.map((color) =>
    color
      .slice(1)
      .match(/../g)
      .map((c) => parseInt(c, 16))
  );
  const top = colors[pass - 1] || [235, 192, 136];
  const prior = colors[pass - 2] || [233, 192, 141];
  const start = Math.max(
    0,
    Math.floor((H - base - side * skew * extent) * 0.5) - 2
  );
  const end = H - start;
  for (let col = 0; col < W; col++) {
    const offset = (col - W * 0.5) * step;
    const back = start - (H - base) * 0.5;
    let x = width * 0.5 + cos * offset + dx * back;
    let y = width * 0.5 - sin * offset + dy * back;
    let prev = -1,
      prevIndex = -1,
      shadow = 0;
    for (let row = start; row <= end; row++, x += dx, y += dy) {
      const outside = x < 0 || x >= width || y < 0 || y >= width;
      if (outside && prev < 0) continue;
      const index = outside ? prevIndex : (y | 0) * width + (x | 0);
      const g = grain[index];
      const level = depth[index];
      const fresh = level === pass - 1 && x + g * 0.5 < wipe;
      const recessed = level < pass - 1 || fresh;
      const drop = outside ? base : recessed ? cut : 0;
      const sy = row + drop;
      if (prev >= 0 && sy > prev + 1) {
        const endGrain = Math.min(y, width - y) < Math.min(x, width - x);
        const light = outside ? (endGrain ? 1 : 0.83) : 0.75;
        for (let v = prev + 1; v < sy; v++) {
          const j = (v * W + col) * 4;
          const shade =
            g * 0.65 +
            ((v - prev) / Math.max(1, sy - prev)) * -20 +
            (v === prev + 1 ? 15 : 0);
          pixels[j] = 192 * light + shade;
          pixels[j + 1] = 127 * light + shade;
          pixels[j + 2] = 73 * light + shade;
          pixels[j + 3] = 255;
        }
        shadow = cut + 1;
      }
      if (outside) break;
      const j = (sy * W + col) * 4;
      if (recessed) {
        const edge = shadow > 0 ? (shadow * 32) / (cut + 1) : 0;
        const light = g - edge;
        pixels[j] = (fresh ? 246 : 222) + light;
        pixels[j + 1] = (fresh ? 210 : 173) + light;
        pixels[j + 2] = (fresh ? 155 : 119) + light;
      } else {
        const color = !pass || x < roller ? top : prior;
        const light = g * 0.6 + (sy <= prev ? 14 : 0);
        for (let c = 0; c < 3; c++) pixels[j + c] = color[c] + light;
      }
      pixels[j + 3] = 255;
      prev = sy;
      prevIndex = index;
      shadow--;
    }
  }
  ctx.putImageData(frame, 0, 0);
}

export function turntable(canvas, redraw) {
  const view = { yaw: -0.3, tilt: 0.72 };
  let anchor;
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    anchor = { x: e.clientX, y: e.clientY, ...view };
  };
  canvas.onpointermove = (e) => {
    if (!anchor || !canvas.hasPointerCapture(e.pointerId)) return;
    view.yaw =
      anchor.yaw + ((e.clientX - anchor.x) * Math.PI) / canvas.clientWidth;
    view.tilt = clamp(
      anchor.tilt + ((e.clientY - anchor.y) * 2) / canvas.clientHeight,
      0.06,
      1.33
    );
    redraw(true);
  };
  canvas.onlostpointercapture = () => {
    anchor = null;
    redraw();
  };
  canvas.onkeydown = (e) => {
    if (!e.key.startsWith("Arrow")) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.key === "ArrowLeft") view.yaw -= 0.15;
    if (e.key === "ArrowRight") view.yaw += 0.15;
    if (e.key === "ArrowUp") view.tilt = clamp(view.tilt - 0.12, 0.06, 1.33);
    if (e.key === "ArrowDown") view.tilt = clamp(view.tilt + 0.12, 0.06, 1.33);
    redraw();
  };
  return view;
}

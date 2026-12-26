// Truck-art brushes. Everything on the truck is painted with these onto 2D canvases.

export const C = {
  red: '#d4231c', deep: '#8f1022', marigold: '#ffb400', lemon: '#ffe04a', pink: '#ec2f8c', blush: '#ff9fc4',
  teal: '#00867d', sea: '#3cc7b4', cobalt: '#1c3fae', sky: '#6fc3f2', green: '#1c8a3b', leaf: '#7ccb3a',
  white: '#fff9ec', ink: '#200d33', orange: '#f26a1b', brown: '#7a3b16',
};

export function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

const TAU = Math.PI * 2;

export function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function shape(g, fill, line, width, path) {
  g.beginPath(); path(g);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (line) { g.strokeStyle = line; g.lineWidth = width; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
}

export function at(g, x, y, rot, scale, fn) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(scale, scale); fn(); g.restore();
}

function petal(g, len, wid) {
  g.moveTo(0, 0);
  g.bezierCurveTo(wid, -len * 0.3, wid, -len * 0.85, 0, -len);
  g.bezierCurveTo(-wid, -len * 0.85, -wid, -len * 0.3, 0, 0);
}

// Layered flower: each ring is a darker petal with a pale one inside and a white brush-stroke.
export function flower(g, x, y, r, a = C.pink, b = C.blush, heart = C.marigold, n = 9) {
  at(g, x, y, 0, r / 100, () => {
    for (let ring = 0; ring < 3; ring++) {
      const len = 100 - ring * 27, w = 34 - ring * 6;
      for (let i = 0; i < n; i++) {
        g.save(); g.rotate((i / n) * TAU + ring * (Math.PI / n));
        shape(g, ring % 2 ? b : a, C.ink, 3, () => petal(g, len, w));
        shape(g, ring % 2 ? a : b, null, 0, () => petal(g, len * 0.72, w * 0.5));
        g.restore();
      }
    }
    shape(g, heart, C.ink, 3, () => g.arc(0, 0, 19, 0, TAU));
    for (let i = 0; i < 7; i++) {
      const t = (i / 7) * TAU;
      shape(g, C.red, null, 0, () => g.arc(Math.cos(t) * 11, Math.sin(t) * 11, 3, 0, TAU));
    }
  });
}

export function leaf(g, x, y, len, rot, a = C.green, b = C.leaf) {
  at(g, x, y, rot, len / 100, () => {
    shape(g, a, C.ink, 3, () => petal(g, 100, 34));
    shape(g, b, null, 0, () => petal(g, 82, 17));
    shape(g, null, C.white, 3, () => { g.moveTo(0, -12); g.lineTo(0, -74); });
  });
}

export function spray(g, x, y, size, rot, colors = [C.pink, C.blush, C.marigold], n = 9) {
  at(g, x, y, rot, size / 100, () => {
    for (const s of [-1, 1]) {
      leaf(g, s * 45, 8, 105, s * 1.25);
      leaf(g, s * 38, -28, 88, s * 0.62);
      leaf(g, s * 36, 36, 82, s * 1.95);
    }
    flower(g, 0, 0, 74, ...colors, n);
  });
}

// Border of cut-out reflective tape ("chamak patti").
export function patti(g, x, y, w, h, colors = [C.red, C.lemon, C.teal], along = 'x') {
  g.save(); g.translate(x, y);
  if (along === 'y') { g.rotate(Math.PI / 2); g.scale(1, -1); [w, h] = [h, w]; }
  g.beginPath(); g.rect(0, 0, w, h); g.clip();
  g.fillStyle = colors[0]; g.fillRect(0, 0, w, h);
  const n = Math.max(1, Math.round(w / (h * 1.1))), s = w / n;
  for (let i = 0; i < n; i++) {
    const cx = (i + 0.5) * s;
    shape(g, colors[1], null, 0, () => { g.moveTo(cx - s / 2, h); g.lineTo(cx, h * 0.12); g.lineTo(cx + s / 2, h); });
    shape(g, colors[2], null, 0, () => { g.moveTo(cx - s * 0.27, h); g.lineTo(cx, h * 0.48); g.lineTo(cx + s * 0.27, h); });
    shape(g, C.white, null, 0, () => g.arc(cx + s / 2, h * 0.27, h * 0.12, 0, TAU));
  }
  g.fillStyle = C.ink; g.fillRect(0, 0, w, h * 0.05); g.fillRect(0, h * 0.95, w, h * 0.05);
  g.restore();
}

export function scallops(g, x, y, w, r, fill, line = C.ink, flip = 1) {
  const n = Math.round(w / (r * 2)), s = w / n;
  for (let i = 0; i < n; i++) {
    const cx = x + (i + 0.5) * s;
    shape(g, fill, line, r * 0.1, () => g.arc(cx, y, s / 2, 0, Math.PI, flip < 0));
    shape(g, C.white, null, 0, () => g.arc(cx, y + flip * s * 0.2, s * 0.09, 0, TAU));
  }
}

// Multi-lobed Mughal arch used as the frame of every painting.
export function arch(g, x, y, w, h) {
  const r = Math.min(w, h) * 0.2;
  g.moveTo(x, y + h); g.lineTo(x, y + r * 1.5);
  g.quadraticCurveTo(x, y + r * 0.85, x + w * 0.08, y + r * 0.85);
  g.quadraticCurveTo(x + w * 0.1, y + r * 0.35, x + w * 0.24, y + r * 0.4);
  g.quadraticCurveTo(x + w * 0.29, y + r * 0.08, x + w * 0.42, y + r * 0.12);
  g.quadraticCurveTo(x + w * 0.48, y + r * 0.08, x + w * 0.5, y - r * 0.12);
  g.quadraticCurveTo(x + w * 0.52, y + r * 0.08, x + w * 0.58, y + r * 0.12);
  g.quadraticCurveTo(x + w * 0.71, y + r * 0.08, x + w * 0.76, y + r * 0.4);
  g.quadraticCurveTo(x + w * 0.9, y + r * 0.35, x + w * 0.92, y + r * 0.85);
  g.quadraticCurveTo(x + w, y + r * 0.85, x + w, y + r * 1.5);
  g.lineTo(x + w, y + h); g.closePath();
}

export function framed(g, x, y, w, h, ground, colors, scene) {
  g.fillStyle = ground; g.fillRect(x, y, w, h);
  const m = Math.min(w, h) * 0.075;
  g.save(); g.beginPath(); arch(g, x + m, y + m * 1.5, w - m * 2, h - m * 2.4); g.clip();
  scene(x + m, y + m, w - m * 2, h - m * 1.9);
  g.restore();
  shape(g, null, C.ink, 20, () => arch(g, x + m, y + m * 1.5, w - m * 2, h - m * 2.4));
  shape(g, null, colors[0], 13, () => arch(g, x + m, y + m * 1.5, w - m * 2, h - m * 2.4));
  shape(g, null, C.white, 3, () => arch(g, x + m, y + m * 1.5, w - m * 2, h - m * 2.4));
  spray(g, x + m * 1.25, y + m * 1.35, m * 1.35, -0.7, colors.slice(1));
  spray(g, x + w - m * 1.25, y + m * 1.35, m * 1.35, 0.7, colors.slice(1));
}

export function skyWash(g, x, y, w, h, stops) {
  const l = g.createLinearGradient(0, y, 0, y + h);
  stops.forEach((c, i) => l.addColorStop(i / (stops.length - 1), c));
  g.fillStyle = l; g.fillRect(x, y, w, h);
}

export function sun(g, x, y, r) {
  for (let i = 0; i < 24; i++) {
    at(g, x, y, (i / 24) * TAU, r / 100, () => shape(g, i % 2 ? C.marigold : C.red, null, 0, () => {
      g.moveTo(-11, -96); g.lineTo(0, i % 2 ? -168 : -142); g.lineTo(11, -96);
    }));
  }
  shape(g, C.lemon, C.ink, r * 0.05, () => g.arc(x, y, r, 0, TAU));
  shape(g, C.marigold, null, 0, () => g.arc(x, y, r * 0.72, 0, TAU));
  shape(g, C.lemon, null, 0, () => g.arc(x - r * 0.12, y - r * 0.12, r * 0.45, 0, TAU));
}

export function cloud(g, x, y, s, fill = C.white, shade = C.sky) {
  at(g, x, y, 0, s / 100, () => {
    const lobes = [[-70, 10, 38], [-28, -18, 48], [28, -26, 52], [74, 6, 40], [0, 18, 46]];
    lobes.forEach(([a, b, r]) => shape(g, fill, C.ink, 7, () => g.arc(a, b, r, 0, TAU)));
    lobes.forEach(([a, b, r]) => shape(g, fill, null, 0, () => g.arc(a, b, r - 1, 0, TAU)));
    lobes.forEach(([a, b, r]) => shape(g, null, shade, 5, () => g.arc(a, b, r * 0.6, 0.6, 2.4)));
  });
}

export function mountains(g, x, y, w, peaks, a, b, snow = true) {
  peaks.forEach(([px, ph, pw]) => {
    const cx = x + px * w, half = (pw * w) / 2;
    shape(g, a, C.ink, 6, () => { g.moveTo(cx - half, y); g.lineTo(cx, y - ph); g.lineTo(cx + half, y); });
    shape(g, b, null, 0, () => { g.moveTo(cx, y - ph); g.lineTo(cx + half, y); g.lineTo(cx + half * 0.12, y); g.lineTo(cx - half * 0.06, y - ph * 0.5); });
    if (snow) shape(g, C.white, C.ink, 4, () => {
      g.moveTo(cx, y - ph); g.lineTo(cx + half * 0.3, y - ph * 0.7); g.lineTo(cx + half * 0.12, y - ph * 0.76);
      g.lineTo(cx, y - ph * 0.64); g.lineTo(cx - half * 0.13, y - ph * 0.77); g.lineTo(cx - half * 0.3, y - ph * 0.7); g.closePath();
    });
  });
}

// Flying bird with an envelope in its beak.
export function courier(g, x, y, s, body = C.white, wing = C.cobalt, tip = C.pink, letter = true) {
  at(g, x, y, 0, s / 100, () => {
    for (let i = 0; i < 4; i++) at(g, -62, 6, -1.75 + i * 0.17, 1, () => {
      shape(g, i % 2 ? tip : wing, C.ink, 3, () => petal(g, 78, 11));
    });
    for (let i = 0; i < 6; i++) at(g, -8, -10, -0.95 + i * 0.2, 1, () => {
      shape(g, [wing, tip, C.lemon][i % 3], C.ink, 3, () => petal(g, 116 - i * 5, 14));
      shape(g, null, C.white, 2.5, () => { g.moveTo(0, -30); g.lineTo(0, -80); });
    });
    shape(g, body, C.ink, 4, () => {
      g.moveTo(-72, 8); g.bezierCurveTo(-40, -30, 16, -34, 40, -26);
      g.bezierCurveTo(50, -50, 84, -48, 86, -24); g.bezierCurveTo(84, 0, 60, 34, 6, 34); g.bezierCurveTo(-30, 34, -56, 22, -72, 8);
    });
    for (let i = 0; i < 5; i++) shape(g, null, tip, 4, () => g.arc(-30 + i * 17, 12, 9, 0.2, 2.9));
    for (let i = 0; i < 4; i++) at(g, 2, 4, 0.7 + i * 0.22, 1, () => {
      shape(g, i % 2 ? C.lemon : wing, C.ink, 3, () => { g.moveTo(0, 0); g.bezierCurveTo(-12, 30, -34, 60, -62, 74); g.bezierCurveTo(-40, 40, -30, 14, 0, 0); });
    });
    shape(g, C.marigold, C.ink, 3, () => { g.moveTo(84, -32); g.lineTo(108, -22); g.lineTo(84, -16); g.closePath(); });
    shape(g, C.ink, null, 0, () => g.arc(66, -28, 5.5, 0, TAU));
    shape(g, C.white, null, 0, () => g.arc(68, -30, 2, 0, TAU));
    if (letter) at(g, 122, -4, 0.18, 1, () => {
      shape(g, C.white, C.ink, 4, () => g.rect(-28, -18, 56, 38));
      shape(g, null, C.ink, 3, () => { g.moveTo(-28, -18); g.lineTo(0, 6); g.lineTo(28, -18); });
      shape(g, C.red, null, 0, () => g.arc(0, 5, 7, 0, TAU));
    });
  });
}

export function peacock(g, x, y, s, flip = 1) {
  g.save(); g.translate(x, y); g.scale((flip * s) / 100, s / 100);
  const eye = (r) => {
    shape(g, C.leaf, C.ink, 2, () => g.ellipse(0, -r, 13, 18, 0, 0, TAU));
    shape(g, C.marigold, null, 0, () => g.ellipse(0, -r + 1, 9, 13, 0, 0, TAU));
    shape(g, C.cobalt, null, 0, () => g.ellipse(0, -r + 3, 5.5, 8, 0, 0, TAU));
    shape(g, C.white, null, 0, () => g.arc(-1.5, -r - 1, 2, 0, TAU));
  };
  [[172, 17, C.green], [134, 15, C.teal], [96, 12, C.sea]].forEach(([r, n, col], k) => {
    for (let i = 0; i < n; i++) {
      g.save(); g.rotate(-1.62 + (i / (n - 1)) * 3.24);
      shape(g, col, C.ink, 2.4, () => petal(g, r + 20, 20 - k * 2));
      shape(g, null, C.lemon, 1.6, () => { g.moveTo(0, -30); g.lineTo(0, -r + 18); });
      eye(r); g.restore();
    }
  });
  shape(g, C.cobalt, C.ink, 4, () => {
    g.moveTo(-34, 62); g.bezierCurveTo(-46, 10, -22, -12, -13, -40); g.bezierCurveTo(-10, -72, 24, -76, 26, -52);
    g.bezierCurveTo(28, -38, 14, -34, 16, -12); g.bezierCurveTo(26, 14, 40, 26, 30, 62); g.closePath();
  });
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - (r === 0 ? 1 : 0); i++) {
    shape(g, null, C.sky, 3, () => g.arc(-19 + i * 13 + (r === 0 ? 6 : 0), 2 + r * 15, 6, 0.1, 3));
  }
  shape(g, C.marigold, C.ink, 3, () => { g.moveTo(25, -58); g.lineTo(46, -49); g.lineTo(24, -44); g.closePath(); });
  shape(g, C.white, C.ink, 2, () => g.arc(12, -56, 7, 0, TAU));
  shape(g, C.ink, null, 0, () => g.arc(13, -56, 3.4, 0, TAU));
  for (let i = -1; i < 2; i++) {
    shape(g, null, C.ink, 3, () => { g.moveTo(8, -68); g.lineTo(8 + i * 10, -88); });
    shape(g, C.pink, C.ink, 2, () => g.arc(8 + i * 10, -91, 4.5, 0, TAU));
  }
  g.restore();
}

export function crate(g, x, y, s, a = C.orange, b = C.marigold) {
  at(g, x, y, 0, s / 100, () => {
    shape(g, a, C.ink, 6, () => g.rect(-50, -100, 100, 100));
    shape(g, b, null, 0, () => g.rect(-38, -88, 76, 76));
    shape(g, a, C.ink, 4, () => { g.moveTo(-38, -88); g.lineTo(-24, -88); g.lineTo(38, -12); g.lineTo(24, -12); g.closePath(); });
    flower(g, 0, -50, 25, C.pink, C.white, C.lemon, 7);
  });
}

export function water(g, x, y, w, h, a = C.cobalt, b = C.sky) {
  g.fillStyle = a; g.fillRect(x, y, w, h);
  const r = h * 0.17;
  for (let row = 0; row * r * 1.5 < h + r; row++) {
    for (let i = -1; i * r * 2 < w + r * 2; i++) {
      const cx = x + i * r * 2 + (row % 2) * r, cy = y + row * r * 1.5;
      shape(g, null, b, r * 0.18, () => g.arc(cx, cy, r * 0.82, 0.1, Math.PI - 0.1));
      shape(g, null, C.white, r * 0.09, () => g.arc(cx, cy, r * 0.5, 0.3, Math.PI - 0.3));
    }
  }
}

export function lotus(g, x, y, s, a = C.pink, b = C.blush) {
  at(g, x, y, 0, s / 100, () => {
    for (const [rot, len] of [[-1.25, 80], [1.25, 80], [-0.8, 92], [0.8, 92], [-0.4, 100], [0.4, 100], [0, 104]]) {
      g.save(); g.rotate(rot);
      shape(g, a, C.ink, 4, () => petal(g, len, 26)); shape(g, b, null, 0, () => petal(g, len * 0.75, 13));
      g.restore();
    }
  });
}

export function lettering(g, text, x, y, size, { font = 'Rakkas', fill = C.lemon, line = C.ink, drop = C.red, align = 'center', max } = {}) {
  g.save();
  g.font = `400 ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (max) { const w = g.measureText(text).width; if (w > max) g.font = `400 ${(size * max) / w}px ${font}`; }
  if (drop) for (let i = 8; i > 0; i--) { g.fillStyle = drop; g.strokeStyle = line; g.lineWidth = size * 0.05; const o = (i * size) / 110; if (i === 8) g.strokeText(text, x + o, y + o); g.fillText(text, x + o, y + o); }
  g.strokeStyle = line; g.lineWidth = size * 0.07; g.strokeText(text, x, y);
  g.fillStyle = fill; g.fillText(text, x, y);
  g.restore();
}

export function lattice(g, x, y, w, h, s, a, b, dot = C.lemon) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = a; g.fillRect(x, y, w, h);
  for (let j = 0; j <= h / s + 1; j++) for (let i = 0; i <= w / s + 1; i++) {
    const cx = x + i * s, cy = y + j * s;
    shape(g, b, C.ink, s * 0.03, () => { g.moveTo(cx, cy - s * 0.42); g.lineTo(cx + s * 0.42, cy); g.lineTo(cx, cy + s * 0.42); g.lineTo(cx - s * 0.42, cy); g.closePath(); });
    shape(g, dot, null, 0, () => g.arc(cx, cy, s * 0.13, 0, TAU));
    shape(g, C.white, null, 0, () => g.arc(cx + s / 2, cy + s / 2, s * 0.07, 0, TAU));
  }
  g.restore();
}

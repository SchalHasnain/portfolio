// The painted faces of the truck.
import {
  C, canvas, rng, at, flower, leaf, spray, patti, scallops, framed, skyWash, sun, cloud, mountains,
  courier, peacock, crate, water, lotus, lettering, lattice,
} from './paint.js';

const TAU = Math.PI * 2;

// Six paintings of the work, front of truck to back, then three projects.
const scenes = {
  // Market data: a price chart painted as a mountain range.
  market(g, x, y, w, h) {
    skyWash(g, x, y, w, h, ['#ff7a3c', '#ffc24b', '#fff0a8']);
    sun(g, x + w * 0.27, y + h * 0.36, h * 0.12);
    mountains(g, x, y + h * 0.8, w, [[0.12, h * 0.26, 0.4], [0.86, h * 0.56, 0.5], [0.6, h * 0.46, 0.44], [0.36, h * 0.33, 0.4]], C.cobalt, C.teal);
    const pts = [[0.03, 0.72], [0.14, 0.52], [0.24, 0.64], [0.37, 0.44], [0.48, 0.57], [0.61, 0.3], [0.71, 0.43], [0.86, 0.21]];
    for (const [c, l] of [[C.ink, 26], [C.lemon, 15]]) {
      g.beginPath(); pts.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + a * w, y + b * h));
      g.strokeStyle = c; g.lineWidth = l; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke();
    }
    pts.forEach(([a, b], i) => flower(g, x + a * w, y + b * h, h * (i === 7 ? 0.085 : 0.045), C.red, C.white, C.lemon, 8));
    water(g, x, y + h * 0.78, w, h * 0.24, C.cobalt, C.sky);
    [0.2, 0.5, 0.8].forEach((a, i) => lotus(g, x + a * w, y + h * (0.93 + (i % 2) * 0.03), h * 0.13));
  },
  // A million events a day: birds carrying letters.
  events(g, x, y, w, h) {
    skyWash(g, x, y, w, h, ['#0a5fb4', '#37aee0', '#c6f0ea']);
    cloud(g, x + w * 0.2, y + h * 0.24, h * 0.14); cloud(g, x + w * 0.8, y + h * 0.42, h * 0.12);
    mountains(g, x, y + h * 1.0, w, [[0.1, h * 0.3, 0.5], [0.9, h * 0.34, 0.5], [0.5, h * 0.22, 0.6]], C.green, C.leaf, false);
    const col = [[C.white, C.red, C.marigold], [C.lemon, C.pink, C.red], [C.white, C.red, C.pink], [C.blush, C.teal, C.lemon]];
    [[0.33, 0.22, 0.085], [0.7, 0.2, 0.08], [0.24, 0.42, 0.105], [0.69, 0.4, 0.125], [0.31, 0.66, 0.14], [0.77, 0.66, 0.1]].forEach(([a, b, s], i) =>
      courier(g, x + a * w, y + b * h, h * s, ...col[i % 4]));
  },
  // CRM platforms for 100+ clients: a walled garden of houses.
  clients(g, x, y, w, h) {
    skyWash(g, x, y, w, h, ['#ec2f8c', '#ff8fb8', '#ffe2b0']);
    cloud(g, x + w * 0.22, y + h * 0.25, h * 0.1, C.white, C.blush); cloud(g, x + w * 0.76, y + h * 0.22, h * 0.12, C.white, C.blush);
    const house = (cx, by, s, a, b) => at(g, cx, by, 0, s / 100, () => {
      g.lineWidth = 5; g.strokeStyle = C.ink;
      g.fillStyle = a; g.beginPath(); g.rect(-46, -84, 92, 84); g.fill(); g.stroke();
      g.fillStyle = b; g.beginPath(); g.moveTo(-54, -82); g.lineTo(-30, -128); g.lineTo(30, -128); g.lineTo(54, -82); g.closePath(); g.fill(); g.stroke();
      g.lineWidth = 3; [-1, 0, 1].forEach((q) => { g.beginPath(); g.moveTo(q * 15, -128); g.lineTo(q * 27, -84); g.stroke(); });
      g.lineWidth = 5; g.beginPath(); g.moveTo(0, -128); g.lineTo(0, -164); g.stroke();
      g.fillStyle = a; g.beginPath(); g.moveTo(0, -164); g.lineTo(30, -153); g.lineTo(0, -142); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = C.ink; g.beginPath(); g.moveTo(-15, 0); g.lineTo(-15, -34); g.quadraticCurveTo(-15, -52, 0, -58); g.quadraticCurveTo(15, -52, 15, -34); g.lineTo(15, 0); g.fill();
      g.fillStyle = C.lemon; [-31, 31].forEach((q) => { g.beginPath(); g.arc(q, -50, 8, 0, TAU); g.fill(); g.stroke(); });
      scallops(g, -46, -82, 92, 8, C.white, C.ink, 1);
    });
    const cols = [[C.white, C.teal], [C.lemon, C.red], [C.sea, C.cobalt], [C.orange, C.lemon], [C.blush, C.green]];
    [[0.24, 0.6, 0.18], [0.5, 0.56, 0.21], [0.76, 0.6, 0.18], [0.12, 0.8, 0.23], [0.37, 0.8, 0.25], [0.63, 0.8, 0.25], [0.88, 0.8, 0.23]].forEach(([a, b, s], i) => house(x + a * w, y + b * h, h * s, ...cols[i % 5]));
    g.fillStyle = C.green; g.fillRect(x, y + h * 0.79, w, h * 0.3);
    for (let i = 0; i < 9; i++) spray(g, x + (i + 0.3) * w * 0.12, y + h * (0.88 + (i % 2) * 0.05), h * 0.085, 0, [[C.red, C.blush, C.lemon], [C.white, C.sky, C.red], [C.marigold, C.lemon, C.red]][i % 3], 8);
  },
  // 500 GB moved: crates hauled over a pass to the clouds.
  haul(g, x, y, w, h) {
    skyWash(g, x, y, w, h, ['#00736e', '#3cc7b4', '#fdf3b0']);
    cloud(g, x + w * 0.74, y + h * 0.25, h * 0.19); cloud(g, x + w * 0.44, y + h * 0.2, h * 0.1);
    mountains(g, x, y + h * 0.88, w, [[0.2, h * 0.34, 0.6], [0.8, h * 0.4, 0.7]], C.pink, C.deep, false);
    const road = (c, l, dash = []) => { g.beginPath(); g.moveTo(x + w * 0.02, y + h * 0.94); g.bezierCurveTo(x + w * 0.5, y + h * 0.98, x + w * 0.2, y + h * 0.62, x + w * 0.5, y + h * 0.62); g.bezierCurveTo(x + w * 0.78, y + h * 0.62, x + w * 0.62, y + h * 0.42, x + w * 0.74, y + h * 0.34); g.strokeStyle = c; g.lineWidth = l; g.setLineDash(dash); g.stroke(); g.setLineDash([]); };
    g.fillStyle = C.green; g.fillRect(x, y + h * 0.86, w, h * 0.2);
    road(C.ink, h * 0.13); road(C.lemon, h * 0.105); road(C.ink, 6, [26, 22]);
    [[0.08, 0.93, 0.15], [0.27, 0.85, 0.14], [0.41, 0.66, 0.12], [0.6, 0.6, 0.105], [0.69, 0.44, 0.085]].forEach(([a, b, s], i) =>
      crate(g, x + a * w, y + b * h, h * s, [C.orange, C.cobalt, C.red, C.teal, C.pink][i], [C.lemon, C.sky, C.blush, C.sea, C.lemon][i]));
    for (let i = 0; i < 5; i++) spray(g, x + w * (0.48 + i * 0.12), y + h * (0.92 - (i % 2) * 0.04), h * 0.08, 0, [C.red, C.blush, C.lemon], 8);
  },
  // Event Relay: one big courier among many destinations.
  relay(g, x, y, w, h) {
    skyWash(g, x, y, w, h, ['#5b1a8b', '#ec2f8c', '#ffb400']);
    for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; at(g, x + w * 0.46, y + h * 0.5, a, 1, () => { g.fillStyle = i % 2 ? 'rgba(255,224,74,.5)' : 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-w * 0.1, -w); g.lineTo(w * 0.1, -w); g.fill(); }); }
    courier(g, x + w * 0.43, y + h * 0.52, h * 0.34, C.white, C.cobalt, C.red);
    [[0.13, 0.24, 0.09], [0.86, 0.22, 0.09], [0.87, 0.74, 0.1], [0.12, 0.78, 0.09]].forEach(([a, b, s], i) => courier(g, x + a * w, y + b * h, h * s, [C.lemon, C.blush, C.white, C.sky][i], C.teal, C.marigold));
    for (let i = 0; i < 9; i++) spray(g, x + (i + 0.4) * w * 0.12, y + h * 1.0, h * 0.09, 0, [C.lemon, C.white, C.red], 8);
  },
  // AI agents: a garlanded robot carrying out errands.
  agents(g, x, y, w, h) {
    skyWash(g, x, y, w, h, ['#1c3fae', '#6fc3f2', '#fff0a8']);
    for (let i = 0; i < 22; i++) at(g, x + w * 0.5, y + h * 0.5, (i / 22) * TAU, 1, () => { g.fillStyle = i % 2 ? 'rgba(255,224,74,.5)' : 'rgba(255,255,255,.14)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-w * 0.13, -w); g.lineTo(w * 0.13, -w); g.fill(); });
    at(g, x + w / 2, y + h * 0.53, 0, h / 640, () => {
      const box = (a, b, c, d, r, f) => { g.beginPath(); g.roundRect(a, b, c, d, r); g.fillStyle = f; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 7; g.stroke(); };
      const limb = (pts, c) => { for (const [k, l] of [[C.ink, 34], [c, 22]]) { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.strokeStyle = k; g.lineWidth = l; g.lineCap = g.lineJoin = 'round'; g.stroke(); } };
      limb([[-84, 20], [-150, 40], [-158, -44]], C.marigold); limb([[84, 20], [150, 40], [158, -44]], C.marigold);
      limb([[-40, 120], [-44, 196]], C.marigold); limb([[40, 120], [44, 196]], C.marigold);
      box(-90, -26, 180, 158, 26, C.red); patti(g, -84, 100, 168, 24, [C.cobalt, C.lemon, C.white]); flower(g, 0, 40, 52, C.white, C.pink, C.marigold, 10);
      box(-78, -178, 156, 126, 30, C.teal); box(-60, -152, 120, 62, 22, C.ink);
      g.fillStyle = C.lemon; [-28, 28].forEach((q) => { g.beginPath(); g.arc(q, -121, 15, 0, TAU); g.fill(); });
      g.strokeStyle = C.white; g.lineWidth = 6; g.beginPath(); g.arc(0, -84, 20, 0.3, 2.84); g.stroke();
      g.strokeStyle = C.ink; g.lineWidth = 7; g.beginPath(); g.moveTo(0, -178); g.lineTo(0, -214); g.stroke(); flower(g, 0, -226, 28, C.pink, C.white, C.lemon, 8);
      for (let i = 0; i < 9; i++) { const a = Math.PI * (0.08 + i * 0.105); flower(g, Math.cos(a) * 88, -54 + Math.sin(a) * 44, 17, i % 2 ? C.marigold : C.red, C.lemon, C.white, 7); }
      box(-206, -112, 96, 66, 6, C.white); g.strokeStyle = C.ink; g.lineWidth = 5; g.beginPath(); g.moveTo(-206, -112); g.lineTo(-158, -76); g.lineTo(-110, -112); g.stroke();
      box(118, -134, 80, 92, 6, C.white); g.strokeStyle = C.green; g.lineWidth = 13; g.beginPath(); g.moveTo(136, -88); g.lineTo(153, -70); g.lineTo(182, -110); g.stroke();
    });
    for (let i = 0; i < 6; i++) spray(g, x + (i + 0.4) * w * 0.19, y + h * (0.94 - (i % 2) * 0.03), h * 0.085, 0, [[C.red, C.blush, C.lemon], [C.white, C.sky, C.red]][i % 2], 8);
  },
  // Integrations: a telephone and a stack of coins on one shelf, calls ringing out.
  calls(g, x, y, w, h) {
    skyWash(g, x, y, w, h, ['#5b1a8b', '#c2256f', '#ffb400']);
    for (let i = 5; i > 0; i--) { g.beginPath(); g.arc(x + w * 0.47, y + h * 0.4, h * 0.105 * i, 0, TAU); g.fillStyle = i % 2 ? 'rgba(255,224,74,.34)' : 'rgba(255,255,255,.16)'; g.fill(); }
    at(g, x + w * 0.47, y + h * 0.56, 0, h / 640, () => {
      const st = (f, l = 8) => { g.fillStyle = f; g.fill(); g.strokeStyle = C.ink; g.lineWidth = l; g.lineJoin = 'round'; g.stroke(); };
      g.beginPath(); g.moveTo(-126, 120); g.bezierCurveTo(-118, 20, -80, -34, -56, -52); g.lineTo(56, -52); g.bezierCurveTo(80, -34, 118, 20, 126, 120); g.closePath(); st(C.red);
      patti(g, -120, 92, 240, 28, [C.cobalt, C.lemon, C.white]);
      g.beginPath(); g.moveTo(-168, -72); g.bezierCurveTo(-170, -176, 170, -176, 168, -72); g.lineTo(92, -62); g.bezierCurveTo(90, -108, -90, -108, -92, -62); g.closePath(); st(C.cobalt);
      patti(g, -52, -138, 104, 20, [C.pink, C.lemon, C.white]);
      g.beginPath(); g.arc(0, 28, 64, 0, TAU); st(C.lemon);
      for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; g.beginPath(); g.arc(Math.cos(a) * 46, 28 + Math.sin(a) * 46, 9, 0, TAU); g.fillStyle = C.ink; g.fill(); }
      flower(g, 0, 28, 31, C.pink, C.white, C.marigold, 9);
    });
    for (const [a, n] of [[0.8, 5], [0.9, 3]]) for (let i = 0; i < n; i++) { g.beginPath(); g.ellipse(x + w * a, y + h * (0.75 - i * 0.036), h * 0.062, h * 0.025, 0, 0, TAU); g.fillStyle = i % 2 ? C.lemon : C.marigold; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 6; g.stroke(); }
    g.fillStyle = C.teal; g.fillRect(x, y + h * 0.77, w, h * 0.3); patti(g, x, y + h * 0.765, w, 34, [C.ink, C.lemon, C.red]);
    for (let i = 0; i < 6; i++) spray(g, x + (i + 0.4) * w * 0.19, y + h * 0.92, h * 0.085, 0, [[C.marigold, C.lemon, C.red], [C.white, C.blush, C.red]][i % 2], 8);
  },
  // This portfolio: a painted truck on a painted truck.
  truck(g, x, y, w, h) {
    skyWash(g, x, y, w, h, ['#00867d', '#3cc7b4', '#fff0a8']);
    sun(g, x + w * 0.85, y + h * 0.32, h * 0.1);
    mountains(g, x, y + h * 0.8, w, [[0.12, h * 0.36, 0.42], [0.88, h * 0.4, 0.44]], C.cobalt, C.sky);
    g.fillStyle = C.green; g.fillRect(x, y + h * 0.76, w, h * 0.3); g.fillStyle = '#4a3a63'; g.fillRect(x, y + h * 0.83, w, h * 0.1);
    at(g, x + w * 0.5, y + h * 0.86, 0, h / 460, () => {
      const st = (f) => { g.fillStyle = f; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 7; g.lineJoin = 'round'; g.stroke(); };
      g.beginPath(); g.rect(-240, -232, 300, 190); st(C.red);
      patti(g, -236, -228, 292, 28, [C.cobalt, C.lemon, C.red]); patti(g, -236, -74, 292, 28, [C.ink, C.sea, C.pink]);
      [C.teal, C.cobalt, C.pink].forEach((c, i) => { g.beginPath(); g.rect(-228 + i * 97, -194, 86, 114); st(c); flower(g, -185 + i * 97, -137, 38, C.white, C.lemon, C.red, 9); });
      g.beginPath(); g.moveTo(60, -42); g.lineTo(60, -176); g.lineTo(158, -176); g.lineTo(178, -102); g.lineTo(196, -96); g.lineTo(196, -42); g.closePath(); st(C.orange);
      g.beginPath(); g.moveTo(94, -158); g.lineTo(148, -158); g.lineTo(162, -104); g.lineTo(94, -104); g.closePath(); st(C.ink);
      g.beginPath(); g.moveTo(52, -180); g.lineTo(176, -180); g.lineTo(226, -272); g.lineTo(60, -236); g.closePath(); st(C.cobalt); flower(g, 140, -218, 30, C.pink, C.white, C.marigold, 9);
      for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(-228 + i * 25, -240, 13, Math.PI, 0); st([C.lemon, C.pink, C.sea, C.white][i % 4]); }
      for (const q of [-170, -96, 128]) { g.beginPath(); g.arc(q, -30, 38, 0, TAU); st(C.ink); flower(g, q, -30, 27, C.red, C.white, C.lemon, 9); }
    });
    for (let i = 0; i < 9; i++) spray(g, x + (i + 0.4) * w * 0.12, y + h * 0.99, h * 0.075, 0, [[C.red, C.blush, C.lemon], [C.white, C.sky, C.red]][i % 2], 8);
  },
  // Import Desk: contact cards sorted into rows, planted like a flower bed.
  importer(g, x, y, w, h) {
    skyWash(g, x, y, w, h, ['#ffb400', '#ffe04a', '#fff9ec']);
    const cols = [C.red, C.cobalt, C.teal, C.pink, C.green];
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) {
      const cw = w * 0.128, ch = h * 0.155, cx = x + w * (0.075 + i * 0.145), cy = y + h * (0.24 + r * 0.185);
      const bad = r === 2 && i === 4;
      at(g, cx + cw / 2, cy + ch / 2, bad ? 0.28 : 0, 1, () => {
        g.lineWidth = 6; g.strokeStyle = C.ink; g.fillStyle = bad ? C.red : C.white;
        g.beginPath(); g.rect(-cw / 2, -ch / 2, cw, ch); g.fill(); g.stroke();
        flower(g, -cw * 0.27, 0, ch * 0.3, bad ? C.ink : cols[(i + r) % 5], C.white, C.lemon, 8);
        g.lineWidth = 9; g.strokeStyle = bad ? C.white : cols[(i + r) % 5];
        [-0.2, 0.05, 0.3].forEach((q, k) => { g.beginPath(); g.moveTo(cw * 0.04, ch * q); g.lineTo(cw * (0.4 - k * 0.08), ch * q); g.stroke(); });
      });
    }
  },
};

function plate(g, x, y, w, h, text) {
  g.fillStyle = C.ink; g.fillRect(x, y, w, h);
  g.fillStyle = C.red; g.fillRect(x + 8, y + 8, w - 16, h - 16);
  lettering(g, text, x + w / 2, y + h * 0.54, h * 0.72, { max: w * 0.88, drop: null });
}

// Side wall. Panels run left to right in `list`.
export function sideWall(list) {
  const W = 6144, H = 1500, [c, g] = canvas(W, H);
  g.fillStyle = C.red; g.fillRect(0, 0, W, H);
  patti(g, 0, 0, W, 96, [C.cobalt, C.marigold, C.red]);
  g.fillStyle = C.teal; g.fillRect(0, 96, W, 76);
  for (let i = 0; i < 69; i++) flower(g, (i + 0.5) * (W / 69), 134, 31, i % 2 ? C.pink : C.white, i % 2 ? C.white : C.sky, C.marigold, 8);
  const top = 190, bottom = 1220, gap = 62, w = (W - gap * (list.length + 1)) / list.length;
  const grounds = [C.teal, C.red, C.cobalt, C.deep];
  const rims = [[C.lemon, C.pink, C.white, C.marigold], [C.lemon, C.white, C.sky, C.red], [C.marigold, C.red, C.blush, C.lemon], [C.sea, C.marigold, C.lemon, C.red]];
  list.forEach(([name], i) => {
    const x = gap + i * (w + gap);
    framed(g, x, top, w, bottom - top, grounds[i % 4], rims[i % 4], (...b) => scenes[name](g, ...b));
  });
  for (let i = 0; i <= list.length; i++) patti(g, i * (w + gap), 172, gap, bottom - 172, [C.ink, C.lemon, C.red], 'y');
  patti(g, 0, bottom, W, 70, [C.ink, C.sea, C.pink]);
  lattice(g, 0, bottom + 70, W, 210, 105, C.marigold, C.red);
  list.forEach(([, text], i) => plate(g, gap + i * (w + gap) + w * 0.12, bottom + 90, w * 0.76, 170, text));
  return c;
}

export const leftWall = () => sideWall([['market', 'Market data'], ['events', '1M+ events a day'], ['clients', '100+ clients'], ['haul', '500 GB moved'], ['agents', 'AI agents'], ['calls', 'Integrations']]);
export const rightWall = () => sideWall([['relay', 'Event Relay'], ['importer', 'Import Desk'], ['truck', 'This truck']]);

// The crown over the cab.
export function crown() {
  const W = 2048, H = 1024, [c, g] = canvas(W, H);
  const l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, C.cobalt); l.addColorStop(1, C.pink);
  g.fillStyle = l; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) at(g, W / 2, H * 1.05, -1.5 + (i / 39) * 3, 1, () => { g.fillStyle = i % 2 ? 'rgba(255,180,0,.55)' : 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-44, -1500); g.lineTo(44, -1500); g.fill(); });
  peacock(g, W * 0.5, H * 0.52, 205);
  courier(g, W * 0.2, H * 0.4, 165, C.white, C.red, C.lemon, false);
  g.save(); g.translate(W, 0); g.scale(-1, 1); courier(g, W * 0.2, H * 0.4, 165, C.white, C.red, C.lemon, false); g.restore();
  for (let i = 0; i < 17; i++) spray(g, (i + 0.5) * (W / 17), H * 0.055, 62, 0, i % 2 ? [C.red, C.blush, C.lemon] : [C.white, C.sky, C.red], 8);
  patti(g, 0, H * 0.63, W, 48, [C.ink, C.lemon, C.red]);
  g.fillStyle = C.red; g.fillRect(0, H * 0.677, W, H * 0.26);
  spray(g, 105, H * 0.805, 120, 0, [C.marigold, C.lemon, C.red]); spray(g, W - 105, H * 0.805, 120, 0, [C.marigold, C.lemon, C.red]);
  lettering(g, 'Schal Hasnain', W / 2, H * 0.82, 250, { max: W * 0.8, drop: C.ink });
  patti(g, 0, H * 0.935, W, H * 0.065, [C.teal, C.lemon, C.pink]);
  return c;
}

// Tailgate: the big peacock and the farewell.
export function rear() {
  const W = 1536, H = 1800, [c, g] = canvas(W, H);
  g.fillStyle = C.red; g.fillRect(0, 0, W, H);
  patti(g, 0, 0, W, 90, [C.cobalt, C.lemon, C.red]);
  framed(g, 70, 100, W - 140, 1110, C.cobalt, [C.lemon, C.red, C.blush, C.marigold], (x, y, w, h) => {
    skyWash(g, x, y, w, h, ['#5b1a8b', '#ec2f8c', '#ffb400', '#fff0a8']);
    mountains(g, x, y + h * 0.95, w, [[0.1, h * 0.3, 0.5], [0.9, h * 0.32, 0.5]], C.teal, C.green);
    peacock(g, x + w / 2, y + h * 0.63, 290);
    g.fillStyle = C.green; g.fillRect(x, y + h * 0.83, w, h * 0.25);
    for (let i = 0; i < 9; i++) spray(g, x + (i + 0.5) * w * 0.111, y + h * (0.88 + (i % 2) * 0.05), 92, 0, [[C.red, C.blush, C.lemon], [C.white, C.sky, C.red], [C.marigold, C.lemon, C.red]][i % 3], 8);
  });
  patti(g, 0, 1212, W, 66, [C.ink, C.sea, C.pink]);
  g.fillStyle = C.lemon; g.fillRect(0, 1278, W, 300);
  spray(g, 130, 1428, 150, 0); spray(g, W - 130, 1428, 150, 0);
  g.save(); g.font = "700 112px 'Noto Nastaliq Urdu'"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = C.deep; g.fillText('پھر ملیں گے', W / 2, 1452); g.restore();
  patti(g, 0, 1578, W, 60, [C.red, C.white, C.cobalt]);
  lattice(g, 0, 1638, W, 162, 81, C.teal, C.lemon, C.red);
  return c;
}

export function door(flip) {
  const W = 512, H = 640, [c, g] = canvas(W, H);
  if (flip) { g.translate(W, 0); g.scale(-1, 1); }
  g.fillStyle = C.orange; g.fillRect(0, 0, W, H);
  patti(g, 0, 0, W, 40, [C.cobalt, C.lemon, C.red]); patti(g, 0, H - 40, W, 40, [C.cobalt, C.lemon, C.red]);
  framed(g, 26, 52, W - 52, H - 104, C.teal, [C.lemon, C.red, C.white, C.marigold], (x, y, w, h) => {
    skyWash(g, x, y, w, h, ['#37aee0', '#fff0a8']); spray(g, x + w / 2, y + h * 0.5, 150, 0); lotus(g, x + w / 2, y + h * 0.97, 90, C.red, C.lemon);
  });
  return c;
}

export function strip(w, h, colors) { const [c, g] = canvas(w, h); patti(g, 0, 0, w, h, colors); return c; }

export function skirt() {
  const W = 2048, H = 256, [c, g] = canvas(W, H);
  g.fillStyle = C.cobalt; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 16; i++) spray(g, (i + 0.5) * 128, H * 0.46, 88, 0, i % 2 ? [C.red, C.blush, C.lemon] : [C.marigold, C.lemon, C.red], 8);
  patti(g, 0, 0, W, 36, [C.red, C.lemon, C.ink]); patti(g, 0, H - 36, W, 36, [C.red, C.lemon, C.ink]);
  return c;
}

export function hub() {
  const S = 512, [c, g] = canvas(S, S), m = S / 2;
  g.fillStyle = C.red; g.beginPath(); g.arc(m, m, m, 0, TAU); g.fill();
  for (let i = 0; i < 20; i++) at(g, m, m, (i / 20) * TAU, 1, () => { g.fillStyle = i % 2 ? C.lemon : C.cobalt; g.beginPath(); g.moveTo(-38, -m); g.lineTo(38, -m); g.lineTo(0, -m * 0.55); g.fill(); });
  g.strokeStyle = C.ink; g.lineWidth = 10; g.beginPath(); g.arc(m, m, m - 5, 0, TAU); g.stroke();
  flower(g, m, m, m * 0.62, C.white, C.pink, C.marigold, 10);
  return c;
}

export function numberPlate(text) {
  const [c, g] = canvas(512, 160);
  g.fillStyle = C.white; g.fillRect(0, 0, 512, 160); g.strokeStyle = C.ink; g.lineWidth = 12; g.strokeRect(6, 6, 500, 148);
  lettering(g, text, 256, 88, 112, { fill: C.ink, line: C.white, drop: null, max: 440 });
  return c;
}

export function flap(text) {
  const [c, g] = canvas(384, 384);
  g.fillStyle = C.ink; g.fillRect(0, 0, 384, 384);
  g.strokeStyle = C.lemon; g.lineWidth = 12; g.strokeRect(18, 18, 348, 348);
  spray(g, 192, 175, 125, 0, [C.red, C.blush, C.lemon]);
  lettering(g, text, 192, 318, 64, { max: 300, drop: null });
  return c;
}

export function milestone(top, bottom) {
  const W = 512, H = 640, [c, g] = canvas(W, H);
  g.fillStyle = C.white; g.fillRect(0, 0, W, H);
  g.fillStyle = C.lemon; g.fillRect(0, 0, W, 250);
  lettering(g, top, W / 2, 175, 150, { fill: C.ink, line: C.lemon, drop: null, max: 430 });
  const lines = bottom.split('\n');
  lines.forEach((t, i) => lettering(g, t, W / 2, 365 + i * 92 - (lines.length - 2) * 20, 80, { fill: C.ink, line: C.white, drop: null, max: 440 }));
  return c;
}

export function crateLid(text, i) {
  const [c, g] = canvas(384, 256), cols = [[C.red, C.lemon], [C.cobalt, C.lemon], [C.teal, C.white], [C.pink, C.white], [C.orange, C.ink], [C.deep, C.marigold]][i % 6];
  g.fillStyle = cols[0]; g.fillRect(0, 0, 384, 256);
  patti(g, 0, 0, 384, 34, [C.ink, C.lemon, C.sea]); patti(g, 0, 222, 384, 34, [C.ink, C.lemon, C.sea]);
  lettering(g, text, 192, 134, 104, { max: 330, fill: cols[1], line: cols[1] === C.ink ? C.marigold : C.ink, drop: null });
  return c;
}

export { scenes, rng, leaf };

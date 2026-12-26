import '@fontsource/rakkas/400.css';
import '@fontsource/alegreya-sans/400.css';
import '@fontsource/alegreya-sans/500.css';
import '@fontsource/alegreya-sans/700.css';
import '@fontsource/noto-nastaliq-urdu/700.css';
import './style.css';
import * as THREE from 'three';
import { C } from './paint.js';
import { strip } from './panels.js';
import { buildTruck } from './truck.js';
import { buildWorld } from './world.js';
import { horn } from './horn.js';

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
const tape = strip(960, 60, [C.ink, C.lemon, C.red]), tall = document.createElement('canvas');
tall.width = 60; tall.height = 960; const tg = tall.getContext('2d'); tg.rotate(Math.PI / 2); tg.scale(1, -1); tg.drawImage(tape, 0, 0);
root.style.setProperty('--patti-y', `url(${tape.toDataURL()})`); root.style.setProperty('--patti-v', `url(${tall.toDataURL()}) 0 0/30px 480px`);

const skies = {
  morning: { top: '#0fa3a0', low: '#ffe9a6', ground: '#8bd046', hill: '#1c8a3b', far: '#1f62b8', road: '#4a3a63', sun: '#fff4d6', amb: '#d5f0ff', k: 0 },
  noon: { top: '#2c9be0', low: '#d9f6f0', ground: '#8bd046', hill: '#1c8a3b', far: '#1c3fae', road: '#4a3a63', sun: '#ffffff', amb: '#e2f3ff', k: 0 },
  gold: { top: '#ff7a3c', low: '#ffe58a', ground: '#c9c23c', hill: '#00867d', far: '#a3245f', road: '#553457', sun: '#ffe2a0', amb: '#ffe0cf', k: 0.15 },
  dusk: { top: '#7a1f86', low: '#ff9a5c', ground: '#4d8f55', hill: '#5a2075', far: '#3a1a66', road: '#3a2653', sun: '#ffc48a', amb: '#d9b6ff', k: 0.7 },
  night: { top: '#120a3d', low: '#6a2a8f', ground: '#22536b', hill: '#1c1656', far: '#2c1a6b', road: '#251944', sun: '#c9d0ff', amb: '#c3b8ff', k: 1 },
};

// One camera stop per section. `right` / `left` says which side of the screen the truck keeps.
const stops = [
  { p: [5.8, 1.7, 10.2], t: [0.3, 2.5, 1.4], f: 40, side: 0.2, sky: 'morning' },
  { p: [6.3, 2.35, 0.78], t: [0, 2.25, 0.78], f: 34, side: 0.2, sky: 'noon' },
  { p: [6.3, 2.35, -0.77], t: [0, 2.25, -0.77], f: 34, side: 0.2, sky: 'noon' },
  { p: [6.3, 2.35, -2.32], t: [0, 2.25, -2.32], f: 34, side: 0.2, sky: 'noon' },
  { p: [6.3, 2.35, -3.87], t: [0, 2.25, -3.87], f: 34, side: 0.2, sky: 'noon' },
  { p: [6.3, 2.35, -5.42], t: [0, 2.25, -5.42], f: 34, side: 0.2, sky: 'noon' },
  { p: [6.3, 2.35, -6.97], t: [0, 2.25, -6.97], f: 34, side: 0.2, sky: 'noon' },
  { p: [6.2, 13.2, -3.1], t: [0.1, 3.1, -3.1], f: 45, side: 0.2, sky: 'gold', narrow: 1.4 },
  { p: [-7.6, 2.4, -6.2], t: [0, 2.3, -6.2], f: 34, side: -0.2, sky: 'gold' },
  { p: [-7.6, 2.4, -3.1], t: [0, 2.3, -3.1], f: 34, side: -0.2, sky: 'gold' },
  { p: [-7.6, 2.4, 0.0], t: [0, 2.3, 0.0], f: 34, side: -0.2, sky: 'gold' },
  { p: [-7.2, 1.7, 15], t: [-2.6, 2.1, 1.5], f: 40, side: -0.2, sky: 'dusk' },
  { p: [3.5, 2.5, -17.3], t: [0, 2.35, -7.1], f: 36, side: 0.2, sky: 'night' },
];
// Extra waypoints so the camera goes round or over the truck, never through it.
const via = { 0: [[8.6, 2.3, 4.6]], 7: [[-5.6, 9, -4.6]], 10: [[-8.6, 2.6, 6.2]], 11: [[-16, 7, 3], [-14, 6.4, -13]] };
const CAREER = 11;

async function start() {
  await Promise.all([document.fonts.load('400 40px Rakkas', 'Schal 100+'), document.fonts.load("700 40px 'Noto Nastaliq Urdu'", 'پھر ملیں گے')]).catch(() => {});
  const small = Math.min(innerWidth, innerHeight) < 620;
  const renderer = new THREE.WebGLRenderer({ canvas: $('#stage'), alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  let ratio = Math.min(devicePixelRatio, small ? 1.75 : 2); renderer.setPixelRatio(ratio);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, 0.3, 400);
  const truck = buildTruck(renderer, small), world = buildWorld(truck);
  scene.add(truck.root, world.group);
  const amb = new THREE.AmbientLight('#fff', 1.25), key = new THREE.DirectionalLight('#fff', 2.3);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 }); key.shadow.bias = -0.0008; key.shadow.normalBias = 0.03;
  key.target.position.set(0, 0, -2); scene.add(amb, key, key.target);
  // headlights
  const beam = new THREE.MeshBasicMaterial({ color: '#ffe9a0', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  for (const s of [1, -1]) { const g = new THREE.ConeGeometry(1.5, 9, 28, 1, true); g.translate(0, -4.5, 0); g.rotateX(-Math.PI / 2 - 0.09); const m = new THREE.Mesh(g, beam); m.position.set(s * 0.9, 1.5, 3.95); truck.root.add(m); }

  const curves = stops.slice(0, -1).map((a, i) => new THREE.CatmullRomCurve3([a.p, ...(via[i] || []), stops[i + 1].p].map((q) => new THREE.Vector3(...q)), false, 'centripetal'));
  const sections = $$('[data-stop]');
  let W = 0, H = 0, wide = true, marks = [];
  function measure() {
    W = innerWidth; H = innerHeight; wide = W >= 900;
    renderer.setSize(W, H, false); camera.aspect = W / H;
    const y = scrollY; marks = sections.map((s) => { const b = s.getBoundingClientRect(); if (!wide) return b.top + y - H * 0.54;
      const h = s.querySelector('h2'), mid = b.top + b.height / 2 - H / 2; // keep headings clear of the menu
      return y + (h ? Math.min(mid, h.getBoundingClientRect().top - 78) : mid); });
    marks[0] = 0; const end = marks.length - 1; if (!wide) marks[end] += H * 0.54; marks[end] = Math.min(marks[end], root.scrollHeight - H);
  }
  measure(); addEventListener('resize', measure); new ResizeObserver(measure).observe(document.body);

  const place = () => {
    const y = scrollY; let i = 0; while (i < marks.length - 2 && y >= marks[i + 1]) i++;
    const f = THREE.MathUtils.clamp((y - marks[i]) / Math.max(1, marks[i + 1] - marks[i]), 0, 1);
    return i + THREE.MathUtils.smootherstep(f, 0.14, 0.86);
  };
  let at = place(), off = 0, arrive = calm ? 1 : 0, yaw = 0, yawTo = 0, mx = 0, my = 0, last = performance.now(), slow = 0;
  if (at > 0.5) arrive = 1;
  const pos = new THREE.Vector3(), tgt = new THREE.Vector3(), a3 = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), c1 = new THREE.Color(), c2 = new THREE.Color();
  const mix = (a, b, f) => c1.set(a).lerp(c2.set(b), f);
  const title = $('.name');

  // drag to look around, press the truck for the horn
  const stage = $('#stage'); let grab = null;
  stage.addEventListener('pointerdown', (e) => { grab = [e.clientX, yawTo, 0]; if (e.pointerType === 'mouse') stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', (e) => { if (grab) { const d = e.clientX - grab[0]; grab[2] = Math.max(grab[2], Math.abs(d)); yawTo = THREE.MathUtils.clamp(grab[1] - d * 0.005, -1.1, 1.1); } });
  const drop = () => { grab = null; yawTo = 0; };
  const ray = new THREE.Raycaster();
  stage.addEventListener('pointerup', (e) => {
    if (grab && grab[2] < 6) { ray.setFromCamera({ x: (e.clientX / W) * 2 - 1, y: 1 - (e.clientY / H) * 2 }, camera); if (ray.intersectObject(truck.body, true).length) honk(); }
    drop();
  });
  stage.addEventListener('pointercancel', drop);
  if (!calm) addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mx = e.clientX / W - 0.5; my = e.clientY / H - 0.5; } }, { passive: true });
  function honk() { horn(); if (!calm) truck.honk(); }
  $$('[data-horn]').forEach((b) => b.addEventListener('click', honk));
  // menu links land exactly on a camera stop
  const go = (id, smooth) => {
    const el = document.getElementById(id), n = el ? sections.indexOf(el.matches('[data-stop]') ? el : el.querySelector('[data-stop]')) : -1;
    if (n < 0) return false;
    scrollTo({ top: marks[n], behavior: smooth && !calm ? 'smooth' : 'instant' }); return true;
  };
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { const id = a.hash.slice(1); if (go(id, true)) { e.preventDefault(); history.replaceState(null, '', a.hash); } }));
  if (location.hash && go(location.hash.slice(1))) {
    at = place(); arrive = 1; const y = scrollY;
    document.fonts.ready.then(() => { measure(); if (Math.abs(scrollY - y) < 2) go(location.hash.slice(1)); });
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const goal = place(); at = calm ? Math.round(goal) : at + (goal - at) * (1 - Math.exp(-dt * 7));
    const i = Math.min(stops.length - 2, Math.floor(at)), f = at - i, A = stops[i], B = stops[i + 1], lerp = THREE.MathUtils.lerp;
    arrive = Math.min(1, arrive + dt / 2.4); const come = 1 - Math.pow(1 - arrive, 3);
    const speed = calm ? 0 : lerp(1.9, 1, come);
    off += speed * 7.5 * dt;
    // camera
    curves[i].getPoint(f, pos); tgt.set(...A.t).lerp(a3.set(...B.t), f);
    yaw += (yawTo - yaw) * (1 - Math.exp(-dt * (grab ? 14 : 4)));
    const back = wide ? THREE.MathUtils.clamp(1.62 / camera.aspect, 1, 1.35) : THREE.MathUtils.clamp(1.42 / (camera.aspect * 1.75), 1.0, 1.9) * lerp(A.narrow || 1, B.narrow || 1, f);
    pos.sub(tgt).multiplyScalar(back).applyAxisAngle(up, yaw - mx * 0.1).add(tgt); pos.y = Math.max(0.5, pos.y - my * 0.35);
    camera.position.copy(pos); camera.up.set(0, 1, 0); camera.lookAt(tgt); camera.fov = lerp(A.f, B.f, f);
    const side = lerp(A.side, B.side, f);
    if (wide) camera.setViewOffset(W, H, -side * W, 0, W, H); else camera.setViewOffset(W, H, 0, H * (at < 0.5 ? 0.02 : 0.21) , W, H);
    camera.updateProjectionMatrix();
    truck.root.position.z = (1 - come) * -46;
    // light and colour of the day
    const p = skies[A.sky], q = skies[B.sky], night = lerp(p.k, q.k, f);
    root.style.setProperty('--sky-top', `#${mix(p.top, q.top, f).getHexString()}`); root.style.setProperty('--sky-low', `#${mix(p.low, q.low, f).getHexString()}`);
    key.color.copy(mix(p.sun, q.sun, f)); amb.color.copy(mix(p.amb, q.amb, f)); key.intensity = lerp(2.3, 1.15, night); amb.intensity = lerp(1.25, 2.1, night);
    const len = Math.hypot(pos.x, pos.z) || 1; key.position.set((pos.x / len) * 9 + 2.5, 12, (pos.z / len) * 9 + 1.5);
    world.palette(p, q, f); beam.opacity = pos.z > 2 ? night * 0.2 : 0;
    title.style.opacity = Math.max(0, 1 - at * 3); title.style.transform = `translate3d(0,${-at * 22}vh,0)`; title.style.visibility = at > 0.4 ? 'hidden' : 'visible';
    // milestones: roll in during the career stop, then rest beside the road
    const j = at - CAREER;
    world.stones.forEach((s, k) => { s.visible = j > -0.9 && j < 0.75; s.position.set(-4.8, 0, [-5.5, 0, 4.4, 8.2][k] + (j < 0 ? j * j * 60 : j * -14)); s.scale.setScalar(0.86); s.rotation.y = -0.2; });
    truck.update(now / 1000, dt, speed, night, calm); world.update(off);
    renderer.render(scene, camera);
    // step resolution down on slow machines
    slow = dt > 0.032 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 50 && ratio > 1) { ratio = Math.max(1, ratio - 0.35); renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); slow = 0; }
    if (!document.hidden) requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = performance.now(); requestAnimationFrame(frame); } });
  requestAnimationFrame((t) => { last = t; frame(t); root.classList.add('ready'); });
  if (import.meta.env.DEV) window.__film = {
    start: () => { measure(); scrollTo(0, 0); at = 0; arrive = 0; },
    go: (n) => { const i = Math.min(marks.length - 2, Math.floor(n)); scrollTo(0, marks[i] + (n - i) * (marks[i + 1] - marks[i])); },
    honk: () => truck.honk(),
  };
  if (import.meta.env.DEV) window.__jump = (n) => { const i = Math.floor(n), f = n - i; root.style.scrollBehavior = 'auto'; scrollTo(0, marks[i] + (f ? f * (marks[i + 1] - marks[i]) : 0)); at = place(); arrive = 1; };
}

start().catch(async (e) => {
  console.error(e); root.classList.add('flat', 'ready');
  const { leftWall, crown } = await import('./panels.js');
  $('.fallback').append(crown(), leftWall());
  $$('[data-horn]').forEach((b) => b.addEventListener('click', horn));
});

import * as THREE from 'three';
import { C } from './paint.js';
import * as P from './panels.js';

// Truck faces +z. Its own left side is +x, so from there the front is on the viewer's left.
export const CARGO = ['Laravel', 'PHP', 'Node.js', 'TypeScript', 'GraphQL', 'REST APIs', 'React', 'Angular', 'Vue', 'PostgreSQL', 'MySQL', 'MongoDB', 'AWS', 'Docker', 'Kubernetes', 'Redis', 'CRMs', 'AI agents'];

export function buildTruck(renderer, small) {
  const ramp = new THREE.DataTexture(new Uint8Array([150, 215, 255]), 3, 1, THREE.RedFormat);
  ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
  const flat = (color, extra) => new THREE.MeshToonMaterial({ color, gradientMap: ramp, ...extra });
  const tex = (c, rx = 1) => {
    const most = small ? 3072 : renderer.capabilities.maxTextureSize;
    if (c.width > most || (small && c.width > 1024)) {
      const d = document.createElement('canvas'); const k = Math.min(0.5, most / c.width); d.width = c.width * k; d.height = c.height * k;
      d.getContext('2d').drawImage(c, 0, 0, d.width, d.height); c = d;
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    if (rx !== 1) { t.wrapS = THREE.RepeatWrapping; t.repeat.x = rx; }
    return t;
  };
  const painted = (c, rx) => new THREE.MeshToonMaterial({ map: tex(c, rx), gradientMap: ramp });

  const root = new THREE.Group(), body = new THREE.Group();
  root.add(body);
  const add = (geo, mat, x, y, z, parent = body) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
  };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const ink = flat(C.ink), red = flat(C.red), gold = flat(C.marigold), teal = flat(C.teal), cobalt = flat(C.cobalt), white = flat(C.white), wood = flat(C.brown);
  const pattiA = P.strip(1024, 64, [C.red, C.lemon, C.cobalt]), pattiB = P.strip(1024, 64, [C.ink, C.sea, C.pink]);

  // chassis
  add(box(1.5, 0.22, 11), ink, 0, 0.86, -2.2);

  // cargo box: order of box materials is +x, -x, +y, -y, +z, -z
  const L = 9.3, H = 2.28, W = 2.5, zc = -3.1, yb = 1.14, back = zc - L / 2;
  add(box(W, H, L), [painted(P.leftWall()), painted(P.rightWall()), wood, ink, cobalt, painted(P.rear())], 0, yb + H / 2, zc);
  const skirt = P.skirt();
  for (const s of [1, -1]) {
    add(box(0.06, 0.36, 5.5), painted(skirt), s * 1.2, 0.95, -1.4);
    add(box(0.1, 0.2, L + 0.12), painted(pattiA, 2), s * 1.27, yb + H + 0.04, zc);
    add(box(0.1, 0.12, L + 0.12), painted(pattiB, 2), s * 1.27, yb, zc);
  }
  add(box(W + 0.1, 0.2, 0.1), painted(pattiA), 0, yb + H + 0.04, zc - L / 2 - 0.02);
  // tin petals along the top rail
  const petals = [];
  const petalGeo = new THREE.SphereGeometry(0.13, 10, 8);
  const petalAt = (x, y, z, i, sx, sz) => petals.push([x, y, z, i, sx, sz]);
  for (let i = 0; i < 37; i++) for (const s of [1, -1]) petalAt(s * 1.27, yb + H + 0.2, zc - L / 2 + 0.12 + i * 0.2517, i, 0.3, 1);
  for (let i = 0; i < 10; i++) petalAt(-1.13 + i * 0.251, yb + H + 0.2, zc - L / 2 - 0.02, i, 1, 0.3);

  // cab
  const extrude = (pts, width, bevel, mat, parent = body) => {
    const sh = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y)));
    const geo = new THREE.ExtrudeGeometry(sh, { depth: width - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 8 });
    geo.translate(0, 0, -(width - bevel * 2) / 2); geo.rotateY(-Math.PI / 2);
    return add(geo, mat, 0, 0, 0, parent);
  };
  extrude([[1.72, 1.0], [3.62, 1.0], [3.72, 1.55], [3.62, 1.98], [3.4, 2.86], [1.72, 2.92]], 2.34, 0.12, red);
  add(box(2.44, 0.13, 2.05), painted(pattiB), 0, 1.98, 2.72);
  // windscreen, slightly raked
  const glass = new THREE.MeshToonMaterial({ color: '#17324f', gradientMap: ramp });
  const shine = new THREE.MeshBasicMaterial({ color: '#7fd0ea' });
  const screen = new THREE.Group(); screen.position.set(0, 2.43, 3.64); screen.rotation.x = -0.245; body.add(screen);
  for (const s of [1, -1]) {
    add(box(1.02, 0.64, 0.05), glass, s * 0.56, 0, 0, screen);
    const g1 = add(box(0.09, 0.66, 0.02), shine, s * 0.56 - 0.18, 0, 0.03, screen); g1.rotation.z = -0.5; g1.scale.y = 0.85; g1.castShadow = false;
    add(box(0.05, 0.42, 0.02), ink, s * 0.42, -0.13, 0.05, screen).rotation.z = s * 0.8;
  }
  add(box(2.26, 0.07, 0.09), gold, 0, 0.36, 0, screen); add(box(2.26, 0.07, 0.09), gold, 0, -0.36, 0, screen);
  for (const x of [-1.12, 0, 1.12]) add(box(0.07, 0.72, 0.09), gold, x, 0, 0, screen);
  // nose
  for (let i = 0; i < 6; i++) add(box(1.1, 0.045, 0.06), i % 2 ? gold : white, 0, 1.25 + i * 0.1, 3.84);
  add(box(1.24, 0.72, 0.04), ink, 0, 1.5, 3.8);
  const lamps = [];
  const disc = (r, d) => { const g = new THREE.CylinderGeometry(r, r, d, 28); g.rotateX(Math.PI / 2); return g; };
  const hubTex = painted(P.hub());
  for (const s of [1, -1]) {
    add(disc(0.27, 0.1), hubTex, s * 0.9, 1.5, 3.84);
    const lamp = add(disc(0.165, 0.14), new THREE.MeshBasicMaterial({ color: '#fff3c4' }), s * 0.9, 1.5, 3.87); lamps.push(lamp);
    // doors
    const door = P.door(s < 0);
    add(new THREE.PlaneGeometry(0.98, 0.88), painted(door), s * 1.176, 1.48, 2.55).rotation.y = (s * Math.PI) / 2;
    add(box(0.04, 0.6, 0.98), glass, s * 1.165, 2.38, 2.62);
    add(box(0.06, 0.06, 1.1), gold, s * 1.17, 2.71, 2.62);
    // mirrors on arms
    add(box(0.42, 0.03, 0.03), gold, s * 1.36, 2.55, 3.4);
    add(box(0.22, 0.4, 0.05), gold, s * 1.55, 2.4, 3.42); add(box(0.17, 0.34, 0.02), shine, s * 1.55, 2.4, 3.385);
  }
  // bumper
  add(box(2.62, 0.34, 0.26), painted(pattiA), 0, 0.98, 3.92);
  add(box(0.86, 0.27, 0.05), painted(P.numberPlate('LHR 2022')), 0, 0.98, 4.08);

  // crown
  extrude([[1.5, 2.95], [3.45, 2.95], [3.98, 4.22], [1.5, 3.62]], 2.5, 0.05, [cobalt, teal]);
  for (const s of [1, -1]) add(box(0.05, 0.34, 1.86), painted(skirt), s * 1.27, 3.14, 2.5);
  const crown = new THREE.Group(); crown.position.set(0, 2.9, 3.56); crown.rotation.x = 0.36; body.add(crown);
  const cs = new THREE.Shape();
  cs.moveTo(-1.32, 0); cs.lineTo(1.32, 0); cs.lineTo(1.72, 1.32);
  cs.bezierCurveTo(1.3, 1.5, 0.75, 1.5, 0, 1.72); cs.bezierCurveTo(-0.75, 1.5, -1.3, 1.5, -1.72, 1.32); cs.closePath();
  const cg = new THREE.ExtrudeGeometry(cs, { depth: 0.12, bevelEnabled: false, curveSegments: 16 });
  const pos = cg.attributes.position, uv = cg.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + 1.62) / 3.24, (pos.getY(i) - 0.0) / 1.68);
  add(cg, [painted(P.crown()), gold], 0, 0, 0, crown);
  const crownPts = new THREE.CubicBezierCurve(new THREE.Vector2(0, 1.72), new THREE.Vector2(0.75, 1.5), new THREE.Vector2(1.3, 1.5), new THREE.Vector2(1.72, 1.32)).getSpacedPoints(9);
  const crownPetals = [];
  crownPts.forEach((p, i) => { crownPetals.push([p.x, p.y + 0.07, i]); if (i) crownPetals.push([-p.x, p.y + 0.07, i]); });

  const colors = [C.lemon, C.pink, C.sea, C.white, C.red, C.leaf].map((c) => new THREE.Color(c));
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3(), E = new THREE.Euler();
  const instanced = (geo, mat, n, parent = body) => { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = true; m.frustumCulled = false; parent.add(m); return m; };
  const pm = instanced(petalGeo, flat('#ffffff'), petals.length);
  petals.forEach(([x, y, z, i, sx, sz], k) => { pm.setMatrixAt(k, M.compose(V.set(x, y, z), Q.identity(), Sc.set(sx, 1.15, sz))); pm.setColorAt(k, colors[i % 6]); });
  const cm = instanced(petalGeo, flat('#ffffff'), crownPetals.length, crown);
  crownPetals.forEach(([x, y, i], k) => { cm.setMatrixAt(k, M.compose(V.set(x, y, 0.06), Q.identity(), Sc.set(1, 1.25, 0.45))); cm.setColorAt(k, colors[i % 6]); });

  // chains with bells
  const chains = [];
  for (let i = 0; i < 24; i++) chains.push([-1.25 + i * 0.1087, 0.82, 4.0, 0.34 + 0.09 * Math.sin((i / 23) * Math.PI * 3), 'x']);
  for (let i = 0; i < 20; i++) chains.push([-1.2 + i * 0.1263, 1.1, back - 0.03, 0.3 + 0.08 * Math.sin((i / 19) * Math.PI * 3), 'x']);
  for (let i = 0; i < 41; i++) for (const s of [1, -1]) chains.push([s * 1.24, 0.78, -4.05 + i * 0.132, 0.24 + 0.05 * Math.sin(i * 0.9), 'z']);
  const strandGeo = new THREE.CylinderGeometry(0.009, 0.009, 1, 5); strandGeo.translate(0, -0.5, 0);
  const strands = instanced(strandGeo, flat('#d8dbe6'), chains.length), bells = instanced(new THREE.SphereGeometry(0.036, 8, 6), flat('#ffffff'), chains.length);
  chains.forEach((_, k) => bells.setColorAt(k, colors[k % 6]));

  // fairy lights
  const spots = [];
  for (let i = 0; i < 48; i++) for (const s of [1, -1]) spots.push([s * 1.34, yb + H - 0.09, zc - L / 2 + 0.1 + i * 0.1937]);
  for (let i = 0; i < 48; i++) for (const s of [1, -1]) spots.push([s * 1.34, yb - 0.04, zc - L / 2 + 0.1 + i * 0.1937]);
  for (let i = 0; i < 14; i++) for (const y of [yb + H - 0.13, yb + 0.12]) spots.push([-1.2 + i * 0.1846, y, zc - L / 2 - 0.06]);
  for (let i = 0; i < 12; i++) for (const s of [1, -1]) spots.push([s * 1.22, yb + 0.2 + i * 0.18, zc - L / 2 - 0.06]);
  const bulbMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const bulbs = instanced(new THREE.SphereGeometry(0.03, 8, 6), bulbMat, spots.length); bulbs.castShadow = false;
  const cb = instanced(new THREE.SphereGeometry(0.038, 8, 6), bulbMat, 40, crown); cb.castShadow = false;
  const outline = cs.getSpacedPoints(39);

  // wheels
  const wheels = [];
  const tyre = new THREE.CylinderGeometry(0.54, 0.54, 0.34, 36); tyre.rotateZ(Math.PI / 2);
  const face = new THREE.CircleGeometry(0.4, 36);
  for (const [z, dual] of [[2.72, 0], [-4.95, 1], [-6.2, 1]]) for (const s of [1, -1]) {
    const w = new THREE.Group(); w.position.set(s * 1.02, 0.54, z); root.add(w); wheels.push(w);
    add(tyre, ink, 0, 0, 0, w); if (dual) add(tyre, ink, -s * 0.37, 0, 0, w);
    const f = add(face, hubTex, s * 0.176, 0, 0, w); f.rotation.y = (s * Math.PI) / 2; f.castShadow = false;
    // arch
    const a = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.055, 8, 24, Math.PI), gold);
    a.rotation.y = Math.PI / 2; a.position.set(s * 1.2, 0.56, z); a.castShadow = true; body.add(a);
  }
  for (const s of [1, -1]) {
    add(new THREE.PlaneGeometry(0.6, 0.6), new THREE.MeshToonMaterial({ map: tex(P.flap(s > 0 ? 'Lahore' : 'Horn please')), gradientMap: ramp, side: THREE.DoubleSide }), s * 0.92, 0.62, back + 0.72).rotation.y = Math.PI;
    add(box(0.26, 0.12, 0.05), new THREE.MeshBasicMaterial({ color: '#ff3b2f' }), s * 1.05, 1.04, back - 0.03);
  }
  add(box(2.5, 0.1, 0.12), gold, 0, 1.04, back + 0.02);

  // painted crates on the roof, one per tool
  const crates = [];
  CARGO.forEach((name, i) => {
    const col = i % 6, row = Math.floor(i / 6), lid = painted(P.crateLid(name, i)), side = [red, cobalt, teal, flat(C.pink), flat(C.orange), flat(C.deep)][i % 6];
    const h = 0.42 + ((i * 7) % 5) * 0.045, g = new THREE.Group();
    // lid text reads left to right when seen from the truck's left (+x) side
    const top = add(new THREE.PlaneGeometry(1.3, 0.7), lid, 0, h / 2 + 0.004, 0, g); top.quaternion.setFromRotationMatrix(M.makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0)));
    add(box(0.7, h, 1.3), side, 0, 0, 0, g);
    for (const s of [1, -1]) { add(box(0.72, 0.07, 0.07), gold, 0, h * 0.28, s * 0.63, g); add(box(0.72, 0.07, 0.07), gold, 0, -h * 0.28, s * 0.63, g); }
    g.position.set([-0.78, 0, 0.78][row], yb + H + h / 2, 0.62 - col * 1.49); g.rotation.y = (((i * 37) % 7) - 3) * 0.014;
    g.userData.y = g.position.y; g.userData.k = i; body.add(g); crates.push(g);
  });

  let hop = 0, hopV = 0;
  const tint = new THREE.Color();
  function update(t, dt, speed, night, calm) {
    hopV += (-hop * 190 - hopV * 9) * dt; hop += hopV * dt;
    const j = calm ? 0 : speed;
    body.position.y = hop + (Math.sin(t * 9.1) * 0.012 + Math.sin(t * 5.3) * 0.016) * j;
    body.rotation.x = (Math.sin(t * 4.3) * 0.0035) * j - hop * 0.05; body.rotation.z = Math.sin(t * 3.1) * 0.006 * j;
    wheels.forEach((w) => { w.rotation.x += (speed * 7.5 * dt) / 0.54; });
    crates.forEach((g) => { g.position.y = g.userData.y + Math.max(0, hop * (1.5 + (g.userData.k % 4) * 0.5)) + Math.abs(Math.sin(t * 7 + g.userData.k)) * 0.008 * j; });
    chains.forEach(([x, y, z, len, ax], k) => {
      const a = (Math.sin(t * 6.2 + k * 0.55) * 0.16 + Math.sin(t * 9.7 + k * 1.3) * 0.07) * j - (ax === 'x' ? 0.12 * speed : 0) + hopV * 0.12;
      Q.setFromEuler(E.set(-a, 0, (Math.sin(t * 5 + k) * 0.06) * j));
      strands.setMatrixAt(k, M.compose(V.set(x, y, z), Q, Sc.set(1, len, 1)));
      const end = new THREE.Vector3(0, -len - 0.02, 0).applyQuaternion(Q).add(V);
      bells.setMatrixAt(k, M.compose(end, Q, Sc.set(1, 1.25, 1)));
    });
    strands.instanceMatrix.needsUpdate = bells.instanceMatrix.needsUpdate = true;
    const beat = calm ? 0 : Math.floor(t * 3);
    const light = (mesh, k, x, y, z) => {
      const on = (k + beat) % 3 !== 0 || calm, s = 1 + night * (on ? 0.55 : 0);
      mesh.setMatrixAt(k, M.compose(V.set(x, y, z), Q.identity(), Sc.set(s, s, s)));
      tint.copy(colors[k % 4]); if (night > 0.3 && !on) tint.multiplyScalar(0.35); mesh.setColorAt(k, tint);
    };
    spots.forEach(([x, y, z], k) => light(bulbs, k, x, y, z));
    outline.forEach((p, k) => light(cb, k, p.x * 0.97, p.y * 0.97 + 0.03, 0.15));
    for (const m of [bulbs, cb]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
  }
  return { root, body, update, honk: () => { hopV += 2.6; }, colors, flat, tex };
}

import * as THREE from 'three';
import { C, rng } from './paint.js';
import * as P from './panels.js';

const LOOP = 150;

export function buildWorld(truck) {
  const { flat, tex } = truck, g = new THREE.Group(), r = rng(11);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), flat('#7ccb3a'));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.03; ground.receiveShadow = true; g.add(ground);
  const strip = (w, x, y, color) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 600), flat(color)); m.rotation.x = -Math.PI / 2; m.position.set(x, y, 0); m.receiveShadow = true; g.add(m); return m; };
  strip(11.5, 0, -0.02, '#d99a4e'); const road = strip(8.4, 0, -0.01, '#4a3a63');
  for (const s of [1, -1]) strip(0.16, s * 3.9, 0, C.white);

  // things that slide past
  const movers = [];
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  const field = (parts, items) => {
    const meshes = parts.map(([geo, mat]) => { const m = new THREE.InstancedMesh(geo, mat, items.length); m.castShadow = true; m.frustumCulled = false; g.add(m); return m; });
    movers.push((off) => {
      items.forEach((it, i) => {
        let z = (((it.z - off) % LOOP) + LOOP) % LOOP - LOOP * 0.5;
        M.compose(V.set(it.x, 0, z), Q.setFromAxisAngle(Y, it.r || 0), S.setScalar(it.s || 1));
        meshes.forEach((m) => m.setMatrixAt(i, M));
      });
      meshes.forEach((m) => { m.instanceMatrix.needsUpdate = true; });
    });
    return meshes;
  };
  const dash = new THREE.PlaneGeometry(0.2, 2.6); dash.rotateX(-Math.PI / 2); dash.translate(0, 0.002, 0);
  field([[dash, flat(C.lemon)]], Array.from({ length: 25 }, (_, i) => ({ x: 0, z: i * 6 })))[0].castShadow = false;

  // painted-looking trees: trunk, dark crown, light crown, blossom
  const merge = (list) => {
    const p = [], n = [];
    list.forEach((geo) => { const q = geo.index ? geo.toNonIndexed() : geo; p.push(...q.attributes.position.array); n.push(...q.attributes.normal.array); });
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return out;
  };
  const ball = (x, y, z, s, d = 1) => { const b = new THREE.IcosahedronGeometry(s, 2); b.scale(1, 0.86, 1); b.translate(x, y, z); return b; };
  const trunk = new THREE.CylinderGeometry(0.12, 0.2, 2.2, 8); trunk.translate(0, 1.1, 0);
  const lower = merge([ball(-0.7, 2.6, 0.1, 0.95), ball(0.7, 2.5, -0.2, 0.95), ball(0, 2.5, 0.65, 0.9), ball(0.1, 2.6, -0.7, 0.85)]);
  const upper = merge([ball(0, 3.35, 0, 1.05), ball(-0.55, 3.15, 0.35, 0.6), ball(0.6, 3.1, 0.2, 0.62)]);
  const bloom = merge(Array.from({ length: 16 }, () => { const a = r() * 6.28, b = r() * 1.1; return ball(Math.cos(a) * (1.25 - b * 0.45), 2.45 + b * 1.3, Math.sin(a) * (1.25 - b * 0.45), 0.13); }));
  const spots = (n, side, near, far) => Array.from({ length: n }, (_, i) => ({ x: side * (near + r() * (far - near)), z: (i + r() * 0.8) * (LOOP / n), s: 0.8 + r() * 0.75, r: r() * 6 }));
  const trees = (c1, c2, c3, items) => field([[trunk, flat(C.brown)], [lower, flat(c1)], [upper, flat(c2)], [bloom, flat(c3)]], items);
  trees(C.green, '#4fae3a', C.red, [...spots(14, 1, 12, 34), ...spots(14, -1, 12, 34)]);
  trees(C.teal, C.sea, C.lemon, [...spots(12, 1, 14, 46), ...spots(12, -1, 14, 46)]);
  trees('#c2256f', C.pink, C.white, [...spots(6, 1, 11, 30), ...spots(6, -1, 11, 30)]);
  // roadside flowers
  const stem = new THREE.CylinderGeometry(0.02, 0.02, 0.4, 5); stem.translate(0, 0.2, 0);
  const head = merge([ball(0, 0.45, 0, 0.12)]);
  for (const c of [C.red, C.lemon, C.white, C.pink]) field([[stem, flat(C.green)], [head, flat(c)]], [...spots(34, 1, 6.1, 11), ...spots(34, -1, 6.1, 11)]);

  // hills on the horizon do not move
  const hills = [];
  for (let k = 0; k < 2; k++) for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + k * 0.13 + r() * 0.1, d = 150 + k * 34, h = (k ? 23 : 11) * (0.55 + r() * 0.75);
    const cone = new THREE.Mesh(new THREE.ConeGeometry((k ? 32 : 30) * (0.8 + r() * 0.5), h, 5, 1), null);
    cone.position.set(Math.cos(a) * d, h / 2 - 0.6, Math.sin(a) * d); cone.rotation.y = r() * 3; cone.userData.k = k; hills.push(cone); g.add(cone);
  }
  const hillMats = [flat('#1c8a3b'), flat('#1c3fae')]; hills.forEach((h) => { h.material = hillMats[h.userData.k]; });

  // milestones for the career section, placed by scroll
  const stones = [['2018', 'COMSATS\nLahore'], ['2022', 'Associate\nengineer'], ['2023', 'Software\nengineer'], ['2025', 'Senior\nengineer']].map(([a, b]) => {
    const sh = new THREE.Shape(); sh.moveTo(-0.5, 0); sh.lineTo(0.5, 0); sh.lineTo(0.5, 0.8); sh.absarc(0, 0.8, 0.5, 0, Math.PI); sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.26, bevelEnabled: false, curveSegments: 18 }), p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) * (p.getZ(i) > 0.13 ? 1 : -1), p.getY(i) / 1.3);
    const m = new THREE.Mesh(geo, [new THREE.MeshToonMaterial({ map: tex(P.milestone(a, b)), gradientMap: null }), flat(C.white)]);
    m.castShadow = true; m.visible = false; g.add(m); return m;
  });

  const col = new THREE.Color();
  return {
    group: g,
    update(off) { movers.forEach((f) => f(off)); },
    palette(p, q, f) {
      ground.material.color.set(p.ground).lerp(col.set(q.ground), f);
      hillMats[0].color.set(p.hill).lerp(col.set(q.hill), f); hillMats[1].color.set(p.far).lerp(col.set(q.far), f);
      road.material.color.set(p.road).lerp(col.set(q.road), f);
    },
    stones,
  };
}

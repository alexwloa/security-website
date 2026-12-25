// The model city and everything that moves in it, as a function of time t.
// t = 0..5 matches the six services; whole numbers are the moments the text is shown.
import * as THREE from 'three';
import { Boxes, building, car, sitter, walker } from './models.js';

const PITCH = 44;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * k * (k * (k * 6 - 15) + 10); };
const span = (t, a, b) => ease((t - a) / (b - a));
const rand = seed => { const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const HALL = [3, -3];
const MEET = [5, -4];
const SQUARE = [7, -3];
const at = ([i, j]) => [i * PITCH, j * PITCH];

export const ROUTE = [[0, 22], [66, 22], [66, -66], [154, -66], [154, -132]].map(p => new THREE.Vector2(...p));
const lengths = ROUTE.slice(1).map((p, i) => p.distanceTo(ROUTE[i]));
const TOTAL = lengths.reduce((a, b) => a + b);

function onRoute(s) {
  s = clamp(s, 0, TOTAL);
  let i = 0;
  while (i < lengths.length - 1 && s > lengths[i]) s -= lengths[i++];
  const p = ROUTE[i].clone().lerp(ROUTE[i + 1], s / lengths[i]);
  const d = ROUTE[i + 1].clone().sub(ROUTE[i]).normalize();
  return { x: p.x, z: p.y, dx: d.x, dz: d.y };
}

export function createCity() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(1.25, 1.25, 1.25);
  scene.fog = new THREE.Fog(scene.background, 150, 420);
  const mat = v => new THREE.MeshLambertMaterial({ color: new THREE.Color(v, v, v) });
  const white = mat(0.8), ground = mat(0.62), road = mat(0.42), glass = mat(0.2), black = mat(0.012), grey = mat(0.3), pale = mat(0.86);

  const light = new Boxes(), dark = new Boxes(), slabs = new Boxes(), marks = new Boxes();
  const trees = [];
  const tree = (x, z, s = 1) => trees.push([x, z, s]);

  for (let i = -5; i <= 12; i++) for (let j = -10; j <= 4; j++) {
    const x = i * PITCH, z = j * PITCH, seed = i * 31 + j * 77 + 500;
    slabs.add(x, 0, z, 32, 0.15, 32);
    const is = b => b[0] === i && b[1] === j;
    if (is([0, 0]) || is(HALL) || is(MEET) || is(SQUARE)) continue;
    // Low roofs along the flight keep the route visible and the sun on the street.
    const near = i >= -1 && i <= 9 && j >= -5 && j <= 1;
    const sunny = j === -1 && i >= 1 && i <= 4;
    const tall = !near && rand(seed) > 0.62;
    const h = k => (sunny ? 7 : tall ? 34 + rand(seed + k) * 26 : 10 + rand(seed + k) * 11);
    const st = k => Math.floor(rand(seed + k + 9) * 3);
    const kind = rand(seed + 3);
    if (kind < 0.3) building(light, dark, x, z, 28, 28, h(1), st(1));
    else if (kind < 0.65) {
      building(light, dark, x - 8, z, 12, 28, h(1), st(1));
      building(light, dark, x + 8, z - 6, 12, 16, h(2), st(2));
      tree(x + 5, z + 9); tree(x + 11, z + 7, 1.2);
    } else {
      building(light, dark, x - 7.6, z - 7.6, 13, 13, h(1), st(1));
      building(light, dark, x + 7.6, z - 7.6, 13, 13, h(2), st(2));
      building(light, dark, x - 7.6, z + 7.6, 13, 13, h(4), st(3));
      building(light, dark, x + 7.6, z + 7.6, 13, 13, h(5), st(4));
    }
    if (rand(seed + 6) > 0.4) for (let k = -1; k <= 1; k++) tree(x + k * 9, z + 15.2, 0.6 + rand(seed + k) * 0.3);
  }
  for (let i = -5; i <= 12; i++) for (let j = -10; j <= 4; j++) for (let k = -2; k <= 2; k++) {
    marks.add(i * PITCH + k * 6, 0.005, j * PITCH + 22, 2.4, 0.012, 0.16);
    marks.add(i * PITCH + 22, 0.005, j * PITCH + k * 6, 0.16, 0.012, 2.4);
  }

  // Hotel with canopy, facing the square in front of it.
  building(light, dark, 0, -8, 30, 13, 27, 0);
  light.add(0, 3.7, 1.2, 9, 0.35, 6);
  for (const x of [-4, 4]) light.add(x, 0.15, 3.7, 0.28, 3.6, 0.28);
  dark.add(0, 0.15, -1.5, 5, 3.2, 0.3);
  slabs.add(0, 0.15, 1.4, 11, 0.14, 7);
  for (const x of [-12.5, -8.5, 8.5, 12.5]) tree(x, 4.4, 0.75);

  // Open hall: three walls, a stage and rows of seats.
  const [hx, hz] = at(HALL);
  light.add(hx, 0.15, hz - 14, 30, 9, 0.8);
  light.add(hx - 14.6, 0.15, hz, 0.8, 9, 28.8);
  light.add(hx + 14.6, 0.15, hz - 5, 0.8, 9, 18.8);
  light.add(hx, 0.15, hz - 9.6, 19, 1.1, 7);
  dark.add(hx, 2, hz - 13.4, 15, 5.6, 0.3);
  light.add(hx + 0.2, 1.25, hz - 8.2, 0.7, 1.15, 0.5);

  for (const [bx, bz] of [at(MEET), at(SQUARE)]) for (const k of [-1, 0, 1]) { tree(bx - 13.6, bz + k * 9, 0.85); tree(bx + k * 9 + 3, bz - 13.6, 0.85); }

  scene.add(light.mesh(white), dark.mesh(glass), slabs.mesh(ground), marks.mesh(pale));
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400).rotateX(-Math.PI / 2), road);
  plane.receiveShadow = true;
  scene.add(plane);

  const crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.7, 4), white, trees.length);
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.12, 2.6, 8), grey, trees.length);
  trees.forEach(([x, z, s], i) => {
    crown.setMatrixAt(i, new THREE.Matrix4().makeScale(s, s, s).setPosition(x, 1.9 + 1.9 * s, z));
    trunk.setMatrixAt(i, new THREE.Matrix4().setPosition(x, 1.3, z));
  });
  for (const m of [crown, trunk]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }

  // Route: thin black band, one box per straight.
  const band = lengths.map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), black); m.receiveShadow = true; scene.add(m); return m; });
  const pins = [ROUTE[0], ROUTE[4]].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.3, 48), black); scene.add(m); return m; });

  const cars = [car(pale, glass, black), car(pale, glass, black)];
  scene.add(...cars);

  // People: one instanced mesh per tone and step phase.
  const PHASES = 16, CAP = 90;
  const gaits = Array.from({ length: PHASES }, (_, i) => walker(i / PHASES));
  const standing = walker(0, 0.0);
  const tones = { black, grey, pale };
  const pools = {};
  for (const tone in tones) pools[tone] = [...gaits, standing].map(g => {
    const m = new THREE.InstancedMesh(g, tones[tone], CAP);
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
    return m;
  });
  const place = new THREE.Object3D();
  // walked = distance covered in metres; null means standing still.
  function person(tone, x, z, angle, walked = null, y = 0.15) {
    const k = walked === null ? PHASES : Math.floor((((walked / 1.45) % 1) + 1) % 1 * PHASES);
    const mesh = pools[tone][k];
    place.position.set(x, y, z);
    place.rotation.set(0, angle, 0);
    place.updateMatrix();
    mesh.setMatrixAt(mesh.count++, place.matrix);
  }

  const seats = [];
  for (let r = 0; r < 11; r++) for (let c = 0; c < 20; c++) {
    if (c === 9 || c === 10) continue;
    seats.push([hx + (c - 9.5) * 1.12, hz - 3 + r * 1.45, r * 20 + c]);
  }
  for (const [tone, share] of [['pale', 0], ['grey', 1]]) {
    const own = seats.filter(s => (rand(s[2] + 40) > 0.78 ? 1 : 0) === share && rand(s[2] + 7) > 0.06);
    const m = new THREE.InstancedMesh(sitter(), tones[tone], own.length);
    own.forEach(([x, z, s], i) => { place.position.set(x, 0.15, z); place.rotation.set(0, Math.PI + (rand(s) - 0.5) * 0.3, 0); place.updateMatrix(); m.setMatrixAt(i, place.matrix); });
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
  }

  const crowd = Array.from({ length: 74 }, (_, i) => {
    const angle = Math.floor(rand(i + 3) * 4) * Math.PI / 2 + (rand(i + 90) - 0.5) * 0.7;
    return { x: (rand(i + 11) - 0.5) * 34, z: (rand(i + 57) - 0.5) * 32, angle, speed: 1.6 + rand(i) * 1.5, tone: rand(i + 21) > 0.75 ? 'grey' : 'pale' };
  });

  function update(t) {
    for (const tone in pools) pools[tone].forEach(m => { m.count = 0; });

    // 1 Close protection: four around one, walking to the entrance.
    const w = 7 + (t - 0) * 9;
    const gz = 13.5 - w;
    if (t < 0.9) {
      person('pale', 0, gz, Math.PI, w);
      [[-1.5, 1.5], [1.5, 1.5], [-1.6, -1.5], [1.6, -1.5]].forEach(([x, z], i) => person('black', x, gz + z, Math.PI + (i % 2 ? -0.2 : 0.2), w + i * 0.4));
    }
    person('grey', -3, 0.6, 0.4, null, 0.29);

    // 2 Planning: the route draws itself.
    const drawn = span(t, 0.5, 1.08) * TOTAL;
    const wide = mix(3.4, 0.5, span(t, 1.2, 1.75));
    let before = 0;
    band.forEach((m, i) => {
      const len = clamp(drawn - before, 0, lengths[i]);
      before += lengths[i];
      m.visible = len > 0.01;
      const a = ROUTE[i], d = ROUTE[i + 1].clone().sub(a).normalize(), full = len + wide;
      m.scale.set(Math.abs(d.x) * full + Math.abs(d.y) * wide, 0.05, Math.abs(d.y) * full + Math.abs(d.x) * wide);
      m.position.set(a.x + d.x * len / 2, 0.03, a.y + d.y * len / 2);
    });
    const pin = span(t, 0.42, 0.62) * (1 - span(t, 1.3, 1.7)), pin2 = span(t, 0.9, 1.06) * (1 - span(t, 1.3, 1.75));
    pins.forEach((m, i) => { const s = Math.max(0.001, i ? pin2 : pin); m.visible = s > 0.01; m.scale.set(s, 1, s); m.position.set(ROUTE[i ? 4 : 0].x, 0.12, ROUTE[i ? 4 : 0].y); });

    // 3 Transport: two cars follow the line.
    cars.forEach((c, i) => {
      const s = carAt(t) + i * 10;
      const p = onRoute(s);
      c.visible = s > 1 && t < 3.4;
      c.position.set(p.x, 0.02, p.z);
      c.rotation.y = Math.atan2(-p.dz, p.dx);
    });

    // 4 Events: a speaker on stage, the team at the edges.
    person('pale', hx - 0.9, hz - 8.4, 0.1, null, 1.25);
    person('black', hx - 7.6, hz - 7.4, 0.5, null, 1.25);
    person('black', hx + 7.6, hz - 7.4, -0.5, null, 1.25);
    person('black', hx - 12.6, hz - 1, 1.3);
    person('black', hx + 12.4, hz + 1.5, -1.3);

    // 5 Support: our four join a team that is already there.
    const [mx, mz] = at(MEET);
    person('pale', mx, mz, 0.4);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2, r = 3.1;
      const x = mx + Math.sin(a) * r, z = mz + Math.cos(a) * r;
      if (i % 2) person('grey', x, z, a);
      else {
        const k = span(t, 3.4, 3.98), far = 1 - k;
        const sx = mx + 13 + (i % 4) * 0.6, sz = mz + 9 + i * 0.75;
        const px = mix(sx, x, k), pz = mix(sz, z, k), dist = Math.hypot(sx - x, sz - z);
        const heading = Math.atan2(x - sx, z - sz);
        person('black', px, pz, far > 0.04 ? heading : mix(a, heading, far / 0.04), far > 0.015 && k > 0.01 ? k * dist : null);
      }
    }

    // 6 Discreet protection: the team is spread through the crowd.
    const [qx, qz] = at(SQUARE);
    const walk = (t - 5) * 7;
    const wrap = (v, r) => ((v + r) % (2 * r) + 2 * r) % (2 * r) - r;
    person('pale', qx + walk * 0.9 - 1, qz + 1, Math.PI / 2, walk);
    const guards = [[-4.4, 2.6], [3.6, 3.4], [-2.2, -3.4], [4.8, -1.8]].map(([x, z]) => [qx + walk * 0.9 - 1 + x, qz + 1 + z]);
    guards.forEach(([x, z], i) => person('black', x, z, Math.PI / 2 + (i % 2 ? 0.15 : -0.1), walk + i * 0.4));
    crowd.forEach((c, i) => {
      const d = walk * c.speed / 2;
      const x = qx + wrap(c.x + Math.sin(c.angle) * d, 17), z = qz + wrap(c.z + Math.cos(c.angle) * d, 16);
      const clear = [...guards, [qx + walk * 0.9 - 1, qz + 1]].every(g => Math.hypot(g[0] - x, g[1] - z) > 1.25);
      if (clear) person(c.tone, x, z, c.angle, d + i);
    });

    for (const tone in pools) pools[tone].forEach(m => { m.instanceMatrix.needsUpdate = true; m.visible = m.count > 0; });
  }
  return { scene, update };
}

// The car waits, then drives through the long straight while its text is shown.
const carAt = t => {
  const a = lengths[0] + lengths[1];
  if (t < 1.5) return 0;
  if (t < 2.5) return mix(a - 8, a + 74, (t - 1.5) / 1);
  return a + 74 + (t - 2.5) * 90;
};

const [hx, hz] = at(HALL), [mx, mz] = at(MEET), [qx, qz] = at(SQUARE);
const c0 = t => onRoute(carAt(t)).x;
// time, camera position, point it looks at
const KEYS = [
  [-0.25, [9.5, 7.6, 23], [0, 1.3, 6.4]],
  [0.25, [7.6, 6.2, 19.5], [0, 1.4, 3.2]],
  [0.58, [24, 70, 62], [22, 0, 4]],
  [0.86, [78, 262, 92], [80, 0, -52]],
  [1.2, [86, 246, 62], [84, 0, -56]],
  [1.5, [58, 62, -40], [84, 0, -62]],
  [1.78, [c0(1.78) - 11, 7.5, -59.6], [c0(1.78) + 1, 0.7, -66]],
  [2.22, [c0(2.22) - 9.5, 5.2, -60.2], [c0(2.22) + 1, 0.8, -66]],
  [2.5, [150, 44, -72], [140, 2, -118]],
  [2.78, [hx + 13, 19, hz + 25], [hx - 0.5, 1.6, hz - 4]],
  [3.22, [hx + 8.5, 15.5, hz + 22], [hx - 0.5, 1.8, hz - 5]],
  [3.5, [180, 52, -128], [204, 2, -162]],
  [3.78, [mx - 7.5, 9.5, mz + 14.5], [mx + 0.6, 0.9, mz + 0.4]],
  [4.22, [mx - 5, 6.4, mz + 11.5], [mx, 1, mz]],
  [4.5, [262, 46, -122], [292, 1, -134]],
  [4.78, [qx + 9, 11.5, qz + 16.5], [qx - 0.8, 0.6, qz + 0.6]],
  [5.25, [qx + 7, 7.6, qz + 13], [qx + 0.8, 0.9, qz + 0.8]],
];

function hermite(t, pick) {
  let i = 0;
  while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
  const p = n => pick(KEYS[clamp(n, 0, KEYS.length - 1)]), T = n => KEYS[clamp(n, 0, KEYS.length - 1)][0];
  const h = T(i + 1) - T(i), k = clamp((t - T(i)) / h);
  // Harmonic mean keeps the path from overshooting into buildings.
  const slope = n => {
    if (n <= 0 || n >= KEYS.length - 1) return n <= 0 ? (p(1) - p(0)) / (T(1) - T(0)) : (p(n) - p(n - 1)) / (T(n) - T(n - 1));
    const a = (p(n) - p(n - 1)) / (T(n) - T(n - 1)), b = (p(n + 1) - p(n)) / (T(n + 1) - T(n));
    return a * b <= 0 ? 0 : 2 * a * b / (a + b);
  };
  const k2 = k * k, k3 = k2 * k;
  return (2 * k3 - 3 * k2 + 1) * p(i) + (k3 - 2 * k2 + k) * h * slope(i) + (3 * k2 - 2 * k3) * p(i + 1) + (k3 - k2) * h * slope(i + 1);
}

export function view(t) {
  const vec = part => new THREE.Vector3(...[0, 1, 2].map(c => hermite(t, key => key[part][c])));
  // Text sits left, right, left ... so the subject moves to the other half.
  const n = clamp(Math.floor(t), 0, 4), side = i => (i % 2 ? -1 : 1);
  return { position: vec(1), target: vec(2), side: mix(side(n), side(n + 1), ease((t - n - 0.25) / 0.5)) };
}

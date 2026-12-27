// The same city as in scene.js, seen close up and without people: hotel, street, opera, bridge, villa.
import * as THREE from 'three';
import { fleet } from './limousine.js';
import { Pool, box, foliage, gable, hip, leaves, material, pick, rnd, water } from './kit.js';

const STREET = 15;
const layout = sizes => { let at = 0; const out = sizes.map(s => { const c = at + s / 2; at += s + STREET; return { c, s }; }); return out.map(o => ({ c: o.c - at / 2, s: o.s })); };
const COLS = layout([46, 52, 44, 54, 50, 58, 42, 48, 46, 52, 44]);
const ROWS = layout([44, 50, 46, 52, 54, 46, 56, 44, 50, 46]);
const RIVER = 8;
const id = (i, j) => `${i},${j}`;
const HOTEL = [3, 5], OPERA = [5, 4], VILLA = [4, 6], PARK = [2, 3];
const spot = ([i, j]) => [COLS[i].c, ROWS[j].c, COLS[i].s, ROWS[j].s];

const WALLS = ['#e6d6b8', '#efe6d4', '#d9b98c', '#e3c9a6', '#d8d2c4', '#c98f6b', '#b9705a', '#ede8dd', '#cfc0a2', '#dcae93'];
const TILES = ['#8f4a38', '#9c5743', '#844335', '#a2664e', '#7a4639', '#93543f', '#5b5f66', '#6b5a50', '#74706c'];
const CARS = ['#e9e9e6', '#c7cacd', '#8b9096', '#3d5a80', '#9c2f2b', '#e9e9e6', '#4a5a4c', '#d8d4c8', '#6d7f92', '#23262b'];
const LEAVES = ['#4c6334', '#5a713b', '#425a33', '#677a41', '#767a45', '#4a6338'];
const CLOTHES = ['#b8433a', '#e8e2d2', '#4a6a96', '#d9a441', '#6f8f6a', '#c9c4ba', '#87586f', '#33465f', '#e4b7a0', '#7d8c99', '#f2f0ea'];
const SUIT = '#15171c', CLIENT = '#d8b98c', OTHER = '#5d6b7c';

export function createCity(index, keepFor) {
  const shot = views(COLS[RIVER].c, ROWS[5].c + ROWS[5].s / 2 + STREET / 2)[index], [eyeX, , eyeZ] = shot.from;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#b9cde0');
  const unit = box();
  const wall = new Pool(unit, material('wall')), trim = new Pool(unit, material('plain')), glass = new Pool(unit, material('plain', { roughness: 0.07, metalness: 0.45 }));
  const gables = new Pool(gable(), material('roof', { roughness: 0.85 })), hips = new Pool(hip(), material('roof', { roughness: 0.85 }));
  const paving = new Pool(unit, material('paving')), grass = new Pool(unit, material('grass')), road = new Pool(unit, material('asphalt'));
  const leaf = [0, 1, 2].map(() => new Pool(foliage(), leaves()));
  const round = new Pool((() => { const g = new THREE.CylinderGeometry(0.5, 0.5, 1, 36); g.translate(0, 0.5, 0); return g; })(), material('plain'));
  const shade = new Pool((() => { const g = new THREE.ConeGeometry(0.5, 1, 8, 1, true); g.translate(0, 0.5, 0); return g; })(), material('plain', { side: THREE.DoubleSide }));
  const lawn = new Pool(unit, material('lawn')), gravel = new Pool(unit, material('gravel')), hedge = new Pool(foliage(9000, true), leaves()), pool = new Pool(unit, water('#3f8c98', 1.1));
  const cars = [];
  const auto = (x, z, angle, colour = pick(CARS), y = 0.02) => cars.push([x, y, z, angle, colour]);
  const clear = (x, z, w, d) => { for (let i = cars.length - 1; i >= 0; i--) if (Math.abs(cars[i][0] - x) < w && Math.abs(cars[i][2] - z) < d) cars.splice(i, 1); };
  const tree = (x, z, s = 1, y = 0.15) => { const r = 2.7 * s * rnd(0.85, 1.15); round.add(x, y, z, 0.3 * s, 3.4 * s, 0.3 * s, '#4d3f33'); pick(leaf).add(x, y + 1.9 * s, z, r, r * 1.2, r, pick(LEAVES), rnd(0, 6)); };
  // A window: frame, glass, glazing bars and a sill.
  const pane = (px, y, pz, w, h, along, side) => {
    const o = side * 0.1, gx = along ? 0 : o, gz = along ? o : 0;
    trim.add(px, y - 0.12, pz, along ? w + 0.32 : 0.16, h + 0.28, along ? 0.16 : w + 0.32, '#ece6d8');
    glass.add(px + gx * 0.2, y, pz + gz * 0.2, along ? w : 0.2, h, along ? 0.2 : w, '#46535f');
    trim.add(px + gx, y, pz + gz, along ? 0.045 : 0.07, h, along ? 0.07 : 0.045, '#e8e2d4');
    trim.add(px + gx, y + h * 0.66, pz + gz, along ? w : 0.07, 0.045, along ? 0.07 : w, '#e8e2d4');
    trim.add(px + gx * 1.6, y - 0.2, pz + gz * 1.6, along ? w + 0.5 : 0.34, 0.12, along ? 0.34 : w + 0.5, '#ddd5c4');
  };
  const railing = (x, y, z, length, along, colour = '#1c1d1f', h = 0.95) => {
    trim.add(x, y + h, z, along ? length : 0.06, 0.05, along ? 0.06 : length, colour); trim.add(x, y + 0.08, z, along ? length : 0.04, 0.03, along ? 0.04 : length, colour);
    for (let u = -length / 2; u <= length / 2 + 0.01; u += 0.14) trim.add(x + (along ? u : 0), y, z + (along ? 0 : u), 0.022, h, 0.022, colour);
  };
  const lamp = (x, z) => { if (shot.bare?.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) return; round.add(x, 0.15, z, 0.3, 0.5, 0.3, '#17181a'); round.add(x, 0.5, z, 0.11, 3.9, 0.11, '#17181a'); glass.add(x, 4.3, z, 0.34, 0.5, 0.34, '#f3e6c4'); hips.add(x, 4.8, z, 0.5, 0.3, 0.5, '#17181a'); };

  // One house in a terrace. "along" = the street runs along x; "out" = side the street is on.
  function house(x, z, w, d, along, out, floors, plain) {
    const H = floors * 3.3 + 0.9, color = pick(WALLS), tile = pick(TILES), X = along ? w : d, Z = along ? d : w;
    wall.add(x, 0.15, z, X, H, Z, color); trim.add(x, 0.15, z, X + 0.02, 0.7, Z + 0.16, '#8f877a'); trim.add(x, 3.65, z, X + 0.02, 0.16, Z + 0.24, '#e9e2d2');
    trim.add(x, H - 0.1, z, X + 0.3, 0.32, Z + 0.7 * (along ? 1 : 0), '#e9e2d2');
    const rise = d * 0.42;
    gables.add(x, H + 0.15, z, w, rise, d + 0.9, tile, along ? 0 : Math.PI / 2);
    for (const [u, k] of [[rnd(-0.38, -0.2), 1], [rnd(0.2, 0.38), 0.8]]) { const cx = x + (along ? u * w : 0), cz = z + (along ? 0 : u * w); wall.add(cx, H + rise * 0.72, cz, 0.8, 2.1 * k, 0.8, '#94604a'); trim.add(cx, H + rise * 0.72 + 2.1 * k, cz, 1, 0.16, 1, '#4b4540'); }
    if (plain) return;
    const bays = Math.max(2, Math.floor(w / 2.7)), shop = rnd() > 0.35, awning = pick(['#8d2f2b', '#2f4f46', '#d9cfb8', '#2f3f5c', '#c08a3a']);
    for (const side of [out, -out]) for (let b = 0; b < bays; b++) {
      const u = (b + 0.5) * (w / bays) - w / 2;
      for (let f = 0; f < floors; f++) {
        const ground = f === 0 && side === out && shop, y = 0.15 + f * 3.3 + (ground ? 0.35 : 1), h = ground ? 2.4 : 1.75, ww = ground ? w / bays - 0.5 : 1.15, o = side * (d / 2);
        const px = x + (along ? u : o), pz = z + (along ? o : u);
        pane(px, y, pz, ww, h, along, side);
      }
      if (side === out && b % 2 === 1 && floors > 2) { // dormer
        const o = side * d * 0.26, dx = x + (along ? u : o), dz = z + (along ? o : u);
        wall.add(dx, H + 0.5, dz, along ? 1.5 : 2.6, 1.7, along ? 2.6 : 1.5, '#efe8da');
        gables.add(dx, H + 2.2, dz, 3, 0.75, 1.9, tile, along ? Math.PI / 2 : 0);
        glass.add(dx + (along ? 0 : side * 1.28), H + 0.85, dz + (along ? side * 1.28 : 0), along ? 0.95 : 0.12, 1.1, along ? 0.12 : 0.95, '#1f2a33');
      }
    }
    if (shop) { const o = out * (d / 2 + 0.6); trim.add(x + (along ? 0 : o), 3, z + (along ? o : 0), along ? w - 1.2 : 1.3, 0.12, along ? 1.3 : w - 1.2, awning); }
  }
  function corner(x, z, s, floors) {
    const H = floors * 3.3 + 0.9;
    wall.add(x, 0.15, z, s, H, s, pick(WALLS)); trim.add(x, H - 0.1, z, s + 0.7, 0.32, s + 0.7, '#e9e2d2'); hips.add(x, H + 0.15, z, s + 0.9, s * 0.42, s + 0.9, pick(TILES));
    const n = Math.floor(s / 2.8);
    for (const [along, side] of [[true, 1], [true, -1], [false, 1], [false, -1]]) for (let b = 0; b < n; b++) for (let f = 0; f < floors; f++) {
      const u = (b + 0.5) * (s / n) - s / 2, o = side * s / 2, y = 1.15 + f * 3.3;
      pane(x + (along ? u : o), y, z + (along ? o : u), 1.15, 1.75, along, side);
    }
  }
  function terrace(from, to, line, along, out, base) {
    let u = from;
    while (to - u > 0.1) { let w = rnd(9, 15); if (to - u - w < 8) w = to - u; const c = u + w / 2; house(along ? c : line, along ? line : c, w, 11, along, out, Math.max(2, base + Math.round(rnd(-1, 1)))); u += w; }
  }
  function block(x, z, w, d, low = 0) {
    const s = 12, base = low || Math.round(rnd(3, 5)), a = w / 2 - 2.5, b = d / 2 - 2.5;
    for (const i of [-1, 1]) for (const j of [-1, 1]) corner(x + i * (a - s / 2), z + j * (b - s / 2), s, base + (low ? 0 : Math.round(rnd(0, 1))));
    for (const j of [-1, 1]) terrace(x - a + s, x + a - s, z + j * (b - 5.5), true, j, base);
    for (const i of [-1, 1]) terrace(z - b + s, z + b - s, x + i * (a - 5.5), false, i, base);
    grass.add(x, 0.15, z, w - 28, 0.06, d - 28, '#7b8f45');
    paving.add(x, 0.15, z, w - 28, 0.09, 2, '#c9bda6');
    for (let k = 0; k < 5; k++) tree(x + rnd(-0.5, 0.5) * (w - 33), z + rnd(-0.5, 0.5) * (d - 33), rnd(0.8, 1.3));
    if (rnd() > 0.5) { const hx = x + rnd(-4, 4), hz = z + rnd(-4, 4); wall.add(hx, 0.15, hz, 6, 3, 4.5, '#cdbfa6'); gables.add(hx, 3.1, hz, 6.4, 1.5, 5.2, pick(TILES)); }
  }
  const lines = (x, z, w, d) => { // trees and lamps on the kerb
    for (const j of [-1, 1]) for (let u = -w / 2 + 6; u < w / 2 - 4; u += 9) if (rnd() > 0.25) tree(x + u, z + j * (d / 2 - 1), rnd(0.6, 0.85));
  };

  const special = new Set([HOTEL, OPERA, VILLA, PARK].map(p => id(...p)));
  COLS.forEach(({ c: x, s: w }, i) => ROWS.forEach(({ c: z, s: d }, j) => {
    if (i === RIVER) return;
    if (id(i, j) === id(...PARK)) return;
    paving.add(x, 0, z, w, 0.15, d, '#bfb6a6');
    // The block the camera hovers over would only hide the view.
    if (special.has(id(i, j)) || (Math.abs(eyeX - x) < w / 2 + 3 && Math.abs(eyeZ - z) < d / 2 + 3)) return;
    block(x, z, w, d); lines(x, z, w, d);
  }));

  // Streets, water, bridges.
  const rx = COLS[RIVER].c, rw = COLS[RIVER].s;
  road.add(0, -0.3, 0, 1600, 0.3, 1600, '#6f6d6c');
  const river = new THREE.Mesh(new THREE.PlaneGeometry(rw, 1200).rotateX(-Math.PI / 2), water('#33474c', 0.35)); river.material.color.set('#33474c');
  river.position.set(rx, 0.03, 0); river.receiveShadow = true; scene.add(river);
  for (const s of [-1, 1]) { paving.add(rx + s * (rw / 2 + 0.4), 0, 0, 1, 1.1, 1200, '#b9ad99'); }
  ROWS.slice(0, -1).forEach(({ c, s }) => {
    const z = c + s / 2 + STREET / 2;
    paving.add(rx, 0.5, z, rw + 3, 0.5, 13, '#b7ab97'); road.add(rx, 1, z, rw + 3, 0.03, 8.5, '#6f6d6c');
    for (const k of [-1, 1]) paving.add(rx, 1, z + k * 6.2, rw + 3, 1, 0.5, '#cfc4b0');
    for (let k = -2; k <= 2; k++) paving.add(rx + k * 9, 0, z, 2, 0.6, 15, '#a89c88');
  });
  const mark = (x, z, w, d) => trim.add(x, 0, z, w, 0.02, d, '#e9e5da');
  const xs = COLS.slice(0, -1).map(({ c, s }) => c + s / 2 + STREET / 2), zs = ROWS.slice(0, -1).map(({ c, s }) => c + s / 2 + STREET / 2);
  COLS.forEach(({ c, s }, i) => { if (i !== RIVER) zs.forEach(z => {
    for (let u = -s / 2 + 4; u < s / 2 - 3; u += 6) mark(c + u, z, 2.6, 0.16);
    for (const e of [-1, 1]) for (let k = -5; k <= 5; k++) mark(c + e * (s / 2 - 1.8), z + k * 1.15, 2.8, 0.58);
    for (const e of [-1, 1]) for (let u = -s / 2 + 8; u < s / 2 - 8; u += 5.7) if (rnd() > 0.35) auto(c + u, z + e * 6.2, rnd() > 0.5 ? 0 : Math.PI);
    if (rnd() > 0.45) auto(c + rnd(-0.3, 0.3) * s, z - 2.1, 0);
    if (rnd() > 0.45) auto(c + rnd(-0.3, 0.3) * s, z + 2.1, Math.PI);
    for (const e of [-1, 1]) for (const u of [-0.3, 0, 0.3]) lamp(c + u * s, z + e * 8);
  }); });
  ROWS.forEach(({ c, s }) => xs.forEach((x, i) => {
    for (let u = -s / 2 + 4; u < s / 2 - 3; u += 6) mark(x, c + u, 0.16, 2.6);
    for (const e of [-1, 1]) for (let k = -5; k <= 5; k++) mark(x + k * 1.15, c + e * (s / 2 - 1.8), 0.58, 2.8);
    for (const e of [-1, 1]) for (let u = -s / 2 + 8; u < s / 2 - 8; u += 5.7) if (rnd() > 0.45) auto(x + e * 6.2, c + u, Math.PI / 2);
    if (rnd() > 0.5) auto(x + 2.1, c + rnd(-0.3, 0.3) * s, Math.PI / 2);
  }));

  // Park
  { const [x, z, w, d] = spot(PARK); grass.add(x, 0, z, w, 0.15, d, '#7f9446'); paving.add(x, 0, z, w, 0.17, 3, '#d3c4a4'); paving.add(x, 0, z, 3, 0.172, d, '#d3c4a4'); round.add(x, 0, z, 13, 0.18, 13, '#d3c4a4'); round.add(x, 0.18, z, 7, 0.3, 7, '#cfc6b4'); round.add(x, 0.3, z, 6.3, 0.2, 6.3, '#4f7f8c');
    for (let k = 0; k < 46; k++) { const a = rnd(-0.47, 0.47) * w, b = rnd(-0.47, 0.47) * d; if (Math.abs(a) > 3.5 && Math.abs(b) > 3.5 && Math.hypot(a, b) > 9) tree(x + a, z + b, rnd(0.9, 1.7)); } }

  // Hotel: the car waits at the entrance
  { const [x, z, w, d] = spot(HOTEL), back = z - 8, face = back + 13;
    wall.add(x, 0.15, back, w - 6, 17.5, 26, '#e9e0cd'); trim.add(x, 0.15, back, w - 5.7, 1, 26.3, '#a79d8c'); trim.add(x, 4.05, back, w - 5.6, 0.3, 26.5, '#f3ede0');
    trim.add(x, 17.3, back, w - 4.6, 0.35, 27.4, '#f3ede0'); trim.add(x, 17.65, back, w - 4.2, 0.35, 27.8, '#f3ede0'); hips.add(x, 18, back, w - 5, 6, 27, '#5b5f66');
    for (let u = -(w - 7) / 2; u <= (w - 7) / 2; u += 0.62) trim.add(x + u, 17.05, face + 0.35, 0.26, 0.26, 0.5, '#f3ede0');
    for (let f = 0; f < 5; f++) for (let b = 0; b < 13; b++) {
      const px = x - (w - 11) / 2 + b * (w - 11) / 12, y = 1.15 + f * 3.4;
      if (f === 0 && Math.abs(b - 6) < 2) continue;
      pane(px, y, face, 1.45, 2.25, true, 1);
      if (f) { trim.add(px, y + 2.5, face, 2.1, 0.2, 0.6, '#f3ede0'); trim.add(px, y - 0.32, face + 0.4, 2.3, 0.16, 0.95, '#ddd5c4'); railing(px, y - 0.16, face + 0.82, 2.2, true); for (const s of [-1.08, 1.08]) railing(px + s, y - 0.16, face + 0.45, 0.7, false); }
    }
    for (let b = 0; b <= 13; b++) wall.add(x - (w - 11) / 2 + (b - 0.5) * (w - 11) / 12, 4.3, face, 0.55, 12.8, 0.35, '#f0e8d8');
    for (const s of [-1.55, 0, 1.55]) { pane(x + s, 0.35, face, 1.35, 3, true, 1); }
    // canopy
    trim.add(x, 3.95, back + 16.6, 9.4, 0.42, 7.2, '#1d2a25'); trim.add(x, 4.37, back + 16.6, 9.6, 0.07, 7.4, '#c8c2b4'); trim.add(x, 3.9, back + 16.6, 9, 0.05, 6.8, '#e9e2d2');
    for (const s of [-4.2, 4.2]) { round.add(x + s, 0.15, back + 19.7, 0.24, 3.8, 0.24, '#1b1c1e'); round.add(x + s, 0.15, back + 19.7, 0.5, 0.35, 0.5, '#1b1c1e'); }
    trim.add(x, 0.15, back + 17.6, 2.8, 0.03, 9.6, '#6f1f22');
    // drive-in lane of darker stone in front of the entrance
    paving.add(x, 0.15, back + 26, w - 0.4, 0.02, 7.4, '#8f887c'); for (const s of [-1, 1]) trim.add(x, 0.15, back + 26 + s * 3.8, w - 0.4, 0.05, 0.22, '#d9d2c4');
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const px = x + s * (6.4 + k * 3.6); round.add(px, 0.15, face + 2, 1.15, 0.95, 1.15, '#3a3b3c'); round.add(px, 0.15, face + 2, 0.2, 2, 0.2, '#4d3f33'); leaf[k % 3].add(px, 1.35, face + 2, 0.8, 1.5, 0.8, '#3f5a2e', k); }
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const px = x + s * (2 + k * 1.9); round.add(px, 0.15, back + 21.4, 0.4, 0.05, 0.4, '#b9b4a8'); round.add(px, 0.15, back + 21.4, 0.07, 1, 0.07, '#b9b4a8'); if (k) trim.add(px - s * 0.95, 0.88, back + 21.4, 1.85, 0.05, 0.05, '#5a1b1e'); }
    for (const s of [-15, 15]) lamp(x + s, face + 1.2);
    auto(x + 0.9, back + 25, 0, '#050608', 0.17); auto(x - 7.2, back + 25, 0, '#050608', 0.17);
    for (const k of [-19, 13, 21]) tree(x + k, z + d / 2 - 1.6, 0.8); clear(x + 4, z + d / 2 + 2, 13, 5);
  }

  // Opera house on its square, laid out for an evening
  { const [x, z, w, d] = spot(OPERA), front = z - 7, W = 34;
    wall.add(x, 0.15, z - 17, W, 15, 20, '#e4dac5'); trim.add(x, 14.9, z - 17, W + 1, 0.5, 21, '#f3ede0'); trim.add(x, 15.4, z - 17, W + 0.2, 1.1, 20.2, '#e9e0cd');
    gables.add(x, 16.2, z - 18, W - 2, 4, 17, '#6f8f80'); wall.add(x, 16, z - 21, 18, 7, 11, '#e4dac5'); trim.add(x, 23, z - 21, 19, 0.5, 12, '#f3ede0'); hips.add(x, 23.4, z - 21, 18.4, 4.2, 11.6, '#6f8f80');
    // portico
    for (let k = 0; k < 9; k++) trim.add(x, 0.15 + k * 0.17, front + 5.4 - k * 0.2, 23 - k * 0.3, 0.17, 9.6 - k * 0.4, k % 2 ? '#d8cfbd' : '#ddd5c4');
    for (let k = 0; k < 8; k++) { const px = x - 9.8 + k * 2.8; trim.add(px, 1.66, front + 6.6, 1.35, 0.3, 1.35, '#efe8d9'); round.add(px, 1.96, front + 6.6, 1.05, 9.2, 1.05, '#efe8d9'); round.add(px, 11, front + 6.6, 1.3, 0.35, 1.3, '#efe8d9'); trim.add(px, 11.3, front + 6.6, 1.45, 0.3, 1.45, '#efe8d9'); }
    trim.add(x, 11.6, front + 3.4, 21.8, 1.5, 8, '#efe8d9'); trim.add(x, 13.1, front + 3.4, 22.8, 0.35, 9, '#f6f1e6');
    { const s = new THREE.Shape([[-11.4, 0], [11.4, 0], [0, 3.6]].map(p => new THREE.Vector2(...p))); const g = new THREE.ExtrudeGeometry(s, { depth: 8.4, bevelEnabled: false }); const m = new THREE.Mesh(g, material('plain', { color: '#e9e0cd' })); m.position.set(x, 13.45, front - 0.8); m.castShadow = m.receiveShadow = true; scene.add(m);
      for (const q of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.3, 9.2), material('plain', { color: '#6f8f80' })); r.position.set(x + q * 5.75, 15.35, front + 3.4); r.rotation.z = -q * Math.atan2(3.6, 11.4); r.castShadow = r.receiveShadow = true; scene.add(r); } }
    for (let k = 0; k < 5; k++) { const px = x - 7 + k * 3.5; pane(px, 1.8, front, 1.9, 4.6, true, 1); pane(px, 7.6, front, 1.7, 2.6, true, 1); }
    for (const s of [-1, 1]) for (const u of [13.4, 15.6]) for (const y of [1.6, 7.4]) pane(x + s * u, y, front, 1.2, y < 3 ? 3.6 : 3, true, 1);
    for (let k = 0; k < 6; k++) for (const s of [-1, 1]) for (const y of [1.6, 7.4]) pane(x + s * W / 2, y, z - 25 + k * 3.2, 1.3, 3.2, false, s);
    for (const s of [-1, 1]) { const g = x + s * 13.6; trim.add(g, 5.6, front + 0.5, 1.7, 7, 0.08, '#7a2226'); }
    // carpet, ropes, planters
    trim.add(x, 0.15, z + 13.4, 3.4, 0.03, 19.6, '#8e1f24'); for (let k = 0; k < 9; k++) trim.add(x, 0.19 + k * 0.17, front + 10.2 - k * 0.4, 3.4, 0.16, 0.45, '#8e1f24');
    for (const s of [-1, 1]) for (let k = 0; k < 8; k++) { const pz = z + 4.6 + k * 2.4; round.add(x + s * 2.3, 0.15, pz, 0.42, 0.05, 0.42, '#c9c4b8'); round.add(x + s * 2.3, 0.15, pz, 0.08, 1.02, 0.08, '#c9c4b8'); if (k) trim.add(x + s * 2.3, 0.92, pz - 1.2, 0.05, 0.05, 2.35, '#5a1b1e'); }
    for (const s of [-1, 1]) { const cx = x + s * 13.5, cz = z + 11; round.add(cx, 0.15, cz, 9, 0.5, 9, '#cfc6b4'); round.add(cx, 0.4, cz, 8.2, 0.28, 8.2, '#46606a'); round.add(cx, 0.4, cz, 1, 1.8, 1, '#cfc6b4'); round.add(cx, 2.1, cz, 3.4, 0.28, 3.4, '#cfc6b4'); round.add(cx, 2.3, cz, 3, 0.12, 3, '#46606a'); round.add(cx, 2.3, cz, 0.5, 1.1, 0.5, '#cfc6b4');
      for (let k = 0; k < 5; k++) tree(x + s * (w / 2 - 3), z - 6 + k * 7.4, 1); for (const v of [5.5, 17]) lamp(x + s * 7.2, z + v);
      for (let k = 0; k < 3; k++) hedge.add(x + s * (7.4 + k * 6.2), 0.15, z + 20.4, 5, 0.9, 1.1, '#4a6338'); }
    clear(x, z + d / 2 + 5, 26, 6); for (const [u, c] of [[-13.6, '#050608'], [-7, '#050608'], [0.6, '#050608'], [7.6, '#101318'], [14, '#050608']]) auto(x + u, z + d / 2 + 2, 0, c);
  }

  // Villa behind hedges with one car
  { const [x, z, w, d] = spot(VILLA); lawn.add(x, 0.02, z, w, 0.16, d, '#6f8a45');
    for (const s of [-1, 1]) { hedge.add(x, 0.15, z + s * (d / 2 - 1), w - 1, 2.3, 1.5, '#3f5a2e'); hedge.add(x + s * (w / 2 - 1), 0.15, z, 1.5, 2.3, d - 1, '#3f5a2e'); }
    hedge.items = hedge.items.filter(h => !(h[2] === z + d / 2 - 1 && h[3] > 20)); hedge.add(x - 10.5, 0.15, z + d / 2 - 1, w - 22, 2.3, 1.5, '#3f5a2e'); hedge.add(x + 20.8, 0.15, z + d / 2 - 1, 5, 2.3, 1.5, '#3f5a2e');
    for (const s of [-3.4, 3.4]) { wall.add(x + 14.6 + s, 0.15, z + d / 2 - 1, 0.8, 2.8, 0.8, '#e9e0cd'); trim.add(x + 14.6 + s, 2.95, z + d / 2 - 1, 1, 0.16, 1, '#f3ede0'); }
    for (let k = -14; k <= 14; k++) trim.add(x + 14.6 + k * 0.205, 0.3, z + d / 2 - 1, 0.045, 2.1, 0.045, '#17181a'); for (const y of [0.4, 2.2]) trim.add(x + 14.6, y, z + d / 2 - 1, 6, 0.07, 0.07, '#17181a');
    gravel.add(x + 14.6, 0.1, z + 8, 5.4, 0.1, d - 20, '#c9bb9e'); round.add(x + 12, 0.1, z + 1, 0.01, 0.01, 0.01, '#fff'); gravel.add(x + 10, 0.1, z - 1.5, 14.6, 0.105, 12, '#c9bb9e');
    // house: two white volumes with deep openings
    const hz = z - 13.5; wall.add(x - 4, 0.15, hz, 24, 3.6, 11, '#f1ede4'); trim.add(x - 4, 3.75, hz, 25.2, 0.32, 12.4, '#f7f4ed'); wall.add(x + 1, 4.07, hz - 0.8, 15, 3.3, 8.4, '#ece7dc'); trim.add(x + 1, 7.37, hz - 0.8, 16.4, 0.3, 9.8, '#f7f4ed'); gravel.add(x + 1, 7.6, hz - 0.8, 15.4, 0.1, 8.8, '#b9b4a8'); gravel.add(x - 4, 4, hz, 24.4, 0.1, 11.6, '#b9b4a8');
    for (let k = 0; k < 7; k++) { const px = x - 14 + k * 2.75; glass.add(px, 0.3, hz + 5.5, 2.55, 3.1, 0.14, '#4a5762'); trim.add(px + 1.36, 0.3, hz + 5.55, 0.08, 3.1, 0.14, '#26282a'); }
    trim.add(x + 6.6, 0.3, hz + 5.52, 1.3, 2.7, 0.12, '#5a4330'); for (let k = 0; k < 4; k++) { const px = x - 4.3 + k * 3.5; glass.add(px, 4.5, hz + 3.4, 2.7, 2.5, 0.14, '#4a5762'); trim.add(px, 4.4, hz + 3.42, 2.9, 0.1, 0.2, '#26282a'); }
    for (let k = 0; k < 24; k++) trim.add(x + 8.1 + k * 0.16 - 0.4, 4.1, hz + 3.42, 0.07, 3.2, 0.12, '#7a5a3e'); railing(x - 9.6, 4.1, hz + 5.7, 13, true, '#26282a', 0.9);
    // terrace and pool
    paving.add(x - 9, 0.1, z - 2.6, 20, 0.16, 10.6, '#d8cfbd'); paving.add(x - 10, 0.1, z + 6.6, 15, 0.16, 8, '#d8cfbd'); trim.add(x - 10, 0.12, z + 6.6, 12.6, 0.18, 5.4, '#f1ede4'); pool.add(x - 10, 0.13, z + 6.6, 12, 0.19, 4.8, '#3f8c98');
    for (let k = 0; k < 4; k++) { trim.add(x - 14.5 + k * 2.6, 0.28, z + 0.6, 0.8, 0.28, 2, '#efe8d9'); trim.add(x - 14.5 + k * 2.6, 0.5, z - 0.2, 0.8, 0.1, 0.7, '#ddd5c4'); }
    for (let k = 0; k < 5; k++) { leaf[k % 3].add(x + 4.2, 0.1, z + 5 + k * 3.1, 0.95, 1.2, 0.95, '#4a6338', k); }
    for (const [a, b, s] of [[-19, 16, 1.5], [-13, 18, 1.2], [-3, 17.5, 1.4], [3, 20, 1.1], [20, 6, 1.3], [20.4, 14, 1.1], [20, -4, 1.4], [-20, -4, 1.3], [-20.5, 6, 1.1], [16, -19, 1.6], [-19, -20, 1.5], [20.5, -14, 1.3], [-10, -22, 1.4], [2, -22, 1.5]]) tree(x + a, z + b, s);
    auto(x + 11.4, z - 2.4, 0.42, '#050608', 0.2);
  }

  // Bridge: three cars in convoy
  const bridge = zs[5]; clear(rx, bridge, rw / 2 + 14, 5.5);
  for (const k of [-1, 0, 1]) auto(rx - 1 + k * 10.6, bridge - 2.1, 0, '#050608', 1.03);
  for (let k = -5; k <= 5; k++) trim.add(rx + k * 4.4, 1.03, bridge, 2.4, 0.012, 0.14, '#e9e5da');
  for (const s of [-1, 1]) { paving.add(rx, 1, bridge + s * 5.2, rw + 3, 0.16, 1.9, '#cfc6b4'); for (const k of s < 0 ? [-1.5, -0.5, 0.5, 1.5] : []) { round.add(rx + k * 12, 1.9, bridge + s * 6.2, 0.16, 3.6, 0.16, '#17181a'); glass.add(rx + k * 12, 5.5, bridge + s * 6.2, 0.4, 0.55, 0.4, '#f3e6c4'); hips.add(rx + k * 12, 6.05, bridge + s * 6.2, 0.6, 0.35, 0.6, '#17181a'); } }

  // Street: the car alone in its lane
  const lane = zs[4], sx = COLS[4].c; clear(sx, lane, 30, 9); auto(sx, lane - 2.1, 0, '#050608');
  for (const [u, c] of [[-17.5, '#c7cacd'], [-9.8, '#23262b'], [8.6, '#e9e9e6'], [15.6, '#6d7f92']]) auto(sx + u, lane - 6.1, 0, c);
  for (const u of [-1.5, 5.6]) { round.add(sx + u, 0, lane + 2.2, 0.72, 0.012, 0.72, '#3c3a38'); }
  for (const o of [7.25, 7.05]) trim.add(sx, 0, lane + o, COLS[4].s - 6, 0.012, 0.09, '#d9b44a');
  for (const [a, b, r] of [[-8, 34, 0.2], [9, -30, 0.1]]) { const g = [rx + a, bridge + b]; round.add(g[0], 0.03, g[1], 3.4, 0.9, 13, '#efe9dc', r); trim.add(g[0], 0.9, g[1] - 1, 2.2, 1.3, 5.5, '#8c5b3c', r); }

  const keep = keepFor(shot);
  for (const p of [wall, trim, glass, gables, hips, paving, grass, road, ...leaf, round, shade, lawn, gravel, hedge, pool]) p.build(scene, keep);
  const near = cars.filter(c => keep(c[0], c[2], 3));
  const shine = env => {
    for (const m of [glass.mat, river.material, pool.mat]) { m.envMap = env; m.needsUpdate = true; }
    scene.add(fleet(near, env));
  };
  return { scene, cars: shine, shot };
}

function views(rx, bridge) {
  const [hx, hz] = spot(HOTEL), [ex, ez] = spot(OPERA), [vx, vz] = spot(VILLA), sx = COLS[4].c, lane = ROWS[4].c + ROWS[4].s / 2 + STREET / 2;
  // shift moves the subject away from the side where the page puts its text
  return [
    { from: [hx + 15, 14.5, hz + 40], to: [hx, 3, hz + 13], fov: 31, shift: [0.13, 0.02], bare: [[hx, hz + 28, 24]] },
    null,
    { from: [sx + 13.5, 8.6, lane + 12.5], to: [sx, 0.75, lane - 2.1], fov: 30, shift: [0.13, -0.13], bare: [[sx, lane + 8, 12]] },
    { from: [ex + 29, 33, ez + 66], to: [ex + 1, 8, ez - 2], fov: 33, shift: [-0.1, 0.02], bare: [[ex, ez + 34, 40]] },
    { from: [rx + 22, 15, bridge + 27], to: [rx + 5, 1, bridge - 1], fov: 34, shift: [0, -0.1] },
    { from: [vx + 24, 31, vz + 48], to: [vx + 1, 1, vz - 3], fov: 33, shift: [0, -0.07], bare: [[vx, vz + 34, 30]] },
  ];
}

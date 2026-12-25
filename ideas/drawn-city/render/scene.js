// A small European city in late sun. Six places in it stand for the six services.
import * as THREE from 'three';
import { car, sitter, walker } from './models.js';
import { Pool, box, carParts, crown, dress, gable, hip, material, pick, rnd } from './kit.js';

const STREET = 15;
const layout = sizes => { let at = 0; const out = sizes.map(s => { const c = at + s / 2; at += s + STREET; return { c, s }; }); return out.map(o => ({ c: o.c - at / 2, s: o.s })); };
const COLS = layout([46, 52, 44, 54, 50, 58, 42, 48, 46, 52, 44]);
const ROWS = layout([44, 50, 46, 52, 54, 46, 56, 44, 50, 46]);
const RIVER = 8;
const id = (i, j) => `${i},${j}`;
const HOTEL = [3, 5], STAGE = [5, 4], SQUARE = [4, 6], YARD = [6, 6], PARK = [2, 3];
const spot = ([i, j]) => [COLS[i].c, ROWS[j].c, COLS[i].s, ROWS[j].s];

const WALLS = ['#e6d6b8', '#efe6d4', '#d9b98c', '#e3c9a6', '#d8d2c4', '#c98f6b', '#b9705a', '#ede8dd', '#cfc0a2', '#dcae93'];
const TILES = ['#8f4a38', '#9c5743', '#844335', '#a2664e', '#7a4639', '#93543f', '#5b5f66', '#6b5a50', '#74706c'];
const CARS = ['#e9e9e6', '#c7cacd', '#8b9096', '#3d5a80', '#9c2f2b', '#e9e9e6', '#4a5a4c', '#d8d4c8', '#6d7f92', '#c9a14a'];
const LEAVES = ['#4c6334', '#5a713b', '#425a33', '#677a41', '#767a45', '#4a6338'];
const CLOTHES = ['#b8433a', '#e8e2d2', '#4a6a96', '#d9a441', '#6f8f6a', '#c9c4ba', '#87586f', '#33465f', '#e4b7a0', '#7d8c99', '#f2f0ea'];
const SUIT = '#15171c', CLIENT = '#d8b98c', OTHER = '#5d6b7c';

export function createCity(index, keepFor) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#b9cde0');
  const unit = box();
  const wall = new Pool(unit, material('wall')), trim = new Pool(unit, material('plain')), glass = new Pool(unit, material('plain', { roughness: 0.18, metalness: 0.2 }));
  const gables = new Pool(gable(), material('roof', { roughness: 0.85 })), hips = new Pool(hip(), material('roof', { roughness: 0.85 }));
  const paving = new Pool(unit, material('paving')), grass = new Pool(unit, material('grass')), road = new Pool(unit, material('asphalt'));
  const leaf = [0, 1, 2].map(() => new Pool(crown(), material('leaf')));
  const round = new Pool((() => { const g = new THREE.CylinderGeometry(0.5, 0.5, 1, 36); g.translate(0, 0.5, 0); return g; })(), material('plain'));
  const shade = new Pool((() => { const g = new THREE.ConeGeometry(0.5, 1, 8, 1, true); g.translate(0, 0.5, 0); return g; })(), material('plain', { side: THREE.DoubleSide }));
  const [body, windows, tyres] = carParts(car);
  const paint = new Pool(body, material('plain', { roughness: 0.32, metalness: 0.25 })), panes = new Pool(windows, material('plain', { roughness: 0.1, metalness: 0.3 })), wheels = new Pool(tyres, material('plain'));
  const gaits = Array.from({ length: 8 }, (_, i) => new Pool(dress(walker(i / 8)), material('person'))), still = new Pool(dress(walker(0, 0.12)), material('person'));
  const seat = sitter(); seat.setAttribute('part', new THREE.BufferAttribute(Float32Array.from({ length: seat.attributes.position.count }, (_, i) => (seat.attributes.position.getY(i) > 1.15 ? (seat.attributes.position.getY(i) > 1.27 ? 2 : 1) : seat.attributes.position.getY(i) < 0.55 ? 3 : 0)), 1));
  const seated = new Pool(seat, material('person'));

  const tree = (x, z, s = 1, y = 0.15) => { const r = 2.5 * s * rnd(0.85, 1.15); round.add(x, y, z, 0.32 * s, 2.6 * s, 0.32 * s, '#5a4636'); pick(leaf).add(x, y + 1.7 * s, z, r, r * 1.15, r, pick(LEAVES), rnd(0, 6)); };
  const auto = (x, z, angle, color = pick(CARS)) => { paint.add(x, 0.02, z, 1, 1, 1, color, angle); panes.add(x, 0.02, z, 1, 1, 1, '#12181f', angle); wheels.add(x, 0.02, z, 1, 1, 1, '#0e0e0f', angle); };
  const clear = (x, z, w, d) => { for (const p of [paint, panes, wheels]) p.items = p.items.filter(i => Math.abs(i[0] - x) > w || Math.abs(i[2] - z) > d); };
  const person = (x, z, angle, color, walking = true, y = 0.15) => (walking ? pick(gaits) : still).add(x, y, z, 1, rnd(0.96, 1.05), 1, color, angle);

  // One house in a terrace. "along" = the street runs along x; "out" = side the street is on.
  function house(x, z, w, d, along, out, floors, plain) {
    const H = floors * 3.3 + 0.9, color = pick(WALLS), tile = pick(TILES), X = along ? w : d, Z = along ? d : w;
    wall.add(x, 0.15, z, X, H, Z, color);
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
        trim.add(px, y - 0.12, pz, along ? ww + 0.3 : 0.14, h + 0.26, along ? 0.14 : ww + 0.3, '#f3eee2');
        glass.add(px, y, pz, along ? ww : 0.2, h, along ? 0.2 : ww, rnd() > 0.85 ? '#5c6a74' : '#1f2a33');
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
      trim.add(x + (along ? u : o), y - 0.12, z + (along ? o : u), along ? 1.45 : 0.14, 2, along ? 0.14 : 1.45, '#f3eee2');
      glass.add(x + (along ? u : o), y, z + (along ? o : u), along ? 1.15 : 0.2, 1.75, along ? 0.2 : 1.15, '#1f2a33');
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

  const special = new Set([HOTEL, STAGE, SQUARE, YARD, PARK].map(p => id(...p)));
  COLS.forEach(({ c: x, s: w }, i) => ROWS.forEach(({ c: z, s: d }, j) => {
    if (i === RIVER) return;
    if (id(i, j) === id(...PARK)) return;
    paving.add(x, 0, z, w, 0.15, d, '#bfb6a6');
    if (special.has(id(i, j))) return;
    block(x, z, w, d); lines(x, z, w, d);
  }));

  // Streets, water, bridges.
  const rx = COLS[RIVER].c, rw = COLS[RIVER].s;
  road.add(0, -0.3, 0, 1600, 0.3, 1600, '#6f6d6c');
  const water = new THREE.Mesh(new THREE.PlaneGeometry(rw, 1200).rotateX(-Math.PI / 2), material('water', { color: '#4a636b', roughness: 0.8 }));
  water.position.set(rx, 0.03, 0); water.receiveShadow = true; scene.add(water);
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
    if (rnd() > 0.45) auto(c + rnd(-0.3, 0.3) * s, z + 2.1, 0);
    if (rnd() > 0.45) auto(c + rnd(-0.3, 0.3) * s, z - 2.1, Math.PI);
    for (let k = 0; k < 7; k++) person(c + rnd(-0.48, 0.48) * s, z + pick([-1, 1]) * rnd(8.2, 9.6), pick([1, -1]) * Math.PI / 2, pick(CLOTHES));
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

  // 1 Hotel forecourt
  { const [x, z, w, d] = spot(HOTEL); const back = z - 8;
    wall.add(x, 0.15, back, w - 6, 17.5, 26, '#ece4d3'); trim.add(x, 17.4, back, w - 4.8, 0.6, 27.2, '#f5f0e4'); hips.add(x, 18, back, w - 5, 6, 27, '#5b5f66');
    for (let f = 0; f < 5; f++) for (let b = 0; b < 15; b++) { const px = x - (w - 9) / 2 + b * (w - 9) / 14, y = 1 + f * 3.4; if (f === 0 && Math.abs(b - 7) < 2) continue; trim.add(px, y - 0.15, back + 13, 1.9, 2.5, 0.2, '#fbf7ee'); glass.add(px, y, back + 13, 1.45, 2.2, 0.3, '#26323c'); if (f) trim.add(px, y - 0.3, back + 13.4, 2.1, 0.75, 0.7, '#3a3a3c'); }
    glass.add(x, 0.3, back + 13, 6, 3.2, 0.3, '#3a4650'); trim.add(x, 3.9, back + 16, 10, 0.35, 6.5, '#2f3f36'); for (const s of [-4.6, 4.6]) round.add(x + s, 0.15, back + 18.8, 0.25, 3.8, 0.25, '#c9b27c');
    trim.add(x, 0.15, back + 17.5, 2.6, 0.04, 9, '#8d2f2b');
    for (const s of [-20, -15.5, -11, 11, 15.5, 20]) { round.add(x + s, 0.15, back + 15.4, 1.5, 0.9, 1.5, '#b9a98c'); pick(leaf).add(x + s, 0.7, back + 15.4, 0.95, 1.5, 0.95, '#4f6d2b'); }
    const gz = back + 24.5; person(x + 0.2, gz, Math.PI, CLIENT); for (const [a, b] of [[-1.7, 1.7], [1.9, 1.5], [-1.8, -1.6], [1.8, -1.9]]) person(x + a, gz + b, Math.PI + a * 0.1, SUIT);
    person(x + 3.4, back + 15.6, 0.3, '#7a2e2a', false); clear(x - 2.5, z + d / 2 + 2, 9.5, 5); auto(x + 1, z + d / 2 + 2.6, 0, '#c7cacd'); auto(x - 6.5, z + d / 2 + 2.6, 0, '#e9e9e6');
    for (let k = 0; k < 9; k++) person(x + pick([-1, 1]) * rnd(8, 24), z + rnd(9, 20), rnd(0, 6), pick(CLOTHES)); }

  // 4 Open-air event
  { const [x, z, w, d] = spot(STAGE); const sz = z - d / 2 + 9;
    trim.add(x, 0.15, sz, 24, 1.2, 9, '#8c7a63'); trim.add(x, 1.35, sz - 3.6, 22, 8, 0.4, '#24303c'); glass.add(x, 2.6, sz - 3.3, 15, 5.6, 0.2, '#9fc2d6');
    trim.add(x, 9.6, sz - 0.4, 25, 0.35, 8.6, '#f4f0e6'); for (const a of [-12, 12]) for (const b of [-4, 3.6]) round.add(x + a, 0.15, sz + b, 0.35, 9.5, 0.35, '#5a5d60');
    trim.add(x + 1.2, 1.35, sz + 1.8, 0.8, 1.1, 0.5, '#e6d3ae'); person(x, sz + 1.8, 0.1, CLIENT, false, 1.35);
    for (const [a, b, y, r] of [[-9.5, 2.6, 1.35, 0.6], [9.5, 2.6, 1.35, -0.6], [-16.5, 9, 0.15, 1.4], [16.5, 15, 0.15, -1.5]]) person(x + a, sz + b, r, SUIT, false, y);
    for (let r = 0; r < 17; r++) for (let c = -13; c <= 13; c++) if (Math.abs(c) > 0 && rnd() > 0.07) { const bend = c * c * 0.018; seated.add(x + c * 1.08, 0.15, sz + 8.5 + r * 1.5 - bend, 1, 1, 1, pick(CLOTHES), Math.PI - c * 0.03); }
    for (const a of [-1, 1]) for (let k = 0; k < 6; k++) tree(x + a * (w / 2 - 3), z - d / 2 + 5 + k * 9, 1);
    for (let k = 0; k < 26; k++) person(x + rnd(-0.42, 0.42) * w, z + d / 2 - rnd(1.5, 7), rnd(0, 6), pick(CLOTHES), rnd() > 0.5); }

  // 6 Busy square: the team is hard to find on purpose
  { const [x, z, w, d] = spot(SQUARE); round.add(x + 5, 0.15, z - 3, 11, 0.55, 11, '#d6cbb6'); round.add(x + 5, 0.45, z - 3, 10, 0.3, 10, '#4f7f8c'); round.add(x + 5, 0.5, z - 3, 1.6, 2.6, 1.6, '#d6cbb6'); round.add(x + 5, 3.1, z - 3, 3.6, 0.4, 3.6, '#d6cbb6');
    for (let a = 0; a < 3; a++) for (let b = 0; b < 5; b++) { const px = x - w / 2 + 5 + a * 4.6, pz = z - d / 2 + 6 + b * 5; shade.add(px, 2.2, pz, 3.5, 0.9, 3.5, (a + b) % 2 ? '#efe6d4' : '#b5452f', 0.4); round.add(px, 0.15, pz, 0.09, 2.6, 0.09, '#6b5a48'); round.add(px + 0.5, 0.15, pz, 1, 0.75, 1, '#e8e0d0'); for (const s of [-1, 1]) if (rnd() > 0.3) seated.add(px + 0.5 + s * 0.95, 0.15, pz, 1, 1, 1, pick(CLOTHES), -s * Math.PI / 2); }
    for (let k = 0; k < 5; k++) { tree(x - w / 2 + 6 + k * 10, z + d / 2 - 3, 1.1); tree(x + w / 2 - 3, z - d / 2 + 5 + k * 10, 1.1); }
    const cx = x - 3, cz = z + 10, taken = [[cx, cz], [cx - 5, cz - 3.5], [cx + 4.4, cz + 3.4], [cx + 5.4, cz - 3], [cx - 4.6, cz + 3.8]];
    taken.forEach(([a, b], k) => person(a, b, 1.3, k ? SUIT : CLIENT));
    for (let k = 0; k < 150; k++) { const a = x + rnd(-0.46, 0.46) * w, b = z + rnd(-0.44, 0.44) * d; if (a < x - w / 2 + 17 && b < z + 2) continue; if (Math.hypot(a - x - 5, b - z + 3) < 6.4 || taken.some(t => Math.hypot(t[0] - a, t[1] - b) < 1.7)) continue; person(a, b, rnd(0, 6.28), pick(CLOTHES), rnd() > 0.25); } }

  // 5 Briefing in the yard: our four join another team
  { const [x, z, w, d] = spot(YARD); road.add(x, 0.15, z, w - 4, 0.03, d - 4, '#8a8783'); wall.add(x, 0.15, z - d / 2 + 6, w - 3, 8, 9, '#cdbfa6'); trim.add(x, 8.1, z - d / 2 + 6, w - 2, 0.5, 10, '#e2dccd');
    for (let b = 0; b < 6; b++) { const px = x - w / 2 + 6 + b * (w - 12) / 5; glass.add(px, 0.3, z - d / 2 + 10.5, 4, 3.6, 0.2, '#39454f'); glass.add(px, 5.2, z - d / 2 + 10.5, 4, 1.7, 0.2, '#1f2a33'); }
    for (const [a, c] of [[-12, '#c7cacd'], [-8.4, '#e9e9e6'], [-4.8, '#3d5a80'], [-1.2, '#e9e9e6'], [6, '#8b9096'], [9.6, '#e9e9e6'], [13.2, '#6d7f92']]) auto(x + a, z - 3, Math.PI / 2, c);
    for (const s of [-1, 1]) for (let k = 0; k < 9; k++) round.add(x + s * (w / 2 - 6), 0.15, z + 2 + k * 2.4, 0.22, 0.95, 0.22, '#4b4540');
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + 0.3; person(x + 1 + Math.sin(a) * 2.7, z + 7 + Math.cos(a) * 2.7, a + Math.PI, k % 2 ? OTHER : SUIT, false); }
    trim.add(x + 1, 0.95, z + 7, 2, 0.08, 1.3, '#e8dfca'); for (const a of [-0.8, 0.8]) trim.add(x + 1 + a, 0.15, z + 7, 0.08, 0.8, 1, '#4b4540');
    for (let k = 0; k < 4; k++) tree(x + w / 2 - 3.5, z + 1 + k * 7, 1.1); for (let k = 0; k < 9; k++) trim.add(x - 13.8 + k * 3.6, 0.18, z - 3, 0.14, 0.02, 5.6, '#e9e5da'); }

  // 2 Planning: the chosen route, only drawn in its own picture
  if (index === 1) {
    const path = [[xs[2], zs[3]], [xs[3], zs[3]], [xs[3], zs[4]], [xs[4], zs[4]], [xs[4], ROWS[4].c + 4]];
    path.slice(1).forEach(([x, z], i) => { const [a, b] = path[i]; trim.add((x + a) / 2, 0.03, (z + b) / 2, Math.abs(x - a) + 2.4, 0.05, Math.abs(z - b) + 2.4, '#050505'); });
    for (const [x, z] of [path[0], path.at(-1)]) { round.add(x, 0.04, z, 11, 0.1, 11, '#050505'); round.add(x, 0.05, z, 6, 0.12, 6, '#ffffff'); }
  }

  // 3 Transport: the car on the bridge
  const bridge = zs[5];
  for (const list of [paint, panes, wheels]) list.items = list.items.filter(([x, , z]) => !(Math.abs(x - rx) < rw / 2 + 12 && Math.abs(z - bridge) < 5));
  const lift = 1.02; for (const [x, c] of [[rx + 3, '#c7cacd'], [rx - 9, '#3d5a80']]) { paint.add(x, lift, bridge + 2.1, 1, 1, 1, c, 0); panes.add(x, lift, bridge + 2.1, 1, 1, 1, '#12181f', 0); wheels.add(x, lift, bridge + 2.1, 1, 1, 1, '#0e0e0f', 0); }
  for (let k = -4; k <= 4; k++) trim.add(rx + k * 5.4, 1.03, bridge, 2.6, 0.02, 0.16, '#e9e5da');
  for (let k = 0; k < 8; k++) person(rx + rnd(-20, 20), bridge + pick([-5, 5]), pick([1, -1]) * Math.PI / 2, pick(CLOTHES), true, 1.02);
  for (const [a, b, r] of [[-8, 34, 0.2], [9, -30, 0.1]]) { const g = [rx + a, bridge + b]; round.add(g[0], 0.03, g[1], 3.4, 0.9, 13, '#efe9dc', r); trim.add(g[0], 0.9, g[1] - 1, 2.2, 1.3, 5.5, '#8c5b3c', r); }

  const shot = views(rx, bridge)[index], keep = keepFor(shot);
  for (const p of [wall, trim, glass, gables, hips, paving, grass, road, ...leaf, round, shade, paint, panes, wheels, ...gaits, still, seated]) p.build(scene, keep);
  return { scene, shot };
}

function views(rx, bridge) {
  const [hx, hz, , hd] = spot(HOTEL), [ex, ez] = spot(STAGE), [sx, sz] = spot(SQUARE), [yx, yz] = spot(YARD), [px, pz] = spot(PARK);
  // shift moves the subject away from the side where the page puts its text
  return [
    { from: [hx + 15, 17, hz + 37], to: [hx - 0.5, 1.5, hz + 14], fov: 34, shift: [0.1, 0] },
    { from: [px + 128, 172, pz + 176], to: [px + 92, 0, pz + 46], fov: 34, shift: [-0.06, 0] },
    { from: [rx - 19, 15, bridge + 25], to: [rx + 1, 1, bridge + 1], fov: 34, shift: [0.1, 0] },
    { from: [ex + 24, 30, ez + 40], to: [ex - 1, 1, ez - 5], fov: 34, shift: [-0.08, 0] },
    { from: [yx - 10, 11.5, yz + 24], to: [yx + 1, 1, yz + 5], fov: 34, shift: [0, -0.12] },
    { from: [sx + 8, 18, sz + 34], to: [sx - 2, 0.5, sz + 8], fov: 34, shift: [0, -0.08] },
  ];
}

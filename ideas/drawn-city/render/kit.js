// Materials with procedural surface detail, and pools that collect thousands of equal parts.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const rnd = (() => { let s = 7; return (a = 0, b = 1) => { s = (s * 16807) % 2147483647; return a + (b - a) * ((s - 1) / 2147483646); }; })();
export const pick = list => list[Math.floor(rnd() * list.length)];

const NOISE = `
varying vec3 vW; varying float vPart;
float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + 1.), f.x), f.y); }
float fbm(vec2 p){ return n2(p) * .5 + n2(p * 2.3) * .3 + n2(p * 5.1) * .2; }
`;
const DETAIL = {
  plain: '',
  wall: 'diffuseColor.rgb *= .93 + .12 * fbm(vec2(vW.x + vW.z, vW.y * .5) * .6);',
  roof: 'float row = fract(vW.y * 3.4); diffuseColor.rgb *= (.74 + .36 * fbm(vW.xz * 1.7)) * mix(.68, 1.06, smoothstep(0., .4, row)) * (.9 + .2 * h2(floor(vec2((vW.x + vW.z) * 3., vW.y * 3.4))));',
  asphalt: 'diffuseColor.rgb *= .8 + .26 * fbm(vW.xz * .23) + .1 * n2(vW.xz * 9.) + .16 * (h2(floor(vW.xz * 38.)) - .4) * smoothstep(60., 12., distance(cameraPosition, vW)); float crack = abs(n2(vW.xz * .9) - .5 + .06 * n2(vW.xz * 7.)); diffuseColor.rgb *= 1. - .3 * (1. - smoothstep(.0, .008, crack)) * step(.62, n2(vW.xz * .12 + 4.));',
  paving: 'vec2 g = abs(fract(vW.xz / 1.2) - .5); diffuseColor.rgb *= (.86 + .2 * h2(floor(vW.xz / 1.2))) * (.92 + .14 * fbm(vW.xz * .3)) * (max(g.x, g.y) > .475 ? .74 : 1.);',
  grass: 'diffuseColor.rgb *= .62 + .5 * fbm(vW.xz * .5) + .26 * n2(vW.xz * 7.);',
  leaf: 'diffuseColor.rgb *= .55 + .75 * n2(vW.xz * 3.1 + vW.y * 2.7) * n2(vW.zx * 6.3 - vW.y * 4.) * 1.7;',
  foliage: 'diffuseColor.rgb *= .62 + .75 * h2(floor(vW.xz * 6.) + floor(vW.y * 6.)); diffuseColor.r *= .9 + .35 * n2(vW.xz * .35);',
  lawn: 'diffuseColor.rgb *= (.8 + .2 * step(.5, fract(vW.x / 2.4))) * (.72 + .4 * fbm(vW.xz * .8) + .2 * n2(vW.xz * 11.));',
  gravel: 'diffuseColor.rgb *= .72 + .3 * h2(floor(vW.xz * 16.)) + .16 * fbm(vW.xz * .7);',
  water: 'diffuseColor.rgb *= .85 + .3 * fbm(vW.xz * vec2(.5, .14)) + .1 * n2(vW.xz * vec2(3., 1.2));',
  person: 'if (vPart > 2.5) diffuseColor.rgb = vec3(.022, .024, .03); else if (vPart > 1.5) diffuseColor.rgb = vec3(.05, .032, .02) * (.6 + 1.6 * h2(floor(vW.xz / 1.4))); else if (vPart > .5) diffuseColor.rgb = vec3(.62, .4, .29);',
};
export function material(detail, options = {}) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0, ...options });
  m.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>
      varying vec3 vW; varying float vPart;
      #ifdef PARTS
      attribute float part;
      #endif`).replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wp = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
      wp = instanceMatrix * wp;
      #endif
      vW = (modelMatrix * wp).xyz;
      #ifdef PARTS
      vPart = part;
      #else
      vPart = 0.;
      #endif`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\n${NOISE}`).replace('#include <color_fragment>', `#include <color_fragment>\n${DETAIL[detail]}`);
  };
  if (detail === 'person') m.defines = { ...m.defines, PARTS: 1 };
  m.customProgramCacheKey = () => detail;
  return m;
}

const place = new THREE.Object3D();
export class Pool {
  constructor(geometry, mat) { Object.assign(this, { geometry, mat, items: [] }); }
  add(x, y, z, sx, sy, sz, color, angle = 0) { this.items.push([x, y, z, sx, sy, sz, color, angle]); }
  // keep(x, z, reach) drops everything the camera cannot see, including shadows falling into view.
  build(scene, keep) {
    this.items = this.items.filter(([x, , z, sx, , sz]) => sx + sz > 300 || keep(x, z, Math.hypot(sx, sz) / 2));
    if (!this.items.length) return;
    const mesh = new THREE.InstancedMesh(this.geometry, this.mat, this.items.length);
    this.items.forEach(([x, y, z, sx, sy, sz, color, angle], i) => {
      place.position.set(x, y, z); place.scale.set(sx, sy, sz); place.rotation.set(0, angle, 0); place.updateMatrix();
      mesh.setMatrixAt(i, place.matrix); mesh.setColorAt(i, new THREE.Color(color));
    });
    mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
    scene.add(mesh);
  }
}

export const box = () => { const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0); return g; };
// Gable roof, ridge along x; hip roof as a pyramid.
export const gable = () => {
  const s = new THREE.Shape([[-0.5, 0], [0.5, 0], [0, 1]].map(p => new THREE.Vector2(...p)));
  const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); g.rotateY(Math.PI / 2); return g;
};
export const hip = () => { const g = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1); g.rotateY(Math.PI / 4); g.translate(0, 0.5, 0); const f = g.toNonIndexed(); f.computeVertexNormals(); return f; };
export const crown = () => {
  const parts = [];
  for (let i = 0; i < 64; i++) {
    const g = new THREE.IcosahedronGeometry(rnd(0.13, 0.22), 1), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const w = 1 + 0.2 * Math.sin(p.getX(k) * 31 + p.getY(k) * 47 + p.getZ(k) * 23); p.setXYZ(k, p.getX(k) * w, p.getY(k) * w, p.getZ(k) * w); }
    const a = i * 2.4, r = 0.78 * Math.sqrt((i + 0.3) / 64) * rnd(0.85, 1.12);
    g.translate(Math.cos(a) * r, 0.72 - r * r * 0.95 + rnd(-0.16, 0.12), Math.sin(a) * r);
    parts.push(g);
  }
  const g = mergeGeometries(parts); g.computeVertexNormals(); return g;
};
// Marks which part of a figure is suit, skin, hair or trousers.
export function dress(g) {
  const p = g.attributes.position, part = new Float32Array(p.count);
  for (let i = 0; i < p.count; i += 3) {
    let y = 0, z = 0; for (let k = 0; k < 3; k++) { y += p.getY(i + k) / 3; z += p.getZ(i + k) / 3; }
    const v = y > 1.57 ? (y > 1.72 || z < -0.02 ? 2 : 1) : y < 0.84 ? 3 : 0;
    part.fill(v, i, i + 3);
  }
  g.setAttribute('part', new THREE.BufferAttribute(part, 1));
  return g;
}
export function carParts(car) {
  const keys = [new THREE.Material(), new THREE.Material(), new THREE.Material()], sample = car(...keys);
  sample.updateMatrixWorld(true);
  return keys.map(k => mergeGeometries(sample.children.filter(c => c.material === k).map(c => { const g = c.geometry.clone().applyMatrix4(c.matrixWorld); return g.index ? g.toNonIndexed() : g; })));
}

export function foliage(count = 3800, box = false) {
  const p = new Float32Array(count * 18), n = new Float32Array(count * 18), a = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3(), out = new THREE.Vector3();
  const blobs = Array.from({ length: 13 }, (_, i) => { const w = i * 2.4, r = 0.6 * Math.sqrt((i + 0.2) / 13); return [Math.cos(w) * r, 0.55 + (0.36 - r * r) * rnd(0.7, 1.2), Math.sin(w) * r, rnd(0.27, 0.4)]; });
  for (let i = 0; i < count; i++) {
    out.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize();
    if (box) { const m = Math.max(Math.abs(out.x), Math.abs(out.y), Math.abs(out.z)); a.copy(out).multiplyScalar(0.5 / m * rnd(0.93, 1.03)); a.y += 0.5; }
    else { const b = blobs[i % 13]; a.copy(out).multiplyScalar(b[3] * rnd(0.72, 1.06)).add(new THREE.Vector3(b[0], b[1], b[2])); }
    const s = box ? 0.028 : rnd(0.035, 0.06);
    u.set(rnd(-1, 1), rnd(-0.5, 0.5), rnd(-1, 1)).normalize().multiplyScalar(s); v.set(rnd(-1, 1), rnd(-0.5, 0.5), rnd(-1, 1)).cross(u).normalize().multiplyScalar(s * 0.7);
    const c = [[-1, 0], [0, -1], [1, 0], [-1, 0], [1, 0], [0, 1]];
    const nx = out.x + rnd(-0.35, 0.35), ny = out.y + 0.35 + rnd(-0.35, 0.35), nz = out.z + rnd(-0.35, 0.35), l = Math.hypot(nx, ny, nz) || 1;
    c.forEach(([f, g], k) => { const o = i * 18 + k * 3; p[o] = a.x + u.x * f + v.x * g; p[o + 1] = a.y + u.y * f + v.y * g; p[o + 2] = a.z + u.z * f + v.z * g; n[o] = nx / l; n[o + 1] = ny / l; n[o + 2] = nz / l; });
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); return g;
}
export function leaves() {
  const m = material('foliage', { side: THREE.DoubleSide, roughness: 0.8 }), base = m.onBeforeCompile;
  // Both sides of a leaf use the normal of the crown, otherwise the tree looks like confetti.
  m.onBeforeCompile = s => { base(s); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); };
  return m;
}

export function water(colour, scale) {
  const m = material('water', { roughness: 0.06, metalness: 0 }), base = m.onBeforeCompile;
  m.onBeforeCompile = s => { base(s); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', `
    vec2 q = vW.xz * ${scale.toFixed(2)}; float e = .12; float h0 = fbm(q * vec2(1.6, .8)) + .5 * fbm(q * 3.7 + 9.);
    float hx = fbm((q + vec2(e, 0.)) * vec2(1.6, .8)) + .5 * fbm((q + vec2(e, 0.)) * 3.7 + 9.), hz = fbm((q + vec2(0., e)) * vec2(1.6, .8)) + .5 * fbm((q + vec2(0., e)) * 3.7 + 9.);
    normal = normalize((viewMatrix * vec4(normalize(vec3((h0 - hx) * .5, 1., (h0 - hz) * .5)), 0.)).xyz);`); };
  m.customProgramCacheKey = () => 'water' + scale;
  return m;
}

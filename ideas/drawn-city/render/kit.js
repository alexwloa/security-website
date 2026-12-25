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
  asphalt: 'diffuseColor.rgb *= .8 + .26 * fbm(vW.xz * .23) + .14 * n2(vW.xz * 9.);',
  paving: 'vec2 g = abs(fract(vW.xz / 1.2) - .5); diffuseColor.rgb *= (.86 + .2 * h2(floor(vW.xz / 1.2))) * (.92 + .14 * fbm(vW.xz * .3)) * (max(g.x, g.y) > .475 ? .74 : 1.);',
  grass: 'diffuseColor.rgb *= .62 + .5 * fbm(vW.xz * .5) + .26 * n2(vW.xz * 7.);',
  leaf: 'diffuseColor.rgb *= .55 + .75 * n2(vW.xz * 3.1 + vW.y * 2.7) * n2(vW.zx * 6.3 - vW.y * 4.) * 1.7;',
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

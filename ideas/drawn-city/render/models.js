// Building blocks of the model city. All sizes in metres.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);

function limb(a, b, r1, r2) {
  const d = b.clone().sub(a);
  const g = new THREE.CylinderGeometry(r2, r1, d.length(), 10, 1);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize()));
  g.translate(...a.clone().add(b).multiplyScalar(0.5).toArray());
  const joint = new THREE.SphereGeometry(r2, 10, 8);
  joint.translate(...b.toArray());
  return [g, joint];
}

const flat = list => mergeGeometries(list.flat(Infinity).map(g => (g.index ? g.toNonIndexed() : g)));

const jacket = () => {
  const g = new THREE.LatheGeometry([[0.2, 0.8], [0.212, 0.84], [0.205, 0.98], [0.196, 1.1], [0.222, 1.3], [0.222, 1.38], [0.18, 1.45], [0.07, 1.5], [0.055, 1.56]].map(p => new THREE.Vector2(...p)), 20);
  g.scale(1, 1, 0.6);
  return g;
};
const head = y => {
  const g = new THREE.SphereGeometry(0.1, 16, 12);
  g.scale(0.92, 1.22, 1.08);
  g.translate(0, y, 0.012);
  return g;
};

// phase 0..1 is one full step cycle; the figure faces +z.
export function walker(phase, stride = 1) {
  const a = phase * Math.PI * 2;
  const parts = [jacket(), head(1.68)];
  for (const side of [-1, 1]) {
    const s = Math.sin(a) * side * 0.42 * stride;
    const bend = Math.max(0, Math.cos(a) * side) * 0.75 * stride;
    const hip = V(side * 0.09, 0.88, 0);
    const knee = V(side * 0.092, 0.88 - 0.42 * Math.cos(s), 0.42 * Math.sin(s));
    const shin = s - bend;
    const ankle = V(side * 0.092, knee.y - 0.41 * Math.cos(shin), knee.z + 0.41 * Math.sin(shin));
    parts.push(limb(hip, knee, 0.088, 0.066), limb(knee, ankle, 0.066, 0.05));
    const shoe = new THREE.SphereGeometry(0.06, 10, 8);
    shoe.scale(0.8, 0.7, 2);
    shoe.translate(ankle.x, ankle.y - 0.012, ankle.z + 0.055);
    parts.push(shoe);
    const w = -s * 0.8;
    const shoulder = V(side * 0.215, 1.39, 0);
    const elbow = V(side * 0.262, 1.39 - 0.29 * Math.cos(w), 0.29 * Math.sin(w));
    const wrist = V(side * 0.25, elbow.y - 0.27 * Math.cos(w + 0.25), elbow.z + 0.27 * Math.sin(w + 0.25));
    parts.push(limb(shoulder, elbow, 0.066, 0.052), limb(elbow, wrist, 0.052, 0.042));
  }
  return flat(parts);
}

export function sitter() {
  const body = jacket();
  body.translate(0, -0.42, 0);
  const parts = [body, head(1.26)];
  for (const side of [-1, 1]) {
    parts.push(limb(V(side * 0.1, 0.48, 0), V(side * 0.11, 0.48, 0.42), 0.085, 0.066), limb(V(side * 0.11, 0.48, 0.42), V(side * 0.11, 0.06, 0.44), 0.066, 0.05));
    parts.push(limb(V(side * 0.215, 0.97, 0), V(side * 0.25, 0.7, 0.06), 0.066, 0.052), limb(V(side * 0.25, 0.7, 0.06), V(side * 0.12, 0.6, 0.3), 0.052, 0.042));
  }
  const seat = new THREE.BoxGeometry(0.46, 0.05, 0.46);
  seat.translate(0, 0.4, 0.05);
  const back = new THREE.BoxGeometry(0.46, 0.5, 0.05);
  back.translate(0, 0.68, -0.2);
  return flat([parts, seat, back]);
}

function profile(points, width, bevel) {
  const shape = new THREE.Shape();
  shape.moveTo(...points[0]);
  shape.splineThru(points.slice(1).map(p => new THREE.Vector2(...p)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: width - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 5, curveSegments: 40 });
  g.translate(0, 0, -(width - 2 * bevel) / 2);
  return g;
}

// Saloon car facing +x, 4.9 m long.
export function car(paint, glass, tyre) {
  const group = new THREE.Group();
  const add = (g, m, x = 0, y = 0, z = 0) => { const mesh = new THREE.Mesh(g, m); mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; group.add(mesh); return mesh; };
  add(profile([[-2.42, 0.34], [-2.46, 0.62], [-2.36, 0.92], [-1.7, 0.98], [0, 0.96], [1.1, 0.94], [2.1, 0.8], [2.42, 0.6], [2.4, 0.34], [1.5, 0.27], [-1.5, 0.27], [-2.42, 0.34]], 1.86, 0.12), paint);
  add(profile([[-1.95, 0.9], [-1.25, 1.33], [-0.4, 1.45], [0.35, 1.4], [1.3, 0.9], [0, 0.86], [-1.95, 0.9]], 1.6, 0.16), glass);
  add(profile([[-1.28, 1.34], [-0.4, 1.49], [0.36, 1.43], [0.4, 1.37], [-0.4, 1.4], [-1.28, 1.28]], 1.56, 0.03), paint);
  for (const z of [-0.74, 0.74]) add(profile([[-0.52, 0.92], [-0.6, 1.4], [-0.5, 1.4], [-0.4, 0.92]], 0.1, 0.02), paint, 0, 0, z);
  for (const x of [-1.45, 1.5]) for (const z of [-0.84, 0.84]) {
    const wheel = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 32);
    wheel.rotateX(Math.PI / 2);
    add(wheel, tyre, x, 0.34, z);
    const rim = new THREE.CylinderGeometry(0.2, 0.2, 0.26, 24);
    rim.rotateX(Math.PI / 2);
    add(rim, paint, x, 0.34, z);
  }
  return group;
}

// Collects boxes so the whole city is a handful of draw calls.
export class Boxes {
  constructor() { this.items = []; }
  add(x, y, z, w, h, d) { this.items.push([x, y + h / 2, z, w, h, d]); }
  mesh(material) {
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), material, this.items.length);
    const m = new THREE.Matrix4();
    this.items.forEach(([x, y, z, w, h, d], i) => mesh.setMatrixAt(i, m.makeScale(w, h, d).setPosition(x, y, z)));
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    return mesh;
  }
}

// A dark core with light floors and piers in front of it gives windows real depth.
export function building(light, dark, x, z, w, d, h, style, base = 0.15) {
  const floor = 3.4;
  const n = Math.max(2, Math.round(h / floor));
  const H = n * floor;
  dark.add(x, base, z, w - 0.9, H, d - 0.9);
  if (style === 0) {
    for (let i = 0; i <= n; i++) light.add(x, base + i * floor - (i ? 0.6 : 0), z, w, i ? 1.2 : 0.6, d);
    const bay = 3.2;
    for (const [len, along] of [[w, true], [d, false]]) {
      const c = Math.round(len / bay);
      for (let i = 0; i <= c; i++) for (const s of [-1, 1]) {
        const p = -len / 2 + (i * len) / c;
        const t = Math.max(-len / 2 + 0.45, Math.min(len / 2 - 0.45, p));
        if (along) light.add(x + t, base, z + s * (d / 2 - 0.3), 0.9, H, 0.6);
        else light.add(x + s * (w / 2 - 0.3), base, z + t, 0.6, H, 0.9);
      }
    }
  } else if (style === 1) {
    for (let i = 0; i <= n; i++) light.add(x, base + i * floor - (i ? 0.45 : 0), z, w + 0.3, i ? 0.9 : 0.4, d + 0.3);
  } else {
    light.add(x, base + H - 0.8, z, w, 1.3, d);
    light.add(x, base, z, w, 0.5, d);
    for (const [len, along] of [[w, true], [d, false]]) {
      const c = Math.round(len / 1.5);
      for (let i = 0; i <= c; i++) for (const s of [-1, 1]) {
        const p = Math.max(-len / 2 + 0.2, Math.min(len / 2 - 0.2, -len / 2 + (i * len) / c));
        if (along) light.add(x + p, base, z + s * (d / 2 - 0.3), 0.4, H, 0.6);
        else light.add(x + s * (w / 2 - 0.3), base, z + p, 0.6, H, 0.4);
      }
    }
  }
  light.add(x, base + H + 0.4, z, w - 1.4, 0.3, d - 1.4);
  light.add(x + w * 0.16, base + H + 0.6, z - d * 0.12, w * 0.3, 2.2, d * 0.28);
  return H;
}

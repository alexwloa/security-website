// A long black saloon, 5.3 m, facing +x. The body is one smooth lofted surface; seams, windows, lamps and
// grille are drawn in the shader from the position on the car, so they stay crisp at any distance.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const curve = (...points) => {
  const p = points.map(([x, y]) => ({ x, y }));
  const slope = p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)]; return (b.y - a.y) / (b.x - a.x); });
  return x => {
    let i = 0; while (i < p.length - 2 && x > p[i + 1].x) i++;
    const a = p[i], b = p[i + 1], h = b.x - a.x, t = Math.min(1, Math.max(0, (x - a.x) / h)), u = 1 - t;
    return a.y * (1 + 2 * t) * u * u + slope[i] * h * t * u * u + b.y * t * t * (3 - 2 * t) - slope[i + 1] * h * t * t * u;
  };
};
const REAR = -2.76, NOSE = 2.52;
const width = curve([REAR, 0.74], [-2.71, 0.83], [-2.55, 0.9], [-2.1, 0.945], [-1, 0.955], [0, 0.95], [1, 0.955], [1.7, 0.95], [2.05, 0.935], [2.3, 0.885], [2.44, 0.8], [NOSE, 0.68]);
const shoulder = curve([REAR, 0.84], [-2.66, 0.94], [-2.2, 0.97], [-1, 0.95], [0, 0.93], [1, 0.905], [1.6, 0.88], [2.1, 0.83], [2.4, 0.765], [NOSE, 0.7]);
const middle = curve([REAR, 0.88], [-2.68, 1.03], [-2.4, 1.075], [-1.9, 1.09], [-1, 1.05], [0, 1.0], [0.9, 1.02], [1.3, 1.005], [1.8, 0.97], [2.2, 0.925], [2.42, 0.865], [NOSE, 0.775]);
const floor = curve([REAR, 0.4], [-2.6, 0.3], [-1.6, 0.23], [0, 0.2], [1.6, 0.2], [2.35, 0.2], [NOSE, 0.27]);
const roof = curve([-2.42, 1.0], [-2.1, 1.09], [-1.55, 1.33], [-1.15, 1.44], [-0.6, 1.495], [-0.1, 1.5], [0.2, 1.47], [0.4, 1.41], [0.75, 1.23], [1.2, 0.985]);
const belt = curve([-2.42, 0.6], [-2.0, 0.76], [-1.4, 0.84], [-0.4, 0.86], [0.4, 0.85], [0.9, 0.81], [1.2, 0.72]);
const crown = curve([-2.42, 0.5], [-2.0, 0.55], [-1.4, 0.585], [-0.4, 0.62], [0.3, 0.61], [0.8, 0.64], [1.2, 0.66]);

function loft(from, to, section, stations, around, capped) {
  const position = [], index = [], ring = 2 * around + 1;
  for (let i = 0; i <= stations; i++) {
    const t = i / stations, x = from + (to - from) * (t - Math.sin(2 * Math.PI * t) / (2 * Math.PI) * 0.86);
    const half = new THREE.CatmullRomCurve3(section(x).map(([z, y]) => new THREE.Vector3(0, y, z)), false, 'centripetal').getPoints(around);
    for (let k = -around; k <= around; k++) { const p = half[around - Math.abs(k)]; position.push(x, p.y, Math.sign(k) * p.z); }
  }
  for (let i = 0; i < stations; i++) for (let k = 0; k < ring - 1; k++) { const a = i * ring + k, b = a + ring; index.push(a, a + 1, b, b, a + 1, b + 1); }
  if (capped) for (const [row, flip] of [[0, false], [stations, true]]) {
    const start = row * ring, c = position.length / 3, x = position[start * 3];
    let y = 0; for (let k = 0; k < ring; k++) y += position[(start + k) * 3 + 1] / ring;
    const first = position.length / 3; position.push(x, y, 0);
    for (let k = 0; k < ring; k++) position.push(position[(start + k) * 3], position[(start + k) * 3 + 1], position[(start + k) * 3 + 2]);
    for (let k = 0; k < ring; k++) { const a = first + 1 + k, b = first + 1 + (k + 1) % ring; index.push(...(flip ? [c, b, a] : [c, a, b])); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3)); g.setIndex(index); g.computeVertexNormals();
  return g;
}
const body = () => loft(REAR, NOSE, x => {
  const w = width(x), s = shoulder(x), m = middle(x), f = floor(x), h = s - f;
  return [[0, m], [w * 0.34, m - (m - s) * 0.1], [w * 0.68, m - (m - s) * 0.42], [w * 0.9, s + 0.004], [w * 0.972, s - h * 0.09], [w * 0.992, s - h * 0.3], [w, s - h * 0.55], [w * 0.985, f + h * 0.2], [w * 0.95, f + h * 0.05], [w * 0.86, f], [w * 0.4, f]];
}, 220, 56, true);
const cabin = () => loft(-2.42, 1.2, x => {
  const b = belt(x), c = crown(x), r = roof(x), base = Math.min(0.92, r - 0.08), h = r - base;
  return [[0, r], [c * 0.5, r - h * 0.012], [c * 0.86, r - h * 0.06], [c * 1.02, r - h * 0.18], [b - (b - c) * 0.55, base + h * 0.5], [b, base]];
}, 150, 40, false);

const SHADER = `
varying vec3 vC; varying vec3 vCN;
float box2(vec2 p, vec2 c, vec2 h, float r){ vec2 d = abs(p - c) - h + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }
float seam(float d){ return 1. - smoothstep(.003, .007, abs(d)); }
`;
// k: 0 paint, 1 glass, 2 chrome, 3 black trim, 4 head lamp, 5 tail lamp, 6 plate
const PARTS = `
float k = 0.; vec3 c = vC; float az = abs(c.z); float cut = 0.;
#ifdef CABIN
  float edge = mix(.028, .05, smoothstep(.6, 1., c.x));
  // side windows
  float front = 1.02 - (c.y - .95) * 1.62, back = -1.78 + (c.y - .95) * 1.12, top = 1.385 - .1 * pow(abs(c.x + .3) / 1.2, 2.4), low = .962;
  float side = min(min(front - c.x, c.x - back) * .62, min(top - c.y, c.y - low));
  bool facing = abs(vCN.z) > .5;
  if (facing) {
    if (side > 0.) k = 1.; else if (side > -.02) k = 2.;
    if (side > 0. && (abs(c.x + .17) < .055 || abs(c.x + 1.31 - (c.y - .95) * .25) < .018)) k = 1.2;
  } else {
    float wz = mix(.56, .69, smoothstep(.2, 1.2, c.x));
    if (c.x > .28 && az < wz - .02) k = 1.;
    if (c.x < -1.22 && c.x > -2.3 && az < .5 - .02 * c.x) k = 1.;
    if (c.x < .12 && c.x > -1.05 && az < .47) k = 1.;
    if (c.x > 1.12) k = 3.;
  }
#else
  bool flank = abs(vCN.z) > .55 && abs(c.x) < 2.35;
  float arch = min(distance(c.xy, vec2(1.62, .352)), distance(c.xy, vec2(-1.58, .352)));
  if (az > .55 && arch < .385) discard;
  if (flank) {
    cut = max(cut, seam(c.x - 1.13 + .1 * pow(max(0., c.y - .5) * 2., 2.)) * step(.3, c.y));
    cut = max(cut, seam(c.x + .17) * step(.3, c.y));
    cut = max(cut, seam(c.x + 1.24 + max(0., .62 - c.y) * -.55) * step(.3, c.y));
    cut = max(cut, seam(c.y - .3) * step(-1.1, c.x) * step(c.x, 1.13));
    if (c.y < .275) k = 3.;
    if (c.y > .305 && c.y < .322 && c.x > -1.15 && c.x < 1.18) k = 2.;
  }
  if (vCN.y > .55) {
    cut = max(cut, seam(az - .7 - .03 * c.x) * step(1.15, c.x) * step(c.x, 2.25));
    cut = max(cut, seam(az - .66) * step(c.x, -2.02) * step(-2.68, c.x));
  }
  if (c.x > 1.9) {
    float g = box2(c.zy, vec2(0., .535), vec2(.43, .19), .09);
    if (c.x > 2.42 && g < 0.) { k = g > -.022 ? 2. : 3.; if (g < -.022 && fract((c.y - .36) / .075) < .2) k = 2.; if (g < -.022 && az < .008) k = 2.; }
    vec2 l = vec2(az, c.y - (.735 - .1 * (az - .62)));
    if (box2(l, vec2(.74, -.03), vec2(.19, .05), .04) < 0.) k = l.y > .002 ? 4. : 1.;
    if (c.x > 2.2 && c.y < .335 && c.y > .235 && az < .8) k = az > .5 || c.y < .3 ? 3. : k;
    if (c.x > 2.2 && c.y < .235 && c.y > .222) k = 2.;
  }
  if (c.x < -2.2) {
    float t = box2(vec2(az, c.y), vec2(.7, .815), vec2(.24, .05), .045);
    if (t < 0. && c.x < -2.36) k = 5.;
    if (c.x < -2.6 && abs(c.y - .858) < .008 && az < .48) k = 2.;
    if (c.x < -2.6 && c.y < .42 && c.y > .3) k = 3.;
    if (c.x < -2.6 && box2(vec2(az, c.y), vec2(.56, .36), vec2(.13, .03), .02) < 0.) k = 2.;
    if (c.x < -2.7 && box2(c.zy, vec2(0., .64), vec2(.26, .055), .01) < 0.) k = 6.;
  }
#endif
`;
function skin(define, paint, env) {
  const m = new THREE.MeshPhysicalMaterial({ color: paint, roughness: 0.32, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.03, side: THREE.DoubleSide });
  if (define) m.defines = { ...m.defines, CABIN: 1 };
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vC; varying vec3 vCN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvC = position; vCN = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${SHADER}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${PARTS}
        if (k > .5) diffuseColor.rgb = k < 1.1 ? vec3(.012, .015, .018) : k < 1.5 ? vec3(.0) : k < 2.5 ? vec3(.78) : k < 3.5 ? vec3(.012) : k < 4.5 ? vec3(.4, .43, .46) : k < 5.5 ? vec3(.12, .004, .006) : vec3(.78, .78, .72);
        diffuseColor.rgb *= 1. - .92 * cut;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = k < .5 ? roughness : k < 1.5 ? .03 : k < 2.5 ? .14 : k < 3.5 ? .55 : k < 5.5 ? .08 : .5;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = k < .5 ? metalness : (k > 1.5 && k < 2.5) ? 1. : k > 3.5 && k < 4.5 ? .4 : 0.;')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nif (k > 1.5 && k < 3.5) material.clearcoat = 0.; material.clearcoat *= 1. - cut; if (k > 2.5 && k < 3.5) { material.specularColor *= .15; material.specularF90 = .1; }');
  };
  m.customProgramCacheKey = () => 'limousine' + define;
  m.envMap = env ?? null;
  return m;
}

function wheelParts() {
  const tyre = new THREE.LatheGeometry([[0.262, -0.118], [0.3, -0.128], [0.338, -0.122], [0.35, -0.1], [0.352, 0], [0.35, 0.1], [0.338, 0.122], [0.3, 0.128], [0.262, 0.118]].map(p => new THREE.Vector2(...p)), 72);
  const rim = [new THREE.LatheGeometry([[0.225, -0.1], [0.24, 0.07], [0.252, 0.112], [0.264, 0.118], [0.268, 0.108]].map(p => new THREE.Vector2(...p)), 72)];
  for (let i = 0; i < 10; i++) for (const s of [-1, 1]) {
    const g = new THREE.BoxGeometry(0.21, 0.026, 0.02); g.translate(0.15, 0.092, 0); g.rotateY(s * 0.06); g.rotateY(i / 10 * Math.PI * 2 + s * 0.085); rim.push(g);
  }
  const hub = new THREE.CylinderGeometry(0.062, 0.068, 0.03, 32); hub.translate(0, 0.095, 0); rim.push(hub);
  const disc = new THREE.CylinderGeometry(0.19, 0.19, 0.02, 48); disc.translate(0, 0.03, 0);
  const flat = l => mergeGeometries(l.map(g => { const f = g.index ? g.toNonIndexed() : g; return f; }));
  return { tyre, rim: flat(rim), disc };
}
function star(radius, tube) {
  const parts = [new THREE.TorusGeometry(radius, tube, 10, 40).toNonIndexed()];
  for (let i = 0; i < 3; i++) { const g = new THREE.ConeGeometry(tube * 1.7, radius, 6); g.translate(0, radius / 2, 0); g.rotateZ(i / 3 * Math.PI * 2); parts.push(g.toNonIndexed()); }
  return mergeGeometries(parts);
}

const cache = {};
export function limousine({ paint = '#050608', env, steer = 0 } = {}) {
  const car = new THREE.Group();
  const add = (g, m, x = 0, y = 0, z = 0) => { const mesh = new THREE.Mesh(g, m); mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; car.add(mesh); return mesh; };
  Object.assign(cache, cache.body ? {} : { body: body(), cabin: cabin(), wheel: wheelParts(), badge: star(0.05, 0.005), ornament: star(0.036, 0.0035) });
  const chrome = new THREE.MeshStandardMaterial({ color: '#d5d7da', metalness: 1, roughness: 0.16, envMap: env }), alloy = new THREE.MeshStandardMaterial({ color: '#b9bcc0', metalness: 0.95, roughness: 0.28, envMap: env }), rubber = new THREE.MeshStandardMaterial({ color: '#111112', roughness: 0.85 }), dark = new THREE.MeshStandardMaterial({ color: '#060606', roughness: 0.95 });
  const painted = new THREE.MeshPhysicalMaterial({ color: paint, roughness: 0.32, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.03, envMap: env });
  const shell = add(cache.body, skin(0, paint, env)); const top = add(cache.cabin, skin(1, paint, env)); top.castShadow = shell.castShadow = true;
  add(new THREE.BoxGeometry(4.7, 0.34, 1.35), dark, -0.05, 0.42);
  for (const x of [1.62, -1.58]) for (const s of [-1, 1]) {
    const wheel = new THREE.Group(); wheel.position.set(x, 0.352, s * 0.825);
    for (const [g, m] of [[cache.wheel.tyre, rubber], [cache.wheel.rim, alloy], [cache.wheel.disc, dark]]) { const mesh = new THREE.Mesh(g, m); mesh.castShadow = mesh.receiveShadow = true; wheel.add(mesh); }
    wheel.rotation.set(s * Math.PI / 2, 0, 0); const holder = new THREE.Group(); holder.position.copy(wheel.position); wheel.position.set(0, 0, 0); holder.add(wheel); if (x > 0) holder.rotation.y = steer; car.add(holder);
    const well = new THREE.CylinderGeometry(0.395, 0.395, 0.34, 40, 1, true); well.rotateX(Math.PI / 2); const w = add(well, dark, x, 0.352, s * 0.76); w.material = dark.clone(); w.material.side = THREE.BackSide;
  }
  for (const s of [-1, 1]) {
    for (const x of [0.02, -1.12]) { const h = new THREE.CapsuleGeometry(0.013, 0.2, 6, 12); h.rotateZ(Math.PI / 2); add(h, chrome, x, 0.815, s * 0.955); }
    const mirror = new THREE.SphereGeometry(0.1, 28, 20); mirror.scale(0.72, 0.68, 1.12); add(mirror, painted, 0.86, 1.03, s * 1.0);
    const arm = new THREE.BoxGeometry(0.05, 0.025, 0.14); add(arm, dark, 0.86, 0.97, s * 0.9);
  }
  const badge = add(cache.badge, chrome, 2.5, 0.745, 0); badge.rotation.y = Math.PI / 2; badge.scale.setScalar(0.01);
  const ornament = add(cache.ornament, chrome, 2.32, 0.93, 0); ornament.rotation.y = Math.PI / 2;
  const mark = add(cache.badge, chrome, 2.535, 0.535, 0); mark.rotation.y = Math.PI / 2; mark.scale.setScalar(1.7);
  return car;
}

// Many cars in a few draw calls. list: [x, y, z, angle, colour]
export function fleet(list, env) {
  const car = limousine({ paint: '#ffffff', env }), out = new THREE.Group(), at = new THREE.Object3D(), m = new THREE.Matrix4();
  car.updateMatrixWorld(true);
  car.traverse(part => {
    if (!part.isMesh) return;
    const mesh = new THREE.InstancedMesh(part.geometry, part.material, list.length), painted = part.material.isMeshPhysicalMaterial;
    list.forEach(([x, y, z, angle, colour], i) => { at.position.set(x, y, z); at.rotation.set(0, angle, 0); at.updateMatrix(); mesh.setMatrixAt(i, m.multiplyMatrices(at.matrix, part.matrixWorld)); if (painted) mesh.setColorAt(i, new THREE.Color(colour)); });
    mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; out.add(mesh);
  });
  return out;
}

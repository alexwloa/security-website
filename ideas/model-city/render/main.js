// Renders frames and posts them to render.mjs. Light is averaged over many shadow-mapped
// directions (sun disc plus sky dome), which gives soft shadows without a path tracer.
import * as THREE from 'three';
import { createCity, view } from './scene.js';

const query = new URLSearchParams(location.search);
const [W, H] = query.get('size').split('x').map(Number);
const portrait = H > W;
const centred = query.has('centred');
const times = query.get('t').split(',').map(Number);
const SKY = +query.get('sky') || 72, SUN = +query.get('sun') || 20;

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const gl = renderer.getContext();
const info = gl.getExtension('WEBGL_debug_renderer_info');
const log = text => fetch('/log', { method: 'POST', body: text });
log('GPU ' + (info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'unknown'));
addEventListener('error', e => log('ERROR ' + e.message));
addEventListener('unhandledrejection', e => log('ERROR ' + (e.reason?.stack ?? e.reason)));

const { scene, update } = createCity();
const camera = new THREE.PerspectiveCamera(portrait ? 50 : 34, W / H, 1, 900);
const lamp = new THREE.DirectionalLight(0xffffff, 1);
lamp.castShadow = true;
lamp.shadow.mapSize.set(2048, 2048);
const bounce = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(lamp, lamp.target, bounce);

const float = { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
const shot = new THREE.WebGLRenderTarget(W, H, float);
const sum = new THREE.WebGLRenderTarget(W, H, { ...float, type: THREE.FloatType, depthBuffer: false });
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const pass = (fragmentShader, uniforms, extra) => new THREE.ShaderMaterial({ vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader, uniforms, depthTest: false, depthWrite: false, ...extra });
const add = pass('uniform sampler2D map; uniform float k; varying vec2 v; void main(){ gl_FragColor = vec4(texture2D(map, v).rgb * k, 1.); }', { map: { value: shot.texture }, k: { value: 1 / (SKY + SUN) } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
const show = pass('uniform sampler2D map; varying vec2 v; void main(){ float c = texture2D(map, v).g; c = c < .6 ? c : .6 + .4 * (1. - exp(-(c - .6) / .4)); c = mix(12.92 * c, 1.055 * pow(c, 1. / 2.4) - .055, step(.0031308, c)); gl_FragColor = vec4(vec3(c), 1.); }', { map: { value: sum.texture } });
// Averaging relies on the target keeping its content between passes.
const draw = (material, target) => { quad.material = material; renderer.setRenderTarget(target); renderer.autoClear = false; renderer.render(quad, flat); renderer.autoClear = true; };

const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
const SUN_DIR = new THREE.Vector3(-0.62, 0.78, 0.5).normalize();
const across = new THREE.Vector3().crossVectors(SUN_DIR, new THREE.Vector3(0, 1, 0)).normalize();
const up = new THREE.Vector3().crossVectors(across, SUN_DIR);

function frame(t) {
  update(t);
  const { position, target, side } = view(t);
  const half = centred ? 0 : side;
  const distance = position.distanceTo(target);
  const reach = Math.max(34, distance * 0.95);
  const centre = target.clone().lerp(position, 0.12).setY(0);
  Object.assign(lamp.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 620 });
  lamp.shadow.camera.updateProjectionMatrix();
  lamp.shadow.normalBias = reach / 1024 * 1.6;
  lamp.shadow.bias = -0.0004;
  scene.fog.near = Math.max(70, distance * 1.15);
  scene.fog.far = Math.max(300, distance * 2.3);

  const forward = target.clone().sub(position).normalize();
  const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
  const above = new THREE.Vector3().crossVectors(right, forward);
  const aperture = distance * 0.0035;
  renderer.setRenderTarget(sum); renderer.setClearColor(0x000000, 1); renderer.clear();

  const total = SKY + SUN;
  for (let i = 0; i < total; i++) {
    // Sky and sun samples alternate over the whole lens so both blur evenly.
    const n = Math.floor((i * SUN) / total), isSun = Math.floor(((i + 1) * SUN) / total) > n;
    const a = halton(i + 1, 2), b = halton(i + 1, 3) * Math.PI * 2;
    const dir = new THREE.Vector3();
    if (isSun) {
      const r = Math.sqrt(halton(n + 1, 2)) * 0.022, w = halton(n + 1, 3) * Math.PI * 2;
      dir.copy(SUN_DIR).addScaledVector(across, Math.cos(w) * r).addScaledVector(up, Math.sin(w) * r).normalize();
      lamp.intensity = 3 * total / SUN;
    } else {
      const r = Math.sqrt(a);
      dir.set(Math.cos(b) * r, Math.sqrt(1 - a * 0.97), Math.sin(b) * r).normalize();
      // Cosine-distributed directions: divide by the lambert term the shader adds for flat ground.
      lamp.intensity = 1.5 / Math.max(0.2, dir.y) * total / SKY;
    }
    lamp.position.copy(centre).addScaledVector(dir, 300);
    lamp.target.position.copy(centre);
    const lr = Math.sqrt(halton(i + 1, 5)) * aperture, lw = halton(i + 1, 7) * Math.PI * 2;
    camera.position.copy(position).addScaledVector(right, Math.cos(lw) * lr).addScaledVector(above, Math.sin(lw) * lr);
    camera.lookAt(target);
    const jx = halton(i + 1, 11) - 0.5, jy = halton(i + 1, 13) - 0.5;
    camera.setViewOffset(W, H, (portrait ? 0 : -half * W * 0.2) + jx, (portrait ? H * 0.17 : H * 0.02) + jy, W, H);
    renderer.setRenderTarget(shot);
    renderer.render(scene, camera);
    draw(add, sum);
  }
  draw(show, null);
}

for (const [i, t] of times.entries()) {
  const begin = performance.now();
  frame(t);
  const blob = await new Promise(r => renderer.domElement.toBlob(r, 'image/png'));
  await fetch(`/frame?i=${i}`, { method: 'POST', body: blob });
  if (i < 3 || i % 20 === 0) await log(`frame ${i} ${Math.round(performance.now() - begin)} ms`);
}
await fetch('/done', { method: 'POST' });

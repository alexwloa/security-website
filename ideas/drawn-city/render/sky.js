// The surroundings as seen from the car, used for reflections in paint and glass.
import * as THREE from 'three';
export function skyDome(sun) {
  return new THREE.Mesh(new THREE.SphereGeometry(900, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { sun: { value: sun } },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 sun;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
      void main(){ vec3 v = normalize(d); float up = max(v.y, 0.);
        vec3 c = mix(vec3(1.25, 1.2, 1.12), vec3(.22, .4, .78), pow(up, .5));
        vec2 q = v.xz / (up + .18) * 1.6; float cloud = smoothstep(.5, .8, n(q) * .55 + n(q * 2.1) * .28 + n(q * 4.7) * .17); c = mix(c, vec3(1.5, 1.46, 1.4), cloud * .8 * smoothstep(.02, .2, up));
        float s = max(dot(v, normalize(sun)), 0.); c += vec3(1., .75, .45) * (pow(s, 60.) * 1.2 + pow(s, 1800.) * 60.);
        gl_FragColor = vec4(c, 1.); }`,
  }));
}
export function reflection(renderer, scene, sun, at) {
  const dome = skyDome(sun), lamp = new THREE.DirectionalLight('#ffd9a8', 4.5), fill = new THREE.HemisphereLight('#a9c8f2', '#8a7a66', 1.6);
  lamp.position.copy(sun).multiplyScalar(200); scene.add(dome, lamp, fill);
  const target = new THREE.WebGLCubeRenderTarget(1024, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const eye = new THREE.CubeCamera(0.6, 1500, target); eye.position.set(at[0], 1.1, at[2]); scene.add(eye); eye.update(renderer, scene);
  scene.remove(dome, lamp, fill, eye);
  const pmrem = new THREE.PMREMGenerator(renderer), env = pmrem.fromCubemap(target.texture).texture;
  return env;
}

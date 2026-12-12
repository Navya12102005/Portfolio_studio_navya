import { BufferAttribute, BufferGeometry, Color, Points, PerspectiveCamera, Scene, ShaderMaterial, AdditiveBlending, WebGLRenderer } from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ORDER } from "./shapes.js";

gsap.registerPlugin(ScrollTrigger);

const VERT = /* glsl */ `
attribute vec3 aFrom; attribute vec3 aTo; attribute float aSeed;
uniform float uMix, uTime, uSize, uPixel, uHue, uBreak;
varying vec3 vColor; varying float vGlow;
uniform vec3 uCyan, uAmber, uWhite;
void main() {
  float delay = aSeed * 0.38;
  float t = clamp((uMix - delay) / (1.0 - 0.38), 0.0, 1.0);
  float e = t * t * (3.0 - 2.0 * t);
  vec3 p = mix(aFrom, aTo, e);
  float burst = sin(e * 3.14159265);                       // 0 at both shapes, 1 mid-flight: pieces drift apart
  vec3 dir = normalize(vec3(sin(aSeed * 91.7), cos(aSeed * 47.3), sin(aSeed * 13.1) + 0.2));
  p += dir * burst * (0.5 + aSeed) * uBreak;
  p += 0.014 * vec3(sin(uTime * 1.3 + aSeed * 40.0), cos(uTime * 1.1 + aSeed * 23.0), sin(uTime * 0.9 + aSeed * 31.0));
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * uPixel * (1.0 + burst * 0.7) * (4.2 / -mv.z);
  float k = fract(aSeed * 1.0 + uHue);                      // colours drift blue -> gold -> white as you scroll
  vColor = k < 0.5 ? uCyan : (k < 0.86 ? uAmber : uWhite);
  vGlow = 0.55 + 0.45 * burst;
}`;
const FRAG = /* glsl */ `
varying vec3 vColor; varying float vGlow;
void main() {
  vec2 c = gl_PointCoord - 0.5; float d = dot(c, c);
  if (d > 0.25) discard;
  float a = smoothstep(0.25, 0.0, d);
  gl_FragColor = vec4(vColor, a * vGlow);
}`;

export function start() {
  const cfg = JSON.parse(document.getElementById("cfg").textContent);
  const canvas = document.getElementById("gl");
  const stage = document.getElementById("stage");
  const mobile = innerWidth < 800;
  const weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 2;
  const P = cfg.particles;
  const N = P.force ?? (weak ? P.low : mobile ? P.mobile : P.desktop);

  let renderer;
  try { renderer = new WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" }); }
  catch { return; } // no WebGL: the static poster stays
  const maxDpr = mobile ? 1.25 : 1.75;
  let dpr = Math.min(devicePixelRatio, maxDpr);
  renderer.setPixelRatio(dpr);
  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 1, 0.1, 50);
  camera.position.z = 5.2;

  // geometry: position unused (shaders use aFrom/aTo) but required for a valid draw call
  const shapes = ORDER.map((fn) => fn(N));
  const geo = new BufferGeometry();
  const aFrom = new BufferAttribute(new Float32Array(shapes[0]), 3), aTo = new BufferAttribute(new Float32Array(shapes[1]), 3);
  const seed = new Float32Array(N); for (let i = 0; i < N; i++) seed[i] = Math.random();
  geo.setAttribute("position", new BufferAttribute(new Float32Array(N * 3), 3));
  geo.setAttribute("aFrom", aFrom); geo.setAttribute("aTo", aTo); geo.setAttribute("aSeed", new BufferAttribute(seed, 1));
  const col = (h) => new Color(h);
  const mat = new ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uMix: { value: 0 }, uTime: { value: 0 }, uSize: { value: mobile ? 2.6 : 2.2 }, uPixel: { value: dpr }, uHue: { value: 0 }, uBreak: { value: 1.6 }, uCyan: { value: col(cfg.colors.cyan) }, uAmber: { value: col(cfg.colors.amber) }, uWhite: { value: col(cfg.colors.white) } },
  });
  const points = new Points(geo, mat); points.frustumCulled = false;
  scene.add(points);

  // sparse dust field behind the object
  const dustN = mobile ? 160 : 420, dg = new BufferGeometry(), dp = new Float32Array(dustN * 3);
  for (let i = 0; i < dustN; i++) dp.set([(Math.random() - 0.5) * 14, (Math.random() - 0.5) * 9, -2 - Math.random() * 5], i * 3);
  dg.setAttribute("position", new BufferAttribute(dp, 3));
  const dust = new Points(dg, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uPixel: { value: dpr } }, vertexShader: "uniform float uPixel; void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_PointSize = 1.6*uPixel; }", fragmentShader: "void main(){ vec2 c=gl_PointCoord-.5; if(dot(c,c)>.25) discard; gl_FragColor=vec4(.8,.9,1.,.35); }" }));
  scene.add(dust);

  // object layout per shape: x offset, y offset, scale (desktop keeps the object right of the text; mobile puts it above)
  const layout = () => (innerWidth < 800
    ? [[0, 0.95, 0.62], [0, 0.95, 0.62], [0, 0.95, 0.62], [0, 0.95, 0.62], [0, 0.35, 0.8]]
    : [[1.65, 0, 1], [1.65, 0, 1], [1.65, 0, 1], [1.65, 0, 1], [0, 0, 1.25]]);
  let L = layout();

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); L = layout(); apply(scrollY);
  }

  // ---- scroll-driven morph --------------------------------------------------------------------
  const sections = ["hero", "tech", "bio", "ops", "contact"].map((id) => document.getElementById(id));
  let starts = [], ends = [], seg = 0, mixT = 0;
  function measure() {
    const vh = innerHeight;
    starts = []; ends = [];
    for (let i = 0; i < sections.length - 1; i++) { const top = sections[i + 1].getBoundingClientRect().top + scrollY; starts.push(top - vh * 0.9); ends.push(top - vh * 0.15); }
  }
  function setSeg(k) {
    if (k === seg) return;
    seg = k; aFrom.array.set(shapes[k]); aTo.array.set(shapes[k + 1]); aFrom.needsUpdate = aTo.needsUpdate = true;
  }
  function apply(y) {
    let k = 0, any = false;
    for (let i = 0; i < starts.length; i++) if (y >= starts[i]) { k = i; any = true; }
    const p = any ? Math.min(1, Math.max(0, (y - starts[k]) / (ends[k] - starts[k]))) : 0;
    setSeg(k); mixT = p; mat.uniforms.uMix.value = p;
    const e = p * p * (3 - 2 * p), a = L[k], b = L[k + 1];
    points.position.x = a[0] + (b[0] - a[0]) * e; points.position.y = a[1] + (b[1] - a[1]) * e;
    points.scale.setScalar(a[2] + (b[2] - a[2]) * e);
    mat.uniforms.uHue.value = (k + p) * 0.22;
  }
  measure();
  ScrollTrigger.create({ start: 0, end: "max", onUpdate: (self) => apply(self.scroll()) });
  ScrollTrigger.addEventListener("refresh", () => { measure(); apply(scrollY); });

  // kinetic big words drift horizontally with scroll; team names fly across in opposite directions
  gsap.utils.toArray(".bigword").forEach((el) => gsap.fromTo(el, { xPercent: 14 }, { xPercent: -10, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: 0.6 } }));
  gsap.utils.toArray(".fly-row").forEach((el) => { const d = Number(el.dataset.dir) || 1; gsap.fromTo(el, { x: d * innerWidth * 0.9 }, { x: -d * innerWidth * 0.5, ease: "none", scrollTrigger: { trigger: ".team", start: "top bottom", end: "bottom top", scrub: 0.8 } }); });

  // ---- render loop + adaptive quality ---------------------------------------------------------
  const motion = document.getElementById("motion");
  let paused = false, t = 0, last = performance.now(), frames = 0, acc = 0, tuned = false, visible = true;
  motion.hidden = false;
  motion.addEventListener("click", () => { paused = !paused; motion.setAttribute("aria-pressed", String(paused)); motion.querySelector(".sr").textContent = paused ? "Play animation" : "Pause animation"; });
  document.addEventListener("visibilitychange", () => { visible = !document.hidden; last = performance.now(); });

  function frame(now) {
    if (!visible) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!paused) { t += dt; points.rotation.y += dt * 0.16; dust.rotation.y += dt * 0.01; }
    mat.uniforms.uTime.value = t;
    renderer.render(scene, camera);
    if (!tuned && ++frames > 20) { // after warm-up, measure ~70 frames; if slow, drop resolution then particles
      acc += dt;
      if (frames > 90) {
        tuned = true;
        if (acc / 70 > 0.026) { dpr = 1; renderer.setPixelRatio(1); mat.uniforms.uPixel.value = 1; resize(); if (acc / 70 > 0.034) geo.setDrawRange(0, Math.floor(N * 0.5)); }
      }
    }
  }
  renderer.setAnimationLoop(frame);
  addEventListener("resize", () => { resize(); ScrollTrigger.refresh(); });
  resize(); measure(); apply(scrollY);
  stage.classList.add("ready");
  window.__navya = { N, get seg() { return seg; }, get mix() { return mixT; } }; // handy for testing
}

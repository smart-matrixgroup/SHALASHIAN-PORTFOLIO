/* Hero 3D: polished-silver orbit rings and floating chrome "phoenix-tail" diamonds,
   echoing the circle around the Matrix emblem. Transparent canvas on a white page. */
import * as THREE from 'three';

const canvas = document.getElementById('chrome');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { canvas.remove(); throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0xffffff, 0);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
camera.position.set(0, 0, 12);

/* ---- studio environment: dark horizon + bright softboxes = crisp chrome bands ---- */
function studioEnv() {
  const env = new THREE.Scene();
  const geo = new THREE.SphereGeometry(20, 64, 32);
  const cols = [], pos = geo.attributes.position, c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 20;                       // -1..1
    if (y > 0.25) c.setRGB(0.95, 0.96, 0.98);         // bright sky
    else if (y > -0.05) c.setRGB(0.08, 0.09, 0.11);   // dark horizon band
    else c.setRGB(0.45, 0.47, 0.5);                   // grey floor
    cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  env.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const box = (w, h, x, y, z, ry, k = 3) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  box(10, 2, 0, 8, 12); box(3, 12, -14, 2, 4); box(3, 12, 14, 2, -4); box(8, 1.2, 0, -2, -16, 0, 2);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(env, 0.02).texture; pm.dispose();
  return tex;
}
scene.environment = studioEnv();

const chrome = new THREE.MeshPhysicalMaterial({ color: 0xe9edf2, metalness: 1, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.06 });
const satin  = new THREE.MeshPhysicalMaterial({ color: 0xc9cfd8, metalness: 1, roughness: 0.32 });
const ink    = new THREE.MeshPhysicalMaterial({ color: 0x1a1d22, metalness: 0.9, roughness: 0.2, clearcoat: 1 });

const rig = new THREE.Group(); scene.add(rig);

// main halo ring (the emblem circle)
const halo = new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.055, 48, 320), chrome);
rig.add(halo);
// thin inner hairline
const hair = new THREE.Mesh(new THREE.TorusGeometry(2.95, 0.012, 16, 320), satin);
rig.add(hair);
// tilted orbit ring
const orbit = new THREE.Group(); rig.add(orbit);
const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(3.45, 0.022, 24, 320), chrome);
orbit.add(orbitRing);
orbit.rotation.set(1.18, 0.22, 0.3);
// beads travelling the orbit
const beads = [0, 2.1, 4.2].map((ph, i) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(i === 0 ? 0.13 : 0.08, 48, 48), i === 1 ? ink : chrome);
  orbit.add(m); return { m, ph };
});

// floating diamonds (from the phoenix tail)
const diamonds = [];
const dGeo = new THREE.OctahedronGeometry(1, 0);
[[-2.2, 3.1, 0.6, .22], [3.6, -1.6, 0.8, .2], [2.9, 2.7, -1, .14], [-2.7, -2.6, -0.5, .17], [-3.6, -0.9, -1.5, .1]].forEach(([x, y, z, s], i) => {
  const m = new THREE.Mesh(dGeo, i % 3 === 1 ? ink : chrome);
  m.scale.set(s, s * 1.5, s); m.position.set(x, y, z);
  m.userData = { y, sp: 0.4 + Math.random() * 0.4, ph: Math.random() * 6 };
  rig.add(m); diamonds.push(m);
});

/* ---- size ---- */
const isMobile = () => innerWidth < 960;
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  // fit the halo to the arch portrait: halo diameter ≈ 1.12 × arch height
  const arch = document.getElementById('arch');
  const pxPerUnit = h / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z);
  fit = arch ? (arch.offsetHeight * 0.56) / (2.75 * pxPerUnit) : 1;
}
let fit = 1;
new ResizeObserver(resize).observe(canvas);
resize();

/* ---- interaction / visibility ---- */
const m = { x: 0, y: 0, tx: 0, ty: 0 };
addEventListener('pointermove', e => { m.tx = e.clientX / innerWidth - .5; m.ty = e.clientY / innerHeight - .5; });
let visible = true;
new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(canvas);

/* ---- intro ---- */
const intro = { k: 0 };
function play() {
  if (window.gsap && !reduce) {
    gsap.to(intro, { k: 1, duration: 2.6, ease: 'expo.out' });
  } else intro.k = 1;
}
if (window.__introPlayed || !document.getElementById('loader')) play();
else addEventListener('portfolio:intro', play, { once: true });

/* ---- loop ---- */
const clock = new THREE.Clock();
(function frame() {
  requestAnimationFrame(frame);
  if (!visible) return;
  const t = clock.getElapsedTime(), sp = reduce ? 0 : 1, k = intro.k;
  m.x += (m.tx - m.x) * .05; m.y += (m.ty - m.y) * .05;

  rig.rotation.y = m.x * 0.5 + (1 - k) * -1.6;
  rig.rotation.x = m.y * 0.35 + (1 - k) * 0.6;
  const sc = fit * (0.6 + 0.4 * k);
  rig.scale.setScalar(sc);
  halo.rotation.set(0.12 + Math.sin(t * .3) * .05 * sp, -0.18 + Math.cos(t * .25) * .05 * sp, 0);
  hair.rotation.set(-0.1, 0.25 + t * .05 * sp, 0);
  orbit.rotation.z = 0.3 + t * 0.12 * sp;
  beads.forEach((b, i) => { const a = t * (0.5 + i * .12) * sp + b.ph; b.m.position.set(Math.cos(a) * 3.45, Math.sin(a) * 3.45, 0); });
  diamonds.forEach(d => {
    d.rotation.y = t * d.userData.sp * sp; d.rotation.z = Math.sin(t * .4 + d.userData.ph) * .3;
    d.position.y = d.userData.y + Math.sin(t * d.userData.sp + d.userData.ph) * .18 * sp;
  });
  renderer.render(scene, camera);
})();

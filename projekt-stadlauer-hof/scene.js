import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { FLOORS, UNITS, unitAt } from './data.js';

/* ------------------------------------------------------------------ */
/* Hilfen                                                              */
/* ------------------------------------------------------------------ */
function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = rng(1220);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
const angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

const HW = 12, HD = 7;          // halbe Breite / Tiefe
const TOP = 16.85;              // Oberkante Fassade unter Gesims
const R = 0.35;                 // Vorsprung Mittelrisalit
const RIS = 5.15;               // halbe Breite Mittelrisalit
const AX = [-10.3, -6.87, -3.44, 0, 3.44, 6.87, 10.3];
const SIDE_AX = [-4.2, 0, 4.2];

const SIDES = {
  front: { rot: 0, n: [0, 1], d: HD },
  back: { rot: Math.PI, n: [0, -1], d: HD },
  right: { rot: Math.PI / 2, n: [1, 0], d: HW },
  left: { rot: -Math.PI / 2, n: [-1, 0], d: HW },
};
const SM = {};
for (const k in SIDES) {
  const s = SIDES[k];
  SM[k] = new THREE.Matrix4().makeTranslation(s.n[0] * s.d, 0, s.n[1] * s.d)
    .multiply(new THREE.Matrix4().makeRotationY(s.rot));
}

/* ------------------------------------------------------------------ */
export function createScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const DPR = Math.min(window.devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(DPR);
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const fogCol = new THREE.Color('#1a1a28');
  scene.fog = new THREE.FogExp2(fogCol, 0.0075);

  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.22;

  const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.3, 900);

  /* ---------- Himmel ---------- */
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(500, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {},
      vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);} `,
      fragmentShader: `varying vec3 vP;
        void main(){
          float h = vP.y;
          vec3 top = vec3(0.025,0.035,0.08);
          vec3 mid = vec3(0.13,0.12,0.24);
          vec3 hor = vec3(0.85,0.42,0.24);
          vec3 c = mix(hor, mid, smoothstep(-0.02, 0.16, h));
          c = mix(c, top, smoothstep(0.16, 0.6, h));
          float sun = pow(max(dot(normalize(vP), normalize(vec3(-0.62,0.05,0.78))),0.0), 18.0);
          c += vec3(1.0,0.55,0.25) * sun * 0.6;
          c = mix(c, vec3(0.1,0.1,0.14), smoothstep(0.0,-0.15,h));
          gl_FragColor = vec4(c,1.0);
        }`,
    })
  );
  scene.add(sky);

  // Sterne
  {
    const n = 500, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const th = rand() * Math.PI * 2, ph = 0.25 + rand() * 1.1;
      pos[i * 3] = Math.cos(th) * Math.cos(ph) * 420;
      pos[i * 3 + 1] = Math.sin(ph) * 420;
      pos[i * 3 + 2] = Math.sin(th) * Math.cos(ph) * 420;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.1, sizeAttenuation: false, transparent: true, opacity: 0.55, fog: false })));
  }

  /* ---------- Licht ---------- */
  scene.add(new THREE.HemisphereLight(0x7f8fc0, 0x2a1d14, 0.85));
  const sun = new THREE.DirectionalLight(0xffb47a, 2.1);
  sun.position.set(-48, 26, 56);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 38, bottom: -20, near: 10, far: 180 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x6f86ff, 0.9);
  rim.position.set(40, 30, -50);
  scene.add(rim);

  /* ---------- Materialien ---------- */
  const M = {
    wall: new THREE.MeshStandardMaterial({ color: '#d9b56e', roughness: 0.92 }),
    wallB: new THREE.MeshStandardMaterial({ color: '#d8cdb8', roughness: 0.95 }),
    trim: new THREE.MeshStandardMaterial({ color: '#efe6d3', roughness: 0.8 }),
    trim2: new THREE.MeshStandardMaterial({ color: '#e6d6b2', roughness: 0.85 }),
    stone: new THREE.MeshStandardMaterial({ color: '#b9a688', roughness: 0.95 }),
    groove: new THREE.MeshStandardMaterial({ color: '#6f6250', roughness: 1 }),
    frame: new THREE.MeshStandardMaterial({ color: '#f4f0e6', roughness: 0.6 }),
    dark: new THREE.MeshStandardMaterial({ color: '#23252b', roughness: 0.35, metalness: 0.75 }),
    door: new THREE.MeshStandardMaterial({ color: '#3a2618', roughness: 0.55 }),
    deck: new THREE.MeshStandardMaterial({ color: '#7a5a3c', roughness: 0.8 }),
    green: new THREE.MeshStandardMaterial({ color: '#2f4a2c', roughness: 1, flatShading: true }),
    lawn: new THREE.MeshStandardMaterial({ color: '#2c3d25', roughness: 1 }),
    trunk: new THREE.MeshStandardMaterial({ color: '#3b2c22', roughness: 1 }),
    pv: new THREE.MeshStandardMaterial({ color: '#1b2a4a', roughness: 0.2, metalness: 0.6 }),
    railGlass: new THREE.MeshStandardMaterial({ color: '#a9c4d6', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.28, depthWrite: false }),
    lamp: new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 2.6, 1.3) }),
  };

  const B = {};
  const put = (mat, g) => { (B[mat] ||= []).push(g.index ? g.toNonIndexed() : g); };
  const wbox = (w, h, d, x, y, z, mat) => put(mat, new THREE.BoxGeometry(w, h, d).translate(x, y, z));
  const fbox = (side, w, h, d, u, y, dz, mat) => put(mat, new THREE.BoxGeometry(w, h, d).translate(u, y, dz).applyMatrix4(SM[side]));
  const fgeo = (side, g, mat) => put(mat, g.applyMatrix4(SM[side]));

  /* ---------- Fenstergläser, gruppiert nach Wohnung ---------- */
  const GL = {};          // key -> [geoms]
  const COLD = [0.025, 0.03, 0.045];
  function glassColor(key) {
    if (key === 'core') return [0.9, 0.62, 0.32];
    if (key === 'common') return rand() < 0.5 ? [0.7, 0.75, 0.9] : COLD;
    const r = rand();
    if (r < 0.5) { const k = 0.9 + rand() * 0.9; return [1.05 * k, 0.62 * k, 0.28 * k]; }
    if (r < 0.56) return [0.45, 0.55, 0.9];
    return COLD;
  }
  function addGlass(key, geom, col) {
    const g = geom.index ? geom.toNonIndexed() : geom;
    const c = col || glassColor(key);
    const n = g.attributes.position.count, arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) arr.set(c, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    (GL[key] ||= []).push(g);
  }
  function slotFor(f, side, u) {
    if (side === 'front') return Math.abs(u) < 1 ? 'core' : u < 0 ? 'FL' : 'FR';
    if (side === 'back') return Math.abs(u) < 1 ? 'core' : -u < 0 ? 'BL' : 'BR';
    if (Math.abs(u) < 1) return 'core';
    const z = side === 'right' ? -u : u;
    if (side === 'right') return z > 0 ? 'FR' : 'BR';
    return z > 0 ? 'FL' : 'BL';
  }
  function keyFor(f, side, u) {
    const s = slotFor(f, side, u);
    if (s === 'core') return 'core';
    const unit = unitAt(f, s);
    return unit ? unit.id : 'common';
  }

  // ein Fenster: Glas, Kreuzstock, Faschen, Sohlbank
  function windowAt(side, u, bottom, w, h, base, key, o = {}) {
    const cy = bottom + h / 2;
    addGlass(key, new THREE.PlaneGeometry(w, h).translate(u, cy, base + 0.03).applyMatrix4(SM[side]));
    // Kreuzstock
    fbox(side, 0.07, h, 0.06, u, cy, base + 0.06, 'frame');
    fbox(side, w, 0.07, 0.06, u, bottom + h * (o.door ? 0.78 : 0.7), base + 0.06, 'frame');
    fbox(side, w + 0.04, 0.06, 0.05, u, bottom + h, base + 0.05, 'frame');
    fbox(side, 0.06, h, 0.05, u - w / 2, cy, base + 0.05, 'frame');
    fbox(side, 0.06, h, 0.05, u + w / 2, cy, base + 0.05, 'frame');
    if (o.frame !== false) {
      const fw = 0.17;
      fbox(side, fw, h + fw * 2, 0.1, u - w / 2 - fw / 2, cy, base + 0.05, 'trim');
      fbox(side, fw, h + fw * 2, 0.1, u + w / 2 + fw / 2, cy, base + 0.05, 'trim');
      fbox(side, w + fw * 2, fw, 0.1, u, bottom + h + fw / 2, base + 0.05, 'trim');
      if (!o.door) fbox(side, w + fw * 2, fw, 0.1, u, bottom - fw / 2, base + 0.05, 'trim');
    }
    if (!o.door && o.sill !== false) fbox(side, w + 0.55, 0.11, 0.26, u, bottom - 0.2, base + 0.13, 'trim');
  }

  /* ---------- Baukörper ---------- */
  wbox(HW * 2, TOP, HD * 2, 0, TOP / 2, 0, 'wall');
  fbox('front', RIS * 2, TOP, R, 0, TOP / 2, R / 2, 'wall');
  // Rückfassade heller verputzt
  fbox('back', HW * 2 - 0.02, TOP - 4, 0.02, 0, 4 + (TOP - 4) / 2, 0.01, 'wallB');

  // Sockel mit Nutung
  wbox(HW * 2 + 0.16, 4.0, HD * 2 + 0.16, 0, 2, 0, 'stone');
  fbox('front', RIS * 2 + 0.16, 4.0, R + 0.08, 0, 2, (R + 0.08) / 2, 'stone');
  for (let y = 0.55; y < 3.9; y += 0.55) {
    for (const s of ['front', 'back', 'left', 'right']) {
      const len = s === 'front' || s === 'back' ? HW * 2 + 0.2 : HD * 2 + 0.2;
      fbox(s, len, 0.05, 0.02, 0, y, 0.09, 'groove');
    }
    fbox('front', RIS * 2 + 0.2, 0.05, 0.02, 0, y, R + 0.09, 'groove');
  }
  // Gurtgesims
  wbox(HW * 2 + 0.7, 0.32, HD * 2 + 0.7, 0, 4.1, 0, 'trim');
  fbox('front', RIS * 2 + 0.7, 0.32, R + 0.35, 0, 4.1, (R + 0.35) / 2, 'trim');
  // Sohlbankgesimse
  for (let f = 1; f <= 4; f++) {
    const y = FLOORS[f].y0 + 0.62;
    wbox(HW * 2 + 0.24, 0.12, HD * 2 + 0.24, 0, y, 0, 'trim');
    fbox('front', RIS * 2 + 0.24, 0.12, R + 0.12, 0, y, (R + 0.12) / 2, 'trim');
  }
  // Fries, Hauptgesims, Zahnschnitt, Attika
  wbox(HW * 2 + 0.3, 0.36, HD * 2 + 0.3, 0, 16.67, 0, 'trim2');
  fbox('front', RIS * 2 + 0.3, 0.36, R + 0.15, 0, 16.67, (R + 0.15) / 2, 'trim2');
  wbox(HW * 2 + 0.9, 0.16, HD * 2 + 0.9, 0, 16.93, 0, 'trim');
  wbox(HW * 2 + 1.4, 0.42, HD * 2 + 1.4, 0, 17.2, 0, 'trim');
  fbox('front', RIS * 2 + 1.4, 0.42, R + 0.7, 0, 17.2, (R + 0.7) / 2, 'trim');
  for (const s of ['front', 'back']) {
    for (let u = -12.2; u <= 12.21; u += 0.4) {
      const onRis = s === 'front' && Math.abs(u) < RIS + 0.5;
      fbox(s, 0.16, 0.16, 0.24, u, 16.93, (onRis ? R : 0) + 0.33, 'trim');
    }
  }
  wbox(HW * 2, 0.4, HD * 2, 0, 17.6, 0, 'wall');

  // Giebel über dem Risalit
  {
    const tri = (b, h) => { const s = new THREE.Shape(); s.moveTo(-b / 2, 0); s.lineTo(b / 2, 0); s.lineTo(0, h); s.closePath(); return s; };
    fgeo('front', new THREE.ExtrudeGeometry(tri(11.2, 2.2), { depth: 0.55, bevelEnabled: false }).translate(0, 17.4, R - 0.1), 'trim');
    fgeo('front', new THREE.ExtrudeGeometry(tri(9.4, 1.62), { depth: 0.1, bevelEnabled: false }).translate(0, 17.62, R + 0.45), 'wall');
    fbox('front', 0.5, 0.6, 0.5, 0, 19.8, R + 0.2, 'trim');
    fbox('front', 0.35, 0.45, 0.4, -5.4, 17.85, R + 0.2, 'trim');
    fbox('front', 0.35, 0.45, 0.4, 5.4, 17.85, R + 0.2, 'trim');
    // Kartusche
    const oval = new THREE.Shape(); oval.absellipse(0, 0, 0.75, 0.48, 0, Math.PI * 2);
    fgeo('front', new THREE.ExtrudeGeometry(oval, { depth: 0.12, bevelEnabled: false }).translate(0, 18.25, R + 0.52), 'trim');
  }

  // Schriftzug im Fries
  {
    const c = document.createElement('canvas'); c.width = 2048; c.height = 72;
    const x = c.getContext('2d');
    x.fillStyle = '#e6d6b2'; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = '#7a6440'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '600 50px "Bodoni Moda", Georgia, serif';
    if ('letterSpacing' in x) x.letterSpacing = '22px';
    x.fillText('STADLAUER  ·  HOF  ·  MMXXVIII', 1024, 39);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(9.8, 0.34), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
    m.position.set(0, 16.67, HD + R + 0.155);
    scene.add(m);
  }

  /* ---------- Vorderfassade ---------- */
  const dzF = (u) => (Math.abs(u) < RIS ? R : 0);
  for (let f = 1; f <= 4; f++) {
    const F = FLOORS[f];
    for (const u of AX) {
      const base = dzF(u), key = keyFor(f, 'front', u);
      const w = 1.3;
      const door = f === 1 && u === 0;
      const bottom = door ? F.y0 + 0.45 : F.y0 + 0.82;
      const h = door ? 2.5 : f === 1 ? 2.05 : 1.92;
      windowAt('front', u, bottom, w, h, base, key, { door });
      const top = bottom + h + 0.17;
      if (f === 1) {
        const s = new THREE.Shape(); s.moveTo(-1.02, 0); s.lineTo(1.02, 0); s.lineTo(0, 0.5); s.closePath();
        fgeo('front', new THREE.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: false }).translate(u, top + 0.13, base), 'trim');
        fbox('front', 2.1, 0.13, 0.3, u, top + 0.06, base + 0.15, 'trim');
        fbox('front', 0.14, 0.34, 0.22, u - 0.88, top - 0.15, base + 0.11, 'trim');
        fbox('front', 0.14, 0.34, 0.22, u + 0.88, top - 0.15, base + 0.11, 'trim');
      } else if (f === 2) {
        fbox('front', 1.2, 0.22, 0.06, u, top + 0.11, base + 0.03, 'trim2');
        fbox('front', 2.05, 0.14, 0.3, u, top + 0.29, base + 0.15, 'trim');
      } else if (f === 3) {
        fbox('front', 0.26, 0.36, 0.14, u, top - 0.05, base + 0.07, 'trim');
        fbox('front', 0.3, 0.14, 0.1, u - 0.8, top - 0.12, base + 0.05, 'trim');
        fbox('front', 0.3, 0.14, 0.1, u + 0.8, top - 0.12, base + 0.05, 'trim');
      } else {
        fbox('front', 0.24, 0.3, 0.13, u, top - 0.02, base + 0.07, 'trim');
        fbox('front', 1.2, 0.42, 0.05, u, F.y0 + 0.3, base + 0.025, 'trim2');
      }
    }
  }
  // Pilaster am Risalit (Beletage + 2. OG)
  for (const u of [-5.0, -1.72, 1.72, 5.0]) {
    fbox('front', 0.46, 5.9, 0.15, u, 4.26 + 5.9 / 2, R + 0.075, 'trim2');
    fbox('front', 0.68, 0.3, 0.26, u, 10.3, R + 0.13, 'trim');
    fbox('front', 0.6, 0.26, 0.22, u, 4.39, R + 0.11, 'trim');
  }
  // Balkon über dem Portal
  {
    const y = 4.42, d0 = R + 0.35;
    fbox('front', 2.9, 0.2, 1.25, 0, y, d0 + 0.62, 'trim');
    for (const u of [-1.2, 0, 1.2]) fbox('front', 0.22, 0.42, 1.0, u, y - 0.3, d0 + 0.5, 'trim');
    for (let u = -1.35; u <= 1.351; u += 0.225) fbox('front', 0.08, 0.72, 0.08, u, y + 0.46, d0 + 1.15, 'trim');
    for (const z of [0.35, 0.75]) { fbox('front', 0.08, 0.72, 0.08, -1.35, y + 0.46, d0 + z, 'trim'); fbox('front', 0.08, 0.72, 0.08, 1.35, y + 0.46, d0 + z, 'trim'); }
    fbox('front', 2.86, 0.1, 0.16, 0, y + 0.87, d0 + 1.15, 'trim');
    fbox('front', 0.16, 0.1, 1.2, -1.35, y + 0.87, d0 + 0.6, 'trim');
    fbox('front', 0.16, 0.1, 1.2, 1.35, y + 0.87, d0 + 0.6, 'trim');
  }
  // EG vorne
  for (const u of AX) {
    const base = dzF(u) + 0.08;
    if (u === 0) continue;
    const key = keyFor(0, 'front', u);
    windowAt('front', u, 1.15, 1.35, 2.25, base, key, { frame: false });
    fbox('front', 0.42, 0.5, 0.18, u, 3.62, base + 0.09, 'trim');
  }
  // Portal
  {
    const base = R + 0.08;
    const arch = (r, hw, hs) => { const s = new THREE.Shape(); s.moveTo(-hw, 0); s.lineTo(-hw, hs); s.absarc(0, hs, r, Math.PI, 0, true); s.lineTo(hw, 0); s.closePath(); return s; };
    const outer = arch(1.45, 1.45, 2.3);
    const inner = arch(1.05, 1.05, 2.3);
    outer.holes.push(new THREE.Path(inner.getPoints(24).reverse()));
    fgeo('front', new THREE.ExtrudeGeometry(outer, { depth: 0.3, bevelEnabled: false, curveSegments: 24 }), 'trim');
    fgeo('front', new THREE.ShapeGeometry(arch(1.05, 1.05, 2.3), 24).translate(0, 0, -0.05 + base), 'door');
    // Oberlicht
    const fan = new THREE.Shape(); fan.moveTo(-0.95, 0); fan.absarc(0, 0, 0.95, Math.PI, 0, true); fan.closePath();
    addGlass('core', new THREE.ShapeGeometry(fan, 20).translate(0, 2.4, base + 0.0).applyMatrix4(SM.front), [2.2, 1.4, 0.65]);
    fbox('front', 2.0, 0.1, 0.1, 0, 2.38, base + 0.03, 'trim');
    for (const u of [-0.5, 0.5]) fbox('front', 0.8, 2.2, 0.06, u, 1.15, base + 0.02, 'door');
    fbox('front', 0.5, 0.62, 0.36, 0, 3.6, base + 0.2, 'trim');
    for (const u of [-1.9, 1.9]) { fbox('front', 0.22, 0.34, 0.22, u, 2.65, base + 0.25, 'lamp'); fbox('front', 0.06, 0.4, 0.3, u, 2.3, base + 0.15, 'dark'); }
    // Stufen
    fbox('front', 3.4, 0.16, 0.6, 0, 0.08, base + 0.3, 'stone');
  }

  /* ---------- Hoffassade ---------- */
  for (let f = 1; f <= 4; f++) {
    const F = FLOORS[f];
    for (const u of AX) {
      const key = keyFor(f, 'back', u);
      const door = Math.abs(Math.abs(u) - 6.87) < 0.1;
      windowAt('back', u, door ? F.y0 + 0.12 : F.y0 + 0.82, 1.3, door ? 2.55 : 1.92, 0.02, key, { door });
    }
    for (const uc of [-7.4, 7.4]) {
      const y = F.y0;
      fbox('back', 6.2, 0.2, 1.7, uc, y - 0.06, 0.85, 'trim');
      fbox('back', 6.2, 1.0, 0.03, uc, y + 0.55, 1.68, 'railGlass');
      fbox('back', 0.03, 1.0, 1.66, uc - 3.08, y + 0.55, 0.85, 'railGlass');
      fbox('back', 0.03, 1.0, 1.66, uc + 3.08, y + 0.55, 0.85, 'railGlass');
      fbox('back', 6.24, 0.05, 0.07, uc, y + 1.07, 1.68, 'dark');
    }
  }
  for (const u of AX) {
    if (u === 0) { windowAt('back', 0, 0.2, 1.6, 2.9, 0.1, 'core', { frame: false, door: true }); continue; }
    const door = Math.abs(Math.abs(u) - 6.87) < 0.1;
    windowAt('back', u, door ? 0.25 : 1.15, 1.35, door ? 2.6 : 2.2, 0.1, keyFor(0, 'back', u), { frame: false, door });
  }
  // Gärten
  for (const x of [-6.2, 6.2]) {
    wbox(10.6, 0.14, 2.6, x, 0.07, -HD - 1.3, 'deck');
    wbox(11.2, 0.04, 6.2, x, 0.02, -HD - 5.6, 'lawn');
    wbox(0.6, 1.2, 8.8, x + (x < 0 ? 5.6 : -5.6), 0.6, -HD - 4.4, 'green');
    wbox(11.2, 1.2, 0.6, x, 0.6, -HD - 8.9, 'green');
  }

  /* ---------- Seitenfassaden ---------- */
  for (const s of ['left', 'right']) {
    for (let f = 1; f <= 4; f++) {
      for (const u of SIDE_AX) windowAt(s, u, FLOORS[f].y0 + 0.82, 1.25, 1.92, 0.02, keyFor(f, s, u));
    }
    for (const u of [-4.2, 4.2]) windowAt(s, u, 1.15, 1.3, 2.2, 0.1, keyFor(0, s, u), { frame: false });
  }

  /* ---------- Dachgeschoss ---------- */
  const DG = FLOORS[5];
  {
    const y0 = DG.y0, h = DG.h, x0 = 11, z0 = 5;
    wbox(x0 * 2, 0.2, z0 * 2, 0, y0 + 0.1, 0, 'dark');
    wbox(x0 * 2 + 1.4, 0.34, z0 * 2 + 1.4, 0, y0 + h + 0.17, 0, 'dark');
    wbox(x0 * 2 + 1.44, 0.08, z0 * 2 + 1.44, 0, y0 + h + 0.38, 0, 'trim');
    const pane = (len, n, place) => {
      const pw = len / n;
      for (let i = 0; i < n; i++) {
        const c = -len / 2 + pw * (i + 0.5);
        place(c, pw);
      }
    };
    const dgKey = (x) => (x < 0 ? unitAt(5, 'DGW').id : unitAt(5, 'DGE').id);
    // vorne/hinten
    for (const sgn of [1, -1]) {
      pane(x0 * 2, 14, (c, pw) => {
        const g = new THREE.PlaneGeometry(pw - 0.08, h - 0.25).translate(c, y0 + 0.2 + (h - 0.25) / 2, 0);
        if (sgn < 0) g.rotateY(Math.PI);
        g.translate(0, 0, sgn * z0);
        const lit = rand() < 0.72;
        addGlass(dgKey(sgn > 0 ? c : -c), g, lit ? [1.2 + rand() * 0.5, 0.72 + rand() * 0.25, 0.32] : COLD);
        wbox(0.1, h, 0.14, c - pw / 2, y0 + h / 2, sgn * z0, 'dark');
      });
    }
    for (const sgn of [1, -1]) {
      pane(z0 * 2, 6, (c, pw) => {
        const g = new THREE.PlaneGeometry(pw - 0.08, h - 0.25).translate(c, y0 + 0.2 + (h - 0.25) / 2, 0);
        g.rotateY(sgn > 0 ? Math.PI / 2 : -Math.PI / 2);
        g.translate(sgn * x0, 0, 0);
        addGlass(dgKey(sgn), g, rand() < 0.6 ? [1.3, 0.8, 0.36] : COLD);
        wbox(0.14, h, 0.1, sgn * x0, y0 + h / 2, c - pw / 2, 'dark');
      });
    }
    for (const [x, z] of [[-x0, -z0], [x0, -z0], [-x0, z0], [x0, z0]]) wbox(0.2, h, 0.2, x, y0 + h / 2, z, 'dark');
    // Terrassen
    for (const sgn of [1, -1]) {
      wbox(x0 * 2 + 1.8, 0.06, 1.95, 0, y0 + 0.03, sgn * (z0 + 1.0), 'deck');
      wbox(HW * 2 - 0.1, 1.0, 0.04, 0, y0 + 0.55, sgn * (HD - 0.08), 'railGlass');
      wbox(HW * 2 - 0.1, 0.05, 0.08, 0, y0 + 1.07, sgn * (HD - 0.08), 'dark');
      for (const x of [-9.5, -3, 3, 9.5]) {
        wbox(1.6, 0.5, 0.6, x, y0 + 0.25, sgn * (HD - 0.6), 'dark');
        put('green', new THREE.IcosahedronGeometry(0.55, 0).scale(1.3, 0.8, 0.6).translate(x, y0 + 0.75, sgn * (HD - 0.6)));
      }
    }
    for (const sgn of [1, -1]) wbox(0.04, 1.0, HD * 2 - 0.1, sgn * (HW - 0.08), y0 + 0.55, 0, 'railGlass');
    // PV am Dach
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) {
      put('pv', new THREE.BoxGeometry(2.8, 0.06, 1.5).rotateX(-0.28).translate(-8 + i * 3.2, y0 + h + 0.7, -2.6 + j * 2.4));
    }
  }

  /* ---------- Umgebung ---------- */
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ color: '#17171d', roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // Straße + Gehsteige
  wbox(400, 0.02, 12, 0, 0.01, HD + 9.5, 'groove');
  const street = B.groove.pop();
  scene.add(Object.assign(new THREE.Mesh(street, new THREE.MeshStandardMaterial({ color: '#202127', roughness: 0.9 })), { receiveShadow: true }));
  wbox(400, 0.12, 3.2, 0, 0.06, HD + 1.8, 'stone');
  wbox(400, 0.12, 3.2, 0, 0.06, HD + 17.2, 'stone');
  for (let x = -190; x < 190; x += 6) wbox(2.6, 0.03, 0.16, x, 0.03, HD + 9.5, 'frame');
  // Straßenbäume + Laternen
  const tree = (x, z, s = 1) => {
    put('trunk', new THREE.CylinderGeometry(0.14 * s, 0.2 * s, 3.2 * s, 6).translate(x, 1.6 * s, z));
    put('green', new THREE.IcosahedronGeometry(2.0 * s, 1).scale(1, 1.15, 1).translate(x, 4.6 * s, z));
  };
  for (let x = -42; x <= 42; x += 9) if (Math.abs(x) > 3) tree(x + (rand() - 0.5), HD + 2.4, 0.9 + rand() * 0.25);
  for (let i = 0; i < 9; i++) tree(-16 + rand() * 32, -HD - 12 - rand() * 10, 1 + rand() * 0.4);
  const lamps = [];
  for (const x of [-13.5, 13.5, -40, 40]) {
    wbox(0.1, 5.2, 0.1, x, 2.6, HD + 3.1, 'dark');
    wbox(0.9, 0.08, 0.1, x, 5.2, HD + 3.5, 'dark');
    put('lamp', new THREE.BoxGeometry(0.4, 0.12, 0.25).translate(x, 5.12, HD + 3.8));
    lamps.push(x);
  }
  for (const x of [-13.5, 13.5]) {
    const p = new THREE.PointLight(0xffb066, 22, 16, 1.6);
    p.position.set(x, 4.9, HD + 3.8); scene.add(p);
  }

  // Nachbarbebauung als Volumenmodell
  {
    const gm = new THREE.MeshStandardMaterial({ color: '#1f2029', roughness: 0.95 });
    const lm = new THREE.LineBasicMaterial({ color: '#f6dc7e', transparent: true, opacity: 0.14 });
    const winMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: true });
    const geoms = [], wins = [];
    // Kamerabahnen (Intro-Kreis, Hero, Etagen, Rundflug) bleiben frei:
    // nah nur seitlich und hinten, gegenüber erst ab ~95 m.
    const blocks = [
      [-34, 0, 20, 16, 15], [34, 0, 20, 16, 18], [-30, -32, 26, 18, 21], [4, -40, 22, 14, 16], [36, -30, 18, 20, 13],
      [-66, 24, 18, 22, 14], [64, 8, 20, 22, 19], [-60, -40, 22, 20, 12], [66, -36, 20, 22, 22], [0, -78, 50, 16, 26],
      [-90, -10, 24, 30, 27], [92, -6, 26, 28, 33],
      [-20, 100, 30, 16, 20], [30, 102, 34, 16, 24], [85, 88, 24, 18, 18], [-75, 95, 26, 16, 22],
    ];
    for (const [x, z, w, d, h] of blocks) {
      const g = new THREE.BoxGeometry(w, h, d).translate(x, h / 2, z);
      geoms.push(g);
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), lm);
      e.position.set(x, h / 2, z); scene.add(e);
      // ein paar Fenster
      const facesZ = z > 0 ? -1 : 1;
      for (let fy = 2; fy < h - 1; fy += 3.1) for (let fx = -w / 2 + 1.5; fx < w / 2 - 1; fx += 2.6) {
        if (rand() > 0.22) continue;
        const pg = new THREE.PlaneGeometry(1.1, 1.6).translate(x + fx, fy, z + facesZ * (d / 2 + 0.02));
        if (facesZ < 0) { pg.translate(-(x + fx), 0, -(z + facesZ * (d / 2 + 0.02))); pg.rotateY(Math.PI); pg.translate(x + fx, 0, z + facesZ * (d / 2 + 0.02)); }
        const k = 0.5 + rand() * 0.6, col = [1.0 * k, 0.62 * k, 0.32 * k];
        const nn = pg.toNonIndexed(); const arr = new Float32Array(nn.attributes.position.count * 3);
        for (let i = 0; i < arr.length; i += 3) arr.set(col, i);
        nn.setAttribute('color', new THREE.BufferAttribute(arr, 3)); wins.push(nn);
      }
    }
    const nb = new THREE.Mesh(mergeGeometries(geoms), gm); nb.receiveShadow = true; nb.castShadow = true; scene.add(nb);
    if (wins.length) scene.add(new THREE.Mesh(mergeGeometries(wins), winMat));
  }
  {
    const grid = new THREE.GridHelper(400, 100, 0xf6dc7e, 0xf6dc7e);
    grid.material.transparent = true; grid.material.opacity = 0.05; grid.position.y = 0.005;
    scene.add(grid);
  }

  /* ---------- Buckets zusammenführen ---------- */
  const SHADOW = new Set(['wall', 'wallB', 'trim', 'trim2', 'stone', 'frame', 'dark', 'door', 'deck', 'green', 'trunk', 'pv']);
  for (const k in B) {
    if (!B[k].length) continue;
    const mesh = new THREE.Mesh(mergeGeometries(B[k]), M[k]);
    if (SHADOW.has(k)) { mesh.castShadow = true; mesh.receiveShadow = true; }
    if (k === 'railGlass') mesh.renderOrder = 2;
    scene.add(mesh);
  }

  /* ---------- Glas je Wohnung ---------- */
  const HI = [3.6, 2.35, 1.05];
  const glassMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const glass = {};
  for (const k in GL) {
    const geo = mergeGeometries(GL[k]);
    const mesh = new THREE.Mesh(geo, glassMat);
    scene.add(mesh);
    glass[k] = { mesh, base: geo.attributes.color.array.slice(), lv: 0, target: 0 };
  }
  function setGlassLevel(g, lv) {
    const arr = g.mesh.geometry.attributes.color.array, b = g.base;
    for (let i = 0; i < arr.length; i += 3) {
      arr[i] = b[i] + (HI[0] - b[i]) * lv;
      arr[i + 1] = b[i + 1] + (HI[1] - b[i + 1]) * lv;
      arr[i + 2] = b[i + 2] + (HI[2] - b[i + 2]) * lv;
    }
    g.mesh.geometry.attributes.color.needsUpdate = true;
  }

  /* ---------- Etagen-Umrisse + Pick-Boxen ---------- */
  const outlines = FLOORS.map((F) => {
    const w = F.i === 5 ? 22.5 : 25.2, d = F.i === 5 ? 10.5 : 15.2;
    const l = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, F.h, d)),
      new THREE.LineBasicMaterial({ color: new THREE.Color(3, 2.5, 1.2), transparent: true, opacity: 0 }));
    l.position.set(0, F.y0 + F.h / 2, 0);
    scene.add(l);
    return l;
  });

  const pickMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false });
  const picks = [];
  const SLOT_BOX = {
    FL: [-12.3, 0, 0, 8.2], FR: [0, 12.3, 0, 8.2], BL: [-12.3, 0, -8.2, 0], BR: [0, 12.3, -8.2, 0],
    DGW: [-11.3, 0, -7.3, 7.3], DGE: [0, 11.3, -7.3, 7.3],
  };
  for (const u of UNITS) {
    const F = FLOORS[u.floor], [x1, x2, z1, z2] = SLOT_BOX[u.slot];
    const m = new THREE.Mesh(new THREE.BoxGeometry(x2 - x1, F.h - 0.05, z2 - z1), pickMat);
    m.position.set((x1 + x2) / 2, F.y0 + F.h / 2, (z1 + z2) / 2);
    m.userData.id = u.id;
    scene.add(m); picks.push(m);
  }

  /* ---------- Postprocessing ---------- */
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth / 2, innerHeight / 2), 0.75, 0.55, 0.92);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  /* ---------- Kamera-Steuerung ---------- */
  const cs = { theta: 0.62 - Math.PI * 2, r: 90, y: 52, lx: 0, ly: 4, lz: 0, fov: 55, sx: 0, sy: 0 };
  let mode = 'idle';        // idle | intro | live | tween | hold
  let view = { name: 'hero' };
  let tween = null;
  let introT0 = 0, introDur = 6.8, introDone = null;
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  let hoverId = null, focusFloor = -1, paused = false, t = 0;

  const mob = () => innerWidth < 900;
  function poseFromCart(px, py, pz, look, fov, sx = 0, sy = 0) {
    return { theta: Math.atan2(px, pz), r: Math.hypot(px, pz), y: py, lx: look[0], ly: look[1], lz: look[2], fov, sx, sy };
  }
  // Abstand, bei dem eine Breite w (m) bei gegebenem FOV ins Bild passt
  const fitR = (w, fov) => (w / 2) / (Math.tan((fov * Math.PI) / 360) * (innerWidth / innerHeight));
  const deskK = () => Math.max(1, 1.55 / (innerWidth / innerHeight)) ** 0.8;
  const MFOV = 50;
  function desired() {
    const m = mob();
    if (view.name === 'floors') {
      const F = FLOORS[view.floor], mid = F.y0 + F.h / 2;
      return { theta: 0.42 + view.floor * 0.07 + mouse.sx * 0.06, r: m ? Math.max(60, fitR(36, MFOV)) : 50 * deskK(), y: mid * 0.75 + 7 + mouse.sy, lx: 0, ly: mid * 0.6 + 4.2, lz: 0, fov: m ? MFOV : 36, sx: m ? 0 : -0.2, sy: m ? 0.24 : 0 };
    }
    if (view.name === 'wide') {
      return { theta: 0.62 + t * 0.05, r: m ? Math.max(72, fitR(44, MFOV)) : 72, y: 30, lx: 0, ly: 8, lz: 0, fov: m ? MFOV : 40, sx: 0, sy: 0 };
    }
    return { theta: 0.62 + Math.sin(t * 0.13) * 0.09 + mouse.sx * 0.1, r: m ? Math.max(62, fitR(38, MFOV)) : 58 * deskK(), y: 10.5 + mouse.sy * 1.5, lx: 0, ly: 10.8, lz: 0, fov: m ? MFOV : 38, sx: m ? 0 : -0.21, sy: m ? 0.2 : 0 };
  }
  function unitPose(u) {
    const F = FLOORS[u.floor];
    const ym = F.y0 + (u.floor === 0 ? 2.1 : u.floor === 5 ? 1.7 : 1.75);
    const x = { FL: -6.87, FR: 6.87, BL: -6.87, BR: 6.87, DGW: -7, DGE: 7 }[u.slot];
    const front = ['FL', 'FR', 'DGW', 'DGE'].includes(u.slot);
    const zf = u.floor === 5 ? 5 : HD;
    const zc = front ? zf + 5.2 : -zf - 5.2;
    return poseFromCart(x, ym + (u.floor === 5 ? 0.5 : 0), zc, [x, ym, front ? 0 : 0], 42, 0, 0);
  }
  function applyCam() {
    camera.position.set(Math.sin(cs.theta) * cs.r, cs.y, Math.cos(cs.theta) * cs.r);
    camera.lookAt(cs.lx, cs.ly, cs.lz);
    if (Math.abs(camera.fov - cs.fov) > 1e-3) { camera.fov = cs.fov; camera.updateProjectionMatrix(); }
    const w = innerWidth, h = innerHeight;
    camera.setViewOffset(w, h, cs.sx * w, cs.sy * h, w, h);
  }
  function blendPose(a, b, e, bulge = 0) {
    return {
      theta: a.theta + angDiff(a.theta, b.theta) * e,
      r: lerp(a.r, b.r, e) + Math.sin(Math.PI * e) * bulge,
      y: lerp(a.y, b.y, e) + Math.sin(Math.PI * e) * bulge * 0.25,
      lx: lerp(a.lx, b.lx, e), ly: lerp(a.ly, b.ly, e), lz: lerp(a.lz, b.lz, e),
      fov: lerp(a.fov, b.fov, e), sx: lerp(a.sx, b.sx, e), sy: lerp(a.sy, b.sy, e),
    };
  }

  function stepCamera(dt) {
    if (mode === 'intro') {
      const p = clamp((performance.now() / 1000 - introT0) / introDur, 0, 1);
      const e = easeInOutSine(p), e2 = easeOutCubic(p);
      const end = desired();
      cs.theta = end.theta - Math.PI * 2 * (1 - e);
      cs.r = lerp(92, end.r, e2);
      cs.y = lerp(58, end.y, easeInOutCubic(p));
      cs.lx = 0; cs.ly = lerp(3, end.ly, e2); cs.lz = 0;
      cs.fov = lerp(58, end.fov, e2);
      cs.sx = lerp(0, end.sx, easeInOutCubic(p)); cs.sy = lerp(0, end.sy, easeInOutCubic(p));
      if (p >= 1) { mode = 'live'; introDone && introDone(); }
    } else if (mode === 'tween') {
      const p = clamp((performance.now() / 1000 - tween.t0) / tween.dur, 0, 1);
      const to = typeof tween.to === 'function' ? tween.to() : tween.to;
      Object.assign(cs, blendPose(tween.from, to, easeInOutCubic(p), tween.bulge));
      tween.onProgress && tween.onProgress(p);
      if (p >= 1) { const done = tween.onDone; mode = tween.after; tween = null; done && done(); }
    } else if (mode === 'live') {
      const d = desired(), k = 1 - Math.exp(-dt * 2.6);
      cs.theta += angDiff(cs.theta, d.theta) * k;
      for (const key of ['r', 'y', 'lx', 'ly', 'lz', 'fov', 'sx', 'sy']) cs[key] += (d[key] - cs[key]) * k;
    }
    applyCam();
  }

  function stepHighlights(dt) {
    const k = 1 - Math.exp(-dt * 7);
    for (const key in glass) {
      const g = glass[key];
      let target = 0;
      if (key === hoverId) target = 1;
      else if (focusFloor >= 0) {
        const u = UNITS.find((x) => x.id === key);
        if (u && u.floor === focusFloor) target = 0.42;
      }
      if (Math.abs(g.lv - target) > 0.002) { g.lv += (target - g.lv) * k; setGlassLevel(g, g.lv); }
    }
    outlines.forEach((l, i) => {
      const hoverFloor = hoverId ? UNITS.find((u) => u.id === hoverId).floor : -1;
      const tgt = i === focusFloor ? 0.85 : i === hoverFloor ? 0.35 : 0;
      l.material.opacity += (tgt - l.material.opacity) * k;
      l.visible = l.material.opacity > 0.01;
    });
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    t += dt;
    mouse.sx += (mouse.x - mouse.sx) * (1 - Math.exp(-dt * 3));
    mouse.sy += (mouse.y - mouse.sy) * (1 - Math.exp(-dt * 3));
    if (!paused) {
      stepCamera(dt);
      stepHighlights(dt);
      composer.render();
    }
    requestAnimationFrame(loop);
  }
  applyCam();
  composer.render();
  requestAnimationFrame(loop);

  function resize() {
    scene.fog.density = mob() ? 0.0045 : 0.0075;
    renderer.setSize(innerWidth, innerHeight, false);
    composer.setSize(innerWidth, innerHeight);
    bloom.resolution.set(innerWidth / 2, innerHeight / 2);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    applyCam();
  }
  addEventListener('resize', resize);
  scene.fog.density = mob() ? 0.0045 : 0.0075;

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();

  return {
    startIntro(cb) { introT0 = performance.now() / 1000; mode = 'intro'; introDone = cb; },
    skipIntro() { if (mode === 'intro') introT0 -= introDur; },
    setView(v) { view = v; focusFloor = v.name === 'floors' ? v.floor : -1; },
    setMouse(x, y) { mouse.x = x; mouse.y = y; },
    setHover(id) { hoverId = id; },
    setPaused(p) { if (paused && !p) last = performance.now(); paused = p; },
    isBusy: () => mode === 'tween' || mode === 'intro',
    pick(cx, cy) {
      ndc.set((cx / innerWidth) * 2 - 1, -(cy / innerHeight) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(picks, false)[0];
      return hit ? hit.object.userData.id : null;
    },
    flyToUnit(u, onProgress, onDone) {
      const to = unitPose(u);
      const turn = Math.abs(angDiff(cs.theta, to.theta));
      tween = { from: { ...cs }, to, t0: performance.now() / 1000, dur: 1.5 + turn * 0.25, bulge: 6 + turn * 4, onProgress, onDone, after: 'hold' };
      mode = 'tween';
    },
    jumpToUnit(u) { Object.assign(cs, unitPose(u)); applyCam(); },
    release(onDone) {
      const turn = Math.abs(angDiff(cs.theta, desired().theta));
      tween = { from: { ...cs }, to: desired, t0: performance.now() / 1000, dur: 1.6 + turn * 0.2, bulge: 4 + turn * 4, onDone, after: 'live' };
      mode = 'tween';
    },
  };
}

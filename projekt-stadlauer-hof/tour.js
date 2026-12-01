// 3D-Rundgang durch eine Wohnung — gebaut aus der Grundriss-Vorlage.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { PLANS, FLOORS } from './data.js';
import { doorsFor, windowsFor, eq } from './plan-logic.js';

const EYE = 1.62;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
function rng(seed) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* ---------- Texturen ---------- */
function oakTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 1024;
  const x = c.getContext('2d'); const r = rng(7);
  const rows = 8, ph = 1024 / rows;
  for (let i = 0; i < rows; i++) {
    let px = -r() * 600;
    while (px < 1024) {
      const len = 380 + r() * 420;
      const l = 0.52 + r() * 0.12;
      x.fillStyle = `hsl(${30 + r() * 6}, ${38 + r() * 10}%, ${l * 100}%)`;
      x.fillRect(px, i * ph, len, ph);
      x.globalAlpha = 0.18;
      for (let g = 0; g < 9; g++) {
        x.strokeStyle = r() < 0.5 ? '#5a3d22' : '#e6c79a';
        x.lineWidth = 0.6 + r() * 1.4;
        const gy = i * ph + r() * ph;
        x.beginPath(); x.moveTo(px, gy);
        x.bezierCurveTo(px + len * 0.3, gy + (r() - 0.5) * 18, px + len * 0.7, gy + (r() - 0.5) * 18, px + len, gy + (r() - 0.5) * 8);
        x.stroke();
      }
      x.globalAlpha = 1;
      x.fillStyle = 'rgba(40,25,12,.55)'; x.fillRect(px, i * ph, 2, ph);
      px += len;
    }
    x.fillStyle = 'rgba(40,25,12,.5)'; x.fillRect(0, i * ph, 1024, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function tileTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const x = c.getContext('2d'); const r = rng(3);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const l = 80 + r() * 4;
    x.fillStyle = `hsl(35, 6%, ${l}%)`; x.fillRect(i * 128, j * 128, 128, 128);
  }
  x.strokeStyle = '#b9b4ab'; x.lineWidth = 3;
  for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128, 512); x.stroke(); x.beginPath(); x.moveTo(0, i * 128); x.lineTo(512, i * 128); x.stroke(); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ------------------------------------------------------------------ */
export function createTour(canvas, hooks = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const pm = new THREE.PMREMGenerator(renderer);
  const envTex = pm.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(66, innerWidth / innerHeight, 0.05, 600);
  camera.rotation.order = 'YXZ';

  const TX = { oak: oakTexture(), tile: tileTexture() };
  const M = {
    wall: new THREE.MeshStandardMaterial({ color: '#efebe4', roughness: 0.95 }),
    ceiling: new THREE.MeshStandardMaterial({ color: '#f7f5f0', roughness: 1 }),
    oak: new THREE.MeshStandardMaterial({ map: TX.oak, roughness: 0.55 }),
    tile: new THREE.MeshStandardMaterial({ map: TX.tile, roughness: 0.3 }),
    frame: new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.45 }),
    glass: new THREE.MeshStandardMaterial({ color: '#cfe0ea', roughness: 0.04, metalness: 0.2, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }),
    door: new THREE.MeshStandardMaterial({ color: '#f2efe8', roughness: 0.5 }),
    entry: new THREE.MeshStandardMaterial({ color: '#5b4330', roughness: 0.55 }),
    kitchen: new THREE.MeshStandardMaterial({ color: '#2f3d35', roughness: 0.45 }),
    stone: new THREE.MeshStandardMaterial({ color: '#e7e2d9', roughness: 0.25 }),
    black: new THREE.MeshStandardMaterial({ color: '#1b1c1f', roughness: 0.35, metalness: 0.6 }),
    wood: new THREE.MeshStandardMaterial({ color: '#b48a5c', roughness: 0.6 }),
    rust: new THREE.MeshStandardMaterial({ color: '#9c4c31', roughness: 1 }),
    sand: new THREE.MeshStandardMaterial({ color: '#d4c4a8', roughness: 1 }),
    linen: new THREE.MeshStandardMaterial({ color: '#ece6dc', roughness: 1 }),
    sage: new THREE.MeshStandardMaterial({ color: '#6f7d70', roughness: 1 }),
    rug: new THREE.MeshStandardMaterial({ color: '#cfc2a9', roughness: 1 }),
    ceramic: new THREE.MeshStandardMaterial({ color: '#f7f6f3', roughness: 0.15 }),
    mirror: new THREE.MeshStandardMaterial({ color: '#dfe6ea', roughness: 0.03, metalness: 1 }),
    plant: new THREE.MeshStandardMaterial({ color: '#3d5a33', roughness: 1, flatShading: true }),
    pot: new THREE.MeshStandardMaterial({ color: '#c7ad8c', roughness: 0.9 }),
    glow: new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.5, 1.7) }),
    deck: new THREE.MeshStandardMaterial({ color: '#8b6a4b', roughness: 0.85 }),
    lawn: new THREE.MeshStandardMaterial({ color: '#3b5530', roughness: 1 }),
    hedge: new THREE.MeshStandardMaterial({ color: '#2d4527', roughness: 1, flatShading: true }),
    outer: new THREE.MeshStandardMaterial({ color: '#d9b56e', roughness: 0.95 }),
  };

  // Himmel
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);}',
    fragmentShader: `varying vec3 vP; void main(){ float h = vP.y;
      vec3 c = mix(vec3(0.85,0.45,0.27), vec3(0.16,0.15,0.3), smoothstep(-0.02, 0.18, h));
      c = mix(c, vec3(0.03,0.04,0.09), smoothstep(0.18, 0.65, h));
      c = mix(c, vec3(0.06,0.06,0.08), smoothstep(0.0,-0.2,h));
      gl_FragColor = vec4(c,1.0);} `,
  });

  let scene = null, root = null;
  let state = null;        // Wohnungsdaten des aktuellen Rundgangs
  let active = false;

  /* ---------- Aufbau einer Wohnung ---------- */
  function build(unit) {
    if (root) dispose();
    scene = new THREE.Scene();
    scene.environment = envTex;
    scene.environmentIntensity = 0.42;
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(300, 24, 12), skyMat));
    root = new THREE.Group(); scene.add(root);

    const P = PLANS[unit.planKey];
    const F = FLOORS[unit.floor];
    const { W, D } = P;
    const H = unit.floor === 1 ? 3.1 : unit.floor === 5 ? 3.0 : unit.floor === 0 ? 2.95 : 2.85;
    const R = rng(unit.top * 97);
    const B = {};
    const put = (mat, g) => { (B[mat] ||= []).push(g.index ? g.toNonIndexed() : g); };
    const box = (w, h, d, x, y, z, mat, ry = 0) => {
      const g = new THREE.BoxGeometry(w, h, d);
      if (ry) g.rotateY(ry);
      put(mat, g.translate(x, y, z));
    };
    const cyl = (r1, r2, h, x, y, z, mat, seg = 20) => put(mat, new THREE.CylinderGeometry(r1, r2, h, seg).translate(x, y, z));

    const doors = doorsFor(P);
    const wins = windowsFor(P);

    /* Böden */
    const floors = [];
    P.rooms.forEach((r, i) => {
      const [, x, y, w, h, kind] = r;
      const g = new THREE.PlaneGeometry(w, h);
      const uv = g.attributes.uv;
      const s = kind === 'bath' || kind === 'wc' ? 0.6 : 2.4;
      for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * w / s, uv.getY(k) * h / s);
      g.rotateX(-Math.PI / 2).translate(x + w / 2, 0, y + h / 2);
      const m = new THREE.Mesh(g, kind === 'bath' || kind === 'wc' ? M.tile : M.oak);
      m.userData = { floor: true, room: i };
      root.add(m); floors.push(m);
    });
    // Decke
    {
      const g = new THREE.PlaneGeometry(W, D).rotateX(Math.PI / 2).translate(W / 2, H, D / 2);
      root.add(new THREE.Mesh(g, M.ceiling));
    }

    /* Wände mit Öffnungen */
    const lines = new Map();
    const key = (o, at) => o + ':' + at.toFixed(3);
    const addLine = (o, at, a, b) => { const k = key(o, at); if (!lines.has(k)) lines.set(k, { o, at, iv: [] }); lines.get(k).iv.push([a, b]); };
    P.rooms.forEach(([, x, y, w, h]) => { addLine('h', y, x, x + w); addLine('h', y + h, x, x + w); addLine('v', x, y, y + h); addLine('v', x + w, y, y + h); });
    const holes = new Map();
    const addHole = (o, at, a, b, bottom, top, info) => { const k = key(o, at); if (!holes.has(k)) holes.set(k, []); holes.get(k).push({ a, b, bottom, top, ...info }); };
    for (const d of doors) addHole(d.o, d.at, d.a, d.a + d.w, 0, d.open ? 2.3 : 2.08, { door: d });
    const sill = 0.5, wtop = H - 0.32;
    for (const w of wins) addHole(w.o, w.at, w.c - w.wl / 2, w.c + w.wl / 2, w.door ? 0 : sill, wtop, { win: w });

    const isOuter = (o, at) => (o === 'h' ? eq(at, 0) || eq(at, D) : eq(at, 0) || eq(at, W));
    const outSign = (o, at) => (eq(at, 0) ? -1 : 1);
    const wallMeshes = [];
    const segBox = (o, at, a, b, y0, y1, t, off, mat = 'wall') => {
      if (b - a < 0.005 || y1 - y0 < 0.005) return;
      const cy = (y0 + y1) / 2, hh = y1 - y0, c = (a + b) / 2, len = b - a;
      if (o === 'h') box(len, hh, t, c, cy, at + off, mat); else box(t, hh, len, at + off, cy, c, mat);
    };
    for (const [k, L] of lines) {
      const ivs = L.iv.sort((p, q) => p[0] - q[0]);
      const merged = [];
      for (const iv of ivs) { const m = merged[merged.length - 1]; if (m && iv[0] <= m[1] + 1e-6) m[1] = Math.max(m[1], iv[1]); else merged.push([...iv]); }
      const outer = isOuter(L.o, L.at);
      const t = outer ? 0.26 : 0.1;
      const off = outer ? outSign(L.o, L.at) * t / 2 : 0;
      const hs = (holes.get(k) || []).sort((p, q) => p.a - q.a);
      for (let [a, b] of merged) {
        if (outer) { a -= 0.26; b += 0.26; }
        let cur = a;
        for (const hole of hs) {
          if (hole.b <= a || hole.a >= b) continue;
          segBox(L.o, L.at, cur, hole.a, 0, H, t, off);
          segBox(L.o, L.at, hole.a, hole.b, 0, hole.bottom, t, off);
          segBox(L.o, L.at, hole.a, hole.b, hole.top, H, t, off);
          cur = hole.b;
        }
        segBox(L.o, L.at, cur, b, 0, H, t, off);
      }
      // Außenputz als dünne Schale
      if (outer) {
        const so = outSign(L.o, L.at) * (t + 0.005);
        for (const [a, b] of merged) {
          let cur = a - 0.27;
          for (const hole of hs) {
            segBox(L.o, L.at, cur, hole.a, -0.4, H + 0.4, 0.01, so, 'outer');
            segBox(L.o, L.at, hole.a, hole.b, -0.4, hole.bottom, 0.01, so, 'outer');
            segBox(L.o, L.at, hole.a, hole.b, hole.top, H + 0.4, 0.01, so, 'outer');
            cur = hole.b;
          }
          segBox(L.o, L.at, cur, b + 0.27, -0.4, H + 0.4, 0.01, so, 'outer');
        }
      }
    }

    /* Fenster: Rahmen, Kreuzstock, Glas, Fensterbank */
    for (const w of wins) {
      const t = 0.26, sgn = outSign(w.o, w.at), mid = w.at + sgn * t * 0.55;
      const y0 = w.door ? 0 : sill, y1 = wtop, hh = y1 - y0, cy = (y0 + y1) / 2;
      const along = (len, h, x, y, depth = 0.07) => (w.o === 'h' ? box(len, h, depth, x, y, mid, 'frame') : box(depth, h, len, mid, y, x, 'frame'));
      along(w.wl, 0.07, w.c, y1 - 0.035); along(w.wl, 0.07, w.c, y0 + 0.035);
      along(0.07, hh, w.c - w.wl / 2 + 0.035, cy); along(0.07, hh, w.c + w.wl / 2 - 0.035, cy);
      along(0.06, hh, w.c, cy); along(w.wl, 0.06, w.c, y0 + hh * 0.7);
      const g = new THREE.PlaneGeometry(w.wl, hh);
      if (w.o === 'v') g.rotateY(Math.PI / 2);
      g.translate(w.o === 'h' ? w.c : mid, cy, w.o === 'h' ? mid : w.c);
      put('glass', g);
      if (!w.door) {
        const ins = w.at - sgn * 0.08;
        if (w.o === 'h') box(w.wl + 0.12, 0.035, 0.2, w.c, sill - 0.018, ins + sgn * 0.04, 'stone');
        else box(0.2, 0.035, w.wl + 0.12, ins + sgn * 0.04, sill - 0.018, w.c, 'stone');
      }
    }

    /* Türen */
    for (const d of doors) {
      if (d.open) continue;
      if (d.entry) {
        if (d.o === 'h') box(d.w, 2.08, 0.06, d.a + d.w / 2, 1.04, d.at - 0.13 * (d.at === 0 ? 1 : -1), 'entry');
        else box(0.06, 2.08, d.w, d.at - 0.13, 1.04, d.a + d.w / 2, 'entry');
        continue;
      }
      // offenes Türblatt, rechtwinklig in den Raum gedreht
      if (d.o === 'h') box(0.04, 2.05, d.w - 0.04, d.a + 0.04, 1.025, d.at + d.dir * d.w / 2, 'door');
      else box(d.w - 0.04, 2.05, 0.04, d.at + d.dir * d.w / 2, 1.025, d.a + 0.04, 'door');
      // Zarge
      if (d.o === 'h') { box(0.05, 2.1, 0.14, d.a, 1.05, d.at, 'frame'); box(0.05, 2.1, 0.14, d.a + d.w, 1.05, d.at, 'frame'); box(d.w, 0.05, 0.14, d.a + d.w / 2, 2.1, d.at, 'frame'); }
      else { box(0.14, 2.1, 0.05, d.at, 1.05, d.a, 'frame'); box(0.14, 2.1, 0.05, d.at, 1.05, d.a + d.w, 'frame'); box(0.14, 0.05, d.w, d.at, 2.1, d.a + d.w / 2, 'frame'); }
    }

    /* Möbel */
    const lights = [];
    const lamp = (x, y, z, r = 0.12) => { put('glow', new THREE.SphereGeometry(r, 16, 8).translate(x, y, z)); };
    P.rooms.forEach((r, i) => {
      const [, x, y, w, h, kind] = r;
      const cx = x + w / 2, cz = y + h / 2;
      // Deckenspots
      lights.push([cx, H - 0.25, cz, 5 + w * h * 0.45]);
      put('glow', new THREE.CylinderGeometry(0.08, 0.08, 0.02, 16).translate(cx, H - 0.01, cz));
      if (kind === 'living') {
        const kw = Math.min(3.4, w - 0.8);
        const kx0 = x + 0.1;
        box(0.64, 2.25, 0.62, kx0 + 0.32, 1.125, y + 0.31, 'kitchen');
        box(kw - 0.66, 0.86, 0.6, kx0 + 0.66 + (kw - 0.66) / 2, 0.43, y + 0.3, 'kitchen');
        box(kw - 0.64, 0.04, 0.64, kx0 + 0.66 + (kw - 0.66) / 2, 0.88, y + 0.32, 'stone');
        box(kw - 1.5, 0.7, 0.35, kx0 + 0.66 + (kw - 1.5) / 2, 1.95, y + 0.175, 'kitchen');
        box(kw - 0.66, 0.6, 0.012, kx0 + 0.66 + (kw - 0.66) / 2, 1.2, y + 0.006, 'stone');
        box(0.58, 0.01, 0.5, kx0 + kw - 0.55, 0.905, y + 0.32, 'black');
        box(0.5, 0.012, 0.4, kx0 + 0.66 + (kw - 0.66) * 0.45, 0.902, y + 0.32, 'black');
        cyl(0.015, 0.015, 0.32, kx0 + 0.66 + (kw - 0.66) * 0.45, 1.06, y + 0.1, 'black', 8);
        for (let k = 0; k < 3; k++) lamp(kx0 + 0.9 + k * (kw - 1.2) / 2, 1.58, y + 0.3, 0.03);
        // Esstisch
        const tx = x + w * 0.28, tz = y + h * 0.45;
        box(1.6, 0.04, 0.9, tx, 0.74, tz, 'wood');
        for (const [dx, dz] of [[-0.72, -0.38], [0.72, -0.38], [-0.72, 0.38], [0.72, 0.38]]) box(0.05, 0.72, 0.05, tx + dx, 0.36, tz + dz, 'black');
        for (const dx of [-0.45, 0.45]) for (const sz of [-1, 1]) {
          const ccz = tz + sz * 0.7;
          box(0.44, 0.04, 0.42, tx + dx, 0.46, ccz, 'wood');
          box(0.44, 0.42, 0.03, tx + dx, 0.7, ccz + sz * 0.2, 'wood');
          for (const [lx, lz] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) box(0.03, 0.45, 0.03, tx + dx + lx, 0.225, ccz + lz, 'black');
        }
        cyl(0.005, 0.005, H - 2.08, tx, (H + 2.08) / 2, tz, 'black', 6);
        put('black', new THREE.ConeGeometry(0.2, 0.18, 24, 1, true).translate(tx, 2.0, tz));
        lamp(tx, 1.94, tz, 0.06);
        lights.push([tx, 1.85, tz, 3]);
        // Sofa
        const sx = x + w - 2.6, sz = y + h - 1.25;
        box(2.3, 0.4, 0.9, sx + 1.15, 0.22, sz + 0.45, 'rust');
        box(2.3, 0.48, 0.22, sx + 1.15, 0.62, sz + 0.79, 'rust');
        box(0.2, 0.6, 0.9, sx + 0.1, 0.32, sz + 0.45, 'rust'); box(0.2, 0.6, 0.9, sx + 2.2, 0.32, sz + 0.45, 'rust');
        box(0.95, 0.14, 0.62, sx + 0.68, 0.48, sz + 0.37, 'rust'); box(0.95, 0.14, 0.62, sx + 1.62, 0.48, sz + 0.37, 'rust');
        box(0.42, 0.36, 0.12, sx + 0.45, 0.68, sz + 0.62, 'sand', 0.15); box(0.42, 0.36, 0.12, sx + 1.85, 0.68, sz + 0.62, 'sage', -0.12);
        box(2.8, 0.012, 1.9, sx + 1.15, 0.006, sz - 0.25, 'rug');
        cyl(0.42, 0.42, 0.04, sx + 1.15, 0.4, sz - 0.55, 'wood', 32);
        cyl(0.05, 0.05, 0.38, sx + 1.15, 0.19, sz - 0.55, 'black', 10);
        // Stehleuchte
        cyl(0.012, 0.012, 1.5, sx - 0.3, 0.75, sz + 0.65, 'black', 6);
        cyl(0.16, 0.2, 0.25, sx - 0.3, 1.55, sz + 0.65, 'linen', 20);
        lamp(sx - 0.3, 1.5, sz + 0.65, 0.06);
        lights.push([sx - 0.3, 1.4, sz + 0.65, 2]);
        // Pflanze
        cyl(0.2, 0.16, 0.42, x + 0.4, 0.21, y + h - 0.45, 'pot');
        put('plant', new THREE.IcosahedronGeometry(0.42, 1).scale(1, 1.5, 1).translate(x + 0.4, 1.05, y + h - 0.45));
      } else if (kind === 'bed2' && h > 2.4) {
        const bx = x + w / 2, bz = y + 0.18 + 1.0;
        box(1.75, 0.28, 2.1, bx, 0.14, bz, 'sand');
        box(1.6, 0.2, 2.0, bx, 0.38, bz, 'linen');
        box(1.66, 0.07, 1.35, bx, 0.5, bz + 0.34, 'sage');
        box(0.6, 0.14, 0.36, bx - 0.4, 0.55, bz - 0.78, 'linen'); box(0.6, 0.14, 0.36, bx + 0.4, 0.55, bz - 0.78, 'linen');
        box(1.9, 1.05, 0.08, bx, 0.6, y + 0.14, 'sand');
        for (const s of [-1, 1]) {
          box(0.45, 0.45, 0.4, bx + s * 1.15, 0.225, y + 0.38, 'wood');
          cyl(0.09, 0.11, 0.2, bx + s * 1.15, 0.6, y + 0.38, 'linen', 16);
          lamp(bx + s * 1.15, 0.58, y + 0.38, 0.05);
        }
        box(2.3, 0.012, 1.6, bx, 0.006, bz + 0.6, 'rug');
        if (w > 3.4 && h > 3.5) box(0.62, 2.3, 1.8, x + w - 0.33, 1.15, y + h - 1.2, 'linen');
      } else if (kind === 'bed1' && h > 2.4) {
        box(1.0, 0.28, 2.05, x + 0.65, 0.14, y + 1.2, 'wood');
        box(0.92, 0.18, 1.98, x + 0.65, 0.37, y + 1.2, 'linen');
        box(0.96, 0.06, 1.2, x + 0.65, 0.48, y + 1.55, 'rust');
        box(0.6, 0.13, 0.34, x + 0.65, 0.52, y + 0.42, 'linen');
        if (w > 2.6) {
          box(1.2, 0.04, 0.6, x + w - 0.8, 0.74, y + h - 0.45, 'wood');
          for (const [lx, lz] of [[-0.56, -0.26], [0.56, -0.26], [-0.56, 0.26], [0.56, 0.26]]) box(0.03, 0.72, 0.03, x + w - 0.8 + lx, 0.36, y + h - 0.45 + lz, 'black');
          box(0.44, 0.04, 0.42, x + w - 0.8, 0.46, y + h - 1.0, 'black');
          cyl(0.01, 0.01, 0.4, x + w - 1.25, 0.95, y + h - 0.5, 'black', 6); lamp(x + w - 1.25, 1.17, y + h - 0.5, 0.05);
        }
      } else if (kind === 'bath') {
        const tl = Math.min(1.7, h - 0.3);
        box(0.8, 0.56, tl, x + 0.52, 0.28, y + 0.12 + tl / 2, 'ceramic');
        box(0.62, 0.02, tl - 0.18, x + 0.52, 0.5, y + 0.12 + tl / 2, 'stone');
        box(0.8, 0.45, 0.48, x + w - 0.55, 0.62, y + 0.24, 'wood');
        box(0.56, 0.12, 0.4, x + w - 0.55, 0.9, y + 0.26, 'ceramic');
        box(0.75, 0.9, 0.02, x + w - 0.55, 1.6, y + 0.011, 'mirror');
        lamp(x + w - 0.55, 2.1, y + 0.06, 0.04);
        cyl(0.012, 0.012, 0.6, x + w - 0.05, 1.1, y + h * 0.6, 'black', 6);
      } else if (kind === 'wc') {
        box(0.38, 0.4, 0.55, x + w / 2, 0.2, y + 0.38, 'ceramic');
        box(0.42, 0.6, 0.14, x + w / 2, 0.95, y + 0.07, 'ceramic');
      } else if (kind === 'hall' && w > 1.8 && h > 1.8) {
        const len = Math.min(1.6, h - 0.7);
        box(0.6, 2.2, len, x + 0.42, 1.1, y + 0.5 + len / 2, 'linen');
        if (w > 2.4) box(0.02, 1.4, 0.6, x + w - 0.011, 1.3, y + h / 2, 'mirror');
      } else if (kind === 'store') {
        for (const sy of [0.4, 0.9, 1.4, 1.9]) box(w - 0.2, 0.025, 0.4, x + w / 2, sy, y + 0.22, 'wood');
      }
    });

    /* Freifläche */
    let outFloor = null;
    if (P.out) {
      const [name, ox, oy, ow, oh] = P.out;
      const garden = name === 'Eigengarten';
      const g = new THREE.PlaneGeometry(ow, oh).rotateX(-Math.PI / 2).translate(ox + ow / 2, garden ? -0.05 : 0, oy + oh / 2);
      outFloor = new THREE.Mesh(g, garden ? M.lawn : M.deck);
      outFloor.userData = { floor: true, room: -1 };
      root.add(outFloor);
      if (garden) {
        box(ow, 0.04, 1.4, ox + ow / 2, -0.03, oy + 0.7, 'deck');
        box(ow, 1.3, 0.5, ox + ow / 2, 0.6, oy + oh - 0.25, 'hedge');
        box(0.5, 1.3, oh, ox + 0.25, 0.6, oy + oh / 2, 'hedge'); box(0.5, 1.3, oh, ox + ow - 0.25, 0.6, oy + oh / 2, 'hedge');
        cyl(0.08, 0.12, 2.2, ox + ow - 1.6, 1.1, oy + oh - 1.4, 'wood', 8);
        put('plant', new THREE.IcosahedronGeometry(1.3, 1).translate(ox + ow - 1.6, 2.9, oy + oh - 1.4));
      } else {
        box(ow, 0.22, oh, ox + ow / 2, -0.11, oy + oh / 2, 'outer');
        box(ow, 1.0, 0.02, ox + ow / 2, 0.55, oy + oh - 0.02, 'glass');
        box(0.02, 1.0, oh, ox + 0.02, 0.55, oy + oh / 2, 'glass'); box(0.02, 1.0, oh, ox + ow - 0.02, 0.55, oy + oh / 2, 'glass');
        box(ow, 0.05, 0.06, ox + ow / 2, 1.07, oy + oh - 0.02, 'black');
        box(0.06, 0.05, oh, ox + 0.02, 1.07, oy + oh / 2, 'black'); box(0.06, 0.05, oh, ox + ow - 0.02, 1.07, oy + oh / 2, 'black');
        cyl(0.24, 0.2, 0.5, ox + ow - 0.45, 0.25, oy + 0.45, 'pot');
        put('plant', new THREE.IcosahedronGeometry(0.45, 1).scale(1, 1.4, 1).translate(ox + ow - 0.45, 0.95, oy + 0.45));
        box(0.7, 0.04, 0.7, ox + 1.0, 0.72, oy + oh / 2, 'black'); cyl(0.02, 0.02, 0.7, ox + 1.0, 0.36, oy + oh / 2, 'black', 6);
      }
    }

    /* Umgebung: Straße, Nachbarhäuser, Bäume */
    {
      const gy = -F.y0 - 0.3;
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: '#1a1b20', roughness: 1 }));
      ground.rotation.x = -Math.PI / 2; ground.position.set(W / 2, gy, D / 2); root.add(ground);
      const bld = [], win = [];
      const ring = [[W / 2, D + 26, 30, 14, 18], [W / 2 - 34, D + 30, 22, 14, 15], [W / 2 + 32, D + 28, 24, 14, 21],
        [W / 2, -30, 36, 14, 17], [-26, D / 2, 14, 30, 16], [W + 26, D / 2, 14, 30, 19], [W / 2 + 60, D + 60, 30, 20, 26], [W / 2 - 60, D + 55, 30, 20, 23]];
      for (const [bx, bz, bw, bd, bh] of ring) {
        bld.push(new THREE.BoxGeometry(bw, bh, bd).translate(bx, gy + bh / 2, bz));
        const faces = [[0, 1], [0, -1], [1, 0], [-1, 0]];
        for (const [fx, fz] of faces) {
          const len = fx ? bd : bw;
          for (let yy = 1.5; yy < bh - 1; yy += 3) for (let s = -len / 2 + 1.2; s < len / 2 - 1; s += 2.4) {
            if (R() > 0.35) continue;
            const g = new THREE.PlaneGeometry(1.1, 1.6);
            if (fx) g.rotateY(fx > 0 ? Math.PI / 2 : -Math.PI / 2); else if (fz < 0) g.rotateY(Math.PI);
            g.translate(bx + (fx ? fx * (bw / 2 + 0.02) : s), gy + yy, bz + (fz ? fz * (bd / 2 + 0.02) : s));
            win.push(g.toNonIndexed());
          }
        }
      }
      const bm = new THREE.Mesh(mergeGeometries(bld), new THREE.MeshStandardMaterial({ color: '#272833', roughness: 1 }));
      root.add(bm);
      if (win.length) root.add(new THREE.Mesh(mergeGeometries(win), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 0.75, 0.38) })));
      for (let i = 0; i < 10; i++) {
        const tx = -10 + R() * (W + 20), tz = D + 7 + R() * 5;
        cyl(0.18, 0.25, 4, tx, gy + 2, tz, 'wood', 6);
        put('hedge', new THREE.IcosahedronGeometry(2.2 + R(), 1).translate(tx, gy + 5.4, tz));
      }
      // Laternen
      for (let i = 0; i < 4; i++) lamp(-6 + i * 9, gy + 5, D + 9, 0.18);
    }

    for (const k in B) {
      const mesh = new THREE.Mesh(mergeGeometries(B[k]), M[k]);
      if (k === 'glass') mesh.renderOrder = 3;
      if (k === 'wall' || k === 'outer') { mesh.userData.wall = true; wallMeshes.push(mesh); }
      else if (k !== 'glass' && k !== 'glow') mesh.userData.furn = true;
      root.add(mesh);
    }

    /* Licht */
    scene.add(new THREE.HemisphereLight(0xc6d2ff, 0x7b624c, 0.55));
    for (const [lx, ly, lz, inten] of lights) {
      const p = new THREE.PointLight(0xffd9b0, inten, 0, 2);
      p.position.set(lx, ly, lz); root.add(p);
    }
    const dusk = new THREE.DirectionalLight(0xffa36b, 0.6);
    dusk.position.set(W / 2 - 20, 8, D + 30); dusk.target.position.set(W / 2, 0, D / 2);
    root.add(dusk); root.add(dusk.target);

    /* Hotspots */
    const hotspots = [], discs = [];
    const discMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false });
    const discGeo = new THREE.CircleGeometry(0.3, 24).rotateX(-Math.PI / 2);
    const ringGeo = new THREE.RingGeometry(0.2, 0.27, 40).rotateX(-Math.PI / 2);
    // Standpunkt + Blickziel je Raum
    const addSpot = (x, z, room, fx, fz) => {
      const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false }));
      m.position.set(x, 0.015, z); m.userData = { spot: true, room, focus: [fx, fz] };
      m.renderOrder = 4;
      root.add(m); hotspots.push(m);
      const disc = new THREE.Mesh(discGeo, discMat); disc.position.y = 0.005; disc.userData = { spot: true, ref: m }; m.add(disc); discs.push(disc);
    };
    P.rooms.forEach((r, i) => {
      const [, x, y, w, h, kind] = r;
      if (kind === 'living') {
        addSpot(x + w * 0.62, y + h - 0.7, i, x + w * 0.2, y + 0.3);
        addSpot(x + w * 0.25, y + h * 0.82, i, x + w - 0.6, y + h * 0.5);
      } else if (kind.startsWith('bed') && h > 2.4) {
        addSpot(x + w * (kind === 'bed1' ? 0.62 : 0.5), y + h - Math.min(0.75, h * 0.22), i, x + w * (kind === 'bed1' ? 0.25 : 0.5), y + 0.4);
      } else {
        // kleine Räume: an der Tür stehen, in den Raum schauen
        const d = doors.find((q) => q.room === i && !q.entry && !q.open);
        if (d && d.o === 'h') addSpot(d.a + d.w / 2, d.at - d.dir * 0.05 + d.dir * 0.45, i, x + w / 2, d.dir > 0 ? y + h : y);
        else if (d) addSpot(d.at + d.dir * 0.45, d.a + d.w / 2, i, d.dir > 0 ? x + w : x, y + h / 2);
        else addSpot(x + w / 2, y + h / 2, i, x + w / 2, y);
      }
    });
    if (P.out) { const [, ox, oy, ow, oh] = P.out; addSpot(ox + ow * 0.6, oy + oh * 0.55, -1, ox + ow * 0.6, oy + oh + 10); }

    // Zeiger am Boden
    const reticle = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.2, 40).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xf6dc7e, transparent: true, opacity: 0.9, depthWrite: false }));
    reticle.renderOrder = 5; reticle.visible = false; root.add(reticle);

    /* Begehbarkeit */
    const rects = P.rooms.map(([, x, y, w, h]) => [x, y, w, h]);
    if (P.out) rects.push(P.out.slice(1, 5));
    const openings = [];
    for (const d of doors) if (!d.entry) openings.push({ o: d.o, at: d.at, a: d.a, b: d.a + d.w });
    for (const w of wins) if (w.door) openings.push({ o: w.o, at: w.at, a: w.c - w.wl / 2, b: w.c + w.wl / 2 });

    const living = P.rooms.findIndex((r) => r[5] === 'living');
    const lr = P.rooms[living];
    const lwin = wins.filter((w) => w.room === living && w.o === 'h' && eq(w.at, D)).sort((a, b) => Math.abs(a.c - (lr[1] + lr[3] * 0.4)) - Math.abs(b.c - (lr[1] + lr[3] * 0.4)))[0];
    const startX = lwin ? lwin.c : lr[1] + lr[3] * 0.4;

    state = { unit, P, H, floors, outFloor, wallMeshes, hotspots, reticle, rects, openings, startX,
      pickables: [...floors, ...(outFloor ? [outFloor] : []), ...discs, ...root.children.filter((c) => c.userData.wall || c.userData.furn)] };
  }

  function dispose() {
    root.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material && !Object.values(M).includes(o.material) && o.material !== skyMat) o.material.dispose(); });
    scene = null; root = null;
  }

  /* ---------- Bewegung ---------- */
  const cam = { x: 0, z: 0, yaw: 0, pitch: -0.05, vy: 0, vp: 0, fov: 66 };
  let glide = null;
  const keys = new Set();

  function roomIndexAt(x, z, inset = 0) {
    const { P } = state;
    for (let i = 0; i < P.rooms.length; i++) {
      const [, rx, ry, rw, rh] = P.rooms[i];
      if (x > rx + inset && x < rx + rw - inset && z > ry + inset && z < ry + rh - inset) return i;
    }
    if (P.out) { const [, ox, oy, ow, oh] = P.out; if (x > ox + inset && x < ox + ow - inset && z > oy + inset && z < oy + oh - inset) return -1; }
    return -2;
  }
  function nearOpening(x, z) {
    return state.openings.some((op) => (op.o === 'h' ? Math.abs(z - op.at) < 0.45 && x > op.a + 0.12 && x < op.b - 0.12 : Math.abs(x - op.at) < 0.45 && z > op.a + 0.12 && z < op.b - 0.12));
  }
  function crosses(x0, z0, x1, z1) {
    return state.openings.some((op) => (op.o === 'h'
      ? (z0 - op.at) * (z1 - op.at) <= 0 && x1 > op.a + 0.12 && x1 < op.b - 0.12
      : (x0 - op.at) * (x1 - op.at) <= 0 && z1 > op.a + 0.12 && z1 < op.b - 0.12));
  }
  function tryStep(nx, nz) {
    const r0 = roomIndexAt(cam.x, cam.z, 0), r1 = roomIndexAt(nx, nz, 0.28);
    const walk = r1 !== -2 || nearOpening(nx, nz);
    if (!walk) return false;
    const rr0 = roomIndexAt(cam.x, cam.z, 0.28);
    if (rr0 !== -2 && r1 !== -2 && rr0 !== r1 && !crosses(cam.x, cam.z, nx, nz)) return false;
    if (r0 === r1 || r1 === -2 || rr0 === -2 || crosses(cam.x, cam.z, nx, nz)) { cam.x = nx; cam.z = nz; return true; }
    return false;
  }
  function clampToRoom(x, z) {
    const i = roomIndexAt(x, z, 0);
    const r = i === -1 ? state.P.out.slice(1, 5) : i >= 0 ? state.P.rooms[i].slice(1, 5) : null;
    if (!r) return null;
    const [rx, ry, rw, rh] = r, m = Math.min(0.38, rw / 2 - 0.05, rh / 2 - 0.05);
    return [clamp(x, rx + m, rx + rw - m), clamp(z, ry + m, ry + rh - m)];
  }
  function yawTo(x, z, fx, fz) {
    const target = Math.atan2(-(fx - x), -(fz - z));
    let d = (target - cam.yaw) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
    return cam.yaw + d;
  }
  function glideSpot(spot) {
    const { x, z } = spot.position, [fx, fz] = spot.userData.focus;
    glideTo(x, z, { yaw: yawTo(x, z, fx, fz) });
    cam.pitch = Math.max(cam.pitch, -0.25);
  }
  function glideTo(x, z, opts = {}) {
    const dist = Math.hypot(x - cam.x, z - cam.z);
    glide = { x0: cam.x, z0: cam.z, x1: x, z1: z, t0: performance.now(), dur: opts.dur || clamp(500 + dist * 260, 600, 1700), fov0: cam.fov, fov1: opts.fov ?? cam.fov, yaw0: cam.yaw, yaw1: opts.yaw ?? cam.yaw, done: opts.done };
  }

  /* ---------- Eingabe ---------- */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let down = null, hoverSpot = null;
  function pick(cx, cy) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(state.pickables, false);
    const spot = hits.find((h) => h.object.userData.spot && h.distance < (hits.find((q) => q.object.userData.wall)?.distance ?? 1e9));
    if (spot) return { spot: spot.object.userData.ref || spot.object };
    const h = hits[0];
    if (!h || h.object.userData.wall) return null;
    if (h.object.userData.floor || h.object.userData.furn) return { point: h.point };
    return null;
  }
  canvas.addEventListener('pointerdown', (e) => {
    down = { x: e.clientX, y: e.clientY, yaw: cam.yaw, pitch: cam.pitch, moved: false, id: e.pointerId, t: performance.now() };
    canvas.setPointerCapture(e.pointerId);
    hooks.onInteract && hooks.onInteract();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!state) return;
    if (down) {
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (Math.abs(dx) + Math.abs(dy) > 5) down.moved = true;
      if (down.moved) {
        const k = (e.pointerType === 'touch' ? 0.006 : 0.0042) * (cam.fov / 66);
        cam.yaw = down.yaw + dx * k; cam.pitch = clamp(down.pitch + dy * k, -1.2, 1.1);
        state.reticle.visible = false; canvas.style.cursor = 'grabbing';
        return;
      }
    }
    if (glide) return;
    const p = pick(e.clientX, e.clientY);
    if (hoverSpot && (!p || p.spot !== hoverSpot)) { hoverSpot.material.color.set(0xffffff); hoverSpot.material.opacity = 0.6; hoverSpot = null; }
    if (p && p.spot) { hoverSpot = p.spot; hoverSpot.material.color.set(0xf6dc7e); hoverSpot.material.opacity = 1; state.reticle.visible = false; canvas.style.cursor = 'pointer'; }
    else if (p && p.point) {
      const c = clampToRoom(p.point.x, p.point.z);
      state.reticle.visible = !!c;
      if (c) state.reticle.position.set(c[0], 0.02 + (roomIndexAt(c[0], c[1]) === -1 && state.P.out[0] === 'Eigengarten' ? -0.05 : 0), c[1]);
      canvas.style.cursor = c ? 'pointer' : 'grab';
    } else { state.reticle.visible = false; canvas.style.cursor = 'grab'; }
  });
  canvas.addEventListener('pointerup', (e) => {
    if (!down || !state) { down = null; return; }
    const wasMove = down.moved;
    down = null; canvas.style.cursor = 'grab';
    if (wasMove) return;
    const p = pick(e.clientX, e.clientY);
    if (!p) return;
    if (p.spot) glideSpot(p.spot);
    else if (p.point) { const c = clampToRoom(p.point.x, p.point.z); if (c) glideTo(c[0], c[1]); }
  });
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); cam.fov = clamp(cam.fov + e.deltaY * 0.03, 38, 90); }, { passive: false });
  addEventListener('keydown', (e) => { if (active) { keys.add(e.key.toLowerCase()); hooks.onInteract && hooks.onInteract(); } });
  addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

  /* ---------- Schleife ---------- */
  let last = performance.now(), raf = 0, lastRoom = null;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!state) return;
    if (glide) {
      const p = clamp((now - glide.t0) / glide.dur, 0, 1), e = ease(p);
      cam.x = lerp(glide.x0, glide.x1, e); cam.z = lerp(glide.z0, glide.z1, e);
      cam.fov = lerp(glide.fov0, glide.fov1, e);
      cam.yaw = lerp(glide.yaw0, glide.yaw1, e);
      if (p >= 1) { const d = glide.done; glide = null; d && d(); }
    } else {
      const sp = (keys.has('shift') ? 3.2 : 1.8) * dt;
      let f = 0, s = 0;
      if (keys.has('w') || keys.has('arrowup')) f += 1;
      if (keys.has('s') || keys.has('arrowdown')) f -= 1;
      if (keys.has('a')) s -= 1;
      if (keys.has('d')) s += 1;
      if (keys.has('arrowleft')) cam.yaw += 1.6 * dt;
      if (keys.has('arrowright')) cam.yaw -= 1.6 * dt;
      if (f || s) {
        const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
        const nx = cam.x + (fx * f + -fz * s) * sp, nz = cam.z + (fz * f + fx * s) * sp;
        if (!tryStep(nx, nz)) { tryStep(nx, cam.z) || tryStep(cam.x, nz); }
      }
    }
    camera.position.set(cam.x, EYE, cam.z);
    camera.rotation.set(cam.pitch, cam.yaw, 0);
    if (Math.abs(camera.fov - cam.fov) > 0.01) { camera.fov = cam.fov; camera.updateProjectionMatrix(); }
    state.hotspots.forEach((h, i) => { const d = Math.hypot(h.position.x - cam.x, h.position.z - cam.z); h.visible = d > 0.5; h.scale.setScalar(1 + Math.sin(now / 500 + i) * 0.06); });
    renderer.render(scene, camera);
    const ri = roomIndexAt(cam.x, cam.z);
    const name = ri >= 0 ? state.P.rooms[ri][0] : ri === -1 ? state.P.out[0] : null;
    if (name && name !== lastRoom) { lastRoom = name; hooks.onRoom && hooks.onRoom(name, ri); }
    hooks.onCamera && hooks.onCamera(cam.x, cam.z, cam.yaw);
  }

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  }
  addEventListener('resize', () => active && resize());

  return {
    open(unit) {
      build(unit);
      resize();
      const { P, startX } = state;
      const outside = P.out && P.out[2] <= P.D + 0.01 ? P.D + Math.min(1.0, P.out[4] * 0.6) : P.D + 1.4;
      cam.x = startX; cam.z = outside; cam.yaw = 0; cam.pitch = -0.04; cam.fov = 74; lastRoom = null;
      glide = null; keys.clear();
      active = true;
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
      const ez = P.D - 0.75;
      const lookYaw = Math.atan2(-(P.W * 0.5 - startX), -(P.D * 0.3 - ez)) * 0.85;
      const fov = innerWidth / innerHeight < 1 ? 84 : 68;
      setTimeout(() => glideTo(startX, ez, { dur: 2400, fov, yaw: lookYaw }), 350);
    },
    goRoom(i) {
      if (!state) return;
      const spot = state.hotspots.find((h) => h.userData.room === i);
      if (spot) glideSpot(spot);
    },
    stop() { active = false; cancelAnimationFrame(raf); raf = 0; keys.clear(); },
    plan: () => state && state.P,
  };
}

import * as THREE from 'three';
import { makeCat } from './cat3d.js';
import { photoFacade } from './build_facade.js';
import { FAC } from './facades.js';
import { buildKiosk, stallGeo, photoMat } from './kiosk.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { clone as cloneRig } from 'three/addons/utils/SkeletonUtils.js';
import { Baker, mergeBoxes, uni , newUni } from './bake.js';
import { buildCrowd } from './crowd.js';
import { susita, setLite } from './car.js';
import { suv } from './suv.js';
import { scooter, van, booth } from './props3.js';
import { person, contact, makeMan } from './people.js';

let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const rr = (a, b) => a + R() * (b - a);
const HP = Math.PI / 2;

/* ---------- טקסטורות ---------- */
export function canvasTex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (!o.data) t.colorSpace = THREE.SRGBColorSpace;
  if (o.repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
const speck = (g, w, h, n, a, dark = true) => { for (let i = 0; i < n; i++) { const v = dark ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${R() * a})`; const s = rr(.5, 2.4); g.fillRect(R() * w, R() * h, s, s); } };
const blot = (g, w, h, n, rad, col) => { for (let i = 0; i < n; i++) { const x = R() * w, y = R() * h, r = rr(rad * .3, rad); for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { if (x + dx + r < 0 || x + dx - r > w || y + dy + r < 0 || y + dy - r > h) continue; const q = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2); } } };
let IMG = {};
// טקסטורה מצולמת כבסיס, ועליה צבע, כתמים וסדקים
const photo = (g, name, w, h, n) => { const im = IMG[name]; if (im) for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) g.drawImage(im, i * w / n, k * h / n, w / n, h / n); };
const tint = (g, w, h, col, mode = 'multiply', a = 1) => { g.globalCompositeOperation = mode; g.globalAlpha = a; g.fillStyle = col; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; };
const SRC = new Map(); export const shared = im => { const t = new THREE.Texture(); if (!im) return t; if (!SRC.has(im)) { const s = new THREE.Texture(im); s.needsUpdate = true; SRC.set(im, s.source); } t.source = SRC.get(im); return t; }; // תמונה אחת בזיכרון, גם כשמשתמשים בה בכמה מקומות
const imgTex = (name, rep = 1, srgb) => { const t = shared(IMG[name]); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.setScalar(rep); t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
const plaster = (col, base = 'plaster2_c', a = 1) => canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#ccc'; g.fillRect(0, 0, w, h); photo(g, base, w, h, 1); tint(g, w, h, col, 'multiply', a);
  blot(g, w, h, 12, 300, 'rgba(20,16,12,.16)');
  for (let i = 0; i < 26; i++) { const x = R() * w, y = R() * h, l = rr(100, 520), q = g.createLinearGradient(0, y, 0, y + l); q.addColorStop(0, 'rgba(12,10,8,.16)'); q.addColorStop(1, 'rgba(12,10,8,0)'); g.fillStyle = q; const W2 = rr(2, 9); for (let k = 0; k < 3; k++) g.fillRect(x + k * W2 * .5, y, W2 / (k + 1), l * (1 - k * .2)); }
}, { repeat: true });
// מפת בליטות מתוך תמונת גובה
const bumps = (size, draw, k = 2) => { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d', { willReadFrequently: true }); draw(g, size); const s = g.getImageData(0, 0, size, size).data, o = g.createImageData(size, size), H = (x, y) => s[(((y + size) % size) * size + (x + size) % size) * 4] / 255; for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const dx = (H(x - 1, y) - H(x + 1, y)) * k, dy = (H(x, y + 1) - H(x, y - 1)) * k, l = Math.hypot(dx, dy, 1), i = (y * size + x) * 4; o.data[i] = (dx / l * .5 + .5) * 255; o.data[i + 1] = (-dy / l * .5 + .5) * 255; o.data[i + 2] = (1 / l * .5 + .5) * 255; o.data[i + 3] = 255; } g.putImageData(o, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
const label = (txt, o = {}) => canvasTex(o.w || 512, o.h || 128, (g, w, h) => {
  if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, w, h); }
  if (o.border) { g.strokeStyle = o.border; g.lineWidth = h * .05; g.strokeRect(h * .07, h * .07, w - h * .14, h - h * .14); }
  const lines = [].concat(txt), lh = h / lines.length; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = o.fg || '#fff';
  lines.forEach((t, i) => { let s = lh * (o.size || .85); const f = () => g.font = `700 ${s}px Karantina, Heebo, Arial`; f(); while (g.measureText(t).width > w * .88 && s > 8) { s *= .94; f(); } g.fillText(t, w / 2, lh * (i + .54)); });
  if (o.dirt) { blot(g, w, h, 6, h * .7, 'rgba(0,0,0,.3)'); speck(g, w, h, 900, .4); }
});

/* ---------- אצווה: הכול מאלפי תיבות במעט קריאות ציור ---------- */
const GEO = { box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(.5, .5, 1, 12), sph: new THREE.SphereGeometry(.5, 12, 8), pln: new THREE.PlaneGeometry(1, 1) };
let PROPS = {}, PTINT = {};
class Batch {
  m = new Map();
  add(geo, mat, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) {
    const k = geo + mat.uuid; if (!this.m.has(k)) this.m.set(k, { geo, mat, l: [] });
    this.m.get(k).l.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));
  }
  box(...a) { this.add('box', ...a); } cyl(...a) { this.add('cyl', ...a); } sph(...a) { this.add('sph', ...a); } pln(...a) { this.add('pln', ...a); }
  buildBaked(group, B) { for (const { geo, g, mat, l } of this.m.values()) { if (mat.isMeshStandardMaterial) { const me = new THREE.Mesh(mergeBoxes(g || GEO[geo], l, geo, mat.userData.off), mat); me.castShadow = geo !== 'pln'; me.receiveShadow = true; me.frustumCulled = false; group.add(me); B.merged.push(me); } else { const im = new THREE.InstancedMesh(GEO[geo], mat, l.length); l.forEach((q, i) => im.setMatrixAt(i, q)); im.frustumCulled = false; group.add(im); (B.emissive ??= []).push({ im }); } } }
  prop(name, x, y, z, ry = 0, s = 1, tint, rx = 0, rz = 0) { // חפץ סרוק
    const src = PROPS[name]; if (!src) return; const M = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s));
    for (const { geometry, material } of src) { let mat = material; if (tint) { const k = material.uuid + tint; mat = PTINT[k] ??= Object.assign(material.clone(), { color: new THREE.Color(...tint) }); } const k = geometry.uuid + mat.uuid; if (!this.m.has(k)) this.m.set(k, { geo: 'prop', g: geometry, mat, l: [] }); this.m.get(k).l.push(M); }
  }
  build(group) { for (const { geo, g, mat, l } of this.m.values()) { const im = new THREE.InstancedMesh(g || GEO[geo], mat, l.length); l.forEach((q, i) => im.setMatrixAt(i, q)); im.castShadow = geo !== 'pln'; im.receiveShadow = true; im.frustumCulled = false; group.add(im); } }
}
const std = (color, roughness = .85, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...o });
const glow = (color, k = 1, o = {}) => { const c = new THREE.Color(color).multiplyScalar(k); return new THREE.MeshBasicMaterial({ color: c, ...o }); };
function wall(group, mat, x, y, z, w, h, d, tile = 4) {
  const geo = new THREE.BoxGeometry(w, h, d), uv = geo.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) uv.setXY(f * 4 + i, uv.getX(f * 4 + i) * dims[f][0] / tile, uv.getY(f * 4 + i) * dims[f][1] / tile);
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; group.add(m); return m;
}
const plate = (group, tex, x, y, z, w, h, ry, o = {}) => {
  const mat = o.lit ? new THREE.MeshBasicMaterial({ map: tex, transparent: !!o.alpha, color: new THREE.Color(1, 1, 1).multiplyScalar(o.lit) }) : std(0xffffff, .55, { map: tex, transparent: !!o.alpha });
  const m = new THREE.Mesh(GEO.pln, mat); m.position.set(x, y, z); m.scale.set(w, h, 1); m.rotation.y = ry; group.add(m); return m;
};
const halo = canvasTex(128, 128, (g, w) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.2, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); });
function flare(group, color, x, y, z, s, a = .5) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color, transparent: true, opacity: a, blending: THREE.AdditiveBlending, depthWrite: false })); m.position.set(x, y, z); m.scale.setScalar(s); group.add(m); return m; }

const vtmp = new THREE.Vector3();
export function buildWorld(scene, low, A) {
  IMG = A.img; PROPS = {}; PTINT = {};
  A.g.props.scene.updateMatrixWorld(true); A.g.props.scene.traverse(n => { const nm = n.name.match(/^prop_(\w+)/); if (nm) { PROPS[nm[1]] = []; n.traverse(q => { if (q.isMesh) { q.material.userData.avg = .28; q.material.side = THREE.FrontSide; if (q.material.transparent) { q.material.transparent = false; q.material.alphaTest = .5; } PROPS[nm[1]].push({ geometry: q.geometry, material: q.material }); } }); } });
  A.g.booth.scene.updateMatrixWorld(true); A.g.booth.scene.traverse(q => { if (q.isMesh) { q.material.userData.avg = .4; for (const k of ['position', 'normal', 'uv']) { const o = q.geometry.attributes[k], s = o.itemSize, f = new Float32Array(o.count * s); for (let i = 0; i < o.count; i++) for (let j = 0; j < s; j++) f[i * s + j] = o[['getX', 'getY', 'getZ'][j]](i); q.geometry.setAttribute(k, new THREE.BufferAttribute(f, s)); } q.geometry.applyMatrix4(q.matrixWorld); PROPS.booth = [{ geometry: q.geometry, material: q.material }]; } });
  const W = { solids: [], tick: [], people: {}, pts: {} };
  const B = W.baker = new Baker();
  const solid = (x0, x1, z0, z1, id) => { const s = { x0, x1, z0, z1, id }; W.solids.push(s); return s; };

  /* ---------- בריכת אורות קבועה שעוברת בין הסצנות ---------- */
  const hemi = new THREE.HemisphereLight(0x6f8db0, 0x2a2018, .75); scene.add(hemi);
  const moon = new THREE.DirectionalLight(0x86a6d0, .55); moon.position.set(-14, 30, 16); moon.target.position.set(0, 0, -4); scene.add(moon, moon.target);
  moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -26, right: 26, top: 32, bottom: -32, near: 1, far: 70 }); moon.shadow.bias = -.0008; moon.shadow.normalBias = .04;
  const pool = Array.from({ length: 8 }, () => { const l = new THREE.PointLight(0xffffff, 0, 20, 1.8); scene.add(l); return l; });
  const lamp = (i, col, k, d, x, y, z) => { const l = pool[i]; l.color.set(col); l.userData.k = l.intensity = k; l.distance = d; l.position.set(x, y, z); };

  W.lamp = lamp; W.nightStreet = () => { for (const l of pool) l.visible = true; hemi.groundColor.set(0x2a2018); };

  /* =================== הרחוב =================== */
  const street = new THREE.Group(), b = new Batch(); scene.add(street); W.street = street;
  const metal = std(0x3b4046, .45, { metalness: .6 }), dark = std(0x17191c, .6), rust = std(0x5e4130, .9), wood = std(0xb09070, .7, { map: imgTex('wood_c', 1, 1), normalMap: imgTex('wood_n', 1) }), white = std(0xa9a596, .8), concrete = std(0x6a6863, .95), rubber = std(0x0e0e0f, .8), chrome = std(0xa7adb2, .2, { metalness: .9 });
  const shutterTex = canvasTex(256, 256, (g, w, h) => { for (let y = 0; y < h; y += 16) { const q = g.createLinearGradient(0, y, 0, y + 16); q.addColorStop(0, '#8f9599'); q.addColorStop(.7, '#5d6367'); q.addColorStop(1, '#24272a'); g.fillStyle = q; g.fillRect(0, y, w, 16); } blot(g, w, h, 10, 70, 'rgba(60,30,10,.35)'); });
  const shT = (n, c, rx, ry2) => { const a = imgTex(n + '_c', 1, 1), q = imgTex(n + '_n', 1); a.repeat.set(rx, ry2); q.repeat.set(rx, ry2); const m = std(c, .5, { map: a, normalMap: q, metalness: .25 }); m.userData.avg = .3; return m; }; const shutter = shT('sh1', 0xd8dde0, 2, 1.3), shutter2 = shT('sh2', 0xa9c4b4, 2, 1.3);
  const win = [['#ffcf8a', '#c98236'], ['#ffe2b0', '#d79a52'], ['#bcd6ff', '#5c7fb8']].map(([a, c], i) => new THREE.MeshBasicMaterial({ map: canvasTex(64, 96, (g, w, h) => {
    const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, a); q.addColorStop(1, c); g.fillStyle = q; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(70,30,10,.55)'; if (i === 0) { g.fillRect(0, 0, 15, h); g.fillRect(w - 13, 0, 13, h); } if (i === 1) for (let y = 0; y < h * .6; y += 5) g.fillRect(0, y, w, 2);
    if (i === 2) { g.fillStyle = 'rgba(10,20,40,.7)'; g.beginPath(); g.arc(24, 58, 8, 0, 7); g.fill(); g.fillRect(12, 66, 24, 30); }
  }) , color: new THREE.Color(1.15, 1.15, 1.15) }));
  const glassDark = std(0x10161d, .12, { metalness: .5 });

  const plN = imgTex('plaster_n', 3), concN = imgTex('concrete_n', 1); concrete.normalMap = concN;
  function facade(s, z0, z1, h, col, o = {}) {
    const mat = std(0xffffff, .9, { map: plaster(col, o.t + '_c'), normalMap: imgTex(o.t + '_n', 1), normalScale: new THREE.Vector2(1.5, 1.5) }), w = z1 - z0, zc = (z0 + z1) / 2, g0 = o.open ? 3.5 : 0;
    mat.userData.avg = .32; const fw = wall(street, mat, s * 12, (h + g0) / 2, zc, 8, h - g0, w); B.quad(fw, s < 0 ? 0 : 1); if (o.open) B.quad(fw, 3); if (s < 0 && z0 === 0) B.quad(fw, 5); if (s < 0 && z1 === -1.6) B.quad(fw, 4);
    const X = d => s * (8 - d), ry = -s * HP, n = Math.max(2, Math.round(w / 2.7));
    b.box(concrete, X(.08), h + .1, zc, .5, .3, w + .1); b.box(concrete, X(.04), 3.5, zc, .22, .16, w);
    if (!o.open) b.box(concrete, X(.03), .3, zc, .1, .6, w);
    for (let y = 5.1; y < h - 1; y += 3.1) for (let i = 0; i < n; i++) {
      const z = z0 + (i + .5) * w / n, lit = R() < .34, balc = R() < .3, H = balc ? 2.1 : 1.45, yy = balc ? y - .3 : y;
      b.box(white, X(.04), yy, z, .12, H + .16, 1.26); b.pln(lit ? win[Math.floor(R() * 3)] : glassDark, X(.115), yy, z, 1.1, H, 1, 0, ry); b.box(white, X(.13), yy, z, .04, H, .05);
      if (balc) {
        b.box(concrete, X(.55), y - 1.42, z, 1.1, .13, 2.1); b.box(metal, X(1.06), y - .45, z, .05, .05, 2.1);
        for (let k = -5; k <= 5; k++) b.box(metal, X(1.06), y - .9, z + k * .2, .025, .9, .025);
        for (const e of [-1, 1]) b.box(metal, X(.56), y - .45, z + e * 1.04, 1, .05, .05);
        if (R() < .6) for (let k = 0; k < 5; k++) b.box(std([0x8a3b32, 0x9f9a88, 0x38506a, 0x6b6140][k % 4]), X(1.12), y - .82, z - .7 + k * .34, .02, rr(.4, .75), .26);
      } else {
        b.box(concrete, X(.14), y - .82, z, .3, .08, 1.4);
        if (R() < .35) { b.prop(R() < .5 ? 'ac' : 'acr', X(.27), y - 1.24, z, ry, 1.05); }
        else if (R() < .4) for (const e of [-1, 1]) b.box(shutter2, X(.12), y, z + e * .9, .05, 1.45, .55);
      }
    }
    b.cyl(rust, X(.12), h / 2 + 1.8, z0 + .3, .13, h - 3.6, .13);
    b.cyl(white, s * 11, h + 1.4, zc - 1, 1.1, 1.6, 1.1); b.cyl(white, s * 11.6, h + 1.2, zc + 1.4, .8, 1.3, .8);
    solid(s < 0 ? -16 : 8, s < 0 ? -8 : 16, z0, z1);
  }
  const door = (s, z, tint, lit) => { const X = d => s * (8 - d), ry = -s * HP; b.box(concrete, X(.01), 1.38, z, .1, 2.7, 1.5); b.box(dark, X(.03), 1.35, z, .1, 2.3, 1.08); b.prop('door', X(.075), .19, z, ry, [1.06, 1.04, 1], tint); b.box(concrete, X(.35), .095, z, .8, .19, 1.7);
    if (lit) { b.prop('sconce', X(.02), 2.86, z, ry, 1.05); b.sph(glow(0xffcf94, 2.4), X(.12), 2.86, z, .1, .2, .1); flare(street, 0xffb06a, X(.45), 2.86, z, 1.5, .38); B.lights.push([X(.42), 2.86, z, 0xffb068, 5.5, 9, 0, .08, 0]); } };
  const roll = (s, z, w, m, graf) => { if (graf) { b.box(dark, s * 7.98, 1.7, z, .06, 3.1, w); b.prop('shutG', s * 7.93, .16, z, -s * HP, [w / 2.1, 1.66, 1]); return; } b.box(m, s * 7.95, 1.6, z, .12, 2.9, w); b.box(rust, s * 7.88, 3.12, z, .34, .36, w + .2); for (const e of [-1, 1]) b.box(metal, s * 7.9, 1.6, z + e * w / 2, .16, 2.95, .1); };

  const fx = { street, b, B, std, plasterN: IMG.pB_n ? imgTex('pB_n', 1) : plN, metal, win, frame: std(0x8d8a80, .7), R };
  const house = (n, s, z0, z1, t, o = {}) => { // קומת קרקע מטויחת, ומעליה הבניין מהתמונה
    fx.img = IMG['f' + n]; const f = photoFacade(fx, n, s, z0, z1), w = z1 - z0, zc = (z0 + z1) / 2, hex = '#' + f.col.map(v => Math.min(255, Math.round(v * 1.12)).toString(16).padStart(2, '0')).join('');
    const up = std(0x8f8676, .95); const um = wall(street, up, s * 12, (f.h + 3.5) / 2, zc, 7.98, f.h - 3.5, w); B.boxes.push([s * 12, (f.h + 3.5) / 2, zc, 7.94, f.h - 3.5, w - .02, 0, 0x6a6458]);
    if (!o.open) { const m = std(0xffffff, .9, { map: plaster(hex, t + '_c'), normalMap: imgTex(t + '_n', 1), normalScale: new THREE.Vector2(1.5, 1.5) }); m.userData.avg = .32; const fw = wall(street, m, s * 12, 1.75, zc, 8, 3.5, w); B.quad(fw, s < 0 ? 0 : 1); if (s < 0 && z0 === 0) { B.quad(fw, 5); B.quad(um, 5); } if (s < 0 && z1 === -1.6) { B.quad(fw, 4); B.quad(um, 4); } b.box(concrete, s * 7.97, .3, zc, .1, .6, w); }
    const X = d => s * (8 - d); b.box(concrete, X(.1), f.h + .08, zc, .5, .2, w + .06); b.box(concrete, X(.06), 3.5, zc, .26, .18, w);
    b.cyl(white, s * 11, f.h + 1, zc - 1, 1.1, 1.6, 1.1); b.cyl(white, s * 11.6, f.h + .9, zc + 1.4, .8, 1.3, .8); for (const e of [-3, 2.4]) { b.box(chrome, s * 10.4, f.h + .7, zc + e, .05, 1, 1.5, 0, 0, s * .7); }
    if (s < 0) solid(-16, -8, z0, z1); else if (!o.free) solid(8, 16, z0, z1); };
  house('L1', -1, 12, 25, 'pA'); house('L2', -1, 0, 12, 'pB'); house('L3', -1, -13.4, -1.6, 'pC'); house('L4', -1, -28, -13.4, 'pD');
  house('R1', 1, 10, 25, 'pD'); house('R2', 1, -4, 10, 'pC', { open: 1, free: 1 }); house('R3', 1, -18, -4, 'pE'); house('R4', 1, -28, -18, 'pA');
  door(-1, 15, [1.5, 2.4, 1.9], 1); roll(-1, 20, 4.4, shutter); door(-1, 2.2, [3.6, 1.35, 1.05], 1); roll(-1, 7.6, 4.6, shutter2, 1);
  door(-1, -3.9, [1.2, 1.9, 2.9], 1); roll(-1, -9.2, 4.6, shutter); door(-1, -17, [2.2, 1.9, 1.5], 0); roll(-1, -23, 4.6, shutter2, 1);
  roll(1, 21.5, 4, shutter); roll(1, -24.6, 3.6, shutter);
  // מלון: כניסה
  fx.img = IMG.fHT; photoFacade(fx, 'HT', 1, -12.45, -9.55, .17); for (const z of [-11.83, -10.12]) { b.sph(glow(0xffb95e, 2.4), 7.72, 3.0, z, .09, .14, .09); flare(street, 0xffa850, 7.5, 3, z, 1.2, .3); } B.lights.push([7.5, 3, -11.83, 0xffb068, 3.4, 9, 0, .08, 0], [7.5, 3, -10.12, 0xffb068, 3.4, 9, 0, .08, 0]); b.box(rust, 7.4, .17, -11, 1, .03, 2.2); b.box(concrete, 7.82, .1, -11, .4, .16, 2);
  // מספרי בתים
  const num = (n, s, z) => { plate(street, label(n, { w: 128, h: 128, bg: '#123a63', border: '#e9e4d4', size: .95 }), s * 7.84, 2.15, z, .52, .52, -s * HP, { lit: .8 }); };
  num('9', -1, 13.85); num('11', -1, 1.05); num('15', -1, -2.75); num('17', -1, -15.8); num('10', 1, 11); num('12', 1, 9.6); num('14', 1, -8.8); num('16', 1, -19);
  const sign = (t, s, z, w, bg, fg, y = 3.95) => { b.box(dark, s * 7.8, y, z, .3, .82, w + .1); plate(street, label(t, { w: 1024, h: 192, bg, fg, dirt: 1 }), s * 7.64, y, z, w, .74, -s * HP); };
  sign('מכבסת הגפן', -1, 7.6, 4.4, '#d9d3c0', '#1f4f6f'); sign('חשמל וכלי בית', -1, 20, 4.2, '#8b2a20', '#f1e3c0'); sign('ירקות יוסי', -1, -9.2, 4.2, '#275a36', '#f3ecd0'); sign('שען', 1, -24.6, 3.4, '#1d2430', '#d8b56a'); sign('מוסך ריף', 1, 3, 6, '#20262c', '#ff9d3c', 3.98);

  /* הקיר שבין 11 ל־15 */
  const brickM = std(0xb8aaa0, .95, { map: imgTex('brk_c', 1, 1), normalMap: imgTex('brk_n', 1), normalScale: new THREE.Vector2(1.4, 1.4) });
  brickM.userData.avg = .25; B.quad(W.back13 = wall(street, brickM, -11, 7, -.8, 4, 14, 1.6, 2), 0); W.openYard = () => { gap.x0 = gap.x1 = 99; for (const s of W.solids) if (s.x0 === -17) s.x0 = s.x1 = 99; W.yard = true; }; const gap = solid(-13, -9, -1.7, .1); W.gap = gap;
  const secret = new THREE.Group(); street.add(secret); W.secret = secret;
  B.quad(wall(secret, brickM, -8.97, 1.25, -.8, .12, 2.5, 1.3, 2), 0);
  b.box(metal, -8.98, 1.3, -.1, .1, 2.7, .1); b.box(metal, -8.98, 1.3, -1.5, .1, 2.7, .1); b.box(metal, -8.98, 2.6, -.8, .1, .1, 1.5);
  const liftGlow = new THREE.Mesh(GEO.pln, new THREE.MeshBasicMaterial({ map: canvasTex(256, 512, (g, w, h) => {
    const q = g.createRadialGradient(128, 90, 10, 128, 160, 380); q.addColorStop(0, '#ffdf9e'); q.addColorStop(.3, '#b9772f'); q.addColorStop(1, '#2b1708'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(30,14,4,.55)'; g.fillRect(0, 0, 44, h); g.fillRect(w - 44, 0, 44, h); g.fillStyle = '#1c0f06'; g.beginPath(); g.moveTo(0, h); g.lineTo(44, h - 70); g.lineTo(w - 44, h - 70); g.lineTo(w, h); g.fill();
    g.fillStyle = '#fff0cc'; g.fillRect(88, 26, 80, 12); g.fillStyle = '#8a5a24'; for (let i = 0; i < 5; i++) g.fillRect(64 + i * 32, 90, 3, 350); g.fillRect(44, 270, w - 88, 6);
  }) })); liftGlow.position.set(-8.985, 1.25, -.8); liftGlow.scale.set(1.3, 2.5, 1); liftGlow.rotation.y = HP; liftGlow.visible = false; street.add(liftGlow); W.liftGlow = liftGlow;
  const box = new THREE.Group(); box.position.set(-8.86, 1.4, -1.28); secret.add(box);
  box.add(new THREE.Mesh(new THREE.BoxGeometry(.1, .3, .22), std(0x54392a, .9))); const led = new THREE.Mesh(new THREE.BoxGeometry(.02, .05, .12), glow(0x55ff90, 1.4)); led.position.set(.055, .07, 0); led.visible = false; box.add(led); W.led = led;
  const mark = plate(secret, canvasTex(128, 128, g => { g.strokeStyle = 'rgba(235,230,215,.8)'; g.lineWidth = 6; g.strokeRect(24, 40, 80, 52); g.beginPath(); g.moveTo(24, 40); g.lineTo(64, 70); g.lineTo(104, 40); g.stroke(); }), -8.9, 1.75, -.55, .5, .5, HP, { alpha: 1 }); mark.material.roughness = 1;

  /* קיוסק */
  const kz = 16, green = std(0x2f5a49, .6), cream = std(0xcfc3a2, .7);
  const kx = 3.7; for (const s of [-1, 1]) b.box(green, 7.2, 1.62, kz + s * (kx / 2 + .03), 1.7, 2.92, .08);
  b.box(cream, 7.96, 1.6, kz, .08, 2.9, kx); b.box(green, 7.2, 3.02, kz, 1.7, .1, kx + .1); b.box(cream, 7.2, 2.95, kz, 1.6, .03, kx);
  const kiosk = buildKiosk(street, IMG.kiosk, kz);
  const goods = [['#8f3325', 'קפה'], ['#b98630', 'חלבה'], ['#33604a', 'תה'], ['#32506f', 'סרדין'], ['#c4b88f', 'קמח'], ['#5d3350', 'ריבה']].map(([c, t]) => std(0xffffff, .5, { map: canvasTex(128, 128, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,245,220,.85)'; g.fillRect(0, 38, w, 46); g.fillStyle = c; g.font = '700 44px Karantina, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 32, 63); g.fillText(t, 96, 63); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, w, 8); g.fillRect(0, h - 8, w, 8); speck(g, w, h, 300, .3); }) }));
  b.prop('kettle', 6.46, 1.36, kz - 1.32, -1.2, 1.2); b.prop('crate', 6.75, .16, kz + 2.35, .3, 1.15); b.prop('crate', 6.78, .46, kz + 2.37, .15, 1.15); b.prop('chair', 6.9, .16, kz + 3.2, -1.9, 1);
  b.sph(glow(0xffd392, 3), 6.9, 2.5, kz + .7, .06, .075, .06); flare(street, 0xffa850, 6.4, 2.45, kz + .7, 1.6, .12);
  solid(6.0, 8, kz - 1.95, kz + 1.95);
  const sabo = person(A.g.sabo, { arms: .2 }); sabo.userData.smile = .2; sabo.position.set(7.02, .29, kz - .15); sabo.rotation.y = -HP; street.add(sabo); W.people.sabo = sabo;

  /* מוסך */
  const inner = std(0xffffff, .9, { map: plaster('#c8d2d6', 'cw_c'), normalMap: imgTex('cw_n', 1), emissive: 0x0c1014 });
  inner.userData.avg = .4; B.quad(wall(street, inner, 14.6, 1.75, 3, .2, 3.5, 14), 1); { const a = wall(street, inner, 11.4, 1.75, 9.4, 6.6, 3.5, 1.2), c = wall(street, inner, 11.4, 1.75, -3.4, 6.6, 3.5, 1.2); B.quad(a, 5); B.quad(a, 1); B.quad(c, 4); B.quad(c, 1); }
  solid(14.4, 16, -4, 10); solid(8, 16, 8.8, 10); solid(8, 16, -4, -2.8);
  const gf = new THREE.Mesh(new THREE.PlaneGeometry(8, 14), std(0x9a9a9a, .35, { map: imgTex('cf_c', 3, 1), normalMap: imgTex('cf_n', 3), roughness: .38 })); gf.rotation.x = -HP; gf.position.set(11.8, .165, 3); street.add(gf); gf.material.userData.avg = .3; B.quad(gf);
  const tube = glow(0xe6f1ff, 2.6); b.box(tube, 11, 3.38, 1.2, .14, .06, 2.4); b.box(tube, 11, 3.38, 5.4, .14, .06, 2.4);
  b.box(wood, 14, .95, 5.6, .8, .08, 4); for (const z of [3.8, 7.4]) b.box(metal, 14, .5, z, .6, .9, .08);
  b.box(dark, 14.05, .55, -1.2, .55, .75, .9); b.prop('chest', 14.05, 1.12, -1.2, -HP, 1.25); b.prop('cart', 9.6, .165, 7.6, .35, 1); b.prop('rack', 14.1, .165, 4.1 - 1.35, -HP, 1.05); b.prop('vice', 13.85, 1.09, 6.6, -HP, 1.1); b.prop('truck', 13.6, .165, -2.3, -.5, 1); for (const [n, y, dz] of [['spray', .54, -.2], ['spray', .54, .02], ['spray', 1.02, .1], ['tomato', 1.02, -.15], ['crate', 1.5, 0]]) b.prop(n, 14.05, .165 + y, 2.75 + dz, rr(0, 3), n === 'crate' ? 1 : 1.2);
  { const tm = std(0xffffff, .7, { map: imgTex('tools', 1, 1) }); tm.userData.avg = .3; const t = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.33), tm); t.position.set(14.47, 2.2, 5.6); t.rotation.y = -HP; street.add(t); B.quad(t); }
  for (let i = 0; i < 4; i++) b.prop('tyre', 12.9 + rr(-.03, .03), .26 + i * .17, 8.25, rr(0, 6), 1.1, undefined, HP); b.prop('tyre', 13.75, .5, 8.55, .3, 1.1, undefined, -.25);
  b.prop('drum', 14, .165, 7.7, 1, 1); b.prop('drum2', 8.7, .165, -2.3, 2, 1);
  plate(street, label(['פתוח', 'כל הלילה'], { w: 256, h: 192, bg: '#ff9d3c', fg: '#17120c' }), 14.46, 2.7, 1.2, 1.2, .9, -HP);
  const reef = person(A.g.reef, { anim: 'Lean on wall' }); reef.position.set(11.3, .16, 8.42); reef.rotation.y = Math.PI; reef.userData.smile = .35; street.add(reef); W.people.reef = reef; solid(11, 11.6, 7.9, 8.8);

  /* מכוניות */
  setLite(low); let susN = 0;
  function car(x, z, col, ry, y = 0, kind = 'susita') {
    const g = new THREE.Group(), m = kind === 'scooter' ? scooter() : kind === 'vvan' ? van() : kind === 'suv' ? suv() : kind === 'susita' ? susita(col, ['600-23', '512-77', '348-06'][susN++ % 3]) : cloneRig(A.g[kind].scene); m.updateMatrixWorld(true); let low = 0; const bx = new THREE.Box3().setFromObject(m); low = bx.min.y; m.position.set(-(bx.min.x + bx.max.x) / 2, -low, -(bx.min.z + bx.max.z) / 2); g.add(m);
    if (0) m.traverse(n => { if (!n.isMesh) return; n.frustumCulled = false; n.castShadow = !/glass/i.test(n.material.name); if (/paint/i.test(n.material.name)) { n.material = n.material.clone(); n.material.map = null; n.material.color.set(col); n.material.metalness = .35; n.material.roughness = .3; } n.material.envMapIntensity = 1.3; if (kind === 'scooter') { n.material = n.material.clone(); n.material.color.set(col); n.material.roughness = .36; n.material.envMapIntensity = 1; } });
    const c = contact(kind === 'scooter' ? 1 : 2.7, kind === 'scooter' ? 2.2 : 5.4, .9); c.position.y = .02; g.add(c); g.position.set(x, y, z); g.rotation.y = ry; street.add(g); (W.cars ??= []).push(g); if (kind !== 'scooter') { const H2 = kind === 'vvan' ? 2.1 : 1.35; B.boxes.push([x, y + .55, z, 1.65, .62, 3.9, ry, col], [x, y + .6 + H2 / 2 - .2, z, 1.4, H2 - .7, kind === 'vvan' ? 3.8 : 1.9, ry, 0x14181c]); } return g;
  }
  car(-3.9, 6.5, 0xf4efe6, 0, 0, 'suv'); solid(-4.85, -2.95, 4.3, 8.7); car(-3.9, -10.5, 0x40525f, Math.PI, 0, 'vvan'); solid(-4.85, -2.95, -12.7, -8.3); car(3.95, -12, 0x9cc4cc, 0); solid(3, 4.9, -14.2, -9.8);
  car(3.95, -20.1, 0x2c4636, 0); // במקום המכונית המכוסה
  { const t = booth(); t.position.set(-7.3, .16, 4.5); t.rotation.y = HP; street.add(t); W.booth3 = t; }
  car(12.2, 1, 0xd9785a, HP, .16); solid(10, 14.4, 0, 2);

  /* הקטנוע של נועם */
  { car(1.7, 22.4, 0xffffff, .5, 0, 'scooter'); solid(1.1, 2.3, 21.6, 23.2); W.scooterFlash = flare(street, 0xff8a20, 1.7, .9, 22.4, 3, 0); }

  /* שעון עצור 7:00 */
  const clock = canvasTex(512, 512, g => { g.translate(256, 256); g.fillStyle = '#f0e6cd'; g.beginPath(); g.arc(0, 0, 250, 0, 7); g.fill(); g.fillStyle = '#1a1712'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 82px Karantina, Arial'; for (let i = 1; i < 13; i++) g.fillText(i, Math.sin(i * Math.PI / 6) * 196, -Math.cos(i * Math.PI / 6) * 196 + 5); g.lineCap = 'round'; g.strokeStyle = '#1a1712'; const hand = (a, l, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(a) * l, -Math.cos(a) * l); g.stroke(); }; hand(7 * Math.PI / 6, 112, 20); hand(0, 160, 12); g.beginPath(); g.arc(0, 0, 17, 0, 7); g.fill(); g.strokeStyle = 'rgba(30,25,20,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-190, -90); g.lineTo(-60, 10); g.lineTo(-90, 90); g.moveTo(-60, 10); g.lineTo(50, -150); g.stroke(); });
  { const g = new THREE.Group(); const rim = new THREE.Mesh(new THREE.CylinderGeometry(.82, .82, .3, 40), std(0x23201c, .4, { metalness: .6 })); rim.rotation.x = HP; g.add(rim);
    for (const e of [0, Math.PI]) { const f = new THREE.Mesh(new THREE.CircleGeometry(.74, 40), new THREE.MeshBasicMaterial({ map: clock, color: 0xd8cbb0 })); f.position.z = e ? -.16 : .16; f.rotation.y = e; g.add(f); }
    g.position.set(6.3, 3.9, -21.4); street.add(g); b.box(dark, 7.4, 3.9, -21.4, 1.1, .09, .09); b.box(dark, 7.4, 4.5, -21.4, 1.3, .06, .06, 0, 0, -.45); }

  /* ניאון המלון: רק "ארבע" דולק */
  const neon = (t, w, c) => { const m = new THREE.MeshBasicMaterial({ map: canvasTex(512, 256, (g, W2, h) => { g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 230; g.font = `700 ${s}px Karantina, Arial`; while (g.measureText(t).width > 470) g.font = `700 ${s *= .94}px Karantina, Arial`; g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 9; g.strokeText(t, W2 / 2, h * .53); }), color: c, transparent: true, depthWrite: false, side: THREE.DoubleSide }); const q = new THREE.Mesh(GEO.pln, m); q.scale.set(w, w / 2, 1); return q; };
  const ns = new THREE.Group(); ns.position.set(6.75, 6.1, -7.4); ns.rotation.y = -.42; street.add(ns);
  { const bk = new THREE.Mesh(GEO.box, std(0x191314, .7)); bk.scale.set(2.5, 3.9, .16); ns.add(bk); const fr = new THREE.Mesh(GEO.box, metal); fr.scale.set(2.62, 4.02, .1); ns.add(fr); }
  const off = new THREE.Color(.16, .07, .07), on = new THREE.Color(3.2, .55, .35);
  const n1 = neon('מלון', 2.3, off.clone()), n2 = neon('ארבע', 2.3, on.clone()), n3 = neon('רוחות', 2.3, off.clone()); n1.position.set(0, 1.25, .1); n2.position.set(0, 0, .1); n3.position.set(0, -1.25, .1); ns.add(n1, n2, n3);
  const nf = flare(street, 0xff3a24, 6.6, 6.1, -7.1, 5, .22); b.box(metal, 7.6, 7.4, -7.5, 1, .08, .08); b.box(metal, 7.6, 4.8, -7.5, 1, .08, .08);
  W.tick.push(t => { const dead = Math.sin(t * 31) * Math.sin(t * 2.3) > .93 ? .5 : 0; n1.material.color.copy(off).lerp(on, dead); n3.material.color.copy(off).lerp(on, Math.sin(t * 23 + 2) * Math.sin(t * 1.7) > .95 ? .4 : 0); const k = Math.sin(t * 47) > .985 ? .55 : 1; n2.material.color.copy(on).multiplyScalar(k); nf.material.opacity = .22 * k; if (W.mode === 'street') pool[6].intensity = pool[6].userData.k * k; });

  /* פנסי רחוב */
  const lampPos = [[-5.7, 18], [5.6, 9.2], [-5.7, -5.6], [5.6, -17]]; W.lampHeads = [];
  lampPos.forEach(([x, z]) => { const s = Math.sign(x); b.cyl(dark, x, 2.8, z, .13, 5.6, .13); b.cyl(dark, x, .35, z, .26, .7, .26); b.box(dark, x - s * .6, 5.55, z, 1.3, .08, .08); b.box(dark, x - s * 1.2, 5.5, z, .56, .12, .26); const hd = new THREE.Mesh(GEO.box, glow(0xffb665, 4)); hd.scale.set(.44, .04, .18); hd.position.set(x - s * 1.2, 5.43, z); street.add(hd); const f = flare(street, 0xff9a40, x - s * 1.2, 5.4, z, 5, .33); W.lampHeads.push([hd, f]); solid(x - .15, x + .15, z - .15, z + .15);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(2.7, 5.4, 28, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec2 u;varying vec3 n,v;void main(){vec3 q=n/max(length(n),1e-3);float f=clamp(abs(dot(q,v)),0.,1.);float a=clamp(u.y*u.y,0.,1.)*f*f*.13;gl_FragColor=vec4(vec3(1.,.62,.3)*a,1.);}' })); cone.position.set(x - s * 1.2, 2.72, z); street.add(cone); W.lampHeads.at(-1).push(cone); });

  /* כבלים וכביסה */
  for (let i = 0; i < 9; i++) { const z = 22 - i * 5.6 + rr(-1, 1), y = rr(7, 10), z2 = z + rr(-3, 3); const pts = Array.from({ length: 15 }, (_, k) => { const t = k / 14; return new THREE.Vector3(-8 + 16 * t, y - Math.sin(t * Math.PI) * 1.1, z + (z2 - z) * t); }); street.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, .018, 4), dark)); }

  /* פחים, ארגזים, חתול */
  for (const [x, z] of [[-7.2, 11], [-7.2, 10.2], [7.2, -20], [-7.2, -12.6]]) { b.prop(R() < .5 ? 'can' : 'canr', x, .22, z, rr(0, 6), 1.02); solid(x - .4, x + .4, z - .4, z + .4); }
  const cardb = std(0x8a6a45, .95); for (const [x, y, z, s] of [[7.1, .4, 12.6, .5], [7.2, .85, 12.7, .4], [6.5, .36, 12.4, .4], [-7.3, .4, -7, .5], [-7.2, .4, -11.7, .48]]) b.prop('box', x, { .4: .16, .85: .58, .36: .16 }[y], z, rr(-.5, .5) + HP, s * 2.5); solid(6.2, 8, 12, 13);
  { // החתול: גוף ושלד אמיתיים. מי שמזיז אותו רק משנה מקום, וההליכה נגזרת מהתנועה
    const c = makeCat(A.g.cat, low); c.scale.setScalar(1.12); c.add(contact(.2, .5, .5)); { const lid = new THREE.Mesh(new THREE.CylinderGeometry(.315, .325, .028, 36), std(0x4a4340, .55, { metalness: .5 })); lid.position.set(-7.2, 1.128, 11); lid.receiveShadow = true; street.add(lid); } c.position.set(-7.2, 1.15, 11); c.rotation.y = HP; W.cat = c; street.add(c); let px = c.position.x, pz = c.position.z;
    W.tick.push((t, dt, cam) => { if (W.mode !== 'street' || dt <= 0) return; const dx = c.position.x - px, dz = c.position.z - pz, d = Math.hypot(dx, dz); px = c.position.x; pz = c.position.z; const sp = d > .9 ? 0 : d / Math.max(dt, .001); let w = 0; if (sp > .05) { w = Math.atan2(dx, dz) - c.rotation.y; w = Math.atan2(Math.sin(w), Math.cos(w)); c.rotation.y += w * Math.min(1, dt * 7); } if (Math.hypot(cam.position.x - px, cam.position.z - pz) < 26) c.userData.animate(dt, sp, w, cam, W.day ? .95 : 1.02); }); }
  // טיול רגוע: הולך בין נקודות, יושב, וממשיך
  W.stroll = pts => { let i = 0, rest = 1.5; const c = W.cat; W.tick.push((t, dt, cam) => { if (W.mode !== 'street') return; rest -= dt; const near = Math.hypot(cam.position.x - c.position.x, cam.position.z - c.position.z) < 1.7; if (rest > 0 || near) return; const [x, z] = pts[i], dx = x - c.position.x, dz = z - c.position.z, d = Math.hypot(dx, dz); if (d < .05) { i = (i + 1) % pts.length; rest = Math.random() < .55 ? 3 + Math.random() * 6 : 0; return; } const v = Math.min(d, dt * .52); c.position.x += dx / d * v; c.position.z += dz / d * v; c.position.y = Math.abs(c.position.x) > 4.95 ? .165 : .01; }); };

  /* קצוות הרחוב */
  const corr = std(0x7d8688, .5, { metalness: .3, map: imgTex('cor_c', 1, 1), normalMap: imgTex('cor_n', 1) }); corr.userData.avg = .25;
  for (let i = 0; i < 16; i++) b.box(corr, -7.5 + i, 1.25, -27.4 + (i % 2) * .06, .98, 2.5, .05); solid(-9, 9, -30, -27);
  plate(street, label(['אתר הריסה', 'פינוי השכונה בעוד 30 יום'], { w: 768, h: 384, bg: '#d9a514', fg: '#15120c', border: '#15120c', dirt: 1, size: .7 }), -1.2, 1.55, -27.3, 3.6, 1.7, 0);
  b.box(std(0xc79a1a, .6), 3, 14, -36, .8, 28, .8); b.box(std(0xc79a1a, .6), -4, 27, -36, 26, .7, .7); b.sph(glow(0xff2a1a, 4), 3, 28.6, -36, .4, .4, .4); flare(street, 0xff2a1a, 3, 28.6, -36, 4, .6);
  for (let i = 0; i < 6; i++) b.prop('barrier', -4.1 + i * 1.62 + rr(-.05, .05), 0, 26 + rr(-.1, .1), rr(-.06, .06));
  solid(-9, 9, 25.4, 30); solid(-17, -16, -30, 30);
  const cityTex = (n, hue) => canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#090d13'; g.fillRect(0, 0, w, h); for (let y = 4; y < h; y += 8) for (let x = 4; x < w; x += 8) if (R() < n) { g.fillStyle = `hsla(${hue + rr(-8, 12)},75%,${rr(45, 75)}%,${rr(.3, .95)})`; g.fillRect(x, y, 4, 5); } });
  const city = [.16, .1, .3].map((n, i) => new THREE.MeshBasicMaterial({ map: cityTex(n, i === 2 ? 205 : 36), fog: false, color: 0x8a94a4 }));
  if (IMG.skyline) { const sk = new THREE.MeshBasicMaterial({ map: imgTex('skyline', 1, 1), transparent: true, fog: false, depthWrite: false, color: 0xd8dce4 }); for (const [z, ry, x] of [[-74, 0, 6], [66, Math.PI, 0]]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(112, 31), sk); q.position.set(x, 12.5, z); q.rotation.y = ry; q.renderOrder = -2; street.add(q); } }
  [[-9, 58, 11], [1, 74, 11], [12, 50, 12]].forEach(([x, h, w], i) => { const t = imgTex('towers', 1, 1); t.repeat.set(1 / 3 - .006, h / 38); t.offset.set(i / 3 + .003, 0); const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 7), new THREE.MeshBasicMaterial({ map: t, fog: false, color: 0xb8c0cc })); m.position.set(x, h / 2, -88); m.renderOrder = -3; street.add(m); });

  /* מדרכות וכביש */
  const pave = canvasTex(1024, 1024, (g, w, h) => { photo(g, 'pav_c', w, h, 1); tint(g, w, h, '#cdc3b4'); blot(g, w, h, 16, 260, 'rgba(0,0,0,.22)'); for (let i = 0; i < 34; i++) { g.fillStyle = 'rgba(10,10,10,.5)'; g.beginPath(); g.ellipse(R() * w, R() * h, rr(3, 9), rr(3, 7), R() * 3, 0, 7); g.fill(); } }, { repeat: true }), paveN = imgTex('pav_n', 1);
  const pm = std(0xffffff, .38, { map: pave, normalMap: paveN }); pm.userData.avg = .22; B.quad(wall(street, pm, -7.1, .08, 0, 4.2, .16, 64, 2.6), 2); B.quad(wall(street, pm, 6.6, .08, 0, 3.2, .16, 64, 2.6), 2); for (const s of [-1, 1]) b.box(concrete, s * 4.95, .085, 0, .16, .17, 64);
  const mask = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); blot(g, w, h, 34, 120, 'rgba(255,255,255,.62)'); blot(g, w, h, 60, 30, 'rgba(255,255,255,.3)'); }, { repeat: true, data: 1 });
  const asp = canvasTex(1024, 1024, (g, w, h) => { photo(g, 'asp_c', w, h, 1); tint(g, w, h, '#77787c'); blot(g, w, h, 14, 300, 'rgba(0,0,0,.25)'); }, { repeat: true }), aspN = imgTex('asp_n', 1); asp.repeat.set(2, 12.8); aspN.repeat.set(2, 12.8);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(10, 64), std(0xffffff, .4, { map: asp, normalMap: aspN, normalScale: new THREE.Vector2(1.1, 1.1) })); road.rotation.x = -HP; road.receiveShadow = true; street.add(road); road.material.userData.avg = .06; B.quad(road);
  for (let i = 0; i < 13; i++) b.pln(std(0x8f8c80, .7), 0, .006, 24 - i * 4, .14, 1.9, 1, -HP); for (let i = 0; i < 8; i++) b.pln(std(0x8f8c80, .7), -4.2 + i * 1.2, .006, 12.5, .6, 2.6, 1, -HP);
  const k = low ? 512 : 1024;
  const refl = new Reflector(new THREE.PlaneGeometry(16, 64), { textureWidth: k, textureHeight: k, clipBias: .003, multisample: 0, shader: { name: 'wet', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uMask: { value: null }, uT: { value: 0 } },
    vertexShader: 'uniform mat4 textureMatrix;varying vec4 vUv;varying vec3 p;void main(){vUv=textureMatrix*vec4(position,1.);p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D tDiffuse,uMask;uniform float uT;varying vec4 vUv;varying vec3 p;
      void main(){float m=texture2D(uMask,p.xz*.09).r;float walk=step(5.,abs(p.x));float pud=smoothstep(.34,.52,m)*(1.-walk*.65);
      vec2 rp=vec2(texture2D(uMask,p.xz*.32+uT*.02).r,texture2D(uMask,p.zx*.37-uT*.016).r)-.4;vec2 uv=vUv.xy/vUv.w+rp*mix(.03,.012,pud);
      vec3 c=vec3(0.);float w=0.;for(int i=-3;i<=3;i++){float a=1.-abs(float(i))*.22;c+=clamp(texture2D(tDiffuse,uv+vec2(0.,float(i)*mix(.02,.004,pud))).rgb,0.,4.)*a;w+=a;}c/=w;
      vec3 v=cameraPosition-p;float d=length(v);float fr=pow(max(1.-clamp(v.y/d,0.,1.),.001),2.2);
      c*=mix(.1+.24*fr,.3+.62*fr,pud)*exp(-d*.03);gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` } });
  Object.assign(refl.material, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); refl.material.uniforms.uMask.value = mask; refl.rotation.x = -HP; refl.position.y = .012; street.add(refl);
  // בטלפון ההשתקפות מתעדכנת פעם בשתי תמונות
  // ההשתקפות מתעדכנת בכל תמונה, אחרת היא קופצת. כדי שתהיה זולה, משתקפים בה רק הדברים הגדולים (שכבה 1 לא משתקפת)
  W.reflSize = n => refl.getRenderTarget().setSize(n, n); if (low) W.tick.push((() => { let done = 0, wait = 0; return () => { if (wait-- > 0) return; wait = 90; street.traverse(q => { if (!q.isMesh || q.userData.lay || q === refl) return; q.userData.lay = 1; const g = q.geometry, n = (g.index ? g.index.count : g.attributes.position.count) / 3; if (q.isSkinnedMesh || /^(rim|tyre|chrome|black|seat|trim|clad|steel|rubber|dark|metal|mirror|amber|conc|screen)$/.test(q.name) || n > 5000 && !B.merged.includes(q) && !/^(paint|red)$/.test(q.name)) q.layers.set(1); }); }; })());
  // המדרכה גבוהה מהמישור, לכן שכבת ההשתקפות מכסה רק את הכביש
  W.refl = refl; W.tick.push(t => { refl.material.uniforms.uT.value = t; });

  /* טפטוף ואדים */
  { const rq = (a, b) => a + Math.random() * (b - a), n = low ? 260 : 600, pos = new Float32Array(n * 6), vel = []; for (let i = 0; i < n; i++) { vel.push(rq(9, 13)); pos.set([rq(-9, 9), rq(0, 9), rq(-9, 9)], i * 6); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const rain = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0x9fb4cc, transparent: true, opacity: .2, depthWrite: false })); rain.frustumCulled = false; street.add(rain); W.tick.push((t, dt, cam) => { if (W.mode !== 'street') return; for (let i = 0; i < n; i++) { const j = i * 6; pos[j + 1] -= vel[i] * dt; if (pos[j + 1] < 0) pos[j + 1] = 9; pos[j + 3] = pos[j] + .012; pos[j + 4] = pos[j + 1] + .26; pos[j + 5] = pos[j + 2]; } geo.attributes.position.needsUpdate = true; rain.position.set(cam.position.x, 0, cam.position.z); rain.visible = cam.position.x < 8.4; }); }
  const steam = Array.from({ length: 9 }, (_, i) => { const s = flare(street, 0x8b98a8, 1.4, 0, -4, 1, .1); s.userData.o = i / 9; return s; }); b.cyl(metal, 1.4, .008, -4, .8, .015, .8);
  W.tick.push(t => steam.forEach(s => { const q = (t * .16 + s.userData.o) % 1; s.position.set(1.4 + Math.sin(q * 5 + s.userData.o * 9) * .3, q * 3.6, -4 + q * .7); s.scale.setScalar(.7 + q * 2.8); s.material.opacity = .13 * Math.sin(q * Math.PI); }));
  // מאיה בחלון של בית 9
  { const g = new THREE.Group(); const m = glow(0xffd9a0, 1.3); const f = new THREE.Mesh(GEO.pln, m); f.scale.set(1.1, 1.45, 1); g.add(f); const sil = std(0x090807, 1); const hd = new THREE.Mesh(GEO.sph, sil); hd.scale.set(.26, .31, .1); hd.position.set(.05, .05, .03); g.add(hd); const bd = new THREE.Mesh(GEO.sph, sil); bd.scale.set(.56, .9, .1); bd.position.set(.05, -.5, .02); g.add(bd); const w = 13 / 5; g.position.set(-7.86, 5.1, 12 + w * 3.5); g.rotation.y = HP; street.add(g); W.tick.push(t => { hd.position.x = .05 + Math.sin(t * .6) * .03; }); }
  /* טלפון ציבורי, אינטרקום, לוח חשמל */
  b.prop('booth', -7.3, .16, 4.5, HP + .5, 1); b.box(glow(0xdfeeff, 1.2), -7.3, 2.0, 4.5, .3, .02, .3); solid(-8, -6.75, 3.95, 5.05);
  b.box(metal, -7.93, 1.5, 15.9, .06, .34, .2); for (let i = 0; i < 4; i++) b.box(chrome, -7.89, 1.4 + i * .06, 15.9, .02, .03, .1); b.sph(glow(0x7dffa0, 2), -7.89, 1.64, 15.9, .02, .02, .02);
  b.prop('power', 11.95, 1.6, -2.72, 0, 1.7); b.cyl(metal, 12, 2.8, -2.74, .06, 1.4, .06);
  W.power = on => { tube.color.setRGB(...(on ? [2.3, 2.45, 2.6] : [.05, .05, .06])); pool[5].intensity = on ? 15 : .8; };
  /* הקיוסק נסגר */
  const ks = new THREE.Mesh(new THREE.BoxGeometry(.06, 1.75, 3.66), shutter); ks.position.set(6.28, 2.1, kz); ks.visible = false; street.add(ks); W.kioskShut = false; W.shutKiosk = v => { W.kioskShut = v; ks.visible = v; sabo.visible = !v; if (W.mode === 'street') pool[4].intensity = v ? 0 : 4.6; kiosk.power(!v); };
  const man = person(A.g.lean, { look: false, anim: 'Idle' }); street.add(man); W.man = makeMan(man);
  // פנס עבודה באתר ההריסה
  b.cyl(metal, -3.6, 1.75, -26.9, .06, 3.5, .06); b.box(glow(0xe8f0ff, 3), -3.6, 3.35, -26.6, .6, .3, .08); flare(street, 0xcfe0ff, -3.6, 3.35, -26.4, 2.6, .3);
  b.prop('util2', 7.62, .16, -15.6, -HP, 1.05); solid(7.2, 8, -16.2, -15); b.prop('util1', -7.68, .16, 9.0 + 17.3 - 8.6, HP, 1.05); solid(-8, -7.3, 17.3, 18.1); b.prop('cam', -7.75, 3.25, -3.0, HP + .5, 1.1); b.prop('covered', 3.95, 0, -20.2, 0, 1); solid(3, 4.9, -22.4, -18); B.boxes.push([3.95, .75, -20.2, 1.6, 1.2, 4, 0, 0x2a2c30]);
  b.cyl(rust, 7.86, 2.4, -13, .1, 4.8, .1); b.cyl(rust, 7.86, .5, -13, .15, .12, .15); b.cyl(rust, 7.86, 1.9, -13, .15, .1, .15); b.box(rust, 7.86, 4.8, -13, .1, .12, .5);
  b.prop('manhole', 1.4, .005, -4, .4, 1.05); b.prop('rat', -6.5, .162, -12.2, 2.4, 1.25);
  for (const [x, z, s, q] of [[-7.35, 12, 1.05, 1], [-6.85, 11.75, .9, 2.4], [-7.3, -13.2, 1.1, .5], [-6.7, -13.3, .85, 3], [7.3, -20.9, 1, 1.4], [7.45, 9.35, .95, 5]]) b.prop('bag', x, .16, z, q, s);
  b.prop('wcrate', -7.4, .17, -5.95, HP, 1); b.prop('crate', 7.45, .16, -7.2, .4, 1.1);
  b.buildBaked(street, B);

  /* =================== המעלית והמחתרת =================== */
  const deep = new THREE.Group(), u = new Batch(), lf = new Batch(), B2 = W.baker2 = new Baker(newUni()); B2.off.set(0, 0, 300); deep.position.set(0, 0, 300); deep.visible = false; scene.add(deep); W.deep = deep;
  const cab = std(0x4a3a2c, .55), brass = std(0xb08a48, .3, { metalness: .8 }), tile = std(0x9c947f, .55), stone = std(0x5c5953, .95);
  lf.box(cab, 0, -.05, 0, 2.4, .1, 2.4); lf.box(cab, 0, 2.65, 0, 2.4, .1, 2.4); lf.box(cab, 0, 1.3, 1.2, 2.4, 2.6, .08); for (const s of [-1, 1]) { lf.box(cab, s * 1.2, 1.3, 0, .08, 2.6, 2.4); lf.box(brass, s * 1.14, 1, 0, .04, .06, 2.2); for (let i = 0; i < 4; i++) lf.box(brass, s * 1.155, 1.8, -.9 + i * .6, .02, 1.3, .03); lf.box(cab, s * 1.02, 1.3, -1.2, .36, 2.6, .08); }
  lf.box(glow(0xffdca0, 1.8), 0, 2.59, 0, .9, .02, .9); lf.box(cab, 0, 2.42, -1.2, 2.4, .4, .08);
  const gate = new THREE.Group(); deep.add(gate); for (let i = 0; i < 9; i++) { const q = new THREE.Mesh(GEO.box, brass); q.scale.set(.025, 2.2, .025); q.position.set(-.8 + i * .2, 1.12, -1.14); gate.add(q); } for (const y of [.4, 1.2, 2]) { const q = new THREE.Mesh(GEO.box, brass); q.scale.set(1.68, .025, .03); q.position.set(0, y, -1.14); gate.add(q); } W.gate = gate;
  const shaftTex = canvasTex(128, 512, (g, w, h) => { g.fillStyle = '#16130f'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { g.fillStyle = `rgba(120,95,70,${rr(.1, .3)})`; g.fillRect(x + 1, y + 1, 30, 30); } g.fillStyle = '#ffbf70'; g.fillRect(20, 60, 88, 12); }, { repeat: true }); shaftTex.repeat.set(1, 1);
  const shaft = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4), new THREE.MeshBasicMaterial({ map: shaftTex })); shaft.position.set(0, 1.4, -1.42); deep.add(shaft); W.shaft = shaft; W.shaftTex = shaftTex;
  const fc = document.createElement('canvas'); fc.width = 256; fc.height = 96; const ft = new THREE.CanvasTexture(fc); ft.colorSpace = THREE.SRGBColorSpace; W.floor = n => { const g = fc.getContext('2d'); g.fillStyle = '#120a04'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#ff9a3a'; g.font = '700 84px Karantina, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'ltr'; g.fillText(n, 128, 52); ft.needsUpdate = true; }; W.floor('0'); const fd = new THREE.Mesh(GEO.pln, new THREE.MeshBasicMaterial({ map: ft })); fd.scale.set(.56, .21, 1); fd.position.set(0, 2.42, -1.15); deep.add(fd);
  // האולם: תקרה קמורה, צלעות, רכבות שהפכו לחנויות
  const H = -9; const tileTex = imgTex('brk_c', 1, 1); tileTex.repeat.set(34, 52);
  const vN = imgTex('brk_n', 1); vN.repeat.set(34, 52);
  { const vg = new THREE.CylinderGeometry(20, 20, 100, 56, 60, true, -HP, Math.PI); vg.rotateX(-HP); vg.translate(0, H, -51.5); const nn = vg.attributes.normal, ix = vg.index; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, -nn.getX(i), -nn.getY(i), -nn.getZ(i)); for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a); }
    const vm = std(0xcfc4b4, .8, { map: tileTex, normalMap: vN }); vm.userData.avg = .25; u.m.set('vault', { geo: 'prop', g: vg, mat: vm, l: [new THREE.Matrix4()] });
    u.m.set('ribs', { geo: 'prop', g: new THREE.TorusGeometry(19.6, .45, 8, 40, Math.PI), mat: stone, l: Array.from({ length: 9 }, (_, i) => new THREE.Matrix4().setPosition(0, H, -6 - i * 11)) }); }
  { const fm = std(0xa89c8c, .34, { map: imgTex('pav_c', 1, 1), normalMap: imgTex('pav_n', 1), normalScale: new THREE.Vector2(1.2, 1.2) }); fm.map.repeat.set(12, 38); fm.normalMap.repeat.set(12, 38); const f = new THREE.Mesh(new THREE.PlaneGeometry(32, 100), fm); f.rotation.x = -HP; f.position.set(0, H + .004, -51); deep.add(f); fm.userData.avg = .22; B2.quad(f); }
  u.box(stone, 0, H - .25, -51, 40, .5, 100); for (const s of [-1, 1]) u.box(stone, s * 11, H / 2 - 3, 1.6, 19, 20, .4); u.box(stone, 0, 8, 1.6, 40, 11, .4); u.box(stone, 0, H / 2 - .1, 1.6, 4, -H, .4);
  u.box(stone, 0, -.12, -4.2, 9, .24, 6); for (let i = 0; i < 31; i++) u.box(brass, -4.5 + i * .3, .5, -7.1, .03, 1, .03); u.box(brass, 0, 1.02, -7.1, 9.1, .07, .09); for (const s of [-1, 1]) { u.box(brass, s * 4.5, 1.02, -4.2, .07, .07, 5.8); for (let i = 0; i < 12; i++) u.box(brass, s * 4.5, .5, -1.6 - i * .48, .03, 1, .03); }
  const shopW = [[0xffc274, 1.35], [0xff7e4a, 1.2], [0x8fe0c8, 1.05], [0xffe0a6, 1.4]].map(([c, k], n) => glow(c, k, { map: canvasTex(256, 192, (g, W2, h) => { // חלון ראווה: מדפים וצלליות של סחורה
    const q = g.createRadialGradient(128, 40, 10, 128, 80, 190); q.addColorStop(0, '#fff'); q.addColorStop(1, '#8d8478'); g.fillStyle = q; g.fillRect(0, 0, W2, h); g.fillStyle = 'rgba(28,16,8,.86)';
    for (const y of [92, 176]) { g.fillRect(0, y, W2, 7); let x = 8; while (x < W2 - 16) { const ww = rr(9, 26), hh = rr(18, 62), kd = R(); if (kd < .35) { g.fillRect(x, y - hh * .6, ww, hh * .6); g.fillRect(x + ww * .35, y - hh, ww * .3, hh * .5); } else if (kd < .7) g.fillRect(x, y - hh, ww, hh); else { g.beginPath(); g.arc(x + ww / 2, y - ww / 2, ww / 2, 0, 7); g.fill(); } x += ww + rr(3, 12); } }
    g.fillRect(0, 0, W2, 6); g.fillRect(0, 0, 6, h); g.fillRect(W2 - 6, 0, 6, h); g.fillRect(125, 0, 5, h); if (n % 2) { g.fillStyle = 'rgba(60,20,10,.7)'; g.fillRect(0, 0, W2, 26); }
  }) })), hull = [0xb8452f, 0x4d7f86, 0xa88f4a].map(c => { const m = std(c, .42, { metalness: .25, map: imgTex('cw_c', 1, 1), normalMap: imgTex('cw_n', 1) }); m.map.repeat.set(7, 1.2); m.normalMap.repeat.set(7, 1.2); m.map.repeat.set(.5, .45); m.normalMap.repeat.set(.5, .45); m.userData.off = .09; m.userData.avg = .5; return m; });
  const stallAt = [[], [], [], []];
  for (const s of [-1, 1]) for (let c = 0; c < 4; c++) { const x = s * 9, z = -18 - c * 17, m = hull[(c + (s > 0 ? 1 : 0)) % 3]; for (let q = 0; q < 15; q++) for (const [yy, hh] of [[.85, .9], [1.75, .9], [2.6, .8]]) u.box(m, x, H + yy, z - 7 + q, 3.2, hh, 1); for (let q = 0; q < 10; q++) u.box(stone, x, H + 3.1, z - 6.75 + q * 1.5, 2.8, .3, 1.5); u.box(dark, x, H + .25, z, 2.6, .5, 14); const f = x - s * 1.62; for (const [y, k] of [[.62, .1], [1.28, .06], [2.72, .08], [2.95, .05]]) u.box(brass, f, H + y, z, .05, k, 15); for (let i = 0; i <= 14; i++) { u.box(m, f - s * .01, H + 1.7, z - 7.2 + i * 1.03, .07, 2.5, .09); u.sph(brass, f - s * .05, H + .8, z - 7.2 + i * 1.03, .05, .05, .05); u.sph(brass, f - s * .05, H + 1.12, z - 7.2 + i * 1.03, .05, .05, .05); }
    for (let i = 0; i < 7; i++) if (R() < .5) { u.cyl(dark, f - s * .35, H + 2.55, z - 6.2 + i * 2.06, .015, .5, .015); u.sph(glow(0xffcf8a, 2), f - s * .35, H + 2.28, z - 6.2 + i * 2.06, .1, .12, .1); } for (let i = 0; i < 7; i++) { const zz = z - 6.2 + i * 2.06, near = q => q.some(v => Math.abs(v - zz) < 1.3), shut = s > 0 && near([-16.4, -18.8]), open = !shut && (near(s < 0 ? [-20.4, -36.4] : [-30, -33.4]) || R() < .68); if (open) { stallAt[Math.floor(R() * 4)].push(new THREE.Matrix4().makeRotationY(-s * HP).setPosition(x - s * 1.63, H, zz)); continue; } u.box(shutter, x - s * 1.6, H + 2, zz, .06, 1.1, 1.5); { const bz = z - 6.2 + i * 2.06, clear = (s < 0 ? [-20.4, -36.4] : [-30, -16.4, -18.8, -33.4]).some(q => Math.abs(q - bz) < 2.1); if (!clear) { const px = x - s * 2.45, k = Math.floor(R() * 7), ry = rr(-.3, .3) - s * HP; if (k === 0) { u.prop('box', px, H, bz, ry, 1.5); u.prop('box', px, H + .5, bz + .08, ry + .4, 1.25); u.prop('box', px + .1, H, bz + .75, ry - .3, 1.2); } else if (k === 1) { u.prop('drum', px, H, bz, ry, 1.05, R() < .5 ? [1.4, .6, .4] : undefined); u.prop('drum2', px, H, bz + .72, 1, 1); } else if (k === 2) { u.prop('rack', px + s * .1, H, bz, ry - rr(-.05, .05), 1.05); for (const [n, y] of [['tomato', .56], ['beans', 1.02], ['milk', 1.02], ['spray', 1.5], ['kettle', .1]]) u.prop(n, px, H + y, bz + rr(-.25, .25), rr(0, 6), 1.3); } else if (k === 3) { u.prop('wcrate', px, H, bz, ry, 1.35); u.prop('crate', px, H + .48, bz, ry + .2, 1.1); u.prop('crate', px, H, bz + .85, ry, 1.15); } else if (k === 4) u.prop('cart', px, H, bz, HP + rr(-.1, .1), 1); else if (k === 5) { u.prop('chair', px, H, bz, -s * HP + rr(-.6, .6), 1); u.prop('chair', px + s * .1, H, bz + .85, -s * HP + rr(-.6, .6), 1); } else { u.prop('chest', px, H + .5, bz, -s * HP, 1.1); u.box(dark, px, H + .25, bz, .5, .5, .8); u.prop('bag', px, H, bz + .8, rr(0, 6), 1); } } } } }
  { const sm = photoMat(IMG.kiosk, .1); sm.userData.avg = .4; stallAt.forEach((l, i) => { u.m.set('stall' + i, { geo: 'prop', g: stallGeo(R), mat: sm, l }); for (const m of l) { const c = new THREE.Vector3(0, 2.32, .95).applyMatrix4(m); B2.lights.push([c.x, c.y, c.z, [0xffb566, 0xffc98a, 0xffa552, 0xa8e4d4][Math.floor(R() * 4)], rr(8, 13), 9, 0, .12, 0]); } }); }
  [['מתקן הכול', 1, -16, '#7c2f24'], ['מידע תמורת מידע', -1, -20, '#1d3a40'], ['מרק', 1, -31, '#8a5a12'], ['זהויות', -1, -36, '#3a2546'], ['דרגה אפס בלבד', 1, -47, '#22262a']].forEach(([t, s, z, bg]) => plate(deep, label(t, { w: 512, h: 144, bg, fg: '#ffe9c0', border: '#ffe9c0' }), s * 6, H + 4.7, z, 4.6, 1.3, s * -.35, { lit: 1.3 }));
  for (let r = 0; r < 10; r++) for (let i = 0; i <= 30; i++) { const t = i / 30; u.sph(shopW[r % 2 ? 0 : 3], -13 + 26 * t, H + 8.6 - Math.sin(t * Math.PI) * 2.1, -12 - r * 7, .13, .13, .13); }
  for (let i = 0; i < 26; i++) { const t = i / 25; }
  // הקהל נבנה כשהדמויות של המחתרת נטענות
  let crowd = null; const stalls = [[-6.1, -20.4], [-6.1, -36.4], [5.5, -30], [6.1, -16.4], [6.1, -33.4], [3.4, -81.6]]; W.freeze = v => crowd?.freeze(v);
  W.addCrowd = g => { crowd = buildCrowd(deep, [1, 2, 3, 4, 5, 6, 7, 8].map(i => g['p' + i]), low ? 44 : 76, H); };
  W.tick.push((t, dt, cam) => { if (!deep.visible || !crowd) return; crowd.hide(!!W.nobody); if (!W.nobody) crowd.update(dt, cam, W.mode === 'hall', stalls); });
  const smoke = Array.from({ length: 8 }, (_, i) => flare(deep, 0xc88a50, rr(-7, 7), H + 3, -15 - i * 8, 13, .07)); smoke.forEach((s, i) => W.tick.push(t => { s.visible = W.mode !== 'hall'; s.position.y = H + 4 + Math.sin(t * .2 + i) * 1.4; }));
  // רכבת שעוברת הרחק למעלה, שעון גדול בלי מחוגים
  const big = new THREE.Mesh(new THREE.CircleGeometry(3.6, 48), new THREE.MeshBasicMaterial({ color: 0xffdca6, map: canvasTex(256, 256, g => { g.fillStyle = '#ffe9c4'; g.fillRect(0, 0, 256, 256); g.translate(128, 128); g.fillStyle = '#231a10'; for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.fillRect(-5, -118, 10, 28); } }) })); big.position.set(0, 3.6, -94); deep.add(big); const endM = std(0xb9ab98, .85, { map: imgTex('brk_c', 1, 1), normalMap: imgTex('brk_n', 1) }); endM.map.repeat.set(10, 5); endM.normalMap.repeat.set(10, 5); endM.userData.avg = .22; const end = new THREE.Mesh(new THREE.PlaneGeometry(39, 19.5), endM); end.position.set(0, H + 9.75, -95); deep.add(end); B2.quad(end); const br = new THREE.Mesh(new THREE.TorusGeometry(3.7, .25, 8, 48), brass); br.position.copy(big.position); deep.add(br);
  /* לוקרים מתחת לשעון */
  const lk = std(0x7d938b, .45, { metalness: .35, map: imgTex('cw_c', 1, 1), normalMap: imgTex('cw_n', 1) }); lk.userData.avg = .5; lk.map.repeat.set(.6, .6); lk.normalMap.repeat.set(.6, .6); u.box(dark, 0, H + 1.6, -84.6, 11, 3.2, .5); for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { u.box(lk, -4.95 + i * .9, H + .6 + r * 1, -84.3, .84, .94, .1); u.box(chrome, -4.7 + i * .9, H + .6 + r, -84.22, .05, .14, .04); }
  plate(deep, label('13', { w: 128, h: 128, bg: '#123a63', border: '#e9e4d4' }), -.45, H + 1.75, -84.23, .3, .3, 0, { lit: .9 }); u.box(glow(0xffd59a, 2), 0, H + 3.5, -84.2, 8, .05, .1);
  // מנורות מעל הדמויות
  for (const [x, z] of [[-5.6, -20.4], [-5.6, -36.4], [5, -30], [5, -16.4], [5, -33.4]]) { u.cyl(dark, x, H + 4.2, z, .02, 2.6, .02); u.add('cyl', brass, x, H + 2.95, z, .5, .16, .5); u.sph(glow(0xffdfae, 3), x, H + 2.86, z, .16, .16, .16); }
  for (const [x, z] of [[-6.4, -26], [6.4, -38], [-6, -52], [6, -66], [0, -14], [0, -78]]) { u.cyl(dark, x, H + 8, z, .03, 5.4, .03); u.cyl(brass, x, H + 5.3, z, .95, .34, .95); lf.cyl(glow(0xffd9a0, 3.2), x, H + 5.12, z, .62, .05, .62); B2.lights.push([x, H + 5.02, z, z === -52 ? 0x9fe0cf : 0xffbe78, 150, 30, 0, .3, 1]); }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { B2.lights.push([s * 10.6, H + 4, -12 - i * 14, i % 3 === 1 ? 0x8fd0c4 : 0xffae66, 60, 34, 0, .4, 0]); lf.box(glow(i % 3 === 1 ? 0x9fe0d0 : 0xffc27e, 1.8), s * 10.2, H + 3.32, -12 - i * 14, .3, .08, 1.6); }
  for (const [x, z] of [[-5.6, -20.4], [-5.6, -36.4], [5, -30], [5, -16.4], [5, -33.4]]) B2.lights.push([x, H + 2.76, z, 0xffcf96, 20, 10, 0, .12, 1]);
  B2.lights.push([0, H + 3.4, -83.9, 0xffdcae, 40, 22, 0, .25, 0], [0, 2.6, -90, 0xffe2b4, 70, 34, 0, .5, 0], [0, 1.5, -4, 0xffcf90, 30, 18, 0, .3, 0]);
  lf.build(deep); u.buildBaked(deep, B2);
  W.H = H; W.folk = {};
  W.addFolk = g => { const put = (n, x, z, ry, o) => { const p = person(g[n], o); p.position.set(x, H, 300 + z); p.rotation.y = ry; p.visible = false; scene.add(p); W.folk[n] = p; return p; }; put('ziko', 5.5, -30, -HP, { arms: .15 }).userData.smile = .5; put('dalia', -6.1, -20.4, HP); put('pinhas', -6.1, -36.4, HP).userData.smile = .3; put('alma', 9, -26.5, -HP); put('baruch', 6.6, -16.4, HP, { anim: 'Write on the board' }); put('noa', 6.6, -18.8, HP, { anim: 'Write on the board' }).userData.smile = .3; put('rosa', 6.1, -33.4, -HP).userData.smile = .4; put('boris', 3.4, -81.6, 0); if (W.mode === 'hall') for (const p of Object.values(W.folk)) p.visible = true; };
  W.addDay = g => { // שכן חדש, ואנשים על המדרכות
    { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const c = cv.getContext('2d'); c.lineCap = 'round'; for (let r = 0; r < 9; r++) for (let q = 0; q < 17; q++) { if (r === 8 && q > 11) break; const x = 26 + q * 58 + Math.random() * 6, y = 22 + r * 53 + Math.random() * 5, a = .45 + r * .06; c.strokeStyle = `rgba(250,244,226,${a})`; c.lineWidth = 4; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x + i * 10 + Math.random() * 3, y + Math.random() * 4); c.lineTo(x + i * 10 + Math.random() * 3 - 1, y + 34 + Math.random() * 4); c.stroke(); } c.beginPath(); c.moveTo(x - 6, y + 28); c.lineTo(x + 38, y + 7); c.stroke(); }
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const h = new THREE.Raycaster(new THREE.Vector3(-5.2, 1.55, 16.9), new THREE.Vector3(-1, 0, 0), 0, 6).intersectObject(street, true).find(q => q.object.visible && q.object.isMesh && !q.object.isInstancedMesh); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, .85), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .12 })); m.position.set((h ? h.point.x : -7.6) + .015, 1.55, 16.9); m.rotation.y = HP; street.add(m); W.marks = m; }
    const p = person(g.levi); p.position.set(-6.6, .16, 1.1); p.rotation.y = HP; p.userData.smile = .15; street.add(p); W.people.levi = p; solid(-6.95, -6.25, .75, 1.45); const c = W.dayCrowd = buildCrowd(street, [2, 4, 5, 6, 8].map(i => g['p' + i]), low ? 9 : 14, .16, { talk: [[6.0, -14.6, .4], [-6.1, -12.6, 1.1]] }); const bl = [[-7, 4.5], [-6.6, 1.1]]; W.tick.push((t, dt, cam) => { if (W.mode === 'street') c.update(dt, cam, true, bl); }); };
  W.addStreet = g => { const p = person(g.hadasa); p.position.set(7.35, .16, -8.9); p.rotation.y = -HP; street.add(p); W.people.hadasa = p; solid(7, 7.8, -9.3, -8.5); };
  // קרן הפנס של האיש עם הכובע
  { const c = new THREE.Mesh(new THREE.ConeGeometry(3.4, 10, 28, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;void main(){gl_FragColor=vec4(vec3(1.,.93,.78)*u.y*u.y*.2,1.);}' })); c.rotation.x = -HP; c.position.set(.25, 1.05, 5.2); c.visible = false; W.beam = c; W.man.p.add(c); const f = flare(W.man.p, 0xfff0cc, .25, 1.15, .35, 1.6, .9); f.visible = false; W.beamDot = f; }
  let dim = 1; W.lights = v => { dim = v; W.setMode('hall'); };
  W.empty = v => { W.nobody = v; for (const k of ['baruch', 'noa', 'rosa', 'boris', 'dalia', 'pinhas']) if (W.folk[k]) W.folk[k].visible = !v; };

  // כשעוברים מהרחוב למחתרת, הזיכרון של הסצנה שלא רואים מתפנה (ונטען שוב לבד אם צריך)
  W.free = root => { const keep = new Set(); scene.traverseVisible(o => { for (const m of [].concat(o.material || [])) for (const k in m) if (m[k]?.isTexture) keep.add(m[k].source.uuid); }); root.traverse(o => { for (const m of [].concat(o.material || [])) for (const k in m) { const t = m[k]; if (t?.isTexture && !t.isRenderTargetTexture && t.image && !keep.has(t.source.uuid)) t.dispose(); } }); };
  W.setMode = m => {
    W.mode = m; for (const p of Object.values(W.folk)) p.visible = m === 'hall'; street.visible = m === 'street'; deep.visible = m !== 'street' && m !== 'room' && m !== 'ride'; moon.intensity = m === 'street' ? .55 : 0;
    if (m === 'street') {
      hemi.intensity = .5; hemi.color.set(0x6f8db0); scene.fog.color.set(0x121a24); scene.fog.density = .02; scene.background.set(0x0f1620);
      lampPos.forEach(([x, z], i) => lamp(i, 0xffb679, 62, 21, x - Math.sign(x) * 1.2, 5.1, z));
      lamp(4, 0xffdcb0, 4.6, 9, 5.9, 2.3, kz + .6); lamp(5, 0xf0f3fa, 17, 14, 10.6, 2.75, 5.4); lamp(6, 0xff3a26, 34, 15, 5.7, 5.8, -5.9); lamp(7, 0xffb060, 9, 8, -7.1, 2.8, .2);
    } else {
      hemi.intensity = m === 'lift' ? .22 : .5; hemi.color.set(0xc9a274); scene.fog.color.set(0x1d140c); scene.fog.density = .013; scene.background.set(0x0d0906);
      lamp(0, 0xffcf90, 6, 6, 0, 2.3, 300); const o = m === 'lift' ? 0 : 1;
      [[0, -14], [-7, -26], [7, -38], [-6, -52], [6, -66]].forEach(([x, z], i) => lamp(i + 1, [0xffb060, 0xff8a4a, 0xffc070, 0x8fdcc8, 0xffb060][i], 190 * o, 38, x, H + 6, 300 + z)); lamp(6, 0xffd29a, 260 * o, 50, 0, 3, 212); lamp(7, 0xffb060, 14 * o, 12, 0, 3, 295.5);
      if (m === 'hall') { hemi.intensity = .42 * Math.max(.12, dim); for (let i = 1; i < 7; i++) pool[i].intensity *= dim; scene.fog.density = .013 + (1 - dim) * .012; scene.environmentIntensity = dim; B2.u.uK.value = Math.max(.05, dim); lamp(7, 0xffdcb0, 7, 10, 0, H + 2.7, 280); pool[0].intensity = 0; }
    }
  };
  // בתוך בית: המנורות החיות מאירות דמויות ונותנות ברק, כל השאר אפוי
  W.roomLight = (L, h = .9, sky = 0xffe9d0) => { for (const l of pool) { l.visible = true; l.intensity = 0; } (L || []).forEach(([x, y, z, c, k, d], i) => lamp(i, c, k, d || 7, x, y, 600 + z)); hemi.intensity = h; hemi.color.set(sky); hemi.groundColor.set(0x8a765e); moon.intensity = 0; scene.fog.density = 0; scene.background.set(0x0b0d10); };
  // אורות המרדף: פנסי הרחוב חולפים, ולפעמים אורות גבוהים מאחור
  W.rideLight = (z0, zz, x, near) => { for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, z = -(Math.floor(i / 2) - .5) * 24 + zz + s * 6; lamp(i, 0xffb06a, 46, 20, s * 3.4, 5, z0 + z); } lamp(6, 0xfff0cf, 26, 24, x, 1.5, z0 - 3.2); lamp(7, 0xf2f6ff, near === null ? 0 : 60 * Math.max(0, 1 - Math.abs(near) / 26), 16, x + .4, 1.2, z0 + Math.max(1.5, near ?? 9) - 2); }; W.rideOn = day => { if (day) { for (const l of pool) { l.intensity = 0; } hemi.intensity = 2.6; hemi.color.set(0xcfe0ff); hemi.groundColor.set(0xb09a80); moon.color.set(0xffe2b8); moon.intensity = 4.5; moon.position.set(17, 32, 30); scene.fog.color.set(0xdccbb8); scene.fog.density = .0045; scene.background.setRGB(.95, .82, .7); return; } for (const l of pool) l.visible = true; hemi.intensity = .7; hemi.color.set(0x8ea6d0); hemi.groundColor.set(0x3a2f28); moon.intensity = .25; scene.fog.color.set(0x141a26); scene.fog.density = .0075; scene.background.set(0x0d121c); };
  W.poolNow = () => pool.map(l => l.intensity); W.poolDim = (L, k) => pool.forEach((l, i) => { l.intensity = L[i] * k; });
  W.liftDark = v => { pool[0].color.set(v ? 0xff2a18 : 0xffcf90); pool[0].intensity = v ? 1.6 : 6; hemi.intensity = v ? .04 : .22; };
  // השתקפויות אמיתיות של הרחוב על מכוניות, זכוכית ומתכת
  W.makeEnv = (renderer, x, y, z) => { const rt = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType }), cc = new THREE.CubeCamera(.1, 140, rt), pg = new THREE.PMREMGenerator(renderer), tm = renderer.toneMapping; refl.visible = false; scene.environment = null; cc.position.set(x, y, z); renderer.toneMapping = THREE.NoToneMapping; cc.update(renderer, scene); scene.environment = pg.fromCubemap(rt.texture).texture; renderer.toneMapping = tm; refl.visible = true; rt.dispose(); pg.dispose(); };
  W.follow = cam => { if (W.mode !== 'hall') return; let b = null, bd = 1e9; for (const p of Object.values(W.folk)) { const d = p.position.distanceTo(cam.position); if (d < bd) { bd = d; b = p; } } if (b) { const s = Math.sign(b.position.x); pool[7].position.set(b.position.x - s * 1.15, H + 2.6, b.position.z + .5); pool[7].intensity = b === W.folk.alma ? 5 : 3.8 * Math.max(.3, dim); } if (W.beam.visible) { const p = W.man.p, a = p.rotation.y; pool[0].color.set(0xfff0d0); pool[0].distance = 13; pool[0].position.set(p.position.x + Math.sin(a) * 4.5, H + 1.3, p.position.z + Math.cos(a) * 4.5); pool[0].intensity = 26; } else pool[0].intensity = 0; };
  // רשימת האורות לאפייה: x,y,z,צבע,עוצמה,טווח,קבוצה,רדיוס,פנס כלפי מטה
  W.setMode('street');
  { const grp = [0, 4, 0, 0, 1, 2, 3, 0]; pool.forEach((l, i) => { if (i === 7) return; B.lights.push([l.position.x, l.position.y, l.position.z, l.color.getHex(), l.userData.k * (i < 4 ? 1.7 : i === 4 ? 1.5 : i === 5 ? .95 : 1.1), l.distance * (i < 4 ? 1.35 : 1.3), grp[i], i < 4 ? .22 : i === 5 ? .7 : i === 6 ? .8 : .1, i < 4 ? 1 : 0]); });
    B.lights.push([11, 3.3, 1.2, 0xf0f3fa, 7, 16, 2, .6, 0], [-7.2, 1.95, 4.5, 0xdfeeff, 1.8, 5, 0, .15, 1], [-3.6, 3.2, -24.9, 0xe8f0ff, 6, 13, 0, .2, 0], [7.2, 2.9, -24.4, 0xffc890, 4, 8, 0, .1, 0], [-7.2, 2.9, -23, 0xcfe0ff, 3.5, 8, 0, .1, 0], [0, 3.6, -11, 0xff3520, 0, 1, 0, .1, 0]);
    const C = [4, 5, 6, 1].map(i => pool[i].color); uni.uC0.value.copy(C[0]); uni.uC1.value.copy(C[1]); uni.uC2.value.copy(C[2]); uni.uC3.value.copy(C[3]); }
  B.pack(); deep.updateMatrixWorld(true); B2.pack();
  W.tick.push(() => { if (W.mode !== 'street' || W.day) return; uni.uG.value.set(pool[4].intensity / 4.6, pool[5].intensity / 15, pool[6].intensity / 34 * .42, pool[1].intensity / 62); });
  // בוקר: שמש אפויה, שמיים ומגדלים מהתמונה של הבוקר, בלי גשם ובלי פנסים
  { const small = /^(seat|amber|led|lens|red|trim|clad|mirror|tail|dark|metal)$/, cars = []; let n = 0; W.tick.push((t, dt, cam) => { if (!cam || W.mode !== 'street' || n++ % 12) return; if (!cars.length) street.traverse(g => { if (g.isGroup && g.children.some(q => q.name === 'tyre' || q.name === 'rubber')) cars.push(g); }); for (const g of cars) { const far = Math.hypot(g.getWorldPosition(vtmp).x - cam.position.x, vtmp.z - cam.position.z) > (low ? 13 : 26); for (const q of g.children) if (small.test(q.name)) q.visible = !far; } }); }
  { let ct = 9, amp = 1, base = null; W.celebrate = a => { if (ct < 2.4) return; ct = 0; amp = a; base = pool.map(l => l.intensity); }; W.tick.push((t, dt) => { if (!base) return; ct += dt; const end = ct > 2.4; pool.forEach((l, i) => { if (!base[i]) return; const k = end ? 0 : Math.exp(-(((ct - .35 - (i % 4) * .22) / .32) ** 2)); l.intensity = base[i] * (1 + k * 1.1 * amp); }); if (end) base = null; }); }
  let cleaned = 0; W.tick.push(() => { if (cleaned) return; cleaned = 1; street.traverse(q => { if (/^(covered|booth)/.test(q.material?.name || '') || /^(covered|booth)/.test(q.name)) q.visible = false; }); });
  W.setDay = (day, sky, towers, renderer) => {
    W.day = true; const tx = (im, wr) => { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (wr) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t; };
    uni.uBase.value = day.tex; uni.uG.value.set(0, 0, 0, 0); let o = 0; for (const m of B.merged) { const n = m.geometry.attributes.position.count; m.geometry.setAttribute('lb', new THREE.BufferAttribute(day.vtx.subarray(o * 3, (o + n) * 3), 3, true)); o += n; }
    street.traverse(q => { const m = q.material; if (!m) return; if (q.isSprite || q.isLineSegments || q === refl || (m.isShaderMaterial && m.blending === THREE.AdditiveBlending)) { q.userData.night = 1; q.visible = false; q.layers.set(31); return; }
      if (m.isMeshBasicMaterial) { if (m.map?.image === IMG.skyline || m.map?.image === IMG.towers) { q.visible = false; return; } const c = m.color; if (m.map?.image?.width === 64) c.setRGB(.16, .19, .23); else if (!m.map && Math.max(c.r, c.g, c.b) > 1) c.setRGB(.62, .6, .56); else if (m.map) c.multiplyScalar(1.25); } });
    road.material = road.material.clone(); const st = tx(sky); st.generateMipmaps = false; st.minFilter = THREE.LinearFilter; st.wrapS = THREE.MirroredRepeatWrapping; const skyRT = new THREE.WebGLRenderTarget(low ? 2048 : 4096, low ? 512 : 1024, { type: THREE.HalfFloatType, depthBuffer: false }); skyRT.texture.wrapS = THREE.RepeatWrapping;
    { const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { m: { value: st }, t: { value: 0 }, sun: { value: new THREE.Vector3(17, 32, 30).normalize() } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `uniform sampler2D m;uniform float t;uniform vec3 sun;varying vec2 u;
      float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
      void main(){float A=(u.x-.5)*6.28318,e=mix(-.1,1.5708,u.y);vec3 v=vec3(sin(A)*cos(e),sin(e),-cos(A)*cos(e));float az=A/3.14159+.62;float y=(e+.085)/1.02;vec3 ph=texture2D(m,vec2(az,clamp(y,.004,.985))).rgb;
        float uu=clamp(e/1.2,0.,1.);vec3 g=mix(vec3(.93,.86,.76),vec3(.50,.70,.92),smoothstep(0.,.42,uu));g=mix(g,vec3(.20,.42,.78),smoothstep(.3,1.,uu));
        float up=max(v.y,.06);vec2 q=v.xz/up*1.15+vec2(t*.004,0.);float c=fb(q+fb(q*.6)*.7),k=smoothstep(.40,.68,c)*smoothstep(.12,.4,v.y);float sh=fb(q+sun.xz*.22);vec3 cl=mix(vec3(1.02,.98,.93),vec3(.72,.76,.84),smoothstep(.42,.72,sh));g=mix(g,cl,k*.88);
        float w=smoothstep(.2,.52,y);vec3 o=mix(ph*vec3(.97,1.,1.05),g,w);float s=max(dot(v,sun),0.);o+=vec3(1.,.85,.6)*(pow(s,350.)*1.6+pow(s,14.)*.16);gl_FragColor=vec4(o*1.32,1.);
      }` })), sc = new THREE.Scene(), o = renderer.getRenderTarget(), tm = renderer.toneMapping; q.frustumCulled = false; sc.add(q); renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(skyRT); renderer.render(sc, new THREE.Camera()); renderer.setRenderTarget(o); renderer.toneMapping = tm; q.geometry.dispose(); q.material.dispose(); st.dispose(); }
    // חצי כדור עם קואורדינטות תמונה מוכנות
    const dg = new THREE.BufferGeometry(); { const p = [], uv = [], ix = [], n = 64, m = 24; for (let y = 0; y <= m; y++) for (let x = 0; x <= n; x++) { const A = (x / n - .5) * Math.PI * 2, e = -.1 + (Math.PI / 2 + .1) * y / m; p.push(Math.sin(A) * Math.cos(e) * 135, Math.sin(e) * 135, -Math.cos(A) * Math.cos(e) * 135); uv.push(x / n, y / m); if (x < n && y < m) { const a = y * (n + 1) + x; ix.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); } } dg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); dg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); dg.setIndex(ix); }
    const dome = new THREE.Mesh(dg, new THREE.MeshBasicMaterial({ map: skyRT.texture, side: THREE.DoubleSide, depthWrite: false, fog: false })); dome.renderOrder = 1; dome.frustumCulled = false; street.add(dome); W.dome = dome; W.tick.push((t2, dt, cam) => { if (cam) dome.position.copy(cam.position); });
    [[-9, 58, 11], [1, 74, 11], [12, 50, 12]].forEach(([x, h, wd], i) => { const t = tx(towers, 1); t.repeat.set(1 / 3 - .006, h / 38); t.offset.set(i / 3 + .003, 0); const m = new THREE.Mesh(new THREE.BoxGeometry(wd, h, 7), new THREE.MeshBasicMaterial({ map: t, fog: false })); m.material.color.multiplyScalar(1.15); m.position.set(x, h / 2, -88); street.add(m); });
    const base = W.setMode; W.setMode = m => { base(m); if (m !== 'street') return; document.body.classList.add('day'); for (const l of pool) l.intensity = 0; pool[7].position.set(10.6, 2.9, 4.2); pool[7].color.set(0xffe9cc); pool[7].distance = 9; pool[7].intensity = 34; pool.forEach((l, i) => { l.visible = i === 7; }); hemi.intensity = 3; hemi.color.set(0xb9d3ff); hemi.groundColor.set(0xb09a80); moon.color.set(0xffe2b8); moon.intensity = 6.2; moon.position.set(17, 32, 30); scene.background.setRGB(.95, .82, .7); scene.fog.color.set(0xdccbb8); scene.fog.density = .0045; }; W.setMode('street'); uni.uG.value.set(0, 3, 0, 0);
  };
  // פנס רחוב שנכבה כשהקול מתקשר
  W.killLamp = (i, on) => { const [h, f, c] = W.lampHeads[i]; h.visible = f.visible = c.visible = on; pool[i].intensity = on ? 62 : 0; };
  return W;
}

// סוסיתא סטיישן, בנויה בקוד לפי צילום: קווים נקיים, כרום, זכוכית וחלק פנימי. חזית לכיוון +z.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const L = 1.95, WZ = [1.2, -1.14], WR = .305, AR = .372, BELT = .915, cl = THREE.MathUtils.clamp, sm = THREE.MathUtils.smoothstep;
const inset = z => { const s = cl((Math.abs(z) - (L - .09)) / .09, 0, 1); return .065 * (1 - Math.sqrt(1 - s * s)); };
const top = z => (z > .8 ? BELT - .075 * ((z - .8) / 1.15) ** 1.4 : BELT - .012 * sm(-z, 1, 1.95)) - inset(z);
const hw = z => .745 - .05 * Math.max(0, z / L) ** 2.4 - .055 * Math.max(0, -z / L) ** 2.4 - inset(z);
const low = z => { let y = .265 + .05 * sm(Math.abs(z), 1.6, 1.95); for (const c of WZ) { const d = z - c; if (Math.abs(d) < AR) y = Math.max(y, WR + Math.sqrt(AR * AR - d * d)); } return y; };
const flare = (z, y) => { let f = 0; for (const c of WZ) { const d = Math.hypot(z - c, y - WR) - AR; f = Math.max(f, .017 * (1 - sm(d, .004, .05))); } return y > WR - .05 ? f : f * .5; };
const side = (z, y) => { const k = (y - .6) / .34; return hw(z) * (1 - (k < 0 ? .055 : .035) * k * k) + flare(z, y) + .008 * Math.exp(-(((y - .735) / .02) ** 2)); };

let lite = false; export const paintMat = o => { if (!lite) return new THREE.MeshPhysicalMaterial(o); const { clearcoat, clearcoatRoughness, ...q } = o; return new THREE.MeshStandardMaterial({ ...q, roughness: Math.max(.16, q.roughness * .62) }); }; export const setLite = v => { lite = v; };
export function grid(rows, close) { // rows: מערך של שורות נקודות
  const n = rows[0].length, p = [], uv = [], ix = []; rows.forEach(r => r.forEach(q => { p.push(...q); uv.push(q[2] / 4 + .5, q[1] / 1.5); }));
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + 1, c = a + n, d = c + 1; ix.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
export const flip = g => { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } g.computeVertexNormals(); return g; };

export function kit(G, side) { // כלי בנייה משותפים לכל המכוניות
  const P = (x, y, z) => new THREE.Vector3(x, y, z);
  const put = (k, g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { if (g.index === null) g = g; const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)); g.applyMatrix4(m); G[k].push(g); };
  const box = (w, h, d, r = 0) => { if (!r) return new THREE.BoxGeometry(w, h, d); const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, 1.5 * Math.PI); s.absarc(a, -b, r, 1.5 * Math.PI, 2 * Math.PI); const e = Math.min(r * .6, d * .3), g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * e, bevelEnabled: true, bevelSize: e * .7, bevelThickness: e, bevelSegments: lite ? 1 : 3, curveSegments: lite ? 2 : 6 }); g.translate(0, 0, -(d - 2 * e) / 2); return g; };

  const face = (a, b, c, d, cuts, rail = [.045, .9]) => { // a,b למטה, c,d למעלה
    const q = (s, t, o = 0) => P(0, 0, 0).lerpVectors(a, b, s).multiplyScalar(1 - t).add(P(0, 0, 0).lerpVectors(c, d, s).multiplyScalar(t)).addScaledVector(N, o), N = P(0, 0, 0).crossVectors(P(0, 0, 0).subVectors(b, a), P(0, 0, 0).subVectors(c, a)).normalize();
    const patch = (k, s0, s1, t0, t1, o, th) => { const v = [q(s0, t0, o), q(s1, t0, o), q(s0, t1, o), q(s1, t1, o)], w = [q(s0, t0, o - th), q(s1, t0, o - th), q(s0, t1, o - th), q(s1, t1, o - th)], p = [], F = (a, b, c, d) => { for (const n of [a, b, c, b, d, c]) p.push(n.x, n.y, n.z); }; F(v[0], v[1], v[2], v[3]); F(w[0], w[1], v[0], v[1]); F(v[2], v[3], w[2], w[3]); F(w[0], v[0], w[2], v[2]); F(v[1], w[1], v[3], w[3]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2).fill(.5), 2)); g.computeVertexNormals(); G[k].push(g); };
    patch('glass', .004, .996, .01, .99, -.012, .001); patch('paint', 0, 1, 0, rail[0], .006, .03); patch('paint', 0, 1, rail[1], 1, .006, .03); let prev = null;
    for (const [s0, s1] of cuts) { patch('paint', s0, s1, 0, 1, .006, .03); if (prev !== null) { const e = .006, f = .018; patch('black', prev, prev + e, rail[0], rail[1], .003, .016); patch('black', s0 - e, s0, rail[0], rail[1], .003, .016); patch('black', prev, s0, rail[0], rail[0] + f, .003, .016); patch('black', prev, s0, rail[1] - f, rail[1], .003, .016); patch('chrome', prev + e, s0 - e, rail[0] + f, rail[0] + f + .01, .004, .01); } prev = s1; }
    return { q, patch };
  };
  const strip = (k, pts, w, o) => { const p = [], uv = []; for (let i = 0; i < pts.length - 1; i++) for (const s of [1, -1]) { const [z0, y0] = pts[i], [z1, y1] = pts[i + 1], l = Math.hypot(z1 - z0, y1 - y0) || 1, nz = -(y1 - y0) / l * w / 2, ny = (z1 - z0) / l * w / 2, V = (z, y) => [s * (side(z, y) + o), y, z], a = V(z0 + nz, y0 + ny), b = V(z0 - nz, y0 - ny), c = V(z1 + nz, y1 + ny), d = V(z1 - nz, y1 - ny); for (const q of [a, b, c, b, d, c]) { p.push(...q); uv.push(.5, .5); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); G[k].push(g); };
  const line = (z0, y0, z1, y1, n = 14) => Array.from({ length: n + 1 }, (_, i) => [z0 + (z1 - z0) * i / n, y0 + (y1 - y0) * i / n]);
  const lathe = (pts, n = 40) => { if (lite) n = Math.max(12, Math.round(n * .6)); const g = new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(...q)), n); g.rotateZ(-Math.PI / 2); return g; };
  return { P, put, box, face, strip, line, lathe };
}
export const merge = G => { const out = {}; for (const k in G) if (G[k].length) out[k] = mergeGeometries(G[k].map(g => { const q = g.index ? g.toNonIndexed() : g; for (const n of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(n)) q.deleteAttribute(n); return q; })); return out; };

function build() {
  const G = { paint: [], chrome: [], black: [], glass: [], tyre: [], rim: [], seat: [], red: [], lens: [], amber: [] };
  const { P, put, box, face, strip, line, lathe } = kit(G, side);

  /* גוף */
  const zs = new Set(); for (let i = 0; i <= 44; i++) zs.add(+(-L + 2 * L * i / 44).toFixed(4)); for (const c of WZ) for (let i = 0; i <= 26; i++) zs.add(+(c - AR * Math.cos(Math.PI * i / 26)).toFixed(4)); for (let i = 0; i <= 8; i++) { const q = +(L - .09 * (1 - Math.sin(Math.PI / 2 * i / 8))).toFixed(4); zs.add(q); zs.add(-q); }
  const Z = [...zs].sort((a, b) => a - b).filter((z, i, a) => !i || z - a[i - 1] > .0012), R = .075, half = z => {
    const y0 = low(z), T = top(z), w = side(z, T - R), o = []; for (let i = 0; i <= 13; i++) { const y = y0 + (T - R - y0) * i / 13; o.push([side(z, y), y]); }
    for (let i = 1; i <= 7; i++) { const a = Math.PI / 2 * i / 7; o.push([w - R + R * Math.cos(a), T - R + R * Math.sin(a)]); }
    const cr = z > .75 ? .032 : .012; for (let i = 1; i <= 8; i++) { const u = 1 - i / 8, x = (w - R) * u; let y = T + cr * (1 - u * u); if (z > .8 && z < L - .02) y += .012 * sm(u, .86, .62) * sm(z, .8, .95); o.push([x, y]); } return o; };
  const H = Z.map(half); G.paint.push(flip(grid(H.map((h, i) => h.map(q => [q[0], q[1], Z[i]]))))); G.paint.push(grid(H.map((h, i) => h.map(q => [-q[0], q[1], Z[i]]))));
  for (const e of [0, Z.length - 1]) { const g = grid(H[e].map(q => [[-q[0], q[1], Z[e]], [0, q[1], Z[e] + (e ? .012 : -.012)], [q[0], q[1], Z[e]]])); G.paint.push(e ? flip(g) : g); if (g.attributes.normal.getZ(1) * (e ? 1 : -1) < 0) flip(g); }
  put('black', box(1.2, .5, 3.5), 0, .5, 0); put('black', box(1.36, .1, 1.7), 0, .29, .03);

  /* תא נוסעים: ארבע דפנות, כל אחת זכוכית ומסגרות דקות מעליה */
  const yb = BELT + .004, yt = 1.375, bf = .8, br = -1.87, tf = .3, tr = -1.62, wb = .672, wt = .578;
  for (const s of [1, -1]) { const A = [P(s * wb, yb, bf), P(s * wt, yt, tf)], Bk = [P(s * wb, yb, br), P(s * wt, yt, tr)], cuts = s > 0 ? [[0, .016], [.408, .44], [.7, .735], [.965, 1]] : [[0, .035], [.265, .3], [.56, .592], [.984, 1]]; const f = s > 0 ? face(A[0], Bk[0], A[1], Bk[1], cuts) : face(Bk[0], A[0], Bk[1], A[1], cuts); const v = s > 0 ? .135 : .865; f.patch('chrome', v - .004, v + .004, .05, .9, .004, .012); }
  face(P(-wb, yb, bf), P(wb, yb, bf), P(-wt, yt, tf), P(wt, yt, tf), [[0, .03], [.97, 1]], [.03, .93]); face(P(wb, yb, br), P(-wb, yb, br), P(wt, yt, tr), P(-wt, yt, tr), [[0, .07], [.93, 1]], [.1, .86]);
  for (const s of [1, -1]) for (const [b, t] of [[bf, tf], [br, tr]]) { const a = P(s * (wb - .012), yb - .01, b + (b > 0 ? -.012 : .012)), c = P(s * (wt - .012), yt, t + (t > 0 ? -.012 : .012)), d = P(0, 0, 0).subVectors(c, a), g = new THREE.CylinderGeometry(.024, .026, d.length(), 12, 1); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(P(0, 1, 0), d.clone().normalize())); g.translate((a.x + c.x) / 2, (a.y + c.y) / 2, (a.z + c.z) / 2); G.paint.push(g); }
  { // גג
    const rows = [], cz = (tf + tr) / 2, a = wt + .022, b = (tf - tr) / 2 + .03, S = (c, n) => Math.sign(c) * Math.abs(c) ** (2 / n), ring = (r, y) => Array.from({ length: 73 }, (_, i) => { const t = i / 72 * Math.PI * 2; return [a * r * S(Math.cos(t), 7), y, cz + b * r * S(Math.sin(t), 9)]; });
    for (const r of [0, .3, .55, .75, .88, .95, .985]) rows.push(ring(r, yt + .012 + .062 * (1 - r ** 2.6))); rows.push(ring(1, yt + .003)); rows.push(ring(1, yt - .022)); rows.push(ring(.96, yt - .024)); const g = flip(grid(rows)); if (g.attributes.normal.getY(80) < 0) flip(g); G.paint.push(g);
    const gr = ring(1.006, yt - .02).map(q => P(...q)); G.chrome.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(gr.slice(0, -1), true), 120, .0055, 5, true));
  }
  // פנים
  for (const z of [-.12, -1.0]) for (const x of [-.3, .3]) { put('seat', box(.46, .34, .1, .04), x, 1.03, z, -.12); put('seat', box(.2, .09, .07, .03), x, 1.235, z - .03, -.1); } put('black', box(1.2, .07, .2, .03), 0, .945, .56); put('black', new THREE.TorusGeometry(.16, .011, 8, 28), .3, 1.0, .33, -.45); put('black', box(.14, .05, .02, .01), 0, 1.29, .25);

  /* קווי דלתות, פס כרום, ידיות */
  strip('black', line(.7, .33, .7, .85), .009, .0015); strip('black', line(-.36, .33, -.36, .85), .009, .0015); strip('black', line(-.36, .33, .7, .33), .009, .0015); strip('black', line(-1.9, .3, 1.9, .285, 2).slice(0, 0).concat(line(-.74, .283, .8, .283)), .02, .001);
  for (const [a, b] of [[-1.84, 1.72]]) { strip('chrome', line(a, .735, b, .725, 60), .017, .006); strip('chrome', line(a, .7455, b, .7355, 60), .006, .0035); }
  for (const s of [1, -1]) { put('chrome', box(.022, .02, .12, .008), s * (side(-.24, .8) + .024), .8, -.24); for (const d of [-.05, .05]) put('chrome', box(.03, .018, .018, .006), s * (side(-.24, .8) + .01), .8, -.24 + d); put('chrome', new THREE.CylinderGeometry(.006, .008, .08, 8), s * .71, .955, .56, 0, 0, s * -.7); put('chrome', new THREE.SphereGeometry(.058, 18, 12).scale(.95, .72, .5), s * .76, .995, .55); }
  put('chrome', new THREE.CylinderGeometry(.04, .042, .02, 20), side(-1.55, .8) + .006, .8, -1.55, 0, 0, Math.PI / 2);

  /* חזית */
  const zf = L + .02; put('black', box(.92, .2, .03, .02), 0, .635, zf - .008); for (let i = 0; i < 8; i++) put('chrome', box(.89, .0085, .018), 0, .555 + i * .0228, zf + .012); for (let i = 0; i < 5; i++) put('chrome', box(.006, .19, .012), -.3 + i * .15, .635, zf + .008); { const t = new THREE.Shape(); const f = (o, w, h, r) => { const a = w / 2 - r, b = h / 2 - r; o.absarc(a, b, r, 0, Math.PI / 2); o.absarc(-a, b, r, Math.PI / 2, Math.PI); o.absarc(-a, -b, r, Math.PI, 1.5 * Math.PI); o.absarc(a, -b, r, 1.5 * Math.PI, 2 * Math.PI); }; f(t, .955, .232, .03); const h = new THREE.Path(); f(h, .915, .192, .02); t.holes.push(h); put('chrome', new THREE.ExtrudeGeometry(t, { depth: .02, bevelSize: .004, bevelThickness: .004, bevelSegments: 2 }), 0, .635, zf - .002); }
  put('chrome', box(.05, .06, .02, .02), 0, .64, zf + .022);
  for (const s of [1, -1]) { put('paint', new THREE.CylinderGeometry(.112, .118, .1, 36, 1, true), s * .568, .672, L - .015, Math.PI / 2); put('chrome', new THREE.TorusGeometry(.099, .014, 12, 40), s * .568, .672, L + .036); put('chrome', new THREE.CircleGeometry(.1, 32), s * .568, .672, L + .016); put('lens', new THREE.SphereGeometry(.13, 28, 10, 0, 6.3, 0, .84).scale(1, .55, 1), s * .568, .672, L + .003, Math.PI / 2); put('chrome', new THREE.TorusGeometry(.034, .006, 8, 24), s * .6, .525, zf + .004); put('amber', new THREE.SphereGeometry(.034, 16, 8).scale(1, 1, .5), s * .6, .525, zf + .004); }
  for (const e of [1, -1]) { // פגושים
    const c = new THREE.CatmullRomCurve3([[-.79, 1.62], [-.785, 1.86], [-.7, 2.0], [-.4, 2.045], [0, 2.055], [.4, 2.045], [.7, 2.0], [.785, 1.86], [.79, 1.62]].map(([x, z]) => P(x, 0, z))), rows = []; for (let i = 0; i <= 70; i++) { const t = i / 70, p = c.getPointAt(t), d = c.getTangentAt(t), n = P(-d.z, 0, d.x).multiplyScalar(-1), q = []; if (n.z < 0 && Math.abs(p.x) < .6) n.negate(); const k = Math.min(1, Math.min(t, 1 - t) * 40 + .35); for (let j = 0; j <= 12; j++) { const a = j / 12 * Math.PI * 2, cx = Math.cos(a), sy = Math.sin(a); q.push([p.x + n.x * .024 * cx * k, .43 + Math.sign(sy) * Math.abs(sy) ** .7 * .046 * k, (p.z + n.z * .024 * cx * k) * e]); } rows.push(q); } let g = grid(rows); const mid = 35 * 13; if (g.attributes.normal.getZ(mid) * e < 0) flip(g); G.chrome.push(g);
    for (const x of [-.36, .36]) put('chrome', box(.045, .15, .06, .018), x, .445, e * 2.075); for (const x of [-.4, .4]) put('black', box(.05, .04, .16), x, .42, e * 1.97);
  }
  /* אחור */
  for (const s of [1, -1]) { put('chrome', box(.082, .225, .02, .02), s * .6, .66, -L - .004); put('red', box(.064, .13, .026, .016), s * .6, .695, -L - .012); put('amber', box(.064, .06, .026, .014), s * .6, .588, -L - .012); }
  put('black', box(1.0, .006, .004), 0, .5, -L - .013); for (const x of [-.51, .51]) put('black', box(.006, .36, .004), x, .68, -L - .009); put('chrome', box(.16, .022, .03, .008), 0, .74, -L - .02);
  for (const x of [-.32, .2]) { put('black', box(.012, .008, .36), x + .06, .975, .665, .72, .85); }

  /* גלגלים */
  for (const z of WZ) for (const s of [1, -1]) {
    const T = lathe([[.19, -.075], [.225, -.082], [.275, -.08], [.298, -.066], [WR, -.045], [WR, -.022], [WR - .008, -.02], [WR - .008, -.014], [WR, -.012], [WR, .012], [WR - .008, .014], [WR - .008, .02], [WR, .022], [WR, .045], [.298, .066], [.275, .08], [.225, .082], [.19, .075]], 44), R2 = lathe([[.2, .06], [.196, .078], [.186, .074], [.18, .04], [.15, .03], [.12, .046], [.105, .05], [0, .05]]), C = lathe([[.11, .048], [.112, .058], [.1, .07], [.066, .082], [.03, .088], [0, .089]]);
    for (const [k, g] of [['tyre', T], ['rim', R2], ['chrome', C]]) { if (s < 0) g.rotateY(Math.PI); g.translate(s * .655, WR, z); G[k].push(g); } for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, g = new THREE.CircleGeometry(.0125, 10).rotateY(s * Math.PI / 2); g.translate(s * (.655 + .0375), WR + Math.sin(a) * .15, z + Math.cos(a) * .15); G.black.push(g); }
  }
  return merge(G);
}

let wt; export const wearTex = () => wt ??= wear();
function wear() { // אבק, קילופים וחלודה עדינים
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 1024, 512); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647, Y = y => 512 - y / 1.5 * 512;
  const q = g.createLinearGradient(0, Y(.24), 0, Y(.62)); q.addColorStop(0, 'rgba(120,98,72,.55)'); q.addColorStop(.45, 'rgba(150,130,104,.2)'); q.addColorStop(1, 'rgba(160,140,110,0)'); g.fillStyle = q; g.fillRect(0, Y(.62), 1024, 512);
  for (let i = 0; i < 900; i++) { const y = Y(.25 + r() * r() * .7); g.fillStyle = `rgba(${100 + r() * 40},${66 + r() * 30},40,${.08 + r() * .22})`; g.beginPath(); g.arc(r() * 1024, y, .4 + r() * r() * 2.2, 0, 7); g.fill(); }
  for (let i = 0; i < 60; i++) { const x = r() * 1024, y = Y(.35 + r() * .55), h = 8 + r() * 40, k = g.createLinearGradient(0, y, 0, y + h); k.addColorStop(0, 'rgba(120,90,60,.16)'); k.addColorStop(1, 'rgba(120,90,60,0)'); g.fillStyle = k; g.fillRect(x, y, 1 + r() * 2, h); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function plateTex(txt) { const c = document.createElement('canvas'); c.width = 512; c.height = 118; const g = c.getContext('2d'); g.fillStyle = '#e9b21c'; g.fillRect(0, 0, 512, 118); g.strokeStyle = '#17130a'; g.lineWidth = 6; g.strokeRect(7, 7, 498, 104); g.fillStyle = '#17130a'; g.font = '700 88px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 256, 63); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

let geo, map, M;
export function susita(color, plate = '600-23') {
  geo ??= build(); map ??= wearTex(); const S = (c, r, m, o) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
  M ??= { chrome: S(0xd4d8dc, .16, 1, { envMapIntensity: 1.5, side: THREE.DoubleSide }), black: S(0x0d0e10, .7, 0, { side: THREE.DoubleSide }), glass: S(0x10191c, .05, .1, { transparent: true, opacity: .52, envMapIntensity: 1.7, side: THREE.DoubleSide, depthWrite: false }), tyre: S(0x17181a, .88, 0), rim: S(0xb5b0a2, .45, .35, { side: THREE.DoubleSide }), seat: S(0x5b3526, .7, 0), red: S(0xa0130c, .2, 0, { envMapIntensity: 1.3 }), lens: S(0xe9f0f2, .06, .15, { transparent: true, opacity: .42, envMapIntensity: 1.8 }), amber: S(0xd87a1a, .22, 0) };
  const g = new THREE.Group(), paint = S(color, .32, .08, { map, envMapIntensity: 1.05, side: THREE.DoubleSide });
  for (const k in geo) { const m = new THREE.Mesh(geo[k], k === 'paint' ? paint : M[k]); m.name = k; m.castShadow = !['glass', 'lens'].includes(k); m.receiveShadow = k === 'paint'; if (k === 'glass' || k === 'lens') m.renderOrder = 2; g.add(m); }
  const pm = S(0xffffff, .5, 0, { map: plateTex(plate) }); for (const [y, z, r] of [[.335, 2.035, 0], [.585, -L - .02, Math.PI]]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(.44, .102), pm); q.position.set(0, y, z); q.rotation.y = r; g.add(q); }
  return g;
}

// ג'יפון שחור מודרני, עיצוב מקורי בלי יצרן ובלי סמל. חזית לכיוון +z.
import * as THREE from 'three';
import { paintMat, kit, merge, grid, flip, plateTex } from './car.js';
const L = 2.2, WZ = [1.36, -1.3], WR = .352, AR = .425, cl = THREE.MathUtils.clamp, sm = THREE.MathUtils.smoothstep;
const endK = z => { const s = cl((Math.abs(z) - (L - .3)) / .3, 0, 1); return 1 - Math.sqrt(1 - s * s * .96); };
const top = z => (z > .95 ? 1.1 - .12 * ((z - .95) / 1.25) ** 1.5   : 1.1 + .035 * sm(-z, -.9, 2)) - (z > 0 ? .1 : .05) * endK(z);
const hw = z => .915 - .02 * sm(Math.abs(z), .9, 2) - .13 * endK(z);
const low = z => { let y = .33 + .1 * endK(z); for (const c of WZ) { const d = z - c; if (Math.abs(d) < AR) y = Math.max(y, WR + Math.sqrt(AR * AR - d * d)); } return y; };
const arch = z => Math.min(...WZ.map(c => Math.abs(z - c)));
const side = (z, y) => { // מותן, קפל תחתון וכתפיים מעל הגלגלים
  const t = top(z), k = (y - .78) / .42, sh = .02 * (1 - sm(arch(z), .15, .75)) * sm(y, .6, .82); return hw(z) * (1 - .03 * k * k * (k < 0 ? 1.9 : 1)) + sh - .016 * Math.exp(-(((y - .6 - z * -.012) / .075) ** 2)) * sm(1.3 - Math.abs(z), 0, .5) + .007 * Math.exp(-(((y - (t - .15)) / .016) ** 2)); };

function build() {
  const G = { paint: [], chrome: [], black: [], clad: [], glass: [], tyre: [], rim: [], seat: [], red: [], led: [], lens: [] }, { P, put, box, face, strip, line, lathe } = kit(G, side);
  const zs = new Set(); for (let i = 0; i <= 56; i++) zs.add(+(-L + 2 * L * i / 56).toFixed(4)); for (const c of WZ) for (let i = 0; i <= 28; i++) zs.add(+(c - AR * Math.cos(Math.PI * i / 28)).toFixed(4)); for (let i = 0; i <= 12; i++) { const q = +(L - .3 * (1 - Math.sin(Math.PI / 2 * i / 12))).toFixed(4); zs.add(q); zs.add(-q); }
  const Z = [...zs].sort((a, b) => a - b).filter((z, i, a) => !i || z - a[i - 1] > .0015), R = .1, half = z => {
    const y0 = low(z), T = top(z), w = side(z, T - R), o = []; for (let i = 0; i <= 18; i++) { const y = y0 + (T - R - y0) * i / 18; o.push([side(z, y), y]); }
    for (let i = 1; i <= 8; i++) { const a = Math.PI / 2 * i / 8; o.push([w - R + R * Math.cos(a), T - R + R * Math.sin(a)]); }
    const cr = z > .85 ? .05 : .01; for (let i = 1; i <= 10; i++) { const u = 1 - i / 10; let y = T + cr * (1 - u * u); if (z > .95) y += .014 * Math.exp(-(((u - .72) / .13) ** 2)) * sm(z, .95, 1.2) * sm(L - z, .02, .4); o.push([(w - R) * u, y]); } return o; };
  const H = Z.map(half); G.paint.push(flip(grid(H.map((h, i) => h.map(q => [q[0], q[1], Z[i]]))))); G.paint.push(grid(H.map((h, i) => h.map(q => [-q[0], q[1], Z[i]]))));
  for (const e of [0, Z.length - 1]) { const g = grid(H[e].map(q => [[-q[0], q[1], Z[e]], [-q[0] * .5, q[1], Z[e] + (e ? .02 : -.02)], [0, q[1], Z[e] + (e ? .028 : -.028)], [q[0] * .5, q[1], Z[e] + (e ? .02 : -.02)], [q[0], q[1], Z[e]]])); if (g.attributes.normal.getZ(12) * (e ? 1 : -1) < 0) flip(g); G.paint.push(g); }
  put('black', box(1.5, .62, 3.9), 0, .62, 0); put('black', box(1.68, .1, 1.7), 0, .34, .03);

  /* חיפוי פלסטיק: קשתות גלגל, סף ופגושים */
  for (const c of WZ) for (const s of [1, -1]) { const rows = []; for (let i = 0; i <= 32; i++) { const a = Math.PI * (-.07 + 1.14 * i / 32), r = []; for (const [d, o] of [[-.012, -.03], [-.006, .012], [.02, .02], [.058, .016], [.064, .001]]) { const z = c + Math.cos(a) * (AR + d), y = WR + Math.sin(a) * (AR + d); r.push([s * (side(z, y) + o), y, z]); } rows.push(r); } G.clad.push(grid(rows)); }
  for (const s of [1, -1]) { const rows = []; for (let i = 0; i <= 24; i++) { const z = -.83 + 1.72 * i / 24, r = []; for (const [y, o] of [[.31, -.05], [.325, .012], [.35, .02], [.435, .016], [.442, .001]]) r.push([s * (side(z, y) + o), y, z]); rows.push(r); } G.clad.push(grid(rows)); }

  /* חלונות */
  const yb = 1.115, yt = 1.625, bf = 1.02, tf = .28, br = -2.0, tr = -1.62, wb = .82, wt = .655, cuts = [[0, .012], [.37, .405], [.67, .705], [.955, 1]], cutL = cuts.map(([a, b]) => [1 - b, 1 - a]).reverse();
  for (const s of [1, -1]) { const A = [P(s * wb, yb, bf), P(s * wt, yt, tf)], B = [P(s * wb, yb + .045, br), P(s * wt, yt - .02, tr)]; const f = s > 0 ? face(A[0], B[0], A[1], B[1], cuts, [.03, .9]) : face(B[0], A[0], B[1], A[1], cutL, [.03, .9]); f.patch('chrome', .01, .97, .012, .034, .01, .02); const v = s > 0 ? [.37, .405] : [.595, .63]; f.patch('black', ...v, .035, .9, .0085, .01); const w = s > 0 ? [.67, .705] : [.295, .33]; f.patch('black', ...w, .035, .9, .0085, .01); }
  face(P(-wb, yb, bf), P(wb, yb, bf), P(-wt, yt, tf), P(wt, yt, tf), [[0, .025], [.975, 1]], [.0, .95]); face(P(wb, yb + .045, br), P(-wb, yb + .045, br), P(wt, yt - .02, tr), P(-wt, yt - .02, tr), [[0, .09], [.91, 1]], [.08, .9]);
  for (const s of [1, -1]) for (const [b, t, yo, y1] of [[bf, tf, 0, 0], [br, tr, .045, -.02]]) { const a = P(s * (wb - .015), yb + yo - .03, b + (b > 0 ? -.01 : .015)), c = P(s * (wt - .015), yt + y1, t + (t > 0 ? -.015 : .015)), d = P(0, 0, 0).subVectors(c, a), g = new THREE.CylinderGeometry(.03, .035, d.length(), 14, 1); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(P(0, 1, 0), d.clone().normalize())); g.translate((a.x + c.x) / 2, (a.y + c.y) / 2, (a.z + c.z) / 2); G.paint.push(g); }
  { const rows = [], z0 = tf + .02, z1 = tr - .02, cz = (z0 + z1) / 2, a = wt + .03, b = (z0 - z1) / 2, S = (c, n) => Math.sign(c) * Math.abs(c) ** (2 / n), ring = (r, y) => Array.from({ length: 81 }, (_, i) => { const t = i / 80 * Math.PI * 2, z = S(Math.sin(t), 8); return [a * r * S(Math.cos(t), 6), y - .02 * sm(-z * r, .2, 1), cz + b * r * z]; });
    for (const r of [0, .3, .55, .75, .88, .95, .985]) rows.push(ring(r, yt + .014 + .075 * (1 - r ** 2.4))); rows.push(ring(1, yt + .004)); rows.push(ring(1, yt - .03)); rows.push(ring(.95, yt - .032)); const g = flip(grid(rows)); if (g.attributes.normal.getY(90) < 0) flip(g); G.paint.push(g);
    const pano = [0, .4, .8, 1].map(r => ring(r * .8, yt + .02 + .075 * (1 - (r * .8) ** 2.4)).map(([x, y, z]) => [x * .92, y + .001, cz + .12 + (z - cz) * .8])); const q = flip(grid(pano)); if (q.attributes.normal.getY(90) < 0) flip(q); G.black.push(q);
    for (const s of [1, -1]) { const c = new THREE.CatmullRomCurve3([P(s * .6, yt + .03, .1), P(s * .605, yt + .085, 0), P(s * .605, yt + .09, -.7), P(s * .605, yt + .072, -1.35), P(s * .6, yt + .01, -1.48)]); G.chrome.push(new THREE.TubeGeometry(c, 40, .013, 8)); }
    const sp = box(1.24, .03, .24, .012); put('paint', sp, 0, yt - .005, tr - .1, -.12); put('red', box(.3, .012, .01), 0, yt - .012, tr - .222); const an = new THREE.ConeGeometry(.045, .09, 4).scale(.45, 1, 1.5); put('paint', an, 0, yt + .075, tr + .16, -.35); }
  for (const z of [-.05, -1.0]) for (const x of [-.36, .36]) { put('seat', box(.52, .42, .12, .05), x, 1.27, z, -.14); put('seat', box(.25, .14, .08, .04), x, 1.53, z - .04, -.1); } put('black', box(1.45, .08, .3, .03), 0, 1.13, .74); put('black', new THREE.TorusGeometry(.17, .016, 8, 28), .36, 1.23, .42, -.4); put('black', box(.2, .07, .02, .015), 0, 1.53, .28);

  /* דלתות, ידיות, מראות */
  strip('black', line(.78, .42, .78, 1.06, 18), .008, .0015); strip('black', line(-.13, .42, -.13, 1.06, 18), .008, .0015); strip('black', line(-.9, .72, -.98, 1.02, 10), .008, .0015);
  for (const s of [1, -1]) { for (const z of [0, -.84]) { put('paint', box(.026, .03, .2, .011), s * (side(z, .95) + .022), .95, z); put('black', box(.012, .05, .15, .005), s * (side(z, .95) - .001), .945, z); } put('paint', new THREE.SphereGeometry(.12, 24, 16).scale(1, .68, .55), s * 1.01, 1.185, .69); put('black', new THREE.CylinderGeometry(.018, .024, .16, 10), s * .9, 1.13, .7, 0, 0, s * -1.1); put('lens', new THREE.CircleGeometry(.082, 24).scale(1.15, .75, 1), s * 1.01, 1.185, .628, 0, Math.PI); put('led', box(.09, .008, .012), s * 1.05, 1.17, .755); }

  /* חזית: פס פתח רחב, פנסים דקים ומגן תחתון */
  const nose = (x, y) => { let z = L; for (let k = 0; k < 40 && side(z, y) < Math.abs(x) + .002; k++) z -= .01; return z; }, bend = (k, x0, x1, y0, y1, o, th, n = 24) => { const f = [], b = []; const rows = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, r = []; for (const [y, d] of [[y0, o - th], [y0, o], [(y0 + y1) / 2, o + th * .25], [y1, o], [y1, o - th]]) r.push([x, y, nose(x, .72) + .028 * (1 - (x / .8) ** 2) + d]); rows.push(r); } G[k].push(grid(rows)); };
  bend('black', -.52, .52, .715, .8, .012, .03); for (let i = 0; i < 4; i++) bend('clad', -.5, .5, .727 + i * .018, .733 + i * .018, .02, .012); bend('chrome', -.54, .54, .8, .81, .02, .03); bend('chrome', -.54, .54, .705, .713, .02, .03);
  for (const s of [1, -1]) { const [a, b] = s > 0 ? [.545, .775] : [-.775, -.545]; bend('black', a, b, .715, .808, .01, .03, 14); bend('led', a, b, .793, .803, .016, .01, 14); for (let i = 0; i < 3; i++) { const x = s * (.585 + i * .065); put('lens', new THREE.SphereGeometry(.026, 16, 10), x, .752, nose(x, .72) + .028 * (1 - (x / .8) ** 2)); } bend('lens', a, b, .717, .806, .024, .004, 14); bend('black', s > 0 ? .56 : -.74, s > 0 ? .74 : -.56, .47, .555, .012, .03, 10); bend('led', s > 0 ? .59 : -.71, s > 0 ? .71 : -.59, .508, .52, .02, .02, 10); }
  bend('black', -.46, .46, .44, .6, .012, .03); for (let i = 0; i < 5; i++) bend('clad', -.44, .44, .455 + i * .03, .463 + i * .03, .022, .014); bend('clad', -.76, .76, .385, .425, .03, .1); bend('chrome', -.36, .36, .392, .405, .045, .03);
  /* אחור */
  const tail = (k, x0, x1, y0, y1, o, th, n = 20) => { const rows = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, r = []; for (const [y, d] of [[y0, o - th], [y0, o], [(y0 + y1) / 2, o + th * .2], [y1, o], [y1, o - th]]) r.push([x, y, -(nose(x, .8) + .028 * (1 - (x / .8) ** 2) + d)]); rows.push(r); } G[k].push(grid(rows)); };
  for (const s of [1, -1]) { const [a, b] = s > 0 ? [.42, .79] : [-.79, -.42]; tail('black', a, b, .83, .93, .006, .03); tail('red', a + .012, b - .012, .84, .92, .012, .02); tail('lens', s > 0 ? .5 : -.62, s > 0 ? .62 : -.5, .868, .892, .017, .01, 8); tail('red', s > 0 ? .55 : -.72, s > 0 ? .72 : -.55, .5, .525, .02, .02, 8); }
  tail('red', -.42, .42, .872, .884, .01, .02); tail('clad', -.77, .77, .39, .53, .02, .08); tail('chrome', -.3, .3, .4, .43, .04, .05); tail('black', -.26, .26, .635, .765, .004, .02); tail('black', -.62, .62, .575, .581, .003, .01); put('chrome', new THREE.TorusGeometry(.045, .008, 8, 24).scale(1.4, 1, 1), .52, .42, -L - .02); put('black', box(.55, .012, .02), 0, yb + .08, br - .02, .5);

  /* גלגלים: חישוק עשר זרועות */
  for (const z of WZ) for (const s of [1, -1]) {
    const T = lathe([[.245, -.1], [.27, -.108], [.32, -.106], [.343, -.09], [WR, -.065], [WR, -.03], [WR - .009, -.027], [WR - .009, -.02], [WR, -.017], [WR, .017], [WR - .009, .02], [WR - .009, .027], [WR, .03], [WR, .065], [.343, .09], [.32, .106], [.27, .108], [.245, .1]], 52), rim = lathe([[.25, .07], [.254, .1], [.242, .102], [.232, .085], [.225, .0], [.22, -.06]], 48), disc = lathe([[.2, .012], [0, .012]], 36), hub = lathe([[.05, .05], [.052, .08], [.03, .088], [0, .089]], 24), pt = [['tyre', T], ['rim', rim], ['chrome', disc], ['rim', hub]];
    for (let i = 0; i < 5; i++) for (const o of [-.17, .17]) { const a = i / 5 * 6.283 + o, g = box(.03, .2, .026, .008); g.translate(0, .14, 0); g.rotateY(Math.PI / 2); g.translate(.078, 0, 0); g.rotateX(a); pt.push(['rim', g]); }
    for (const [k, g] of pt) { if (s < 0) g.rotateY(Math.PI); g.translate(s * .79, WR, z); G[k].push(g); }
  }
  G.black = G.black.filter(g => g.attributes.position.count); return merge(G);
}
let geo, M;
export function suv(color = 0x07080a, plate = '34-712-85') {
  geo ??= build(); const S = (c, r, m, o) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, side: THREE.DoubleSide, ...o });
  M ??= { chrome: S(0xc4c8cc, .2, 1, { envMapIntensity: 1.3 }), black: S(0x060708, .35, 0), clad: S(0x17181a, .78, 0), glass: S(0x05080a, .04, .1, { transparent: true, opacity: .8, envMapIntensity: 1.6, depthWrite: false }), tyre: S(0x111213, .9, 0), rim: S(0x8f9398, .28, .85, { envMapIntensity: 1.2 }), seat: S(0x1c1a19, .7, 0), red: S(0x9a0c0a, .16, 0, { emissive: 0x3a0202, envMapIntensity: 1.3 }), led: S(0xf4f7fa, .25, 0, { emissive: 0xaab4c0, emissiveIntensity: .35 }), lens: S(0xdfe8ee, .05, .2, { transparent: true, opacity: .3, envMapIntensity: 1.8, depthWrite: false }) };
  const g = new THREE.Group(), paint = paintMat({ color, roughness: .38, metalness: .35, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.25, side: THREE.DoubleSide });
  for (const k in geo) { const m = new THREE.Mesh(geo[k], k === 'paint' ? paint : M[k]); m.name = k; m.castShadow = !['glass', 'lens', 'led'].includes(k); if (k === 'glass' || k === 'lens') m.renderOrder = 2; g.add(m); }
  const pm = S(0xffffff, .5, 0, { map: plateTex(plate) }); for (const [y, z, r] of [[.65, 2.262, 0], [.7, -2.262, Math.PI]]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(.5, .112), pm); q.position.set(0, y, z); q.rotation.y = r; g.add(q); }
  return g;
}

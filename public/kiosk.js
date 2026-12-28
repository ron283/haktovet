// הקיוסק של סבו ומדפי הסחורה, בנויים בתלת־ממד מתוך תמונת הרפרנס (tex/kiosk.webp)
import * as THREE from 'three';
const AX = 704, AY = 850, u = x => x / AX, v = y => 1 - (y - 180) / AY, ax = x => x / 2.6, ay = y => 500 + y / 2.6;

class Geo { // אוסף משולשים לרשת אחת
  constructor() { this.p = []; this.n = []; this.t = []; this.i = []; this.m = new THREE.Matrix4(); }
  at(x = 0, y = 0, z = 0, ry = 0, rx = 0) { this.m.makeRotationFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')).setPosition(x, y, z); return this; }
  vert(x, y, z, nx, ny, nz, px, py) { const a = new THREE.Vector3(x, y, z).applyMatrix4(this.m), b = new THREE.Vector3(nx, ny, nz).transformDirection(this.m); this.p.push(a.x, a.y, a.z); this.n.push(b.x, b.y, b.z); this.t.push(u(px), v(py)); return this.p.length / 3 - 1; }
  tri(a, b, c, d) { this.i.push(a, b, c); if (d !== undefined) this.i.push(a, c, d); }
  face(w, h, r) { const [x0, y0, x1, y1] = r; this.tri(this.vert(-w / 2, 0, 0, 0, 0, 1, x0, y1), this.vert(w / 2, 0, 0, 0, 0, 1, x1, y1), this.vert(w / 2, h, 0, 0, 0, 1, x1, y0), this.vert(-w / 2, h, 0, 0, 0, 1, x0, y0)); }
  poly(q, sx, sy, cx, by) { this.tri(...[3, 2, 1, 0].map(k => this.vert((q[k][0] - cx) * sx, (by - q[k][1]) * sy, 0, 0, 0, 1, ax(q[k][0]), ay(q[k][1])))); }
  box(w, h, d, r) { // חזית מהתמונה, הצדדים והגג מהשוליים שלה
    const [x0, y0, x1, y1] = r, e = (x1 - x0) * .07, f = (y1 - y0) * .05, W = w / 2, D = d / 2, V = (x, y, z, n, px, py) => this.vert(x, y, z, ...n, px, py);
    let n = [0, 0, 1]; this.tri(V(-W, 0, D, n, x0, y1), V(W, 0, D, n, x1, y1), V(W, h, D, n, x1, y0), V(-W, h, D, n, x0, y0));
    n = [1, 0, 0]; this.tri(V(W, 0, D, n, x1 - e, y1), V(W, 0, -D, n, x1, y1), V(W, h, -D, n, x1, y0), V(W, h, D, n, x1 - e, y0));
    n = [-1, 0, 0]; this.tri(V(-W, 0, -D, n, x0, y1), V(-W, 0, D, n, x0 + e, y1), V(-W, h, D, n, x0 + e, y0), V(-W, h, -D, n, x0, y0));
    n = [0, 1, 0]; this.tri(V(-W, h, D, n, x0, y0 + f), V(W, h, D, n, x1, y0 + f), V(W, h, -D, n, x1, y0), V(-W, h, -D, n, x0, y0));
  }
  lathe(prof, h, r, rect, seg = this.lo || 10) { // גוף סיבוב, החזית מוטלת עליו מהתמונה
    const [x0, y0, x1, y1] = rect, c = (x0 + x1) / 2, hw = (x1 - x0) / 2 * .97; let last = null;
    for (const [ry, rr] of prof) { const row = []; for (let k = 0; k <= seg; k++) { const a = -Math.PI * .62 + k / seg * Math.PI * 1.24, s = Math.sin(a), q = Math.max(-1, Math.min(1, Math.abs(a) > Math.PI / 2 ? Math.sign(a) : s)); row.push(this.vert(s * r * rr, ry * h, Math.cos(a) * r * rr, s, .12, Math.cos(a), c + q * hw * rr, y1 - (y1 - y0) * ry)); } if (last) for (let k = 0; k < seg; k++) this.tri(last[k], last[k + 1], row[k + 1], row[k]); last = row; }
    const top = this.vert(0, h, 0, 0, 1, 0, c, y0 + 1.2); for (let k = 0; k < seg; k++) this.tri(last[k], last[k + 1], top);
  }
  done() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.t, 2)); g.setIndex(this.i); return g; }
}
const CAN = [[0, .97], [.02, 1], [.97, 1], [1, .95]], BOT = [[0, .95], [.03, 1], [.6, 1], [.74, .78], [.86, .42], [1, .4]];
// [שמאל, ימין, למעלה, ריבוע?] בפיקסלים של התמונה המוגדלת
const ROWS = [
  [257, [[190, 267, 168, 1], [274, 345, 177, 1], [365, 422, 122], [449, 507, 137], [530, 588, 170], [609, 673, 121, 1], [700, 755, 179], [781, 839, 166], [866, 922, 122], [947, 1004, 137], [1030, 1090, 136, 1], [1112, 1168, 172], [1194, 1253, 128], [1276, 1333, 123], [1359, 1415, 169], [1442, 1499, 122], [1518, 1588, 124, 1]]],
  [454, [[196, 266, 335], [287, 343, 349], [360, 427, 332], [447, 510, 361], [529, 592, 353], [611, 673, 323, 1], [698, 754, 337], [946, 1005, 359, 1], [1027, 1087, 346], [1110, 1166, 376], [1190, 1252, 330], [1273, 1331, 333], [1351, 1417, 377], [1437, 1491, 375], [1511, 1583, 356]]],
  [647, [[285, 352, 531], [449, 514, 570], [537, 597, 534], [619, 676, 542], [1028, 1087, 512, 1], [1106, 1169, 549], [1188, 1249, 531], [1270, 1326, 557], [1348, 1416, 523], [1433, 1495, 529], [1510, 1571, 505, 1]]],
];
const ALL = ROWS.flatMap(([b, l]) => l.map(([x0, x1, t, q]) => ({ r: [ax(x0), ay(t), ax(x1), ay(b)], q }))).filter(o => o.r[2] < ax(645) || o.r[0] > ax(1010) || o.r[3] < ay(300));
const WOOD = [ax(420), ay(258), ax(1240), ay(270)], TOP = [250, 818, 500, 824], CANDY = [[1191, 1304], [1311, 1404], [1411, 1504], [1511, 1611], [1613, 1714], [1716, 1826]].map(([a, b]) => [ax(a), ay(746), ax(b), ay(807)]);
const good = (g, o, x, y, z, s, turn = 0) => { const w = (o.r[2] - o.r[0]) * s, h = (o.r[3] - o.r[1]) * s; g.at(x, y, z, turn); if (o.q) g.box(w, h, w * .7, o.r); else g.lathe(CAN, h, w / 2, o.r); };

const PT = new Map();
export function photoMat(img, em = .3) {
  let t = PT.get(img); if (!t) { t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; PT.set(img, t); }
  const m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: em, roughness: .6, color: 0xd8d0c8 }); return m;
}
// דוכן קטן של המחתרת: מדפים, דלפק וסוכך. הרוחב הוא 1.9 והחזית פונה ל־z+
export function stallGeo(R) {
  const g = new Geo(), W = 1.86, S = .0046; g.lo = 6;
  g.at(0, .02, .02).box(W, 1.0, .5, [100 + R() * 60, 882, 575, 998]); g.at(0, 1.02, .06).box(W + .1, .06, .64, TOP);
  for (let k = 0; k < 3; k++) { const y = 1.26 + k * .42; g.at(0, y - .03, -.08).box(W, .03, .26, WOOD); let x = -W / 2 + .12; while (x < W / 2 - .1) { const o = ALL[Math.floor(R() * ALL.length)], w = (o.r[2] - o.r[0]) * S; good(g, o, x + w / 2, y, -.06 + R() * .03, S, (R() - .5) * .3); x += w + .015 + R() * .045; if (R() < .1) x += .12; } }
  let x = -W / 2 + .12; while (x < W / 2 - .22) { if (R() < .75) { const c = CANDY[Math.floor(R() * 6)], w = (c[2] - c[0]) * .0052; g.at(x + w / 2, 1.08, .2 + R() * .06, (R() - .5) * .2, -.12).box(w, .125, .2, c); x += w + .02; } else { const o = ALL[Math.floor(R() * ALL.length)]; good(g, o, x + .08, 1.08, .2, .0052); x += .2; } }
  awning(g, W + .16, 2.62, .28, .62, .24, 32); return g.done();
}
const EDGE = [471, 473, 478, 483, 482, 478, 472, 470, 475, 480, 482, 478, 473, 470, 473, 478, 481, 480, 474, 470, 471, 476, 480, 480, 476, 472, 470, 474, 479, 481, 478, 479, 481, 479, 474, 471, 472, 477, 481, 481, 478, 473, 471, 475, 480, 483, 480, 475, 472, 475, 480, 483, 482, 476, 472, 475, 481, 484, 483, 478, 473, 475, 485, 485, 485];
function awning(g, w, y, z0, z1, drop, seg) { // y = קו הבד התחתון של המסגרת
  const V = (x, yy, z, n, px, py) => g.vert(x, yy, z, ...n, px, py); g.at(); const n1 = [0, .8, .6], n2 = [0, 0, 1];
  const A = seg === 32 ? [16, 48] : [0, 64], px = k => (A[0] + (A[1] - A[0]) * k / seg) * 11; let a = null;
  for (let k = 0; k <= seg; k++) { const x = -w / 2 + w * k / seg, P = px(k), e = EDGE[Math.round(P / 11)], b = [V(x, y + .3 * (z1 - z0) + .1, z0, n1, 352 + (P - 352) * .97, 371), V(x, y + .07, z1 - .02, n1, P, 397.5), V(x, y + .07, z1, n2, P, 399), V(x, y, z1, n2, P, 416), V(x, y, z1 - .01, n2, P, 419), V(x, y - drop * (e - 419) / 62, z1 - .02 - .02 * Math.sin(k), n2, P, e - 1.5)]; if (a) for (const [i, j] of [[0, 1], [2, 3], [4, 5]]) g.tri(a[j], b[j], b[i], a[i]); a = b; }
}

export function buildKiosk(group, img, kz) {
  const root = new THREE.Group(); root.position.set(6.4, 0, kz); root.rotation.y = -Math.PI / 2; group.add(root);
  const s = .00526, Y = p => .16 + (1018 - p) * s, back = p => 1.62 + (Y(p) - 1.62) * 1.2, X = p => (p - 352) * s;
  // חזית
  const front = new Geo(); const cw = 704 * s; front.at(0, .16, .02).box(cw, Y(815) - .16, .16, [2, 826, 702, 1016]);
  front.at(0, Y(815) - .06, -.12).box(cw + .06, .07, .74, [250, 818, 500, 824]);
  // מדפים וסחורה
  const g = new Geo(), bs = s * 1.2, bz = -1.32, bx = p => (p - 352) * bs;
  ROWS.forEach(([b, l], r) => { const y = back(ay(b)); g.at(bx(ax(903)), y - .035, bz + .16).box((ax(1610) - ax(190)) * bs, .035, .34, WOOD); l.forEach(([x0, x1, t, q], k) => x1 > 640 && x0 < 1010 && b > 300 ? 0 : good(g, { r: [ax(x0), ay(t), ax(x1), ay(b)], q }, bx(ax((x0 + x1) / 2)), y, bz + .17 + (k * 7 % 3) * .02, bs, ((k * 13 % 5) - 2) * .06)); });
  // במקום שבו האיש מסתיר בתמונה
  for (const [r, from, xs] of [[1, 9, [726, 805, 885, 976]], [2, 3, [232, 400, 648, 726, 805, 885, 968]]]) xs.forEach((x, k) => good(g, ALL[(from * 5 + k * 7) % ALL.length], bx(ax(x)), back(ay(ROWS[r][0])), bz + .17, bs, .1));
  // מתקן הסיגריות, בקבוקים, חטיפים
  g.at(1.5, back(ay(575)) - .1, -.62, -.62).box(.4, 1.02, .14, [ax(1622), ay(165), ax(1758), ay(572)]);
  [[1646, 1671, 48], [1671, 1697, 40], [1698, 1726, 30], [1728, 1756, 25], [1758, 1792, 24]].forEach(([a, b, t], k) => { g.at(1.36 + k * .082, back(ay(575)) + .92, -.52 - k * .055); g.lathe(BOT, .3, .043, [ax(a), ay(t), ax(b), ay(156)]); });
  [[1583, 1637, 584], [1641, 1689, 588], [1693, 1743, 593]].forEach(([a, b, t], k) => { g.at(1.2 + k * .16, Y(812) + .01, -.36 - k * .03); g.lathe(BOT, .33, .066, [ax(a), ay(t), ax(b), ay(712)]); });
  for (const [y, q] of [[299, [[[42, 138], [113, 150], [133, 294], [62, 294]], [[115, 166], [164, 166], [181, 298], [135, 295]]]], [519, [[[36, 361], [115, 359], [144, 510], [62, 516]], [[117, 361], [174, 361], [196, 499], [146, 504]]]]]) { const yy = back(ay(y)) - .02; g.at(-1.6, yy - .03, -.72, .7).box(.52, .035, .24, WOOD); q.forEach((c, k) => { g.at(-1.63 + k * .02, yy, -.7 + k * .05, .6, -.12); g.poly(c, bs / 2.6 * 1.18, bs / 2.6 * 1.18, 110, y); }); }
  // על הדלפק
  const ct = Y(815) + .01; CANDY.forEach((c, k) => { const w = (c[2] - c[0]) * s; g.at(X((c[0] + c[2]) / 2) - .06, ct, .02, 0, -.1).box(w, .135, .26, c); });
  g.at(X(ax(1238)) - .06, ct + .12, -.06).box(.19, .13, .08, [ax(1192), ay(686), ax(1284), ay(738)]);
  g.at(X(ax(400)), ct, -.02, .15).box(.15, .33, .14, [ax(364), ay(650), ax(436), ay(801)]); good(g, { r: [ax(480), ay(682), ax(545), ay(781)] }, X(ax(505)), ct, -.16, s); good(g, { r: [ax(513), ay(718), ax(584), ay(801)] }, X(ax(552)), ct, .06, s);
  g.at(X(ax(163)) + .06, ct, -.06).box(.6, .12, .4, [ax(4), ay(757), ax(322), ay(806)]); // כיריים
  g.at(); { const V = (x, z, px, py) => g.vert(x, ct + .012, z, 0, 1, 0, ax(px), ay(py)); g.tri(V(.26, .16, 1012, 811), V(.56, .14, 1146, 807), V(.52, -.1, 1090, 769), V(.24, -.08, 968, 772)); }
  // שלט וסוכך
  const top = new Geo(); awning(top, cw + .1, 2.92, .02, .72, .3, 64); top.at(0, Y(350) - .32, .0).box(cw + .1, (350 - 184) * s, .22, [1, 184, 703, 350]);
  const mk = (geo, em) => { const m = new THREE.Mesh(geo.done(), photoMat(img, em)); m.castShadow = m.receiveShadow = true; root.add(m); return m; };
  const mg = mk(g, .2), mf = mk(front, .5), mt = mk(top, .42);
  mt.material.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n float lum=dot(diffuseColor.rgb,vec3(.3,.59,.11)); totalEmissiveRadiance+=uLit*diffuseColor.rgb*smoothstep(.6,.88,lum)*step(1.-(352.-180.)/850.,vMapUv.y);').replace('void main() {', 'uniform float uLit;\nvoid main() {'); sh.uniforms.uLit = lit; }; const lit = { value: 1.7 };
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, 1.4, 8).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.8, 2.7) })); tube.position.set(-.05, 2.72, -.5); root.add(tube);
  return { root, power(on) { mg.material.emissiveIntensity = on ? .2 : .01; mt.material.emissiveIntensity = on ? .42 : .06; mf.material.emissiveIntensity = on ? .5 : .15; lit.value = on ? 1.7 : 0; tube.visible = on; } };
}

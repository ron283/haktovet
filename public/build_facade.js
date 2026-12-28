// בניין מתוך תמונה: קיר שטוח עם אור אפוי, ומרפסות, מזגנים וכרכובים שבולטים ממנו
import * as THREE from 'three';
import { FAC } from './facades.js';
const HP = Math.PI / 2;

function reliefGeo(F, k) { // כל החלקים הבולטים ברשת אחת. ציר z פונה לרחוב
  const p = [], n = [], t = [], ix = []; let c = 0;
  const quad = (a, nn, uv) => { a.forEach((v, i) => { p.push(...v); n.push(...nn); t.push(uv[i][0] / F.W, 1 - uv[i][1] / F.TH); }); ix.push(c, c + 1, c + 2, c, c + 2, c + 3); c += 4; };
  for (const q of F.parts) {
    const X0 = (q.r[0] - F.w / 2) * k, X1 = (q.r[2] - F.w / 2) * k, Y1 = (F.h - q.r[1]) * k, Y0 = (F.h - q.r[3]) * k, d = q.d, [u0, v0, u1, v1] = q.u, e = Math.min(10, (u1 - u0) * .08), f = Math.min(6, (v1 - v0) * .12);
    const seg = Math.max(1, Math.round((X1 - X0) / 1.1)); // חלוקה כדי שהאור האפוי יהיה עדין
    for (let i = 0; i < seg; i++) { const a = i / seg, b = (i + 1) / seg, x0 = X0 + (X1 - X0) * a, x1 = X0 + (X1 - X0) * b, s0 = u0 + (u1 - u0) * a, s1 = u0 + (u1 - u0) * b;
      quad([[x0, Y0, d], [x1, Y0, d], [x1, Y1, d], [x0, Y1, d]], [0, 0, 1], [[s0, v1], [s1, v1], [s1, v0], [s0, v0]]);
      quad([[x0, Y1, d], [x1, Y1, d], [x1, Y1, 0], [x0, Y1, 0]], [0, 1, 0], [[s0, v0 + f], [s1, v0 + f], [s1, v0], [s0, v0]]);
      quad([[x0, Y0, 0], [x1, Y0, 0], [x1, Y0, d], [x0, Y0, d]], [0, -1, 0], [[s0, v1 - f], [s1, v1 - f], [s1, v1], [s0, v1]]); }
    quad([[X1, Y0, d], [X1, Y0, 0], [X1, Y1, 0], [X1, Y1, d]], [1, 0, 0], [[u1 - e, v1], [u1, v1], [u1, v0], [u1 - e, v0]]);
    quad([[X0, Y0, 0], [X0, Y0, d], [X0, Y1, d], [X0, Y1, 0]], [-1, 0, 0], [[u0, v1], [u0 + e, v1], [u0 + e, v0], [u0, v0]]);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); g.setIndex(ix); return g;
}

// ctx: { street, b, B, img, std, plasterN, metal, win, R }
export function photoFacade(ctx, name, s, z0, z1, y0 = 3.5) {
  const { street, b, B, std, R } = ctx, F = FAC[name], w = z1 - z0, k = w / F.w, H = F.h * k, zc = (z0 + z1) / 2, ry = -s * HP;
  const tex = new THREE.Texture(ctx.img); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.needsUpdate = true;
  const nm = ctx.plasterN.clone(); nm.wrapS = nm.wrapT = THREE.RepeatWrapping; nm.repeat.set(w / 3.2, H / 3.2 * F.TH / F.H); nm.needsUpdate = true;
  const mat = std(0xffffff, .88, { map: tex, normalMap: nm, normalScale: new THREE.Vector2(.55, .55) }); mat.userData.avg = .36;
  const pg = new THREE.PlaneGeometry(w, H), uv = pg.attributes.uv, v1 = 1 - F.H / F.TH; for (let i = 0; i < 4; i++) uv.setY(i, uv.getY(i) > .5 ? 1 : v1);
  const wall = new THREE.Mesh(pg, mat); wall.position.set(s * 7.985, y0 + H / 2, zc); wall.rotation.y = ry; wall.receiveShadow = true; street.add(wall); B.quad(wall);
  // חלקים בולטים
  const rm = std(0xffffff, .88, { map: tex }); rm.userData.avg = .36; const M = new THREE.Matrix4().makeRotationY(ry).setPosition(s * 7.985, y0, zc);
  b.m.set('fac' + name, { geo: 'prop', g: reliefGeo(F, k), mat: rm, l: [M] });
  const put = (x, y, d) => new THREE.Vector3(x, y, d).applyMatrix4(M);
  for (const q of F.parts) if (q.t === 's' && q.d > .5) { // מעקה ברזל אמיתי
    const X0 = (q.r[0] - F.w / 2) * k, X1 = (q.r[2] - F.w / 2) * k, yb = (F.h - q.r[1]) * k, yt = (F.h - q.top) * k, d = q.d - .04, n = Math.round((X1 - X0) / .125);
    for (const y of [yt, yb + .06]) { const c = put((X0 + X1) / 2, y, d); b.box(ctx.metal, c.x, c.y, c.z, .035, .035, X1 - X0); for (const x of [X0 + .02, X1 - .02]) { const e = put(x, y, d / 2); b.box(ctx.metal, e.x, e.y, e.z, d, .035, .035); } }
    for (let i = 0; i <= n; i++) { const c = put(X0 + (X1 - X0) * i / n, (yt + yb) / 2, d); b.box(ctx.metal, c.x, c.y, c.z, .018, yt - yb, .018); }
    for (const x of [X0 + .02, X1 - .02]) for (let i = 1; i < 7; i++) { const c = put(x, (yt + yb) / 2, d * i / 7); b.box(ctx.metal, c.x, c.y, c.z, .018, yt - yb, .018); }
  }
  for (const q of F.win) { const lit = R() < .55, r = Math.floor(R() * 3); if (!lit) continue; const c = put(((q[0] + q[2]) / 2 - F.w / 2) * k, (F.h - (q[1] + q[3]) / 2) * k, .012), ww = (q[2] - q[0]) * k * .9, hh = (q[3] - q[1]) * k * .92; b.pln(ctx.win[r], c.x, c.y, c.z, ww, hh, 1, 0, ry); b.box(ctx.frame, c.x, c.y, c.z, .03, hh, .045); if (hh > 1.2) b.box(ctx.frame, c.x, c.y + hh * .2, c.z, .03, .045, ww); }
  return { h: y0 + H, col: F.col };
}

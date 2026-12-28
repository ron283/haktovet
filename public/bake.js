// תאורה אפויה: כל המשטחים הקבועים ברחוב מקבלים אור שחושב מראש (צללים רכים, החזרים, הצללת פינות).
// ארבע קבוצות אור נשארות ניתנות לכיבוי: קיוסק, מוסך, מלון, פנס 1.
import * as THREE from 'three';

export const RANGE = 12, SIZE = 2048, DENSITY = 33;
export const uni = { uBase: { value: null }, uMask: { value: null }, uLampT: { value: null }, uG: { value: new THREE.Vector4(1, 1, 1, 1) }, uC0: { value: new THREE.Color() }, uC1: { value: new THREE.Color() }, uC2: { value: new THREE.Color() }, uC3: { value: new THREE.Color() }, uK: { value: 1 } };
export const newUni = () => { const o = {}; for (const k in uni) { const v = uni[k].value; o[k] = { value: v?.clone ? v.clone() : v }; } return o; };

export class Baker {
  quads = []; merged = []; lights = []; boxes = []; ready = false; off = new THREE.Vector3();
  constructor(u = uni) { this.u = u; }
  // רישום פאה מלבנית (4 קודקודים בסדר של PlaneGeometry)
  quad(mesh, face = 0) { this.quads.push({ mesh, face }); }

  pack() { // אריזה דטרמיניסטית לאטלס אחד
    const list = this.quads.map((q, i) => {
      q.mesh.updateWorldMatrix(true, false); const p = q.mesh.geometry.attributes.position, c = [0, 1, 2, 3].map(k => new THREE.Vector3().fromBufferAttribute(p, q.face * 4 + k).applyMatrix4(q.mesh.matrixWorld).sub(this.off));
      const w = c[0].distanceTo(c[1]), h = c[0].distanceTo(c[2]); return { q, i, c, rot: h > w, w: Math.max(w, h), h: Math.min(w, h) };
    });
    let d = DENSITY, ok = false;
    while (!ok) {
      let x = 4, y = 4, row = 0; ok = true;
      for (const r of [...list].sort((a, b) => b.h - a.h || b.w - a.w || a.i - b.i)) {
        r.pw = Math.min(SIZE - 8, Math.ceil(r.w * d)); r.ph = Math.max(4, Math.ceil(r.h * d));
        if (x + r.pw + 4 > SIZE) { x = 4; y += row + 4; row = 0; } r.x = x; r.y = y; x += r.pw + 4; row = Math.max(row, r.ph); if (y + r.ph + 4 > SIZE) { ok = false; d *= .96; break; }
      }
    }
    this.density = d;
    for (const r of list) {
      const g = r.q.mesh.geometry; let a = g.attributes.uvL; if (!a) { a = new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2).fill(1 / SIZE), 2); g.setAttribute('uvL', a); }
      const X0 = (r.x + .5) / SIZE, X1 = (r.x + r.pw - .5) / SIZE, Y0 = (r.y + .5) / SIZE, Y1 = (r.y + r.ph - .5) / SIZE;
      // קודקודים: 0 שמאל־למעלה, 1 ימין־למעלה, 2 שמאל־למטה, 3 ימין־למטה
      (r.rot ? [[X0, Y0], [X0, Y1], [X1, Y0], [X1, Y1]] : [[X0, Y0], [X1, Y0], [X0, Y1], [X1, Y1]]).forEach((v, k) => a.setXY(r.q.face * 4 + k, ...v));
    }
    this.rects = list;
  }

  // הזרקה לשיידר: האור המפוזר מגיע מהאפייה, הברק נשאר חי
  apply(mat, atlas) {
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, this.u);
      s.vertexShader = 'varying vec3 vWP;\n' + (atlas ? 'attribute vec2 uvL;varying vec2 vL;\n' : 'attribute vec3 lb;attribute vec4 lm;varying vec3 vB;varying vec4 vM;\n') + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + 'vWP=(modelMatrix*vec4(position,1.)).xyz;' + (atlas ? 'vL=uvL;' : 'vB=lb;vM=lm;'));
      const flat = !atlas && !mat.map;
      s.fragmentShader = 'varying vec3 vWP;\nfloat h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\nfloat n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}\n' + (atlas ? 'varying vec2 vL;uniform sampler2D uBase,uMask,uLampT;\n' : 'varying vec3 vB;varying vec4 vM;\n') + 'uniform float uK;uniform vec4 uG;uniform vec3 uC0,uC1,uC2,uC3;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        ${flat ? `float gA=n3(vWP*vec3(2.1,.9,2.1)),gB=n3(vWP*9.),gC=n3(vWP*vec3(46.,38.,46.)),gR=n3(vec3(vWP.x*14.,vWP.y*1.1,vWP.z*14.));
        float dirt=smoothstep(.42,.85,gA*.55+gB*.3+gR*.25);diffuseColor.rgb*=mix(1.12,.5,dirt)*(.86+.28*gC);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.058,.045),dirt*.35);` : `float gA=n3(vWP*.55);diffuseColor.rgb*=.8+.42*gA;`}`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${flat ? 'roughnessFactor=clamp(roughnessFactor*(.75+.5*gB)+dirt*.2,.12,1.);' : ''}`)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        ${atlas ? 'vec3 bE=texture2D(uBase,vL).rgb;vec4 bM=vec4(texture2D(uMask,vL).rgb,texture2D(uLampT,vL).r);' : 'vec3 bE=vB;vec4 bM=vM;'}
        bE*=bE;bM*=bM;bM*=uG;bE=(bE+bM.x*uC0+bM.y*uC1+bM.z*uC2+bM.w*uC3)*${RANGE.toFixed(1)}*uK;
        vec3 upV=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;vec3 bH=normalize(nonPerturbedNormal*.8+upV*.65+vec3(.18,0.,.1));
        bE*=clamp(dot(normal,bH)/max(dot(nonPerturbedNormal,bH),.2),.35,1.5);
        reflectedLight.directDiffuse=vec3(0.);reflectedLight.indirectDiffuse=bE*diffuseColor.rgb*RECIPROCAL_PI*(1.-metalnessFactor);
        float bL=clamp(dot(bE,vec3(.3,.5,.2))*1.1+.05,0.,1.);reflectedLight.directSpecular*=bL;reflectedLight.indirectSpecular*=mix(bL,1.,.12);`);
    };
    mat.customProgramCacheKey = () => (atlas ? 'bakeA' : mat.map ? 'bakeM' : 'bakeV'); mat.needsUpdate = true; return mat;
  }

  use(tex, vtx) { // הפעלה: טקסטורות אטלס + נתוני קודקודים
    this.u.uBase.value = tex.base; this.u.uMask.value = tex.mask; this.u.uLampT.value = tex.lamp; vtx.mask ??= new Uint8Array(vtx.base.length / 3 * 4);
    let o = 0; for (const m of this.merged) { const n = m.geometry.attributes.position.count; m.geometry.setAttribute('lb', new THREE.BufferAttribute(vtx.base.subarray(o * 3, (o + n) * 3), 3, true)); m.geometry.setAttribute('lm', new THREE.BufferAttribute(vtx.mask.subarray(o * 4, (o + n) * 4), 4, true)); o += n; m.material = this.apply(m.material.clone(), false); }
    const seen = new Map(); for (const { mesh } of this.quads) { if (!seen.has(mesh)) seen.set(mesh, 1); } const mats = new Map(); for (const mesh of seen.keys()) { if (!mats.has(mesh.material)) mats.set(mesh.material, this.apply(mesh.material.clone(), true)); mesh.material = mats.get(mesh.material); }
    if (o * 3 !== vtx.base.length) console.warn('bake mismatch', o, vtx.base.length / 3); this.ready = true;
  }

  // ייצוא לחישוב (רץ רק בזמן הפיתוח)
  dump() {
    const T = [], v = new THREE.Vector3(), col = new THREE.Color(), tri = (a, b, c, m, e) => T.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, ...m, ...e);
    const alb = m => { let c = col.copy(m.color); const k = m.userData.avg ?? 1; return [Math.min(.85, c.r * k), Math.min(.85, c.g * k), Math.min(.85, c.b * k)]; };
    const geo = (g, M, m, basic, only) => { const p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count, V = i => new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(M); const al = basic ? [.1, .1, .1] : alb(m), em = basic ? [m.color.r * .35, m.color.g * .35, m.color.b * .35] : [0, 0, 0]; for (let i = 0; i < n; i += 3) { const a = ix ? ix.getX(i) : i, b = ix ? ix.getX(i + 1) : i + 1, c = ix ? ix.getX(i + 2) : i + 2; tri(V(a), V(b), V(c), al, em); } };
    const I = new THREE.Matrix4(); for (const m of this.merged) geo(m.geometry, I, m.material, false);
    for (const { im } of this.emissive || []) { const M = new THREE.Matrix4(); for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, M); geo(im.geometry, M, im.material, true); } }
    const seen = new Set(); for (const { mesh } of this.quads) { if (seen.has(mesh)) continue; seen.add(mesh); geo(mesh.geometry, new THREE.Matrix4().makeTranslation(-this.off.x, -this.off.y, -this.off.z).multiply(mesh.matrixWorld), mesh.material, false); }
    for (const b of this.boxes) geo(new THREE.BoxGeometry(b[3], b[4], b[5]), new THREE.Matrix4().makeRotationY(b[6] || 0).setPosition(b[0], b[1], b[2]), { color: new THREE.Color(b[7] || 0x333333), userData: {} }, false);
    const Q = []; for (const r of this.rects) { const [a, b, c] = r.c, n = b.clone().sub(a).cross(c.clone().sub(a)).normalize().negate(); Q.push(r.x, r.y, r.pw, r.ph, r.rot ? 1 : 0, ...a.toArray(), ...b.toArray(), ...c.toArray(), ...n.toArray()); }
    const P = []; for (const m of this.merged) { const g = m.geometry, s = g.userData.sample; for (let i = 0; i < s.length; i++) P.push(s[i]); }
    return { T, Q, P, L: this.lights, density: this.density };
  }
}

// ממזג אלפי תיבות למש אחד, ושומר לכל קודקוד נקודת דגימה מעט פנימה מהשפה
export function mergeBoxes(geo, mats, kind, off = .02) {
  const gp = geo.attributes.position, gn = geo.attributes.normal, gu = geo.attributes.uv, gi = geo.index, nv = gp.count, ni = gi.count, N = mats.length;
  const pos = new Float32Array(N * nv * 3), nor = new Float32Array(N * nv * 3), uv = new Float32Array(N * nv * 2), idx = new Uint32Array(N * ni), sample = new Float32Array(N * nv * 6), v = new THREE.Vector3(), n = new THREE.Vector3(), NM = new THREE.Matrix3(), c = new THREE.Vector3();
  const cent = []; if (kind === 'box' || kind === 'pln') for (let f = 0; f < nv / 4; f++) { const q = new THREE.Vector3(); for (let k = 0; k < 4; k++) q.add(v.fromBufferAttribute(gp, f * 4 + k)); cent.push(q.multiplyScalar(.25)); }
  for (let i = 0; i < N; i++) {
    NM.getNormalMatrix(mats[i]);
    for (let k = 0; k < nv; k++) {
      const o = i * nv + k; v.fromBufferAttribute(gp, k); n.fromBufferAttribute(gn, k).applyMatrix3(NM).normalize(); c.copy(v); if (cent.length) c.lerp(cent[k >> 2], .14); else c.multiplyScalar(1.0); v.applyMatrix4(mats[i]); c.applyMatrix4(mats[i]).addScaledVector(n, off);
      pos.set([v.x, v.y, v.z], o * 3); nor.set([n.x, n.y, n.z], o * 3); uv.set([gu.getX(k), gu.getY(k)], o * 2); sample.set([c.x, c.y, c.z, n.x, n.y, n.z], o * 6);
    }
    for (let k = 0; k < ni; k++) idx[i * ni + k] = gi.getX(k) + i * nv;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.userData.sample = sample; return g;
}

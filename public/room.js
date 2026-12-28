// מקומות סגורים (הבית, המגדל): גאומטריה מוכנה, אור אפוי במפת אור, וחלקים שאפשר לפתוח ולהזיז
import * as THREE from 'three';
export const RZ = 600, RANGE = 24;
const b64 = async t => { const a = t.indexOf('"', t.indexOf(':')) + 1, z = t.lastIndexOf('"'), out = new Uint8Array(Math.ceil((z - a) * 3 / 4)); let o = 0; for (let i = a; i < z; i += 262144) { const b = atob(t.slice(i, Math.min(z, i + 262144))); for (let k = 0; k < b.length; k++) out[o++] = b.charCodeAt(k); await new Promise(r => setTimeout(r, 6)); } return out.slice(0, o); };
const im = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });

function bakeMat(m, u, min = 0) { // כל האור הקבוע מגיע ממפת האור. המנורות החיות נותנות רק ברק, ומאירות דמויות
  m.onBeforeCompile = s => {
    s.uniforms.lmT = u.t; s.uniforms.lmK = u.k; s.uniforms.lmF = u.f; s.uniforms.lmL = u.l;
    s.fragmentShader = 'uniform sampler2D lmT;uniform float lmK,lmF,lmL;varying vec2 vLm;\n' + s.fragmentShader
      .replace('#include <lights_fragment_maps>', 'irradiance=vec3(0.);')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        vec3 lE=texture2D(lmT,vLm).rgb;lE=max(lE*lE*${RANGE.toFixed(1)},vec3(1.,.93,.82)*${min.toFixed(2)})*lmK;vec3 nH=normalize(nonPerturbedNormal+vec3(.0,.35,.15));lE*=clamp(dot(normal,nH)/max(dot(nonPerturbedNormal,nH),.25),.55,1.35);
        if(lmL>0.){vec3 tD=normalize(vViewPosition);float tR=length(vViewPosition);lE+=vec3(1.,.95,.84)*lmL*(smoothstep(.86,.975,tD.z)+.05)*(.3+.7*max(dot(normal,tD),0.))/(1.+tR*tR*.09);}
        reflectedLight.directDiffuse=vec3(0.);reflectedLight.indirectDiffuse=lE*diffuseColor.rgb*(1.-metalnessFactor*.45);
        float lL=clamp(dot(lE,vec3(.3,.5,.2))*1.5+.04,0.,1.);reflectedLight.directSpecular*=lL;
        reflectedLight.indirectSpecular=radiance2(geometryNormal,geometryViewDir,material.roughness)*(material.specularColor*.9+pow(1.-saturate(dot(geometryNormal,geometryViewDir)),5.)*(1.-material.roughness)*.6)*lL*lmF;`)
      .replace('void main() {', `vec3 radiance2(vec3 n,vec3 v,float r){
        #if defined(USE_ENVMAP)&&defined(ENVMAP_TYPE_CUBE_UV)
          vec3 q=inverseTransformDirection(normalize(mix(reflect(-v,n),n,r*r)),viewMatrix);return textureCubeUV(envMap,q,r).rgb*envMapIntensity;
        #else
          return vec3(0.);
        #endif
        }\nvoid main() {`);
    s.vertexShader = 'attribute vec2 uv1;varying vec2 vLm;\n'.replace('attribute vec2 uv1;', '') + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvLm=uv1;').replace('void main() {', '#ifndef USE_UV1\nattribute vec2 uv1;\n#endif\nvoid main() {');
  }; m.customProgramCacheKey = () => 'room' + min; return m;
}

export async function loadRoom(name, gl, scene, renderer, sets) { // sets: { a: 'home_a', b: 'home_b' }
  const [txt, grid, maps] = await Promise.all([fetch(`./m/${name}.json`).then(r => { if (!r.ok) throw r.status; return r.text(); }), fetch(`./m/${name}_grid.json`).then(r => r.json()), Promise.all(Object.entries(sets).map(async ([k, f]) => [k, await im(`./light/${f}.webp`)]))]);
  const g = await gl.parseAsync((await b64(txt)).buffer, ''), root = new THREE.Group(), u = { t: { value: null }, k: { value: 1 }, f: { value: 1 }, l: { value: 0 } }, parts = {}, set = {}, LM = {};
  for (const [k, i] of maps) { const t = new THREE.Texture(i); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; LM[k] = t; }
  const done = new Map(); g.scene.traverse(n => { if (!n.isMesh) return; n.castShadow = n.receiveShadow = false; const m = n.material; if (!done.has(m)) { const dec = /^D_/.test(m.name); m.side = THREE.FrontSide; if (m.transparent && dec) { m.depthWrite = false; m.side = THREE.DoubleSide; } else if (m.transparent) { m.transparent = false; m.alphaTest = .4; if (/plant|marks/.test(m.name)) m.side = THREE.DoubleSide; } if (m.map) m.map.anisotropy = dec ? 8 : 4; if (dec) { m.polygonOffset = true; m.polygonOffsetFactor = -3; m.polygonOffsetUnits = -60; } if (/shade/.test(m.name)) { done.set(m, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.35, .82), name: 'shade' })); } else done.set(m, bakeMat(m, u)); } n.material = done.get(m); });
  for (const n of ['m_drawer', 'm_gift']) g.scene.getObjectByName(n)?.traverse(q => { if (q.isMesh) q.material = bakeMat(q.material.clone(), u, .32); }); // בתוך המגירה האפייה חשוכה, אז יש לה אור משלה
  g.scene.updateMatrixWorld(true); for (const c of [...g.scene.children]) { const o = c; if (/^m_/.test(o.name)) { const w = new THREE.Group(); w.add(o); root.add(w); parts[o.name.slice(2)] = w; continue; } if (/^set_/.test(o.name)) set[o.name.slice(4)] = o; root.add(o); }
  if (name === 'home') for (const o of [...root.children]) { const L = []; o.traverse(q => { if (q.isMesh && /chair\.lounge/.test(q.material.name)) L.push(q); }); for (const q of L) { const w = new THREE.Group(); w.name = 'dadChair'; root.add(w); w.attach(q); w.position.set(.12, 0, -1.6); } } // הכיסא של אבא עמד בדרך לארון
  root.position.z = RZ; root.visible = false; scene.add(root);
  const rows = []; { const n = Math.ceil(grid.w / 4); for (let r = 0; r < grid.h; r++) { const s = grid.d.slice(r * n, r * n + n), a = new Uint8Array(grid.w); for (let i = 0; i < grid.w; i++) a[i] = parseInt(s[i >> 2], 16) >> (3 - (i & 3)) & 1; rows.push(a); } }
  const at = (x, z) => { const i = Math.floor((x - grid.x) / grid.s), k = Math.floor((z - RZ - grid.z) / grid.s); return i < 0 || k < 0 || i >= grid.w || k >= grid.h ? 1 : rows[k][i]; };
  const ring = Array.from({ length: 12 }, (_, i) => [Math.cos(i * Math.PI / 6) * .21, Math.sin(i * Math.PI / 6) * .21]), solids = [];
  const room = {
    root, parts, set, u, solids, state: null, people: {}, moves: [],
    hit(x, z) { for (const s of solids) if (s.on() && x > s.x0 - .21 && x < s.x1 + .21 && z - RZ > s.z0 - .21 && z - RZ < s.z1 + .21) return true; return ring.some(([a, b]) => at(x + a, z + b)); },
    use(k, gain = 1) { room.state = k; u.t.value = LM[k]; u.k.value = gain; for (const q in set) set[q].visible = q === k; },
    // הזזה חלקה של חלק: מרחק, או סיבוב סביב ציר
    slide(n, x, y, z, ms = 700) { const o = parts[n]; if (!o) return Promise.resolve(); const a = o.position.clone(), b = new THREE.Vector3(x, y, z); return new Promise(r => room.moves.push({ t: 0, ms, f: k => o.position.lerpVectors(a, b, k), r })); },
    hinge(n, px, pz, ang, ms = 1100) { const o = parts[n]; if (!o) return Promise.resolve(); if (!o.userData.h) { const h = new THREE.Group(); h.position.set(px, 0, pz); root.add(h); h.updateMatrixWorld(true); h.attach(o); o.userData.h = h; } const h = o.userData.h, a = h.rotation.y; if (!ms) { h.rotation.y = ang; return Promise.resolve(); } return new Promise(r => room.moves.push({ t: 0, ms, f: k => h.rotation.y = a + (ang - a) * k, r })); },
    tick(dt) { for (const m of [...room.moves]) { m.t += dt * 1000; const k = Math.min(1, m.t / m.ms); m.f(k * k * (3 - 2 * k)); if (k >= 1) { room.moves.splice(room.moves.indexOf(m), 1); m.r(); } } },
  };
  return room;
}
// תפאורה מחוץ לחלון
export const outside = (root, tex, x, y, z, w, h, ry, k = 1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, fog: false })); m.material.color.setScalar(k); m.position.set(x, y, z); m.rotation.y = ry; root.add(m); return m; };

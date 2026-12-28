import * as THREE from 'three';

// עוטף מודל GLB לדמות חיה: נשימה, דיבור, מצמוץ, ומבט שעוקב אחרי השחקן
// עור: אור שחודר ומאדים בקצה הצל, נקבוביות עדינות וברק לא אחיד
function softSkin(m) {
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      vec2 pv=vMapUv*620.;float po=fract(sin(dot(floor(pv),vec2(12.9898,78.233)))*43758.5453);float pl=sin(vMapUv.x*41.)*sin(vMapUv.y*37.);roughnessFactor=clamp(roughnessFactor+(po-.5)*.16+pl*.05,.3,1.);diffuseColor.rgb*=.965+.07*po;`)
    .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { vec3 dl=reflectedLight.directDiffuse;vec3 al=max(diffuseColor.rgb,vec3(.02));vec3 ir=dl/al;vec3 so=pow(max(ir,vec3(1e-4)),vec3(.74,.92,1.))*vec3(1.02,.97,.95);reflectedLight.directDiffuse=mix(dl,so*al,.75);
        float rim=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);reflectedLight.indirectDiffuse+=al*vec3(.09,.035,.02)*rim; }`); };
  m.customProgramCacheKey = () => 'skin';
}
// שיניים: השורה התחתונה יורדת עם הלסת והשפה, העליונה נשארת מאחורי השפה, והפנים של הפה חשוכים
function fixMouth(faces) {
  const T = faces.find(f => /^teeth/i.test(f.material.name)); if (!T || T.geometry.userData.fixed) return; const D = T.morphTargetDictionary, g = T.geometry, p = g.attributes.position, N = p.count; g.userData.fixed = 1;
  let zf = -9, x0 = 9, x1 = -9; for (let i = 0; i < N; i++) { zf = Math.max(zf, p.getZ(i)); x0 = Math.min(x0, p.getX(i)); x1 = Math.max(x1, p.getX(i)); } const W = x1 - x0, xm = (x0 + x1) / 2;
  const par = Array.from({ length: N }, (_, i) => i), fd = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }, seen = {}; for (let i = 0; i < N; i++) { const k = p.getX(i).toFixed(5) + p.getY(i).toFixed(5) + p.getZ(i).toFixed(5); if (k in seen) par[fd(i)] = fd(seen[k]); else seen[k] = i; } const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { par[fd(ix[i])] = fd(ix[i + 1]); par[fd(ix[i + 2])] = fd(ix[i + 1]); }
  const C = {}; for (let i = 0; i < N; i++) { const c = C[fd(i)] ??= { n: 0, y: 0, z: 0 }; c.n++; c.y += p.getY(i); c.z += p.getZ(i); } const cs = Object.values(C).filter(c => c.n > 20); for (const c of cs) { c.y /= c.n; c.z /= c.n; }
  let my = 0, mz = 0, a = 0, b = 0; for (const c of cs) { my += c.y / cs.length; mz += c.z / cs.length; } for (const c of cs) { a += (c.z - mz) * (c.y - my); b += (c.z - mz) ** 2; } const k = a / b, low = i => { const c = C[fd(i)]; return c.n > 20 ? c.y - my - k * (c.z - mz) < 0 : p.getY(i) - my - k * (p.getZ(i) - mz) < 0; };
  const lips = faces.filter(f => /^skin/i.test(f.material.name)), front = cs.filter(c => c.z > zf - W * .16).reduce((q, c, _, r) => q + c.y / r.length, 0);
  const drop = {}; for (const n of ['jawOpen', 'viseme_aa', 'viseme_E', 'viseme_O']) { let m = 0; for (const f of lips) { const q = f.geometry.attributes.position, t = f.geometry.morphAttributes.position[D[n]]; for (let i = 0; i < q.count; i++) if (Math.abs(q.getX(i) - xm) < W * .1 && q.getZ(i) > zf - W * .1 && Math.abs(q.getY(i) - front) < W * .4) m = Math.min(m, t.getY(i)); } drop[n] = m; }
  const lows = Array.from({ length: N }, (_, i) => low(i)), zh = zf - W * 1.35, hinge = z => THREE.MathUtils.clamp((z - zh) / (zf - zh), 0, 1);
  for (const n in drop) { const o = new Float32Array(N * 3); for (let i = 0; i < N; i++) { if (lows[i]) { o[i * 3 + 1] = drop[n] * 1.24 * Math.sqrt(hinge(p.getZ(i))); o[i * 3 + 2] = drop[n] * .34; } else { o[i * 3 + 1] = drop[n] * .5; } } g.morphAttributes.position[D[n]] = new THREE.BufferAttribute(o, 3); }
  const tg = faces.find(f => /^tongue/i.test(f.material.name)); if (tg && !tg.geometry.userData.fixed) { tg.geometry.userData.fixed = 1; const q = tg.geometry.attributes.position; for (const n in drop) { const o = new Float32Array(q.count * 3); for (let i = 0; i < q.count; i++) { o[i * 3 + 1] = drop[n] * 1.42 * hinge(q.getZ(i)); o[i * 3 + 2] = drop[n] * .55; } tg.geometry.morphAttributes.position[D[n]] = new THREE.BufferAttribute(o, 3); } }
  for (const f of [T, tg]) { if (!f) continue; const q = f.geometry.attributes.position, c = new Float32Array(q.count * 3); for (let i = 0; i < q.count; i++) { const d = THREE.MathUtils.clamp((zf - q.getZ(i)) / (W * .4), 0, 1), s = (f === T && lows[i] ? .8 : 1) * (1 - d) ** 1.6 * .95 + .03; c.set([s, s * (.98 - d * .3), s * (.95 - d * .42)], i * 3); } f.geometry.setAttribute('color', new THREE.BufferAttribute(c, 3)); f.material = f.material.clone(); f.material.vertexColors = true; f.material.envMapIntensity = .25; f.material.roughness = f === T ? .38 : .5; if (f === T) f.material.color.setRGB(.74, .67, .56); else f.material.color.multiplyScalar(.55); f.castShadow = false; }
}
export function person(gltf, o = {}) {
  const root = new THREE.Group(), m = gltf.scene; root.add(m);
  const faces = [], bones = {};
  m.traverse(n => {
    if (n.isBone) bones[n.name] = n;
    if (!n.isMesh) return;
    n.castShadow = true; n.frustumCulled = false;
    if (n.morphTargetInfluences) faces.push(n);
    const k = n.material; k.envMapIntensity = .8;
    if (/hair|beard|lash|brow/i.test(k.name)) { k.alphaTest = k.transparent ? 0 : .35; k.side = THREE.DoubleSide; n.castShadow = false; }
    if (/skin/i.test(k.name)) { k.roughness = .66; k.color.multiply(new THREE.Color(.93, .97, 1.06)); softSkin(k); }
    if (/^eyes/i.test(k.name)) k.roughness = .12;
  });
  fixMouth(faces);
  const mixer = new THREE.AnimationMixer(m), acts = {};
  gltf.animations.forEach(c => { acts[c.name] = mixer.clipAction(c); });
  const u = root.userData = { rest: o.anim || 'Idle', arms: o.arms ?? .17, home: null, say: 0, ex: 0, ey: 0, sac: 0, sx: 0, sy: 0, nod: 9, idle: 6, wasTalk: false, mixer, acts, bones, faces, talking: false, t: Math.random() * 9, blink: 2, yaw: 0, pitch: 0, look: o.look !== false, mood: o.mood || 0, cur: null };
  u.play = (name, fade = .4, speed = 1) => { const a = acts[name]; if (!a) return; a.timeScale = speed; if (u.cur === a) return; a.reset().play(); if (u.cur) u.cur.crossFadeTo(a, fade); u.cur = a; };
  u.play(o.anim || 'Idle', 0);
  // צל רך מתחת לרגליים
  root.add(contact(.95, .95, .55));
  return root;
}

let blobTex;
export function contact(w, d, a) {
  if (!blobTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 4, 32, 32, 32); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(.5, 'rgba(0,0,0,.55)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); blobTex = new THREE.CanvasTexture(c); }
  const s = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, opacity: a, depthWrite: false, color: 0x000000 })); s.rotation.x = -Math.PI / 2; s.position.y = .012; s.renderOrder = 1; return s;
}

const v = new THREE.Vector3();
const set = (f, name, x) => { const i = f.morphTargetDictionary?.[name]; if (i !== undefined) f.morphTargetInfluences[i] = x; };
export function headPos(p, out) { const h = p.userData.bones.Head; if (h) { h.getWorldPosition(out); out.y += .07; } else out.copy(p.position).setY(p.position.y + 1.6); return out; }

// סיבוב עצם סביב ציר של הגוף כולו, בלי תלות בכיוון העצם
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qr = new THREE.Quaternion(), ax = new THREE.Vector3();
export function turn(root, bone, x, y, z, angle) {
  if (!bone || !angle) return; root.getWorldQuaternion(qr); ax.set(x, y, z).applyQuaternion(qr); bone.parent.getWorldQuaternion(qa); ax.applyQuaternion(qa.invert()); bone.quaternion.premultiply(qb.setFromAxisAngle(ax, angle)); bone.updateWorldMatrix(false, true);
}
const wob = (t, a, b, c) => Math.sin(t * a) * .5 + Math.sin(t * b + 1.7) * .32 + Math.sin(t * c + 4.1) * .18;
const { clamp } = THREE.MathUtils;

// צורות פה לפי ההגאים של המשפט. כל אות ברצף היא 1/25 שנייה
const SHAPE = { a: { aa: .4 }, e: { E: .42, aa: .12 }, i: { E: .4, S: .12 }, o: { O: .44, aa: .04 }, u: { O: .3, PP: .12 }, m: { PP: .8 }, f: { PP: .42, E: .08 }, s: { E: .26, S: .03 }, t: { E: .16, aa: .08 }, k: { aa: .17, E: .04 }, _: {} }, tmp = {};
function lip(u, t, dt) {
  for (const k in tmp) tmp[k] = 0; if (!u.talking) return tmp; let k = '_', amp = 1;
  if (u.voiced && u.lips) { const x = Math.max(0, u.vt) * 25 + .9, i = Math.floor(x), f = x - i, A = SHAPE[u.lips[i]] || SHAPE._, B = SHAPE[u.lips[i + 1]] || SHAPE._; amp = .72 + .42 * Math.min(1, Math.max(0, u.level || 0) * 1.3); for (const q in A) tmp[q] = (tmp[q] || 0) + A[q] * (1 - f) * (q === 'PP' ? 1 : amp); for (const q in B) tmp[q] = (tmp[q] || 0) + B[q] * f * (q === 'PP' ? 1 : amp); return tmp; }
  u.lt = (u.lt || 0) - dt; if (u.lt < 0) { u.lt = .07 + Math.random() * .08; u.lk = 'atekmiaostea_'[Math.floor(Math.random() * 13)]; } const A = SHAPE[u.lk || '_']; for (const q in A) tmp[q] = A[q] * .85; return tmp;
}

export function animate(p, dt, cam, near) {
  const u = p.userData, B = u.bones; u.t += dt; const t = u.t; u.home ??= p.rotation.y;
  u.say += ((u.talking ? 1 : 0) - u.say) * Math.min(1, dt * 7);
  v.copy(cam.position); p.worldToLocal(v); const dist = Math.hypot(v.x, v.z), toMe = Math.atan2(v.x, v.z);
  // בחירת תנועה: בשיחה מגוון ג'סטות, בהמתנה עמידה ומדי פעם מבט סביב
  if (u.engaged) {
    if (u.talking && !u.wasTalk) u.play(Math.random() < .55 || !u.acts.Talk ? 'Talk with gestures' : 'Talk', .7, .74 + Math.random() * .26);
    if (!u.talking && u.say < .15) u.play('Idle', .9);
    let w = Math.atan2(cam.position.x - p.position.x, cam.position.z - p.position.z) - p.rotation.y; w = Math.atan2(Math.sin(w), Math.cos(w)); if (Math.abs(w) > .25 && u.rest !== 'Idle' || Math.abs(w) > .6) p.rotation.y += w * Math.min(1, dt * 1.7);
  } else {
    let w = u.home - p.rotation.y; w = Math.atan2(Math.sin(w), Math.cos(w)); p.rotation.y += w * Math.min(1, dt * 1.7);
    u.idle -= dt; if (u.idle < 0) { const look = u.cur !== u.acts['Look around'] && (!near || Math.random() < .4) && u.acts['Look around']; u.play(look ? 'Look around' : u.rest, 1.2); u.idle = look ? 5 : 6 + Math.random() * 8; } else if (u.cur !== u.acts['Look around']) u.play(u.rest, 1.1);
  }
  u.wasTalk = u.talking;
  // מחזירים את העצמות למצב הנקי לפני ההנפשה, אחרת הסיבובים שלנו מצטברים
  u.clean ??= ['Spine', 'Spine1', 'Spine2', 'LeftShoulder', 'RightShoulder', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'Neck', 'Head', 'LeftEye', 'RightEye'].filter(n => B[n]).map(n => [B[n], B[n].quaternion.clone()]);
  for (const [bone, q] of u.clean) bone.quaternion.copy(q);
  u.mixer.update(dt); for (const [bone, q] of u.clean) q.copy(bone.quaternion); p.updateWorldMatrix(true, true);
  const lean = u.cur === u.acts['Lean on wall'] ? 0 : 1; u.lean = (u.lean ?? lean) + (lean - (u.lean ?? lean)) * Math.min(1, dt * 1.5); const L = u.lean;
  // משקל שעובר מרגל לרגל, נשימה, כתפיים, וזרועות רפויות לצד הגוף
  const sway = wob(t, .41, .67, 1.13) * L;
  turn(p, B.Spine, 0, 0, 1, sway * .035); turn(p, B.Spine2, 0, 0, 1, -sway * .028); turn(p, B.Spine1, 0, 1, 0, wob(t + 9, .29, .53, .97) * .05 * L);
  const br = Math.sin(t * 1.45); turn(p, B.Spine2, 1, 0, 0, -br * .011); turn(p, B.LeftShoulder, 0, 0, 1, br * .012); turn(p, B.RightShoulder, 0, 0, 1, -br * .012);
  const arm = u.arms * L * (1 - u.say * .55); turn(p, B.LeftArm, 0, 0, 1, -arm + sway * .02); turn(p, B.RightArm, 0, 0, 1, arm + sway * .02); turn(p, B.LeftForeArm, 1, 0, 0, -.12 * L * (1 - u.say)); turn(p, B.RightForeArm, 1, 0, 0, -.18 * L * (1 - u.say));
  // העיניים קופצות קודם, הראש בא אחריהן לאט
  const see = near && Math.abs(toMe) < 1.5, ph = B.Head ? 1.62 : 1.6, wantY = see ? clamp(toMe, -1, 1) : 0, wantX = see ? clamp(-Math.atan2(v.y - ph, dist), -.28, .28) : 0;
  u.sac -= dt; if (u.sac < 0) { u.sac = .5 + Math.random() * (see ? 2.2 : 3.5); const away = see && Math.random() < (u.talking ? .3 : .16); u.sx = (Math.random() - .5) * (away ? .5 : see ? .05 : .45); u.sy = (Math.random() - .5) * (away ? .2 : .05); if (away) u.sac = .35 + Math.random() * .5; }
  const kh = 1 - Math.exp(-dt * 3.2); u.yaw += (wantY + wob(t, .5, .83, 1.4) * .05 - u.yaw) * kh; u.pitch += (wantX - u.pitch) * kh;
  u.nod -= dt; let nod = 0; if (u.engaged && u.nod < 0) { nod = Math.sin(-u.nod * 8) * .06 * Math.max(0, 1 + u.nod / 1.1); if (u.nod < -1.1) u.nod = 2.5 + Math.random() * 5; }
  const tk = u.say * wob(t, 2.3, 3.7, 5.1) * .05;
  if (B.Head) { turn(p, B.Neck, 0, 1, 0, u.yaw * .4); turn(p, B.Head, 0, 1, 0, u.yaw * .55 + tk * .6); turn(p, B.Head, 1, 0, 0, u.pitch * .8 + nod + tk); turn(p, B.Head, 0, 0, 1, sway * .02 + u.say * Math.sin(t * .9) * .045); }
  u.ex += (clamp(wantY - u.yaw + u.sx, -.45, .45) - u.ex) * Math.min(1, dt * 26); u.ey += (clamp(wantX - u.pitch + u.sy, -.2, .2) - u.ey) * Math.min(1, dt * 26);
  for (const e of [B.LeftEye, B.RightEye]) { turn(p, e, 0, 1, 0, u.ex); turn(p, e, 1, 0, 0, u.ey); }
  // פנים
  u.blink -= dt; if (u.blink < -.16) u.blink = Math.random() < .18 ? .12 : 1.6 + Math.random() * 3.6;
  const b = u.blink < 0 ? Math.sin(-u.blink / .16 * Math.PI) : Math.max(0, u.ey) * .8, a = u.say;
  const lv = u.voiced ? u.level : -1, tgt = lip(u, t, dt), M = u.m ??= { aa: 0, E: 0, O: 0, PP: 0, S: 0 }; for (const k in M) M[k] += ((tgt[k] || 0) - M[k]) * (1 - Math.exp(-dt * (k === 'PP' ? 34 : (tgt[k] || 0) > M[k] ? 24 : 17)));
  for (const f of u.faces) {
    set(f, 'eyeBlinkLeft', b); set(f, 'eyeBlinkRight', b);
    set(f, 'viseme_aa', M.aa); set(f, 'viseme_O', M.O); set(f, 'viseme_E', M.E); set(f, 'viseme_PP', M.PP);
    set(f, 'browInnerUp', Math.max(0, u.mood) * .6 + a * Math.max(0, Math.sin(t * 1.3)) * .3); set(f, 'browDownLeft', Math.max(0, -u.mood) * .5); set(f, 'browDownRight', Math.max(0, -u.mood) * .5);
    set(f, 'mouthFrown', Math.max(0, u.mood) * .35); set(f, 'mouthSmile', u.mood > 0 ? 0 : (u.smile || 0) * (.6 + .4 * Math.sin(t * .37)) * (1 - a * .5) + M.S);
  }
}

// האיש עם הכובע: עומד, מתקרב, ונעלם
export function makeMan(p) {
  const u = p.userData; let goal = null, speed = 1, cb = null;
  const man = {
    p, visible: false,
    show(x, z, ry, anim = 'Lean on wall', y = .16) { goal = null; p.position.set(x, y, z); p.rotation.y = ry; u.play(anim, 0); p.visible = man.visible = true; },
    hide() { goal = null; p.visible = man.visible = false; },
    walk(x, z, sp, done) { goal = new THREE.Vector3(x, 0, z); speed = sp; cb = done; u.play('Walk', .4, sp / 1.25); },
    stop(anim = 'Idle') { goal = null; u.play(anim); },
    dist: (x, z) => Math.hypot(p.position.x - x, p.position.z - z),
    update(dt, cam, frozen) {
      if (!man.visible) return; u.mixer.timeScale = frozen ? .0001 : 1;
      if (goal && !frozen) {
        const dx = goal.x - p.position.x, dz = goal.z - p.position.z, d = Math.hypot(dx, dz), s = speed * dt;
        if (d <= s) { p.position.x = goal.x; p.position.z = goal.z; goal = null; u.play('Idle'); const f = cb; cb = null; f?.(); }
        else { p.position.x += dx / d * s; p.position.z += dz / d * s; let a = Math.atan2(dx, dz) - p.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); p.rotation.y += a * Math.min(1, dt * 6); }
        p.position.y += ((man.floor ?? (Math.abs(p.position.x) > 4.95 ? .16 : 0)) - p.position.y) * Math.min(1, dt * 9);
      }
      u.mixer.update(dt); if (!u.faces.length) return;
      // עכשיו יש לו פנים: שפתיים לפי הקול, ומצמוץ
      u.blink -= dt; if (u.blink < -.16) u.blink = 1.6 + Math.random() * 3.6; const b = u.blink < 0 ? Math.sin(-u.blink / .16 * Math.PI) : 0, tgt = lip(u, u.t += dt, dt), M = u.m ??= { aa: 0, E: 0, O: 0, PP: 0, S: 0 }; for (const k in M) M[k] += ((tgt[k] || 0) - M[k]) * (1 - Math.exp(-dt * 22));
      for (const f of u.faces) { set(f, 'eyeBlinkLeft', b); set(f, 'eyeBlinkRight', b); set(f, 'viseme_aa', M.aa); set(f, 'viseme_O', M.O); set(f, 'viseme_E', M.E); set(f, 'viseme_PP', M.PP); }
    },
  };
  man.hide(); return man;
}

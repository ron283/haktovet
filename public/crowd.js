// קהל חי: כל אדם עם שלד אמיתי ותנועה חלקה, מצויר במכה אחת לכל סוג דמות.
// תנועות השלד נדגמות פעם אחת לטקסטורה, והכרטיס הגרפי מנפיש את כולם.
import * as THREE from 'three';
const FPS = 24;

function sample(gltf) { // דוגם את כל ההנפשות לטקסטורת עצמות
  const root = gltf.scene, meshes = []; root.traverse(n => { if (n.isSkinnedMesh) meshes.push(n); }); const sk = meshes[0].skeleton, nb = sk.bones.length, mix = new THREE.AnimationMixer(root), clips = {}, rows = []; const M = new THREE.Matrix4();
  for (const c of gltf.animations) {
    const n = Math.max(2, Math.round(c.duration * FPS)); clips[c.name] = { start: rows.length, n, dur: c.duration }; mix.stopAllAction(); mix.clipAction(c).reset().play();
    for (let f = 0; f < n; f++) { mix.setTime(f / n * c.duration); root.updateMatrixWorld(true); const row = new Float32Array(nb * 12); sk.bones.forEach((b, i) => { M.multiplyMatrices(b.matrixWorld, sk.boneInverses[i]); const e = M.elements; row.set([e[0], e[4], e[8], e[12], e[1], e[5], e[9], e[13], e[2], e[6], e[10], e[14]], i * 12); }); rows.push(row); }
  }
  const data = new Float32Array(rows.length * nb * 12); rows.forEach((r, i) => data.set(r, i * nb * 12)); const tex = new THREE.DataTexture(data, nb * 3, rows.length, THREE.RGBAFormat, THREE.FloatType); tex.needsUpdate = true;
  return { meshes, clips, tex };
}

const HEAD = `attribute vec4 skinIndex;attribute vec4 skinWeight;attribute vec4 aC;attribute vec4 aT;uniform sampler2D uBones;
mat4 bRow(float r,int b){int y=int(r);vec4 a=texelFetch(uBones,ivec2(b*3,y),0),c=texelFetch(uBones,ivec2(b*3+1,y),0),d=texelFetch(uBones,ivec2(b*3+2,y),0);return mat4(a.x,c.x,d.x,0.,a.y,c.y,d.y,0.,a.z,c.z,d.z,0.,a.w,c.w,d.w,1.);}
mat4 pose(float s,float n,float t){float f=fract(t)*n,i=floor(f),k=f-i;float r0=s+i,r1=s+mod(i+1.,n);mat4 m=mat4(0.);for(int j=0;j<4;j++){float w=skinWeight[j];if(w>.01){int b=int(skinIndex[j]);m+=(bRow(r0,b)*(1.-k)+bRow(r1,b)*k)*w;}}return m;}
`;

// st: מצב רחוב, {n} אנשים על המדרכות
export function buildCrowd(group, models, count, H, st) {
  const kinds = models.map(g => {
    const s = sample(g), geo = []; const attrs = { aC: new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4), aT: new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4) };
    for (const m of s.meshes) {
      const src = m.material; if (/teeth|tongue|lash|mouth|skin details|camera|epaul/i.test(src.name)) continue;
      const mat = src.clone(); mat.envMapIntensity = .7; if (/hair|brow|beard/i.test(mat.name)) { mat.alphaTest = .4; mat.transparent = false; mat.side = THREE.DoubleSide; } if (/skin/i.test(mat.name)) mat.roughness = .6;
      const phone = /phone/i.test(mat.name); mat.onBeforeCompile = sh => { sh.uniforms.uBones = { value: s.tex }; sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb=clamp(gl_FragColor.rgb,vec3(0.),vec3(4.));'); sh.vertexShader = HEAD + sh.vertexShader.replace('#include <beginnormal_vertex>', 'mat4 sm=pose(aC.x,aC.y,aT.x);if(aT.z>.001)sm=sm*(1.-aT.z)+pose(aC.z,aC.w,aT.y)*aT.z;\n#include <beginnormal_vertex>\nobjectNormal=mat3(sm)*objectNormal;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed=(sm*vec4(transformed,1.)).xyz;' + (phone ? 'transformed*=aT.w;' : '')); };
      mat.customProgramCacheKey = () => 'crowd' + (phone ? 'p' : ''); const g2 = m.geometry.clone(); g2.morphAttributes = {}; g2.setAttribute('aC', attrs.aC); g2.setAttribute('aT', attrs.aT);
      const im = new THREE.InstancedMesh(g2, mat, count); im.frustumCulled = false; im.count = 0; group.add(im); geo.push(im);
    }
    for (const im of geo.slice(1)) im.instanceMatrix = geo[0].instanceMatrix;
    return { ...s, geo, attrs, n: 0 };
  });

  // צל רך מתחת לכל אדם
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; { const g = cv.getContext('2d'), q = g.createRadialGradient(32, 32, 3, 32, 32, 32); q.addColorStop(0, 'rgba(0,0,0,.8)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }
  const blob = new THREE.InstancedMesh(new THREE.PlaneGeometry(.95, .95).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false }), count); blob.frustumCulled = false; group.add(blob);
  const rnd = (a, b) => a + Math.random() * (b - a), people = [], pick = a => a[Math.floor(Math.random() * a.length)];
  const add = o => { const k = o.k ?? people.length % kinds.length; const p = { k, x: 0, z: 0, yaw: 0, v: 0, want: 0, pace: rnd(.95, 1.35), s: rnd(.95, 1.05), clip: 'Idle', prev: null, mix: 0, t: Math.random(), t2: 0, rate: rnd(.88, 1.1), wait: rnd(4, 25), ...o }; people.push(p); return p; };
  // חבורות שמדברות
  const spots = [[-2.9, -13.5], [3.1, -24], [-3, -29.5], [2.6, -39.5], [-3.2, -46], [3, -53], [-2.8, -58], [3.1, -66], [-3, -72.5]];
  if (st) { for (const [x, z, a] of st.talk) for (let i = 0; i < 2; i++) add({ role: 'talk', x: x + Math.sin(a + i * Math.PI) * .5, z: z + Math.cos(a + i * Math.PI) * .5, yaw: a + i * Math.PI + Math.PI, wait: rnd(0, 5) }); while (people.length < count) { const d = Math.random() < .5 ? 1 : -1, l = (Math.random() < .5 ? -1 : 1) * rnd(5.35, 5.75); add({ role: 'walk', dir: d, lane: l, x: l, z: l < 0 ? rnd(-26, 9) : rnd(-26, 24), yaw: d > 0 ? 0 : Math.PI, style: Math.random() < .25 ? 'Slouch walk' : 'Walk', clip: 'Walk' }); } }
  else for (const [x, z] of spots.slice(0, Math.round(count / 9))) { const n = Math.random() < .45 ? 3 : 2, a0 = rnd(0, 6.28); for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.283, r = n === 2 ? .52 : .66; add({ role: 'talk', x: x + Math.sin(a) * r, z: z + Math.cos(a) * r, yaw: a + Math.PI, turn: i, wait: rnd(0, 5) }); } }
  // מסתכלים בחלונות, או בטלפון
  if (!st) for (let i = 0; i < count * .2; i++) { const s = Math.random() < .5 ? -1 : 1; let z = rnd(-78, -13); for (const q of [-20.4, -36.4, -16.4, -18.8, -30, -33.4, -26.5]) if (Math.abs(z - q) < 2.4) z = q - 5.4; const ph = Math.random() < .4; add({ role: ph ? 'phone' : 'shop', x: s * rnd(4.5, 5), z, yaw: ph ? rnd(0, 6.28) : s * Math.PI / 2 + rnd(-.3, .3), clip: ph ? 'Texting' : 'Look around' }); }
  while (people.length < count) { const d = Math.random() < .5 ? 1 : -1; add({ role: 'walk', dir: d, lane: d * rnd(.5, 2.5), x: d * rnd(.5, 2.5), z: rnd(-84, -12), yaw: d > 0 ? 0 : Math.PI, style: Math.random() < .25 ? 'Slouch walk' : 'Walk', clip: 'Walk' }); }

  const setClip = (p, c, dur = .45) => { const K = kinds[p.k]; if (!K.clips[c]) c = 'Idle'; if (p.clip === c) return; p.prev = p.clip; p.t2 = p.t; p.clip = c; p.t = c.includes('alk') ? Math.random() : 0; p.mix = 1; p.fade = 1 / dur; };
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), S = new THREE.Vector3();
  let frozen = false, talkT = 0, speaker = 0;
  return {
    freeze(v) { frozen = v; },
    update(dt, cam, near, blockers) {
      for (const K of kinds) K.n = 0; talkT -= dt; if (talkT < 0) { talkT = rnd(2.5, 5); speaker++; }
      const px = cam.position.x, pz = cam.position.z - (st ? 0 : 300);
      let bi = 0; for (const p of people) {
        let yaw = p.yaw, clip = p.clip, want = 0;
        if (frozen) { clip = 'Idle'; yaw = Math.atan2(px - p.x, pz - p.z); }
        else if (p.role === 'walk') {
          if (p.stop > 0) { p.stop -= dt; clip = p.stopClip; } else { want = p.pace; p.wait -= dt; if (p.wait < 0) { p.wait = rnd(14, 50); p.stop = rnd(3, 7); p.stopClip = pick(['Look around', 'Texting', 'Idle']); } }
          // עוקפים אנשים שלפניהם, ואת השחקן
          let sx = p.lane - p.x; const see = (x, z, r) => { const dx = x - p.x, dz = (z - p.z) * p.dir; if (dz > -.3 && dz < 2.6 && Math.abs(dx) < r) { sx += (dx > 0 ? -1 : 1) * (r - Math.abs(dx)) * 3.2; if (dz < .75) want *= .35; } };
          if (want) { for (const q of people) if (q !== p && Math.abs(q.z - p.z) < 2.6) see(q.x, q.z, .72); if (near) { see(px, pz, .95); if (st && Math.hypot(px - p.x, pz - p.z) < 1.9 && (pz - p.z) * p.dir > -.2) want = 0; } for (const b of blockers) see(b[0], b[1], .9); }
          p.v += (want - p.v) * Math.min(1, dt * 3); p.sx = (p.sx || 0) + (THREE.MathUtils.clamp(sx, -1, 1) * .8 - (p.sx || 0)) * Math.min(1, dt * 2.4);
          if (p.v > .08) { p.x = THREE.MathUtils.clamp(p.x + p.sx * p.v * .6 * dt, st ? (p.lane < 0 ? -5.9 : 5.25) : -4.3, st ? (p.lane < 0 ? -5.25 : 5.9) : 4.3); p.z += p.dir * p.v * dt; yaw = Math.atan2(p.sx * .6, p.dir); clip = p.style; if (st) { if (p.z > 26) p.z = -27; if (p.z < -27) p.z = 26; } else { if (p.z > -11) { p.z = -84; } if (p.z < -84) p.z = -11; } }
        } else if (p.role === 'talk') { p.wait -= dt; if (p.wait < 0) { p.wait = rnd(2.5, 6); p.say = Math.random() < .5; } clip = p.say ? 'Talk with gestures' : 'Idle'; }
        else if (p.role === 'shop') { p.wait -= dt; if (p.wait < 0) { p.wait = rnd(5, 14); p.lk = !p.lk; } clip = p.lk ? 'Look around' : 'Idle'; }
        setClip(p, clip, p.role === 'walk' ? .35 : .7);
        let d = yaw - (p.r ??= p.yaw); d = Math.atan2(Math.sin(d), Math.cos(d)); p.r += d * Math.min(1, dt * (frozen ? 2.2 : 4));
        const K = kinds[p.k], c = K.clips[p.clip], o = p.prev && K.clips[p.prev]; const speed = p.clip.includes('alk') && !p.clip.startsWith('Talk') ? Math.max(.25, p.v / 1.25) : p.rate; p.t += dt * speed / c.dur; if (o) p.t2 += dt * p.rate / o.dur; p.mix = Math.max(0, p.mix - dt * (p.fade || 2));
        if (st && Math.hypot(px - p.x, pz - p.z) < .95) continue; const i = K.n++; M.compose(V.set(p.x, H, p.z), Q.setFromAxisAngle(Y, p.r), S.setScalar(p.s)); K.geo[0].setMatrixAt(i, M); M.elements[13] = H + .014; blob.setMatrixAt(bi++, M); const m = p.mix * p.mix * (3 - 2 * p.mix); K.attrs.aC.setXYZW(i, c.start, c.n, o ? o.start : 0, o ? o.n : 2); K.attrs.aT.setXYZW(i, p.t, p.t2, o ? m : 0, p.clip === 'Texting' ? 1 : 0);
      }
      blob.instanceMatrix.needsUpdate = true;
      for (const K of kinds) { for (const g of K.geo) g.count = K.n; K.geo[0].instanceMatrix.needsUpdate = K.attrs.aC.needsUpdate = K.attrs.aT.needsUpdate = true; }
    },
    hide(v) { blob.visible = !v; for (const K of kinds) for (const g of K.geo) g.visible = !v; },
  };
}

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { dofPass, gradePass } from './cine.js';
import { buildWorld } from './world.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { animate, headPos, person } from './people.js';
import * as A from './audio.js';
import { makeChapter2, GOALS2, CH2 } from './chapter2.js';
import { makeChapter3, GOALS3, CH3 } from './chapter3.js';
import { makeChapter4, GOALS4, CH4 } from './chapter4.js';
import { makeRide } from './ride.js';
import { makeNight } from './night.js';
import { loadRoom, outside, RZ } from './room.js';
import { makeSide, TAPES } from './side.js';
import { LETTER, CODED, makeStory, GOALS, LAST } from './story.js';

const $ = id => document.getElementById(id), sfx = A.sfx, touch = matchMedia('(pointer:coarse)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));
const KEY = 'haktovet-2', load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
let ended = false; let S = { s: 0, clues: [] }; const opt = { sens: 1, vol: .8, voice: 1, rain: 1, music: 1, steps: 1, gfx: 2, man: 0, tut: 0, max: 0, ...(() => { try { return JSON.parse(localStorage.getItem(KEY + '-o')) || {}; } catch { return {}; } })() };
const save = () => { if (ended) return; try { localStorage.setItem(KEY, JSON.stringify({ ...S, s: S.s >= CH2 ? S.s : Math.min(S.s, 9), alarm: 0 })); } catch { } };

/* ---------- רינדור ---------- */
await Promise.race([Promise.all([document.fonts.load('700 40px Karantina', 'הכתובת'), document.fonts.load('400 40px Karantina', 'הכתובת')]), wait(3500)]).catch(() => { });
// דפדפן בלי תלת־ממד: אומרים מיד מה לעשות, ולא נתקעים בטעינה
{ const t = document.createElement('canvas').getContext('webgl2'); if (!t) { document.querySelector('#title p').textContent = 'הדפדפן הזה לא מציג תלת־ממד. כדאי להעתיק את הקישור ולפתוח אותו ב־Chrome או ב־Safari.'; const b = $('start'); b.textContent = 'להעתיק את הקישור'; b.disabled = false; b.onclick = async () => { try { await navigator.clipboard.writeText(location.href.split(/[?#]/)[0]); b.textContent = 'הועתק'; } catch { b.textContent = location.host; } }; throw new Error('no webgl2'); } t.getExtension('WEBGL_lose_context')?.loseContext(); }
// טעינת המודלים והטקסטורות, עם התקדמות אמיתית
const SIZES = { sabo: 5.2, reef: 3.9, lean: 3, booth: .3, props: 4.7 }, got = {}, TOTAL = Object.values(SIZES).reduce((a, b) => a + b);
const assets = { g: {}, img: {} }, gl = new GLTFLoader(), prog = () => { if (later.ready) return; $('start').textContent = `טוען ${Math.min(99, Math.round(Object.values(got).reduce((a, b) => a + b, 0) / TOTAL * 100))}%`; };
const pic = n => new Promise(r => { const i = new Image(); i.onload = () => { assets.img[n] = i; r(); }; i.onerror = () => r(); i.src = `./tex/${n}.webp`; });
// המודלים שמורים כ-JSON (base64), כי קובצי glb לא נטענים בכל סוגי הקישורים
const later = {}; // דמויות פרק 2 נטענות ברקע, בזמן שמשחקים
const b64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
const loadHallLight = () => later.h ??= window.__dump ? Promise.resolve() : Promise.all([new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = './light/hall.webp'; }), fetch('./light/hall.json').then(r => { if (!r.ok) throw 0; return r.json(); })]).then(([i, j]) => { const t = new THREE.Texture(i); t.flipY = false; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; const k = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); k.needsUpdate = true; W.baker2.use({ base: t, mask: k, lamp: k }, { base: b64(j.base) }); }).catch(() => { });
const loadFolk = () => later.p ??= (async () => { await loadStreet(); await loadHallLight(); for (const n of ['dalia', 'ziko', 'pinhas', 'alma', 'baruch', 'noa', 'rosa', 'boris', ...[1, 2, 3, 4, 5, 6, 7, 8].map(i => 'p' + i)]) { if (!assets.g[n]) await model(n); if (!later.rush) await new Promise(r => setTimeout(r, 1500)); } W.addFolk(assets.g); W.addCrowd(assets.g); })();
const loadStreet = () => later.s ??= model('hadasa').then(() => W.addStreet(assets.g));
// בטלפון: מפות עזר, עיניים, שיניים ובדים של דמויות רקע נשמרים קטן יותר. הפנים נשארות באיכות מלאה
async function shrink(g, n) {
  const jobs = new Map(); g.scene.traverse(o => { for (const m of [].concat(o.material || [])) for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap']) { const t = m[k]; if (!t?.image || jobs.has(t.source)) continue; const im = t.image, face = im.height > im.width, max = k !== 'map' || (/^p\d$/.test(n) && !face) ? 512 : face || /^skin$/i.test(m.name) && !g.scene.getObjectByName('facehead') && im.width <= 1024 && k === 'map' ? 4096 : /teeth|tongue|lash|eyes|trouser|boot|shoe|loafer|hair/i.test(m.name) ? 512 : 1024; if (Math.max(im.width, im.height) > max) jobs.set(t.source, max); } });
  for (const [s, max] of jobs) { try { const im = s.data, k = max / Math.max(im.width, im.height); s.data = await createImageBitmap(im, { resizeWidth: Math.round(im.width * k), resizeHeight: Math.round(im.height * k), resizeQuality: 'high' }); im.close?.(); } catch { } }
}
// פענוח במנות קטנות, כדי שטעינה ברקע לא תעצור את התמונה
async function bytes(txt) {
  const a = txt.indexOf('"', txt.indexOf(':')) + 1, z = txt.lastIndexOf('"'); if (Uint8Array.fromBase64 && !later.live) return Uint8Array.fromBase64(txt.slice(a, z)); const out = new Uint8Array(Math.floor((z - a) * 3 / 4) + 3); let o = 0;
  for (let i = a; i < z; i += 262144) { const b = atob(txt.slice(i, Math.min(z, i + 262144))); for (let k = 0; k < b.length; k++) out[o++] = b.charCodeAt(k); if (later.live) await new Promise(q => setTimeout(q, 12)); } return out.slice(0, o);
}
async function model(n, tries = 2) {
  try {
    const r = await fetch(`./m/${n}.json`); if (!r.ok) throw new Error(r.status);
    let txt = ''; if (r.body) { const rd = r.body.getReader(), dec = new TextDecoder(), parts = []; let sum = 0; for (; ;) { const { done, value } = await rd.read(); if (done) break; sum += value.length; parts.push(dec.decode(value, { stream: true })); if (SIZES[n]) { got[n] = Math.min(SIZES[n], sum * .75 / 1e6); prog(); } } txt = parts.join(''); } else txt = await r.text();
    const u8 = await bytes(txt);
    assets.g[n] = await gl.parseAsync(u8.buffer, ''); if (touch) await shrink(assets.g[n], n); if (SIZES[n]) { got[n] = SIZES[n]; prog(); }
  } catch (e) { if (tries) return model(n, tries - 1); throw e; }
}
try { await Promise.all([fetch('./m/cat.json').then(r => r.json()).then(j => assets.g.cat = j), ...Object.keys(SIZES).map(n => model(n)), ...['kiosk', 'photo', 'skyline', 'towers', 'tools', 'plaster2_c', 'brick_n', 'concrete_n', 'wood_c', 'wood_n', ...['pA', 'pB', 'pC', 'pD', 'pE', 'brk', 'asp', 'pav', 'sh1', 'sh2', 'cor', 'cw', 'cf'].flatMap(n => [n + '_c', n + '_n'])].map(pic), ...['L1', 'L2', 'L3', 'L4', 'R1', 'R2', 'R3', 'R4', 'HT'].map(n => new Promise(r => { const i = new Image(); i.onload = () => { assets.img['f' + n] = i; r(); }; i.onerror = r; i.src = `./tex/${touch ? 'm' : 'f'}${n}.webp`; }))]); }
catch (e) { $('start').textContent = 'הטעינה נכשלה. לנסות שוב'; $('start').disabled = false; $('start').onclick = () => location.reload(); throw e; }
// תאורה אפויה. אם הקבצים חסרים, המשחק חוזר לתאורה הרגילה
const light = {}; if (!window.__dump) await Promise.all([...['base', 'mask', 'lamp'].map(n => new Promise(ok => { const i = new Image(); i.onload = () => { light[n] = i; ok(); }; i.onerror = ok; i.src = `./light/${n}.webp`; })), fetch('./light/points.json').then(r => r.json()).then(j => { const dec = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }; light.points = { base: dec(j.base), mask: dec(j.mask) }; }).catch(() => { })]);
$('c').addEventListener('webglcontextlost', e => { e.preventDefault(); try { localStorage.setItem(KEY + '-o', JSON.stringify({ ...opt, gfx: 0, man: 0 })); } catch { } setTimeout(() => location.reload(), 600); });
const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: false, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = 1.5; renderer.shadowMap.enabled = true; renderer.shadowMap.type = touch ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color(); scene.fog = new THREE.FogExp2(0, .02);
const cam = new THREE.PerspectiveCamera(68, 1, .08, 160); cam.rotation.order = 'YXZ'; cam.layers.enable(1);
const W = buildWorld(scene, touch, assets); W.setMode('street');
if (light.base && light.mask && light.lamp && light.points) { const tx = i => { const t = new THREE.Texture(i); t.flipY = false; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t; }; W.baker.use({ base: tx(light.base), mask: tx(light.mask), lamp: tx(light.lamp) }, light.points); }
renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; W.makeEnv(renderer, 0, 2.4, 6);
const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4) });
const comp = new EffectComposer(renderer, target); comp.addPass(new RenderPass(scene, cam)); const dof = dofPass(touch ? 22 : 40); comp.addPass(dof); const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .4, .65, .95); comp.addPass(bloom); comp.addPass(new OutputPass()); const grade = gradePass(); comp.addPass(grade);
// איכות גרפית: 0 חסכוני, 1 רגיל, 2 גבוה. רק במצב חסכוני יש הגבלה ל-30 תמונות בשנייה
const GFX = [{ r: .9, s: 0, bloom: false, refl: 0, fps: 30 }, { r: 1.2, s: 2, bloom: true, refl: 3, fps: 0 }, { r: touch ? 1.6 : 1.75, s: 4, bloom: true, refl: 2, fps: 0 }]; let ratio = 1, cap = 0;
function gfx(q) { const o = GFX[opt.gfx = q]; ratio = Math.min(devicePixelRatio, o.r); cap = o.fps; bloom.enabled = o.bloom && !(W.day && q < 2); W.reflSize?.(touch ? (q > 1 ? 512 : 352) : 1024); if (W.refl) W.refl.layers.set(o.refl && !W.day ? 0 : 31); for (const t of [comp.renderTarget1, comp.renderTarget2]) { t.samples = o.s; t.dispose(); } slow = .02; frames = 0; size(); }
function size() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); comp.setPixelRatio(ratio); comp.setSize(w, h); if (touch) bloom.setSize(w * ratio / 2, h * ratio / 2); cam.aspect = w / h; cam.fov = w < h ? 78 : 62; cam.updateProjectionMatrix(); }
let slow = .02, frames = 0; addEventListener('resize', size); gfx(opt.gfx);

/* ---------- מצב שחקן ---------- */
const P = { x: 0, z: 23.6, yaw: 0, pitch: 0, bob: 0, dist: 0 }; let playing = false, lock = 0, focus = null, liftMoving = false, shake = 0;
const keys = {}, joy = { id: null, x: 0, y: 0, ox: 0, oy: 0 }, look = { id: null, x: 0, y: 0 };
const free = () => playing && !lock;
let ride = null, street0 = null, cityV = 0, cityY = 0, nearPt = null, halted = false, chase = false, hold = false, ch2 = null, ch3 = null, patrolOn = false, spotted = 0, manGone = -1, tHeart = 0, tPhone = 0, tAlarm = 0;

const G = {
  W, S, P, sfx, wait, save, man: W.man, hero: 'נועם', isFree: () => free(),
  vig(v) { $('vig').style.boxShadow = v > .05 ? `inset 0 0 ${130 * v}px ${44 * v}px rgba(20,10,30,${Math.min(.85, v * .8)})` : ''; },
  // שורה קטנה מתחת למשימה: כמה משימות צד עוד פתוחות
  sideNote() { $('goal').querySelector('em')?.remove(); if (ch3 || !$('goal').firstChild) return; const n = side.list().filter(t => !t[1]).length; if (n) { const e = document.createElement('em'); e.textContent = n === 1 ? 'ועוד משימת צד' : `ועוד ${n} משימות צד`; $('goal').append(e); } place(); },
  goal(t, extra = '') { $('task').hidden = true; $('goal').classList.remove('wait'); const code = S.s === 8; if (code && letterLeft() === 0) t = CODED; $('goal').innerHTML = '<small>משימה</small>'; const b = document.createElement('b'); b.textContent = t; $('goal').append(b); taskX = extra; if (code || extra) $('goal').insertAdjacentHTML('beforeend', extra || letterHTML(1)); if (t && t !== 'x') news = t; G.sideNote(); },
  quietGoal() { news = null; $('goal').classList.remove('pop'); void $('goal').offsetWidth; $('goal').classList.add('pop'); }, fastHome() { later.rushHome = 1; },
  letterFound(k) { const L = LETTER.find(l => l[0] === k); if (!L) return; const n = 3 - letterLeft(); G.goal(GOALS[8]); if (n < 3) { news = null; $('goal').classList.remove('pop'); void $('goal').offsetWidth; $('goal').classList.add('pop'); G.toast(`נמצא: ${L[1]}. ${n} מתוך 3`); } },
  goto(n) { S.s = n; if (n === 24) (async () => { for (const u of ['m/tower.json', 'light/tower_a.webp', 'm/noam.json', 'm/guard.json', 'v/eve.json', 'm/eli.json', 'm/vman.json']) { await wait(4000); try { await (await fetch('./' + u)).blob(); } catch { } } })(); /* מביא מראש את חלק 3 */ idle = 0; seek = 0; if (n > opt.max) { opt.max = n; saveOpt(); } G.goal(GOALS[n] || GOALS2[n] || GOALS3[n] || GOALS4[n]); $('bmaya').classList.add('new'); hintI = 0; sfx.clue(); G.setup(); save(); },
  badge() { $('bbag').classList.add('new'); },
  toast(t) { if (says.at(-1) !== t) says.push(t); if (says.length > 3) says.shift(); if (!$('task').hidden) newsT = Math.min(newsT, .6); pump(); },
  busy(v) { lock += v ? 1 : -1; },
  say(who, text, p) { // שורת דיאלוג: קול מוקלט אם יש, והכתובית נכתבת בקצב שלו
    return new Promise(done => {
      open(); focus = p || focus; if (focus?.userData.acts) focus.userData.engaged = true; $('who').textContent = who; $('opts').innerHTML = ''; $('next').hidden = false; const el = $('line'); let i = 0, iv = 0, over = false; if (p) p.userData.talking = true;
      const stop = () => { clearInterval(iv); i = text.length; el.textContent = text; if (p && !p.userData.voiced) p.userData.talking = false; };
      el.textContent = ''; const type = (ms, mute) => { if (over || i >= text.length) return; const t0 = performance.now(), from = i; iv = setInterval(() => { const n = Math.min(text.length, from + Math.ceil((performance.now() - t0) / ms)); if (n <= i) return; if (!mute && Math.floor(n / 3) > Math.floor(i / 3)) sfx.tap(); i = n; el.textContent = text.slice(0, i); if (i >= text.length) stop(); }, Math.max(33, ms)); };
      const quiet = () => { if (p) { p.userData.voiced = false; p.userData.talking = false; } };
      A.speak(who, text).then(sec => { if (over) return; if (!sec) return type(26); if (p) { p.userData.lips = A.lips(who, text); p.userData.voiced = p.userData.talking = true; } const t0 = performance.now(), tick = setInterval(() => { if (over) return clearInterval(tick); if (!A.speaking() || performance.now() - t0 > sec * 1000 + 400) { clearInterval(tick); quiet(); } }, 60); type(Math.max(16, Math.min(60, sec * 880 / text.length)), true); });
      advance = () => { if (i < text.length) { stop(); return; } over = true; A.hush(); quiet(); advance = null; close(); done(); };
    });
  },
  choose(list, quiet) {
    return new Promise(done => {
      open(); $('next').hidden = true; const box = $('opts'); box.innerHTML = '';
      pick = i => { if (i >= list.length) return; pick = null; box.innerHTML = ''; sfx.key(); close(); if (quiet) return setTimeout(() => done(i), 20); G.say(G.hero, list[i]).then(() => done(i)); };
      $('who').textContent = G.hero; $('line').textContent = ''; $('line').hidden = true;
      list.forEach((t, i) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => pick && pick(i); box.append(b); });
    });
  },
  card(html, btn = 'סגור') { return new Promise(done => { lock++; $('cbody').innerHTML = html; $('cclose').textContent = btn; $('card').hidden = false; closeCard = () => { $('card').hidden = true; closeCard = null; lock--; done(); }; }); },
  // רגע ניצחון: אור, צליל ומשפט אחד שאומר מה השחקן השיג
  async win(t, sub = '', small) {
    const e = $('win'); e.innerHTML = `<b>${t}</b>${sub ? `<span>${sub}</span>` : ''}`; e.className = small ? 'sm' : ''; e.hidden = false; void e.offsetWidth; e.classList.add('on'); sfx.win(!small); try { navigator.vibrate?.(small ? 25 : [30, 50, 80]); } catch { } W.celebrate?.(small ? .5 : 1);
    const off = () => { e.classList.remove('on'); setTimeout(() => { if (!e.classList.contains('on')) e.hidden = true; }, 500); }; if (small) return void setTimeout(off, 1900);
    lock++; const ex = renderer.toneMappingExposure; await G.tween(420, k => { renderer.toneMappingExposure = ex * (1 + .22 * k); }); await G.tween(1500, k => { renderer.toneMappingExposure = ex * (1.22 - .22 * k); }); renderer.toneMappingExposure = ex; lock--; off();
  },
  // שליפת הוכחה מהתיק
  present(title) { let k = null; const p = G.card(`<h2>${title}</h2><ul class="ev">${S.clues.map(c => `<li><button data-k="${c[0]}"></button></li>`).join('')}</ul>`, 'עוד לא'); document.querySelectorAll('.ev button').forEach((b, i) => { b.textContent = S.clues[i][1]; b.onclick = () => { k = b.dataset.k; sfx.paper(); closeCard?.(); }; }); return p.then(() => k); },
  // כפתור עזרה בתוך חידה: מופיע אחרי זמן, ומראה צעד אחד נכון
  tip(show, after = 25000) { const host = $('fuse') || $('pad'), b = document.createElement('button'); b.className = 'tip'; b.textContent = 'צעד אחד קטן?'; b.hidden = true; host.append(b); const on = () => { if (host.isConnected) b.hidden = false; }; setTimeout(on, after); b.onclick = () => { sfx.key(); show(); b.hidden = true; setTimeout(on, 9000); }; return on; },
  async keypad(code, list = '', tip = 'הבית שחסר, השעה שנעצרה, המילה שדולקת. לפי הסדר.') {
    let v = '', ok = false; const p = G.card(`<div id="pad">${S.s === 8 ? letterHTML() : list}<output></output><div id="keys"></div></div>`), pad = $('pad'), out = pad.querySelector('output');
    const draw = () => out.textContent = v.padEnd(4, '·'); draw(); let bad = 0; const note = document.createElement('p'); note.className = 'pn'; pad.append(note);
    padKey = async k => { if (ok || pad.className) return; if (k === '⌫') v = v.slice(0, -1); else if (v.length < 4) v += k; sfx.key(); draw(); if (v.length === 4) { if (v === code) { ok = true; sfx.good(); await wait(700); closeCard?.(); } else { pad.className = 'bad'; sfx.bad(); const n = [...v].filter((x, i) => x === code[i]).length; note.textContent = ++bad >= 3 ? tip : n ? `${['', 'ספרה אחת', 'שתי ספרות', 'שלוש ספרות'][n]} במקום הנכון` : 'אף ספרה לא במקום. לא נורא.'; await wait(700); pad.className = ''; v = ''; draw(); } } };
    [...'123456789', '', '0', '⌫'].forEach(k => { const b = document.createElement('button'); b.textContent = k; if (!k) b.style.visibility = 'hidden'; if (k === '⌫') b.ariaLabel = 'מחק'; b.onclick = () => padKey(k); $('keys').append(b); });
    await p; padKey = null; return ok;
  },
  switches() { // לוח חשמל: כל מתג הופך גם את השכנים שלו
    let v = [0, 0, 0, 0, 0], ok = false; const p = G.card('<div id="fuse"><p>להרים את כל המתגים</p><div id="sws"></div></div>'), box = $('sws');
    const draw = () => box.querySelectorAll('button').forEach((b, i) => { b.className = v[i] ? 'on' : ''; b.ariaPressed = !!v[i]; });
    for (let i = 0; i < 5; i++) { const b = document.createElement('button'); b.ariaLabel = `מתג ${i + 1}`; b.innerHTML = '<i></i>'; b.onclick = async () => { if (ok) return; for (const k of [i - 1, i, i + 1]) if (k >= 0 && k < 5) v[k] ^= 1; sfx.clunk(); draw(); if (v.every(x => x)) { ok = true; await wait(650); closeCard?.(); } }; box.append(b); }
    draw(); G.tip(() => { // הצעד הבא בדרך הקצרה לפתרון
      let best = null; for (let m = 0; m < 32; m++) { const w = [...v]; for (let i = 0; i < 5; i++) if (m >> i & 1) for (const k of [i - 1, i, i + 1]) if (k >= 0 && k < 5) w[k] ^= 1; if (w.every(x => x) && (!best || m.toString(2).split('1').length < best.toString(2).split('1').length)) best = m; } const i = [0, 1, 2, 3, 4].find(i => best >> i & 1), b = box.children[i]; if (b) { b.classList.add('hint'); setTimeout(() => b.classList.remove('hint'), 2600); } });
    return p.then(() => ok);
  },
  knock() { // חוזרים אחרי הדפיקות: חזק או חלש
    let ok = false, live = false, round = 0, seq = [], at = 0, slip = 0; const p = G.card('<div id="fuse"><p id="kn">תקשיב</p><div id="kb"><button data-k="1">חזק</button><button data-k="0">חלש</button></div></div>'), bs = [...document.querySelectorAll('#kb button')], open = () => !!closeCard && !!$('kb');
    const hit = k => { k ? sfx.clunk() : sfx.key(); const b = bs[k ? 0 : 1]; b.className = 'on'; setTimeout(() => { b.className = ''; }, 190); };
    const play = async () => { live = false; at = 0; $('kn').textContent = 'תקשיב'; await wait(800); for (const k of seq) { if (!open()) return; hit(k); await wait(560 + Math.min(3, slip) * 130); } if (!open()) return; $('kn').textContent = `תורך. סיבוב ${round + 1} מתוך 3`; live = true; };
    const next = () => { seq = Array.from({ length: 3 + Math.min(round, 1) }, () => Math.random() < .5 ? 1 : 0); if (seq.every(x => x === seq[0])) seq[1] ^= 1; G.knockSeq = seq; play(); };
    bs.forEach(b => b.onclick = async () => { if (!live) return; const k = +b.dataset.k; hit(k); if (k !== seq[at]) { live = false; slip++; sfx.bad(); $('kn').textContent = 'כמעט. שוב, קצת יותר לאט'; await wait(1100); if (open()) play(); return; } if (++at === seq.length) { live = false; round++; sfx.good(); await wait(700); if (round === 3) { ok = true; closeCard?.(); } else if (open()) next(); } });
    next(); return p.then(() => ok);
  },
  cups() { // שלוש כוסות וכדור
    let ok = false, ball = 1, ready = false, slow = 0; const p = G.card('<div id="fuse"><p id="cn">הכדור מתחת לכוס הזאת</p><div id="cps"><button></button><button></button><button></button><i></i></div></div>'), c = [...document.querySelectorAll('#cps button')], dot = document.querySelector('#cps i'), pos = [0, 1, 2], open = () => !!closeCard && !!$('cps');
    const put = () => c.forEach((b, i) => { b.style.left = pos[i] * 33.33 + '%'; b.ariaLabel = `כוס ${pos[i] + 1}`; }), show = v => { dot.style.left = pos[ball] * 33.33 + 16.6 + '%'; dot.style.opacity = v ? 1 : 0; c[ball].className = v ? 'up' : ''; }; put();
    const go = async round => { ready = false; $('cn').textContent = `סיבוב ${round + 1} מתוך 3. עקוב אחרי הכדור`; show(1); await wait(1100); if (!open()) return; show(0); await wait(350); const ms = [430, 330, 260][round] + Math.min(3, slow) * 60; c.forEach(b => b.style.transitionDuration = ms + 'ms'); for (let k = 0; k < 5 + round * 2; k++) { const a = Math.floor(Math.random() * 3), b = (a + 1 + Math.floor(Math.random() * 2)) % 3; [pos[a], pos[b]] = [pos[b], pos[a]]; put(); sfx.tap(); await wait(ms + 50); if (!open()) return; } G.ball = ball; $('cn').textContent = 'איפה הכדור?'; ready = true;
      c.forEach((b, i) => b.onclick = async () => { if (!ready) return; ready = false; show(1); if (i === ball) { sfx.good(); await wait(900); if (round === 2) { ok = true; closeCard?.(); } else if (open()) go(round + 1); } else { sfx.bad(); slow++; $('cn').textContent = 'כמעט. שוב אותו סיבוב, לאט יותר'; await wait(1500); if (open()) { show(0); go(round); } } }); };
    go(0); return p.then(() => ok);
  },
  tracks() { // מפת קווים: מסובבים חלקים עד שהקו מגיע מהכניסה ליציאה
    const N = 1, E = 2, So = 4, We = 8, rot = v => ((v << 1) | (v >> 3)) & 15, base = [N | E, So | E, So | We, N | So, E | We, N | We, N | So, So | E, N | So, So | E, N | E, E | We];
    const v = base.map((x, i) => { let k = 1 + (i * 7) % 3; if (x === (N | So) || x === (E | We)) k = 1; while (k--) x = rot(x); return x; }); let ok = false;
    const p = G.card('<div id="fuse"><p>לחבר את הקו משמאל לימין</p><div id="trk"></div></div>'), box = $('trk'); box.innerHTML = '<i class="in"></i><i class="out"></i>';
    const lit = () => { const L = new Set(); let i = 4, from = We; const seen = 20; for (let q = 0; q < seen; q++) { if (!(v[i] & from)) return [L, false]; L.add(i); const o = v[i] & ~from; if (i === 11 && o === E) return [L, true]; const x = i % 4, y = i >> 2; if (o === N && y > 0) { i -= 4; from = So; } else if (o === So && y < 2) { i += 4; from = N; } else if (o === E && x < 3) { i++; from = We; } else if (o === We && x > 0) { i--; from = E; } else return [L, false]; } return [L, false]; };
    const path = x => ({ [N | So]: 'M50 0V100', [E | We]: 'M0 50H100', [N | E]: 'M50 0Q50 50 100 50', [E | So]: 'M100 50Q50 50 50 100', [So | We]: 'M50 100Q50 50 0 50', [We | N]: 'M0 50Q50 50 50 0' })[x];
    const bs = v.map((_, i) => { const b = document.createElement('button'); b.ariaLabel = `חלק ${i + 1}`; b.onclick = async () => { if (ok) return; v[i] = rot(v[i]); sfx.key(); draw(); if (lit()[1]) { ok = true; sfx.good(); await wait(900); closeCard?.(); } }; box.append(b); return b; });
    const draw = () => { const [L] = lit(); bs.forEach((b, i) => { b.className = L.has(i) ? 'on' : ''; b.innerHTML = `<svg viewBox="0 0 100 100"><path d="${path(v[i])}" fill="none" stroke="currentColor" stroke-width="16"/></svg>`; }); };
    draw(); G.tip(() => { const i = [4, 5, 1, 2, 6, 10, 11].find(i => v[i] !== base[i] && path(v[i]) !== path(base[i])); if (i === undefined) return; bs[i].classList.add('hint'); setTimeout(() => { if (ok) return; v[i] = base[i]; sfx.key(); draw(); if (lit()[1]) { ok = true; sfx.good(); setTimeout(() => closeCard?.(), 900); } }, 900); });
    return p.then(() => ok);
  },
  async ready() { later.rush = 1; try { await loadFolk(); } catch { later.p = later.s = null; await wait(1500); await loadFolk(); } },
  async enterHall() { // יורדים מהמרפסת אל הרצפה
    $('fade').style.opacity = 1; later.rush = 1; try { await loadFolk(); } catch (e) { later.p = null; G.toast('הטעינה נכשלה, מנסה שוב'); await wait(1500); await loadFolk(); }
    ch2 ??= makeChapter2(G); W.freeze(false); W.empty(false); W.man.hide(); scene.add(W.man.p); W.man.floor = W.H; W.setMode('hall'); W.free(W.street); A.echo(.32); W.shaft.visible = W.gate.visible = false; W.makeEnv(renderer, 0, W.H + 2.4, 272); W.lights(1); P.gy = W.H; Object.assign(P, { x: 0, z: 287, yaw: 0, pitch: 0 }); A.indoors(1); A.under(); renderer.shadowMap.needsUpdate = true;
  },
  async part2(go) { // הבוקר שאחרי: טוענים את האור, השכנים והאנשים
    if (go) window.RS?.ev('j2');
    ch3 ??= makeChapter3(G); G.hero = 'מאיה'; A.inPerson(1); $('bmaya').textContent = 'רמז'; await loadStreet(); await Promise.all([dayTime(), model('levi'), A.loadVoices('day'), ...[2, 4, 5, 6, 8].map(i => assets.g['p' + i] ? 0 : model('p' + i))]); W.addDay(assets.g); W.man.hide(); W.shutKiosk(false); W.secret.visible = true; W.liftGlow.visible = false; W.cat.position.set(-6.2, .165, 11.2); W.stroll([[-6.2, 7.4], [-5.7, 5.9], [-6.1, 3.2], [-5.6, 6.6], [-6.3, 10.2], [-5.8, 13.6], [-6.5, 15.8], [-6.1, 12.2]]); A.indoors(1); A.day(); A.echo(0); P.gy = .16; Object.assign(P, { x: -6.1, z: 15, yaw: -Math.PI / 2, pitch: 0 }); $('hud').hidden = false; playing = true; renderer.shadowMap.needsUpdate = true; if (S.s < 24) G.loadHome().catch(() => { }); if (go) return ch3.arrive(); G.goal(GOALS3[S.s]); ch3.resume(); $('fade').style.opacity = 0;
  },
  // כניסה לבית אמיתי ויציאה ממנו
  loadHome: () => later.home ??= (async () => { await new Promise(r => setTimeout(r, later.rushHome ? 0 : 6000)); const r = W.home = await loadRoom('home', gl, scene, renderer, { a: 'home_a', b: 'home_b' }), P2 = (n, ...a) => { const t = new THREE.Texture(assets.img[n]); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return outside(r.root, t, ...a); }; r.view = [P2('fR2', -13, 3.6, 2.5, 17, 11, Math.PI / 2, 1.5), P2('fL4', -2.5, 3.2, -12, 13, 10, 0, 1.5), P2('fL2', 9.5, 3.4, -11, 14, 11, 0, 1.4), P2('fR3', 13, 3.6, 1, 17, 11, -Math.PI / 2, 1.4)]; return r; })().catch(e => { later.home = null; throw e; }),
  async enterRoom(room, set, o) { // o: מקום, מנורות, חשיפה
    if (W.mode !== 'room') street0 = { env: scene.environment, ei: scene.environmentIntensity, ex: renderer.toneMappingExposure, bl: bloom.strength, th: bloom.threshold }; W.room = room; room.use(set, o.gain ?? 1); room.gain = o.gain ?? 1; room.dim = 1; W.setMode('room'); W.roomLight(o.lamps, o.hemi, o.sky); for (const q of [W.home, W.tower]) if (q) q.root.visible = q === room; Object.assign(P, { gy: 0, pitch: 0, ...o.at, z: o.at.z + RZ }); renderer.toneMappingExposure = o.ex ?? 1.15; bloom.strength = .22; bloom.threshold = 1.1; scene.environmentIntensity = 1; W.makeEnv(renderer, P.x + (o.envx || 0), 1.7, P.z + (o.envz || 0)); renderer.shadowMap.needsUpdate = true;
  },
  leaveRoom(at) { W.room.root.visible = false; W.room = null; W.setMode('street'); scene.environment = street0.env; scene.environmentIntensity = street0.ei; renderer.toneMappingExposure = street0.ex; bloom.strength = street0.bl; bloom.threshold = street0.th; Object.assign(P, { gy: .16, pitch: 0, ...at }); renderer.shadowMap.needsUpdate = true; },
  RZ, cam, get tower() { return W.tower; }, get rideNow() { return ride?.st; }, get rideObs() { return ride?.obs; },
  person(n, room) { const p = person(assets.g[n], {}); p.visible = false; scene.add(p); room.people[n] = p; return p; },
  loadCast: () => later.cast ??= Promise.all(['guard', 'noam', 'eli', 'vman'].map(n => assets.g[n] ? 0 : model(n))),
  loadTower: () => later.tower ??= (async () => { const r = W.tower = await loadRoom('tower', gl, scene, renderer, { a: 'tower_a' }), T = (n, k, rep = 1) => { const t = new THREE.Texture(assets.img[n]); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.repeat.x = rep; t.needsUpdate = true; return t; };
    r.cab = outside(r.root, T('skyline', 1, 1.5), 0, 4, -34, 96, 36, 0, 1.5); outside(r.root, T('brk_c'), 29.25, 1.05, -.34, 1.2, 2.3, 0, .3); outside(r.root, T('brk_c'), 30.75, 1.05, -.6, 1.6, 2.6, 0, .02); r.city = outside(r.root, T('skyline', 1, 2), 46, -2, -60, 190, 54, 0, 1.6); return r; })().catch(e => { later.tower = null; throw e; }),
  // העיר מחוץ למעלית יורדת בזמן שהמעלית עולה
  cityRide(v) { cityV = v; if (W.tower) W.tower.city.visible = !v; if (v) { cityY = 14; A.lift(.7); shake = .5; } else A.lift(0); },
  // לילה מחוץ לחלונות של הבית: בהעתק רואים את העיר מלמעלה
  night(v) { const r = W.home; if (!r) return; r.view.forEach(m => { m.userData.c ??= m.material.color.r; m.material.color.setScalar(m.userData.c * (v ? 0 : .07)); m.visible = !v; }); r.sky ??= [[-26, 1, 2, 70, 26, Math.PI / 2], [0, 1, -28, 70, 26, 0], [26, 1, 0, 70, 26, -Math.PI / 2]].map(a => { const t = new THREE.Texture(assets.img.skyline); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return outside(r.root, t, ...a, 1.5); }); r.sky.forEach(m => { m.visible = !!v; }); },
  dimRoom(k) { if (!W.room) return; const r = W.room, a = r.dim ?? 1; r.dim = k; const L = W.poolNow(); G.tween(500, t => { const q = a + (k - a) * t; r.u.k.value = (r.gain ?? 1) * q; W.poolDim(L, q / a); }); },
  face(p) { focus = p; setTimeout(() => { if (focus === p) focus = null; }, 1700); },
  // בבית האמיתי של הסוף: החפצים האמיתיים, ורק הקווים החדשים נוספים אחר כך
  realHome() { const { a, b } = W.home.set; a.visible = b.visible = true; b.traverse(o => { if (o.isMesh) o.visible = false; }); a.traverse(o => { if (o.isMesh) o.visible = true; }); }, newMarks() { const { a, b } = W.home.set; b.traverse(o => { if (o.isMesh && /marks/.test(o.material.name)) o.visible = true; }); a.traverse(o => { if (o.isMesh && /marks/.test(o.material.name)) o.visible = false; }); },
  // לוח המעלית: מספרים, וחצים של קומה אחת
  async floors() {
    let f = 0, ok = false; const B = [22, 35, 48, 59, 61, 62], p = G.card('<div id="pad" class="lift"><output></output><div id="keys"></div><p class="pn"></p></div>'), out = document.querySelector('#pad output'), note = document.querySelector('#pad .pn'), draw = () => { out.textContent = f === 60 ? '--' : f; }; draw();
    const go = async (n, step) => { if (ok) return; if (n < 0 || n > 62) return sfx.bad(); f = n; sfx.key(); draw(); if (f === 60) { ok = true; note.textContent = 'קומה בלי מספר.'; sfx.good(); await wait(1100); closeCard?.(); } else note.textContent = B.includes(f) || !f ? (f ? `קומה ${f}. לא לפה.` : 'קומת הדואר.') : 'המעלית לא עוצרת פה.'; };
    [...B, '▲', '▼'].forEach(k => { const b = document.createElement('button'); b.textContent = k; if (k === '▲') b.ariaLabel = 'קומה אחת למעלה'; if (k === '▼') b.ariaLabel = 'קומה אחת למטה'; b.onclick = () => typeof k === 'number' ? go(k) : go(f + (k === '▲' ? 1 : -1)); $('keys').append(b); }); await p; return ok;
  },
  // בלימת חירום: שלוש לחיצות בזמן, והמעלית נעצרת
  brake() {
    return new Promise(done => {
      const e = $('brake'), z = e.querySelector('i'), n = e.querySelector('s'), b = e.querySelector('button'), msg = e.querySelector('b'); let hits = 0, miss = 0, p = 0, c = .5, w = .24, f = 41, over = false, last = performance.now(); e.hidden = false; cityV = -1; lock++;
      const zone = () => { c = .2 + Math.random() * .6; w = Math.max(.15, .27 - hits * .035) + Math.min(.12, miss * .03); z.style.left = (c - w / 2) * 100 + '%'; z.style.width = w * 100 + '%'; }; zone();
      const go = () => { if (over) return; const t = performance.now(), dt = Math.min(.05, (t - last) / 1000); last = t; p += dt * (.72 + hits * .16) * (miss > 2 ? .8 : 1); const q = 1 - Math.abs(p % 2 - 1); G.brakeAt = [q, c, w]; n.style.left = q * 100 + '%'; f = Math.max(3, f - dt * (4.2 - hits * 1.1)); msg.textContent = 'קומה ' + Math.round(f); shake = 1.1 - hits * .25; setTimeout(go, 16); }; go();
      const tap = ev => { ev?.preventDefault(); if (over) return; const [q] = G.brakeAt; if (Math.abs(q - c) < w / 2 + .02) { hits++; sfx.screech(); try { navigator.vibrate?.(60); } catch { } e.classList.add('ok'); setTimeout(() => e.classList.remove('ok'), 250); if (hits === 3) { over = true; cityV = 0; shake = 1.6; sfx.clunk(); setTimeout(() => { e.hidden = true; lock--; done(miss); }, 900); return; } } else { miss++; sfx.bad(); e.classList.add('no'); setTimeout(() => e.classList.remove('no'), 250); } zone(); };
      b.onpointerdown = tap; G.brakeTap = tap;
    });
  },
  async ride(from = 0, day) {
    const keep = { env: scene.environment, ei: scene.environmentIntensity, ex: renderer.toneMappingExposure, bl: bloom.strength, th: bloom.threshold }; if (day) { const t = new THREE.Texture(assets.img.daysky); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.MirroredRepeatWrapping; t.repeat.x = 2; t.needsUpdate = true; ride = makeRide({ scene, IMG: assets.img, W, G, A, cam, low: touch, $, gltf: assets.g.lean, day: { sky: t } }); } else ride = makeRide({ scene, IMG: assets.img, W, G, A, cam, low: touch, $ }); if (W.room) W.room.root.visible = false; W.room = null; W.setMode('ride'); W.rideOn(day); if (day) { const im = assets.img.daysky, c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d'); x.drawImage(im, 0, 0, im.width, Math.max(1, im.height * .02), 0, 0, 1, 1); const [r, g, b] = x.getImageData(0, 0, 1, 1).data; scene.background.setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace); } else scene.environment = null; renderer.toneMappingExposure = day ? 1.15 : 1.35; bloom.strength = .42; bloom.threshold = .95; $('hud').hidden = true; lock++; const p = ride.run(from); renderer.compile(scene, cam); await G.fade(0); ride.go(); const r = await p; await G.fade(1); ride.stop(); cam.fov = innerWidth < innerHeight ? 78 : 62; cam.updateProjectionMatrix(); lock--; $('hud').hidden = false; if (day) { W.setMode('street'); scene.environment = keep.env; scene.environmentIntensity = keep.ei; renderer.toneMappingExposure = keep.ex; } bloom.strength = keep.bl; bloom.threshold = keep.th; return r;
  },
  // הלילה שהמגדל נפל: פנס, ריצה וגג
  speak: (w, x) => A.speak(w, x), breath: (p, v) => sfx.breath(p, v), torch(v) { if (W.tower) W.tower.u.l.value = v; },
  blackout(v) { const r = W.tower, seen = new Set(); r.u.k.value = v ? .035 : 1; r.root.traverse(o => { if (o.material?.name === 'shade' && !seen.has(o.material)) { seen.add(o.material); const c = o.material.userData.c ??= o.material.color.clone(); o.material.color.copy(c).multiplyScalar(v ? .03 : 1); } }); for (const p of Object.values(r.people)) p.traverse(o => { if (o.isMesh && 'envMapIntensity' in o.material) o.material.envMapIntensity = v ? .05 : .8; }); },
  get nite() { return later.night ??= makeNight({ scene, IMG: assets.img, W, G, A, cam, $ }); },
  async stage(on) { document.body.classList.toggle('stage', !!on); if (on) { ride = G.nite; W.setMode('ride'); if (W.tower) W.tower.root.visible = false; $('hud').hidden = true; bloom.strength = .34; bloom.threshold = 1; renderer.toneMappingExposure = 1.25; } else { cam.fov = innerWidth < innerHeight ? 78 : 62; cam.updateProjectionMatrix(); $('hud').hidden = false; } },
  async nightRun() { await G.stage(1); const N = G.nite; await N.startRun(); renderer.compile(scene, cam); await G.fade(0); const r = await N.goRun(); await G.fade(1); N.endRun(); await G.stage(0); return r; },
  async nightRoof(v, others) { await G.stage(1); const N = G.nite; N.startRoof(v, others); W.makeEnv(renderer, 300, 1.6, 899); renderer.compile(scene, cam); A.wind(1); return N; },
  async nightRoofEnd() { const r = G.nite.endRoof(); A.wind(0); await G.stage(0); return r; },
  async part3(go) {
    if (go) window.RS?.ev('j3');
    G.hero = 'מאיה'; A.inPerson(1); $('bmaya').textContent = 'רמז'; ch3 = makeChapter4(G); later.rushHome = 1; await Promise.all([G.loadTower(), G.loadCast(), A.loadVoices('eve')]); $('cinep').classList.remove('on'); W.setMode('room'); W.free(W.street); W.free(W.deep); A.indoors(1); A.under(); A.echo(0); grade.uniforms.day.value = 1; W.man.hide(); scene.add(W.man.p); $('hud').hidden = false; playing = true; G.loadHome().catch(() => { }); if (go) return ch3.arrive(); await ch3.resume(); $('fade').style.opacity = 0;
  },
  async next() { await G.enterHall(); await ch2.arrive(); },
  // סיור עם פנס: הלוך ושוב לאורך האולם
  patrol(retry) {
    const m = W.man, go = z => m.walk(z > 250 ? .6 : -.6, z, (side.Q.z === 7 ? 1.1 : 1.35) * Math.max(.7, 1 - (G.busts || 0) * .1), async () => { await wait(900); if (S.s === 15 && patrolOn) go(z > 250 ? 226 : 283); }); patrolOn = true; spotted = 0; W.empty(true); W.lights(.12);
    m.show(0, retry ? Math.min(284, Math.max(270, P.z + 24)) : 284, Math.PI, 'Walk', W.H); W.beam.visible = W.beamDot.visible = true; go(226);
  },
  endPatrol() { patrolOn = false; W.man.hide(); W.beam.visible = W.beamDot.visible = false; },
  async spottedNow() {
    lock++; patrolOn = false; W.man.stop(); sfx.sting(); focus = W.man.p; await wait(800); await G.say('האיש עם הכובע', 'תפסיק לברוח. גם הוא ברח, ותראה כמה זמן זה לקח.', W.man.p);
    await G.fade(1); await G.lines(['האור מצא אותך.', G.cp ? 'זיקו מושך אותך חזרה למחבוא האחרון.' : 'עוד פעם.']); focus = null; Object.assign(P, { x: G.cp ? G.cp.x : 0, z: G.cp ? G.cp.z : 219.5, yaw: Math.PI, pitch: 0 }); G.busts = (G.busts || 0) + 1; G.patrol(1); await G.fade(0); lock--;
  },
  // איפה האיש עם הכובע, ומה מצב הרחוב, לפי השלב
  setup() {
    if (S.s >= LAST) return;
    const m = W.man; if (S.s >= 6 || S.s < 5) W.power(true); if (S.s === 5) W.power(false);
    W.shutKiosk(!!S.told && S.s >= 8); const w = story.WATCH[S.s];
    if (S.s === 7) { S.alarm = 0; m.show(-7, 15, -Math.PI / 2, 'Idle'); } else if (w) { if (manGone !== S.s) m.show(w[0], w[1], w[2], S.s === 4 ? 'Texting' : 'Lean on wall'); } else if (S.s !== 5) m.hide();
  },
  alarm() { // הולך לקטנוע, מחפש, וחוזר לדלת
    const m = W.man; m.walk(-3.2, 18.6, 1.55, () => m.walk(.7, 21.6, 1.55, async () => { await wait(9000); if (S.s !== 7 || !S.alarm) return; S.alarm = 0; m.walk(-3.2, 18.6, 1.3, () => m.walk(-7, 15, 1.3, () => { m.p.rotation.y = -Math.PI / 2; })); }));
  },
  quiet() { S.alarm = 0; W.scooterFlash.material.opacity = 0; },
  chasing: () => chase, hold(v) { hold = v; }, endChase() { chase = false; W.man.hide(); },
  chase(sp) { chase = true; sp *= Math.max(.55, 1 - (G.late || 0) * .18); const m = W.man; m.show(-2.2, 22.5, Math.PI, 'Walk', 0); m.walk(-6, 12, sp, () => m.walk(-6.5, .4, sp, () => G.caught())); },
  async caught() {
    if (hold) return; const at7 = S.s === 7; G.late = (G.late || 0) + 1; chase = false; closeCard?.(); lock++; W.man.stop(); sfx.sting(); focus = W.man.p; await wait(900);
    await G.say('האיש עם הכובע', at7 ? 'נועם. גדלת.' : 'יש לך את הידיים שלו.', W.man.p); await G.fade(1);
    await G.lines([at7 ? 'הוא ראה אותך.' : 'יד על הכתף.', 'עוד פעם.']); focus = null; Object.assign(P, at7 ? { x: 3.5, z: 7, yaw: 1.2, pitch: 0 } : { x: -6.2, z: -6, yaw: Math.PI, pitch: 0 }); G.setup(); await G.fade(0); lock--;
  },
  tween(ms, f) { return new Promise(r => { const t0 = performance.now(), go = () => { const t = Math.min(1, (performance.now() - t0) / ms); f(t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2); t < 1 ? setTimeout(go, 16) : r(); }; go(); }); },
  async fade(v) { $('fade').style.opacity = v; await wait(1050); },
  async lines(arr) { const e = $('cinep'); $('skip').hidden = arr.length < 2; $('skip').textContent = touch ? 'נגיעה כדי להמשיך' : 'לחיצה כדי להמשיך'; for (const t of arr) { e.textContent = t; e.classList.add('on'); await Promise.race([wait(2400), new Promise(r => skip = r)]); e.classList.remove('on'); await wait(420); } skip = null; $('skip').hidden = true; },
  enterLift() { W.setMode('lift'); W.floor('0'); W.shaft.visible = true; W.shaft.position.y = 1.4; W.gate.position.x = 0; W.makeEnv(renderer, 0, 1.6, 300); Object.assign(P, { x: 0, z: 300.45, yaw: 0, pitch: 0 }); A.indoors(1); },
  liftOn() { liftMoving = true; A.lift(1); let f = 0; const iv = setInterval(() => { if (G.arrived) return clearInterval(iv); if (halted) return; f = Math.max(-12, f - 1); W.floor(String(f)); }, 1700); },
  liftHalt(v) { halted = v; liftMoving = !v; A.lift(v ? 0 : 1); W.liftDark(v); if (v) { W.floor('7-'.split('').reverse().join('')); shake = 1.6; } },
  async liftArrive() { G.arrived = 1; W.setMode('deep'); W.gate.visible = W.shaft.visible = false; W.makeEnv(renderer, 0, 2.2, 292); W.gate.visible = W.shaft.visible = true; A.lift(0); liftMoving = false; A.under(); W.floor('-13'); shake = .5; await G.tween(2200, t => { W.shaft.position.y = 1.4 + 4.4 * t; }); W.shaft.visible = false; await G.tween(900, t => { W.gate.position.x = 1.75 * t; }); W.gate.visible = false; },
  end(txt, sum) { const more = !ch3, more2 = S.s >= CH3 && S.s < CH4; window.RS?.ev('w' + (more ? 1 : more2 ? 2 : 3)); try { if (more) localStorage.setItem(KEY, JSON.stringify({ ...S, s: CH3, clues: [], day: {} })); else if (more2) localStorage.setItem(KEY, JSON.stringify({ ...S, s: CH4, eve: {}, clues: S.clues.filter(c => ['letters', 'watch', 'mark'].includes(c[0])) })); else localStorage.removeItem(KEY); } catch { } $('hud').hidden = true; const t = $('title'); t.hidden = false; t.style.zIndex = 9; t.querySelector('p').textContent = txt; $('sum').innerHTML = sum ? `<h3>${sum.rank}</h3><ul>${sum.items.map(([ok, a, b]) => `<li class="${ok ? 'ok' : ''}"><b>${a}</b>${b ? `<span>${b}</span>` : ''}</li>`).join('')}</ul>` : ''; $('sum').hidden = !sum; if (sum) sfx.win(1); $('ch2').hidden = true; $('fresh').hidden = true; $('ch3').hidden = $('chs').hidden = true; $('ch4').hidden = true; const mx = more ? CH3 : more2 ? CH4 : 0; if (opt.max < mx) { opt.max = mx; saveOpt(); } $('start').textContent = more ? 'להמשיך לחלק 2' : more2 ? 'להמשיך לחלק 3' : 'חזרה להתחלה'; $('start').onclick = () => location.reload(); $('fade').style.opacity = 0; ended = true; },
};
let advance = null, pick = null, closeCard = null, padKey = null, skip = null, hintI = 0;
let closeT = 0;
function open() { clearTimeout(closeT); $('line').hidden = false; if ($('talk').hidden) { lock++; keysOff(); $('talk').hidden = false; $('hud').hidden = true; if (document.pointerLockElement) document.exitPointerLock(); } }
// הסגירה מושהית רגע, כדי ששורה שבאה מיד אחריה לא תהבהב
function close() { closeT = setTimeout(() => { $('talk').hidden = true; for (const q of [...Object.values(W.people), ...Object.values(W.folk), ...Object.values(W.room?.people || {})]) q.userData.engaged = false; focus = null; lock--; if (playing && !ended) $('hud').hidden = false; }, 60); }
const story = makeStory(G); let side = G.side = makeSide(G);

async function run(pt) { if (!free()) return; keysOff(); lock++; $('act').hidden = true; nearPt = null; try { await pt.do(); } finally { lock--; save(); } }

/* ---------- קלט ---------- */
function keysOff() { for (const k in keys) keys[k] = 0; joy.id = null; joy.x = joy.y = 0; $('joy').hidden = true; look.id = null; }
const c = $('c');
c.addEventListener('pointerdown', e => {
  if (!free()) return;
  if (e.pointerType === 'mouse') { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; try { const r = c.requestPointerLock?.(); r?.catch?.(() => { }); } catch { } return; }
  if (e.clientX < innerWidth * .45 && joy.id === null) { joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; const j = $('joy'); j.hidden = false; j.style.left = e.clientX + 'px'; j.style.top = e.clientY + 'px'; j.firstElementChild.style.transform = ''; $('joyhint').hidden = true; }
  else if (look.id === null) { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; }
});
const turn = (dx, dy, k) => { P.yaw -= dx * k * opt.sens; P.pitch = Math.max(-1.2, Math.min(1.2, P.pitch - dy * k * opt.sens)); };
addEventListener('pointermove', e => {
  if (!free()) return;
  if (document.pointerLockElement === c) return turn(e.movementX, e.movementY, .0022);
  if (e.pointerId === joy.id) { let x = (e.clientX - joy.ox) / 50, y = (e.clientY - joy.oy) / 50; const l = Math.hypot(x, y); joy.far = l > 1.15; if (l > 1) { x /= l; y /= l; } joy.x = x; joy.y = y; $('joy').classList.toggle('run', joy.run > .3); $('joy').firstElementChild.style.transform = `translate(${x * 44}px,${y * 44}px)`; }
  else if (e.pointerId === look.id) { turn(e.clientX - look.x, e.clientY - look.y, .0052); look.x = e.clientX; look.y = e.clientY; }
});
const up = e => { if (e.pointerId === joy.id) { joy.id = null; joy.x = joy.y = 0; $('joy').hidden = true; } if (e.pointerId === look.id) look.id = null; };
addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('blur', keysOff);
addEventListener('keydown', e => {
  if (!$('brake').hidden && /Space|Enter|KeyE/.test(e.code)) { e.preventDefault(); if (!e.repeat) G.brakeTap?.(); return; }
  if (e.repeat) return; const k = e.code;
  if (padKey && /^(Digit|Numpad)\d$/.test(k)) return padKey(k.slice(-1)); if (padKey && k === 'Backspace') return padKey('⌫');
  if (closeCard) { if (k === 'Escape' || (k === 'Enter' && !padKey)) { e.preventDefault(); closeCard(); } return; }
  if (pick && /^Digit[1-4]$/.test(k)) return pick(+k.slice(-1) - 1);
  if (advance && /^(Space|Enter|KeyE)$/.test(k)) { e.preventDefault(); return advance(); }
  if (skip && k === 'Space') return skip();
  if (free()) { keys[k] = 1; if ((k === 'KeyE' || k === 'Enter') && nearPt) { e.preventDefault(); run(nearPt); } }
});
addEventListener('keyup', e => { keys[e.code] = 0; });
$('talk').addEventListener('click', e => { if (!e.target.closest('#opts') && advance) advance(); });
$('cclose').onclick = () => closeCard?.(); $('act').onclick = () => nearPt && run(nearPt);
addEventListener('pointerdown', () => skip?.());

$('bbag').onclick = async () => {
  if (!free()) return; $('bbag').classList.remove('new'); sfx.paper();
  const p = G.card('<h2>התיק</h2><ul></ul>'), ul = $('cbody').querySelector('ul'), add = (t, h) => { const li = document.createElement('li'); li.textContent = t; if (h) { li.style.cursor = 'pointer'; li.append(' (לחץ לצפייה)'); li.onclick = () => { $('cbody').innerHTML = h; }; } ul.append(li); };
  const T = ch3 ? [] : side.list(); if (T.length) { ul.insertAdjacentHTML('beforebegin', '<h3>משימות צד</h3>'); const u2 = document.createElement('ul'); T.forEach(([t, d]) => { const li = document.createElement('li'); li.textContent = (d ? 'בוצע: ' : '') + t; if (d) li.style.opacity = .55; u2.append(li); }); ul.before(u2); ul.insertAdjacentHTML('beforebegin', '<h3>ראיות</h3>'); }
  if (S.s < 6) add('חבילה סגורה. כתוב עליה: נועם, הגפן 13.');
  S.clues.forEach(([k, t]) => add(t, { note: story.NOTE, photo: story.PHOTO, tag: ch2?.TAG, tower: ch2?.CARD, shots: ch3?.SHOTS }[k])); if (S.tapes.length) { const h = document.createElement('h3'); h.textContent = `הקלטות של אבא: ${S.tapes.length} מתוך 5`; ul.after(h); const u3 = document.createElement('ul'); [...S.tapes].sort().forEach(n => { const li = document.createElement('li'); li.textContent = `${TAPES[n][0]}. ${TAPES[n][1]}`; u3.append(li); }); h.after(u3); } await p;
};
$('bmaya').onclick = async () => {
  if (!free()) return; $('bmaya').classList.remove('new'); sfx.msg(); const h = story.hints[S.s] || ch2?.hints[S.s] || ch3?.hints[S.s] || ['נועם? איפה אתה? אין לך קליטה.']; const n = Math.min(hintI + 1, h.length); hintI = n % h.length === 0 ? h.length - 1 : n;
  const p = G.card(S.s >= CH3 ? '<h2>מה עכשיו?</h2><div class="chat"></div>' : '<h2>רמז ממאיה, אחותך</h2><div class="chat"><p class="n">יש לך רעיון?</p></div>'), ch = $('cbody').querySelector('.chat'); h.slice(0, n).forEach(t => { const m = document.createElement('p'); m.className = 'm'; m.textContent = t; ch.append(m); }); if (n < h.length) { const m = document.createElement('p'); m.textContent = S.s >= CH3 ? 'לרמז נוסף, לחיצה נוספת על הכפתור.' : 'לרמז נוסף, לחיצה נוספת על הכפתור.'; m.style.color = 'var(--dim)'; ch.append(m); } await p;
};
$('bset').onclick = async () => {
  if (!free()) return; const p = G.card('<h2>הגדרות</h2><label class="row">עוצמת קול<input id="ovol" type="range" min="0" max="1" step=".05"></label><label class="row">דיבור<input id="ovo" type="range" min="0" max="1" step=".1"></label><div class="row">גרפיקה<span class="seg" id="ogfx"><button>חסכוני</button><button>רגיל</button><button>גבוה</button></span></div><label class="row">רגישות מבט<input id="osen" type="range" min=".4" max="2" step=".1"></label><details class="more"><summary>עוד צלילים</summary><label class="row">גשם<input id="orain" type="range" min="0" max="1.5" step=".1"></label><label class="row">מוזיקת רקע<input id="omusic" type="range" min="0" max="1.5" step=".1"></label><label class="row">צעדים<input id="osteps" type="range" min="0" max="1.5" step=".1"></label></details><div class="row">התחלה מחדש<button id="orst">לאפס</button></div>' + (touch ? '' : '<p>WASD לתנועה, עכבר למבט, E לפעולה.</p>'));
  { const B = [...$('ogfx').children], show = () => B.forEach((b, i) => b.classList.toggle('on', i === opt.gfx)); B.forEach((b, i) => b.onclick = () => { opt.man = 1; gfx(i); show(); }); show(); } for (const k of ['rain', 'music', 'steps']) { const e = $('o' + k); e.value = opt[k]; e.oninput = () => A.layer(k, opt[k] = +e.value); } $('ovol').value = opt.vol; $('ovo').value = opt.voice; $('ovo').oninput = e => A.setVoice(opt.voice = +e.target.value); $('osen').value = opt.sens; $('ovol').oninput = e => A.setVolume(opt.vol = +e.target.value); $('osen').oninput = e => opt.sens = +e.target.value; let sure = 0; $('orst').onclick = e => { if (!sure++) { e.target.textContent = 'בטוח? לחץ שוב'; return; } try { localStorage.removeItem(KEY); } catch { } location.reload(); };
  await p; saveOpt();
};

const saveOpt = () => { try { localStorage.setItem(KEY + '-o', JSON.stringify(opt)); } catch { } };

/* ---------- הדרכה ראשונה: מבט, הליכה, פעולה ---------- */
let tut = null;
function startTut() { if (opt.tut) return; tut = { k: 'look', yaw: P.yaw, x: P.x, z: P.z, t: 0 }; showTut(); }
function showTut() {
  const e = $('tut'), T = { look: touch ? 'גרירה כאן כדי להסתכל מסביב' : 'להזיז את העכבר כדי להסתכל', walk: touch ? 'גרירה כאן כדי ללכת. עד הסוף, ורצים' : 'WASD כדי ללכת, Shift כדי לרוץ', act: touch ? 'כשמופיע כפתור כתום, נוגעים בו' : 'כשמופיע כפתור כתום, לוחצים E' }; if (!tut) { e.classList.remove('on'); setTimeout(() => { if (!tut) e.hidden = true; }, 450); return; }
  e.hidden = false; e.className = tut.k; e.innerHTML = `${tut.k === 'act' ? '' : '<i></i>'}<b>${T[tut.k]}</b>`; $('joyhint').hidden = tut.k !== 'walk' || !touch;
}
function tickTut(dt) {
  if (!tut) return; if (!free()) { $('tut').classList.remove('on'); return; } $('tut').classList.add('on'); tut.t += dt; let d = P.yaw - tut.yaw; d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d)));
  if (tut.k === 'look' && d > .45) { sfx.good(); tut = { k: 'walk', x: P.x, z: P.z, t: 0 }; showTut(); } else if (tut.k === 'walk' && Math.hypot(P.x - tut.x, P.z - tut.z) > 2) { sfx.good(); tut = { k: 'act', t: 0 }; showTut(); } else if (tut.k === 'act' && (tut.t > 5 || nearPt)) { tut = null; opt.tut = 1; saveOpt(); showTut(); }
}

/* ---------- סימון היעד: בנגיעה במשימה, או אחרי חצי דקה בלי התקדמות ---------- */
// משימה חדשה: קודם בגדול במרכז, ואז עפה לפינה
const found = k => S.clues.some(c => c[0] === k), letterLeft = () => LETTER.filter(l => !found(l[0])).length;
const letterHTML = short => `<ul class="ltr">${LETTER.map(l => `<li class="${found(l[0]) ? 'ok' : ''}">${short && found(l[0]) ? '' : `<q>${l[1]}</q>`}${found(l[0]) ? `<span>${l[2]}</span>` : ''}</li>`).join('')}</ul>`;
// הודעות קצרות ("נוסף לתיק"): אחת בכל פעם, מתחת למשימה שבפינה, ואף פעם לא יחד עם כרטיס המשימה
const says = []; let saying = false, goalB = 84, goalL = 0;
const place = () => { const q = $('goal').getBoundingClientRect(); goalL = q.left - 30; goalB = Math.max(84, q.bottom + 12); $('toast').style.top = goalB + 'px'; };
async function pump() { if (saying) return; saying = true; const e = $('toast'); while (says.length) { while (!$('task').hidden) await wait(80); e.textContent = says.shift(); place(); e.classList.add('on'); await wait(says.length ? 1500 : 2100); e.classList.remove('on'); await wait(420); } saying = false; }
let news = null, newsT = 0, taskX = '';
function tickNews(dt) {
  const e = $('task'); if (!e.hidden) { newsT -= dt; if (newsT < .55 && !e.classList.contains('fly')) { const g = $('goal').getBoundingClientRect(), m = e.getBoundingClientRect(); e.style.setProperty('--x', g.left + g.width / 2 - m.left - m.width / 2 + 'px'); e.style.setProperty('--y', g.top + g.height / 2 - m.top - m.height / 2 + 'px'); e.classList.add('fly'); } if (newsT < 0 || !free()) { e.hidden = true; $('goal').classList.remove('wait', 'pop'); void $('goal').offsetWidth; $('goal').classList.add('pop'); } }
  else if (news && !saying && free() && $('win').hidden) { e.innerHTML = '<small>משימה חדשה</small><b></b>'; e.lastChild.textContent = news; if (S.s === 8 || taskX) e.insertAdjacentHTML('beforeend', taskX || letterHTML()); news = null; e.className = ''; e.hidden = false; newsT = S.s === 8 ? 6 : 3; $('goal').classList.add('wait'); }
}
// סימון יעד יש רק בתחילת הדרך (עד התמונה של סבו) ובמשימה הראשונה במחתרת. אחר כך מוצאים לבד
const guided = () => S.s < 6 || S.s === 11;
let idle = 0, seek = 0; const MV = new THREE.Vector3();
function goalPos() {
  const s = S.s, W3 = [-8.9, 1.5, -.8], SB = [6.8, 1.7, 15.9], RF = [11.3, 1.7, 8.3], Y = W.H + 1.5, has = k => S.clues.some(c => c[0] === k); if (ch3) return ch3.target?.(); if (W.mode === 'hall') return { 11: [5.2, Y, 270], 12: [-5.9, Y, 279.6], 13: [-5.9, Y, 263.6], 14: [0, Y, 217.5], 15: [8.9, Y, 273.5] }[s]; if (W.mode !== 'street') return;
  if (s === 7) return S.alarm ? [-7.8, 1.5, 15.9] : null; if (s === 8) return !letterLeft() ? W3 : [['house', W3], ['clock', [6.3, 3.6, -21.2]], ['neon', [6.7, 5.6, -7.3]]].filter(q => !has(q[0])).map(q => q[1]).sort((a, b) => Math.hypot(a[0] - P.x, a[2] - P.z) - Math.hypot(b[0] - P.x, b[2] - P.z))[0]; return { 0: W3, 1: SB, 2: RF, 3: SB, 4: RF, 5: [12, 1.6, -2.75], 6: SB, 9: W3 }[s];
}
$('goal').onclick = () => { if (!free()) return; if (!guided()) return G.toast('מכאן מוצאים לבד. נתקעת? יש רמז'); if (goalPos()) { seek = 12; sfx.tap(); } else G.toast('כאן צריך לחשוב. אפשר לבקש רמז'); };
function tickMark(dt) {
  const e = $('mark'), q = free() && guided() && goalPos(); if (free()) { idle += dt; seek = Math.max(0, seek - dt); } const d = q ? Math.hypot(q[0] - P.x, q[2] - P.z) : 0, on = q && $('task').hidden && d > 3.4 && (seek > 0 || idle > 32); if (!on) { e.hidden = true; return; }
  MV.set(q[0], q[1] + .5, q[2]).project(cam); const w = innerWidth, h = innerHeight, back = MV.z > 1; let x = MV.x, y = MV.y; if (back) { x = -x; y = -.2; } const out = back || Math.abs(x) > .86 || Math.abs(y) > .62; if (back && Math.abs(x) < .86) x = x < 0 ? -.86 : .86; x = Math.max(-.86, Math.min(.86, x)); y = Math.max(-.45, Math.min(.62, y));
  e.hidden = false; e.style.transform = `translate(${(x + 1) / 2 * w}px,${Math.max(saying ? goalB + 74 : (x + 1) / 2 * w > goalL ? goalB + 14 : 0, (1 - y) / 2 * h)}px)`; e.className = out ? (x < 0 ? 'l' : 'r') : ''; const m = Math.round(d) + ' מ׳'; if (e.lastChild.textContent !== m) e.lastChild.textContent = m;
}

/* ---------- תנועה והתנגשות ---------- */
function hit(x, z) {
  if (W.mode === 'room') return W.room.hit(x, z); const r = .32;
  if (W.mode === 'hall') { const lz = z - 300, gap = [-26.5, -43.5, -60.5].some(g => Math.abs(lz - g) < .62); if (lz > -10.6 || lz < -82.9) return true; const f = Object.values(W.folk).some(p => p !== W.folk.alma && p.visible && Math.hypot(p.position.x - x, p.position.z - z) < .75); return f || Math.abs(x) > (gap ? 8.3 : 5.55); }
  if (W.mode !== 'street') { const lz = z - 300; if (lz > -1.35) return Math.abs(x) > .75 || lz > .8 || (S.s < LAST && lz < -.75); return Math.abs(x) > 4.1 || lz < -6.75; }
  for (const s of W.solids) if (x > s.x0 - r && x < s.x1 + r && z > s.z0 - r && z < s.z1 + r) return true; return x < -8.7;
}
const F = new THREE.Vector3(), D = new THREE.Vector3(), clock = new THREE.Clock(); let time = 0, lastT = 0, spd = 3.6; const my0 = z => z < .5; // רצים קדימה או הצידה, לא אחורה

function step(dt) { if (focus?.userData?.voiced) focus.userData.level = A.level(), focus.userData.vt = A.at();
  time += dt; if (W.mode === 'ride') { ride.step(dt); return; }
  if (free()) {
    let mx = joy.x + ((keys.KeyD || keys.ArrowRight) ? 1 : 0) - ((keys.KeyA || keys.ArrowLeft) ? 1 : 0), mz = joy.y + ((keys.KeyS || keys.ArrowDown) ? 1 : 0) - ((keys.KeyW || keys.ArrowUp) ? 1 : 0); const l = Math.hypot(mx, mz);
    if (l > .08) { if (l > 1) { mx /= l; mz /= l; } joy.run = joy.id !== null && joy.far && l > .95 && my0(mz) ? (joy.run || 0) + dt : 0; spd += ((keys.ShiftLeft || joy.run > .3 ? 5.4 : 3.6) - spd) * Math.min(1, dt * 5); const v = spd * dt, sn = Math.sin(P.yaw), cs = Math.cos(P.yaw), dx = (mx * cs + mz * sn) * v, dz = (mz * cs - mx * sn) * v; const ox = P.x, oz = P.z; if (!hit(P.x + dx, P.z)) P.x += dx; if (!hit(P.x, P.z + dz)) P.z += dz; const m = Math.hypot(P.x - ox, P.z - oz); P.bob += m * 2.1; P.dist += m; if (P.dist > 1.5) { P.dist = 0; sfx.step(W.mode === 'street' && !ch3 && P.x < 8.2); } }
  }
  tickNews(dt); if ($('task').hidden) tickTut(dt); else $('tut').classList.remove('on'); tickMark(dt);
  if (focus) { headPos(focus, F); const ty = Math.atan2(P.x - F.x, P.z - F.z), tp = Math.atan2(F.y - cam.position.y, Math.hypot(F.x - P.x, F.z - P.z)) - (innerWidth < innerHeight ? .13 : .07); let d = (ty - P.yaw) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; const k = 1 - Math.exp(-dt * 5); P.yaw += d * k; P.pitch += (tp - P.pitch) * k; }
  const wantFov = (innerWidth < innerHeight ? 78 : 62) - (focus ? (innerWidth < innerHeight ? 40 : 28) : 0); if (Math.abs(cam.fov - wantFov) > .05) { cam.fov += (wantFov - cam.fov) * (1 - Math.exp(-dt * 4)); cam.updateProjectionMatrix(); }
  if (liftMoving) { shake = .35; W.shaftTex.offset.y -= dt * 1.1; } else shake *= Math.exp(-dt * 3);
  const ground = W.mode === 'hall' ? W.H : W.mode === 'street' && (Math.abs(P.x) > 4.95) ? .16 : 0; P.gy = (P.gy ?? 0) + (ground - (P.gy ?? 0)) * Math.min(1, dt * 10);
  if (playing) { cam.position.set(P.x + Math.cos(P.bob * .5) * .012, 1.68 + P.gy + Math.sin(P.bob) * .03 + Math.sin(time * 41) * shake * .012, P.z); cam.rotation.set(P.pitch, P.yaw, Math.sin(time * 33) * shake * .003); }
  else if (!ended) { cam.position.set(Math.sin(time * .1) * 1.2, 1.75, 19 + Math.sin(time * .07) * 2); cam.rotation.set(.05, Math.sin(time * .09) * .16, 0); }
  if (W.mode === 'street' && playing && !ch3) side.tickCat(P, dt); ch3?.tick(dt); if (cityV && W.tower) { if (cityV < 0) cityY = cityY > 13 ? -8 : cityY + dt * 26; else cityY -= dt * (4 + Math.min(10, 14 - cityY)) * .55; W.tower.cab.position.y = Math.max(-9, cityY); } if (W.room) { W.room.tick(dt); for (const p of Object.values(W.room.people)) if (p.visible) animate(p, dt, cam, p.position.distanceTo(cam.position) < 7); } W.tick.forEach(f => f(time, dt, cam)); if (W.mode === 'street') {
    for (const p of Object.values(W.people)) if (p.visible) animate(p, dt, cam, p.position.distanceTo(cam.position) < 7);
    const m = W.man; m.update(dt, cam, !!lock && !(chase && padKey)); if (S.alarm) { tAlarm -= dt; if (tAlarm < 0) { tAlarm = .75; sfx.alarm(); } W.scooterFlash.material.opacity = Math.sin(time * 9) > 0 ? .9 : .1; } else W.scooterFlash.material.opacity = 0;
    if (m.visible && playing) {
      const d = m.dist(P.x, P.z);
      if (story.WATCH[S.s] && d < 9 && free()) { manGone = S.s; m.hide(); sfx.clunk(); G.toast('הוא נעלם'); }
      if (S.s === 7 && free() && d < 3.1) G.caught();
      if (chase || S.s === 7) { tHeart -= dt; const v = Math.max(0, 1 - d / 20); if (tHeart < 0 && v > .08) { tHeart = 1.15 - v * .55; sfx.heart(v); if (chase && !lock || padKey) sfx.far(v); } }
    }
    if (free() && S.s > 0 && S.s < 7 && !S.booth) { tPhone -= dt; const v = 1 - Math.hypot(P.x + 7.4, P.z - 4.5) / 24; if (tPhone < 0 && v > 0) { tPhone = 2.6; sfx.phone(v); } }
  }
  if (W.mode === 'hall') {
    W.follow(cam); for (const p of Object.values(W.folk)) if (p.position.distanceTo(cam.position) < 24) animate(p, dt, cam, p.position.distanceTo(cam.position) < 7);
    const m = W.man; m.update(dt, cam, !!lock);
    if (patrolOn && free()) {
      const dx = P.x - m.p.position.x, dz = P.z - m.p.position.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, dz) - m.p.rotation.y, facing = Math.cos(a), hidden = Math.abs(P.x) > 6.7; if (hidden && (!G.cp || P.z > G.cp.z + 1)) { if (!G.cp || P.z > G.cp.z + 6) G.toast('מחבוא. מפה ממשיכים'); G.cp = { x: P.x, z: P.z }; }
      const sees = !hidden && ((d < 14 && facing > .9) || d < 2.2); spotted = Math.max(0, Math.min(1, spotted + (sees ? dt * (d < 7 ? 2.2 : 1.25) : -dt * 1.4)));
      $('vig').style.boxShadow = spotted > .05 ? `inset 0 0 ${120 * spotted}px ${40 * spotted}px rgba(255,235,190,${spotted * .5})` : ''; if (spotted >= 1) { spotted = 0; $('vig').style.boxShadow = ''; G.spottedNow(); }
      tHeart -= dt; const v = Math.max(0, 1 - d / 26); if (tHeart < 0 && v > .05) { tHeart = 1.1 - v * .5; sfx.heart(v); sfx.far(v * .9); }
    }
  }
  // נקודת העניין הקרובה ביותר למרכז המבט
  let best = null, bs = .72; if (free() && (S.s < LAST || W.mode === 'hall' || ch3)) { cam.getWorldDirection(D); for (const q of W.mode === 'hall' ? [...ch2.points, ...side.hallPoints] : ch3 ? ch3.points : [...story.points, ...side.points]) { if (!q.on()) continue; F.set(...(typeof q.p === 'function' ? q.p() : q.p)).sub(cam.position); const d = Math.hypot(F.x, F.z); if (d > q.r) continue; const a = F.normalize().dot(D) + (q.r - d) * .01; if (a > bs) { bs = a; best = q; } } if (!best && !ch3 && W.mode === 'street' && story.anywhere.on()) best = story.anywhere; A.buzz(W.mode === 'street' && !ch3 ? Math.max(0, 1 - Math.hypot(P.x - 6.7, P.z + 7.3) / 9) : 0); }
  if (best !== nearPt) { nearPt = best; const b = $('act'); b.hidden = !best; if (best) { b.textContent = best.l; if (!touch) { const k = document.createElement('kbd'); k.textContent = 'E'; b.append(k); } } }
  if (free() && S.s === LAST && P.z < 294.2) { S.s = LAST + 1; story.finale(); }
}
let dofAmt = 0;
const draw = () => {
  const want = !playing && !ended ? .35 : focus ? 1 : 0; dofAmt += (want - dofAmt) * (want > dofAmt ? .07 : .2); dof.enabled = dofAmt > .02 && opt.gfx > 1;
  if (dof.enabled) { const u = dof.material.uniforms; u.amt.value = dofAmt; u.asp.value = cam.aspect; u.tDepth.value = comp.renderTarget2.depthTexture; if (focus) { headPos(focus, F); u.focus.value = F.distanceTo(cam.position); } else if (!playing) u.focus.value = 9; }
  grade.material.uniforms.t.value = time % 7; grade.material.uniforms.warm.value = W.mode === 'street' ? 0 : 1; comp.render();
};
// התאמה למכשיר חלש: רק כשרוב התמונות איטיות לאורך זמן, ולא בגלל עצירה רגעית. מי שבחר איכות בעצמו נשאר איתה
const laps = []; let strikes = 0;
function pace(raw) {
  if (!playing || $('fade').style.opacity !== '0') { laps.length = 0; return; } laps.push(raw); if (laps.length < 100) return; const med = laps.sort((a, b) => a - b)[50]; laps.length = 0; if (med < (cap ? .05 : .036)) { strikes = 0; return; } if (++strikes < 2) return; strikes = 0;
  if (opt.man) { if (ratio > 1) { ratio = Math.max(1, ratio * .85); size(); } } else if (opt.gfx > 0) gfx(opt.gfx - 1); else if (ratio > .7) { ratio = Math.max(.7, ratio * .88); size(); }
}
function loop(now = 0) {
  if (cap && now - lastT < 1000 / cap - 4) return void requestAnimationFrame(loop); lastT = now;
  const raw = clock.getDelta(); if (!document.hidden) { step(Math.min(raw, .05)); draw(); pace(raw); } if (!window.__stop) requestAnimationFrame(loop);
}
async function dayTime() { // מצב יום לחלק 2
  const im = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; }), [l, j, s, t] = await Promise.all([im('./light/day.webp'), fetch('./light/day.json').then(r => r.json()), im('./tex/day_sky.webp'), im('./tex/day_towers.webp')]);
  const tex = new THREE.Texture(l); tex.flipY = false; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true; assets.img.daysky = s; W.setDay({ tex, vtx: b64(j.base) }, s, t, renderer); renderer.toneMappingExposure = 1.2; bloom.strength = .16; if (opt.gfx < 2) bloom.enabled = false; grade.uniforms.day.value = 1; bloom.threshold = 1.6; renderer.shadowMap.needsUpdate = true; W.makeEnv(renderer, 0, 2.4, 6); scene.environmentIntensity = .7;
}
window.__g = { dayTime, get ch2() { return ch2; }, get spotted() { return spotted; }, begin, G, P, S, W, step, draw, cam, story, run, get nearPt() { return nearPt; }, set playing(v) { playing = v; } };

/* ---------- התחלה ---------- */
function restore() { if (S.s >= 9) { W.secret.visible = false; W.liftGlow.visible = true; } if (S.keyed) W.led.visible = true; if (S.s >= 7) W.killLamp(1, false); G.setup(); }
async function begin(fresh, two) {
  later.live = 1; window.RS?.play(); if (fresh) window.RS?.ev('j1'); A.setVolume(opt.vol); A.setVoice(opt.voice); A.start(); for (const k of ['rain', 'music', 'steps']) A.layer(k, opt[k]); A.loadLips(); const old = load(); if (two !== 2 && two !== 3 && !(old?.s >= CH3 && !fresh)) A.loadVoices('street').then(() => A.loadVoices('hall')); if (!fresh && old) { Object.assign(S, old); side = G.side = makeSide(G); if (S.s < CH3) restore(); } if (two === 3 || !fresh && !two && S.s >= CH4) { $('fade').style.opacity = 1; await wait(500); $('title').hidden = true; const go = two === 3 || S.s === CH4; if (go) { S.s = CH4; S.eve = {}; S.clues = [['letters', 'שלושה מכתבים: הדסה, מר לוי וריף מתנגדים להריסה.'], ['watch', 'השעון של נועם, מתנה מאבא. עוד לא הגיע אליו.'], ['mark', 'הקו מתחת לחתימה של אבא הוא סימן: "תבואו". מגדל הצפון, קומה 60.']]; } $('cinep').textContent = 'טוען את המגדל. בפעם הראשונה זה לוקח רגע'; $('cinep').classList.add('on'); try { const w = G.part3(go); await w; } catch (e) { console.error(e); G.toast('הטעינה נכשלה. לרענן ולנסות שוב'); } return; } if (two === true && S.s < CH2) { S.s = CH2; S.clues = S.clues.length ? S.clues : [['note', 'הפתק השלם של אבא.'], ['photo', 'תמונה: סבו ואבא בפתיחת הקיוסק.']]; }
  $('fade').style.opacity = 1; await wait(fresh ? 900 : 500); $('title').hidden = true; if (S.s >= CH3 || two === 2) { const go = two === 2 || S.s === CH3; if (go) S.clues = []; try { await G.part2(go); } catch (e) { console.error(e); G.toast('הטעינה נכשלה. לרענן ולנסות שוב'); } return; } if (S.s >= CH2) { $('hud').hidden = false; $('joyhint').hidden = !touch; playing = true; if (two) return G.next(); await G.enterHall(); G.goal(GOALS2[S.s]); if (S.s === 15) { Object.assign(P, { x: 0, z: 219.5, yaw: Math.PI }); G.patrol(1); } $('fade').style.opacity = 0; return; } loadStreet().then(loadFolk).catch(() => { later.p = later.s = null; }); if (fresh) await G.lines(story.intro);
  playing = true; $('hud').hidden = false; if (!touch) $('joyhint').hidden = true; G.goal(GOALS[S.s] || GOALS2[S.s]); G.setup(); $('fade').style.opacity = 0;
  if (S.s === 0) startTut();
}
later.ready = true; $('ch2').onclick = () => begin(false, true); $('ch3').onclick = () => begin(false, 2); $('ch4').onclick = () => begin(false, 3);
{ const got = Math.max(opt.max, load()?.s || 0), show = () => { $('chs').hidden = true; $('ch2').hidden = $('ch3').hidden = $('ch4').hidden = false; }; $('ch2').hidden = got < CH2; $('ch3').hidden = got < CH3; $('ch4').hidden = got < CH4; $('chs').hidden = got >= CH4; $('chs').onclick = show; } renderer.compile(scene, cam); const had = load(); $('start').textContent = had ? 'להמשיך' : 'להתחיל'; $('start').disabled = false; $('start').onclick = () => begin(!had); if (had) { $('fresh').hidden = false; $('fresh').onclick = () => begin(true); }
$('fade').style.opacity = 0; if (!window.__stop) requestAnimationFrame(loop);

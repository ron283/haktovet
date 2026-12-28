// כל הצלילים נוצרים בקוד, בלי קבצים
let ctx, master, noise, music, buzzG, liftG, underG, stepG, dull; const mix = { rain: 1, music: 1, steps: 1 };
// הפעלה וכיבוי של כל שכבה בנפרד, מההגדרות
export const layer = (k, v) => { mix[k] = v; if (!ctx) return; if (k === 'music') music.gain.value = .05 * v; if (k === 'steps') stepG.gain.value = v; };
export let volume = 0.8;

const g = (v, to = master) => { const n = ctx.createGain(); n.gain.value = v; n.connect(to); return n; };
const filt = (type, f, to, q = 1) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(to); return n; };
const loop = to => { const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.connect(to); s.start(); return s; };
const osc = (type, f, to) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); o.start(); return o; };

// רעש ורוד ורך, בלי תפר: הסוף נמס לתוך ההתחלה
// הגשם מנוגן בנגן המדיה של הטלפון ולא במנוע הצליל של המשחק, כדי שעומס גרפי לא יקטע אותו.
// שני נגנים מתחלפים: לקובץ יש כניסה ויציאה הדרגתיות של 3 שניות, והשני מתחיל כשהראשון דועך
const RAIN = .2; let rainOn = 0, rainV = 0, deck = null, dk = 0;
function rainStart() {
  if (deck) return; deck = [0, 1].map(() => { const a = new Audio(); a.volume = 0; return a; });
  const go = a => { try { a.currentTime = 0; } catch { } a.play().catch(() => { }); }; const direct = () => { for (const q of deck) q.src = './v/rain.mp3'; go(deck[dk]); };
  fetch('./v/rain.mp3').then(r => r.blob()).then(b => { const u = URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' })); let once = 0; for (const q of deck) { q.onerror = () => { if (!once++) direct(); }; q.src = u; } go(deck[0]); }).catch(direct);
  setInterval(() => {
    const want = document.hidden ? 0 : rainOn * RAIN * mix.rain * volume; rainV += (want - rainV) * .16; if (Math.abs(want - rainV) < .003) rainV = want; const a = deck[dk]; for (const q of deck) q.volume = Math.min(1, Math.max(0, rainV));
    if (!want && rainV < .004) { for (const q of deck) if (!q.paused) q.pause(); return; }
    if (!a.src) return; if (a.paused && want) { a.play().catch(() => { }); return; }
    if (a.duration && a.currentTime > a.duration - 3.05) { dk = 1 - dk; go(deck[dk]); }
  }, 120);
}
function soft(sec, drops) {
  const R = ctx.sampleRate, n = Math.floor(sec * R), x = Math.floor(R * 1.5), b = ctx.createBuffer(2, n, R);
  for (let c = 0; c < 2; c++) {
    const a = new Float32Array(n + x); let p0 = 0, p1 = 0, p2 = 0; for (let i = 0; i < a.length; i++) { const w = Math.random() * 2 - 1; p0 = .99765 * p0 + w * .099; p1 = .963 * p1 + w * .2965; p2 = .57 * p2 + w * 1.0527; a[i] = (p0 + p1 + p2 + w * .1848) * .1 * (drops ? .55 : 1); }
    const o = b.getChannelData(c); for (let i = 0; i < n; i++) o[i] = i < x ? a[i] * Math.sin(i / x * Math.PI / 2) + a[n + i] * Math.cos(i / x * Math.PI / 2) : a[i];
    for (let k = 0; k < drops * sec; k++) { const t0 = Math.floor(Math.random() * n), f = 900 + Math.random() ** 1.6 * 2600, v = .015 + Math.random() ** 5 * .16, d = R * (.004 + Math.random() * .014), l = Math.floor(d * 5); for (let i = 0; i < l; i++) o[(t0 + i) % n] += Math.sin(i / R * 6.283 * f * (1 + i / l * .25)) * v * Math.min(1, i / 24) * Math.exp(-i / d); }
  }
  return b;
}

export function start() {
  if (ctx) { ctx.resume(); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: .18 }); } catch { return; }
  master = ctx.createGain(); master.gain.value = volume; master.connect(ctx.destination);
  noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
  const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  stepG = g(mix.steps); dull = soft(2, 0);  rainOn = 1; rainStart();
  liftG = g(0); loop(filt('lowpass', 220, liftG)); osc('sawtooth', 47, filt('lowpass', 160, liftG));
  underG = g(0); { const u = ctx.createBufferSource(); u.buffer = soft(9, 0); u.loop = true; u.connect(filt('lowpass', 420, underG, .4)); u.start(); }
  music = g(0.05 * mix.music); pad(); vChain();
}
export const setVolume = v => { volume = v; if (master) master.gain.value = v; };
const ramp = (n, v, t = 1) => n && n.gain.setTargetAtTime(v, ctx.currentTime, t / 3);
export const buzz = () => { };
export const lift = v => ramp(liftG, v * 0.35, 1);
let windG = null; export const wind = v => { if (!ctx) return; if (!windG) { if (!v) return; windG = g(0); const a = filt('bandpass', 340, windG, .8), l = osc('sine', .13, g(150, a.frequency)); loop(a); } ramp(windG, v * .3, 1.5); };
let engG = null, engF, engA, engL; export const dozer = (v, r = .3) => { if (!ctx) return; if (!engG) { if (!v) return; engG = g(0); engF = filt('lowpass', 320, engG, 1.2); engA = ctx.createGain(); engA.gain.value = .6; engA.connect(engF); engL = [['sawtooth', 27], ['square', 40.5], ['sawtooth', 54.6]].map(([k, f]) => { const o = ctx.createOscillator(); o.type = k; o.frequency.value = f; o.connect(engA); o.start(); return [o, f]; }); const n = filt('bandpass', 180, engA, .6); loop(n); const l = ctx.createOscillator(), d = ctx.createGain(); l.type = 'square'; l.frequency.value = 13; d.gain.value = .32; l.connect(d); d.connect(engA.gain); l.start(); engL.push([l, 13]); } const t = ctx.currentTime; engG.gain.setTargetAtTime(v * .34, t, v ? .12 : .25); for (const [o, f] of engL) o.frequency.setTargetAtTime(f * (.8 + r * 1.1), t, .2); engF.frequency.setTargetAtTime(220 + r * 620, t, .2); };
export const under = () => { ramp(underG, .015, 3); rainOn = 0; };
export const day = () => { rainOn = 0; ramp(underG, 0, .5); const t = () => { if (ctx?.state === 'running' && Math.random() < .8) { const n = 2 + Math.floor(Math.random() * 4), f = 2600 + Math.random() * 1500; for (let i = 0; i < n; i++) ping(f * (1 + Math.random() * .16), .012, ctx.currentTime + i * .11, .09); } setTimeout(t, 1800 + Math.random() * 5200); }; t(); };
export const indoors = v => { rainOn = v ? 0 : 1; };

const chords = [[45, 52, 57, 60], [41, 48, 57, 60], [43, 50, 55, 62], [40, 47, 55, 59]];
let ci = 0;
function pad() {
  if (ctx.state === 'running') {
    const t = ctx.currentTime, f = filt('lowpass', 520, music);
    chords[ci++ % 4].forEach((m, i) => {
      const e = g(0, f); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.5, t + 3.5); e.gain.linearRampToValueAtTime(0, t + 10);
      for (const det of [-5, 6]) { const o = osc(i ? 'triangle' : 'sine', 440 * 2 ** ((m - 69) / 12), e); o.detune.value = det; o.stop(t + 10.2); }
    });
    if (ci % 2) [72, 71, 67].forEach((m, i) => ping(440 * 2 ** ((m - 69) / 12), .05, t + 2 + i * 1.1, 2.4));
  }
  setTimeout(pad, 8000);
}
function ping(f, v, t, len, type = 'sine') { const e = g(0); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v, t + .01); e.gain.exponentialRampToValueAtTime(.0001, t + len); const o = osc(type, f, e); o.stop(t + len + .05); }
function burst(type, f, v, len, q = 1) { const t = ctx.currentTime, e = g(0); e.gain.setValueAtTime(v, t); e.gain.exponentialRampToValueAtTime(.0001, t + len); const s = ctx.createBufferSource(); s.buffer = noise; s.connect(filt(type, f, e, q)); s.start(t, Math.random() * 2, len + .05); }

export const sfx = new Proxy({
  step(wet) { // עקב ואז כרית: חבטה עמומה ורכה, בלי רחש
    if (!stepG.gain.value) return; const t = ctx.currentTime + .005, l = .85 + Math.random() * .3, hit = (at, f, v, len) => { const e = g(0, stepG); e.gain.setValueAtTime(0, at); e.gain.linearRampToValueAtTime(v * l, at + .006); e.gain.exponentialRampToValueAtTime(.0001, at + len); const s = ctx.createBufferSource(); s.buffer = dull; s.connect(filt('lowpass', f * (.9 + Math.random() * .2), e, .3)); s.start(at, Math.random() * 1.2, len + .02); const o = ctx.createOscillator(), q = g(0, stepG); o.frequency.setValueAtTime(f * .34, at); o.frequency.exponentialRampToValueAtTime(f * .2, at + len); q.gain.setValueAtTime(0, at); q.gain.linearRampToValueAtTime(v * .3 * l, at + .006); q.gain.exponentialRampToValueAtTime(.0001, at + len); o.connect(q); o.start(at); o.stop(at + len + .02); };
    hit(t, 520, .5, .075); hit(t + .07, 380, .3, .09); if (wet && Math.random() < .35) ping(700 + Math.random() * 500, .006, t + .05, .04); },
  tap() { ping(620, .04, ctx.currentTime, .07, 'triangle'); },
  key() { ping(880, .07, ctx.currentTime, .1, 'square'); },
  bad() { const t = ctx.currentTime; ping(180, .12, t, .22, 'square'); ping(150, .12, t + .2, .3, 'square'); },
  good() { const t = ctx.currentTime;[523, 659, 784].forEach((f, i) => ping(f, .09, t + i * .12, .6)); },
  clue() { const t = ctx.currentTime; ping(587, .08, t, 1.2); ping(880, .06, t + .16, 1.6); },
  sting() { const t = ctx.currentTime;[110, 116.5, 164].forEach(f => ping(f, .16, t, 3, 'triangle')); burst('lowpass', 200, .4, 1.2); },
  win(big) { const t = ctx.currentTime + .02, R = big ? [392, 494, 587, 784, 988] : [523, 659, 784]; R.forEach((f, i) => { ping(f, big ? .1 : .07, t + i * .09, big ? 2.6 : 1.1, 'triangle'); ping(f * 2, .025, t + i * .09 + .02, 1.4); }); if (big) { [98, 147, 196, 247].forEach(f => ping(f, .1, t, 3.2, 'triangle')); ping(1568, .02, t + .55, 2.2); } },
  clunk() { burst('lowpass', 180, .9, .5); burst('bandpass', 1400, .2, .16, 4); },
  grind() { burst('bandpass', 300, .5, 2.2, 2); burst('lowpass', 120, .6, 2.4); },
  paper() { burst('highpass', 3000, .12, .3); },
  msg() { const t = ctx.currentTime; ping(988, .06, t, .15); ping(1319, .06, t + .1, .25); },
  bell() { const t = ctx.currentTime; ping(659, .16, t, 2.2); ping(523, .16, t + .7, 2.8); },
  alarm() { const t = ctx.currentTime; for (let k = 0; k < 4; k++) ping(k % 2 ? 1900 : 1400, .06, t + k * .16, .15, 'square'); },
  heart(v) { const t = ctx.currentTime; ping(58, .5 * v, t, .18); ping(50, .4 * v, t + .2, .22); },
  far(v) { burst('lowpass', 300, .25 * v, .1); },
  breath(pan, v) { const t = ctx.currentTime; for (const [at, f, l, k] of [[0, 900, .9, 1], [1.15, 620, 1.2, .8]]) { const e = g(0), p = ctx.createStereoPanner(); p.pan.value = pan; e.disconnect(); e.connect(p); p.connect(master); e.gain.setValueAtTime(0, t + at); e.gain.linearRampToValueAtTime(.34 * v * k, t + at + l * .4); e.gain.linearRampToValueAtTime(0, t + at + l); const s = ctx.createBufferSource(); s.buffer = noise; s.connect(filt('bandpass', f, e, 1.6)); s.start(t + at); s.stop(t + at + l + .05); } },
  whoosh() { burst('bandpass', 700, .5, .35, 1.2); burst('lowpass', 260, .3, .3); },
  crash() { burst('lowpass', 240, 1.1, .5); burst('bandpass', 1900, .35, .28, 3); burst('highpass', 3600, .12, .5); },
  horn() { const t = ctx.currentTime; for (const f of [392, 494]) { ping(f, .07, t, .34, 'sawtooth'); ping(f, .07, t + .4, .6, 'sawtooth'); } },
  screech() { burst('bandpass', 2300, .3, .55, 9); burst('bandpass', 1500, .22, .6, 7); },
  phone(v) { const t = ctx.currentTime; for (let k = 0; k < 16; k++) ping(k % 2 ? 1050 : 1320, .05 * v, t + k * .055, .06, 'triangle'); },
  home() { const t = ctx.currentTime + .05; [[0, 76], [.42, 72], [.84, 69], [1.26, 72], [1.9, 74], [2.32, 71], [2.74, 67], [3.6, 69], [4.0, 72], [4.4, 76], [5.2, 81]].forEach(([d, m]) => { const f = 440 * 2 ** ((m - 69) / 12); ping(f, .075, t + d, 2.4, 'triangle'); ping(f * 2, .02, t + d, 1.4); }); [[0, 45], [1.9, 43], [3.6, 41], [5.2, 45]].forEach(([d, m]) => ping(440 * 2 ** ((m - 69) / 12), .09, t + d, 3.4, 'triangle')); },
  ring() { const t = ctx.currentTime; for (let k = 0; k < 10; k++) ping(k % 2 ? 1250 : 1560, .07, t + k * .06, .07, 'square'); },
}, { get: (o, k) => (...a) => { if (ctx && ctx.state === 'running') try { o[k](...a); } catch { } } });

// מנוע הקטנוע: עולה עם המהירות
export function engine() { if (!ctx) return null; const e = g(0), f = filt('lowpass', 420, e, 1.4), a = osc('sawtooth', 58, f), b = osc('square', 29, f), w = g(0), n = loop(filt('bandpass', 620, w, .6)); e.gain.setTargetAtTime(.055, ctx.currentTime, .3); return { set(v) { const t = ctx.currentTime; a.frequency.setTargetAtTime(52 + v * 74, t, .08); b.frequency.setTargetAtTime(26 + v * 37, t, .08); f.frequency.setTargetAtTime(300 + v * 620, t, .1); w.gain.setTargetAtTime(v * v * .05, t, .2); }, stop() { const t = ctx.currentTime; e.gain.setTargetAtTime(0, t, .15); w.gain.setTargetAtTime(0, t, .15); setTimeout(() => { for (const q of [a, b, n]) try { q.stop(); } catch { } }, 900); } }; }

/* ---------- קולות מוקלטים ---------- */
const packs = {}; let vCv, wired = false, vIn, vEcho, an, buf, cur = null; export let voiceVol = 1;
export const setVoice = v => { voiceVol = v; if (vIn) vIn.gain.value = v * 1.5; };
export const vkey = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
export const loadVoices = n => packs[n] ??= fetch(`./v/${n}.json`).then(r => { if (!r.ok) throw 0; return r.json(); }).then(j => packs[n] = j).catch(() => { packs[n] = undefined; });
function vChain() {
  vIn = g(voiceVol * 1.5); an = ctx.createAnalyser(); an.fftSize = 512; buf = new Uint8Array(512); vIn.connect(an);
  const n = Math.floor(ctx.sampleRate * 1.7), ir = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; }
  const cv = ctx.createConvolver(); cv.buffer = ir; vEcho = ctx.createGain(); vEcho.gain.value = 0; vCv = cv; cv.connect(vIn);
}
export const echo = v => { if (ctx) { vIn || vChain(); vEcho.gain.value = v; if (!!v !== wired) { wired = !!v; if (v) vEcho.connect(vCv); else vEcho.disconnect(); } } };
export function hush() { if (cur) { try { cur.s.stop(); } catch { } cur = null; } }
// מחזיר את אורך ההקלטה בשניות, או 0 כשאין הקלטה למשפט הזה
export async function speak(who, text) {
  hush(); if (!ctx || !voiceVol) return 0; const k = vkey(who + '|' + text); let d; for (const p of Object.values(packs)) if (p && p[k]) d = p[k]; if (!d) return 0;
  const me = cur = { s: { stop() { } } }, b = atob(d), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  let a; try { a = await ctx.decodeAudioData(u.buffer); } catch { return 0; } if (cur !== me) return 0;
  vIn || vChain(); const s = ctx.createBufferSource(); s.buffer = a; const line = /הודעה|הטלפון|בטלפון|מרחוק|אינטרקום/.test(who) || who === 'השומר, בקשר' || who === 'הקול' || (who === 'מאיה' && !self), pa = /רמקול/.test(who), tape = /קלט/.test(who);
  if (line || tape || pa) { const lo = filt('lowpass', tape ? 4200 : 3300, vIn, .7), hi = filt('highpass', tape ? 160 : 330, lo, .8); if (pa) hi.connect(vEcho); s.connect(hi); } else { s.connect(vIn); s.connect(vEcho); }
  s.start(); me.t0 = ctx.currentTime; me.s = s; me.live = true; s.onended = () => { if (cur === me) cur = null; me.end?.(); }; me.done = new Promise(r => me.end = r); return a.duration;
}
let lipT = null; export const loadLips = () => lipT ??= fetch('./v/lip.json').then(r => r.json()).then(j => lipT = j).catch(() => lipT = {}); export const lips = (who, text) => lipT?.[vkey(who + '|' + text)]; let self = 0; export const inPerson = v => { self = v; };
export const at = () => cur?.live ? ctx.currentTime - cur.t0 - (ctx.outputLatency || ctx.baseLatency || 0) : 0;
export const speaking = () => !!cur;
export function level() { if (!cur?.live || !an) return -1; an.getByteTimeDomainData(buf); let e = 0; for (const x of buf) e += (x - 128) ** 2; return Math.min(1, Math.sqrt(e / buf.length) / 40); }

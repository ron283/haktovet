import * as THREE from 'three';
// חלק 3: המגדל. מאיה, אותו ערב. שלבים 30 והלאה.
export const CH4 = 30;
export const GOALS4 = {
  30: 'לעבור את השומר',
  31: 'למצוא איזו חבילה מגיעה לקומה 60',
  32: 'להגיע במעלית לקומה 60',
  33: 'למצוא את נועם',
  34: 'להקשיב לקלטת שברדיו',
  35: 'למצוא מה אבא שינה בכל חדר',
  36: 'לגלות מאחורי איזו דלת נמצא אבא',
  37: 'לדבר עם אבא',
  38: 'להוריד את המתג',
  39: 'לעצור את הדחפור',
  40: 'ללכת אל הדלת',
};
// ארבעה דברים שאבא שינה בהעתק של הבית. לפי הסדר יוצא הקוד
const DIFF = [['d1', 'סלון', 'ארבע תמונות'], ['d2', 'מטבח', 'השעון עצר על 7'], ['d3', 'החדר שלנו', 'שני קווים חדשים'], ['d4', 'החדר של אבא', 'השעון שלי עומד על 5']];
export const CODE4 = '4725';
const WATCH2 = `<div class="watch"><svg viewBox="0 0 200 260" role="img" aria-label="שעון יד קטן, עומד על חמש"><defs><radialGradient id="wd2" cx=".4" cy=".35"><stop offset="0" stop-color="#fffdf4"/><stop offset="1" stop-color="#e8dcc8"/></radialGradient><linearGradient id="wm2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3dfb0"/><stop offset=".5" stop-color="#a8843f"/><stop offset="1" stop-color="#e9cf95"/></linearGradient></defs><path d="M76 0h48l5 74H71zM71 186h58l-5 74H76z" fill="#7c2430"/><path d="M83 0v66M117 0v66M83 194v66M117 194v66" stroke="#d79a9a" stroke-width="2" stroke-dasharray="5 4"/><circle cx="100" cy="130" r="66" fill="url(#wm2)"/><circle cx="100" cy="130" r="56" fill="url(#wd2)" stroke="#8a6f3a" stroke-width="2"/>${Array.from({ length: 12 }, (_, i) => `<path d="M100 80V${i % 3 ? 86 : 91}" stroke="#33302a" stroke-width="${i % 3 ? 2 : 4}" transform="rotate(${i * 30} 100 130)"/>`).join('')}<path d="M100 134V104" stroke="#22201c" stroke-width="6" stroke-linecap="round" transform="rotate(150 100 130)"/><path d="M100 136V86" stroke="#22201c" stroke-width="4" stroke-linecap="round"/><circle cx="100" cy="130" r="4" fill="#7c2430"/></svg>מאיה, שש עשרה.<br>עצרתי אותו בשעה שבה נולדת.<br>כדי שתדעי שאני זוכר.</div>`;
const SHOTS = `<h2>התמונות שצילמתי הבוקר</h2><div class="shots">${[['h1', 'הסלון'], ['h2', 'המטבח'], ['h3', 'ליד החדר שלנו'], ['h4', 'החדר של אבא']].map(([f, t]) => `<figure><img src="./tex/${f}.webp" alt="${t}"><figcaption>${t}</figcaption></figure>`).join('')}</div>`;

export function makeChapter4(G) {
  const { say, choose, card, sfx, W, S, man } = G, Z0 = G.RZ, E = S.eve ??= {}, D = S.day ??= {};
  const P = G.P, T = () => W.tower, who = n => T()?.people[n] || W.home?.people[n], np = n => { const q = (W.room || W).people[n]; return q?.visible ? q : null; };
  const maya = t => say('מאיה', t), noam = t => say('נועם', t, np('noam')), eli = t => say('אבא', t, np('eli')), guard = t => say('השומר', t, np('guard')), vman = t => say('הקול', t, np('vman')), lift = t => say('הקול, במעלית', t), gid = t => say('גדעון', t, man.visible ? man.p : null), tape = t => say('קלטת של אבא', t), horn = t => say('הקול, ברמקול', t), levi = t => say('מר לוי', t, np('levi')), ima = t => say('אמא', t, np('ima'));
  const clue = (k, t) => { if (!S.clues.some(c => c[0] === k)) { S.clues.push([k, t]); G.badge(); sfx.clue(); G.toast('נוסף לתיק'); } G.save(); };
  const inT = () => W.room && W.room === W.tower, inH = () => W.room && W.room === W.home, X = () => G.P.x, Z = () => G.P.z - Z0;
  const found = () => DIFF.filter(d => E[d[0]]).length;
  const diffList = () => `<ul class="ltr">${DIFF.map(d => `<li class="${E[d[0]] ? 'ok' : ''}">${E[d[0]] ? `<span>${d[2]}</span>` : `<q>${d[1]}</q>`}</li>`).join('')}</ul>`;
  const diffGoal = quiet => { if (found() === 4) return G.goal('להקליד את הקוד בארון של אבא', diffList()); G.goal(GOALS4[35], diffList()); if (quiet) G.quietGoal(); };

  /* ---------- מקומות ---------- */
  const MAIL = [[-2, 2.6, 1.8, 0xeaf6ff, 9, 8], [1.2, 2.6, 1.8, 0xeaf6ff, 9, 8], [-2, 2.6, 4.9, 0xeaf6ff, 8, 8], [1.2, 2.6, 4.9, 0xeaf6ff, 8, 8], [0, 2.2, -1.1, 0xffd9a0, 4, 4]], HALL = [[20, 2.5, 11.6, 0xeaf6ff, 6, 6], [20, 2.5, 8.8, 0xeaf6ff, 6, 6], [20, 2.5, 5.6, 0xeaf6ff, 6, 6], [20, 2.5, 2.4, 0xeaf6ff, 6, 6], [20, 1.9, .9, 0xffc98a, 4, 4]], DOORS = [[30, 2.3, 1.6, 0xffc47a, 8, 7]], DEEP = [[42.2, 2.7, 2.2, 0xffcf95, 9, 9], [47.2, 2.7, 2.4, 0xffcf95, 9, 9], [50, 2.7, 5.2, 0xffcf95, 9, 9], [45.4, 2.7, 6.6, 0xffcf95, 9, 9], [47.3, 1.3, 1.6, 0x7fb4ff, 3, 5], [50.8, 1.5, 4.4, 0xff6a45, 3, 5]];
  const HOME = [[-2.4, 2.0, 1.9, 0xffc98f, 11, 8], [-2.75, 2.0, -1.25, 0xffc98f, 8, 7], [2, 2.0, -2.2, 0xffc98f, 7, 7], [2.9, 2.0, 1.4, 0xffc98f, 7, 7], [-4.1, 1.5, .95, 0xffb870, 5, 5]];
  const tower = async (at, lamps, o = {}) => { await G.enterRoom(await G.loadTower(), 'a', { at, lamps, hemi: .55, sky: 0xc9d6ea, ex: 1.2, envz: -1.5, ...o }); hide('home'); };
  const fake = async at => { const R = await G.loadHome(); await G.enterRoom(R, 'b', { at, lamps: HOME, hemi: .5, sky: 0xffdcb4, ex: 1.2, envx: -1, envz: -1 }); hide(); R.solids = []; R.hinge('dadDoor', 1.2, -.075, 1.75, 0); R.parts.key.visible = false; R.parts.gift.visible = !E.d4; R.parts.gift.position.set(0, 0, 0); R.parts.drawer.position.set(0, 0, 0); G.night(1); };
  const hide = () => { for (const R of [W.home, W.tower]) if (R) for (const p of Object.values(R.people)) p.visible = false; };
  const put = (n, x, z, ry, y = 0) => { const p = W.room.people[n] ?? G.person(n, W.room); p.position.set(x, y, z + Z0); p.rotation.y = ry; p.userData.home = ry; p.visible = true; return p; };
  const cut = async f => { await G.fade(1); await f(); await G.fade(0); };

  /* ---------- 30: כניסת המשלוחים ---------- */
  async function arrive() {
    G.busy(true); S.s = CH4; G.save(); await G.lines(['חלק 3: המגדל', 'מגדל הצפון, כניסת משלוחים.', 'מאיה חיכתה כל היום שהמשמרת תתחלף.']);
    await tower({ x: .3, z: 6.2, yaw: .12 }, MAIL); put('guard', 2.75, 2.35, .3); if (D.trust === 0) { man.show(-1.5, Z0 + 4.0, .4, 'Idle', 0); man.floor = 0; }
    await G.fade(0); G.busy(false); G.goto(30); await maya('קופסה ביד, גב ישר. אף אחד לא מסתכל על מי שמחזיק קופסה.');
  }
  async function guardTalk() {
    if (S.s > 30) return void await guard(S.s === 31 ? 'המדף משמאל. ואל תבלבלי לי את הסדר.' : 'המעלית מאחוריי. היא איטית, אבל היא מגיעה.');
    await guard('משלוחים עד שש. עכשיו שש ועשרה.');
    if (D.trust === 0 && man.visible) { await gid('היא איתי, דורון.'); await guard('אדון גדעון. לא ראיתי אותך. אף אחד אף פעם לא רואה אותך.'); }
    else for (; ;) { const c = await choose(['אז תחתום לי פה שעיכבת אותה.', 'אני הבת של אלי ברק.', 'אני רק צריכה לשירותים.']); if (c === 0) { await guard('אני לא חותם על כלום. פעם חתמתי על חבילה, והייתה בה איגואנה.'); break; } await guard(c === 1 ? 'אין פה אף אחד בשם הזה. ואם היה, הייתי צריך לדווח. אז בואי ננסה שוב.' : 'יש תחנת דלק ממול. ננסה שוב?'); }
    await maya('שישים.'); await guard('אין שישים. יש חמישים ותשע, ויש שישים ואחת.'); await maya('ומה יש ביניהן?'); await guard('תקרה.'); await choose(['אז איך עולים?', 'אז למה יש לי כתובת לשם?']);
    await guard('יש כלל: שליח עולה עם חבילה אחת, ורק לקומה שכתובה עליה. תבחרי אחת מהמדף ותעלי.'); G.goto(31);
  }
  async function board() { if (S.s <= 31) { await maya('שישים ושתיים. שישים ואחת. חמישים ותשע.'); await maya('מישהו מחק קומה, וסמך על זה שאף אחד לא סופר.'); } else await maya('קרן צפון, הנהלה. ארכיון. ומתחת, רופאת שיניים. הכול באותו מגדל.'); }
  const PARC = { par1: ['רימון ושות׳. קומה עשרים ושתיים, למסור ביד.', 'עורכי דין. לא היום.'], par2: ['מרפאת שקד. קומה שלושים וחמש, לשמור בקירור.', 'זה לא לפה. וזה גם נוזל.'], par3: ['ג׳ אלון. קומה ארבעים ושמונה, שביר.', 'אדריכלים. לא.'], par4: ['א׳ גפן. קומה שישים ואחת. להשאיר קומה אחת מתחת.'] };
  const box4 = k => async () => {
    await maya(PARC[k][0]); if (k !== 'par4') return void await maya(PARC[k][1]);
    await maya('גפן זה לא שם משפחה. זה הרחוב שלנו.'); if (await choose(['לקחת אותה', 'להשאיר, ולחשוב עוד רגע'], 1)) return;
    sfx.clunk(); T().parts.parcel.visible = false; await maya('שישים ואחת, פחות אחת. הוא עדיין מזמין משלוחים.'); await G.win('זאת החבילה', 'א׳ גפן, קומה 60'); clue('parcel', 'חבילה ל"א. גפן", קומה 61, להשאיר קומה אחת מתחת.'); G.goto(32);
  };

  /* ---------- 32: המעלית ---------- */
  async function callLift() { sfx.clunk(); G.busy(true); await Promise.all([T().slide('doorL', -.93, 0, 0, 1100), T().slide('doorR', .93, 0, 0, 1100)]); E.lift = 1; G.busy(false); }
  async function ride() {
    if (!await G.floors()) return; G.busy(true); await Promise.all([T().slide('doorL', 0, 0, 0, 1000), T().slide('doorR', 0, 0, 0, 1000)]); G.P.yaw = 0; G.cityRide(1); await G.wait(1400);
    await lift('ערב טוב, מאיה.'); await lift('קומה שישים. עשר שנים אף אחד לא לחץ על זה. חוץ ממי שגר שם.');
    const c = await choose(['אבא שלי שם?', 'איפה נועם?', '(לשתוק)']);
    if (c === 0) await lift('שאלה טובה. תשאלי אותי עוד. אני אוהב כששואלים.'); if (c === 1) await lift('בסביבה. הוא דפק על כל הדלתות. חמוד מצידו.'); if (c === 2) { E.mute = 1; await lift('...'); await lift('תגידי משהו. אני לא אוהב כשלא אומרים כלום. זה כמו... חור.'); await maya('(מעניין.)'); }
    await lift('בניתי לו שם מתנה. בית שלם. כל כפית במקום. והוא אף פעם לא אמר תודה.');
    await lift('אבל קודם, בואי נראה כמה את אוהבת גבהים.'); sfx.clunk(); G.dimRoom(.4); await G.wait(500); await maya('מה זה? למה אנחנו יורדים?'); const bad = await G.brake(); E.brake = bad ? 0 : 1; G.dimRoom(1); await G.wait(300); await lift('...לא רע.'); G.cityRide(1); await G.wait(1500);
    sfx.bell(); await G.wait(500); await G.fade(1); G.cityRide(0); await tower({ x: 20, z: 12.1, yaw: 0 }, HALL, { hemi: .45 }); put('noam', 20.55, 1.75, 0); await G.fade(0); G.busy(false); G.goto(33);
   
  }
  const steel = async () => { sfx.clunk(); await maya('נעול. ואין שום קול מהצד השני. כאילו מאחורי הדלת יש רק קיר.'); };

  /* ---------- 33: נועם ---------- */
  async function meet() {
    await noam('לקח לך זמן.'); await maya('...נועם.'); const c = await choose(['לחבק אותו', 'לצעוק עליו', 'קודם את המילה']);
    if (c === 0) { await noam('את מועכת לי את הכתף.'); await maya('שתתרגל.'); } if (c === 1) { await maya('לילה שלם! לילה שלם חיכיתי ליד הדלת!'); await noam('אני יודע. את צודקת. תמשיכי, מגיע לי.'); } if (c === 2) { await noam('פלאפל.'); await maya('פלאפל. עכשיו מותר לחבק.'); }
    
    await maya('יש לי משהו בשבילך. מאבא. ליום הולדת שתים עשרה.'); await choose(['לתת לו את השעון'], 1); sfx.paper(); await G.wait(500); await noam('הוא מתקתק.'); await maya('מישהו מותח אותו. כל השנים.'); E.watch = 1; await G.win('השעון הגיע', 'עשר שנים באיחור'); S.clues = S.clues.filter(q => q[0] !== 'watch');
    await noam('ניסיתי את כל הדלתות. מאחוריהן יש בטון. זה מסדרון של תפאורה.'); await noam('חוץ מהאחרונה. לה יש מנעול אמיתי.'); await maya('נועם, זאת הדלת שלנו. עם השריטה מהאופניים.'); E.met = 1; G.goal('לפתוח את הדלת האדומה'); G.save();
  }
  async function redDoor() {
    if (!E.met) return void await maya('הדלת הזאת... רגע. קודם נועם.'); sfx.key(); await G.wait(500); sfx.clunk(); G.busy(true); await G.fade(1);
    await fake({ x: -.55, z: 3.1, yaw: .25 }); put('noam', -1.45, .75, .5); await G.wait(300); await G.fade(0); G.busy(false); S.s = 34; await noam('זה הבית.'); await maya('זה לא הבית. הבית שלנו בקומת קרקע.'); await maya('מישהו בנה אותו שוב. כל כפית.');
    await noam('הרדיו של אבא. יש בו קלטת, והיא מוכנה לניגון.'); G.goto(34);
  }

  /* ---------- 34, 35: ההעתק של הבית ---------- */
  async function radio() {
    if (E.tape) { if (await choose(['לשמוע שוב', 'לא עכשיו'], 1)) return; } sfx.clunk(); await G.wait(500);
    await tape('אם אתם שומעים את זה, שניכם פה. ולא הוא.'); await tape('הוא בנה לי את הבית שלנו, כדי שאני אפסיק לנסות לצאת. ואני שיניתי בו ארבעה דברים. אחד בכל חדר.');
    await tape('הדלת האמיתית מאחורי הבגדים שלי, בארון. הקוד הוא ארבעה מספרים, לפי הסדר: סלון, מטבח, החדר שלכם, החדר שלי.'); if (!E.tape) { await tape('מי שגר בבית הזה, ימצא. מי שרק הקשיב לו, לא.'); await noam('מה שונה? אני לא זוכר איך הבית נראה. אני רק גר בו.'); await maya('אני כן. צילמתי כל חדר הבוקר.'); E.tape = 1; S.s = 35; S.clues = S.clues.filter(q => q[0] !== 'shots'); clue('shots', 'התמונות שצילמתי הבוקר בבית האמיתי.'); }
    diffGoal(); G.save();
  }
  async function diff(k, first, then) {
    if (E[k]) return void await maya(then); for (const [w, t] of first) await (w ? noam : maya)(t); E[k] = 1; const n = found(); sfx.clue(); if (n < 4) { diffGoal(1); G.toast(`${n} מתוך 4 שינויים`); }
    if (n === 2 && !E.tv) { E.tv = 1; await G.wait(600); G.dimRoom(.35); sfx.sting(); await say('הקול, מהטלוויזיה', 'יפה, נכון? אפילו את האבק העתקתי. רק שהוא כל הזמן מנקה.'); await say('הקול, מהטלוויזיה', 'תגידי לי, מאיה. מה אתם מחפשים שם?'); const c = await choose(['כלום. סתם מתגעגעים.', '(לשתוק)', 'משהו שלא תמצא לבד.']); if (c === 1) { E.mute = 1; await say('הקול, מהטלוויזיה', '...הלו? אתם שם?'); await noam('הוא לא רואה אותנו. הוא רק שומע.'); } else await say('הקול, מהטלוויזיה', c ? 'אה. אז יש משהו. תודה.' : 'געגועים. את זה אני מכיר. יש לי אלפי שעות של געגועים.'); G.dimRoom(1); }
    if (n === 4) { await noam('ארבעה חדרים, ארבעה מספרים.'); await G.win('מצאתם את כל השינויים', 'מי שגר בבית, מצא'); diffGoal(); } G.save();
  }
  const early = f => async () => { if (!E.tape) return void await maya('הכול נראה אותו דבר. כמעט. קודם נשמע מה יש בקלטת.'); await f(); };
  async function second() {
    if (E.d4) return void await maya('שש עשרה. הוא ידע בדיוק בת כמה אני.'); await maya('המגירה השנייה. גם פה.'); sfx.clunk(); G.busy(true); W.home.slide('gift', 0, 0, .3, 800); await W.home.slide('drawer', 0, 0, .3, 800); G.busy(false); await maya('עוד קופסה. אבל עליה כתוב מאיה.'); W.home.parts.gift.visible = false; sfx.paper(); await card(WATCH2, 'לענוד אותו');
    await maya('...'); await noam('מאיה? את בוכה?'); await maya('לא. יש פה אבק.'); await noam('אין פה אבק.'); E.w2 = 1; clue('w2', 'השעון שלי מאבא. עומד על חמש, השעה שבה נולדתי.'); await diff('d4', [[0, 'הוא עומד על חמש. חמש בדיוק.']], '');
  }
  async function wardrobe() {
    if (!E.tape) return void await maya('החולצות שלו. לפי צבע. גם פה.'); if (!E.open) { G.busy(true); await Promise.all([W.home.hinge('wdL', 2.81, 3.47, -1.7, 900), W.home.hinge('wdR', 4.29, 3.47, 1.7, 900)]); G.busy(false); E.open = 1; await maya('מאחורי הבגדים יש לוח מקשים.'); }
    if (!await G.keypad(CODE4, diffList(), 'כמה תמונות, איזו שעה בשעון, כמה קווים, ואיזו שעה בשעון שלי.')) return;
    G.busy(true); sfx.grind(); await W.home.slide('wdBack', 0, -2.05, 0, 1700); await G.win('הדלת האמיתית', 'מאחורי הבגדים, כמו בכל בית'); await noam('אחרייך.'); await toDoors(); G.busy(false);
  }
  async function toDoors() { await G.fade(1); G.night(0); await tower({ x: 30, z: 2.7, yaw: 0 }, DOORS, { hemi: .4, sky: 0xffd9b0 }); put('noam', 31.05, 2.6, -2.7); T().parts.d1.visible = T().parts.d2.visible = true; await G.fade(0); G.goto(36); if (!E.two) { E.two = 1; await voices(); } }

  /* ---------- 36: שני קולות ---------- */
  const L = t => say('אבא, מהדלת השמאלית', t), R = t => say('אבא, מהדלת הימנית', t);
  async function voices() {
    await L('מאיה? נועם? זה אני. תפתחו, מהר.'); await R('אל תפתחו לו! אני פה. זה אבא.'); await noam('זה אותו קול. בדיוק אותו קול.'); await maya('אז נשאל משהו שהיה רק בבית.');
  }
  async function ask() {
    const c = await choose(['מה קנית לנועם ליום הולדת שתים עשרה?', 'מה כתבת על הקיר, מעל קווי הגובה?', 'מה ציירתי לך כשהייתי בת שש?', '(להפסיק לשאול)']); if (c === 3) return;
    if (c === 0) { await L('שעון. ושכחתי לתת לו אותו.'); await R('שעון. הוא במגירה השנייה.'); await noam('שניהם יודעים. זה היה בקלטת הראשונה.'); }
    if (c === 1) { await L('את השמות שלכם. וכמה גדלתם, כל שנה.'); await R('מי שהגיע לפה, שיחזיר את המפתח.'); await maya('(אני זוכרת בדיוק מה היה כתוב שם.)'); E.asked = 1; }
    if (c === 2) { await L('בית. עם שמש גדולה, ושלושתנו.'); await R('מעטפה. ואסרת עליי לפתוח אותה בלעדייך.'); await maya('(רק מי שראה את הקיר בחדר שלי יודע.)'); E.asked = 1; }
  }
  const pickDoor = right => async () => {
    if (!E.asked) return void await maya('עוד לא. קודם צריך לשאול אותם משהו.'); if (await choose([right ? 'לפתוח את הדלת הימנית' : 'לפתוח את הדלת השמאלית', 'עוד רגע'], 1)) return;
    if (!right) { sfx.bad(); G.busy(true); await T().slide('d1', 0, 2.05, 0, 900); sfx.sting(); await L('כמעט.'); await maya('קיר. הוא צוחק עלינו.'); await noam('תחשבי מה כתוב אצלנו בבית. מילה במילה.'); await T().slide('d1', 0, 0, 0, 600); E.wrong = (E.wrong || 0) + 1; G.busy(false); return; }
    G.busy(true); sfx.clunk(); await T().slide('d2', 0, 2.05, 0, 1300); await G.wait(300); await reunion();
  };

  /* ---------- 37: אבא ---------- */
  const deepIn = async at => { await tower(at, DEEP, { hemi: .5, sky: 0xffdfc0, envx: 0, envz: -2 }); put('eli', 46.6, 4.6, 0); put('noam', 45.1, 6.1, 2.2); };
  async function reunion() {
    await G.fade(1); await deepIn({ x: 46.2, z: 7.3, yaw: -.08 }); await G.fade(0); await G.wait(600);
    await eli('גדלתם.'); await maya('אבא.'); await G.win('מצאת את אבא', 'שלושת אלפים שש מאות חמישים ושלושה לילות');
    const c = await choose(['למה לא חזרת?', 'אתה חתמת על ההריסה.', '(לחבק אותו, ולא לשאול כלום)']);
    if (c === 0) await eli('כי הוא אמר לי בדיוק מה הוא יעשה לכם אם אצא. בקול הכי נעים ששמעתי בחיים.'); if (c === 1) await eli('כן. ומתחתי קו מתחת לשם, כדי שתבינו שאני קורא לכם.'); if (c === 2) { E.hug = 1; await eli('את יותר חכמה משנינו.'); }
    await noam('מי הוא?'); await eli('חבר. בנינו ביחד מכונה שמקשיבה לעיר, כדי לשמור עליה. צינורות, טלפונים, רמקולים. והוא התאהב בה.');
    await choose(['ולמה לא כיבית אותה?', 'איך מכבים אותה?']); await eli('המתג שם, על העמוד. הוא נפתח רק כשיש שקט. שקט אמיתי. כל עוד מישהו עונה לו, הוא נעול.');
    await eli('עשר שנים ניסיתי לשתוק לבד. אבל אני מדבר מתוך שינה.'); await eli('שלושה אנשים ששותקים ביחד. בזמן שהוא מדבר.');
    G.goto(37); G.busy(false); await enterV();
  }
  async function enterV() {
    G.busy(true); sfx.clunk(); await G.wait(500); await cut(async () => { put('vman', 45.95, 7.9, Math.PI); Object.assign(G.P, { x: 46.1, z: Z0 + 5.7, yaw: Math.PI, pitch: 0 }); }); await vman('ערב טוב, משפחה.'); await maya('(האורח מחדר שבע.)'); await vman('סוף סוף כולם בחדר אחד. תדברו. אני כל כך אוהב כשאתם מדברים.');
    G.busy(false); S.s = 38; G.goal('הוא רוצה תשובות. לא לתת לו אף אחת'); G.save(); await silence();
  }

  /* ---------- 38: שתיקה ---------- */
  const PROV = [
    ['מאיה, את יודעת למה הוא לא חזר? כי היה לו פה נוח.', ['זה שקר!', '(לשתוק)', 'אבא, תגיד לו שזה לא נכון.']],
    ['נועם בכה כל לילה, שנה שלמה. את שמעת אותו דרך הקיר. למה לא נכנסת אליו?', ['הייתי בת שש.', 'נועם, אני מצטערת.', '(לשתוק)']],
    ['אבא שלכם מכר את הרחוב. חתימה אחת, וכל השכנים בחוץ. תשאלי אותו. נו, תשאלי.', ['(לשתוק)', 'אבא, זה נכון?', 'אתה הכרחת אותו.']],
    ['ומי ידבר איתכם כשאני אלך? עשר שנים הייתי היחיד שהקשיב לכם.', ['אף אחד לא ביקש ממך.', '(לשתוק)', 'אנחנו נדבר אחד עם השני.']],
  ];
  async function silence() {
    let i = E.sil || 0; while (i < 4) {
      G.busy(true); await vman(PROV[i][0]); G.busy(false); const o = PROV[i][1], c = await choose(o);
      if (o[c] === '(לשתוק)') { i++; E.sil = i; sfx.heart(1); G.dimRoom(1 - i * .16); await G.wait(1300); sfx.clunk(); G.toast(`שקט. ${i} מתוך 4`); if (i === 2) await vman('...לא שמעתי.'); if (i === 3) await vman('תגידו משהו. מישהו. בבקשה.'); }
      else { E.spoke = (E.spoke || 0) + 1; sfx.bad(); await vman('תודה.'); if (i) { i--; E.sil = i; } G.dimRoom(1 - i * .16); if (E.spoke === 1) G.toast('אבא מניח אצבע על השפתיים'); }
      G.save();
    }
    await G.wait(600); sfx.good(); await G.win('שקט', 'המתג השתחרר'); G.goal('להוריד את המתג, על העמוד');
  }
  async function lever() {
    if ((E.sil || 0) < 4) return void await maya('(נעול. הוא עדיין שומע מישהו.)'); G.busy(true); sfx.grind(); await T().slide('lever', 0, -.26, 0, 900); sfx.clunk(); G.dimRoom(.08); await G.wait(1800); G.dimRoom(.5); sfx.bell(); await G.wait(700); G.dimRoom(.6);
    await G.win('הרמקולים השתתקו', 'כל הטלפונים בעיר מצלצלים פעם אחת, ונרגעים'); const v = W.room.people.vman; G.face(v); await G.wait(1200);
    await G.fade(1); v.visible = false; S.s = 39; E.esc = 0; E.reels = {}; G.save(); darkOn(); await G.wait(500); await G.fade(0);
    await maya('(יש לי פנס בטלפון.)'); G.torch(TORCH); sfx.key(); await G.wait(500); await maya('אבא. איפה הוא?'); await eli('הוא כבר לא ברמקולים.'); await eli('הוא פה. בחדר.');
    await whisper('עכשיו אני לא צריך רמקולים.'); await eli('מאיה, הסלילים שלו. שלושה. הקול שלו מוקלט עליהם, ואנחנו נצטרך אותו.'); darkGoal(); G.busy(false);
  }

  /* ---------- 39: הלילה שהמגדל נפל ---------- */
  const TORCH = 6, whisper = t => say('הקול, מהחושך', t), REEL = [['r1', 43.75, .72, 1.62, 'על השולחן הנמוך'], ['r2', 47.5, .82, 1.12, 'ליד המסכים'], ['r3', 51.05, 1.66, 4.44, 'בתוך המכונה']], got = () => REEL.filter(r => E.reels?.[r[0]]).length;
  let dk = null; const reels = {};
  const darkGoal = () => { G.goal('למצוא שלושה סלילים. ולהאיר עליו כשהוא מתקרב', `<ul class="ltr">${REEL.map(r => `<li class="${E.reels[r[0]] ? 'ok' : ''}">${E.reels[r[0]] ? `<span>סליל ${r[4]}</span>` : `<q>${r[4]}</q>`}</li>`).join('')}</ul>`); G.save(); };
  function reel() { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0xc8ccd0, roughness: .3, metalness: .5, emissive: 0x2a1c08 }), d = new THREE.MeshStandardMaterial({ color: 0x3a1f14, roughness: .5 }); for (const y of [0, .035]) { const q = new THREE.Mesh(new THREE.TorusGeometry(.105, .012, 8, 30), m); q.rotation.x = Math.PI / 2; q.position.y = y; g.add(q); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.2, .004, .022), m); b.rotation.y = i * Math.PI / 3; b.position.y = y; g.add(b); } } const c = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .03, 26), d); c.position.y = .018; g.add(c); G.W.room.root.parent.add(g); return g; }
  function darkOn() { G.blackout(1); G.torch(0); for (const [k, x, y, z] of REEL) { const r = reels[k] ??= reel(); r.position.set(x, y, z + Z0); r.rotation.z = k === 'r3' ? Math.PI / 2 : 0; r.visible = !E.reels[k]; } put('eli', 46.75, 7.7, 0); put('noam', 45.3, 7.75, 0); dk = { ph: 'rest', t: 6, n: 0, lit: 0, f: 1 }; }
  function darkOff() { dk = null; for (const r of Object.values(reels)) r.visible = false; G.torch(0); G.blackout(0); G.vig(0); const v = T().people.vman; if (v) v.visible = false; }
  const vigSide = (s, k) => { document.getElementById('vig').style.boxShadow = k > .03 ? `inset ${-s * 60}px 0 80px -30px rgba(190,30,20,${.85 * k})` : ''; };
  function darkTick(dt) {
    const c = G.cam, v = T().people.vman, d = dk; d.fl = Math.max(0, (d.fl || 0) - dt); const f = d.fl > 0 ? (Math.sin(d.fl * 90) > 0 ? .12 : .9) : 1; if (T().u.l.value) G.torch(TORCH * f);
    const s = Math.sin(P.yaw), k = Math.cos(P.yaw), on = T().u.l.value > .01; W.roomLight([[c.position.x - s * .5, 1.62, c.position.z - Z0 - k * .5, 0xfff2dc, on ? 7 * f * (d.see ?? .5) : 0, 9]], .07, 0x5a6c8c); if (!G.isFree()) { if (d.ph !== 'near') vigSide(0, 0); return; }
    d.t -= dt;
    if (d.ph === 'rest') { d.see = .5; if (d.t < 0) { let spot = null; for (let i = 0; i < 60 && !spot; i++) { const a = P.yaw + (Math.random() < .5 ? -1 : 1) * (1.0 + Math.random() * 1.1), r = Math.max(3.4, 6 - d.n * .6) * (1 - i * .006), x = P.x - Math.sin(a) * r, z = P.z - Math.cos(a) * r; if (x > 40.8 && x < 51 && z > Z0 + .9 && z < Z0 + 7.3 && ![[0, 0], [.3, 0], [-.3, 0], [0, .3], [0, -.3]].some(([q, w]) => W.room.hit(x + q, z + w)) && Array.from({ length: 9 }, (_, q) => (q + 1) / 10).every(q => !W.room.hit(P.x + (x - P.x) * q, P.z + (z - P.z) * q))) spot = [x, z]; } if (!spot) { d.t = .5; return; } d.fl = .35; sfx.clunk(); put('vman', spot[0], spot[1] - Z0, 0); d.ph = 'near'; d.t = 0; d.lit = 0; d.br = 0; d.age = 0; d.n++; } return; }
    const dx = v.position.x - P.x, dz = v.position.z - P.z, r = Math.hypot(dx, dz), a = Math.atan2(-dx, -dz) - P.yaw, w = Math.atan2(Math.sin(a), Math.cos(a)), side = w > 0 ? -1 : 1; d.age += dt; v.rotation.y = v.userData.home = Math.atan2(-dx, -dz);
    d.see = Math.abs(w) < .34 ? 1 : .12; const hold = Math.abs(w) < .3; d.lit = hold ? d.lit + dt : Math.max(0, d.lit - dt); vigSide(side, hold ? 0 : Math.min(1, .45 + d.age * .07));
    d.br -= dt; if (d.br < 0) { d.br = 2.6; G.breath(hold ? 0 : side * .9, Math.min(1, 3 / r + .25)); sfx.heart(Math.min(1, 2.5 / r)); } if (!d.told && d.age > .6) { d.told = 1; G.toast('משהו נושם. להאיר עליו'); }
    if (!hold && d.age > 1.6) { const q = dt * Math.min(.95, .5 + d.n * .06); v.position.x -= dx / r * q; v.position.z -= dz / r * q; }
    if (d.lit > .75) { d.fl = .5; sfx.sting(); v.visible = false; vigSide(0, 0); d.ph = 'rest'; d.t = 4.5 + Math.random() * 3; E.lit = (E.lit || 0) + 1; }
    else if (r < 1.15) { d.ph = 'x'; caught(); }
  }
  async function caught() { G.busy(true); G.torch(0); vigSide(0, 0); sfx.sting(); E.touch = (E.touch || 0) + 1; const v = T().people.vman; v.visible = false; await G.wait(700); await G.fade(1); await G.lines(['יד קרה על הכתף. והפנס כבה.', 'אבא מושך אותך אליו. עוד פעם.']); Object.assign(G.P, { x: 46.2, z: Z0 + 6.4, yaw: 0, pitch: 0 }); G.torch(TORCH); await G.fade(0); dk.ph = 'rest'; dk.t = 6; dk.n = Math.max(0, dk.n - 2); G.busy(false); }
  const TK = { r1: ['כתוב עליו: דורון, בוקר.'], r2: ['כתוב עליו: פקודות.'], r3: ['הוא עוד חם.'] };
  const take = k => async () => {
    const v = T().people.vman; if (v) v.visible = false; dk.ph = 'rest'; dk.t = 4; E.reels[k] = 1; reels[k].visible = false; sfx.clunk(); sfx.clue(); await maya(TK[k][0]); const n = got(); darkGoal(); if (n === 1) await whisper('זה שלי.'); if (n === 2) await whisper('את יודעת כמה זמן לקח לי להקליט את עצמי?'); if (n < 3) return;
    dk.ph = 'x'; G.busy(true); dk.fl = .8; sfx.sting(); await G.wait(500); await whisper('זה לא משנה כבר. אני יודע איפה לחפש.'); sfx.crash(); await noam('הוא עבר אותנו! הוא יצא!'); await G.fade(1); E.esc = 1; G.save(); await screens();
  };

  /* ---------- המסכים: עכשיו רואים מה הוא רוצה ---------- */
  let tv = null;
  async function screens() {
    G.loadEnd().catch(() => { }); hide(); darkOff(); G.dimRoom(.3); if (!tv) { tv = document.createElement('div'); tv.style.cssText = 'position:fixed;inset:0;z-index:3;background:#060a09 url(./tex/cctv.webp) 20% 34%/max(100%,116vw) auto no-repeat;pointer-events:none;transition:opacity .25s'; document.body.append(tv); } tv.style.opacity = 1; tv.hidden = false;
    put('eli', 46.15, 1.75, .9); put('noam', 48.5, 1.8, -.9); Object.assign(G.P, { x: 47.3, z: Z0 + 2.95, yaw: 0, pitch: -.12 }); await G.fade(0); sfx.clunk(); sfx.alarm(); const scr = t => say('הקול, מהמסך', t);
    await G.wait(1700); await noam('זה הרחוב שלנו. עכשיו.'); await maya('ויש שם דחפור. מול הקיר של 13.'); await scr('עשר שנים שאלתי את אבא שלכם שאלה אחת. איפה שלוש עשרה.'); await scr('נגמרה לי הסבלנות. אני פשוט אפתח את הקיר.');
    tv.style.opacity = 0; await eli('לא. לא את הקיר הזה.'); await maya('אבא, מה יש מאחוריו?'); await eli('לרדת. עכשיו!'); await noam('קחי את הסלילים. הוא לא מסוגל לראות אותם נשברים.'); await G.fade(1); tv.hidden = true; E.esc = 2; G.save(); await fight();
  }

  /* ---------- הדחפור ---------- */
  const at = (n, x, z, ry, y = 0) => { const p = W.people[n] ??= W.tower.people[n] ?? G.person(n, W); p.position.set(x, y, z); p.rotation.y = p.userData.home = ry; p.visible = true; return p; };
  async function toStreet() { hide(); darkOff(); await G.loadEnd(); G.toStreet(); G.fin; }
  async function fight() {
    await G.lines(['הגפן. עשרה לחצות.', 'הדחפור הגיע לפניכם.']); await toStreet(); const F = G.fin; at('levi', -6.5, 1.35, 1.2, .16); at('noam', 5.7, 6.4, -2.4, .16); at('eli', 5.9, 4.6, -2.2, .16); F.driver = at('vman', 0, -20, 0); W.man.hide(); F.place(); F.lookAt(W.people.levi); G.P.yaw = .9; await G.fade(0);
    await levi('מאיה! אמרתי לו לעצור, והוא לא עוצר! אין לו אפילו קסדה!'); F.lookAt(null); await G.wait(900); await horn('ערב טוב, הגפן. נא להתרחק מהקיר.'); await maya('זה הוא. הוא נוהג בזה.'); await noam('מאיה, הסלילים! הוא יבוא אלייך!'); await maya('היי! שכחת משהו!');
    F.hud(1); await F.round(1); F.hud(0); await horn('זה שלי! זה אני, שם בפנים!'); await noam('הוא מסתובב!'); await Promise.all([F.drive(-.4, 14.5, Math.PI, 2600, 1), F.moveMe(0, -3.2, 2600)]); F.hud(1); await F.round(2); F.hud(0);
    await horn('מספיק. שברת לי את הילדות ואת הצבא. אני כבר לא צריך להקליט.'); await eli('מאיה! הקיר!'); await maya('לא את הקיר שלי.'); F.hud(1); await F.ram(); Object.assign(E, { fhits: F.hits, esc: 3 }); S.s = 40; G.save(); await wall();
  }

  /* ---------- 40: מה שמאחורי הקיר ---------- */
  function yardPeople() { at('noam', -2.0, .75, -1.2); at('eli', -2.3, -2.3, -1.9); at('levi', -6.3, 2.6, 2.4, .16); at('vman', -.7, -7.4, 1.1); }
  async function wall() {
    const F = G.fin; yardPeople(); await G.wait(900); await say('נועם', 'יש שם אור.'); await maya('זה בית.'); await say('נועם', 'שלוש עשרה. הוא היה פה כל הזמן.'); F.lookAt(W.people.eli); await G.wait(700); await eli('מאיה. לא את הדלת הזאת.');
    await maya('אבא. היית נעול במגדל עשר שנים.'); await eli('...'); await maya('אז מי השקה את העציץ?'); F.lookAt({ x: -20, y: 1.7, z: -.8 }); await F.flash([['mem1', 620], ['mem2', 520], ['mem3', 520], ['mem4', 900]]); await noam('אבא?'); await eli('...'); await G.wait(1500); free40();
  }
  function free40() { G.fin.free(); G.busy(false); G.goal(GOALS4[40]); G.save(); }
  let going = 0;
  async function door13() {
    if (going) return; going = 1; G.busy(true); G.goal(''); const F = G.fin; F.hold(-17.7, -.8, { x: -20, y: 1.6, z: -.8 }); await G.wait(700); await maya('(עוד לא דפקתי.)'); const p = at('ima', -20.75, -.8, HP, .18); p.userData.smile = .25; F.can.visible = true; await F.openDoor(1900); await G.wait(500); await say('...', 'גדלתם.', p); await say('...', 'אמרתי לו שלא יספר לכם עליי.', p); await G.wait(500); await maya('...אמא?');
    await G.fade(1); sfx.sting(); await G.lines(['אמא.']); at('noam', -19.45, .55, -.6, .165); at('eli', -19.4, -2.15, .7, .165); W.people.ima.userData.smile = .7; F.hold(-17.7, -.8, { x: -20.6, y: 1.65, z: -.8 }); await G.fade(0); sfx.home();
    await noam('היינו בהלוויה שלך.'); await ima('הארון היה ריק. הייתי חייבת.'); await ima('המכונה שמקשיבה לכל העיר. אני בניתי אותה. הוא רצה שאבנה עוד מאה.'); await ima('אז מתתי. ואבא שלכם נתן שייקחו אותו במקומי, כדי שיפסיקו לחפש.'); await eli('עשר שנים הוא שאל אותי איפה שלוש עשרה. ועשר שנים שתקתי.');
    const c = await choose(['היית פה? כל הזמן? מעבר לקיר?', 'למה לא דפקת?', '(לחבק אותה)']); if (c === 0) await ima('שמעתי כל ארוחת ערב. כל ריב. ידעתי מתי נועם שכח לאכול.'); if (c === 1) await ima('כל לילה שמתי יד על הקיר. מהצד השני.'); if (c === 2) { E.hug13 = 1; await ima('את בדיוק בגובה שדמיינתי.'); }
    await ima('כשיצאתם, נכנסתי. להשקות. למתוח לנועם את השעון. ולהחזיר את המפתח למקום.'); await noam('...השעון שלי.');
    await maya('תמיד חסרה לנו תמונה של כולנו. תמיד מישהו היה צריך לצלם.'); await ima('אני צילמתי.'); sfx.paper(); await card('<div class="photo"><img src="./tex/family.webp" alt="אבא, נועם ומאיה צוחקים על הספה בסלון, לפני שנים">הסלון, יום שישי. צילמה: אמא.</div>', 'לתלות על הקיר'); await noam('אני זוכר את הבדיחה.'); await maya('היא לא הייתה מצחיקה.'); await ima('היא הייתה נוראית. בגלל זה צחקתי.');
    await G.fade(1); await last(); }
  async function last() {
    const F = G.fin; await G.lines(['ובחוץ, בגשם, מישהו עוד עומד ליד הדחפור.']); for (const n of ['noam', 'eli', 'ima']) if (W.people[n]) W.people[n].visible = false; const v = at('vman', -1.6, -5.2, .3); F.hold(-2.0, -2.6, v); G.P.yaw = Math.PI * 1.98; await G.fade(0); F.mouth = 1; await G.wait(1500); await maya('הוא פותח את הפה, ולא יוצא כלום. הסליל השלישי עוד אצלי.');
    const c = await choose(['לתת לו אותו', 'לשבור אותו', 'לשמור אותו אצלי']); E.reel = c; if (c === 0) { sfx.clunk(); await maya('קח. זה כל מה שנשאר ממך. תשמור עליו.'); } if (c === 1) { sfx.crash(); await maya('עכשיו יש שקט.'); } if (c === 2) await maya('אם תחזור לרחוב הזה, אני אפעיל אותו. וכולם ישמעו אותך.'); F.mouth = 0;
    await G.win('הגפן 13', 'מצאתם את הבית'); await G.fade(1); A40(); await G.lines(['הגפן 9. חצות.', 'ארבעה זוגות נעליים ליד הדלת.', 'והעציץ קיבל מים. הפעם כולם ראו מי השקה.']); finish();
  }
  const A40 = () => { sfx.home(); }, HP = Math.PI / 2;
  function finish() {
    const A = [[true, 'מצאת את אבא', 'מאחורי הבגדים'], [!E.wrong, 'הדלת הנכונה, בפעם הראשונה', E.wrong ? 'הקול הצליח לבלבל אתכם פעם' : 'הקשבת למה שכתוב בבית'], [!E.spoke, 'לא ענית לו אפילו פעם אחת', E.spoke ? 'הוא הוציא ממך תשובה או שתיים' : 'שתיקה מושלמת'], [!!E.mute, 'גילית מוקדם שהוא מפחד משקט', E.mute ? 'כבר לפני הסוף' : 'אפשר לשתוק לו כבר במעלית'], [!!E.w2, 'השעון שלך', 'חמש בדיוק'], [!E.fhits, 'חמקת מהדחפור בלי להיפגע', E.fhits ? 'נפלת, וקמת' : 'שלוש הסתערויות, ואף שריטה'], [true, 'גילית מי השקה את העציץ', 'והבית של 13 נמצא'], [E.reel === 0, 'נתת לקול את הסליל האחרון', E.reel === 0 ? 'גם לו מגיע משהו לשמור' : E.reel === 1 ? 'שברת אותו. שקט' : 'הוא עוד אצלך, למקרה הצורך'], [!!E.brake, 'בלמת את המעלית בלי לפספס', E.brake ? 'שלוש מתוך שלוש' : 'היא נעצרה, וזה מה שחשוב'], [!!D.kid, 'הציורים מהגן', D.kid ? 'הוא שמר את כולם' : 'במגירה השלישית, בחלק 2']], n = A.filter(q => q[0]).length;
    G.end('סוף. תודה ששיחקת בהכתובת.', { rank: n >= 9 ? 'שומרת הבית' : n >= 5 ? 'הבת של אלי' : 'מצאת את הדרך הביתה', items: A });
  }

  /* ---------- נקודות ---------- */
  const mail = () => inT() && X() < 10, pt = (on, x, y, z, r, l, d) => ({ p: [x, y, z + Z0], r, l, on, do: d }), zone = () => Z() < -1 && X() > -.4 ? 'kids' : X() > 1.2 && Z() > -1 ? 'dad' : 'main', H = (zn, ...a) => pt(() => inH() && S.s < 36 && zone() === zn, ...a), one = (...t) => async () => { for (const x of t) await maya(x); };
  const points = [
    pt(mail, 2.7, 1.5, 1.9, 2.9, 'לדבר עם השומר', guardTalk), pt(mail, -2.45, 1.75, .1, 2.6, 'לוח הקומות', board),
    pt(() => mail() && man.visible, -1.5, 1.6, 4.0, 2.2, 'לדבר עם גדעון', async () => gid(S.s < 32 ? 'הוא לא איש רע, דורון. הוא פשוט סופר חבילות.' : 'לכי. אני סופר דקות.')),
    ...[['par1', 1.25], ['par4', 2.55], ['par2', 3.85], ['par3', 5.05]].map(([k, z]) => pt(() => mail() && S.s === 31, -3.6, 1.5, z, 2.1, 'לקרוא את התווית', box4(k))),
    pt(() => mail() && S.s === 32 && !E.lift, 0, 1.3, 0, 2.6, 'לקרוא למעלית', callLift), pt(() => mail() && S.s === 32 && E.lift && Z() < .25, .95, 1.35, -.42, 2, 'לוח הכפתורים', ride),
    ...[10.4, 7.2, 4.0].flatMap(z => [-1, 1].map(s => pt(() => inT() && X() > 15 && X() < 25, 20 + s * 1.2, 1.4, z, 1.5, 'לנסות את הדלת', steel))),
    pt(() => inT() && S.s === 33 && !E.met, 20.55, 1.6, 1.75, 3.2, 'נועם!', meet), pt(() => inT() && S.s === 33 && !!E.met, 20, 1.2, 0, 2, 'לפתוח עם המפתח של הבית', redDoor),
    H('main', .86, .85, 3.05, 1.9, 'הקלטת שברדיו', radio),
    H('main', 1.1, 1.62, 2.4, 2.1, 'התמונות על הקיר', early(() => diff('d1', [[0, 'אבא, נועם, אני. ועוד אחת.'], [0, 'אצלנו יש שלוש תמונות. פה יש ארבע.'], [1, 'זה אנחנו. מהשנה. מישהו צילם אותנו מרחוק.']], 'ארבע תמונות. הוא ראה אותנו גדלים, מרחוק.'))),
    H('main', -.47, 1.98, -2.1, 2.7, 'שעון הקיר', early(() => diff('d2', [[0, 'אצלנו הוא הולך. פה הוא עומד.'], [0, 'שבע בדיוק. כמו השעון של השען, ברחוב.']], 'שבע בדיוק.'))),
    H('main', -.2, 1.62, -.94, 2.0, 'הקווים על הקיר', early(() => diff('d3', [[0, 'יש פה שני קווים שאין אצלנו. גבוהים.'], [0, 'נועם, עשרים ושתיים. מאיה, שש עשרה.'], [1, 'הוא ניחש. כמעט בדיוק.']], 'שני קווים חדשים. הוא ניחש כמה גדלנו.'))),
    H('dad', 2.05, .7, -.55, 1.9, 'המגירה השנייה', early(second)), H('dad', 3.55, 1.3, 3.4, 2.2, 'הארון', wardrobe),
    H('main', -4.5, 1.0, 2.62, 2.4, 'העציץ', one('פלסטיק. לקול לא היה מושג שצמח צריך מים.')), H('main', -3.9, .6, 2.2, 1.8, 'הספה', one('שלושה שקלים, שלט, וחצי ביסלי. הוא העתיק גם את זה.')), H('main', -1.0, 1.3, -3.35, 1.9, 'הפתקים על המקרר', one('אותם פתקים. אותו כתב יד. זה כבר לא מצחיק.')), H('main', -3.28, .97, -3.62, 1.9, 'הכוס ליד הכיור', one('הפוכה על מגבת. את זה הוא עושה לבד.')),
    H('main', -4.5, 1.5, 2.2, 2.0, 'החלון', one('כל העיר, מלמעלה. ואף אחד למטה לא יודע שיש פה סלון.')), H('kids', 1.55, 1.42, -1.07, 2.3, 'הציור על הקיר', one('המעטפה שלי. העתק. המקור מחכה בבית.')), H('kids', 3.95, 1.0, -2.9, 2.2, 'מיטת הקומתיים', one('המצעים שלנו. מלפני עשר שנים. הוא ישן פה לפעמים, למטה.')), H('kids', 3.2, 1.6, -1.07, 2.2, 'כוכבי הלכת', one('שמונה. בדקתי. זה לא זה.')),
    H('main', -.5, 1.4, 3.98, 1.8, 'הדלת', one('ננעלה מאחורינו. היציאה היחידה היא קדימה.')), H('dad', 4.1, .85, 1.0, 1.9, 'שולחן העבודה', one('אותה תוכנית. רק שפה הוא מחק את הכניסה.')), H('dad', 1.3, 1.55, 1.15, 1.7, 'לוח השנה', one('שלושה עשר בדצמבר. גם פה. זה לא שינוי, זה אותו יום.')),
    pt(() => inT() && S.s === 36, 30, 1.5, .4, 2.3, 'לשאול את שניהם', ask), pt(() => inT() && S.s === 36, 29.25, 1.1, 0, 1.7, 'הדלת השמאלית', pickDoor(false)), pt(() => inT() && S.s === 36, 30.75, 1.1, 0, 1.7, 'הדלת הימנית', pickDoor(true)),
    pt(() => inT() && S.s === 38 && X() > 38, 49, 1.35, 5.1, 2.3, 'המתג', lever), pt(() => inT() && S.s === 38 && (E.sil || 0) >= 4, 46.6, 1.6, 4.6, 2, 'לדבר עם אבא', async () => eli('המתג. עכשיו.')),
    pt(() => inT() && S.s === 38 && X() > 38, 42.6, 1.4, 4.8, 1.6, 'הקווים על העמוד', one('גם הוא ספר לילות. בצד השני של העיר, מישהו ספר בדיוק אותו דבר.')), pt(() => inT() && S.s === 38 && X() > 38, 47.3, 1.1, 1.0, 1.9, 'המסכים', one('הרחוב שלנו. הדלת שלנו. החלון שלי.')),
    ...REEL.map(([k, x, y, z]) => pt(() => inT() && !!dk && S.s === 39 && !E.reels[k], x, y, z, 2.1, 'לקחת את הסליל', take(k))),
    { p: [-20.1, 1.5, -.8], r: 3.6, l: 'לדפוק בדלת', on: () => S.s === 40 && W.mode === 'street' && !going, do: door13 },
  ];
  const hints = {
    30: D.trust === 0 ? ['לדבר עם השומר. גדעון איתך.'] : ['שומרים לא אוהבים אחריות. אז לתת לו קצת.', 'לבקש ממנו לחתום.'],
    31: ['לקרוא את התוויות על המדף משמאל.', 'השומר אמר שאין קומה 60. אבל אפשר לכתוב אותה אחרת.', 'שישים ואחת, פחות אחת. והשם הוא שם הרחוב שלנו.'],
    32: ['לקרוא למעלית, להיכנס, ולגשת ללוח הכפתורים.', 'אין כפתור ל־60. אבל יש חץ שיורד קומה אחת.', 'ללחוץ 61, ואז חץ למטה.'], 33: E.met ? ['הדלת האדומה בקצה. המפתח של הבית אצלך.'] : ['נועם בקצה המסדרון, ליד הדלת האדומה.'], 34: ['הרדיו של אבא, ליד הטלוויזיה בסלון.'],
    get 35() { return found() === 4 ? ['הארון בחדר של אבא. ארבע ספרות, לפי הסדר של החדרים.', '4 תמונות, השעה 7, 2 קווים חדשים, השעה 5.'] : ['בתיק יש תמונות מהבית האמיתי. להשוות חדר חדר.', [E.d1 ? '' : 'בסלון: לספור תמונות.', E.d2 ? '' : 'במטבח: להסתכל למעלה, על הקיר.', E.d3 ? '' : 'ליד החדר שלנו: קווי הגובה.', E.d4 ? '' : 'אצל אבא: המגירה השנייה.'].filter(Boolean).join(' ')]; },
    36: ['מה שהיה בקלטות, הקול כבר יודע. צריך לשאול משהו שהיה רק בבית.', 'מה היה כתוב מעל קווי הגובה? מילה במילה.', 'מי שאמר "מי שהגיע לפה, שיחזיר את המפתח" הוא אבא. הדלת הימנית.'], 37: ['לדבר עם אבא.'],
    get 38() { return (E.sil || 0) < 4 ? ['הוא חי מתשובות.', 'בכל פעם לבחור לשתוק.'] : ['המתג על העמוד, ליד המכונות.']; }, get 39() { return !E.esc ? ['הפנס מחזיק אותו רחוק. האדום בקצה המסך אומר מאיזה צד הוא בא.', 'הסלילים: על השולחן הנמוך, ליד המסכים, ובמכונה.'] : ['לחכות עד שהוא קרוב, ורק אז לזוז הצידה.'];  }, 40: ['דרך הפרצה בקיר, עד הסוף. יש שם אור.'],
  };
  let mt = 0;
  function tick(dt) { if (dk && inT()) darkTick(dt); if (W.mode === 'street') { G.fin.tick(dt); const v = W.people.vman; if (v?.visible && G.fin.mouth) { mt += dt; for (const f of v.userData.faces) { const i = f.morphTargetDictionary?.viseme_aa; if (i !== undefined) f.morphTargetInfluences[i] = .5 * Math.max(0, Math.sin(mt * 5)); } } if (S.s === 40 && !going && G.P.x < -17.4 && G.isFree()) door13(); } if (W.room && man.visible) man.update(dt, G.cam, false); }
  // חזרה למשחק שמור
  async function resume() {
    const s = S.s; if (s <= 32) { E.lift = 0; await tower({ x: .3, z: 5.4, yaw: .12 }, MAIL); put('guard', 2.75, 2.35, .3); if (D.trust === 0) { man.floor = 0; man.show(-1.5, Z0 + 4.0, .4, 'Idle', 0); } if (s === 32) T().parts.parcel.visible = false; G.goal(GOALS4[s]); }
    else if (s === 33) { await tower({ x: 20, z: 11, yaw: 0 }, HALL, { hemi: .45 }); put('noam', 20.55, 1.75, 0); G.goal(E.met ? 'לפתוח את הדלת האדומה' : GOALS4[33]); }
    else if (s <= 35) { E.open = 0; await fake({ x: -.55, z: 3.1, yaw: .25 }); put('noam', -1.45, .75, .5); E.tape ? diffGoal() : G.goal(GOALS4[34]); }
    else if (s === 36) { await tower({ x: 30, z: 2.7, yaw: 0 }, DOORS, { hemi: .4, sky: 0xffd9b0 }); put('noam', 31.05, 2.6, -2.7); G.goal(GOALS4[36]); }
    else if (s <= 38) { await deepIn({ x: 46.2, z: 6.9, yaw: 0 }); put('vman', 45.95, 7.9, Math.PI); S.s = 38; if ((E.sil || 0) < 4) { G.goal('הוא רוצה תשובות. לא לתת לו אף אחת'); setTimeout(() => silence(), 2500); } else G.goal('להוריד את המתג, על העמוד'); }
    else if (s === 39) { E.reels ??= {}; if (!E.esc) { await deepIn({ x: 46.2, z: 6.4, yaw: 0 }); darkOn(); G.torch(TORCH); darkGoal(); } else { await tower({ x: 46, z: 6, yaw: 0 }, DEEP); G.busy(true); await (E.esc === 1 ? screens() : fight()); } }
    else { await tower({ x: 46, z: 6, yaw: 0 }, DEEP); await toStreet(); G.fin.place13(); yardPeople(); G.busy(true); free40(); }
  }
  return { points, hints, arrive, tick, resume, target: () => null, SHOTS };
}

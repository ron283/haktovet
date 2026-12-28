// סיפורי הצד של חלק 1: משלוחים, חדר 7, החתול, העסקאות במחתרת, והקלטות של אבא
export const TAPES = {
  1: ['לפני עשר שנים, יום ראשון', 'בדיקה, בדיקה. נועם בן שתים עשרה היום. קניתי לו שעון, ושכחתי לתת לו אותו. הוא במגירה. אם הוא ישמע את זה פעם: המגירה השנייה, נועם. מתחת לגרביים.'],
  2: ['לפני עשר שנים, יום שלישי', 'חתמתי על משהו היום. אמרו לי שזה מסמך של ניקוז. שלושה עמודים על ביוב, ובעמוד הרביעי השם של הרחוב שלנו. אני צריך לקרוא יותר לאט.'],
  3: ['לפני עשר שנים, יום רביעי', 'החבר שלנו ביקש חדר במלון. לילה אחד, הוא אמר. הוא אוהב לשמוע דרך קירות. הוא אומר שככה אנשים הכי כנים, כשהם חושבים שאתה צינור.'],
  4: ['לפני עשר שנים, יום חמישי', 'גדעון ואני רבנו. הוא רצה לספר לכולם. אני רציתי לחכות. בסוף הוא אמר: לך. אני אשמור עליהם. צחקתי. גדעון לא יודע לשמור אפילו על עציץ.'],
  5: ['לפני עשר שנים, הלילה', 'אני כותב עכשיו פתק וקורע אותו לשניים. חצי אחד לנועם, חצי אחד למאיה. לבד, אף אחד מהם לא יפתור את זה. זה הרעיון. שלא יהיו לבד.'],
};

const PARCELS = [
  ['p1', 'חבילה כבדה. כתוב: "לגברת אזולאי. הדלת בצבע של השפתון שלי."', 11],
  ['p2', 'מעטפה מרופדת. כתוב: "לדוקטור שטרן. אני גר מתחת לעין."', 15],
  ['p3', 'קופסה קטנה. כתוב: "לשולי. הבית האחרון לפני ההריסה."', 17],
];

export function makeSide(G) {
  const { say, choose, sfx, W, S } = G, Q = S.side ??= {}; S.tapes ??= [];
  const noam = t => say('נועם', t), who = (n, k, src) => t => say(n, t, W[src][k]);
  const hadasa = who('הדסה', 'hadasa', 'people'), ziko = who('זיקו', 'ziko', 'folk'), rosa = who('רוזה', 'rosa', 'folk'), baruch = who('ברוך', 'baruch', 'folk'), boris = who('בוריס', 'boris', 'folk'), noa = who('נועה', 'noa', 'folk');
  const task = (k, t, done) => { Q.tasks ??= {}; Q.tasks[k] = [t, !!done]; G.badge(); if (!done) { sfx.msg(); G.toast('משימת צד חדשה בתיק'); } else G.win('כל הכבוד!', 'משימת צד הושלמה', 1); G.sideNote(); G.save(); };

  async function tape(n) {
    if (S.tapes.includes(n)) return; S.tapes.push(n); sfx.clunk(); await G.wait(300);
    await say('קלטת של אבא', TAPES[n][0] + '. ' + TAPES[n][1]); G.badge(); G.win(`קלטת ${S.tapes.length} מתוך 5`, S.tapes.length === 5 ? 'אספת את כולן' : '', 1); G.save();
  }

  /* ---------- משלוחים ---------- */
  async function scooter() {
    if (!Q.tasks?.parcels) {
      await noam('נשארו לי עוד שלושה משלוחים לרחוב הזה. ואף אחד לא כתב מספר בית. ברור.');
      Q.left = ['p1', 'p2', 'p3']; task('parcels', 'לחלק שלוש חבילות ברחוב. הכתובות הן חידות.'); await parcels(); return;
    }
    if (Q.left?.length) return parcels();
    await noam(S.s < 7 ? 'הארגז ריק. נשארה רק החבילה של 13.' : '"אל תיסע הביתה". נחמד.');
  }
  const parcels = () => G.card('<h2>בארגז</h2><ul>' + PARCELS.filter(p => Q.left.includes(p[0])).map(p => `<li>${p[1]}</li>`).join('') + '</ul>');
  const doors = {
    11: async () => {
      await say('גברת אזולאי', 'סוף סוף! שקט, קיפי, זה רק השליח. הוא לא נושך. הוא שופט.');
      await say('גברת אזולאי', 'שמעת שהורסים אותנו? אני גרה פה ארבעים שנה. אתמול עמד פה איש עם כובע, ושאל אותי שאלה אחת.');
      const c = await choose(['מה הוא שאל?', 'איך הוא נראה?']);
      if (c) await say('גברת אזולאי', 'כמו מישהו שלא ישן. מאז שנות התשעים.');
      await say('גברת אזולאי', 'הוא שאל אם הילדה מבית 9 כבר חזרה מבית הספר. כל יום הוא שואל. אמרתי לו: אדוני, תשאל את אבא שלה. הוא אמר: זה בדיוק מה שאני עושה.');
      await noam('(הילדה מבית 9. זאת מאיה.)');
    },
    15: async () => {
      await say('ד"ר שטרן', 'מתחת לעין, הא? פתרת. רוב השליחים משאירים את זה אצל השכנים.');
      await noam('למה יש לך מצלמה כזאת גדולה?');
      await say('ד"ר שטרן', 'בגלל הקיר. שם, לידי. לפני שנה ראיתי אותו זז. אשתי אמרה שאני צריך לישון. קניתי מצלמה, והיא אמרה שאני צריך אישה אחרת.');
      const c = await choose(['ומה המצלמה תפסה?', 'קיר לא זז.']);
      if (c) await say('ד"ר שטרן', 'גם אני אמרתי ככה. לפני שנה.');
      await say('ד"ר שטרן', 'פעם בחודש, בארבע לפנות בוקר, המצלמה כבה לחמש דקות. וכשהיא חוזרת, יש על המדרכה טביעות נעליים רטובות. יוצאות. אף פעם לא נכנסות.');
    },
    17: async () => {
      await say('שולי', 'אני לא מוכרת.');
      await noam('אני רק שליח.'); await say('שולי', 'אה. כולם חתמו, אתה יודע? כל הרחוב. חוץ ממני. הראו לי את המכתב של ההריסה, אז ביקשתי לראות מי חתום עליו.');
      await noam('ומי חתום?');
      await say('שולי', 'השם היה מרוח. ראיתי רק את השם הפרטי. אלי.'); sfx.sting(); await noam('...');
      await say('שולי', 'קח. זה היה בתיבת הדואר שלי, עם השם שלך. כבר שבוע אני מחכה ששליח בשם נועם יופיע. איזה סיכוי.');
      await tape(2);
    },
  };
  const ring = n => async () => {
    sfx.key(); await G.wait(500);
    if (Q['d' + n]) return void await say('אינטרקום', { 11: 'קיפי, שקט! ...כבר קיבלתי, חמוד. לילה טוב.', 15: 'אם אתה הקיר, אני מצלם.', 17: 'אני עדיין לא מוכרת.' }[n]);
    if (!Q.left?.length) return void await noam('אין לי משהו בשבילם. אולי בארגז של הקטנוע.');
    const L = PARCELS.filter(p => Q.left.includes(p[0])), c = await choose([...L.map(p => p[1].split('כתוב: ')[0].trim().replace('.', '')), '(ללכת)'], 1);
    if (c >= L.length) return; if (L[c][2] !== n) { sfx.bad(); await say('אינטרקום', 'זה לא שלי. ותקרא מה כתוב, זה לא קישוט.'); return; }
    Q.left = Q.left.filter(x => x !== L[c][0]); Q['d' + n] = 1; await doors[n](); G.save();
    if (!Q.left.length) { task('parcels', 'לחלק שלוש חבילות ברחוב.', 1); await noam('זהו. שלושתם אמרו לי משהו על הרחוב הזה, ואף אחד מהם לא נשמע מופתע.'); }
  };

  /* ---------- חדר 7 ---------- */
  async function hotel() {
    if (!Q.h) {
      await hadasa('אין חדרים. יש חדרים, אבל אין.'); await noam('אני לא מחפש חדר.');
      await hadasa('אז אתה הראשון השנה. תגיד, אתה שליח? אני צריכה שליח. בשביל חדר 7.');
      await hadasa('האורח בחדר 7 נכנס ללילה אחד. לפני עשר שנים. משלם כל חודש, במזומן, מתחת לדלת. אף פעם לא ראיתי אותו.');
      const c = await choose(['אף פעם לא דפקת לו?', 'אולי הוא מת.']);
      await hadasa(c ? 'מתים לא מתלוננים על המרק, חמוד.' : 'דפקתי. הוא לא פותח. אבל הוא עונה. בדפיקות. על הצינור.');
      await hadasa('הצינור הזה, פה בקיר, עולה ישר אליו. הוא דופק, ואם אתה חוזר אחריו בדיוק, הוא מדבר. אני כבר זקנה. הקצב בורח לי.');
      Q.h = 1; task('hotel', 'לדבר עם האורח מחדר 7, דרך הצינור ליד הכניסה למלון.');
    } else if (Q.h === 1) await hadasa('הצינור, חמוד. משמאל לדלת. תקשיב טוב, ותחזור אחריו.');
    else if (Q.h === 2) { await noam('הוא אמר שהמרק היה מלוח.'); await hadasa('עשר שנים, וזה מה שיש לו להגיד. ...איך הקול שלו?'); await noam('נעים. כמו ברדיו.'); await hadasa('אז למה יש לך צמרמורת?'); Q.h = 3; task('hotel', 'לדבר עם האורח מחדר 7.', 1); }
    else await hadasa('אם תרצה חדר, 8 פנוי. הקירות דקים.');
  }
  async function pipe() {
    if (!Q.h) return void await noam('צינור ישן. מישהו דופק עליו מלמעלה. שלוש דפיקות, הפסקה, שלוש דפיקות.');
    if (Q.h > 1) return void await noam('שקט. אבל אני די בטוח שהוא מקשיב.');
    if (!await G.knock()) return;
    await say('הקול מהצינור', 'סוף סוף מישהו עם קצב.'); await noam('מי אתה?');
    await say('הקול מהצינור', 'אורח. כולנו אורחים ברחוב הזה. חלק מאיתנו פשוט משלמים בזמן.');
    const c = await choose(['למה אתה לא יוצא?', 'אתה מכיר את אלי?', '(לא להגיד לו כלום)']);
    await say('הקול מהצינור', ['למה לצאת? מפה שומעים הכול. למשל, שאתה דורך יותר חזק על רגל שמאל.', 'איזו שאלה יפה. תשאל אותי אותה שוב, אחר כך. כשנכיר.', 'שתיקה. חכם. אבא שלך אף פעם לא ידע לשתוק.'][c]);
    if (c === 2) { sfx.sting(); await noam('מה אמרת?'); }
    await say('הקול מהצינור', 'משהו נופל אליך. ותמסור להדסה שהמרק היה מלוח.'); Q.h = 2; Q.voice = 1; await tape(3); G.save();
  }

  /* ---------- החתול ---------- */
  const ROUTE = [[-6.2, 8.4], [-2.6, 2.2], [2.4, -1.6], [6.2, -4.6], [2, -7], [-5.6, -6.9], [-6.75, -5.9]];
  async function cat() {
    if (Q.cat === undefined) { sfx.clue(); await noam(S.s === 7 ? 'גם אתה ראית אותו, אה? האוזניים שלך למטה.' : 'היי. גם אתה עובד בלילות?'); await noam('הוא מסתכל עליי, ואז על הרחוב. ואז שוב עליי. בסדר, הבנתי.'); Q.cat = 0; task('cat', 'לעקוב אחרי החתול.'); }
    else if (Q.cat >= ROUTE.length) await noam('עבודה טובה. אתה השוטר היחיד ברחוב.'); else await noam('אני בא, אני בא.');
  }
  const tickCat = (P, dt) => { // החתול מתקדם לתחנה הבאה כשמתקרבים אליו
    const c = W.cat; if (!c || Q.cat === undefined) return; const i = Math.min(Q.cat, ROUTE.length - 1), [x, z] = ROUTE[i], dx = x - c.position.x, dz = z - c.position.z, d = Math.hypot(dx, dz), y = Math.abs(x) > 4.95 ? .16 : 0;
    if (d > .08) { const s = Math.min(d, dt * 1.7); c.position.x += dx / d * s; c.position.z += dz / d * s; const gy = Math.abs(c.position.x) > 4.95 ? .165 : .01; c.position.y += (gy - c.position.y) * Math.min(1, dt * (c.position.y > gy + .2 ? 6 : 14)); }
    else { c.position.y = y + .005; if (Q.cat < ROUTE.length && Math.hypot(P.x - x, P.z - z) < 2.7) { Q.cat++; if (Q.cat === ROUTE.length) { sfx.clue(); G.toast('החתול מגרד בארגז'); } else sfx.tap(); G.save(); } }
  };
  async function crate() {
    if ((Q.cat ?? 0) < ROUTE.length) return void await noam('ארגז עץ ישן. נעול בחבל. מישהו גירד אותו.');
    if (Q.crate) return void await noam('ריק. חוץ משערות של חתול.');
    Q.crate = 1; sfx.paper(); await noam('יש פה שמיכה, קופסת סרדינים פתוחה, ותמונה של שני ילדים. אני ומאיה. מישהו ישב פה. הרבה פעמים.'); await noam('הסרדינים טריים.'); await tape(4); task('cat', 'לעקוב אחרי החתול.', 1);
  }

  const st = S0 => S0, street = () => S.s < 10;
  const points = [
    { p: [1.7, .9, 22.4], r: 2.4, l: 'הארגז של הקטנוע', on: () => street() && S.s !== 7, do: scooter },
    ...[[11, 2.2], [15, -3.9], [17, -17]].map(([n, z]) => ({ p: [-7.85, 1.4, z], r: 2.1, l: 'לצלצל בדלת', on: () => street() && S.s !== 7 && !G.chasing(), do: ring(n) })),
    { p: [7.2, 1.55, -8.9], r: 2.7, l: 'לדבר עם הדסה', on: () => street() && W.people.hadasa && !G.chasing(), do: hotel },
    { p: [7.75, 1.4, -13], r: 2.2, l: 'הצינור', on: () => street() && !G.chasing(), do: pipe },
    { p: () => [W.cat.position.x, W.cat.position.y + .3, W.cat.position.z], r: 2, l: 'החתול', on: street, do: cat },
    { p: [-7.4, .5, -5.95], r: 1.9, l: 'ארגז העץ', on: street, do: crate },
  ];

  /* ---------- המחתרת: אחותו של זיקו ---------- */
  async function zikoQuest() { // מחזיר אמת אם השיחה טופלה כאן
    if (Q.z === undefined && S.s >= 12) {
      await ziko('רגע. אתה שליח, נכון? אתה מביא דברים לאנשים?'); await noam('בערך.');
      await ziko('אחותי נועה. היא עובדת אצל ברוך, "מתקן הכול". לא כי היא רוצה. לקחתי ממנו משהו פעם, והיא משלמת במקומי. כבר שנה.');
      const c = await choose(['אני אדבר איתו.', 'מה לקחת לו?']); if (c) await ziko('תפוז. אמיתי. מלמעלה. אתה לא מבין מה זה תפוז פה.');
      await ziko('אם תוציא אותה, אני חייב לך. ואני אף פעם לא חייב לאנשים.'); Q.z = 1; task('noa', 'לשחרר את נועה מברוך, "מתקן הכול".'); return true;
    }
    if (Q.z === 6) { await ziko('היא צועקת עליי כבר עשר דקות. זה הכי טוב שהיה לי השנה.'); await ziko('קח. מצאתי את זה פעם מאחורי הלוקרים. וכשתצטרך שמישהו יעשה רעש, אני האיש.'); Q.z = 7; task('noa', 'לשחרר את נועה.', 1); await tape(1); return true; }
    return false;
  }
  async function baruchTalk() {
    if (!Q.z) return void await baruch('אם זה שבור, זה אצלי. אם זה לא שבור, תן לי דקה.');
    if (Q.z === 1) {
      await noam('באתי בקשר לנועה.'); await baruch('הטובה שלי. ידיים של מנתחת. מה איתה?'); await noam('כמה היא חייבת?');
      await baruch('תפוז אחד. ושנה ריבית.'); const c = await choose(['זה תפוז!', 'מה אתה צריך באמת?']);
      if (!c) await baruch('בדיוק! תפוז! אתה מתחיל להבין!');
      await baruch('אני בונה פנס איתות לרכבת. הרכבת היחידה שעוד עובדת. חסרה לי נורה אדומה. אחת. תביא נורה, תיקח את נועה.'); await baruch('רוזה מהמרק תלתה אחת מעל הסיר. היא אומרת שזה עושה תיאבון.'); Q.z = 2; task('noa', 'להביא לברוך נורה אדומה. לרוזה, במרק, יש אחת.');
    } else if (Q.z < 5) await baruch('נורה. אדומה. עגולה. לא קשה.');
    else if (Q.z === 5) { await baruch('תראה איזה יופי. אדום כמו חטא.'); await baruch('נועה! את משוחררת. ...קחי את המברג הטוב. אל תגידי לאף אחד.'); await noa('הוא באמת נתן לך? בשבילי?'); await noa('אני נועה. ואתה השליח שכולם מדברים עליו. תיזהר ממי שמדבר עליך יפה.'); await noa('הרכבת, אגב. עכשיו היא תיסע. אם תצטרך לברוח, היא מחכה במנהרה מאחורי המרק.'); Q.z = 6; task('noa', 'לספר לזיקו שנועה חופשייה.'); }
    else await baruch('שקט פה בלעדיה. אף אחד לא מתקן אותי.');
  }
  async function noaTalk() { await noa(!Q.z ? 'אל תיגע בזה, זה חם. גם בזה.' : Q.z < 5 ? 'אם באת להציל אותי, קח מספר.' : 'תגיד לזיקו שהוא מת. באהבה.'); }
  async function rosaTalk() {
    if (!Q.z || Q.z === 1) { await rosa('מרק היום: כתום.'); await noam('כתום זה טעם?'); await rosa('כתום זה מה שיש.'); return; }
    if (Q.z === 2) {
      await noam('אני צריך את הנורה האדומה שלך.'); await rosa('ואני צריכה את המצקת שלי. חודש אני מוזגת עם נעל.'); await noam('עם נעל?'); await rosa('נקייה.');
      await rosa('בוריס, השומר של הלוקרים, לקח לי אותה. הוא החליט שמצקת היא נשק. תחזיר לי אותה, והנורה שלך.'); Q.z = 3; task('noa', 'להחזיר לרוזה את המצקת. בוריס, ליד הלוקרים, לקח אותה.');
    } else if (Q.z === 3) await rosa('עם נעל, חמוד. עם נעל.');
    else if (Q.z === 4) { await rosa('המצקת שלי! בוא תטעם מרק של בני אדם.'); await noam('...זה באמת כתום.'); await rosa('אבא שלך היה אומר שזה הטעם של אור. הוא היה חולם, אבא שלך. קח את הנורה.'); Q.z = 5; sfx.good(); task('noa', 'להביא את הנורה האדומה לברוך.'); }
    else await rosa('כתום?');
  }
  async function borisTalk() {
    if (Q.z === 3) {
      await noam('יש לך מצקת של רוזה.'); await boris('נשק קהה. סעיף ארבע.'); await noam('זאת מצקת.');
      await boris('הכול נשק, אם אתה מאמין בעצמך. טוב. משעמם לי. נשחק. שלוש כוסות, כדור אחד. תעקוב, תזכה.');
      if (!await G.cups()) return void await boris('לאט מדי. תחזור כשתתעורר.');
      await boris('עיניים טובות. לאבא שלך היו כאלה. הוא ניצח אותי בזה כל ערב, במשך שנה.'); await boris('קח את המצקת. לא ראיתי כלום. אני שומר, זה התפקיד שלי.'); Q.z = 4; sfx.good(); task('noa', 'להחזיר לרוזה את המצקת.');
    } else await boris(S.s < 14 ? 'תג? אין תג? אז אין לוקרים.' : 'אדם כץ. דרגה 1. עבור. ...אתה לא נראה כמו אדם.');
  }
  async function hidden() { Q.t5 = 1; await noam('יש משהו תקוע מתחת לקרון. קלטת. ועליה מצוירת מעטפה.'); await tape(5); }

  const Z = 300, Y = -7.4, hall = () => S.s >= 11 && S.s <= 14;
  const hallPoints = [
    { p: [5.9, Y, Z - 16.4], r: 2.8, l: 'לדבר עם ברוך', on: hall, do: baruchTalk }, { p: [5.9, Y, Z - 18.8], r: 2.6, l: 'לדבר עם נועה', on: () => hall() && !(Q.z >= 6), do: noaTalk },
    { p: [5.9, Y, Z - 33.4], r: 2.8, l: 'לדבר עם רוזה', on: hall, do: rosaTalk }, { p: [3.4, Y + .3, Z - 80.8], r: 3, l: 'לדבר עם בוריס', on: hall, do: borisTalk },
    { p: [-8, Y - 1.2, Z - 60.5], r: 2.6, l: 'משהו מתחת לקרון', on: () => S.s >= 11 && !Q.t5, do: hidden },
  ];

  // סצנה סודית למי שמצא את כל הקלטות
  async function secret() {
    if (S.tapes.length < 5) return; const alma = who('אלמה', 'alma', 'folk');
    await alma('רגע. מה זה בכיס שלך? ...אלה הקלטות. כל החמש?'); await alma('הוא אמר לי: אם הילד ימצא את כולן, תני לו את האחרונה. לא חשבתי שמישהו ימצא את כולן.');
    sfx.clunk(); await G.wait(400);
    await say('הקלטת השישית', 'נועם. אם הגעת לפה, אז הקשבת. לכל אחד. אפילו לחתול. לכן אני סומך עליך עם האמת.');
    await say('הקלטת השישית', 'האיש עם הכובע לא עומד מתחת לחלון שלכם כדי לתפוס אתכם. ביקשתי ממנו לעמוד שם. גדעון הוא הסנדק שלך.'); sfx.sting();
    await noam('אבל הוא רדף אחריי. כל הלילה.'); await alma('הוא רדף אחרי מי שרדף אחריך.'); await noam('...הסרדינים. הארגז. זה היה הוא.'); Q.secret = 1; G.save();
  }
  // איזה סיפורי צד שייכים לכל מקום. אחרי שיוצאים ממנו, מה שלא הושלם נסגר ולא נשאר תלוי בתיק
  const AREA = { street: ['parcels', 'hotel', 'cat'], hall: ['noa'] }, shut = k => S.s >= (k === 'noa' ? 15 : 9);
  const list = () => Object.entries(Q.tasks || {}).filter(([k, t]) => t[1] || !shut(k)).map(e => e[1]);
  const openIn = a => AREA[a].filter(k => Q.tasks?.[k] && !Q.tasks[k][1]).map(k => Q.tasks[k][0]), unseen = a => AREA[a].filter(k => !Q.tasks?.[k]).length;
  // לפני נקודת אל־חזור: מראים מה עוד פתוח, ונותנים לבחור. מחזיר אמת אם ממשיכים
  async function leave(a) {
    Q.go ??= {}; if (Q.go[a]) return true; const L = openIn(a), n = unseen(a); if (!L.length && !n) return true;
    let on = false; const street = a === 'street', p = G.card(`<h2>רגע לפני שממשיכים</h2><p>מכאן ${street ? 'יורדים מתחת לרחוב' : 'מתחילה הבריחה'}, ואי אפשר לחזור${L.length ? ' ולהשלים' : ''}.</p>${L.length ? '<h3>עוד לא סיימת</h3><ul>' + L.map(t => `<li>${t}</li>`).join('') + '</ul>' : ''}${n ? `<p>${L.length ? 'ויש פה גם' : 'יש פה'} ${n === 1 ? 'סיפור צד אחד שעוד לא מצאת' : n + ' סיפורי צד שעוד לא מצאת'}.</p>` : ''}<button id="goon">להמשיך בסיפור</button>`, L.length ? 'לחזור ולסיים' : 'לחזור ולחפש');
    document.getElementById('goon').onclick = () => { on = true; document.getElementById('cclose').click(); }; await p; if (on) { Q.go[a] = 1; G.save(); } return on;
  }
  return { points, hallPoints, tickCat, zikoQuest, secret, list, leave, Q };
}

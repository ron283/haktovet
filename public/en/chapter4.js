import * as THREE from 'three';
export const CH4 = 30;
export const GOALS4 = {
  30: "Get past the guard",
  31: "Find the package that goes to floor 60",
  32: "Take the elevator to floor 60",
  33: "Find Noam",
  34: "Listen to the tape in the radio",
  35: "Find what Dad changed in each room",
  36: "Work out which door Dad is behind",
  37: "Talk to Dad",
  38: "Pull the switch",
  39: "Get the contract out of the Voice's hands",
  40: "The height marks, on the wall",
};
const DIFF = [['d1', "Living room", "Four pictures"], ['d2', "Kitchen", "The clock stopped at 7"], ['d3', "Our room", "Two new lines"], ['d4', "Dad's room", "My watch is set to 5"]];
export const CODE4 = '4725';
const WATCH2 = `<div class="watch"><svg viewBox="0 0 200 260" role="img" aria-label="A small wristwatch, stopped at five"><defs><radialGradient id="wd2" cx=".4" cy=".35"><stop offset="0" stop-color="#fffdf4"/><stop offset="1" stop-color="#e8dcc8"/></radialGradient><linearGradient id="wm2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3dfb0"/><stop offset=".5" stop-color="#a8843f"/><stop offset="1" stop-color="#e9cf95"/></linearGradient></defs><path d="M76 0h48l5 74H71zM71 186h58l-5 74H76z" fill="#7c2430"/><path d="M83 0v66M117 0v66M83 194v66M117 194v66" stroke="#d79a9a" stroke-width="2" stroke-dasharray="5 4"/><circle cx="100" cy="130" r="66" fill="url(#wm2)"/><circle cx="100" cy="130" r="56" fill="url(#wd2)" stroke="#8a6f3a" stroke-width="2"/>${Array.from({ length: 12 }, (_, i) => `<path d="M100 80V${i % 3 ? 86 : 91}" stroke="#33302a" stroke-width="${i % 3 ? 2 : 4}" transform="rotate(${i * 30} 100 130)"/>`).join('')}<path d="M100 134V104" stroke="#22201c" stroke-width="6" stroke-linecap="round" transform="rotate(150 100 130)"/><path d="M100 136V86" stroke="#22201c" stroke-width="4" stroke-linecap="round"/><circle cx="100" cy="130" r="4" fill="#7c2430"/></svg>Maya, sixteen.<br>I stopped it at the hour you were born.<br>So you know I remember.</div>`;
const SHOTS = `<h2>The photos I took this morning</h2><div class="shots">${[['h1', 'The living room'], ['h2', 'The kitchen'], ['h3', 'Outside our room'], ['h4', "Dad's room"]].map(([f, t]) => `<figure><img src="./en/tex/${f}.webp" alt="${t}"><figcaption>${t}</figcaption></figure>`).join('')}</div>`;

export function makeChapter4(G) {
  const { say, choose, card, sfx, W, S, man } = G, Z0 = G.RZ, E = S.eve ??= {}, D = S.day ??= {};
  const P = G.P, T = () => W.tower, who = n => T()?.people[n] || W.home?.people[n], np = n => (W.room?.people[n]?.visible ? W.room.people[n] : null);
  const maya = t => say("Maya", t), noam = t => say("Noam", t, np('noam')), eli = t => say("Dad", t, np('eli')), guard = t => say("The guard", t, np('guard')), vman = t => say("The Voice", t, np('vman')), lift = t => say("The Voice, in the elevator", t), gid = t => say("Gideon", t, man.visible ? man.p : null), tape = t => say("Dad's tape", t);
  const clue = (k, t) => { if (!S.clues.some(c => c[0] === k)) { S.clues.push([k, t]); G.badge(); sfx.clue(); G.toast("Added to your bag"); } G.save(); };
  const inT = () => W.room && W.room === W.tower, inH = () => W.room && W.room === W.home, X = () => G.P.x, Z = () => G.P.z - Z0;
  const found = () => DIFF.filter(d => E[d[0]]).length;
  const diffList = () => `<ul class="ltr">${DIFF.map(d => `<li class="${E[d[0]] ? 'ok' : ''}">${E[d[0]] ? `<span>${d[2]}</span>` : `<q>${d[1]}</q>`}</li>`).join('')}</ul>`;
  const diffGoal = quiet => { if (found() === 4) return G.goal("Enter the code in Dad's wardrobe", diffList()); G.goal(GOALS4[35], diffList()); if (quiet) G.quietGoal(); };

  
  const MAIL = [[-2, 2.6, 1.8, 0xeaf6ff, 9, 8], [1.2, 2.6, 1.8, 0xeaf6ff, 9, 8], [-2, 2.6, 4.9, 0xeaf6ff, 8, 8], [1.2, 2.6, 4.9, 0xeaf6ff, 8, 8], [0, 2.2, -1.1, 0xffd9a0, 4, 4]], HALL = [[20, 2.5, 11.6, 0xeaf6ff, 6, 6], [20, 2.5, 8.8, 0xeaf6ff, 6, 6], [20, 2.5, 5.6, 0xeaf6ff, 6, 6], [20, 2.5, 2.4, 0xeaf6ff, 6, 6], [20, 1.9, .9, 0xffc98a, 4, 4]], DOORS = [[30, 2.3, 1.6, 0xffc47a, 8, 7]], DEEP = [[42.2, 2.7, 2.2, 0xffcf95, 9, 9], [47.2, 2.7, 2.4, 0xffcf95, 9, 9], [50, 2.7, 5.2, 0xffcf95, 9, 9], [45.4, 2.7, 6.6, 0xffcf95, 9, 9], [47.3, 1.3, 1.6, 0x7fb4ff, 3, 5], [50.8, 1.5, 4.4, 0xff6a45, 3, 5]];
  const HOME = [[-2.4, 2.0, 1.9, 0xffc98f, 11, 8], [-2.75, 2.0, -1.25, 0xffc98f, 8, 7], [2, 2.0, -2.2, 0xffc98f, 7, 7], [2.9, 2.0, 1.4, 0xffc98f, 7, 7], [-4.1, 1.5, .95, 0xffb870, 5, 5]];
  const tower = async (at, lamps, o = {}) => { await G.enterRoom(await G.loadTower(), 'a', { at, lamps, hemi: .55, sky: 0xc9d6ea, ex: 1.2, envz: -1.5, ...o }); hide('home'); };
  const fake = async at => { const R = await G.loadHome(); await G.enterRoom(R, 'b', { at, lamps: HOME, hemi: .5, sky: 0xffdcb4, ex: 1.2, envx: -1, envz: -1 }); hide(); R.solids = []; R.hinge('dadDoor', 1.2, -.075, 1.75, 0); R.parts.key.visible = false; R.parts.gift.visible = !E.d4; R.parts.gift.position.set(0, 0, 0); R.parts.drawer.position.set(0, 0, 0); G.night(1); };
  const hide = () => { for (const R of [W.home, W.tower]) if (R) for (const p of Object.values(R.people)) p.visible = false; };
  const put = (n, x, z, ry, y = 0) => { const p = W.room.people[n] ?? G.person(n, W.room); p.position.set(x, y, z + Z0); p.rotation.y = ry; p.userData.home = ry; p.visible = true; return p; };
  const cut = async f => { await G.fade(1); await f(); await G.fade(0); };

  
  async function arrive() {
    G.busy(true); S.s = CH4; G.save(); await G.lines(["Part 3: The Tower", "The North Tower, delivery entrance.", "Maya waited all day for the shift to change."]);
    await tower({ x: .3, z: 6.2, yaw: .12 }, MAIL); put('guard', 2.75, 2.35, .3); if (D.trust === 0) { man.show(-1.5, Z0 + 4.0, .4, 'Idle', 0); man.floor = 0; }
    await G.fade(0); G.busy(false); G.goto(30); await maya("Box in hand, back straight. Nobody looks at the person holding a box.");
  }
  async function guardTalk() {
    if (S.s > 30) return void await guard(S.s === 31 ? "The shelf on the left. And don't mess up my order." : "The elevator is behind me. It's slow, but it gets there.");
    await guard("Deliveries until six. It's ten past six.");
    if (D.trust === 0 && man.visible) { await gid("She's with me, Doron."); await guard("Mister Gideon. I didn't see you. Nobody ever sees you."); }
    else for (; ;) { const c = await choose(["Then sign here that you held it up.", "I'm Eli Barak's daughter.", "I just need the bathroom."]); if (c === 0) { await guard("I don't sign anything. I once signed for a package, and there was an iguana in it."); break; } await guard(c === 1 ? "There's nobody here by that name. And if there were, I'd have to report it. So let's try again." : "There's a gas station across the street. Try again?"); }
    await maya("Sixty."); await guard("There's no sixty. There's fifty nine, and there's sixty one."); await maya("And what's between them?"); await guard("A ceiling."); await choose(["So how do I get up?", "Then why do I have an address for it?"]);
    await guard("There's a rule: a courier goes up with one package, and only to the floor written on it. Pick one off the shelf and go up."); G.goto(31);
  }
  async function board() { if (S.s <= 31) { await maya("Sixty two. Sixty one. Fifty nine."); await maya("Someone erased a floor, and counted on nobody counting."); } else await maya("North Fund, management. Archive. And below that, a dentist. All in the same tower."); }
  const PARC = { par1: ["Rimon and Partners. Floor twenty two, deliver by hand.", "Lawyers. Not today."], par2: ["Shaked Clinic. Floor thirty five, keep refrigerated.", "That's not it. And it's leaking."], par3: ["G. Alon. Floor forty eight, fragile.", "Architects. No."], par4: ["A. Gefen. Floor sixty one. Leave one floor below."] };
  const box4 = k => async () => {
    await maya(PARC[k][0]); if (k !== 'par4') return void await maya(PARC[k][1]);
    await maya("Gefen isn't a last name. It's our street."); if (await choose(["Take it", "Leave it, and think a little more"], 1)) return;
    sfx.clunk(); T().parts.parcel.visible = false; await maya("Sixty one, minus one. He still orders deliveries."); await G.win("That's the package", "A. Gefen, floor 60"); clue('parcel', "A package for \"A. Gefen\", floor 61, leave one floor below."); G.goto(32);
  };

  
  async function callLift() { sfx.clunk(); G.busy(true); await Promise.all([T().slide('doorL', -.93, 0, 0, 1100), T().slide('doorR', .93, 0, 0, 1100)]); E.lift = 1; G.busy(false); }
  async function ride() {
    if (!await G.floors()) return; G.busy(true); await Promise.all([T().slide('doorL', 0, 0, 0, 1000), T().slide('doorR', 0, 0, 0, 1000)]); G.P.yaw = 0; G.cityRide(1); await G.wait(1400);
    await lift("Good evening, Maya."); await lift("Floor sixty. For ten years nobody has pressed that. Except the one who lives there.");
    const c = await choose(["Is my dad there?", "Where is Noam?", "(say nothing)"]);
    if (c === 0) await lift("Good question. Ask me more. I love it when people ask."); if (c === 1) await lift("Around. He knocked on every door. Sweet of him."); if (c === 2) { E.mute = 1; await lift('...'); await lift("Say something. I don't like it when nobody says anything. It's like... a hole."); await maya("(Interesting.)"); }
    await lift("I built him a gift up there. A whole house. Every spoon in its place. And he never said thank you.");
    await lift("But first, let's see how you feel about heights."); sfx.clunk(); G.dimRoom(.4); await G.wait(500); await maya("What's that? Why are we going down?"); const bad = await G.brake(); E.brake = bad ? 0 : 1; G.dimRoom(1); await G.wait(300); await lift("...Not bad."); G.cityRide(1); await G.wait(1500);
    sfx.bell(); await G.wait(500); await G.fade(1); G.cityRide(0); await tower({ x: 20, z: 12.1, yaw: 0 }, HALL, { hemi: .45 }); put('noam', 20.55, 1.75, 0); await G.fade(0); G.busy(false); G.goto(33);
   
  }
  const steel = async () => { sfx.clunk(); await maya("Locked. And not a sound from the other side. As if there's only a wall behind the door."); };

  
  async function meet() {
    await noam("Took you long enough."); await maya("...Noam."); const c = await choose(["Hug him", "Yell at him", "The word first"]);
    if (c === 0) { await noam("You're crushing my shoulder."); await maya("Get used to it."); } if (c === 1) { await maya("A whole night! I waited by the door a whole night!"); await noam("I know. You're right. Keep going, I deserve it."); } if (c === 2) { await noam("Falafel."); await maya("Falafel. Now we can hug."); }
    
    await maya("I have something for you. From Dad. For your twelfth birthday."); await choose(["Give him the watch"], 1); sfx.paper(); await G.wait(500); await noam("It's ticking."); await maya("Someone's been winding it. All these years."); E.watch = 1; await G.win("The watch arrived", "Ten years late"); S.clues = S.clues.filter(q => q[0] !== 'watch');
    await noam("I tried all the doors. There's concrete behind them. This hallway is a stage set."); await noam("Except the last one. That one has a real lock."); await maya("Noam, that's our door. With the scratch from the bicycle."); E.met = 1; G.goal("Open the red door"); G.save();
  }
  async function redDoor() {
    if (!E.met) return void await maya("This door... wait. Noam first."); sfx.key(); await G.wait(500); sfx.clunk(); G.busy(true); await G.fade(1);
    await fake({ x: -.55, z: 3.1, yaw: .25 }); put('noam', -1.45, .75, .5); await G.wait(300); await G.fade(0); G.busy(false); S.s = 34; await noam("It's home."); await maya("It's not home. Our home is on the ground floor."); await maya("Someone built it again. Every spoon.");
    await noam("Dad's radio. There's a tape in it, ready to play."); G.goto(34);
  }

  
  async function radio() {
    if (E.tape) { if (await choose(["Listen again", "Not now"], 1)) return; } sfx.clunk(); await G.wait(500);
    await tape("If you're hearing this, you're both here. And he isn't."); await tape("He built me our house, so I'd stop trying to get out. And I changed four things in it. One in every room.");
    await tape("The real door is behind my clothes, in the wardrobe. The code is four numbers, in this order: living room, kitchen, your room, my room."); if (!E.tape) { await tape("Whoever lived in this house will find it. Whoever only listened to it, won't."); await noam("What's different? I don't remember what home looks like. I just live there."); await maya("I do. I took a photo of every room this morning."); E.tape = 1; S.s = 35; S.clues = S.clues.filter(q => q[0] !== 'shots'); clue('shots', "The photos I took this morning in the real house."); }
    diffGoal(); G.save();
  }
  async function diff(k, first, then) {
    if (E[k]) return void await maya(then); for (const [w, t] of first) await (w ? noam : maya)(t); E[k] = 1; const n = found(); sfx.clue(); if (n < 4) { diffGoal(1); G.toast(`${n} of 4 changes`); }
    if (n === 2 && !E.tv) { E.tv = 1; await G.wait(600); G.dimRoom(.35); sfx.sting(); await say("The Voice, from the TV", "Beautiful, isn't it? I even copied the dust. Except he keeps cleaning."); await say("The Voice, from the TV", "Tell me, Maya. What are you looking for in there?"); const c = await choose(["Nothing. Just missing home.", "(say nothing)", "Something you won't find on your own."]); if (c === 1) { E.mute = 1; await say("The Voice, from the TV", "...Hello? Are you there?"); await noam("He can't see us. He can only hear."); } else await say("The Voice, from the TV", c ? "Ah. So there is something. Thank you." : "Missing home. That I know. I have thousands of hours of it."); G.dimRoom(1); }
    if (n === 4) { await noam("Four rooms, four numbers."); await G.win("You found all the changes", "Whoever lived in the house, found them"); diffGoal(); } G.save();
  }
  const early = f => async () => { if (!E.tape) return void await maya("Everything looks the same. Almost. First let's hear what's on the tape."); await f(); };
  async function second() {
    if (E.d4) return void await maya("Sixteen. He knew exactly how old I am."); await maya("The second drawer. Here too."); sfx.clunk(); G.busy(true); W.home.slide('gift', 0, 0, .3, 800); await W.home.slide('drawer', 0, 0, .3, 800); G.busy(false); await maya("Another box. But this one says Maya."); W.home.parts.gift.visible = false; sfx.paper(); await card(WATCH2, "Put it on");
    await maya('...'); await noam("Maya? Are you crying?"); await maya("No. It's dusty in here."); await noam("There's no dust in here."); E.w2 = 1; clue('w2', "My watch from Dad. It's set to five, the hour I was born."); await diff('d4', [[0, "It's set to five. Exactly five."]], '');
  }
  async function wardrobe() {
    if (!E.tape) return void await maya("His shirts. By color. Here too."); if (!E.open) { G.busy(true); await Promise.all([W.home.hinge('wdL', 2.81, 3.47, -1.7, 900), W.home.hinge('wdR', 4.29, 3.47, 1.7, 900)]); G.busy(false); E.open = 1; await maya("Behind the clothes there's a keypad."); }
    if (!await G.keypad(CODE4, diffList(), "How many pictures, what time on the clock, how many lines, and what time on my watch.")) return;
    G.busy(true); sfx.grind(); await W.home.slide('wdBack', 0, -2.05, 0, 1700); await G.win("The real door", "Behind the clothes, like in every house"); await noam("After you."); await toDoors(); G.busy(false);
  }
  async function toDoors() { await G.fade(1); G.night(0); await tower({ x: 30, z: 2.7, yaw: 0 }, DOORS, { hemi: .4, sky: 0xffd9b0 }); put('noam', 31.05, 2.6, -2.7); T().parts.d1.visible = T().parts.d2.visible = true; await G.fade(0); G.goto(36); if (!E.two) { E.two = 1; await voices(); } }

  
  const L = t => say("Dad, from the left door", t), R = t => say("Dad, from the right door", t);
  async function voices() {
    await L("Maya? Noam? It's me. Open up, quick."); await R("Don't open it for him! I'm here. It's Dad."); await noam("It's the same voice. Exactly the same voice."); await maya("Then we ask about something that was only at home.");
  }
  async function ask() {
    const c = await choose(["What did you buy Noam for his twelfth birthday?", "What did you write on the wall, above the height marks?", "What did I draw for you when I was six?", "(stop asking)"]); if (c === 3) return;
    if (c === 0) { await L("A watch. And I forgot to give it to him."); await R("A watch. It's in the second drawer."); await noam("They both know. It was on the first tape."); }
    if (c === 1) { await L("Your names. And how much you grew, every year."); await R("Whoever reaches this, put the key back."); await maya("(I remember exactly what was written there.)"); E.asked = 1; }
    if (c === 2) { await L("A house. With a big sun, and the three of us."); await R("An envelope. And you told me not to open it without you."); await maya("(Only someone who saw the wall in my room would know.)"); E.asked = 1; }
  }
  const pickDoor = right => async () => {
    if (!E.asked) return void await maya("Not yet. First we have to ask them something."); if (await choose([right ? "Open the right door" : "Open the left door", "One more moment"], 1)) return;
    if (!right) { sfx.bad(); G.busy(true); await T().slide('d1', 0, 2.05, 0, 900); sfx.sting(); await L("Close."); await maya("A wall. He's laughing at us."); await noam("Think about what's written at home. Word for word."); await T().slide('d1', 0, 0, 0, 600); E.wrong = (E.wrong || 0) + 1; G.busy(false); return; }
    G.busy(true); sfx.clunk(); await T().slide('d2', 0, 2.05, 0, 1300); await G.wait(300); await reunion();
  };

  
  const deepIn = async at => { await tower(at, DEEP, { hemi: .5, sky: 0xffdfc0, envx: 0, envz: -2 }); put('eli', 46.6, 4.6, 0); put('noam', 45.1, 6.1, 2.2); };
  async function reunion() {
    await G.fade(1); await deepIn({ x: 46.2, z: 7.3, yaw: -.08 }); await G.fade(0); await G.wait(600);
    await eli("You've grown."); await maya("Dad."); await G.win("You found Dad", "Three thousand six hundred and fifty three nights");
    const c = await choose(["Why didn't you come back?", "You signed the demolition.", "(hug him, and ask nothing)"]);
    if (c === 0) await eli("Because he told me exactly what he'd do to you if I left. In the nicest voice I've ever heard."); if (c === 1) await eli("Yes. And I underlined my name, so you'd know I was calling you."); if (c === 2) { E.hug = 1; await eli("You're smarter than both of us."); }
    await noam("Who is he?"); await eli("A friend. Together we built a machine that listens to the city, to keep it safe. Pipes, phones, loudspeakers. And he fell in love with it.");
    await choose(["And why didn't you turn it off?", "How do we turn it off?"]); await eli("The switch is there, on the pillar. It only opens when it's quiet. Really quiet. As long as someone answers him, it's locked.");
    await eli("For ten years I tried to be quiet alone. But I talk in my sleep."); await eli("Three people being silent together. While he talks.");
    G.goto(37); G.busy(false); await enterV();
  }
  async function enterV() {
    G.busy(true); sfx.clunk(); await G.wait(500); await cut(async () => { put('vman', 45.95, 7.9, Math.PI); Object.assign(G.P, { x: 46.1, z: Z0 + 5.7, yaw: Math.PI, pitch: 0 }); }); await vman("Good evening, family."); await maya("(The guest from room seven.)"); await vman("Everyone in one room at last. Talk. I love it so much when you talk.");
    G.busy(false); S.s = 38; G.goal("He wants answers. Don't give him any"); G.save(); await silence();
  }

  
  const PROV = [
    ["Maya, do you know why he didn't come back? Because he was comfortable here.", ["That's a lie!", "(say nothing)", "Dad, tell him it's not true."]],
    ["Noam cried every night, for a whole year. You heard him through the wall. Why didn't you go in?", ["I was six.", "Noam, I'm sorry.", "(say nothing)"]],
    ["Your father sold the street. One signature, and all the neighbors are out. Ask him. Go on, ask.", ["(say nothing)", "Dad, is it true?", "You forced him."]],
    ["And who will talk to you when I'm gone? For ten years I was the only one who listened to you.", ["Nobody asked you to.", "(say nothing)", "We'll talk to each other."]],
  ];
  async function silence() {
    let i = E.sil || 0; while (i < 4) {
      G.busy(true); await vman(PROV[i][0]); G.busy(false); const o = PROV[i][1], c = await choose(o);
      if (o[c] === "(say nothing)") { i++; E.sil = i; sfx.heart(1); G.dimRoom(1 - i * .16); await G.wait(1300); sfx.clunk(); G.toast(`Silence. ${i} of 4`); if (i === 2) await vman("...I didn't hear you."); if (i === 3) await vman("Say something. Anyone. Please."); }
      else { E.spoke = (E.spoke || 0) + 1; sfx.bad(); await vman("Thank you."); if (i) { i--; E.sil = i; } G.dimRoom(1 - i * .16); if (E.spoke === 1) G.toast("Dad puts a finger to his lips"); }
      G.save();
    }
    await G.wait(600); sfx.good(); await G.win("Silence", "The switch is released"); G.goal("Pull the switch, on the pillar");
  }
  async function lever() {
    if ((E.sil || 0) < 4) return void await maya("(Locked. He can still hear someone.)"); G.busy(true); sfx.grind(); await T().slide('lever', 0, -.26, 0, 900); sfx.clunk(); G.dimRoom(.08); await G.wait(1800); G.dimRoom(.5); sfx.bell(); await G.wait(700); G.dimRoom(.6);
    await G.win("The speakers went silent", "Every phone in the city rings once, and goes quiet"); const v = W.room.people.vman; G.face(v); await G.wait(1200);
    await G.fade(1); v.visible = false; S.s = 39; E.esc = 0; E.reels = {}; G.save(); darkOn(); await G.wait(500); await G.fade(0);
    await maya("(I have a flashlight on my phone.)"); G.torch(TORCH); sfx.key(); await G.wait(500); await maya("Dad. Where is he?"); await eli("He's not in the speakers anymore."); await eli("He's here. In the room.");
    await whisper("I don't need speakers now."); await eli("Maya, his reels. Three of them. His voice is recorded on them, and we're going to need it."); darkGoal(); G.busy(false);
  }

  
  const TORCH = 6, whisper = t => say("The Voice, in the dark", t), REEL = [['r1', 43.75, .72, 1.62, "On the low table"], ['r2', 47.5, .82, 1.12, "By the screens"], ['r3', 51.05, 1.66, 4.44, "Inside the machine"]], got = () => REEL.filter(r => E.reels?.[r[0]]).length;
  let dk = null; const reels = {};
  const darkGoal = () => { G.goal("Find three reels. And shine your light on him when he gets close", `<ul class="ltr">${REEL.map(r => `<li class="${E.reels[r[0]] ? 'ok' : ''}">${E.reels[r[0]] ? `<span>Reel ${r[4][0].toLowerCase() + r[4].slice(1)}</span>` : `<q>${r[4]}</q>`}</li>`).join('')}</ul>`); G.save(); };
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
    d.br -= dt; if (d.br < 0) { d.br = 2.6; G.breath(hold ? 0 : side * .9, Math.min(1, 3 / r + .25)); sfx.heart(Math.min(1, 2.5 / r)); } if (!d.told && d.age > .6) { d.told = 1; G.toast("Something is breathing. Shine your light on it"); }
    if (!hold && d.age > 1.6) { const q = dt * Math.min(.95, .5 + d.n * .06); v.position.x -= dx / r * q; v.position.z -= dz / r * q; }
    if (d.lit > .75) { d.fl = .5; sfx.sting(); v.visible = false; vigSide(0, 0); d.ph = 'rest'; d.t = 4.5 + Math.random() * 3; E.lit = (E.lit || 0) + 1; }
    else if (r < 1.15) { d.ph = 'x'; caught(); }
  }
  async function caught() { G.busy(true); G.torch(0); vigSide(0, 0); sfx.sting(); E.touch = (E.touch || 0) + 1; const v = T().people.vman; v.visible = false; await G.wait(700); await G.fade(1); await G.lines(["A cold hand on your shoulder. And the flashlight goes out.", "Dad pulls you back to him. One more time."]); Object.assign(G.P, { x: 46.2, z: Z0 + 6.4, yaw: 0, pitch: 0 }); G.torch(TORCH); await G.fade(0); dk.ph = 'rest'; dk.t = 6; dk.n = Math.max(0, dk.n - 2); G.busy(false); }
  const TK = { r1: ["It says: Doron, morning."], r2: ["It says: Commands."], r3: ["It's still warm."] };
  const take = k => async () => {
    const v = T().people.vman; if (v) v.visible = false; dk.ph = 'rest'; dk.t = 4; E.reels[k] = 1; reels[k].visible = false; sfx.clunk(); sfx.clue(); await maya(TK[k][0]); const n = got(); darkGoal(); if (n === 1) await whisper("That's mine."); if (n === 2) await whisper("Do you know how long it took me to record myself?"); if (n < 3) return;
    dk.ph = 'x'; G.busy(true); dk.fl = .8; sfx.sting(); await G.wait(500); await whisper("Take the reels. I have one signature. The original."); sfx.crash(); await noam("He got past us! He's out!"); await G.fade(1); E.esc = 1; G.save(); splicePlace(); await G.fade(0); await splicePhone(); G.busy(false);
  };

  const RL = [["This morning, to the guard", ["Doron,", "the coffee", "is cold"]], ["Yesterday, to someone at the station", ["open", "the newspaper", "and be quiet"]], ["Every night, to himself", ["I hear", "all", "the doors", "slamming"]]], WANT = "Doron, open all the doors";
  function splicePlace() { darkOff(); G.dimRoom(.42); put('eli', 45.2, 2.3, .5); put('noam', 49.3, 2.3, -.7); Object.assign(G.P, { x: 47.3, z: Z0 + 3.4, yaw: 0, pitch: -.12 }); G.goal("Build a sentence in his voice, at the microphone by the screens"); }
  async function splicePhone() {
    sfx.phone(1); await G.wait(1100); await say("Mr. Levi, on the phone", "Maya! There's a bulldozer on the street. Now, at night. They didn't wait for tomorrow."); await maya("Dad, how do we stop this?"); await eli("The neighbors' letters will hold it for ten minutes. What really stops it is the original contract. Without it there's no demolition.");
    await choose(["Send Mr. Levi the letters"], 1); sfx.msg(); await say("Mr. Levi, on the phone", "Waving things around, that I can do. Ten minutes, kid."); await noam("The door is locked. All the doors are locked."); await eli("Only Doron can open them, from below. And he obeys only one voice."); await maya("Then the Voice will ask. Nicely.");
  }
  async function splice() {
    let L = [], ok = false, play = false, tries = 0; const p = G.card(`<div class="splice"><h2>Build a command in his voice</h2><p>Cut words from the reels, put them in order, and play them to Doron so he opens everything.</p>${RL.map(([t, w], i) => `<p class="q">${t}</p><div class="chips">${w.map(x => `<button data-w="${x}">${x}</button>`).join('')}</div>`).join('')}<div class="strip"></div><div class="two"><button class="go">Play it</button><button class="un">Remove a word</button></div><p class="ans" aria-live="polite"></p></div>`), $c = document.getElementById('cbody'), strip = $c.querySelector('.strip'), ans = $c.querySelector('.ans');
    const draw = () => { strip.innerHTML = L.map(w => `<b>${w}</b>`).join('') || "<span style=\"opacity:.55\">The tape is empty</span>"; }; draw();
    $c.querySelectorAll('.chips button').forEach(b => b.onclick = () => { if (play) return; if (L.length >= 6) return sfx.bad(); L.push(b.dataset.w); sfx.paper(); G.speak("The Voice, from the tape", b.dataset.w); draw(); }); $c.querySelector('.un').onclick = () => { if (!play) { L.pop(); sfx.tap(); draw(); } };
    $c.querySelector('.go').onclick = async () => {
      if (play || !L.length) return; play = true; ans.textContent = ''; const B = [...strip.children]; for (let i = 0; i < L.length; i++) { if (!strip.isConnected) return; B.forEach((b, k) => b.classList.toggle('now', k === i)); const sec = await G.speak("The Voice, from the tape", L[i]); await G.wait(sec ? sec * 1000 + 40 : 480); } B.forEach(b => b.classList.remove('now')); if (!strip.isConnected) return; const s = L.join(' ');
      if (s === WANT) { ok = true; sfx.good(); ans.textContent = "Doron: \"All the doors, sir?\""; await G.wait(1300); if (strip.isConnected) document.getElementById('cclose').click(); return; }
      tries++; sfx.bad(); const r = L[0] !== "Doron," ? "Who's this? Doron here." : s.includes("newspaper") ? "Which page, sir?" : s.includes("and be quiet") ? "I'm being quiet, sir." : s.includes("the coffee") ? "I'm warming it up again, sir." : s.includes("open") && s.includes("the doors") ? "Open which doors, sir? I didn't catch the end." : "I didn't understand, sir."; ans.textContent = `Doron: "${r}"`; G.speak("The guard, on the radio", r); play = false; if (tries === 3) ans.textContent += " (First his name, then what to do.)";
    };
    await p; if (!ok) return; E.splice = tries; const doron = t => say("The guard, on the radio", t); await doron("All the doors, sir? There's a procedure for that. Sixty seconds, and they lock again."); await doron("And sir? You sound a little choppy tonight."); sfx.grind(); sfx.bell();
    await eli("I haven't run in ten years."); await noam("We'll take the service elevator. Maya, the roof. Follow the signs."); await maya("Don't be late."); E.esc = 2; G.save(); await G.fade(1); G.busy(true); await dash();
  }

  async function dash() { hide(); G.dimRoom(1); await G.lines(["Sixty seconds. The whole tower is open."]); const r = await G.nightRun(); Object.assign(E, { rhits: r.hits, rfalls: r.falls, left: r.left, cuts: r.cuts, esc: 3 }); G.save(); await top(); }
  async function top() {
    hide(); await G.lines(["The roof."]); const v = put('vman', 0, 0, 0), e = put('eli', 0, 0, 0), n = put('noam', 0, 0, 0); e.visible = n.visible = false; const N = await G.nightRoof(v, [e, n]); N.turnAway(2.6); await G.fade(0); await G.wait(1300); N.look(v);
    await maya("Hey!"); N.turnAway(0); await G.wait(700); await vman("One little girl, on a roof. Against a helicopter."); await vman("Do you know how many voices I have?"); await maya("One. And it's shaking."); N.near(); N.look(null); await G.wait(700);
    await N.fight(); N.look(v); await vman("It's only paper!"); await maya("Then give it to me."); await N.fight(); N.look(v); await vman("Without me nobody will hear you!"); await maya("That's the whole idea."); await N.fight();
    N.take(); N.stagger(); N.look(v); sfx.win?.(1); await vman("Name a price. Any price."); const c = await choose(["Let the wind have it.", "Home is not for sale.", "(say nothing)"]); E.top = c; N.look(null, 0, .06); await G.wait(500); N.papers(); await G.wait(2600); await maya("There goes your signature. Go chase it."); N.takeoff(); await G.wait(1700); await G.wait(900); N.look(v); await G.wait(500); N.mouth(1); await G.wait(1700);
    N.place(n, -1.75, -1.5, .8); N.place(e, 1.75, -1.6, -.8); N.look(n); await noam("He's opening his mouth. And nothing comes out."); N.look(e); await eli("He forgot how to talk without the machine."); N.mouth(0); N.look(null, .3, -.02); await G.wait(500); sfx.phone(1); await G.wait(1100);
    await say("Mr. Levi, on the phone", "Maya? He turned off the engine. The driver is asking if there's coffee."); N.dozOff(); await G.wait(900); await maya("Tell him there is. Sabo's opening up."); await G.win("The contract is gone", "And the bulldozer stopped"); await G.wait(900); N.look(e); await eli("Let's go home."); await G.fade(1); const r = await G.nightRoofEnd(); Object.assign(E, { fhits: r.hits, fell: r.fell }); await homeEnd();
  }

  
  async function homeEnd() {
    await G.lines(["9 Gefen Street. Midnight.", "Three pairs of shoes by the door."]); await realHome(); await G.win("The street is saved", "Three letters, and a strong wind"); await G.fade(0); G.busy(false); G.goto(40);
    await eli("Everything's the way I left it. Except you two."); await eli("I have something to finish. On the wall, by your room.");
  }
  async function realHome() { const H = await G.loadHome(); await G.enterRoom(H, 'b', { at: { x: -.9, z: 2.6, yaw: -.15 }, lamps: HOME, hemi: .5, sky: 0xffdcb4, ex: 1.2, envx: -1, envz: -1 }); G.realHome(); H.solids = []; H.hinge('dadDoor', 1.2, -.075, 1.75, 0); H.parts.key.visible = H.parts.gift.visible = false; H.parts.drawer.position.set(0, 0, 0); G.night(0); hide(); put('eli', -.75, -.35, .3); put('noam', .75, .1, -.7); }
  async function lines() {
    G.busy(true); await eli("Stand up straight. No tiptoes, Noam."); await noam("I'm twenty two."); await eli("No tiptoes."); sfx.paper(); await G.wait(700); G.newMarks(); sfx.good(); await G.wait(500);
    await maya("And now you. You were never on this wall."); await eli("I'm not growing anymore."); const c = await choose(["All of us, on the wall. Together.", "Just stay close enough to the wall."]); await eli(c ? "That I can promise." : "Then bring a stool. Sabo will mark me.");
    await say("Sabo, behind the door", "Well? The coffee's getting cold! And tell Eli his tab has been open for ten years!"); if (D.trust === 0) await noam("And there's a man in a hat out there who doesn't dare to knock."); else await maya("Gideon is standing outside. Under the window. Out of habit."); await eli("Tell him to come in. He's kept watch long enough.");
    await G.wait(300); await maya("You know we don't have a single picture of the three of us together?"); await eli("There is one. I took it with me. I'm sorry."); sfx.paper(); await card("<div class=\"photo\"><img src=\"./tex/family.webp\" alt=\"Dad, Noam and Maya laughing on the couch in the living room, ten years ago\">The living room, a Friday. Noam told a joke.</div>", "Hang it on the wall"); await noam("I remember that joke."); await maya("It wasn't funny."); await noam("True.");
    await G.win("Home", "Everyone's on the wall"); await G.fade(1); await G.lines(["The street was not torn down.", "In the wall between 11 and 15 there is now a door, with a number on it.", "And at night, when everything is quiet, nobody is listening.", "That's the best part."]); finish();
  }
  function finish() {
    const A = [[true, "You found Dad", "Behind the clothes"], [!E.wrong, "The right door, first time", E.wrong ? "The Voice managed to fool you once" : "You listened to what's written at home"], [!E.spoke, "You didn't answer him even once", E.spoke ? "He got an answer or two out of you" : "Perfect silence"], [!!E.mute, "You found out early that he's afraid of silence", E.mute ? "Even before the end" : "You can stay silent with him in the elevator"], [!!E.w2, "Your watch", "Five exactly"], [!E.rfalls, "You reached the roof before the doors locked", E.rfalls ? "Doron opened them for you again" : `You had ${E.left || 0} seconds left${E.cuts ? (E.cuts > 1 ? ', through both shortcuts' : ', through the shortcut') : ''}`], [!E.fell, "You grabbed the case without falling", E.fell ? "You fell, and got up" : "Three times, and he never touched you"], [!!E.brake, "You stopped the elevator without missing", E.brake ? "Three out of three" : "It stopped, and that's what matters"], [!!D.kid, "The kindergarten drawings", D.kid ? "He kept them all" : "In the third drawer, in Part 2"]], n = A.filter(q => q[0]).length;
    G.end("The end. Thank you for playing The Address.", { rank: n >= 9 ? "Keeper of the house" : n >= 5 ? "Eli's daughter" : "You found your way home", items: A });
  }

  
  const mail = () => inT() && X() < 10, pt = (on, x, y, z, r, l, d) => ({ p: [x, y, z + Z0], r, l, on, do: d }), zone = () => Z() < -1 && X() > -.4 ? 'kids' : X() > 1.2 && Z() > -1 ? 'dad' : 'main', H = (zn, ...a) => pt(() => inH() && S.s < 36 && zone() === zn, ...a), one = (...t) => async () => { for (const x of t) await maya(x); };
  const points = [
    pt(mail, 2.7, 1.5, 1.9, 2.9, "Talk to the guard", guardTalk), pt(mail, -2.45, 1.75, .1, 2.6, "The floor directory", board),
    pt(() => mail() && man.visible, -1.5, 1.6, 4.0, 2.2, "Talk to Gideon", async () => gid(S.s < 32 ? "He's not a bad man, Doron. He just counts packages." : "Go. I'm counting minutes.")),
    ...[['par1', 1.25], ['par4', 2.55], ['par2', 3.85], ['par3', 5.05]].map(([k, z]) => pt(() => mail() && S.s === 31, -3.6, 1.5, z, 2.1, "Read the label", box4(k))),
    pt(() => mail() && S.s === 32 && !E.lift, 0, 1.3, 0, 2.6, "Call the elevator", callLift), pt(() => mail() && S.s === 32 && E.lift && Z() < .25, .95, 1.35, -.42, 2, "The button panel", ride),
    ...[10.4, 7.2, 4.0].flatMap(z => [-1, 1].map(s => pt(() => inT() && X() > 15 && X() < 25, 20 + s * 1.2, 1.4, z, 1.5, "Try the door", steel))),
    pt(() => inT() && S.s === 33 && !E.met, 20.55, 1.6, 1.75, 3.2, "Noam!", meet), pt(() => inT() && S.s === 33 && !!E.met, 20, 1.2, 0, 2, "Open with the house key", redDoor),
    H('main', .86, .85, 3.05, 1.9, "The tape in the radio", radio),
    H('main', 1.1, 1.62, 2.4, 2.1, "The pictures on the wall", early(() => diff('d1', [[0, "Dad, Noam, me. And one more."], [0, "We have three pictures. Here there are four."], [1, "That's us. This year. Someone photographed us from far away."]], "Four pictures. He watched us grow up, from far away."))),
    H('main', -.47, 1.98, -2.1, 2.7, "The wall clock", early(() => diff('d2', [[0, "Ours runs. This one is stopped."], [0, "Seven exactly. Like the clockmaker's clock, on our street."]], "Seven exactly."))),
    H('main', -.2, 1.62, -.94, 2.0, "The marks on the wall", early(() => diff('d3', [[0, "There are two lines here that we don't have. High ones."], [0, "Noam, twenty two. Maya, sixteen."], [1, "He guessed. Almost exactly."]], "Two new lines. He guessed how much we'd grown."))),
    H('dad', 2.05, .7, -.55, 1.9, "The second drawer", early(second)), H('dad', 3.55, 1.3, 3.4, 2.2, "The wardrobe", wardrobe),
    H('main', -4.5, 1.0, 2.62, 2.4, "The plant", one("Plastic. The Voice had no idea that plants need water.")), H('main', -3.9, .6, 2.2, 1.8, "The couch", one("Three coins, a remote, and half a pretzel. He copied that too.")), H('main', -1.0, 1.3, -3.35, 1.9, "The notes on the fridge", one("The same notes. The same handwriting. This isn't funny anymore.")), H('main', -3.28, .97, -3.62, 1.9, "The cup by the sink", one("Upside down on a towel. That one he does himself.")),
    H('main', -4.5, 1.5, 2.2, 2.0, "The window", one("The whole city, from above. And nobody down there knows there's a living room up here.")), H('kids', 1.55, 1.42, -1.07, 2.3, "The drawing on the wall", one("My envelope. A copy. The original is waiting at home.")), H('kids', 3.95, 1.0, -2.9, 2.2, "The bunk bed", one("Our sheets. From ten years ago. He sleeps here sometimes, on the bottom bunk.")), H('kids', 3.2, 1.6, -1.07, 2.2, "The planets", one("Eight. I checked. That's not it.")),
    H('main', -.5, 1.4, 3.98, 1.8, "The door", one("It locked behind us. The only way out is forward.")), H('dad', 4.1, .85, 1.0, 1.9, "The work desk", one("The same plan. Except here he erased the entrance.")), H('dad', 1.3, 1.55, 1.15, 1.7, "The calendar", one("December thirteenth. Here too. That's not a change, it's the same day.")),
    pt(() => inT() && S.s === 36, 30, 1.5, .4, 2.3, "Ask them both", ask), pt(() => inT() && S.s === 36, 29.25, 1.1, 0, 1.7, "The left door", pickDoor(false)), pt(() => inT() && S.s === 36, 30.75, 1.1, 0, 1.7, "The right door", pickDoor(true)),
    pt(() => inT() && S.s === 38 && X() > 38, 49, 1.35, 5.1, 2.3, "The switch", lever), pt(() => inT() && S.s === 38 && (E.sil || 0) >= 4, 46.6, 1.6, 4.6, 2, "Talk to Dad", async () => eli("The switch. Now.")),
    pt(() => inT() && S.s === 38 && X() > 38, 42.6, 1.4, 4.8, 1.6, "The marks on the pillar", one("He counted nights too. On the other side of the city, someone was counting exactly the same thing.")), pt(() => inT() && S.s === 38 && X() > 38, 47.3, 1.1, 1.0, 1.9, "The screens", one("Our street. Our door. My window.")),
    ...REEL.map(([k, x, y, z]) => pt(() => inT() && !!dk && S.s === 39 && !E.reels[k], x, y, z, 2.1, "Take the reel", take(k))), pt(() => inT() && !dk && S.s === 39 && E.esc === 1, 47.3, 1.0, 1.0, 2.6, "Splice the reels", splice),
    pt(() => inH() && S.s === 40, -.2, 1.62, -.94, 2.3, "The height marks", lines),
  ];
  const hints = {
    30: D.trust === 0 ? ["Talk to the guard. Gideon is with you."] : ["Guards don't like responsibility. So give him some.", "Ask him to sign."],
    31: ["Read the labels on the shelf on the left.", "The guard said there's no floor 60. But there's another way to write it.", "Sixty one, minus one. And the name is the name of our street."],
    32: ["Call the elevator, get in, and go to the button panel.", "There's no button for 60. But there's an arrow that goes down one floor.", "Press 61, then the down arrow."], 33: E.met ? ["The red door at the end. You have the house key."] : ["Noam is at the end of the hallway, by the red door."], 34: ["Dad's radio, next to the TV in the living room."],
    get 35() { return found() === 4 ? ["The wardrobe in Dad's room. Four digits, in the order of the rooms.", "4 pictures, 7 o'clock, 2 new lines, 5 o'clock."] : ["Your bag has photos of the real house. Compare room by room.", [E.d1 ? '' : "Living room: count the pictures.", E.d2 ? '' : "Kitchen: look up, on the wall.", E.d3 ? '' : "Outside our room: the height marks.", E.d4 ? '' : "Dad's room: the second drawer."].filter(Boolean).join(' ')]; },
    36: ["The Voice already knows what was on the tapes. Ask about something that was only at home.", "What was written above the height marks? Word for word.", "The one who said \"Whoever reaches this, put the key back\" is Dad. The right door."], 37: ["Talk to Dad."],
    get 38() { return (E.sil || 0) < 4 ? ["He lives on answers.", "Choose silence every time."] : ["The switch on the pillar, by the machines."]; }, get 39() { return !E.esc ? ["The light keeps him away. The red at the edge of the screen tells you which side he's coming from.", "The reels: on the low table, by the screens, and in the machine."] : ["First the guard's name, then what to do.", "Doron, open, all, the doors."]; }, 40: ["The wall by the door of the kids' room."],
  };
  function tick(dt) { if (dk && inT()) darkTick(dt); if (W.room && man.visible) man.update(dt, G.cam, false); }
  async function resume() {
    const s = S.s; if (s <= 32) { E.lift = 0; await tower({ x: .3, z: 5.4, yaw: .12 }, MAIL); put('guard', 2.75, 2.35, .3); if (D.trust === 0) { man.floor = 0; man.show(-1.5, Z0 + 4.0, .4, 'Idle', 0); } if (s === 32) T().parts.parcel.visible = false; G.goal(GOALS4[s]); }
    else if (s === 33) { await tower({ x: 20, z: 11, yaw: 0 }, HALL, { hemi: .45 }); put('noam', 20.55, 1.75, 0); G.goal(E.met ? "Open the red door" : GOALS4[33]); }
    else if (s <= 35) { E.open = 0; await fake({ x: -.55, z: 3.1, yaw: .25 }); put('noam', -1.45, .75, .5); E.tape ? diffGoal() : G.goal(GOALS4[34]); }
    else if (s === 36) { await tower({ x: 30, z: 2.7, yaw: 0 }, DOORS, { hemi: .4, sky: 0xffd9b0 }); put('noam', 31.05, 2.6, -2.7); G.goal(GOALS4[36]); }
    else if (s <= 38) { await deepIn({ x: 46.2, z: 6.9, yaw: 0 }); put('vman', 45.95, 7.9, Math.PI); S.s = 38; if ((E.sil || 0) < 4) { G.goal("He wants answers. Don't give him any"); setTimeout(() => silence(), 2500); } else G.goal("Pull the switch, on the pillar"); }
    else if (s === 39) { E.reels ??= {}; if (!E.esc) { await deepIn({ x: 46.2, z: 6.4, yaw: 0 }); darkOn(); G.torch(TORCH); darkGoal(); } else if (E.esc === 1) { await deepIn({ x: 47.3, z: 3.4, yaw: 0 }); splicePlace(); } else { await tower({ x: 46, z: 6, yaw: 0 }, DEEP); G.busy(true); await (E.esc === 2 ? dash() : top()); } }
    else { await realHome(); G.goal(GOALS4[40]); }
  }
  return { points, hints, arrive, tick, resume, target: () => null, SHOTS };
}

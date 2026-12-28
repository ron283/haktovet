export const CH3 = 20;
export const GOALS3 = {
  20: "Check what he left under the window",
  21: "Ask Sabo when he last saw Noam",
  22: "Ask three neighbors who signed the demolition",
  23: "Find something at home that Dad signed",
  24: "Answer the payphone",
  25: "Catch the man in the hat",
  26: "The phone is ringing. Answer it",
};
const sig = ({ d = 2, l = 1, u = 1, s = -8 }) => `<svg viewBox="0 0 220 110" role="img" aria-label="Signature: ${l ? 'with' : 'without'} a loop, ${d} dots, ${u ? 'with' : 'without'} an underline"><g transform="skewX(${s}) translate(${s < 0 ? 14 : -6} 0)" fill="none" stroke="#1c2f66" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="${l ? 'M176 70C150 78 146 20 168 14C190 10 186 62 160 72' : 'M184 24C172 40 168 60 160 72'}C146 78 142 50 134 50C124 50 128 74 114 74C104 74 108 46 98 46C88 46 92 76 76 76C62 76 66 40 44 58"/>${u ? '<path d="M186 90C140 84 90 86 34 94"/>' : ''}${Array.from({ length: d }, (_, i) => `<circle cx="${60 - i * 14}" cy="28" r="2.6" fill="#1c2f66"/>`).join('')}</g></svg>`;

const WATCH = `<div class="watch"><svg viewBox="0 0 200 260" role="img" aria-label="An old wristwatch, the second hand is moving"><defs><radialGradient id="wd" cx=".4" cy=".35"><stop offset="0" stop-color="#fffdf4"/><stop offset="1" stop-color="#e2d8bd"/></radialGradient><linearGradient id="wm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f4f2"/><stop offset=".5" stop-color="#8f9295"/><stop offset="1" stop-color="#d9dadb"/></linearGradient></defs><path d="M66 0h68l6 62H60zM60 198h80l-6 62H66z" fill="#5a3622"/><path d="M74 0v58M126 0v58M74 202v58M126 202v58" stroke="#c79a6b" stroke-width="2" stroke-dasharray="5 4"/><rect x="176" y="121" width="14" height="18" rx="3" fill="url(#wm)"/><circle cx="100" cy="130" r="80" fill="url(#wm)"/><circle cx="100" cy="130" r="69" fill="url(#wd)" stroke="#6d6f70" stroke-width="2"/>${Array.from({ length: 60 }, (_, i) => `<path d="M100 ${i % 5 ? 67 : 65}V${i % 5 ? 70 : 77}" stroke="#33302a" stroke-width="${i % 5 ? 1 : 3}" transform="rotate(${i * 6} 100 130)"/>`).join('')}<path d="M100 134V94" stroke="#22201c" stroke-width="6" stroke-linecap="round" transform="rotate(221 100 130)"/><path d="M100 136V74" stroke="#22201c" stroke-width="4" stroke-linecap="round" transform="rotate(132 100 130)"/><path class="sec" d="M100 144V70" stroke="#b8261c" stroke-width="1.8"/><circle cx="100" cy="130" r="4" fill="#b8261c"/></svg>Noam, twelve.<br>Now you know what time it is.<br>So look after it.<div class="sigw">${sig({})}</div></div>`;

export function makeChapter3(G) {
  const { say, choose, card, sfx, W, S, man } = G;
  const maya = t => say("Maya", t), sabo = t => say("Sabo", t, W.people.sabo), reef = t => say("Reef", t, W.people.reef), hadasa = t => say("Hadassa", t, W.people.hadasa), levi = t => say("Mr. Levi", t, W.people.levi), voice = t => say("The payphone", t), gid = t => say("The man in the hat", t, man.p), noam = t => say("Noam, on the phone", t);
  const D = S.day ??= {}; const clue = (k, t) => { if (!S.clues.some(c => c[0] === k)) { S.clues.push([k, t]); G.badge(); sfx.clue(); G.toast("Added to your bag"); } G.save(); };
  const hintsOf = () => ({
    20: ["Our door is number 9. He stood to the right of it all night."],
    21: ["Sabo didn't sleep tonight. The kiosk is open, across from home."],
    22: ["Hadassa from the hotel, Mr. Levi from 11, and Reef from the garage. Each of them got a letter.", "Mr. Levi is standing by the red door. Reef's garage is across the street."],
    23: D.watch ? (inHome() ? ["Go out the red door, and compare them by Noam's wall."] : ["The wall between 11 and 15. The light is good there.", "Dad always started with a loop and ended with two dots. Notice which way the writing leans, too."]) : !inHome() ? ["Our home, number 9. The door next to the lines."] : D.open ? ["Dad's dresser, by the door. Four drawers.", "People hide gifts in the most boring place. Socks, for example."] : signs3() === 3 ? ["Dad left us a message on the wall, somewhere we'd only reach when we grew up.", "The height marks, by the door of the kids' room.", "The key is on the door frame, above the marks."] : ["Look for small things that someone did: watered, washed, fixed.", [...(D.pot ? [] : ["By the living room window."]), ...(D.cup ? [] : ["By the kitchen sink."]), ...(D.clk ? [] : ["On the kitchen wall, up high."])].join(' ')],
    26: ["The payphone, by the red door. It's ringing.", "Make sure it's really him. We have a word."],
    24: ["The phone by the red door. Its cable is cut, and it's ringing.", "Don't tell him anything true. Not even by accident."],
    25: ["Staying in his lane closes the gap."],
  });

  async function arrive() {
    for (const k in D) delete D[k]; G.busy(true); S.s = CH3; G.save();
    await G.lines(["Part 2: The Morning After", "Gefen Street, a quarter past seven.", "Noam didn't come back."]); await G.fade(0);
    await maya("I'm Maya. They told me to lock up, turn off the light, and not open the door for anyone.");
    await maya("I did all of that. Now it's morning, and his bed is empty."); G.busy(false); G.goto(20);
  }

  
  async function marks() {
    await maya("He stood here. Right here. There are shoe prints in the dirt.");
    await maya("And on the wall... lines. Groups of five. Hundreds. Someone carved them with a key.");
    const c = await choose(["Count them", "Touch the last line"]);
    if (c === 0) { await maya("Three thousand six hundred and fifty something. Ten years. A line for every night."); D.count = 1; }
    else await maya("The last line is still white. He carved it tonight. And the first one is already green with moss.");
    await maya("Someone who wants to get in, gets in. Someone who counts nights... is keeping watch.");
    clue('marks', "Thousands of lines are carved on the wall by our door. A line for every night, for ten years.");
    await maya("Sabo sees everything from the kiosk. He knows who it is."); G.goto(21);
  }

  async function sabo1() {
    await sabo("Maya. You're not supposed to be here. Nobody is supposed to be here today.");
    await maya("Noam didn't come back.");
    await sabo(S.sold === 0 ? "Three people came by last night asking about me. By name. In ten years nobody ever asked about me by name." : "He went down. I saw the wall open, and I saw it close. And ever since, I make coffee and pour it out.");
    const c = await choose(["Went down where?", "Who stands under my window?", "You know where Dad is."]);
    await sabo(["To the place your father built. And if I tell you one more word, you'll go after him. So no.", "Gideon. And if he wanted to hurt you, kid, he had three thousand chances.", "I know where he isn't. That's all I've known for ten years."][c]);
    await sabo("There's something else. Everyone on the street got a letter. In a month they tear it down. And they need one signature, from the man who founded the partnership.");
    await maya("And who signed?");
    await sabo("This is where it gets strange. Every letter has a different signature. And always the same name.");
    await sabo("Hadassa, Levi, Reef. Each has a copy. Bring all three, and look closely. You have his eyes.");
    G.goto(22);
  }

  
  const got = async k => { sfx.paper(); D[k] = 1; const n = ['h', 'l', 'r'].filter(x => D[x]).length; G.toast(`Letters: ${n} of 3`); G.save(); if (n === 3) { await maya("Three letters, three signatures. Only one of them is real."); clue('letters', "Three demolition letters. All signed \"Eli Barak\", in three different signatures."); await G.win("You have all the letters", "Three neighbors trusted you"); await maya("To know which one, I need something Dad really signed. His drawer. I never dared to open it."); G.goto(23); } };
  async function hadasa1() {
    if (D.h) return void await hadasa("I already gave you mine, sweetie. And eat something.");
    await hadasa("Good morning, Maya. You're thin. The guest from room seven left before sunrise, and didn't take the soap.");
    await maya("Who was he?"); await hadasa("A gentleman. A voice like the radio. He paid in cash, and left too big a tip. Good people leave the exact amount.");
    const c = await choose(["What name did he sign in with?", "Did he talk about my brother?"]);
    if (c === 0) { await hadasa("The book says \"Eli Barak\". But I remember your Eli, and that wasn't him."); D.guest = 1; clue('guest', "The guest from room 7 signed into the hotel as \"Eli Barak\". It wasn't Dad."); }
    else { await hadasa("He asked if the boy with the scooter had left yet. I told him I'm not an information desk."); await maya("(He was waiting for him. All night he was waiting for him, across the street.)"); }
    await hadasa("Here's the letter. Bring it back folded."); await got('h');
  }
  async function levi1() {
    if (D.l) return void await levi("I'm standing here. Somebody has to stand here.");
    await levi("You're Eli's daughter. You have his walk. Like the floor owes you money.");
    await maya("Mr. Levi, did you get a letter from the company?");
    await levi("I did. Forty years I've lived in this house, and they wrote to me \"Dear tenant\". They didn't even bother to get my name wrong.");
    const c = await choose(["Did you see anything last night?", "Are you going to leave?"]);
    if (c === 0) { await levi("At five in the morning, a black car, no lights. It stopped in front of the wall. A man got out, laid his hand on the bricks, and drove off."); clue('car', "At five in the morning a black car stopped at the wall of number 13."); }
    else { await levi("My wife chose the color of this door. Red, so I'd find the house even when I'm drunk. No, Maya. I'm not leaving."); D.red = 1; }
    await levi("Take it. And if you find whoever signed, tell him Levi is still here."); await got('l');
  }
  async function reef1() {
    if (D.r) return void await reef("I have work. And if your brother comes back, he owes me a coffee.");
    await reef("Clo... oh. It's you. You're the sister.");
    await maya("Was Noam here last night?"); await reef("He was. Fixed my power, got a photo, and walked into a wall. A normal night.");
    const c = await choose(["Into a wall?", "Why didn't you stop him?"]);
    if (c === 0) await reef("There's an engine under my floor. Last night it ran twice. Once down, and before dawn, once up. But nobody came out.");
    else await reef("Ever tried to stop him? Yes. I couldn't either.");
    await reef("And I checked his scooter. There was a tracker on it. Small, expensive. I took it off and stuck it on the garbage truck.");
    await reef("Here's the letter. Look what a pretty signature. Liars always make an effort."); await got('r');
  }

  
  const Z0 = G.RZ, SIGNS = [['pot', "The plant"], ['cup', "The cup"], ['clk', "The clock"]], signs3 = () => SIGNS.filter(q => D[q[0]]).length, inHome = () => W.mode === 'room' && W.room === W.home;
  const zone = (x, z) => z - Z0 < -1 && x > -.4 ? 'kids' : x > 1.2 && z - Z0 > -1 ? 'dad' : 'main';
  const signList = () => `<ul class="ltr">${SIGNS.map((q, i) => D[q[0]] ? `<li class="ok"><span>${q[1]}</span></li>` : `<li><q>${['First', 'Second', 'Third'][i]} sign</q></li>`).sort((a, b) => b.includes('ok') - a.includes('ok')).join('')}</ul>`;
  const homeGoal = quiet => { if (D.watch) return G.goal("Go out and compare the signatures"); if (D.open) return G.goal("Search Dad's room for something he signed"); if (signs3() === 3) return G.goal("Find a way to open Dad's room"); G.goal("Find three signs that someone was home", signList()); if (quiet) G.quietGoal(); };
  const LAMPS = [[-2.4, 2.0, 1.9, 0xffd9a8, 7, 7], [-3.6, 1.7, 2.2, 0xe6eeff, 9, 8], [-2.75, 2.0, -1.25, 0xffd9a8, 5, 6], [2, 2.0, -2.2, 0xe6eeff, 6, 6], [2.9, 2.0, 1.4, 0xffe2bd, 6, 6]];
  async function home() {
    G.busy(true); await G.fade(1); G.fastHome(); let R; try { R = await G.loadHome(); } catch { G.busy(false); await G.fade(0); G.toast("The house didn't load. Try again"); return; }
    await G.enterRoom(R, 'a', { at: { x: -.55, z: 3.2, yaw: .25 }, lamps: LAMPS, hemi: 1.1, ex: 1.12, envx: -1.4, envz: -1.6 }); R.solids = [{ x0: 1.1, x1: 1.3, z0: -.1, z1: .8, on: () => !D.open }]; R.parts.key.visible = !D.key; R.parts.key.position.set(-.93, 0, -1.13); R.hinge('dadDoor', 1.2, -.075, D.open ? 1.75 : 0, 0); if (R.parts.wdBack) R.parts.wdBack.visible = true;
    sfx.clunk(); await G.fade(0); if (!D.in) { D.in = 1; await maya("Noam?"); await G.wait(500); await maya("Nothing. An empty house sounds different."); await maya("I'm taking a photo of every room. That way, if someone moves something, I'll know."); sfx.key(); await maya("Wait. Something here is already not how I left it."); G.save(); }
    G.busy(false); homeGoal();
  }
  async function out() { G.busy(true); await G.fade(1); sfx.clunk(); G.leaveRoom({ x: -6.1, z: 15, yaw: -Math.PI / 2 }); await G.fade(0); G.busy(false); G.goal(D.watch ? COMPARE : GOALS3[23]); G.save(); }
  async function sign(k) {
    D[k] = 1; const n = signs3(); sfx.clue(); if (n < 3) { homeGoal(1); G.toast(`Sign ${n} of 3`); G.save(); return; }
    sfx.sting(); await maya("A plant, a cup and a clock. Burglars don't water plants."); await maya("This is someone who used to live here."); await G.win("Three signs", "Someone was home. And you're onto him."); await maya("If it's him, he went into his room too. And his room is locked."); homeGoal(); G.save();
  }
  async function marksWall() {
    if (D.hint) return void await maya(D.key ? "Six, eight, ten, twelve. And then he stopped marking." : "Whoever reaches this, put the key back. And an arrow pointing up.");
    await maya("Our height marks. Noam always won, and always stood on his toes."); await maya("And up high, in Dad's writing: \"Whoever reaches this, put the key back\"."); await maya("I never noticed that. I wasn't tall enough to read it."); D.hint = 1; G.save();
  }
  async function takeKey() { await maya("On the door frame. Ten years ago I couldn't have reached."); W.home.parts.key.visible = false; sfx.good(); D.key = 1; clue('hkey', "The key to Dad's room. It waited on the door frame until we grew up."); await maya("...Yes."); }
  async function dadDoor() {
    if (!D.key) return void await maya(signs3() === 3 ? "Locked. But he was here. So there's a key, and it's in the house." : "Dad's room. Locked ever since. Noam says there's no key.");
    sfx.key(); await G.wait(350); sfx.clunk(); D.open = 1; G.busy(true); await W.home.hinge('dadDoor', 1.2, -.075, 1.75, 1500); G.busy(false); await maya("Ten years."); await maya("There's no dust here. Anywhere."); homeGoal(); G.save();
  }
  async function chest() {
    if (D.watch) return void await maya("His socks are still folded in pairs.");
    if (!D.chest) { await maya("His dresser. Four drawers. I never touched it."); D.chest = 1; }
    const c = await choose(["The first drawer", "The second drawer", "The third drawer", "The fourth drawer"], 1); sfx.clunk();
    if (c === 0) return void await maya("Cables. Dozens of cables, every one of them labeled.");
    if (c === 2) { await maya("My drawings, from kindergarten. All of them. He wrote a date on each one."); D.kid = 1; return; }
    if (c === 3) return void await maya("It's stuck. ...No. Just empty.");
    G.busy(true); W.home.slide('gift', 0, 0, .3, 800); await W.home.slide('drawer', 0, 0, .30, 800); G.busy(false); await maya("Socks. And under the socks..."); W.home.parts.gift.visible = false; sfx.paper(); await maya("A small box, in birthday wrapping paper."); await G.card(WATCH, "Take the watch"); D.watch = 1;
    await maya("He bought Noam a watch. And forgot to give it to him. Ten years it's been waiting in the drawer."); await maya("Wait. It's ticking."); await maya("A watch like this has to be wound by hand, every two days. Someone wound it."); sfx.sting(); await maya("He was here this week. He stood right here, and didn't leave a note.");
    clue('watch', "Noam's watch, a gift from Dad for his 12th birthday. It works. Someone wound it this week."); await G.win("You found the gift", "And the signature on it is real"); await maya("And most important, there's a signature here. A real one."); homeGoal(); G.save(); W.home.slide('drawer', 0, 0, 0, 700);
  }
  const once = (k, a, b) => async () => { if (!D['q' + k]) { D['q' + k] = 1; for (const t of a) await maya(t); G.save(); } else await maya(b || a[a.length - 1]); };
  const H = (zn, x, y, z, r, l, doit, on) => ({ p: [x, y, z + Z0], r, l, on: () => inHome() && zone(G.P.x, G.P.z) === zn && (!on || on()), do: doit });
  const homePoints = [
    H('main', -.5, 1.4, 3.98, 1.9, "Go out to the street", out),
    H('main', -4.5, 1.0, 2.62, 2.5, "The plant", async () => { await maya(D.pot ? "Wet. Someone felt sorry for it." : "The soil is wet. I didn't water it. And Noam has never watered a plant in his life."); if (!D.pot) await sign('pot'); }),
    H('main', -3.28, .97, -3.62, 2, "The cup by the sink", async () => { await maya(D.cup ? "Upside down, on a towel. The way he used to do it." : "A cup upside down on a towel, still wet. In our house only Dad dried cups like that."); if (!D.cup) await sign('cup'); }),
    H('main', -.47, 1.98, -2.1, 2.6, "The wall clock", async () => { await maya(D.clk ? "On time. That's the scariest thing here." : "This clock has been twenty minutes slow for as long as I can remember. And now it's exactly right."); if (!D.clk) await sign('clk'); }),
    H('main', -.2, 1.62, -.94, 1.9, "The marks on the wall", marksWall),
    H('main', .2, 2.14, -.93, 1.7, "Reach up to the door frame", takeKey, () => D.hint && !D.key),
    H('main', 1.15, 1.5, .35, 1.8, "Dad's room", dadDoor, () => !D.open),
    H('main', 1.1, 1.62, 2.55, 2.2, "The pictures on the wall", once('ph', ["Dad. Noam at twelve. And me, at six.", "There's no picture of the three of us together. Someone always had to take it."])),
    H('main', .85, .95, 2.05, 1.8, "The TV", once('tv', ["Off. The screen shows me somebody tired."])),
    H('main', .85, .85, 3.05, 1.7, "Dad's radio", once('ra', ["Inside the plug of this radio I found the half note.", "He knew Noam would look in big places, and I'd look in small ones."])),
    H('main', -1.0, 1.3, -3.35, 1.9, "The notes on the fridge", once('fr', ["\"There's couscous. Back late\". He wrote that yesterday.", "At least he didn't lie."])),
    H('main', -2.75, .85, -1.25, 1.7, "The coffee on the table", once('co', ["Noam's coffee, from yesterday. Cold. He never finishes."])),
    H('main', -1.5, 1.2, 3.9, 1.7, "The coats", once('coat', ["His coat isn't here. At least he took a coat."])),
    H('main', -3.9, .6, 2.2, 1.8, "The couch", once('sofa', ["Under the cushion: three coins, a remote, and half a pretzel.", "Not evidence. But mine."])),
    H('kids', 1.55, 1.42, -1.07, 2.3, "The drawing on the wall", once('env', ["I drew this for Dad when I was six. An envelope.", "Wait. That's the envelope painted on the wall, out on the street. Exactly the same envelope.", "He copied my drawing. So I'd know which door."])),
    H('kids', 3.2, 1.6, -1.07, 2.2, "The planets", once('pl', ["Noam taught me their names, when I couldn't fall asleep."])),
    H('kids', 3.95, 1.0, -2.9, 2.2, "The bunk bed", once('bed', ["He sleeps on top. His blanket hasn't moved since yesterday."])),
    H('kids', 2.2, .85, -3.7, 2, "The desk", once('desk', ["Math homework. Today it will wait."])),
    H('kids', .7, 1.2, -3.8, 1.9, "The shelves", once('sh', ["The teddy bear is still here. His name is Officer. Don't ask."])),
    H('dad', 2.05, .7, -.55, 1.8, "The dresser", chest),
    H('dad', 4.1, .85, 1.0, 1.9, "The work desk", once('plan', ["A plan of a huge hall, underground. With a clock, and platforms.", "And at the top, in small writing, a number: thirteen."])),
    H('dad', 1.3, 1.55, 1.15, 1.8, "The calendar", once('cal', ["December thirteenth. Nobody has torn a page off since."])),
    H('dad', 2.0, .65, 2.6, 1.9, "The bed", once('dbed', ["The bed is made. But the pillow is out of place.", "Someone lay here. In shoes, on top of the blanket. Like someone who doesn't plan to stay."])),
    H('dad', 4.2, 1.2, 2.45, 1.8, "The shelf", once('bk', ["Books about pipes, frequencies and trains. We never asked him why."])),
    H('dad', 3.55, 1.2, 3.45, 1.9, "The wardrobe", once('ward', ["His shirts. Sorted by color.", "Noam does the same thing, and doesn't know why."])),
  ];
  const COMPARE = "Compare the signatures, by Noam's wall";

  
  async function signs() {
    if (!D.sg) { await maya("This is how Dad signs. Now let's see which one is him."); D.sg = 1; }
    const opt = [["Hadassa's", { d: 3, l: 1, u: 1, s: -8 }], ["Mr. Levi's", { d: 2, l: 1, u: 1, s: -8 }], ["Reef's", { d: 2, l: 1, u: 1, s: 9 }]]; let ok = -1;
    const p = card(`<div class="sg"><p>Dad's signature, from the watch</p><div class="ref">${sig({})}</div><p>Which letter did he really sign?</p><div class="three">${opt.map(([t, o], i) => `<button data-i="${i}">${sig(o)}<span>${t}</span></button>`).join('')}</div></div>`);
    document.querySelectorAll('.sg button').forEach(b => b.onclick = () => { ok = +b.dataset.i; document.getElementById('cclose').click(); }); await p;
    if (ok < 0) return; if (ok !== 1) { sfx.bad(); await maya(ok === 0 ? "No. This one has three dots. Dad always ended with two." : "No. The writing leans the other way. Someone practiced, but with the wrong hand."); return; }
    await G.win("That's the signature!", "You found the real one out of three"); await maya("This is his signature. The real one."); await maya("Dad signed the demolition of the street. And the date... a week ago.");
    await maya("He's alive."); clue('signed', "Dad signed the demolition of the street. A week ago. He's alive, and he signed.");
    await G.wait(500); sfx.phone(1); await G.wait(900); sfx.phone(1); await maya("The payphone? It hasn't worked since I was born."); G.goto(24);
  }

  
  async function call() {
    sfx.clunk(); await maya("(The cable is cut. Fine. We answer.)"); await voice("Good morning, Maya. Did you sleep well?");
    const Q = [
      ["Your brother left something with me. Where should I return it?", ["To our house, number nine.", "To PO box forty, at the main post office.", "Sabo will take it."], 1, "You told me where you are, or who is helping you. Thank you."],
      ["He told me about your secret word. Falafel, isn't it?", ["Yes, that's the word.", "No, we changed it.", "What? We eat shawarma."], 2, "Now I know there is a word. Thank you."],
      ["And who else is reading the letters with you, Maya?", ["Nobody. What letters?", "Reef and Mr. Levi.", "I won't tell you."], 0, "So there is someone. How nice."],
    ];
    const HELP = ["(An address that isn't ours, and doesn't belong to anyone I love.)", "(He doesn't know if there's a word at all. So there's no word.)", "(Nobody's with me. And there are no letters.)"]; let miss = 0;
    for (let i = 0; i < Q.length;) { await voice(Q[i][0]); const c = await choose(Q[i][1]); if (c === Q[i][2]) { sfx.good(); i++; } else { sfx.bad(); await voice(Q[i][3]); await maya(miss++ ? HELP[i] : "(No. Think before answering. Lie like it's fun.)"); } }
    await voice("You lie so much better than he does."); await maya("And you talk exactly like the guest from room seven."); await voice('...');
    await voice("Have a lovely day, Maya. Don't waste it."); sfx.clunk(); await G.win("You lied to the liar", "He got nothing out of you. And you found out who he is."); clue('voice', "The Voice is the guest from room 7. All this time he slept across from our house.");
    await G.wait(300); sfx.horn(); await maya("That's the scooter's horn. Noam's scooter."); await maya("The man in the hat! He's taking the scooter!"); await maya("Then I'm taking the bike."); G.goto(25); await bikes();
  }

  
  async function bikes() {
    G.busy(true); await G.fade(1); man.hide(); await G.ride(0, 1); Object.assign(G.P, { x: -2.3, z: -20.6, yaw: 0, pitch: 0 }); man.floor = undefined; man.show(-1.6, -23.4, .15, 'Idle', 0); await G.fade(0); G.busy(false); await gideon();
  }

  async function gideon() {
    await G.win("You caught him", "On a bicycle. Chasing a scooter."); G.busy(true); sfx.clunk(); await G.wait(500);
    await gid("You're fast, Maya. Faster than your brother."); await maya("You knew I was here the whole time.");
    await gid("I had to lead them away from your house. The black car followed me, not you. And I hoped you'd make it to the end.");
    const c = await choose(["You're the one who counts the nights.", "Where is Noam?", "What did you do to my father?"]);
    await gid([D.count ? "Three thousand six hundred and fifty two. Did you count right?" : "Someone had to. I promised him.", "Below. Alive, and stubborn. He thinks I was chasing him. I was running ahead of him.", "I hid him. And it's the best and the worst thing I ever did."][c]);
    if (S.side?.secret) await maya("(Noam's godfather. So it's true.)");
    await maya("He signed the demolition. A week ago. This is his signature.");
    await gid("Yes. And if you know how to read it, look at the line underneath. He never underlined his name.");
    await maya("...Only in the note. And here."); await gid("It's not a line. It's a sign. It means: come.");
    await gid("The North Tower. Floor sixty. They know me there at every door. You, nobody is looking for.");
    D.trust = await choose(["I'm coming. But you walk in front of me.", "I'll come alone. Just tell me how to get in."], 1);
    await gid(D.trust === 0 ? "Clever. Your father always let me go first, too." : "Deliveries go in the back. Always deliveries. Nobody looks at the person holding a box.");
    clue('mark', "The line under Dad's signature is a sign: \"come\". North Tower, floor 60.");
    await maya("Noam below, Dad above, and me in the middle. With a box.");
    sfx.phone(.8); await G.wait(1300); sfx.phone(.8); await maya("The phone. Him again."); await gid("No. He never calls twice.");
    await G.fade(1); man.hide(); await G.wait(300); await G.fade(0); G.busy(false); await maya("Gone. Of course."); ringT = 0; G.goto(26);
  }

  function tick(dt) { if (S.s === 26 && G.isFree()) { ringT -= dt; if (ringT < 0) { ringT = 2.3; sfx.phone(Math.max(.25, 1.1 - Math.hypot(G.P.x + 7.3, G.P.z - 4.5) / 32)); } } }

  
  let ringT = 0;
  async function last() {
    G.busy(true); sfx.clunk(); await maya("I told you already. There's nobody here for you."); await G.wait(700);
    await noam("Maya?"); await maya("(That's his voice. But someone who lived across from our window for ten years knows how to imitate voices.)");
    for (; ;) { const c = await choose(["What's our word?", "Noam! Where are you?", "How do I know it's you?"]); if (c === 0) break; await noam(c === 1 ? "Wait. First ask me. Like we agreed." : "You know what to ask."); }
    await G.wait(500); await noam("Falafel."); await maya("...Falafel."); await G.win("It's really him", "You found your brother");
    await noam("I'm fine. Hungry. The soup here tastes like orange. The color."); await maya("You didn't come back. I waited all night, and you didn't come back."); await noam("I know. I'm sorry, Maya.");
    await maya("I found something of yours. From Dad. For your twelfth birthday."); await noam("I'm twenty two."); await maya("He's running a little late."); await G.wait(900);
    await noam("What time do you have?"); await maya("Ten to eight. And it's ticking, Noam. Someone wound it this week."); await noam("So he was home."); await maya("He was home.");
    await noam("I have a card in his name. North Tower, floor sixty."); await maya("And I have a box, and a man in a hat. Floor sixty.");
    await noam("Whoever gets there first, waits."); await maya("Whoever gets there first, hugs."); sfx.clunk(); await G.fade(1);
    await G.lines(["The Morning After", D.trust === 0 ? "Maya walks three steps behind the man she was afraid of." : "Maya walks alone. And she knows exactly who is walking behind her.", "On her wrist, a watch that's too big.", "Sixty floors above her, someone winds a second watch."]);
    const has = k => S.clues.some(c => c[0] === k), items = [[true, "You found Noam", "And he gave the right answer"], [!!D.count, "You counted the nights", D.count ? "Three thousand six hundred and something lines" : "There are lines on the wall by the door you haven't counted"], [!!D.guest, "The name in the guest book", D.guest ? "The guest signed in with Dad's name" : "Hadassa knows what name the guest used"], [has('car'), "The black car", has('car') ? "Mr. Levi saw it at five in the morning" : "Mr. Levi saw something that night"], [!!D.cat, "The cat let you pet him", D.cat ? "Once" : "He's hanging around by the trash cans"], [true, D.trust === 0 ? "You chose to go with Gideon" : "You chose to go alone", "It will change something in the tower"]], n = items.filter(x => x[0]).length;
    G.end("Part 2, chapter one. Next chapter: The Tower.", { rank: n === 6 ? "Dad's eyes" : n >= 4 ? "Morning detective" : "Little sister, first step", items });
  }

  const street = () => W.mode === 'street', st = (...a) => () => street() && a.includes(S.s), from = n => () => street() && S.s >= n, chat = f => async () => { await f(); };
  const points = [...homePoints,
    { p: [-7.9, 1.5, 16.9], r: 2.7, l: "Check the wall", on: st(20), do: marks },
    { p: [-7.9, 1.5, 16.9], r: 2.2, l: "The marks on the wall", on: from(21), do: chat(async () => { await maya("Ten years. Every night. In the rain, too."); }) },
    { p: [7, 1.5, 16], r: 3.4, l: "Talk to Sabo", on: from(20), do: async () => { if (S.s === 20) await sabo("Good morning, Maya. Tell me, what are all those lines on your wall?"); else if (S.s === 21) await sabo1(); else await sabo(S.s === 22 ? "Hadassa, Levi, Reef. I'll keep the coffee you don't drink warm for you." : "Be careful. And tell him, when you find him, that his tab is still open."); } },
    { p: [7.2, 1.5, -8.9], r: 3, l: "Talk to Hadassa", on: from(20), do: async () => { if (S.s === 22) await hadasa1(); else await hadasa(S.s < 22 ? "Good morning. Your brother came by last night. Polite, but running." : "Eat something, Maya."); } },
    { p: [-6.6, 1.5, 1.1], r: 2.8, l: "Talk to Mr. Levi", on: from(20), do: async () => { if (S.s === 22) await levi1(); else await levi(S.s < 22 ? "A lovely day. What a shame." : D.red ? "The door's still red, huh?" : "I'm standing here. Somebody has to stand here."); } },
    { p: () => { const q = W.people.reef.position; return [q.x, 1.5, q.z]; }, r: 3.2, l: "Talk to Reef", on: from(20), do: async () => { if (S.s === 22) await reef1(); else await reef(S.s < 22 ? "Closed. Except for emergencies. Are you an emergency?" : "Bring me your brother. And my coffee."); } },
    { p: [-8.9, 1.5, -.8], r: 3, l: "Compare the signatures", on: () => street() && S.s === 23 && !!D.watch, do: signs },
    { p: [-7.9, 1.4, 14.9], r: 2.6, l: "Go home", on: () => S.s === 23 && !inHome() && !D.watch, do: home },
    { p: [-7.3, 1.5, 4.5], r: 2.8, l: "Answer the phone", on: st(26), do: last },
    { p: [-8.9, 1.5, -.8], r: 2.8, l: "The wall between the houses", on: () => street() && ([20, 21, 22, 24].includes(S.s) || S.s === 23 && !D.watch), do: chat(async () => { await maya("Bricks. And a painted envelope. Noam went in here, and the wall closed behind him."); }) },
    { p: [-7.3, 1.5, 4.5], r: 2.6, l: "Answer the phone", on: st(24), do: call },
    { p: () => [W.cat.position.x, W.cat.position.y + .2, W.cat.position.z], r: 2.2, l: "Pet the cat", on: () => street() && S.s >= 20 && !D.cat, do: async () => { D.cat = 1; sfx.good(); await maya("Good morning, chief. You didn't sleep either."); G.toast("The cat allowed it. Once."); G.save(); } },
  ];
  function resume() {
    if (S.s <= 22) { for (const k of ['watch', 'in', 'pot', 'cup', 'clk', 'hint', 'key', 'open', 'chest', 'kid', 'sg']) delete D[k]; if (S.s < 22 || D.h && D.l && D.r) { delete D.h; delete D.l; delete D.r; } G.save(); }
    if (S.s === 25) bikes(); if (S.s === 23 && D.watch) G.goal(COMPARE); if (inHome()) homeGoal(1); }
  const target = () => { const B = [-7.3, 1.6, 4.5], W1 = [-8.9, 1.5, -.8]; if (S.s === 22) { const R = W.people.reef.position, L = [['h', [7.2, 1.6, -8.9]], ['l', [-6.6, 1.6, 1.1]], ['r', [R.x, 1.6, R.z]]].filter(q => !D[q[0]]).map(q => q[1]); return L.sort((a, b) => Math.hypot(a[0] - G.P.x, a[2] - G.P.z) - Math.hypot(b[0] - G.P.x, b[2] - G.P.z))[0]; } return { 20: [-7.9, 1.5, 16.9], 21: [6.8, 1.7, 15.9], 23: D.watch ? W1 : [-7.9, 1.5, 14.9], 24: B, 26: B }[S.s]; };
  return { points, target, get hints() { return hintsOf(); }, arrive, tick, resume };
}

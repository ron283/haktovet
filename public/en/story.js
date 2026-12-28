export const CODE = '1374';
export const LAST = 10;

export const LETTER = [
  ['house', "The missing house", "Between 11 and 15"],
  ['clock', "The hour that stopped", '7:00'],
  ['neon', "What is still lit", "Four"],
];
export const CODED = "Enter the code in the box on the wall";

export const GOALS = [
  "Find 13 Gefen Street",                       // 0
  "Ask at the kiosk where the house is",                  // 1
  "Talk to the mechanic in the garage",                 // 2
  "Bring Reef a coffee from the kiosk",                 // 3
  "Give Reef the coffee",                       // 4
  "Get Reef's power back on",                   // 5
  "Show Sabo the photo",                  // 6
  "Reach Maya without him seeing you",         // 7
  "Work out the code from the letter",                   // 8
  "Get into the elevator",                          // 9
];

const NOTE1 = "<div class=\"note torn\">Noam,<br><br>The missing house.<br>The hour that stopped.<br><span class=\"rip\">&nbsp;</span></div>";
const NOTE = "<div class=\"note\">Noam,<br><br>The missing house.<br>The hour that stopped.<br><hr>What is still lit.<br><br>In that order.<br>Dad</div>";
const PHOTO = `<div class="photo"><img src="./tex/photo.webp" alt="Sabo and Eli, young, arms around each other in front of the kiosk, and a man in a black hat off to the side">Sabo and Eli, opening the kiosk</div>`;

export function makeStory(G) {
  const { say, choose, card, sfx, W, S, man } = G;
  const saboP = W.people.sabo, reefP = W.people.reef;
  const sabo = t => say("Sabo", t, saboP), reef = t => say("Reef", t, reefP), noam = t => say("Noam", t), voice = t => say("The Voice", t), maya = t => say("Maya", t);
  const clue = (k, t) => { if (!S.clues.some(c => c[0] === k)) { S.clues.push([k, t]); G.badge(); sfx.clue(); G.toast("Added to your bag"); if (S.s === 8) G.letterFound(k); } G.save(); };
  const has = k => S.clues.some(c => c[0] === k);

  const hints = {
    0: ["The odd numbers are on the left. Go see what comes after 11.", "There's a narrow gap between 11 and 15. Stand in front of it."],
    1: ["The kiosk is on the right. Sabo has been sitting there since before I was born."],
    2: ["Reef from the garage sees everyone who comes into the street. She's across from 11.", "Noam, who is that man in the hat at the end of the street?"],
    3: ["Reef does nothing for free. And only Sabo has coffee."],
    4: ["The coffee is getting cold. Reef's garage is across from 11."],
    5: ["The fuse box is in the garage, on the right wall as you walk in.", "Every switch flips its neighbors too. Start at one end and work your way across.", "You only need two switches: the first and the fourth from the left."],
    6: ["Go back to Sabo and open your bag in front of him. He said something you never told him.", "What's Dad's name? And who said it first, you or Sabo?"],
    7: ["Noam, he's standing at the door. He isn't knocking. He's just standing there.", "You have the scooter remote. Its alarm wakes up the whole street.", "Set off the alarm from a distance, let him walk to the scooter, then come to the door. Don't pass close to him."],
    8: ["Dad always left riddles. Three lines, three numbers, in order.", "The missing house is easy, you've been looking for it all night. There's a big clock at the clockmaker's, at the end of the street on the right.", "The hotel sign has been burned out for years. Only one word is still lit. And a word can be a number.", "13, then 7, then 4. Four digits. Be careful, Noam."],
    9: ["You opened a wall?! Noam, he's behind you. Get in."],
  };

  
  async function sabo1() {
    await noam("Evening. I'm looking for 13 Gefen Street. I have a delivery.");
    await sabo("Thirteen? There's no thirteen here. There's eleven, there's fifteen. It's always been that way.");
    const c = await choose(["My name is on the package. In my dad's handwriting.", "Who used to live there, between the houses?", "So someone paid for a delivery to nowhere?"]);
    if (c === 0) await sabo("Let me see... no. No, don't show me.");
    if (c === 1) { await sabo("Nobody lives there. It's a wall. A wall and bricks."); await noam("The package has my name on it. That's my father's handwriting."); }
    if (c === 2) { await sabo("People pay for all kinds of nonsense."); await noam("That's my father's handwriting. He disappeared ten years ago."); }
    await sabo("Listen to me, kid. I've been here thirty years, and I never knew any Eli. Take the package, throw it in the sea, and go to bed.");
    await noam('...');
    const d = await choose(["Good evening, Sabo.", "You're sweating.", "Who are you looking at behind me?"]);
    if (d === 0) await sabo("Good evening. And watch out, the road is wet.");
    if (d === 1) await sabo("It's hot in here. It's the lamp.");
    if (d === 2) { await sabo("At no one. Don't turn around. Just... don't turn around fast."); S.saw = 1; }
    S.clues.push(['sabo', "Sabo: \"I never knew any Eli.\""]); G.badge(); G.goto(2);
  }

  
  async function booth() {
    S.booth = 1; sfx.clunk(); await noam("Hello?");
    await say("The payphone", '...');
    await say("The payphone", "You're late.");
    const c = await choose(["Late for what?", "Who is this?", "(say nothing and listen)"]);
    if (c === 0) await say("The payphone", "By ten years.");
    if (c === 1) await say("The payphone", "Wrong number. That's what you'll say, if they ask.");
    if (c === 2) { await noam("(There's a noise in the background. A train. But there's no train here.)"); clue('train', "I heard a train on the payphone. There is no train in this neighborhood."); }
    sfx.clunk(); await noam("They hung up. And the cable... the cable on this phone is cut."); sfx.sting(); G.save();
  }

  
  async function reef1() {
    await reef("Closed.");
    await noam("The sign says \"open all night\".");
    await reef("Open for people who pay. What have you got there, courier?");
    const c = await choose(["A package for an address that doesn't exist.", "I'm looking for information about my father.", "Sabo from the kiosk is lying to me."]);
    if (c === 0) await reef("Thirteen Gefen. You're the third one to ask. The first two never came back to ask again.");
    if (c === 1) await reef("Everybody's looking for someone. On this street you mostly find spare parts.");
    if (c === 2) await reef("Sabo lies to everyone. But usually about prices.");
    await reef("I have something you might like. A photo. I found it inside the door of an old van.");
    await noam("How much?");
    await reef("Coffee. Black, with cardamom. Sabo won't sell to me since I fixed his fridge.");
    await noam("You fixed it, and he's angry?");
    await reef("I fixed it. I didn't say it works.");
    await reef("And courier. The man in the hat, at the end of the street. He got here five minutes after you."); G.goto(3);
  }
  async function coffee() {
    await noam("Black coffee. With cardamom.");
    await sabo("You don't look like a cardamom guy to me.");
    const c = await choose(["It's for Reef.", "I have a long night ahead."]);
    if (c === 0) { await sabo("For Reef! Tell her my fridge is singing. Singing, I tell you. Take it. And tell her it cost double."); S.honest = 1; }
    else await sabo("Me too. Take it, on the house. And drink it far away from here.");
    G.toast("You got: black coffee with cardamom"); sfx.good(); G.goto(4);
  }
  async function reef2() {
    await reef("I smell cardamom. Put it here.");
    if (S.honest) { await noam("He said the fridge is singing."); await reef("Of course it's singing. I wired a radio into it."); }
    await reef("Here, a deal's a deal. The photo is right here, just let me...");
    sfx.clunk(); W.power(false); await G.wait(900);
    await noam("Reef?");
    await reef("Don't move. This isn't a blackout. Look, the street still has light.");
    await reef("Somebody cut only me. The fuse box is on the wall behind you, by the entrance. I'll guard the door with a pipe wrench."); G.goto(5);
  }
  async function fuse() {
    if (!await G.switches()) return;
    W.power(true); await G.win("Light!", "You got Reef's power back");
    await noam("We have light.");
    if (!S.fuse) { await noam("There's an old sticker inside the box. \"Main: 13 Gefen\". That line is still live. Someone is using it."); clue('line', "Reef's fuse box has a live line marked \"13 Gefen\"."); S.fuse = 1; }
    await reef("Nice, courier. Take it. Before this one disappears too."); sfx.paper(); await card(PHOTO);
    clue('photo', "A photo: Sabo and Dad, arms around each other, at the opening of the kiosk. On the back: \"Sabo and Eli\". A man in a hat stands off to the side.");
    await noam("That's my dad. And that's... Sabo.");
    await reef("And look who's standing on the side. Twenty years, and the same hat.");
    await reef("So now you know Sabo is lying. The question is whether you know when.");
    await reef("One more thing, for free, don't get used to it. At night I hear an engine under my floor. And I don't have a basement."); G.goto(6);
  }

  
  async function confront() {
    await noam("You lied to me.");
    await sabo("What are you talking about?");
    const NO = { house: "And there isn't. Go count. That's not a lie, that's arithmetic.", photo: "He's a customer. I hug all my customers.", line: "Electricity is Reef. Go complain to Reef.", train: "A train? Here? Go to sleep, kid." }; let miss = 0;
    for (; ;) {
      const k = await G.present("Which proof do you put on the counter?"); if (k === 'sabo') break; if (!k) { await sabo("Well? I close in ten years."); return; }
      sfx.bad(); await sabo(NO[k] || "That's what you've got?"); if (++miss === 2) await noam("(He said one sentence he shouldn't have known how to say. It's written down in my bag.)");
    }
    await noam("You told me: \"I never knew any Eli\"."); await sabo("So? I never did.");
    for (; ;) { const c = await choose(["I never told you his name.", "You're just lying."]); if (c === 0) break; await sabo("A liar is someone you can prove it to."); }
    await G.win("You caught him!", "Sabo knew Dad. He was lying to you from the very first minute.");
    sfx.sting(); saboP.userData.mood = 1; await sabo('...'); sfx.paper(); await card(PHOTO, "Put it on the counter");
    await sabo("He was like a brother to me. Ten years I've been sitting here, facing that wall, hoping you'd never come.");
    const c = await choose(["Where is he?", "Why didn't you tell us anything?", "Who is the man in the hat?"]);
    await sabo(["I don't know. I only know where he went in. And I never saw him come back.", "Because he asked me to. Because when you know, someone comes to you. You have a little sister, Noam. He was thinking of her.", "His name is Gideon. He was the third one of us. Today he works for people who live up high."][c]);
    await sabo("The name on the package is your name. So it's not a delivery. It's yours. Open it.");
    await G.wait(300); sfx.paper(); await card(NOTE1);
    clue('note', "Dad's note: \"The missing house. The hour that stopped.\" The bottom half is torn off.");
    S.clues.push(['key', "A small brass key, no markings."]);
    await noam("A torn note, a key, and an old phone. It isn't even charged.");
    await call();
  }
  async function call() {
    for (let i = 0; i < 3; i++) { sfx.ring(); await G.wait(950); }
    await noam("...Hello?");
    await voice("At last. Don't go home."); if (S.side.voice) { await noam("That voice. I heard it tonight. Through a pipe."); await voice("You have a good ear. Pity I'm no longer in the room."); }
    const c = await choose(["Who is this?", "Where is my father?"]);
    await voice(c === 0 ? "Someone who has waited ten years for this call. You take so long to answer." : "Alive, if that's the question. Close, if that's the next one.");
    await noam("Can you see me?");
    W.killLamp(1, false); sfx.clunk(); await G.wait(700);
    await voice("A little less, now. And so can they.");
    const d = await choose(["Nobody knows I opened it. I'm alone.", "Sabo let me open the package."]);
    S.told = d; await voice(d ? "Sabo. Of course. Thank you for your honesty, Noam. Truly." : "Good. Keep it that way.");
    sfx.msg(); await say("Text from Maya", "Noam there's someone at our door. He's not knocking. He's just standing there");
    await voice("I told you not to go home. I didn't say why.");
    await noam("Maya."); G.goto(7); G.setup();
    G.toast("You have the scooter remote");
  }

  
  async function alarm() {
    S.alarm = 1; G.alarm(); G.toast("He's going to check. Now!");
  }
  async function mayaDoor() {
    if (man.visible && man.dist(-7, 15) < 5) return;
    man.stop(); G.quiet();
    await maya("Noam?"); await noam("It's me. Don't open up. Are you okay?");
    await maya("He said my name through the door. Quietly. Like he knows me.");
    const c = await choose(["Tell her the truth about Dad", "Tell her everything is fine"]);
    if (c === 0) { S.truth = 1; await noam("The package is from Dad. He's alive, Maya. I think he's alive."); await maya("...I know."); await noam("What do you mean, you know?"); }
    else { await noam("Everything's fine. Another courier's mistake."); await maya("You're a terrible liar. You've always been a terrible liar."); }
    await maya("A month ago I found something inside the plug of his radio. Half a note. I was scared to show you.");
    sfx.paper(); await card(NOTE); const n = S.clues.find(x => x[0] === 'note'); if (n) n[1] = "The whole note: \"The missing house. The hour that stopped. What is still lit. In that order.\""; G.badge(); sfx.clue();
    await noam("Lock the door. Turn off the light. And don't open it for anyone. Not even me, unless I say our word.");
    await maya("Falafel."); await noam("Falafel.");
    man.hide(); S.alarm = 0; G.goto(8); G.setup();
    if (S.told) await noam("(The light in Sabo's kiosk went out. He never turns it off.)");
  }

  
  async function pad() {
    if (has('clock') && has('neon') && !G.chasing() && !await G.side.leave('street')) return;
    if (!S.keyed) { await noam("There's a small electrical box here, painted the color of the bricks. And the key... fits."); sfx.clunk(); S.keyed = 1; W.led.visible = true; G.save(); }
    if (has('clock') && has('neon') && !G.chasing()) {
      await voice("Noam. Don't turn around."); if (!S.told) await say("Sabo, from afar", "Sir! Sir in the hat! You forgot your change!"); await voice(S.told ? "He's walking toward you. Not fast. He never hurries." : "You have a little time. The old man is holding him up."); G.chase(S.told ? .55 : .4);
    }
    if (!await G.keypad(CODE)) return;
    G.busy(true); G.hold(true); sfx.grind(); W.liftGlow.visible = true;
    G.win("The wall opened!", "For three thousand nights, nobody found 13 Gefen Street. You did."); await G.tween(2400, t => { W.secret.position.z = -1.45 * t; W.secret.position.x = -.14 * Math.min(1, t * 6); });
    W.secret.visible = false; G.busy(false); G.hold(false); G.goto(9);
  }
  async function ride() {
    const chased = G.chasing(); G.endChase(); G.busy(true); await G.fade(1);
    if (chased) await G.lines(["The door closes.", "He lays a hand on the wall, from the other side.", "He doesn't look disappointed."]);
    await G.ready(); G.enterLift(); await G.fade(0); sfx.clunk(); await G.wait(700); G.liftOn(true);
    await voice("There is only one button. You already pressed it when you walked in.");
    await noam("How deep does this go?");
    await voice("Once it was a train station. Then a shelter. Then they erased it from the maps, and that's when it became interesting.");
    const c = await choose(["Was my father here?", "And why should I believe you?"]);
    await voice(c === 0 ? "Your father built half the things down here. The other half he tried to take apart." : "Don't. That's the first rule down there. You learn fast.");
    G.liftHalt(true); sfx.sting(); await G.wait(1500);
    await noam("Hello? ...Hello?"); await G.wait(800); sfx.clunk();
    await say("An old recording", "Floor seven. If you can hear this, I stopped the elevator for you for thirty seconds.");
    await noam("...Dad?");
    await say("An old recording", "Noam, listen. There will be a voice. It will be nice, and it will know everything. Don't tell it what you're looking for.");
    await say("An old recording", "Because it's looking for me. And it needs you for that.");
    sfx.clunk(); await G.wait(600); G.liftHalt(false);
    await voice("...oam? Noam? You were cut off. Half a minute. Did something happen?");
    const d = await choose(["No. Just static.", "I heard my father."]);
    S.tape = d; await voice(d ? "Really. And what did he say?" : "Static. Yes. This elevator is old.");
    if (d) { const e = await choose(["That you're nice.", "Not to believe you."]); await voice(e ? "Pity. He was always dramatic." : "He said that? Well. People change."); }
    await voice("There are levels down there. You start without one. And don't tell anyone your last name.");
    await G.liftArrive(); sfx.clunk(); await G.wait(500);
    await voice("Look closely. The first time is always the most beautiful.");
    G.busy(false); S.s = LAST; G.goal("Step out onto the balcony");
  }
  async function finale() {
    G.busy(true); await noam("All these years. Right under our feet.");
    await G.wait(700); sfx.bell(); await G.wait(1200);
    await say("Loudspeaker", "Attention please. Elevator thirteen has arrived.");
    await say("Loudspeaker", "Welcome, Noam, son of Eli.");
    W.freeze(true); sfx.sting(); await G.wait(2600);
    await noam("...They're all looking at me.");
    if (S.told) await voice("Oh, Noam. I forgot to tell you. Sabo's kiosk closed tonight.");
    else { sfx.msg(); await say("Text from Sabo", "I held him up as long as I could. The light in the kiosk is on. As long as it's on, you have somewhere to come back to."); }
    await G.fade(1); G.busy(false); await G.next();
  }

  
  const st = (...a) => () => a.includes(S.s), up = () => S.s < LAST;
  const points = [
    { p: [-8.9, 1.5, -.8], r: 3, l: "Check the wall", on: st(0), do: async () => { await noam("11. And then... 15. There's no 13."); await noam("There's only a narrow brick wall here. And someone painted an envelope on it."); clue('house', "The house numbers: 9, 11, 15, 17. The missing house is between 11 and 15."); G.goto(1); } },
    { p: [-8.9, 1.5, -.8], r: 3, l: "The wall between the houses", on: st(1, 2, 3, 4, 5, 6, 7), do: async () => { await noam(S.fuse ? "A brick wall. And a live power line running into it. The bricks are warm." : "A brick wall, and a drawing of an envelope. No door. Someone here must know something."); } },
    { p: [-8.9, 1.4, -1.1], r: 2.8, l: "The electrical box", on: st(8), do: pad },
    { p: [-8.9, 1.3, -.8], r: 2.6, l: "Get into the elevator", on: st(9), do: ride },
    { p: [6.6, 1.6, 15.9], r: 3, l: "Talk to Sabo", on: () => up() && !W.kioskShut, do: async () => {
      if (S.s === 0) { await sabo("We don't order deliveries. We sell."); await noam("(First I'll check the numbers on the houses.)"); }
      else if (S.s === 1) await sabo1(); else if (S.s === 2) await sabo("Still here? I told you. Bed."); else if (S.s === 3) await coffee(); else if (S.s === 4) await sabo("The coffee's getting cold, kid."); else if (S.s === 5) await sabo("What happened to Reef? Why is it dark over there? ...No, don't tell me."); else if (S.s === 6) await confront();
      else if (S.s === 7) await sabo("What are you standing here for? Go to your sister! And keep your distance from him, he hears every step.");
      else { await sabo("Eli used to say: if you only look straight ahead, you miss the signs."); await sabo("And beware of anyone who talks nicely on the phone. I'll do what I can about the other one."); }
    } },
    { p: [6.2, 1.4, 16], r: 3, l: "The closed kiosk", on: () => up() && W.kioskShut, do: async () => { await noam("Sabo? ...The kettle is still warm. The chair is knocked over."); await noam("I told him. I told the Voice about him."); } },
    { p: [11.3, 1.6, 8.3], r: 3.2, l: "Talk to Reef", on: () => up() && S.s !== 5, do: async () => {
      if (S.s < 2) { await reef("If it's not on fire, come back when it's on fire."); } else if (S.s === 2) await reef1(); else if (S.s === 3) await reef("Coffee. Black. Cardamom."); else if (S.s === 4) await reef2(); else if (S.s === 6) await reef("Why are you still here? Go ask him.");
      else if (S.s === 7) await reef("He walked by a minute ago. He smells like an old closet. Got anything that makes noise? Use it.");
      else { await reef("The street light outside just burned out. It was new."); await reef("Whatever it is, courier, don't sign anything."); }
    } },
    { p: [12, 1.6, -2.75], r: 2.8, l: "The fuse box", on: st(5), do: fuse },
    { p: [-7.4, 1.5, 4.5], r: 2.4, l: "Answer the phone", on: () => S.s > 0 && S.s < 7 && !S.booth, do: booth },
    { p: [-7.4, 1.5, 4.5], r: 2, l: "The payphone", on: () => up() && S.booth, do: async () => { await noam("The cable is cut. But the receiver is still warm."); } },
    { p: [-7.8, 1.5, 15.9], r: 2.4, l: "The intercom at home", on: () => S.s === 7 && !(man.visible && man.dist(-7, 15) < 5), do: mayaDoor },
    { p: [-7.8, 1.5, 15.9], r: 2.2, l: "The intercom at home", on: () => up() && S.s !== 7, do: async () => { if (S.s > 7) { await maya("Password?"); await noam("Falafel."); await maya("I'm fine. Go already."); } else { await maya("So when are you coming up? There's couscous."); await noam("One last delivery. Ten minutes."); } } },
    { p: [6.3, 3.6, -21.2], r: 7, l: "The clockmaker's clock", on: up, do: async () => { await noam("Seven exactly. The hands aren't moving. Judging by the dust, not for many years."); clue('clock', "The clockmaker's clock stopped at exactly 7:00."); } },
    { p: [6.7, 5.6, -7.3], r: 9, l: "The neon sign", on: up, do: async () => { await noam("\"Hotel Four Winds\". Two words are burned out. Only \"Four\" is still lit."); clue('neon', "The hotel sign: only the word \"Four\" is still lit."); } },
    { p: [-7.8, 2.1, -2.75], r: 2, l: "House number", on: () => S.s > 0 && up(), do: async () => { await noam("9, 11, and then 15. Someone skipped 13. A whole street, and nobody noticed."); clue('house', "The house numbers: 9, 11, 15, 17. The missing house is between 11 and 15."); } },
    { p: [-1.2, 1.5, -27], r: 4, l: "Read the sign", on: up, do: async () => { await noam("Thirty days. And then this whole street becomes a parking lot for a tower."); if (has('line')) await noam("They don't want the street. They want what's under it."); else await noam("Maya doesn't know yet. Or she knows and isn't saying."); } },
  ];
  const anywhere = { l: "Scooter remote: set off the alarm", on: () => S.s === 7 && !S.alarm && man.visible, do: alarm };
  const WATCH = { 2: [-7.62, -19.4, Math.PI / 2], 3: [-7.62, -19.4, Math.PI / 2], 4: [7.6, -14.6, -Math.PI / 2], 6: [-7.62, -6.4, Math.PI / 2] };
  return { points, anywhere, hints, finale, WATCH, NOTE, NOTE1, PHOTO, intro: ["Gefen Street. 11:40 PM.", "The last delivery of the night.", "One address on the package: 13 Gefen Street.", "And one name. Yours."] };
}

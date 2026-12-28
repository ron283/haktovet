export const TAPES = {
  1: ["Ten years ago, Sunday", "Testing, testing. Noam is twelve today. I bought him a watch, and forgot to give it to him. It's in the drawer. If he ever hears this: second drawer, Noam. Under the socks."],
  2: ["Ten years ago, Tuesday", "I signed something today. They told me it was a drainage document. Three pages about sewers, and on the fourth page, the name of our street. I need to read more slowly."],
  3: ["Ten years ago, Wednesday", "Our friend asked for a room at the hotel. One night, he said. He likes to listen through walls. He says that's when people are most honest, when they think you're a pipe."],
  4: ["Ten years ago, Thursday", "Gideon and I had a fight. He wanted to tell everyone. I wanted to wait. In the end he said: go. I'll watch over them. I laughed. Gideon can't even watch over a plant."],
  5: ["Ten years ago, tonight", "I'm writing a note now and tearing it in two. Half for Noam, half for Maya. Alone, neither of them will solve it. That's the idea. So they won't be alone."],
};

const PARCELS = [
  ['p1', "A heavy package. It says: \"For Mrs. Azulai. The door that matches my lipstick.\"", 11],
  ['p2', "A padded envelope. It says: \"For Dr. Stern. I live under the eye.\"", 15],
  ['p3', "A small box. It says: \"For Shuli. The last house before the demolition.\"", 17],
];

export function makeSide(G) {
  const { say, choose, sfx, W, S } = G, Q = S.side ??= {}; S.tapes ??= [];
  const noam = t => say("Noam", t), who = (n, k, src) => t => say(n, t, W[src][k]);
  const hadasa = who("Hadassa", 'hadasa', 'people'), ziko = who("Ziko", 'ziko', 'folk'), rosa = who("Rosa", 'rosa', 'folk'), baruch = who("Baruch", 'baruch', 'folk'), boris = who("Boris", 'boris', 'folk'), noa = who("Noa", 'noa', 'folk');
  const task = (k, t, done) => { Q.tasks ??= {}; Q.tasks[k] = [t, !!done]; G.badge(); if (!done) { sfx.msg(); G.toast("New side mission in your bag"); } else G.win("Well done!", "Side mission complete", 1); G.sideNote(); G.save(); };

  async function tape(n) {
    if (S.tapes.includes(n)) return; S.tapes.push(n); sfx.clunk(); await G.wait(300);
    await say("Dad's tape", TAPES[n][0] + '. ' + TAPES[n][1]); G.badge(); G.win(`Tape ${S.tapes.length} of 5`, S.tapes.length === 5 ? "You found them all" : '', 1); G.save();
  }

  
  async function scooter() {
    if (!Q.tasks?.parcels) {
      await noam("I still have three more deliveries for this street. And nobody wrote a house number. Of course.");
      Q.left = ['p1', 'p2', 'p3']; task('parcels', "Deliver three packages on the street. The addresses are riddles."); await parcels(); return;
    }
    if (Q.left?.length) return parcels();
    await noam(S.s < 7 ? "The box is empty. Only the package for 13 is left." : "\"Don't go home\". Lovely.");
  }
  const parcels = () => G.card("<h2>In the box</h2><ul>" + PARCELS.filter(p => Q.left.includes(p[0])).map(p => `<li>${p[1]}</li>`).join('') + '</ul>');
  const doors = {
    11: async () => {
      await say("Mrs. Azulai", "Finally! Quiet, Kipi, it's only the courier. He doesn't bite. He judges.");
      await say("Mrs. Azulai", "Did you hear they're tearing us down? Forty years I've lived here. Yesterday a man in a hat stood right there and asked me one question.");
      const c = await choose(["What did he ask?", "What did he look like?"]);
      if (c) await say("Mrs. Azulai", "Like someone who hasn't slept. Since the nineties.");
      await say("Mrs. Azulai", "He asked if the girl from number nine was back from school yet. Every day he asks. I told him: sir, ask her father. He said: that's exactly what I'm doing.");
      await noam("(The girl from number nine. That's Maya.)");
    },
    15: async () => {
      await say("Dr. Stern", "Under the eye, huh? You figured it out. Most couriers leave it with the neighbors.");
      await noam("Why do you have such a big camera?");
      await say("Dr. Stern", "Because of the wall. There, next to me. A year ago I saw it move. My wife said I need sleep. I bought a camera, and she said I need a different wife.");
      const c = await choose(["And what did the camera catch?", "Walls don't move."]);
      if (c) await say("Dr. Stern", "That's what I said. A year ago.");
      await say("Dr. Stern", "Once a month, at four in the morning, the camera goes dark for five minutes. And when it comes back, there are wet shoe prints on the sidewalk. Going out. Never coming in.");
    },
    17: async () => {
      await say("Shuli", "I'm not selling.");
      await noam("I'm just the courier."); await say("Shuli", "Oh. Everyone signed, you know? The whole street. Except me. They showed me the demolition letter, so I asked to see who had signed it.");
      await noam("And who signed it?");
      await say("Shuli", "The name was smudged. I could only read the first name. Eli."); sfx.sting(); await noam('...');
      await say("Shuli", "Here. This was in my mailbox, with your name on it. I've been waiting a week for a courier named Noam to show up. What are the odds.");
      await tape(2);
    },
  };
  const ring = n => async () => {
    sfx.key(); await G.wait(500);
    if (Q['d' + n]) return void await say("Intercom", { 11: "Kipi, quiet! ...I already got mine, sweetie. Good night.", 15: "If you're the wall, I'm filming.", 17: "I'm still not selling." }[n]);
    if (!Q.left?.length) return void await noam("I have nothing for them. Maybe in the scooter box.");
    const L = PARCELS.filter(p => Q.left.includes(p[0])), c = await choose([...L.map(p => p[1].split("It says: ")[0].trim().replace('.', '')), "(walk away)"], 1);
    if (c >= L.length) return; if (L[c][2] !== n) { sfx.bad(); await say("Intercom", "That's not mine. And read what it says, it's not decoration."); return; }
    Q.left = Q.left.filter(x => x !== L[c][0]); Q['d' + n] = 1; await doors[n](); G.save();
    if (!Q.left.length) { task('parcels', "Deliver three packages on the street.", 1); await noam("That's it. All three told me something about this street, and none of them sounded surprised."); }
  };

  
  async function hotel() {
    if (!Q.h) {
      await hadasa("No rooms. There are rooms, but no."); await noam("I'm not looking for a room.");
      await hadasa("Then you're the first this year. Say, are you a courier? I need a courier. For room seven.");
      await hadasa("The guest in room seven checked in for one night. Ten years ago. He pays every month, in cash, under the door. I've never seen him.");
      const c = await choose(["You never knocked?", "Maybe he's dead."]);
      await hadasa(c ? "Dead people don't complain about the soup, sweetie." : "I knocked. He doesn't open. But he answers. In knocks. On the pipe.");
      await hadasa("This pipe, here in the wall, goes straight up to him. He knocks, and if you repeat it exactly, he talks. I'm old. The rhythm gets away from me.");
      Q.h = 1; task('hotel', "Talk to the guest in room 7, through the pipe by the hotel entrance.");
    } else if (Q.h === 1) await hadasa("The pipe, sweetie. Left of the door. Listen well, and repeat after him.");
    else if (Q.h === 2) { await noam("He said the soup was salty."); await hadasa("Ten years, and that's what he has to say. ...What does his voice sound like?"); await noam("Pleasant. Like on the radio."); await hadasa("Then why do you have goosebumps?"); Q.h = 3; task('hotel', "Talk to the guest in room 7.", 1); }
    else await hadasa("If you want a room, eight is free. The walls are thin.");
  }
  async function pipe() {
    if (!Q.h) return void await noam("An old pipe. Someone is knocking on it from above. Three knocks, a pause, three knocks.");
    if (Q.h > 1) return void await noam("Silence. But I'm pretty sure he's listening.");
    if (!await G.knock()) return;
    await say("The voice from the pipe", "Finally, someone with rhythm."); await noam("Who are you?");
    await say("The voice from the pipe", "A guest. We're all guests on this street. Some of us just pay on time.");
    const c = await choose(["Why don't you come out?", "Do you know Eli?", "(tell him nothing)"]);
    await say("The voice from the pipe", ["Why go out? You can hear everything from here. For example, that you step harder on your left foot.", "What a lovely question. Ask me again, later. Once we've met.", "Silence. Clever. Your father never knew how to keep quiet."][c]);
    if (c === 2) { sfx.sting(); await noam("What did you say?"); }
    await say("The voice from the pipe", "Something is dropping down to you. And tell Hadassa the soup was salty."); Q.h = 2; Q.voice = 1; await tape(3); G.save();
  }

  
  const ROUTE = [[-6.2, 8.4], [-2.6, 2.2], [2.4, -1.6], [6.2, -4.6], [2, -7], [-5.6, -6.9], [-6.75, -5.9]];
  async function cat() {
    if (Q.cat === undefined) { sfx.clue(); await noam(S.s === 7 ? "You saw him too, huh? Your ears are down." : "Hey. You work nights too?"); await noam("He looks at me, then at the street. Then at me again. Okay, I get it."); Q.cat = 0; task('cat', "Follow the cat."); }
    else if (Q.cat >= ROUTE.length) await noam("Good work. You're the only cop on this street."); else await noam("I'm coming, I'm coming.");
  }
  const tickCat = (P, dt) => {
    const c = W.cat; if (!c || Q.cat === undefined) return; const i = Math.min(Q.cat, ROUTE.length - 1), [x, z] = ROUTE[i], dx = x - c.position.x, dz = z - c.position.z, d = Math.hypot(dx, dz), y = Math.abs(x) > 4.95 ? .16 : 0;
    if (d > .08) { const s = Math.min(d, dt * 1.7); c.position.x += dx / d * s; c.position.z += dz / d * s; const gy = Math.abs(c.position.x) > 4.95 ? .165 : .01; c.position.y += (gy - c.position.y) * Math.min(1, dt * (c.position.y > gy + .2 ? 6 : 14)); }
    else { c.position.y = y + .005; if (Q.cat < ROUTE.length && Math.hypot(P.x - x, P.z - z) < 2.7) { Q.cat++; if (Q.cat === ROUTE.length) { sfx.clue(); G.toast("The cat is scratching a crate"); } else sfx.tap(); G.save(); } }
  };
  async function crate() {
    if ((Q.cat ?? 0) < ROUTE.length) return void await noam("An old wooden crate. Tied shut. Something has been scratching at it.");
    if (Q.crate) return void await noam("Empty. Except for cat hair.");
    Q.crate = 1; sfx.paper(); await noam("There's a blanket here, an open tin of sardines, and a photo of two kids. Me and Maya. Someone's been sitting here. Many times."); await noam("The sardines are fresh."); await tape(4); task('cat', "Follow the cat.", 1);
  }

  const st = S0 => S0, street = () => S.s < 10;
  const points = [
    { p: [1.7, .9, 22.4], r: 2.4, l: "The scooter box", on: () => street() && S.s !== 7, do: scooter },
    ...[[11, 2.2], [15, -3.9], [17, -17]].map(([n, z]) => ({ p: [-7.85, 1.4, z], r: 2.1, l: "Ring the doorbell", on: () => street() && S.s !== 7 && !G.chasing(), do: ring(n) })),
    { p: [7.2, 1.55, -8.9], r: 2.7, l: "Talk to Hadassa", on: () => street() && W.people.hadasa && !G.chasing(), do: hotel },
    { p: [7.75, 1.4, -13], r: 2.2, l: "The pipe", on: () => street() && !G.chasing(), do: pipe },
    { p: () => [W.cat.position.x, W.cat.position.y + .3, W.cat.position.z], r: 2, l: "The cat", on: street, do: cat },
    { p: [-7.4, .5, -5.95], r: 1.9, l: "The wooden crate", on: street, do: crate },
  ];

  
  async function zikoQuest() {
    if (Q.z === undefined && S.s >= 12) {
      await ziko("Wait. You're a courier, right? You bring things to people?"); await noam("More or less.");
      await ziko("My sister Noa. She works for Baruch, \"Fixes Everything\". Not because she wants to. I took something from him once, and she's paying for it. A year already.");
      const c = await choose(["I'll talk to him.", "What did you take?"]); if (c) await ziko("An orange. A real one. From up there. You don't get what an orange is down here.");
      await ziko("If you get her out, I owe you. And I never owe people."); Q.z = 1; task('noa', "Free Noa from Baruch, \"Fixes Everything\"."); return true;
    }
    if (Q.z === 6) { await ziko("She's been yelling at me for ten minutes. Best thing that's happened to me all year."); await ziko("Take this. I found it once behind the lockers. And when you need someone to make some noise, I'm your man."); Q.z = 7; task('noa', "Free Noa.", 1); await tape(1); return true; }
    return false;
  }
  async function baruchTalk() {
    if (!Q.z) return void await baruch("If it's broken, it's mine. If it's not broken, give me a minute.");
    if (Q.z === 1) {
      await noam("I'm here about Noa."); await baruch("My best one. Hands of a surgeon. What about her?"); await noam("How much does she owe?");
      await baruch("One orange. And a year of interest."); const c = await choose(["It's an orange!", "What do you really need?"]);
      if (!c) await baruch("Exactly! An orange! You're starting to get it!");
      await baruch("I'm building a signal lamp for the train. The only train still running. I'm missing one red bulb. One. Bring me a bulb, and Noa is yours."); await baruch("Rosa from the soup hung one over her pot. She says it's good for the appetite."); Q.z = 2; task('noa', "Bring Baruch a red bulb. Rosa, at the soup stand, has one.");
    } else if (Q.z < 5) await baruch("Bulb. Red. Round. Not hard.");
    else if (Q.z === 5) { await baruch("Look at that beauty. Red as sin."); await baruch("Noa! You're free. ...Take the good screwdriver. Don't tell anyone."); await noa("He really gave it to you? For me?"); await noa("I'm Noa. And you're the courier everyone's talking about. Watch out for anyone who speaks well of you."); await noa("The train, by the way. It'll run now. If you need to get away, it's waiting in the tunnel behind the soup."); Q.z = 6; task('noa', "Tell Ziko that Noa is free."); }
    else await baruch("It's quiet here without her. Nobody corrects me.");
  }
  async function noaTalk() { await noa(!Q.z ? "Don't touch that, it's hot. That too." : Q.z < 5 ? "If you're here to rescue me, take a number." : "Tell Ziko he's dead. With love."); }
  async function rosaTalk() {
    if (!Q.z || Q.z === 1) { await rosa("Soup of the day: orange."); await noam("Orange is a flavor?"); await rosa("Orange is what there is."); return; }
    if (Q.z === 2) {
      await noam("I need your red bulb."); await rosa("And I need my ladle. I've been serving with a shoe for a month."); await noam("With a shoe?"); await rosa("A clean one.");
      await rosa("Boris, who guards the lockers, took it. He decided a ladle is a weapon. Get it back, and the bulb is yours."); Q.z = 3; task('noa', "Return Rosa's ladle. Boris, by the lockers, took it.");
    } else if (Q.z === 3) await rosa("With a shoe, sweetie. With a shoe.");
    else if (Q.z === 4) { await rosa("My ladle! Come, taste some soup fit for humans."); await noam("...It really is orange."); await rosa("Your father used to say it tastes like light. He was a dreamer, your father. Take the bulb."); Q.z = 5; sfx.good(); task('noa', "Bring the red bulb to Baruch."); }
    else await rosa("Orange?");
  }
  async function borisTalk() {
    if (Q.z === 3) {
      await noam("You have Rosa's ladle."); await boris("Blunt weapon. Section four."); await noam("It's a ladle.");
      await boris("Everything's a weapon, if you believe in yourself. Fine. I'm bored. Let's play. Three cups, one ball. Follow it, win it.");
      if (!await G.cups()) return void await boris("Too slow. Come back when you wake up.");
      await boris("Good eyes. Your father had eyes like that. He beat me at this every night, for a year."); await boris("Take the ladle. I saw nothing. I'm a guard, that's my job."); Q.z = 4; sfx.good(); task('noa', "Return the ladle to Rosa.");
    } else await boris(S.s < 14 ? "Badge? No badge? Then no lockers." : "Adam Katz. Level one. Go ahead. ...You don't look like an Adam.");
  }
  async function hidden() { Q.t5 = 1; await noam("There's something stuck under the train car. A tape. With an envelope drawn on it."); await tape(5); }

  const Z = 300, Y = -7.4, hall = () => S.s >= 11 && S.s <= 14;
  const hallPoints = [
    { p: [5.9, Y, Z - 16.4], r: 2.8, l: "Talk to Baruch", on: hall, do: baruchTalk }, { p: [5.9, Y, Z - 18.8], r: 2.6, l: "Talk to Noa", on: () => hall() && !(Q.z >= 6), do: noaTalk },
    { p: [5.9, Y, Z - 33.4], r: 2.8, l: "Talk to Rosa", on: hall, do: rosaTalk }, { p: [3.4, Y + .3, Z - 80.8], r: 3, l: "Talk to Boris", on: hall, do: borisTalk },
    { p: [-8, Y - 1.2, Z - 60.5], r: 2.6, l: "Something under the train car", on: () => S.s >= 11 && !Q.t5, do: hidden },
  ];

  async function secret() {
    if (S.tapes.length < 5) return; const alma = who("Alma", 'alma', 'folk');
    await alma("Wait. What's that in your pocket? ...Those are tapes. All five?"); await alma("He told me: if the boy finds them all, give him the last one. I didn't think anyone would find them all.");
    sfx.clunk(); await G.wait(400);
    await say("The sixth tape", "Noam. If you got this far, you listened. To everyone. Even to the cat. That's why I trust you with the truth.");
    await say("The sixth tape", "The man in the hat doesn't stand under your window to catch you. I asked him to stand there. Gideon is your godfather."); sfx.sting();
    await noam("But he chased me. All night."); await alma("He was chasing whoever was chasing you."); await noam("...The sardines. The crate. It was him."); Q.secret = 1; G.save();
  }
  const AREA = { street: ['parcels', 'hotel', 'cat'], hall: ['noa'] }, shut = k => S.s >= (k === 'noa' ? 15 : 9);
  const list = () => Object.entries(Q.tasks || {}).filter(([k, t]) => t[1] || !shut(k)).map(e => e[1]);
  const openIn = a => AREA[a].filter(k => Q.tasks?.[k] && !Q.tasks[k][1]).map(k => Q.tasks[k][0]), unseen = a => AREA[a].filter(k => !Q.tasks?.[k]).length;
  async function leave(a) {
    Q.go ??= {}; if (Q.go[a]) return true; const L = openIn(a), n = unseen(a); if (!L.length && !n) return true;
    let on = false; const street = a === 'street', p = G.card(`<h2>Before you go on</h2><p>From here ${street ? 'you go down under the street' : 'the escape begins'}, and you can't come back${L.length ? ' to finish things' : ''}.</p>${L.length ? '<h3>Still open</h3><ul>' + L.map(t => `<li>${t}</li>`).join('') + '</ul>' : ''}${n ? `<p>${n === 1 ? 'There is one side story' : 'There are ' + n + ' side stories'} you haven't found yet.</p>` : ''}<button id="goon">Continue the story</button>`, L.length ? "Go back and finish" : "Go back and look");
    document.getElementById('goon').onclick = () => { on = true; document.getElementById('cclose').click(); }; await p; if (on) { Q.go[a] = 1; G.save(); } return on;
  }
  return { points, hallPoints, tickCat, zikoQuest, secret, list, leave, Q };
}

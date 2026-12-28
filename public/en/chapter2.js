export const CH2 = 11;
export const GOALS2 = {
  11: "Find the boy near the soup stand",
  12: "Talk to Dalia, \"Info for Info\"",
  13: "Get an identity from Pinhas",
  14: "Find Dad's locker at the end of the hall",
  15: "Get behind the soup stand without being caught",
};
const TAG = "<div class=\"tag\"><b>Adam Katz</b><span>Level 1</span><small>Allowed: passage, buying, silence</small></div>";
const CARD = "<div class=\"tag up\"><b>North Tower</b><span>Floor 60</span><small>Access: Eli Barak, permanent guest</small></div>";

export function makeChapter2(G) {
  const { say, choose, card, sfx, W, S, man } = G, F = W.folk;
  const who = (name, p) => t => say(name, t, p), noam = t => say("Noam", t), voice = t => say("The Voice, on the speakers", t);
  const ziko = who("Ziko", F.ziko), dalia = who("Dalia", F.dalia), pinhas = who("Pinhas", F.pinhas), alma = who("Alma", F.alma);
  const clue = (k, t) => { if (!S.clues.some(c => c[0] === k)) { S.clues.push([k, t]); G.badge(); sfx.clue(); G.toast("Added to your bag"); } G.save(); };

  const hints = {
    11: ["(No signal. This message was not sent.) The kid in the red scarf waved at you. He ran toward the \"Soup\" sign, on the right."],
    12: ["(No signal.) The \"Info for Info\" sign is on the left, near the entrance.", "(No signal.) She wants a secret. Think about who it will come back to."],
    13: ["(No signal.) The \"Identities\" sign, on the left, after Dalia.", "(No signal.) He's checking if you pay attention. And if you know how to keep quiet."],
    14: ["(No signal.) The lockers are on the back wall, under the big clock.", "(No signal.) On the line map: start from the entrance on the left, and the line has to come out on the right. A tap rotates a piece."],
    15: ["(No signal.) He only sees where the flashlight points. There are gaps between the train cars.", "(No signal.) Step into a gap, let him pass, then move up behind his back."],
  };

  async function arrive() {
    G.busy(true); S.s = CH2; G.save();
    await G.lines(["Five minutes later. Down below."]); await G.fade(0);
    await noam("They started walking again. As if nothing happened. But nobody bumps into me. They just move.");
    await say("A kid in a scarf", "Hey! Noam, son of Eli! Don't stand in the middle, that's what tourists do!");
    G.busy(false); G.goto(11);
  }

  async function ziko1() {
    await ziko("Took you long enough. I'm Ziko. Don't look up, look at me. Yes, like that. Now we're old friends.");
    await noam("How old are you?");
    await ziko("As old as I need to be. Listen, you have a problem. You have no level.");
    const c = await choose(["What's a level?", "How do you know my father?"]);
    if (c === 0) await ziko("A badge. If you have a badge, you exist. If you don't, you can be sold. And after that announcement, you're worth a lot.");
    else await ziko("Everybody knows Eli. He built the elevators, the lights, the soup. Okay, not the soup.");
    await ziko("First go to Dalia, under the \"Info for Info\" sign. She knows what your father left here.");
    await ziko("And Noam? She never lies. She just remembers who she sold it to."); G.goto(12);
  }

  async function dalia1() {
    await dalia("Sit. There's no chair, so stand. You have his eyebrows.");
    await noam("They told me you know what my father left here.");
    await dalia("I do. And it costs one thing that nobody here knows yet. A true thing. I can smell a fake.");
    const list = ["Tell her about Sabo: he hid it for ten years", "Tell her about Maya: I have a sister, and she's alone", S.tape ? "Tell her about Dad's recording in the elevator" : "Tell her Dad stopped the elevator to warn me"];
    S.sold = await choose(list, 1);
    if (S.sold === 0) { await dalia("The old man from the kiosk. So that's why his coffee was always weak. Nerves."); await noam("(I just sold Sabo. Again, maybe.)"); }
    if (S.sold === 1) { await dalia("...That secret is too expensive, kid. Take half of it back: I won't sell it this week."); await noam("(Why did I say that. Why that, of all things.)"); }
    if (S.sold === 2) { await dalia("He spoke to you? After ten years?"); await dalia("You understand you just told me he planned this. All of this. You too."); }
    await dalia("Deal. Your father left a locker, under the clock with no hands. Nobody has managed to open it.");
    await dalia("But you can't get there without a badge. Pinhas, \"Identities\", two signs down. Don't mind the clothes.");
    clue('locker', "Dad has a locker under the big clock, at the end of the hall."); G.goto(13);
  }

  async function pinhas1() {
    await pinhas("Welcome, my son. Confess.");
    await noam("You're... a priest?");
    await pinhas("Today. Yesterday I was a cop. Tomorrow, God willing, a dentist. Who would you like to be?");
    await noam("Someone with a badge.");
    await pinhas("To be someone else, first you have to pay attention. Four questions. Got one wrong? Breathe, and look again.");
    const Q = [
      ["What was painted on the wall on your street?", ["A key", "An envelope", "An eye"], 1],
      ["Which word is still lit on the hotel sign?", ["Four", "Hotel", "Winds"], 0],
      ["At which floor did the elevator stop?", ["Thirteen", "Five", "Seven"], 2],
      ["And what is the secret word you share with your sister?", ["Falafel", "I won't tell you", "Couscous"], 1],
    ];
    const TIP = ["Think of the wall between eleven and fifteen. What do you send in the mail?", "The hotel. A red sign. One word is still alive, and it's a number.", "You got stuck there, in the dark. Someone spoke to you.", "My son. A secret you tell in church is no longer a secret."]; let slip = 0;
    for (let i = 0; i < Q.length;) {
      await pinhas(Q[i][0]); const c = await choose(Q[i][1], 1);
      if (c === Q[i][2]) { sfx.good(); G.toast(`${i + 1} of 4`); i++; slip = 0; }
      else { sfx.bad(); await pinhas(i === 3 ? "You answered! A stranger! In church! We'll try again, quietly." : slip++ ? TIP[i] : "No. You look, but you don't see."); if (i === 3) await pinhas(TIP[3]); }
    }
    await G.win("Four out of four", "You have eyes. And you have sense.");
    await pinhas("Nice. The first three need eyes. The fourth needs sense.");
    sfx.paper(); await card(TAG); clue('tag', "A badge: \"Adam Katz\", level 1.");
    await pinhas("From now on you are Adam Katz. Adam doesn't like olives, and his father died long ago. Remember that when they ask.");
    await noam("And if I forget?"); await pinhas("Then you both die. Go in peace, my son."); G.goto(14);
  }

  async function locker() {
    if (!await G.side.leave('hall')) return;
    if (!S.lk) { await noam("Locker thirteen. Of course. And instead of a lock there's a line map, and the line is broken."); S.lk = 1; }
    if (!await G.tracks()) return;
    sfx.clunk(); await G.win("The locker opened!", "For ten years nobody could do it. You connected the line.");
    sfx.paper(); await card(CARD); clue('tower', "An access card for the North Tower, floor 60. In Dad's name.");
    await noam("And there's another tape here.");
    await say("An old recording", "If you made it to the locker, you're better than me. So hear the part I never told anyone.");
    await say("An old recording", "Three of us built this place. Me, Gideon, and one more. He was the smartest, and the nicest. He had a voice like the radio.");
    await noam("The Voice.");
    await say("An old recording", "He won't touch you. He will only talk, until you do what he wants on your own. And what he wants is this card.");
    sfx.sting(); W.lights(.12); await G.wait(900);
    await voice("Good evening, everyone. We're closing early today. Please go home.");
    await voice("Except for Adam Katz. Adam, stay right where you are. Gideon is on his way down.");
    W.empty(true); await noam("They just... vanished. In ten seconds.");
    await say("Ziko, whispering in the dark", "Psst! Behind the soup stand, between the train cars! And don't step into his light!");
    G.goto(15); G.patrol();
  }

  async function alma1() {
    G.endPatrol(); await G.win("You got past him!", "Gideon looked for you, and didn't find you."); G.busy(true);
    await alma("Get your head down. More. Now breathe."); await noam("Who are you?");
    await alma("Alma. I worked with your father for eight years. I'm the one who sent you the package.");
    await noam("You? It was his handwriting.");
    await alma("He wrote it ten years ago. I was only waiting for the right time. They're tearing down the street in a month, Noam. This is the time.");
    const c = await choose(["Where is he?", "Why didn't he come back to us?"]);
    if (c === 1) await alma("Because every night, someone stood under your window. Ten years. You met him today.");
    await alma("Everyone is looking for him down here. The Voice, Gideon, half the city. And nobody looks up.");
    await noam("The card. North Tower."); await alma("He's not below you, Noam. He's above you.");
    await G.side.secret();
    sfx.ring(); await G.wait(900);
    await alma("That phone. He talks to you on it? He hears us through it. Right now.");
    S.phone = await choose(["Break the phone", "Keep it: let him think I still believe him"], 1);
    if (S.phone === 0) { sfx.clunk(); await noam("That's it. No more Voice."); await say("The loudspeaker, across the hall", "Pity, Noam. I actually enjoyed our conversations."); }
    else { await alma("...You're more like him than I thought. Fine. But from now on, every word near it is a lie."); await say("The Voice", "Noam? Everything all right? You're breathing fast."); await noam("Everything's great. I was just running."); }
    if (S.sold === 1) { await alma("And Noam. Dalia sent you something."); await say("A note from Dalia", "I returned the other half. I have a sister too. D."); }
    if (S.sold === 0) { await alma("And you should know that someone sold the old man from the kiosk tonight. Do you know who?"); await noam("...No."); }
    if (S.sold === 2) await alma("And everyone here already knows about the recordings. Someone talked. Now the Voice will destroy every tape he finds.");
    await ziko("Train! There's one train still running! Come on already!");
    sfx.grind(); await G.fade(1);
    await G.lines(["Part 1: One Last Delivery", ["You sold Sabo's secret.", "You sold Maya's secret, and got it back.", "You sold Dad's recording."][S.sold ?? 1], S.phone ? "The Voice still thinks you're his." : "You broke the phone. Now he'll have to come himself.", S.side.secret ? "Gideon is standing under Maya's window. Like every night." : "Someone is still standing under Maya's window.", "Sixty floors above the street, someone turns off the light."]);
const Q = S.side, T = k => !!Q.tasks?.[k]?.[1], tp = { 1: "With Ziko, for whoever helps his sister", 2: "Behind the door of number 17", 3: "With the guest in room 7", 4: "In the crate the cat is guarding", 5: "Under the train car in the hall" }, lost = [1, 2, 3, 4, 5].filter(n => !S.tapes.includes(n));
    const items = [[!lost.length, `Dad's tapes: ${S.tapes.length} of 5`, lost.length ? "Another one is waiting. " + tp[lost[0]] : "You heard everything he left behind"], [T('parcels'), "The last three deliveries", T('parcels') ? "Every package reached the right door" : "There are packages left in the scooter box"], [T('hotel'), "The guest in room 7", T('hotel') ? "You talked to him through the pipe" : "Someone is knocking on the hotel pipe"], [T('cat'), "The cat", T('cat') ? "He showed you who had been sitting there" : "There's a black cat who wants to show you something"], [T('noa'), "Noa", T('noa') ? "You freed her from Baruch" : "Ziko has a sister who is waiting"], [!S.told, S.told ? "Sabo's kiosk closed" : "The light in Sabo's kiosk is on", S.told ? "You told the Voice who helped you" : "You didn't give him up"], [!!Q.secret, Q.secret ? "You found out who Gideon really is" : "One big secret", Q.secret ? '' : "For whoever finds all the tapes"]];
    const n = items.filter(x => x[0]).length; G.end(`End of Part 1. Tapes: ${S.tapes.length} of 5.`, { rank: n >= 7 ? "Eli's son" : n >= 5 ? "Night detective" : n >= 3 ? "A courier with eyes" : "A courier on his first shift", items });
  }

  const st = (...a) => () => a.includes(S.s), Z = 300, Y = -7.4;
  const points = [
    { p: [5.2, Y, Z - 30], r: 3, l: "Talk to Ziko", on: st(11, 12, 13, 14), do: async () => { if (S.s === 11) await ziko1(); else if (await G.side.zikoQuest()) return; else await ziko(['', "Dalia. Left. By the entrance.", "Pinhas! The purple sign. If he asks about God, say you're in touch.", "The lockers at the end, under the clock. I've got your back. From afar. Very far."][S.s - 11]); } },
    { p: [-5.9, Y, Z - 20.4], r: 3, l: "Talk to Dalia", on: st(11, 12, 13, 14), do: async () => { if (S.s === 12) await dalia1(); else await dalia(S.s === 11 ? "First the kid, then me. There's an order here." : "I already sold to you. Another one costs another one."); } },
    { p: [-5.9, Y, Z - 36.4], r: 3, l: "Talk to Pinhas", on: st(11, 12, 13, 14), do: async () => { if (S.s === 13) await pinhas1(); else await pinhas(S.s < 13 ? "I'm in the middle of a prayer. Or a sandwich. Come back later." : "Go, Adam. Go."); } },
    { p: [0, Y, Z - 82.5], r: 3.4, l: "Dad's locker", on: st(14), do: locker },
    { p: [0, Y, Z - 82.5], r: 3, l: "Locked lockers", on: st(11, 12, 13), do: async () => { await noam("Dozens of lockers. One of them has an envelope drawn on it."); await say("Boris", "No badge, no touching.", F.boris); } },
    { p: [8.9, Y, Z - 26.5], r: 2.6, l: "Hide with Alma", on: st(15), do: alma1 },
  ];
  return { points, hints, arrive, TAG, CARD };
}

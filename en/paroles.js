// Ce que tes héros pensent de la guerre, et ce que les dieux racontent quand on leur pose une question.
/* ---------- « QUE PENSES-TU DE CETTE GUERRE ? » : ça dépend de comment elle tourne ---------- */
const GUERRE = { // [on perd, on se tient, on gagne]
  achille: ["We're falling back. I never learned that word, you'll have to spell it for me.", "They hold, we hold. At Troy it went on like that for ten years. I don't have ten years.", "We're winning. That's when men get stupid. Keep an eye on me."],
  sigurd: ["The titmice are packing their bags. I didn't ask them why. It shows.", "Nobody falls, nobody moves forward. Like two oxen on a bridge.", "All is well. Last time all was well, someone poured me a drink. So I'm watching my cup."],
  heracles: ["It's heavy. I've carried worse. Not often.", "We push, they push. Give me a good grip and I'll finish the job.", "They're running! I don't like hitting people who run. May I sit down?"],
  starkad: ["I've seen a king lose like this. He was very polite, towards the end.", "An honest war. So those still exist.", "We're winning. That's always when someone asked me to do something horrible. I'm waiting."],
  jason: ["When the Argo took on water, we sang. It didn't get rid of the water. But we sang.", "We need a goal bigger than \"hold\". People don't row to hold.", "We're nearly there. That's exactly when I usually do something stupid. Talk to me first."],
  hervor: ["They're inside our walls. Good, the sword won't have to walk.", "It's balanced. I hate it. Could we wake a few of them up?", "They're afraid of us. They're right. Shall we go on?"],
  ulysse: ["We're losing, but discreetly. With any luck they haven't noticed.", "Perfect balance. The first one to lie wins. I started yesterday.", "We're winning too fast. I looked under the horse, there's nobody. Well, I'll check again."],
  medee: ["You're losing a house. One gets used to it. Just leave nothing behind that they could use.", "They're waiting for you to make a mistake. You're waiting for theirs. I can help someone make a mistake.", "You're winning. Remember those who were here before. People forget, it's what they do best."],
  ajax: ["I'm not moving. Tell the others to get behind me.", "It's fine. I've known tighter. Once, there was only me and a ship.", "We're winning? For real? Nobody's going to say it was them, this time?"],
  circe: ["The wine is turning, the walls are falling. I'm keeping the tablecloth all the same.", "A war that goes nowhere. I had a guest like that. He stayed a year.", "You're winning, and you're all still on two legs. I'm impressed."],
  brynhild: ["Many brave ones are falling well. I'd have work to do, if I still worked.", "Nobody has chosen the victor. I know that silence above a field. It doesn't last.", "Victory is following you. Don't turn round too fast, she's shy."],
  skadi: ["The pack is falling back. When a pack falls back, it picks the place. Pick.", "The wind is turning. Wait a little longer.", "The beast is bleeding. That's when it bites. Not too close."],
  hogni: ["I've hidden a boat. It has two seats. I'm telling you out of friendship, and the other one is expensive.", "Steady. I like steady. Same pay, and we sleep.", "We're winning! I suggest we discuss the shares now, while everyone is smiling."],
};
const etatG = () => { const o = G.cities.filter(c => c.o === 0).length, e = G.cities.filter(c => c.o === 1).length, c = G.cities[0]; return c.hp < cmax(c) * .6 || o < e - 1 || o < 2 && G.wave > 3 ? 0 : o > e + 1 || G.sols > 30 && o >= e ? 2 : 1; };
/* et un vrai conseil, tiré de ce qui se passe */
function conseilG(h) {
  const v = vers(), P = PADS.filter((p, i) => padOk(i) && !G.pads[i]).length, L = G.court.filter(x => x !== h && loy(x) < 40), k = (G.camps || []).filter(c => known(c.x, c.z) && c.k !== 'boss' && !c.amb && specF(c.s) < armyF(0) * .7)[0];
  if (G.st === 'calm' && G.tm < 70 && v.length) return `Horde ${G.wave + 1} is aiming for ${v[0]}. That's where people are needed.`; if (L.length) return `${HEROES[L[0]].n} is having doubts. Go and talk before it's too late.`; if (P) return P > 1 ? `${P} platforms are empty. One more tower can change a battle.` : "One platform is empty. One more tower can change a battle.";
  if ((G.sols || 0) >= solCap()) return "Your cities are full. Grow one before recruiting more."; if (k) return `${k.nm} wouldn't stand against you. There's plenty to help yourself to.`; if (UPS.some(u => upCost(u) <= G.gold)) return "You can afford an upgrade. Spend it. Full stores never won a war."; return "Nothing is urgent. A good time to explore.";
}
function parleG(h) { G.tg = G.tg || {}; const n = G.tg[h] !== G.wave; G.tg[h] = G.wave; if (n && HEROES[h] && h !== hero0()) loyAdd(h, 3, 1); bavarder(h, (GUERRE[h] || GUERRE.starkad)[etatG()], `<span style="color:#ffe08a">His advice: ${conseilG(h)}</span>`); }
/* ---------- QUESTIONNER UN DIEU : il parle de lui, et laisse voir ce qu'il aime ---------- */
const QDX = {
  zeus: ["What do you want, deep down?", "For people to look up when I go by. That's all. It sounds simple, and yet.", "He likes to be admired"],
  poseidon: ["Why are you always angry?", "We were three brothers. One got the sky, the other got peace. I got people who throw their rubbish at me and ask me for fish.", "He likes offerings, laid on the water"],
  ares: ["Do you never have enough?", "They all have a statue. My sister has a city. Mine, they chain my statue up, so I won't leave. It's almost kind.", "He likes people who stand up to him"],
  odin: ["What did you see in the well?", "My end. And a very fine trout. People never ask about the trout.", "He respects those who pay the price"],
  thor: ["Do you never get tired?", "Yes! But if I sit down, the giants come. So I eat standing up.", "He likes to be challenged"],
  loki: ["Why do you do all this?", "One day everyone was laughing, and so was I. I wondered what would happen if I stopped. There you go.", "He likes compliments, especially fake ones"],
  hera: ["Why do you stay with him?", "Because I swore. One of the two has to keep the promise, or it's no longer called an oath.", "She likes gifts given by the rules"],
  freyja: ["Did you find your husband?", "Every winter. He comes home, he puts down his hat, he says he won't leave again. I keep him some soup. I hide the hat.", "She likes people who stand up to her"]
};
/* une deuxième façon de répondre, pour ne pas s'entendre toujours dire la même chose */
const OLY2 = {
  zeus: { flatte: "It's true. It's entirely true. Say the part about the beard again.", defie: "You have courage. I knew a boy like you. You can still hear him, on stormy evenings.", offre: "A present? For me? Did Hera see it? Good. Put it behind the column." },
  poseidon: { flatte: "They told me the same thing in Athens. And then they chose an olive tree.", defie: "Say that again by the water. Closer. A little closer still.", offre: "A horse? No? Never mind, it's the thought. I'm very fond of horses." },
  ares: { flatte: "You want something. Nobody ever tells me that without a shield in front of them.", defie: "Again! Nobody does that twice! I adore you!", offre: "What is it? It doesn't cut. It doesn't scream. Thanks anyway." },
  odin: { flatte: "I wrote that compliment. A long time ago. It was better with the rhyme.", defie: "You throw the dice, and you watch my hand. Watch the dice instead.", offre: "You give without asking what it's worth. Either you're wise, or you're in a hurry." },
  thor: { flatte: "Ah. Yes. Right. Shall we eat?", defie: "I like you! Wait, I'll put the hammer down. No. I'm keeping it.", offre: "That's kind. That's pretty. I'm going to break it, be warned." },
  loki: { flatte: "Go on, I'm taking measurements. For a statue. At my expense, of course. At yours.", defie: "Oh, the pointed finger! I had that in front of the whole assembly, once. There was a net on my head.", offre: "Put it in this hand. Watch. Nothing left. Crazy, isn't it?" },
  hera: { flatte: "Someone told you to say that. He has a beard and he's hiding behind the door.", defie: "Lower your voice. I've driven men mad who had far more shoulders than you.", offre: "Well wrapped. Well dated. I'm writing it down. You know how to receive a queen." },
  freyja: { flatte: "A giant told me that, in the very same words. We buried him on Thursday.", defie: "Oh, I like that look! Keep it, it will suit you very well, lying on a shield.", offre: "That's sweet. Put it with the others. Yes, the whole room, those are the others." }
};
for (const k in OLY) OLY[k].l = { flatte: [OLY[k].flatte, OLY2[k].flatte], defie: [OLY[k].defie, OLY2[k].defie], offre: [OLY[k].offre, OLY2[k].offre] };
const dqN = {}; const oly = (k, t) => { const L = OLY[k].l[t], i = dqN[k + t] = (dqN[k + t] ?? -1) + 1; return L[i % L.length]; };

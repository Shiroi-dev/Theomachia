// La vie des troupes : le héros sort de la capitale, la caméra recule, et chacun parle au-dessus de sa tête.
// i = au repos, m = en marche, f = au combat, w = après une victoire
const MOTS = {
  achille: { i: ["My heel is doing very well, thank you.", "Patroclus would have liked the view.", "What are we waiting for, a wooden horse?"], m: ["Stay behind me.", "I know this road. It ends badly, and I love it."], f: ["For Elysium!", "One more. Keep counting for me.", "Too slow!"], w: ["Over already?", "Homer will get three songs out of this."] },
  sigurd: { i: ["I tasted a dragon's heart. Birds have been mocking me ever since.", "Watch my back. That spot in particular."], m: ["Straight ahead. And nobody with a spear behind me.", "Let's go, before the beer freezes."], f: ["Fáfnir screamed louder!", "Gram is thirsty!", "Next!"], w: ["Who saved some mead?", "A dragon took longer."] },
  ulysse: { i: ["Ten years at sea. And still no boat.", "I have a plan. It's slightly dishonest."], m: ["Straight on. This time we're not stopping at any island.", "If anyone starts singing, cover your ears."], f: ["Who hit you? Nobody!", "While he's looking the other way!"], w: ["Exactly as planned. More or less.", "Penelope will never believe me."] },
  medee: { i: ["Who wants a taste? Nobody? Pity.", "A promise is like poison. It works later."], m: ["My chariot used to fly.", "Follow me. And don't drink anything."], f: ["Burn.", "You asked for it."], w: ["Pick up the herbs. Not the bodies.", "Clean. Well, almost."] },
  ajax: { i: ["My shield has seven hides. How about you?", "Too quiet. I don't like it."], m: ["Make way!", "I go first. I am the wall."], f: ["COME ON!", "Nobody gets through!", "Harder than that!"], w: ["HA! And no tricks!", "Count them. Mine are the biggest."] },
  circe: { i: ["That one would make a very pretty pig.", "Anyone thirsty?"], m: ["Walk on two legs while you still can."], f: ["Oink oink, my dear.", "On all fours!"], w: ["What's for dinner? Don't answer that.", "Don't step on my guests."] },
  brynhild: { i: ["I have chosen kings. I know how to wait.", "The sky is low. My sisters are watching."], m: ["Spears high.", "March as if they were already singing about you."], f: ["I choose you!", "Fall standing!"], w: ["Many brave souls today. On both sides.", "They fought well."] },
  hogni: { i: ["Has anyone seen my gold? No? Good.", "Am I paid by the hour?"], m: ["Go ahead, I'll watch the rear.", "What if we asked for a bonus?"], f: ["Nothing personal!", "That one costs extra!"], w: ["Search their pockets.", "I'm counting my share."] },
  skadi: { i: ["Hush. A trail.", "You breathe too loudly."], m: ["Walk in my footsteps.", "Cold air at last."], f: ["Hit.", "He was a good runner. Before."], w: ["A fine hunt.", "Noisy. But effective."] },
  starkad: { i: ["My arms itch. The ones I no longer have.", "I knew your great-grandfather. He talked too much as well."], m: ["Easy. I have three lifetimes in these knees.", "Another war. Always the last one."], f: ["Is that all? I've met Thor!", "Go on then, kill me!"], w: ["Missed. Still here.", "Not bad, youngsters."] },
  hades: { i: ["I died at Marathon. You?", "Do we get paid in obols?", "I'm cold. Oh wait, that's normal.", "Did anyone feed Cerberus?", "If you die twice, does it count double?"], m: ["Left, right, left…", "Is it still far?", "Who took my helmet?"], f: ["For Hades!", "Didn't hurt, I'm dead!", "Close ranks!", "Hold the line!"], w: ["Hooray!", "We won! Still dead, but we won!", "Who's going to tell the living?"] },
  hel: { i: ["Any herring left?", "She smiled at me. With the good side, I think.", "I hear they serve boar in Valhalla.", "I still have all my fingers. Well, eight."], m: ["Skål, and off we go!", "Who has the map?", "Careful, it's slippery."], f: ["For Hel!", "Shield wall!", "I'll be back! Literally!", "By my axe!"], w: ["Skål!", "Dinner time!", "Are you asleep? Oh, no. He's dead. Again."] }
};
const CRIS = { squelette: ["Clack clack", 'Krrrk…', "Clack!"], draugr: ['Grrrr…', 'Hrrrm…', "Cooold…"], harpie: ["Kreeee!", "Skreee!"], loup: ["Awoooo!", "Grrrr!"], cyclope: ["HUNGRY!", "SMASH!", "RAAAH!"], geant: ["BROOOM", "LITTLE MEN!", "RAAAH!"], fenrir: ["GRRROAAAR!"], cerbere: ["Grrr. Grrr. GRRR!"] };
const GENS = { caravan: ["Fabrics, spices, second-hand swords!", "Keep moving, keep moving…"], refug: ["We've seen worse. Actually, no.", "Is it warm at your place?"], pilg: ["It was left, I told you so.", "One more hill, then we pray."], bard: ["♪ La la la, the wrath of Achilles… ♪", "♪ And then everybody died… ♪"] };
// quand deux héros se croisent
const DUOS = {
  'ajax ulysse': [["Armour thief.", "It looks better on me."], ["Fight without talking, for once.", "Talk without fighting, just to see."]], 'brynhild hogni': [["I see you, Högni.", "I'll walk on the right, then. Far right."]], 'circe ulysse': [["You never came back.", "The winds were against me. For ten years."]], 'circe medee': [["My niece, you look dreadful.", "Auntie, do you still have a pig?"]], 'brynhild skadi': [["Shall we race?", "I already won."]],
  'achille ulysse': [["You again? You owe me a horse.", "It was made of wood. You didn't miss much."]], 'achille ajax': [["Cousin. Still as wide as ever?", "Still as quick to die?"]], 'achille medee': [["I was told not to drink anything.", "You were well advised."]], 'brynhild sigurd': [['Sigurd.', "I know. Me too."]], 'hogni sigurd': [["Högni. Walk in front.", "I'd rather… All right. In front."]], 'sigurd skadi': [["Do you hunt dragons?", "Only if they run well."]], 'sigurd starkad': [["So you never die?", "I do my best, lad."]], 'hogni starkad': [["How much do you charge?", "One betrayal per lifetime. You?"]]
};
const SALUT = [["Fine army.", "Yours too. Just smaller."], ["All well on your side?", "More monsters than bread."], ["Meet you over there?", "If you get there first."]];
let bul = [], bulG = null, vT = 3, vO = [], vS = '', vD = {};
const parle = u => u.hid || (u.k === 'hero' && !u.s ? GODS[G.god].hero : u.h || ''), dire = L => L[R() * L.length | 0];
function dit(o, t, c = '', d = 0) { // une bulle, jamais plus de quatre, jamais deux sur la même tête
  if (OPT.bul === 0 || !o || o.hp <= 0 || bul.length > 3 || bul.some(b => b.o === o) || !vis(o.x, o.z) || cam.d > 88) return 0; const s = scr(o.x, 3, o.z); if (s[0] < 30 || s[0] > W - 30 || s[1] < 90 || s[1] > H - 170 || bul.some(b => b.s && Math.abs(b.s[0] - s[0]) < 180 && Math.abs(b.s[1] - s[1]) < 64)) return 0;
  const e = mkLabel('bul ' + c); e.textContent = t; bul.push({ o, e, s, t: d || 1.6 + t.length * .045 }); return 1;
}
const chezMoi = () => G.U.filter(u => !u.s && u.hp > 0 && u.k !== 'dog' && !(u.em > 0)), etat = u => { const A = G.armies[u.ar] || G.army; return u.tg && u.tg.hp > 0 ? 'f' : A.n !== A.tg ? 'm' : 'i'; };
function mot(u, k) { const h = parle(u), M = MOTS[h || G.god]; return M && dit(u, dire(M[k || etat(u)]), h ? 'he' : ''); }
function vieStep(dt) {
  if (bulG !== G) { bulG = G; bul = []; vT = 4.2; vO = []; vS = G.st; vD = {}; } for (const b of bul) b.t -= dt; bul = bul.filter(b => { if (b.t > 0 && !(b.o.hp <= 0)) return true; b.e.remove(); return false; });
  if (G.over || OPT.bul === 0) return; for (const k in vD) vD[k] -= dt;
  // ce qui vient de changer : un ordre, une horde qui part ou qui tombe
  G.armies.forEach((A, i) => { const v = A.o + A.tg; if (vO[i] !== undefined && vO[i] !== v && A.n !== A.tg) { const u = G.U.find(u => !u.s && u.ar === i && (u.hid || u.k === 'hero')); if (u) mot(u, 'm'); } vO[i] = v; });
  if (vS !== G.st) { const k = G.st === 'wave' ? 'f' : 'w'; vS = G.st; if (G.wave) chezMoi().sort(() => R() - .5).slice(0, 12).forEach(u => mot(u, k)); vT = 3; }
  if ((vT -= dt) > 0) return; const wv = G.st === 'wave'; vT = wv ? 1.1 + R() * 1.2 : 2.4 + R() * 3; if (bul.length > (wv ? 3 : 2)) return;
  const L = chezMoi(), HE = [...L.filter(u => u.hid || u.k === 'hero'), ...G.wand]; // deux héros qui se croisent
  for (let i = 0; i < HE.length; i++) for (let j = i + 1; j < HE.length; j++) { const a = HE[i], b = HE[j], x = parle(a), y = parle(b), key = [x, y].sort().join(' '); if (x === y || vD[key] > 0 || a.tg || b.tg || Math.hypot(a.x - b.x, a.z - b.z) > 9) continue; const D = DUOS[key], q = dire(D || SALUT), sw = D && key.split(' ')[0] !== x; if (dit(sw ? b : a, q[0], 'he')) { vD[key] = D ? 70 : 100; G.q.push({ t: 2.1, f: () => dit(sw ? a : b, q[1], 'he') }); vT = 5; return; } }
  const r = R(); if (r < .3 || wv && r < .55) { const E = G.U.filter(u => u.s && u.hp > 0 && !u.hid && !(u.em > 0) && vis(u.x, u.z)), u = E[R() * E.length | 0]; if (u) { const f = GODS[G.foe], k = u.k === 'keeper' ? f.boss : f[u.k] || f.small; if (CRIS[k]) return void dit(u, dire(CRIS[k]), 'mo'); } }
  if (r > .86) { const e = G.mev.find(e => GENS[e.k] && vis(e.x, e.z)); if (e) return void dit(e, dire(GENS[e.k])); }
  const big = L.filter(u => u.hid || u.k === 'hero'), P = R() < .4 && big.length ? big : L; for (let n = 0; n < 5; n++) if (P.length && mot(P[R() * P.length | 0])) return;
}
function vieLab() { if (bulG !== G) return; for (const b of bul) { b.s = scr(b.o.x, 3, b.o.z); place(b.e, b.o.x, (b.o.sc || 1.3) * 2.3 + .7 + (b.o.y || 0), b.o.z, !b.o.s && G.armies.some(a => Math.hypot(a.x - b.o.x, a.z - b.o.z) < 6) ? 2.1 : 1); b.e.style.opacity = Math.min(1, b.t * 4); if (G.armies.some(a => a.fight && Math.hypot(a.x - b.o.x, a.z - b.o.z) < 13)) b.e.style.visibility = 'hidden'; } }
/* ---------- DÉPART : on part des toits de la capitale, puis on recule pendant que l'armée sort ---------- */
// ce qui doit attendre la fin du départ : tutoriel, règles, prologue de campagne

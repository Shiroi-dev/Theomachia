// Avant la Theomachia : une petite carte, une voix dans le noir, et le soir où tout commence. Rien n'y arrive par hasard.
WORLDS.push({ n: 'Le rivage', t: '', hid: 1, ws: 1, C: [[0, 34], [-19, 13], [27, 14], [1, -12], [8, -50]], S: [[-50, 42], [50, 44], [-54, 0], [54, -8], [-46, -46], [46, -46]], B: [[0, 1], [1, 3], [0, 2], [2, 3], [3, 4]], O: [], bend: {} });
const TU_T = WORLDS.length - 1; if (OPT.map.t === TU_T) OPT.map.t = TH_T; store.set('tuto', 1);
const tuCamp = () => ({ id: 'tuto', tu: 1, god: 'zeus', k: 0, n: 'Avant la Theomachia', foe: 'odin', W: 99, map: { t: TU_T, seed: 0, big: 0 }, goal: etapes({ t: '', p: () => '', ok: () => 0 }) });
const TUM = {
  debut: [['inconnu', 'Tu m\'entends ? Bien. Ne cherche pas mon visage, il fait noir.'], ['inconnu', 'Ce soir, deux hommes sont morts. Apollon jouait de la lyre. Baldr dormait. Tout le monde les aimait.'], ['inconnu', 'Demain, la Grèce accusera le Nord, et le Nord accusera la Grèce. Personne ne posera la bonne question. Puis ils prendront les armes, et ils appelleront ça la Theomachia.'],
    { c: [['Qui es-tu ?', [['inconnu', 'Quelqu\'un qu\'on n\'invite pas. Mais je viens toujours.']], null], ['Qu\'est-ce que je dois faire ?', [['inconnu', 'Droit au but. J\'aime bien.']], null]] }, ['inconnu', 'Pour ce soir, tu seras Zeus. Il ne le saura pas. Je vais te montrer comment les dieux font la guerre.']],
  fin: [['inconnu', 'Voilà. Une route, une ville, un ami, un mur qui tombe. Ce n\'est jamais plus compliqué que ça.'], ['inconnu', 'Bientôt, tu choisiras un dieu, un vrai. Il te dira qu\'il a raison. Ils le disent tous.'], { c: [['On se reverra ?', [['inconnu', 'À la fin. J\'y suis toujours.']], null], ['Et toi, dans quel camp es-tu ?', [['inconnu', 'Personne ne me l\'avait jamais demandé.']], null]] }]
};
function tuStart() { audio(); CAMP = tuCamp(); launch(() => { newGame('zeus'); tuPose(); }); }
function tuPose() {
  G.tu = 1; G.pp = { i: 0, o: [], tu: 1 }; ppG = null; ppCls(); G.U = G.U.filter(u => !u.s); for (const c of G.camps) if (c.e) c.e.remove(); G.camps = []; for (const w of G.wand) if (w.e) w.e.remove(); G.wand = []; G.mev = []; G.rv = []; G.gold = Math.max(G.gold, 60); G.jg = 30;
  // le repaire, sur la route de la ville à prendre
  const c0 = G.cities[0], c3 = G.cities[3]; let b = -1, m = 1e9; for (let n = NC + SPOTS.length; n < NODES.length; n++) { const q = NODES[n], d = ND[G.army.n][n], e = Math.abs(d - 31) + (ND[n][c3.n] + d - ND[G.army.n][c3.n]) * 4; if (d > 24 && e < m && G.cities.every(c => Math.hypot(c.x - q.x, c.z - q.z) > 8)) { m = e; b = n; } } const q = NODES[b < 0 ? G.cities[1].n : b]; G.camps.push({ gd: 301, x: q.x, z: q.z, n: b < 0 ? G.cities[1].n : b, l: 1, k: 'bri', s: { small: 7 }, nm: 'Morts sans repos', up: 0 }); c0.hp = cmax(c0);
}
{ const f = campIntro; campIntro = () => { if (!CAMP || !CAMP.tu) return f(); parole(TUM.debut, { ti: 'Avant la Theomachia', st: 'Le soir du meurtre', fin: () => 0 }); }; }
{ const f = save; save = () => { if (G && (G.tu || CAMP && CAMP.tu && G.camp === 'tuto')) return; f(); }; }
{ const f = say; say = (t, b) => { if (CAMP && CAMP.tu && !G.demo) return; f(t, b); }; }
// rien n'attaque, rien ne presse : le monde attend le joueur
{ const f = step; step = dt => { if (G && G.tu && !G.over) { G.tm = G.wtot = 900; G.ev.length = 0; G.rv.length = 0; G.dz = null; G.mev = []; G.gifts = []; G.wand = G.wand.filter(w => w.pp || (w.e && w.e.remove(), 0)); const c = G.cities[0]; c.hp = Math.max(c.hp, cmax(c) * .8); for (const u of G.U) if (!u.s) u.hp = Math.max(u.hp, u.mx * (u.k === 'hero' || u.hid ? .45 : .2)); } f(dt); }; }
/* ---------- LE FIL DU TUTORIEL ---------- */
PPL = () => {
  const oui = o => o; return [
    { id: 'monde', t: 'x', w: .5, in: s => { s.c = [cam.x, cam.z, cam.d]; }, ok: s => Math.hypot(cam.x - s.c[0], cam.z - s.c[1]) > 7 || Math.abs(cam.d - s.c[2]) > 10 },
    { id: 'marche', t: 'x', o: ['bouge'], in: s => { s.n = ppLumiere(); const q = NODES[s.n]; devoile(q.x, q.z, 13); guCadre(cur(), q); }, but: s => NODES[s.n], ok: s => ppD(NODES[s.n]) < 4.5 },
    { id: 'repaire', t: 'x', o: ['res'], f: ['ord'], sh: 1, in: s => { s.k = G.camps[0]; if (s.k) { devoile(s.k.x, s.k.z, 15); look(s.k.x, s.k.z + 3, 48); } }, but: s => s.k, ok: s => !s.k || !G.camps.includes(s.k) },
    { id: 'gain', t: 'x' },
    { id: 'ville', t: 'x', o: ['cite', 'cap'], sh: 1, in: () => { closeSheet(); vTab = 'v'; const c = G.cities[0]; look(c.x, c.z + 2, 50); G.gold = Math.max(G.gold, 110); }, ok: () => sheetC && sheetC.t === 'city' && sheetC.c === 0 || G.cities[0].q || G.cities[0].d.length },
    { id: 'quart', t: 'x', w: .4, sh: 1, in: () => { if (!sheetC) openSheet({ t: 'city', c: 0 }); G.gold = Math.max(G.gold, 110); }, ok: () => { const c = G.cities[0]; return c.q || c.d.length || c.b > 0; }, out: closeSheet },
    { id: 'sol', t: 'x', o: ['sol'], in: closeSheet },
    { id: 'main', t: 'x', w: 1.4, arm: 1, in: S => { const c = G.cities[0]; TUT0(S); G.jv = 0; S.ro = S.r(); if (!S.ro) return; let b = null, m = 1e9; NODES.forEach((n, i) => { const d = Math.hypot(n.x - S.ro.x, n.z - S.ro.z), e = Math.hypot(n.x - G.army.x, n.z - G.army.z); if (d > 9 && d < 19 && e > 9 && Math.hypot(c.x - n.x, c.z - n.z) > 9) { const s2 = Math.abs(d - 12); if (s2 < m) { m = s2; b = n; } } }); S.fo = b ? { x: b.x, z: b.z } : { x: S.ro.x + (S.ro.x > c.x ? 11 : -11), z: S.ro.z + 3 }; devoile(S.fo.x, S.fo.z, 14); devoile(S.ro.x, S.ro.z, 12); msVague(S.fo, .16, 'Rôdeurs'); S.gd = 9000 + (G.ebn || 0); for (const u of G.U) if (u.gd === S.gd) { u.x = lerp(S.fo.x, u.x, .28); u.z = lerp(S.fo.z, u.z, .28); u.hp = Math.min(u.hp, 6); u.d *= .2; } guCadre(S.ro, S.fo); },
      pas: S => { G.prC = 0; if ((G.jets || 0) > S.j) { S.j = G.jets; if (G.jv > 6) S.ft = performance.now(); else guNon('Trop doux. Relâche pendant que ton doigt avance.'); } if (!S.ft && (!S.ro || !S.ro.hold && !S.ro.jt && !(G.rocs || []).includes(S.ro))) { TUT0(S); S.ro = S.r(); } }, ok: S => !S.ro || S.ft && performance.now() - S.ft > 1700, out: S => { for (const u of G.U) if (u.gd === S.gd && u.hp > 0) { smoke(u.x, 1, u.z, 1.4, '#8a7a5c', 1); u.hp = Math.min(u.hp, 1); hurt(u, 99, 0, 0, 2); } } },
    { id: 'pouvoir', t: 'x', w: 2.4, arm: 1, o: ['pw0'], in: s => { const a = cur(); G.souls = Math.max(G.souls, 60); G.gold = Math.max(G.gold, 60); G.cd[0] = 0; G.pp.cast = 0; msVague(a, .34, 'Rôdeurs'); look(a.x, a.z, 46); }, pas: () => { G.slow = Math.max(G.slow || 0, .07); }, ok: () => G.pp.cast },
    { id: 'dieu', t: 'x', w: 5, calme: 1, o: ['dieu'], sh: 1, ok: S => S.k >= 1 && !sheetC && (S.kk = (S.kk || 0) + 1) > 3 },
    { id: 'rencontre', t: 'x', w: 2, calme: 1, in: s => { let b = -1, m = 1e9; for (let n = NC + SPOTS.length; n < NODES.length; n++) { const d = ND[cur().n][n], e = Math.abs(d - 25); if (e < m) { m = e; b = n; } } const q = NODES[b]; s.h = { h: 'ajax', n: b, tg: cur().n, x: q.x, z: q.z, cool: 1e6, stop: 0, seen: 1, pp: 1, w: 1, f: 0 }; G.wand.push(s.h); cardGot('ajax', 1, 1); devoile(q.x, q.z, 14); guCadre(cur(), q); }, but: s => s.h,
      pas: S => { const w = S.h; if (!w || S.d) return; if (ppD(w) < 12) { S.a = 1; w.mv = 0; w.stop = 9; w.f = Math.atan2(cur().x - w.x, cur().z - w.z); if (!S.lk) { S.lk = 1; look(w.x, w.z + 2, 44); } return; } w.tg = cur().n; const m = NX[w.n][w.tg], q = NODES[m], dx = q.x - w.x, dz = q.z - w.z, l = Math.hypot(dx, dz), v = 6 * S.dt; w.f = Math.atan2(dx, dz); w.mv = 1; if (l <= v) { w.n = m; w.x = q.x; w.z = q.z; } else { w.x += dx / l * v; w.z += dz / l * v; } }, ok: s => !s.h || s.d && performance.now() - s.t1 > 1500 && !scn && $('dip').hidden },
    { id: 'prendre', t: 'x', w: 2.5, calme: 1, o: ['prise'], sh: 1, in: s => { s.v = G.cities[3]; G.sel = 0; if (troops(0) < 16) troupeNeuve(G.army, 16 - troops(0)); const c = s.v; for (let i = 0; i < 7; i++) { const a = R() * 6.28, u = spawnU('small', 1, c.x + Math.cos(a) * 6, c.z + Math.sin(a) * 6); u.gd = 3; } c.hp = Math.min(c.hp, cmax(c) * .45); devoile(c.x, c.z, 18); look(c.x, c.z + 4, 54); }, but: s => s.v, pas: s => { const c = s.v; if (c.o !== 0 && c.hit > -1) c.hp = Math.min(c.hp, cmax(c) * .45); }, ok: s => s.v.o === 0 },
    { id: 'fin', w: 3, t: () => '', in: () => tuFin() }].map(oui);
};
function tuFin() { const me = G; G.fini = 1; setTimeout(() => G === me && parole(TUM.fin, { fin: () => G === me && tuVic() }), 200); }
function tuVic() {
  const neuf = !store.get('tutF'); store.set('tutF', 1); if (neuf) store.set('fav', fav() + 5); G.over = 1; G.pp = null; ppCls(); guCache(); closeSheet(); sfx('victory'); sndFight(0); const e = $('end');
  e.innerHTML = `<div class="rs tuv"><h2>Tu es prêt</h2><p>Demain, la Theomachia commence.</p>${[['pas', 'Mener une armée'], ['anvil', 'Bâtir une ville'], ['bolt', 'Frapper comme un dieu'], ['bulle', 'Convaincre un héros'], ['wall', 'Prendre une ville']].map(([i, t]) => `<div class="pl stat"><span class="lig">${ic(i, 34)}${t}</span><b class="k-ve">✓</b></div>`).join('')}${neuf ? `<div class="pl stat"><span class="lig">${ic('star', 34)}Faveurs gagnées</span><b>5</b></div>` : ''}<button class="gold" id="tuM">Menu</button><button class="pl" id="tuC">Commencer la campagne</button></div>`; e.hidden = false; $('tuM').onclick = () => { CAMP = null; showMenu('home'); }; $('tuC').onclick = () => { CAMP = null; goMode('camp'); };
}
/* ---------- OÙ ON LE TROUVE ---------- */
$('cta').insertAdjacentHTML('beforebegin', `<button id="htu"><img src="${ART.portrait.inconnu}" alt=""><span><b>Apprendre à jouer</b><small>Cinq minutes, sur une petite carte</small></span></button>`); $('htu').onclick = tuStart;
const tuUI = () => { $('htu').hidden = !!store.get('tutF'); }; tuUI();
{ const f = showMenu; showMenu = (...a) => { f(...a); tuUI(); }; }
document.addEventListener('click', e => { if (e.target.closest('[data-tu]')) { sfx('click', .6); tuStart(); } });
{ const f = pause; pause = on => { f(on); if (!on || !G || !G.tu || $('pz').hidden) return; const L = $('pzl'), q = L.querySelector('[data-pz="menu"]'), s = q && q.querySelector('span'), i = L.querySelector('.pzi'); if (i) i.textContent = 'Avant la Theomachia'; if (q) q.querySelector('b').textContent = 'Quitter le tutoriel'; if (s) s.textContent = 'Tu pourras le refaire depuis les réglages'; const t = L.querySelector('[data-pz="tp"]'); if (t) t.remove(); }; }

// celui qui vient te parler est toujours visible
{ const f = mondeSee; mondeSee = see => { f(see); if (G && G.tu) for (const w of G.wand) see(w.x, w.z, 12); }; }

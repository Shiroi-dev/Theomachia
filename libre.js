// Le combat libre se joue sur le même monde que l'histoire : trente-huit villes, dix peuples, tous les dieux. Personne ne te dit quoi faire, et quatre chemins mènent à la victoire.
const libG = () => !!(G && G.th && G.th.lib), EMP = 22, empN = () => G.cities.filter(c => c.o === 0 || c.o === 2 && c.p && G.ppl[c.p] && G.ppl[c.p].ally).length;
{ const f = WAYS_TO_WIN; WAYS_TO_WIN = () => { const W = f(); if (!libG()) return W; const c = G.cities[4], n = G.cities.filter(c => c.o === 0).length; W[0] = ['war', 'Guerre', `Prends ${c.name}, la capitale ${GVX[G.foe]}. ${sealed(c) ? 'Son sceau cède quand tu tiens 6 villes, ou avec le temps.' : 'Son sceau est brisé.'}`, c.o === 0 ? 1 : Math.min(.95, n / 8), `Villes : ${n}`]; W.push(['dom', 'Empire', `Tiens ${EMP} villes, à toi ou à tes alliés.`, empN() / EMP, `${empN()}/${EMP} villes`]); return W; }; }
{ const f = capture; capture = (c, by) => { f(c, by); if (libG() && c.i === 4 && by === 0 && !G.over) { flash('#ffd35c'); G.slow = 1.2; const me = G; setTimeout(() => G === me && finish(true, 'war'), 2600); } }; }
// le monde avance à son rythme : les dieux pillent, s'allient, puis la guerre éclate
const LIBC = [0, 330, 900, 1680, 2700];
{ const f = thStep; let t = 0; thStep = dt => { f(dt); if (!libG() || G.pause || G.over || TUT || (t += dt) < 2) return; t = 0; const W = G.th; if (!W.dl) { W.dl = 1; if (G.t < 60) banner('Le monde des dieux', 'Quatre chemins mènent à la victoire. Choisis le tien', 'compass'); }
  if (W.ch < 4 && G.t + (W.lt || 0) > LIBC[W.ch + 1] && G.st === 'calm' && !scn && $('dip').hidden) { W.ch++; thMonde(W.ch); banner('Le monde change', thAct2(W.ch), 'horn'); save(); }
  if (!G.desc && (G.cities.filter(c => c.o === 0).length >= 6 || W.ch >= 3)) { G.desc = 1; const c = G.cities[4]; note({ big: 1, ic: 'verrou', t: `Le sceau de ${c.name} est brisé`, f: () => look(c.x, c.z, 80) }); }
  if (empN() >= EMP && !G.over) finish(true, 'dom'); }; }
{ const f = thSave; thSave = () => ({ ...f(), lib: G.th.lib || 0, dl: 1, lt: Math.round(G.t + (G.th.lt || 0)) }); }
// la première fois, le combat libre propose le vrai monde
if (!store.get('lib45')) { store.set('lib45', 1); OPT.map.t = TH_T; store.set('opt', OPT); }

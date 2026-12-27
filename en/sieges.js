// Prendre une ville : on plante ses tentes devant la porte, on coupe les vivres, puis on attend ou on donne l'assaut.
/* ---------- CE QUE VAUT UN MUR ---------- */
const sgOn = () => !!(G && G.th && !G.demo && !TUT && !G.pp && !G.tu), sgCap = c => c.i === 0 || c.i === 3 || c.i === 4 || !!(c.p && dieuK(c.p)) && vilK(c.p)[0] === c, sgLib = c => c.o === 2 && !c.p && c.l < 2 && !sgCap(c);
// un village sans maître tombe vite ; un niveau de plus, un peuple ou une capitale, et il faut s'y prendre autrement
const sgDur = c => sgOn() ? 1.25 + .4 * (c.l - 1) + (sgCap(c) ? 2.2 : c.p ? .7 : 0) : 1;
const sgV0 = c => c.o === 0 ? Math.round((70 + 22 * (c.l - 1) + 45 * dv(c, 4)) * (c.i === 0 ? 1.6 : 1)) : Math.round((45 + 18 * (c.l - 1) + (c.p ? 12 : 0)) * (sgCap(c) ? 2.2 : 1));
const sgE = c => { const e = c.sg && c.sgG === G && c.sgO === c.o ? c.sg : (c.sgG = G, c.sgO = c.o, c.sg = { v: sgV0(c), n: 0, som: 0 }); return e; }, sgA = c => G.armies.filter(A => A.sg === c.i + 1), sgGa = c => c.gOn ? thVifs(c) : Math.round(c.ga || 0);
murD = (c, D, u) => D / (u.s ? 1 + .12 * (c.l - 1) : sgDur(c)) * (!u.s && u.as && c.sg && c.sg.ech ? 1.5 : 1);
/* ---------- LE CAMP ---------- */
const sgPos = A => { const c = G.cities[A.sg - 1]; return [c.x + Math.sin(A.sgd) * 12.5, c.z + Math.cos(A.sgd) * 12.5]; }, sgIn = A => !!(A && A.sg);
function sgLeve(A) { // on range les tentes
  if (!A.sg) return; const [x, z] = sgPos(A), i = G.armies.indexOf(A); A.sg = 0; A.as = 0; let k = 0; for (const u of G.U) if (!u.s && u.ar === i) { u.as = 0; if (u.in) { u.in = 0; const a = k++ * 2.4, r = 1 + Math.sqrt(k) * .8; u.x = x + Math.cos(a) * r; u.z = z + Math.sin(a) * r; u.tg = null; } } if (A.sgm) A.sgm.visible = false;
}
function sgPlante(A, c) {
  A.sg = c.i + 1; A.as = 0; const s = sgE(c), i = G.armies.indexOf(A); A.sgd = Math.atan2((A.cx ?? c.x) - c.x, (A.cz ?? c.z + 12) - c.z); const [x, z] = sgPos(A); ring(x, z, 6, GODS[G.god].col); for (let k = 0; k < 5; k++) smoke(x + R() * 5 - 2.5, .4, z + R() * 5 - 2.5, 1.8, '#8a7a5c', 1); sfx('horn', .6);
  if (!s.vu) { s.vu = 1; note({ big: 1, ic: 'tente', t: `${heroOf(A)} lays siege to ${c.name}`, f: () => { selArmy(i, 1); vTab = 'v'; openSheet({ t: 'city', c: c.i }); } }); }
}
const sgAuto = A => !!A.rl;
let sgT = 0; function sgPas(dt) {
  if (!sgOn() || (sgT += dt) < .4) return; const d = sgT; sgT = 0;
  G.armies.forEach((A, i) => {
    const c = A.siege; if (!c) { const v = G.cities.find(q => Math.abs(q.x - A.x) < 26 && Math.hypot(q.x - A.x, q.z - A.z) < 26); if (!v || Math.hypot(v.x - A.x, v.z - A.z) > 8) { A.cx = A.x; A.cz = A.z; } }
    if (A.sg && (!c || c.i !== A.sg - 1 || A.n !== A.tg || sealed(c))) return sgLeve(A); if (!c || !hostile(c) || sealed(c) || A.n !== A.tg || !troops(i)) return;
    if (!A.sg) { if (sgLib(c)) return; if (Math.hypot(A.x - c.x, A.z - c.z) > 3) return; sgPlante(A, c); }
    const s = sgE(c), [x, z] = sgPos(A), L = armyU(i); let men = 0; each(1, x, z, 13, u => { if (!u.civ && u.gd !== c.i) men++; }); if (men > 1) A.sor = G.t + 3; const sor = A.sor > G.t; let as = 0;
    for (const u of L) { if (u.as || sor) { as++; if (u.in) { u.in = 0; u.x = x + R() * 5 - 2.5; u.z = z + R() * 5 - 2.5; u.tg = null; } } else if (!u.in) { if (Math.hypot(u.x - c.x, u.z - c.z) < 26) { u.in = 1; u.tg = null; } } if (u.in) { u.x = x; u.z = z; u.y = 0; u.hp = Math.min(u.mx, u.hp + u.mx * .006 * d); } }
    if (A.as && !L.some(u => u.as)) { A.as = 0; if (c.o !== 0) note({ ic: 'back', t: `The assault on ${c.name} is thrown back`, f: () => sgOuvre(c) }); }
    s.t = G.t; c.hit = Math.max(c.hit, -1.5); if (s.bel > 0) { const k = Math.min(s.bel, d * .03); s.bel -= k; c.hp = Math.max(cmax(c) * .12, c.hp - cmax(c) * k); c.pop = Math.max(c.pop || 0, .1); if (R() < .4) burst(c.x + R() * 6 - 3, 2, c.z + 4, '#d8c49a', 5, 6); }
    if (sgAuto(A) && !A.as && G.t - (A.sgt || 0) > 4) { A.sgt = G.t; const f = cityF(c) + Math.round(c.hp / 90); if (armyF(i) > f * 1.25) sgAssaut(A, c); }
  });
  for (const c of G.cities) {
    const s = c.sg; if (c.o === 0) { const S = sgE(c), V = sgV0(c); if (!c.bs) { S.v = Math.min(V, S.v + d * V / 40); continue; } S.v = Math.max(0, S.v - d); if (S.v <= 0) { c.gr = Math.max(0, (c.gr || 0) - d * .35); c.hp = Math.max(cmax(c) * .15, c.hp - cmax(c) * .008 * d); if (!S.fa) { S.fa = 1; note({ big: 1, ic: 'famine', t: `${c.name} has run out of food`, f: () => pick('city', c) }); } } else S.fa = 0; continue; }
    if (!s) continue; const L = sgA(c); if (!L.length) { if (s.t < G.t - 4) { s.v = Math.min(sgV0(c), s.v + d * .7); if (s.t < G.t - 60) s.n = Math.max(0, s.n - d / 45); } continue; }
    s.v = Math.max(0, s.v - d); if (s.v > 0) { s.fa = 0; continue; } if (!s.fa) { s.fa = 1; note({ ic: 'famine', t: `${c.name} has run out of food: its garrison is deserting`, f: () => sgOuvre(c) }); }
    if ((s.dz = (s.dz || 0) + d) > 2.2) { s.dz = 0; const E = gdV(c); if (E.length > 2) { for (let k = 0; k < Math.max(1, Math.round(E.length * .12)); k++) { const u = E[k]; u.hp = 0; u.in = 0; } bilan('c' + c.i, c.x, 8.2, c.z, 'shield', -1); } else return sgRend(c, L[0]); }
  }
}
function sgRend(c, A) { const f = G.armies.indexOf(A), u = armyU(f)[0]; for (const e of gdV(c)) { e.hp = 0; e.in = 0; } c.sg = null; note({ big: 1, ic: 'paix', t: `${c.name} opens its gates to you`, f: () => pick('city', c) }); sfx('good', .8); capture(c, 0); if (u) thPris(c, u); c.hp = cmax(c) * .8; sheetUp(); }
function sgOuvre(c) { vTab = 'v'; const L = sgA(c)[0]; if (L) selArmy(G.armies.indexOf(L), 1); openSheet({ t: 'city', c: c.i }); }
/* ---------- DONNER L'ASSAUT ---------- */
let sgF = { A: null, k: {} }; const sgTyp = i => { const N = {}; for (const u of armyU(i)) { const k = u.k === 'hero' || u.hid ? '*' : u.k; N[k] = (N[k] || 0) + 1; } return N; };
const sgChoix = (i, N) => { if (sgF.A !== G.armies[i] || sgF.G !== G) sgF = { A: G.armies[i], G, k: {} }; const r = {}; for (const k in N) r[k] = Math.min(N[k], sgF.k[k] ?? N[k]); return r; };
const sgPris = i => { const N = sgTyp(i), r = { ...sgChoix(i, N) }; return armyU(i).filter(u => { const k = u.k === 'hero' || u.hid ? '*' : u.k; return r[k]-- > 0; }); };
function sgAssaut(A, c) { const i = G.armies.indexOf(A), L = sgAuto(A) ? armyU(i) : sgPris(i); if (!L.length) return bad(); const [x, z] = sgPos(A); L.forEach((u, k) => { u.as = 1; u.in = 0; const a = k * 2.4, r = .8 + Math.sqrt(k) * .7; u.x = x + Math.cos(a) * r; u.z = z + Math.sin(a) * r; u.tg = null; u.rt = 0; }); A.as = 1; horn(); sfx2('charge', .8); ring(x, z, 9, '#ff9a5a'); banner("To the walls", c.name, 'att'); }
function sgRappel(A) { for (const u of armyU(G.armies.indexOf(A))) u.as = 0; A.as = 0; sfx('horn', .5); toast("The assault is called off"); }
/* ---------- LES MOYENS DU SIÈGE : chacun coûte plus cher que le précédent ---------- */
const SGM = {
  viv: ['famine', "Cut the supplies", 45, c => chp('hour', '−30 %', 'k-ve'), (c, s) => { s.v *= .7; s.cv = 1; }, (c, s) => s.cv ? "Already cut" : s.v <= 0 ? "No food left" : ''],
  bel: ['cata', "Battering ram", 60, c => chp('wall', '−25 %', 'k-ve'), (c, s) => { s.bel = (s.bel || 0) + .25; }, (c, s) => s.bel > 0 ? "Already striking" : c.hp < cmax(c) * .2 ? "The wall is down" : ''],
  ech: ['up', "Ladders", 50, c => chp('att', '+50 %', 'k-ve'), (c, s) => { s.ech = 1; }, (c, s) => s.ech ? "Already prepared" : ''],
  pui: ['tombe', "Poison the wells", 35, c => chp('hour', '−50 %', 'k-ve') + chp('shield', '−20 %', 'k-ve'), (c, s, A) => { s.v *= .5; const L = gdV(c); L.slice(0, Math.ceil(L.length * .2)).forEach(u => { u.hp = 0; u.in = 0; }); s.pu = 1; sgHonte(A); if (c.p && G.ppl[c.p]) rel(c.p, -12); }, (c, s) => s.pu ? "Already done" : '']
};
const SGH = { heracles: -4, hervor: -4, achille: -3, ajax: -4, sigurd: -3, jason: -2, skadi: -2, brynhild: -4, ulysse: 3, medee: 4, circe: 3, starkad: 2, hogni: 2 }, sgHonte = () => { for (const h of G.court) if (SGH[h]) loyAdd(h, SGH[h], 1); };
const sgCo = (k, c) => Math.round(SGM[k][2] * Math.pow(1.45, Math.round(sgE(c).n)) * (1 + .15 * (c.l - 1)) / 5) * 5;
// sommer de se rendre : plus ils ont faim et plus tu es fort, plus ils t'écoutent
const sgCh = (c, i) => { const s = sgE(c), r = armyF(i) / Math.max(1, cityF(c) + c.hp / 90), faim = 1 - s.v / sgV0(c); return cl(Math.round((r - .8) * 28 + faim * 55 - (sgCap(c) ? 35 : 0)), 0, 95); };
function sgSomme(c, A) { const s = sgE(c), k = sgCh(c, G.armies.indexOf(A)); if (s.som > G.t) return bad(); s.som = G.t + 30; if (R() * 100 < k) return sgRend(c, A); sfx('bad', .6); toast(`${c.name} refuses to surrender`); }
/* ---------- LA FICHE D'UNE VILLE À PRENDRE ---------- */
const sgJ = (i, n, v, t, col) => `<div class="sgj"><span>${ic(i, 30)}</span><div><b><span>${n}</span><em>${t}</em></b><s class="lyb"><u style="width:${cl(v * 100, 0, 100).toFixed(1)}%;background:${col}"></u></s></div></div>`;
function sgH(c) {
  const A0 = sgA(c), A = A0.includes(cur()) ? cur() : A0[0], s = sgE(c), V = sgV0(c), i = A ? G.armies.indexOf(A) : G.sel, B = G.armies[i], lib = sgLib(c), D = Math.round(cityF(c) + c.hp / 90), M = c.hp / cmax(c);
  let h = `<div class="sgb">${sgJ('wall', "Walls", M, Math.round(M * 100) + ' %', '#d9a35c')}${lib ? '' : sgJ('famine', "Food", s.v / V, s.v <= 0 ? "Nothing left" : mmss(s.v), s.v / V > .4 ? '#8fd46a' : '#ff7a4a')}</div>`;
  if (!A) { const go = B.tg === c.n && B.n !== B.tg; return h + vfs([vfT(lib ? 'att' : 'tente', lib ? "Attack" : "Besiege", go ? pied(eta(B, c.n)) : pied(eta(B, c.n)), '~go ' + c.n, { s: go ? "On the way" : heroOf(B), on: 'hot' })]); }
  if (A.as) return h + versus(D) + vfs([vfT('back', "Call off the assault", chp('sol', armyU(i).filter(u => u.as).length), '~sgr ' + i)]);
  const N = sgTyp(i), K = sgChoix(i, N), L = sgPris(i), f = force(L, myK(B)), v = verd(f, D), ty = Object.keys(N).filter(k => k !== '*'), pas = n => n > 24 ? 5 : n > 8 ? 2 : 1, o = SGM, rs = resO().ic, ch = sgCh(c, i);
  h += `<h3 class="grp">${ic('att', 24)}Assault</h3><div class="sgc">${(N['*'] ? [['*', `<img src="${ART.portrait[B.hid || hero0()]}" alt="">`]] : []).concat(ty.map(k => [k, ic(uIc(k), 40)])).map(([k, m]) => `<div><span class="sgn">${m}<b>${K[k]}<small>/${N[k]}</small></b></span><button data-a="~sgm ${i}|${k}|-${pas(N[k])}" aria-label="Less">−</button><button data-a="~sgm ${i}|${k}|${pas(N[k])}" aria-label="More">+</button></div>`).join('')}</div>`;
  h += `<div class="vs"><span>${heroOf(B)}<b>${ic('poing', 20)}${f}</b></span><s><u style="width:${f / Math.max(1, f + D) * 100}%"></u></s><span>${c.name}<b>${ic('poing', 20)}${D}</b></span><em style="color:${v[2]}">${v[1]}</em></div>`;
  h += `<div class="vfs" style="--n:2">${vfT('att', "Launch the assault", chp('sol', L.length) + (s.ech ? chp('up', '+50 %', 'k-ve') : ''), '~sga ' + i, { on: 'hot', no: !L.length })}${vfT('paix', "Demand surrender", s.som > G.t ? chp('hour', mmss(s.som - G.t), 'k-tm') : chp('main', ch + ' %', ch > 50 ? 'k-ve' : ch > 20 ? 'k-or' : 'k-ro'), '~sgs ' + i, { no: s.som > G.t || !ch })}</div>`;
  h += `<h3 class="grp">${ic('tente', 24)}Siege</h3><div class="vfs" style="--n:2">${Object.keys(o).map(k => { const m = o[k], non = m[5](c, s), co = sgCo(k, c); return vfT(m[0], m[1], non ? `<i class="ro">${non}</i>` : m[3](c), `~sgo ${i}|${k}`, { c: non ? 0 : co, no: non }); }).join('')}</div>`;
  return h;
}
{ const f = assRow; assRow = (k, n) => { const c = k[0] === 'c' && G.cities[+k.slice(1)]; if (!c || !sgOn() || !hostile(c) || sealed(c)) return f(k, n); return sgH(c) + (sgA(c).some(A => A.as) ? '' : ruses(c)); }; }
{ const f = versus; versus = v => sheetC && sheetC.t === 'city' && sgOn() && G.cities[sheetC.c].o !== 0 && sgA(G.cities[sheetC.c]).some(A => !A.as) ? '' : f(v); }
{ const f = peopleSheet; peopleSheet = c => { const h = f(c); if (!sgOn() || !hostile(c) || sealed(c)) return h; const i = h.indexOf('<div class="tus">'); return versus(cityF(c) + Math.round(c.hp / 90)) + sgH(c) + h; }; }
{ const f = royAct; royAct = (k, v) => {
  if (!/^sg[amors]$/.test(k)) return f(k, v); const [i, a, b] = v.split('|'), A = G.armies[+i], c = A && A.sg && G.cities[A.sg - 1]; if (!c) { bad(); return 1; } const s = sgE(c), re = () => openSheet(sheetC);
  if (k === 'sgm') { const N = sgTyp(+i), K = sgChoix(+i, N); sgF.k[a] = cl(K[a] + +b, 0, N[a]); sfx('click', .5); re(); } else if (k === 'sga') { closeSheet(); sgAssaut(A, c); look(c.x, c.z + 5, 58); } else if (k === 'sgr') { sgRappel(A); re(); } else if (k === 'sgs') { sgSomme(c, A); if (sheetC) re(); }
  else { const m = SGM[a], co = sgCo(a, c); if (m[5](c, s) || !payer(co)) { if (m[5](c, s)) bad(); return 1; } s.n++; m[4](c, s, A); sfx2 && sfx('good', .5); bilan('c' + c.i, c.x, 7, c.z, 'coin', -co); re(); } return 1; }; }
{ const f = advice; advice = () => { if (sgOn() && G.st !== undefined) { const A = cur(), c = A && A.sg && G.cities[A.sg - 1]; if (c && !A.as) { return { t: `Siege: ${c.name}`, ic: 'tente', hot: 1, f: () => sgOuvre(c) }; } } return f(); }; }
{ const f = order; order = (o, n) => { const A = cur(), c = A && A.sg && G.cities[A.sg - 1]; if (c && o === 'att' && (n === undefined || n === c.n)) return sgOuvre(c); f(o, n); if (A && A.sg && (o === 'back' || A.tg !== A.n)) sgLeve(A); }; }
{ const f = armyState; armyState = (A, i) => { const c = A.sg && G.cities[A.sg - 1]; return c ? [A.as ? `Assaulting ${c.name}` : `Camped before ${c.name}`, A.as ? '#ff9a70' : '#ffd98a', A.as ? cityF(c) : 0] : f(A, i); }; }
/* ---------- LES GENS DU CAMP ---------- */
{ const f = murPas; murPas = () => { const S = sgOn() ? G.U.filter(u => u.in && !u.s && u.ar >= 0 && G.armies[u.ar] && G.armies[u.ar].sg) : []; f(); for (const u of S) { u.in = 1; } }; }
{ const f = capture; capture = (c, by) => { for (const A of G.armies) if (A.sg === c.i + 1) sgLeve(A); f(c, by); c.sg = null; }; }
{ const f = step; step = dt => { f(dt); if (G && !G.over) sgPas(dt); }; }
{ const f = mondeSave; mondeSave = () => { const r = f(); r.mo = { ...r.mo, sg: G.cities.filter(c => c.sg && c.sg.v < sgV0(c) - 1).map(c => [c.i, Math.round(c.sg.v), Math.round(c.sg.n)]) }; return r; }; }
{ const f = stratReady; stratReady = sv => { f(sv); sgT = 0; const L = sv && sv.mo && sv.mo.sg; if (Array.isArray(L)) for (const [i, v, n] of L) { const c = G.cities[i]; if (c) { const s = sgE(c); s.v = Math.min(sgV0(c), +v || 0); s.n = +n || 0; s.t = G.t; } } }; }
/* ---------- CE QU'ON VOIT : les tentes, la fumée, le cadre devant la porte ---------- */
function sgMesh(A) { const g = new THREE.Group(); for (const [x, z, r, k] of [[0, 0, 0, 1], [-3.1, 1.6, .7, .82], [3, 1.9, -.6, .86], [-1.6, 3.8, 2.4, .7], [2, 4.4, 1.7, .74]]) { const m = stat('camp', k); m.position.set(x, 0, z); m.rotation.y = r; g.add(m); } const d = stat('flag_' + (froidG(G.god) ? 'g' : 'g'), 1.2); d.position.set(1.4, 0, -1.6); g.add(d); scene.add(g); return g; }
{ const f = mondeDraw; mondeDraw = (T, dt, pp) => { f(T, dt, pp); if (!sgOn()) return; for (const A of G.armies) { if (!A.sg) { if (A.sgm) A.sgm.visible = false; continue; } if (!A.sgm || A.sgG !== G || !A.sgm.parent) { A.sgm = sgMesh(A); A.sgG = G; } const [x, z] = sgPos(A); A.sgm.visible = known(x, z) && vis(x, z); A.sgm.position.set(x, height(x, z, roadDist(x, z)), z); A.sgm.rotation.y = A.sgd; if (A.sgm.visible && R() < dt * 2.2) smoke(x + 1, .8, z + 1, .9, '#8f8574', 1.6); } }; }
{ const f = mondeLab; mondeLab = () => { f(); if (!sgOn()) return; G.armies.forEach((A, i) => { const L = armLab[i]; if (L && A.sg && !ctOn()) L.style.visibility = 'hidden'; }); }; }
{ const f = garnH; garnH = c => { let h = f(c); if (!c.bs) return h; const s = sgE(c), V = sgV0(c); return h + `<div class="sgb">${sgJ('famine', "Food", s.v / V, s.v <= 0 ? "Nothing left" : mmss(s.v), s.v / V > .4 ? '#8fd46a' : '#ff7a4a')}</div>`; }; }
// au-dessus d'une ville assiégée : le temps qu'elle peut tenir
{ const f = stratLab; let t = 0; stratLab = rd => { f(rd); if ((t -= rd) > 0 || !sgOn()) return; t = .5; for (const c of G.cities) { if (!c.lb) continue; const on = c.o === 0 ? c.bs : sgA(c).length, s = on && sgE(c), h = on ? `${ic('famine', 20)}${s.v <= 0 ? '0' : mmss(s.v)}` : ''; let e = c.lb.sgE; if (!e || !e.isConnected) { if (!h) continue; e = c.lb.sgE = document.createElement('em'); e.className = 'stl sgv'; c.lb.append(e); } if (e.v !== h) { e.v = h; e.innerHTML = h; e.hidden = !h; } } if (sheetC && sheetC.t === 'city' && (G.cities[sheetC.c].o === 0 ? G.cities[sheetC.c].bs && vTab === 't' : sgA(G.cities[sheetC.c]).length)) openSheet(sheetC, 1); }; }
/* ---------- PLUS ON EN ENVOIE, PLUS ÇA COÛTE ---------- */
const asK = () => sgOn() ? 1 + .25 * Math.min(6, (G.asn || []).filter(t => t > G.t).length) : 1;
{ const f = asGo; asGo = () => { const n = asL().length; f(); if (sgOn() && asL().length > n) G.asn = [...(G.asn || []).filter(t => t > G.t), G.t + 150]; }; }

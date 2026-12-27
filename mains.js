// Commander depuis la grande carte : un petit menu près de ce qu'on touche, des routes toujours visibles, et tout ce qui est à toi éclaire son chemin.
let mnO = null, mnG = null, mnA = null, mnH = '', mnTi = 0, mnPt = 0, MX = null, mnTap = 0;
$('hud').insertAdjacentHTML('beforeend', '<div id="mini" hidden></div>');
const mnCt = () => !!(G && G.th && !TUT && ctOn());
/* ---------- LES ROUTES : armées, assauts, bâtisseurs, émissaires ---------- */
const mnTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.lineJoin = g.lineCap = 'round'; for (const [w, s] of [[24, '#0b0705d0'], [12, '#fff']]) { g.lineWidth = w; g.strokeStyle = s; g.beginPath(); g.moveTo(14, 44); g.lineTo(32, 22); g.lineTo(50, 44); g.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping; return t; })();
const mnR = new Map(); let mnRt = 0, mnRg = null;
function mnRoute(k, A, tg, col, o, w) {
  const S = ctk >= .5 ? ctS : scene; let r = mnR.get(k); if (!r) { const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ map: mnTex, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.frustumCulled = false; m.renderOrder = 8; mnR.set(k, r = { m, c: '' }); }
  if (r.m.parent !== S) { S.add(r.m); r.c = ''; } w *= S === ctS ? cam.d * .0085 : cl(cam.d * .013, .55, 3.4); const c = `${A.n}>${tg}|${Math.round(Math.log(w) * 6)}|${Math.round(A.x * 2)}|${Math.round(A.z * 2)}`;
  if (r.c !== c) { r.c = c; const P = A.jg === tg && A.jn !== undefined ? [[A.x, A.z], ...chemin(A.jn, tg)] : chemin(A.n, tg, A.x, A.z); if (P.length > 2 && Math.hypot(P[1][0] - A.x, P[1][1] - A.z) < .6) P.splice(1, 1); r.m.geometry.dispose(); r.m.geometry = P.length > 1 ? ribbon(P, w, .42) : new THREE.BufferGeometry(); } r.m.material.color.set(col); r.m.material.opacity = o; r.vu = mnRt;
}
function mnRoutes(rd) {
  if (mnRg !== G) { for (const r of mnR.values()) { if (r.m.parent) r.m.parent.remove(r.m); r.m.geometry.dispose(); r.m.material.dispose(); } mnR.clear(); mnRg = G; } if (orderLine) orderLine.visible = false; mnTex.offset.y = -(performance.now() / 900) % 1;
  if ((mnPt -= rd) > 0 && !mnG) return; mnPt = .2; mnRt++; if (!G.demo && !G.over && !cine && !scn) { const col = GODS[G.god].col;
    G.armies.forEach((A, i) => { if (mnG && mnG.i === i) return mnG.n !== A.n ? mnRoute('a' + i, A, mnG.n, '#fff3cf', 1, 1.15) : 0; if (mnD >= 0 && i === G.sel && mode === 'order') return mnD !== A.n ? mnRoute('a' + i, A, mnD, '#fff3cf', 1, 1.2) : 0; if (A.n !== A.tg && troops(i)) mnRoute('a' + i, A, A.tg, col, i === G.sel ? 1 : .72, 1); });
    for (const e of G.expe || []) if (e.n !== e.tg) mnRoute('e' + e.id, e, e.tg, e.ret ? '#d8c49a' : '#ffb14a', .95, .85); if (G.th) { for (const e of envL()) if (e.moi && e.n !== e.tg) mnRoute('v' + e.id, e, e.tg, col, .45, .6); for (const b of batL()) if (b.n !== b.tg) mnRoute('b' + b.id, b, b.tg, col, .45, .6); }
    mnEnne(); if (mnA && mnO) { const s = mnA.src; if (s.n !== mnA.T.n) mnRoute('p', { n: s.n, x: s.x, z: s.z }, mnA.T.n, '#ffb14a', .6 + Math.sin(performance.now() / 180) * .3, 1.1); } }
  for (const [k, r] of mnR) if (r.vu !== mnRt) { if (r.m.parent) r.m.parent.remove(r.m); r.m.geometry.dispose(); r.m.material.dispose(); mnR.delete(k); }
}
// ceux qui viennent vers toi : la même route, en rouge
function mnEnne() {
  if (!G.th || TUT) return; for (const A of G.th.T) if (A.n !== A.tg && ennemis('me', A.k) && (vis(A.x, A.z) || A.vuC > G.t || G.cities[A.c] && G.cities[A.c].o === 0)) mnRoute('t' + A.id, A, A.tg, '#ff4a2a', .9, 1);
  if (ctOn() && hSu()) for (const [i, c] of cols().entries()) { const n = c.u ? c.u.pn ?? c.n : c.n, q = c.u || c; if (G.cities[c.t] && n !== G.cities[c.t].n) mnRoute('h' + i, { n, x: q.x, z: q.z }, G.cities[c.t].n, '#ff4a2a', .9, 1); } for (const r of G.rv) if (r.on && r.c >= 0 && !r.sie && r.n !== G.cities[r.c].n) mnRoute('r' + r.h, r, G.cities[r.c].n, '#ff4a2a', .85, .9);
}
/* ---------- CE QUI EST À TOI ÉCLAIRE SON CHEMIN ---------- */
let mnGr = [], mnGm = new Map();
function mnGroupes() { // les soldats en chemin vers leur armée : un nom, une lumière
  const L = []; for (const u of G.U) { if (u.s || u.hp <= 0 || u.ex || u.gar >= 0 || u.rd >= 0 || u.k === 'dog') continue; const A = G.armies[u.ar]; if (!A || Math.hypot(u.x - A.x, u.z - A.z) < 21) continue; let g = L.find(g => g.i === u.ar && Math.hypot(g.x - u.x, g.z - u.z) < 11); if (!g) L.push(g = { i: u.ar, x: u.x, z: u.z, n: 0 }); g.n++; g.x += (u.x - g.x) / g.n; g.z += (u.z - g.z) / g.n; } return L;
}
{ const f = mondeSee; mondeSee = see => { f(see); const r = WS > 1.5 ? 1 : .75; for (const e of G.expe || []) see(e.x, e.z, 19 * r); if (G.th) { for (const e of envL()) if (e.moi) see(e.x, e.z, 14); for (const b of batL()) see(b.x, b.z, 14); } mnGr = mnGroupes(); for (const g of mnGr) see(g.x, g.z, 14 * r); }; }
function mnLab() {
  const V = new Set(); if (!G.demo && !TUT) mnGr.forEach((g, i) => { V.add(i); let l = mnGm.get(i); if (!l || !l.isConnected) { l = mkLabel('ren'); mnGm.set(i, l); } const A = G.armies[g.i], h = A ? `<b>${g.n}</b><img src="${ART.portrait[A.hid || hero0()]}" alt="">` : ''; if (l.v !== h) { l.v = h; l.innerHTML = h; } if (mnCt() || cam.d > 150) l.style.visibility = 'hidden'; else place(l, g.x, 2.8, g.z); }); for (const [k, l] of mnGm) if (!V.has(k)) { l.remove(); mnGm.delete(k); }
}
{ const f = ctJetons; ctJetons = () => { ctW++; const col = GODS[G.god].col; for (const e of asL()) ctTok('x' + e.id, `${e.cp && ART.portrait[e.cp] ? `<img src="${ART.portrait[e.cp]}" alt="">` : ''}${ic(mnMis(e)[0], 22)}<b>${ic('sol', 15)}${expU(e.id).length}</b>`, '#ffb14a', e.x, e.z, 'tarm tmoi'); mnGr.forEach((g, i) => ctTok('g' + i, `${ic('sol', 16)}${g.n}`, col, g.x, g.z, 'tarm tgr')); ctW--; f(); }; }
/* ---------- LES MISSIONS D'ASSAUT : ce qu'une armée ne sait pas faire ---------- */
const MISS = { s: ['cata', 'Brèche'], p: ['bourse', 'Pillage'], l: ['horn', 'Leurre'], d: ['shield', 'Secours'], i: ['att', 'Embuscade'], r: ['skull', 'Repaire'] };
const mnMis = e => MISS[e.md || (e.k[0] === 't' ? 'i' : 'r')];
const TPSD = 100, thId = k => G.th && G.th.T.find(a => 't' + a.id === k);
{ const f = cibles; cibles = () => MX ? [MX, ...f().filter(o => o.k !== MX.k)] : f(); }
{ const f = asSrc; asSrc = n => { if (MX && MX.se !== undefined) { const L = G.cities.filter(c => c.o === 0 && c.i !== MX.se).sort((a, b) => dst(a.n, n) - dst(b.n, n)); if (L[0]) return L[0]; } return f(n); }; }
{ const f = ruseOk; ruseOk = e => e.md === 'd' ? !!e.sT0 && G.t - e.sT0 > TPSD : f(e); }
{ const f = expBut; expBut = e => { if (e.ret) return Math.hypot(e.x - NODES[e.tg].x, e.z - NODES[e.tg].z) < 6; if (e.k[0] === 't') return !thId(e.k); return f(e); }; }
{ const f = expStep; expStep = () => { for (const e of asL()) { if (e.ret || e.k[0] !== 't') continue; const A = thId(e.k); if (A && e.tg !== A.n && dst(e.n, A.n) < 1e4) e.tg = A.n; if (A && !ennemis('me', A.k)) mnRappel(e); } f(); }; }
function mnRappel(e) { const c = closest(e.n, c => c.o === 0); if (c < 0) return; e.ret = 1; e.o = 'back'; e.siege = null; e.tg = G.cities[c].n; sfx('click', .5); toast('La troupe rentre'); }
// la plus petite troupe qui suffit
function mnTaille(k, w, p) { const old = AS; let b = null; for (let n = 6; n <= MAXT.small; n += 3) { const v = { small: n, fast: p === 'd' ? Math.min(MAXT.fast, Math.round(n / 3)) : 0, big: p === 'd' ? 0 : Math.min(MAXT.big, n / 9 | 0) }; AS = { k, v }; b = { v, c: asC(), n: n + v.fast + v.big, f: asF() }; if (b.f >= w) break; } AS = old; return b; }
function mnPlan(md, k) { // tout ce qu'il faut savoir avant de lancer
  const dA = (T, b, w) => ({ md, k, T, b, src: asSrc(T.n), v: verd(b.f, w), s: dst(asSrc(T.n).n, T.n) / 4.2 }); const c = k[0] === 'c' && G.cities[+k.slice(1)];
  if (md === 'd') { if (c.o !== 0 || G.cities.filter(q => q.o === 0).length < 2) return null; MX = { k, n: c.n, nm: c.name, f: 1, ic: 'wall', t: '', se: c.i }; const M = menC(c), q = dA(MX, mnTaille(k, M ? Math.max(10, M.f - defK(c).t) : 10, 'd'), M ? Math.max(1, M.f - defK(c).t) : 1); q.MX = MX; MX = null; return q; }
  if (md === 'i') { const A = thId(k); if (!A) return null; const w = thF(A.men); MX = { k, n: A.n, nm: nomK(A.k), f: w, ic: 'flag', t: '' }; const q = dA(MX, mnTaille(k, w * 1.1), w); q.MX = MX; MX = null; return q; }
  if (md === 'r') { const T = cibles().find(o => o.k === k), q = T && autoAs(k); if (!T) return null; const b = q && q.b ? q.b : mnTaille(k, T.f * 1.1), old = AS; AS = { k, v: { ...b.v } }; const f = asF(), n = asN(); AS = old; return dA(T, { ...b, n, f }, T.f); }
  const q = ruseV(k, md); if (!q) return null; const old = AS; AS = { k, v: { ...q.b.v } }; const f = asF(); AS = old; return dA(q.T, { ...q.b, f }, Math.max(6, q.T.f * RUSE[md][3]));
}
const mnNon = q => !etL() ? 'Aucun étendard prêt' : G[raidU()] < q.b.c ? raidU() === 'souls' ? 'Pas assez d\'âmes' : 'Pas assez de réserves' : q.md === 's' && G.cities[+q.k.slice(1)].br > G.t ? 'Le mur est déjà ouvert' : q.md === 'l' && G.leur ? 'La horde est déjà détournée' : '';
function mnPart(q) { if (mnNon(q)) return bad(); G[raidU()] -= q.b.c; MX = q.MX || null; bilan('c' + q.src.i, q.src.x, 7, q.src.z, 'coin', -q.b.c); AS = { k: q.k, v: { ...q.b.v }, md: q.md === 'i' || q.md === 'r' ? 0 : q.md }; try { asGo(); } finally { MX = null; AS = null; } mnA = null; mnFin(); save(); }
const mnGain = q => { const c = q.k[0] === 'c' && G.cities[+q.k.slice(1)]; return { s: () => 'Le mur s\'ouvre 100 secondes : ton armée entre', p: () => `Tu voles ${pilG(c)} or, puis ta troupe rentre`, l: () => 'La prochaine horde perd un tiers des siens', d: () => `La troupe défend ${c.name} pendant ${TPSD} secondes`, i: () => 'La troupe poursuit cette armée et l\'arrête en route', r: () => 'La troupe vide le repaire et te laisse le butin' }[q.md](); };
/* ---------- LE PETIT MENU ---------- */
const mnB = (a, i, n, g = '', o = {}) => `<button data-m="${a}" class="${o.c || ''}${o.no ? ' no' : ''}" ${o.t ? `aria-label="${o.t}"` : ''}>${ic(i, 34)}<b>${n}</b>${g ? `<span>${g}</span>` : ''}</button>`;
const mnTete = (img, n, s) => `<header>${img}<div><b>${n}</b><span>${s}</span></div><button class="mx" data-m="x" aria-label="Fermer">×</button></header>`;
const mnImg = h => `<img src="${ART.portrait[h]}" alt="">`, mnF = f => `${ic('poing', 18)}${f}`;
const mnPos = () => { const k = mnO[0], v = mnO.slice(1); return k === 'a' ? G.armies[+v] : k === 'c' ? G.cities[+v] : k === 't' ? thId(mnO) : k === 'x' ? asL().find(e => e.id === +v) : k === 'r' ? G.camps.find(c => 'r' + c.gd === mnO) : k === 'v' ? envL().find(e => e.id === +v) : k === 'b' ? batL().find(e => e.id === +v) : k === 'm' ? msGo()[+v] : k === 'n' ? NODES[+v] : k === 'z' ? payZ : null; };
const mnEnv = n => { const A = cur(), q = A.n !== n && dst(A.n, n) < 1e4; return q ? mnB('go', 'flag', heroOf(A), pied(eta(A, n)), { c: 'or' }) + (G.armies.length > 1 ? mnB('tous', 'sol', 'Toutes', '×' + G.armies.length) : '') : ''; };
const mnRow = (...L) => `<div class="mr">${L.join('')}</div>`;
function mnHtml() {
  const k = mnO[0], P = mnPos(); if (!P) return ''; if (mnA) { const q = mnA, non = mnNon(q), m = MISS[q.md]; return mnTete(ic(m[0], 40), m[1], q.T.nm) + `<p>${mnGain(q)}</p><div class="ml">${chp('sol', q.b.n)}${pied(q.s)}${unC(q.b.c)}<i style="color:${q.v[2]}">${q.v[1]}</i></div>` + (non ? `<p class="mno">${non}${!etL() && etW() ? ' : ' + mmss(etW()) : ''}</p>` : '') + mnRow(mnB('ret', 'back', 'Retour'), mnB('part', 'flag', 'Lancer', '', { c: 'or', no: non })); }
  if (k === 'a') { const i = +mnO.slice(1), s = Math.round(santeA(i) * 100); return mnTete(mnImg(P.hid || hero0()), heroOf(P), `${mnF(armyF(i))} ${ic('sol', 18)}${troops(i)} ${ic('coeur', 17)}${s} %`) + `<p>${P.n !== P.tg ? `Vers ${placeN(P.tg)}, ${pied(eta(P, P.tg))}` : 'Glisse vers une cible, ou touche-la'}</p>` + mnRow(mnB('att', 'att', 'Attaquer'), mnB('hold', 'shield', 'Tenir'), mnB('back', 'back', 'Replier'), mnB('fiche', 'scroll', 'Fiche'), mnB('va', 'eye', 'Voir')); }
  if (k === 'x') return mnTete(ic(mnMis(P)[0], 40), P.ret ? 'Retour' : mnMis(P)[1], P.nm) + `<div class="ml">${chp('sol', `${expU(P.id).length}/${P.n0}`)}${P.n !== P.tg ? pied(dst(P.n, P.tg) / 4.2) : ''}</div>` + mnRow(P.ret ? '' : mnB('rap', 'back', 'Rappeler'), mnB('va', 'eye', 'Voir'));
  if (k === 't') { const f = thF(P.men), mal = ennemis('me', P.k), v = verd(armyF(G.sel), f); return mnTete(P.h ? mnImg(P.h) : ic(DIC[dieuK(P.k)] || 'flag', 40), nomK(P.k), `${mnF(f)}${mal ? ` <i style="color:${v[2]}">${v[1]}</i>` : ''}`) + mnRow(mal ? mnEnv(P.n) : '', mal ? mnB('q i', MISS.i[0], MISS.i[1]) : '', mnB('fiche', 'scroll', 'Fiche'), mnB('va', 'eye', 'Voir')); }
  if (k === 'r') { const f = campF(P), v = verd(armyF(G.sel), f); return mnTete(ic(CAMPT[P.k].ic, 40), P.nm, `${mnF(f)} <i style="color:${v[2]}">${v[1]}</i>`) + mnRow(mnEnv(P.n), P.amb ? '' : mnB('q r', 'horn', 'Assaut'), mnB('fiche', 'scroll', 'Fiche'), mnB('va', 'eye', 'Voir')); }
  if (k === 'v' || k === 'b') return mnTete(ic(k === 'v' ? 'scroll' : 'pick', 40), k === 'v' ? 'Ton émissaire' : 'Tes bâtisseurs', `Vers ${k === 'v' ? placeN(P.tg) : nomS(P.tg)}`) + mnRow(mnB('va', 'eye', 'Voir'));
  if (k === 'm') return mnTete(ic(msA().ic, 40), 'Ton but', '') + mnRow(mnEnv(P.n ?? near(P.x, P.z)), mnB('va', 'eye', 'Voir'));
  const c = P, kn = known(c.x, c.z); if (!kn) return mnTete(ic('eye', 40), 'Terre inconnue', '') + mnRow(mnEnv(c.n), mnB('va', 'eye', 'Voir')); const S = STAT[statC(c)], f = cityF(c), v = verd(armyF(G.sel), f), cib = c.o !== 0 && hostile(c) && !sealed(c), M = c.o === 0 && menC(c), D = c.o === 0 ? defK(c).t : 0;
  return mnTete(ic(c.p && PEOPLES[c.p] ? PEOPLES[c.p].ic : 'wall', 40), c.name, c.o === 0 ? `${ic('shield', 18)}${D}${M ? ` <i style="color:${verd(D, M.f)[2]}">${ic('horn', 17)}${M.f}</i>` : ''}` : `${mnF(f)} <i style="color:${cib ? v[2] : S[2]}">${cib ? v[1] : S[0]}</i>`) + mnRow(mnEnv(c.n), mnB('fiche', 'scroll', 'Fiche'), mnB('va', 'eye', 'Voir')) + (cib ? `<h4>Assaut</h4>${mnRow(...['s', 'p', 'l'].map(m => mnB('q ' + m, MISS[m][0], MISS[m][1])))}` : c.o === 0 && G.cities.filter(q => q.o === 0).length > 1 ? `<h4>Assaut</h4>${mnRow(mnB('q d', MISS.d[0], MISS.d[1]))}` : '');
}
function mnOuv(k) { mnO = k; mnA = null; mnH = ''; mnTi = 0; mnPt = 0; const P = mnPos(); if (P) { ring(P.x, P.z, 6, '#fff3cf'); } sfx('click', .5); }
function mnFin() { mnO = null; mnA = null; mnH = ''; mnPt = 0; $('mini').hidden = true; }
$('mini').onclick = e => {
  const b = e.target.closest('[data-m]'); if (!b || !G || G.pause || !mnO) return; const [m, v] = b.dataset.m.split(' '), P = mnPos(); if (!P) return mnFin(); if (b.classList.contains('no')) return bad();
  if (m === 'x') { sfx('click', .4); return mnFin(); } if (m === 'ret') { mnA = null; mnTi = 0; return sfx('click', .4); } if (m === 'part') return mnPart(mnA); if (m === 'rap') { mnRappel(P); return mnFin(); }
  if (m === 'q') { const q = mnPlan(v, mnO); if (!q) return bad(); mnA = q; mnTi = 0; mnPt = 0; return sfx('click', .5); }
  if (m === 'va') { const d = mnO[0] === 'c' ? 58 : 50; mnFin(); return va(P.x, P.z, d); }
  if (m === 'fiche') { const k = mnO[0], i = +mnO.slice(1); mnFin(); if (k === 'a') { selArmy(i, 1); return openSheet({ t: 'camp' }); } if (k === 't') return armS(P); if (k === 'r') return campSheet(P); vTab = 'v'; $('sheet').scrollTop = 0; return openSheet({ t: 'city', c: i }); }
  if (m === 'bat') { const n = +mnO.slice(1); mnFin(); return batPart(n); }
  if (m === 'go' && mnO[0] === 'n') { order('att', +mnO.slice(1)); buzz(20); return mnFin(); }
  if (m === 'go') { order('att', P.n ?? near(P.x, P.z)); buzz(20); return mnFin(); } if (m === 'tous') { const n = mnO[0] === 'n' ? +mnO.slice(1) : P.n ?? near(P.x, P.z), s = G.sel; G.armies.forEach((A, i) => { if (troops(i) && dst(A.n, n) < 1e4 && i !== s) { A.o = 'att'; A.tg = n; A.rl = 0; } }); order('att', n); buzz(20); return mnFin(); }
  if (['att', 'hold', 'back'].includes(m)) { selArmy(+mnO.slice(1), 1); order(m); buzz(15); mnTi = 0; }
};
function mnStep(rd) {
  const e = $('mini'); if (!mnO) return; if (!mnCt() && mnO[0] !== 'n' && mnO[0] !== 'z' || sheetC || scn || cine || G.over || !$('dip').hidden) return mnFin(); const P = mnPos(); if (!P) return mnFin();
  if ((mnTi -= rd) <= 0) { mnTi = .4; const h = mnHtml(); if (!h) return mnFin(); if (h !== mnH) { mnH = h; e.innerHTML = h; e.classList.toggle('mnpt', mnO[0] === 'n' || mnO[0] === 'z'); } } e.hidden = false; const s = scr(P.x, 0, P.z), w = e.offsetWidth, h = e.offsetHeight, hb = 64, bb = mnCt() ? W > H ? 12 : 92 : H - (W > H ? H - 12 : $('bot').getBoundingClientRect().top) + 6, x = cl(s[0] - w / 2, 8, W - w - 8), bas = s[1] + 30 + h < H - bb, y = bas ? s[1] + 30 : s[1] - 34 - h > hb ? s[1] - 34 - h : cl(s[1] - h / 2, hb, Math.max(hb, H - bb - h)); e.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
}
/* ---------- LE DOIGT SUR LA GRANDE CARTE ---------- */
function mnSous(x, y, m = 32) { let b = '', d0 = m; const t = (k, o, p = 0) => { const s = scr(o.x, 0, o.z), d = Math.hypot(s[0] - x, s[1] - y) - p; if (d < d0) { d0 = d; b = k; } }; G.armies.forEach((A, i) => t('a' + i, A, 7)); asL().forEach(e => t('x' + e.id, e, 5)); for (const A of G.th.T) if (ctTk.has('t' + A.id)) t('t' + A.id, A, 4); G.cities.forEach(c => t('c' + c.i, c)); G.camps.forEach(c => known(c.x, c.z) && !c.amb && t('r' + c.gd, c)); envL().forEach(e => e.moi && t('v' + e.id, e)); batL().forEach(e => t('b' + e.id, e)); if (msEn() && G.ms && !G.ms.ok) msGo().forEach((o, i) => t('m' + i, o)); return b; }
{ const f = pickArmy; pickArmy = (x, y) => { if (!mnCt()) return f(x, y); let b = -1, m = 30; G.armies.forEach((A, i) => { const s = scr(A.x, 0, A.z), d = Math.hypot(s[0] - x, s[1] - y); if (d < m) { m = d; b = i; } }); return b; }; }
// où lâcher : la ville, le repaire ou l'armée sous le doigt, sinon le chemin le plus proche
function mnCible(x, y, i) { const k = mnSous(x, y, 34), A = G.armies[i], s = mnO; if (k && k !== 'a' + i) { mnO = k; const P = mnPos(); mnO = s; if (P) { const n = P.n ?? near(P.x, P.z); if (dst(A.n, n) < 1e4) return n; } } const g = ground(x, y), n = g ? near(...g) : A.n; return dst(A.n, n) < 1e4 ? n : A.n; }
function mnGlisse(x, y, fin) { if (!mnCt()) return 0; const i = G.sel; if (mnO) mnFin(); if (!fin) { mnG = { i, n: mnCible(x, y, i) }; return 1; } const n = mnCible(x, y, i); mnG = null; mnPt = 0; if (n !== G.armies[i].n) { order('att', n); buzz(20); } return 1; }
{ const f = tap; tap = (x, y) => { if (!mnCt() || G.pause || G.found) return f(x, y); const k = mnSous(x, y); if (k) { mnTap = 0; return mnO === k ? mnFin() : mnOuv(k); } const t = performance.now(), g = ground(x, y); if (mnO) return mnFin(); if (t - mnTap < 380 && g && Math.abs(g[0]) < 62 * TW && Math.abs(g[1]) < 62 * TW) { mnTap = 0; return va(g[0], g[1], 58); } mnTap = t; }; }
{ const f = ui; ui = rd => { f(rd); if (!G) return; mnRoutes(rd); mnLab(); mnStep(rd); }; }
/* ---------- LE TABLEAU DES ASSAUTS : des missions prêtes, une touche ---------- */
function mnTab() {
  const V = G.cities.filter(c => hostile(c) && !sealed(c) && known(c.x, c.z)), own = G.cities.filter(c => c.o === 0), D = c => Math.min(...own.map(o => dst(o.n, c.n))), L = []; const pr = c => { const s = AS && AS.k === 'c' + c.i ? -1e4 : 0; return D(c) + s; };
  for (const c of V.sort((a, b) => pr(a) - pr(b)).slice(0, 2)) for (const m of ['s', 'p', 'l']) if (m !== 'l' || c === V[0]) L.push([m, 'c' + c.i]); for (const c of own) if (menC(c) && own.length > 1) L.unshift(['d', 'c' + c.i]); for (const A of G.th.T) if (ennemis('me', A.k) && (vis(A.x, A.z) || A.vuC > G.t)) L.unshift(['i', 't' + A.id]); for (const c of G.camps.filter(c => !c.amb && known(c.x, c.z)).sort((a, b) => (AS && AS.k === 'r' + a.gd ? -1e4 : D(a)) - (AS && AS.k === 'r' + b.gd ? -1e4 : D(b))).slice(0, 2)) L.push(['r', 'r' + c.gd]);
  const R1 = L.slice(0, 10).map(([m, k]) => mnPlan(m, k)).filter(Boolean); return `<p>Ton armée prend les villes. Une troupe d'assaut fait le reste, sans héros, puis se dissout.</p>${etH()}${asL().length ? '<h3>En route</h3>' + expRows() : ''}<h3>Missions</h3>` + (R1.length ? R1.map(q => { const non = mnNon(q); return `<button class="it mis${non ? ' off' : ''}" data-a="${non ? '~nop' : `~mnl ${q.md}|${q.k}`}" data-c="0">${ic(MISS[q.md][0], 46)}<b>${MISS[q.md][1]} : ${q.T.nm}</b><span>${mnGain(q)}<span class="ml">${chp('sol', q.b.n)}${pied(q.s)}${unC(q.b.c)}<i style="color:${non ? '#ff8a70' : q.v[2]}">${non || q.v[1]}</i></span></span></button>`; }).join('') : '<p>Aucune cible connue. Explore, et chaque ville ennemie découverte donnera des missions.</p>');
}
{ const f = asOpen; asOpen = k => { if (!G.th || TUT) return f(k); AS = k ? { k, v: { small: 0, fast: 0, big: 0 } } : null; openSheet({ t: '~', ic: 'flag', ti: 'Assauts', h: mnTab }); }; }
{ const f = royAct; royAct = (k, v) => { if (k === 'mnl') { const [m, c] = v.split('|'), q = mnPlan(m, c); if (!q) { bad(); return 1; } closeSheet(); mnPart(q); return 1; } return f(k, v); }; }

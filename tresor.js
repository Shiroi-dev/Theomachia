// Ce que coûte un royaume, et celui qui s'étend sous les autres : le monde des morts, ses bouches et ses chemins.
/* ---------- L'ENTRETIEN ET LES LIENS ---------- */
// les morts d'Hadès et de Hel ne mangent pas ; les autres, si
const ENTRG = { hades: 0, hel: 0, odin: 1.8, freyja: 2, zeus: 2.4, hera: 2.2 }, nCit = () => G.cities.reduce((n, c) => n + (c.o === 0 ? 1 : 0), 0);
function entT() { if (!G || G.demo || TUT || !G.th) return 0; return Math.max(0, (G.sols || 0) - 6 - 2 * nCit()) * (ENTRG[G.god] ?? 2); }
// un marché vit de ses routes : chaque ville à toi et chaque peuple qui commerce le remplit
function lienM(c) { if (!G || !G.ppl) return 1; let n = 0; for (const k in G.ppl) if (G.ppl[k].trade || G.ppl[k].ally) n++; return 1 + .12 * Math.min(6, Math.max(0, nCit() - 1)) + .2 * Math.min(4, n); }
const autK = () => Math.min(1.2, .2 * G.cities.reduce((s, c) => s + dv(c, 2), 0));
// plus l'empire est grand, plus il en reste en chemin ; à la surface, Hadès et Hel ne sont pas chez eux
{ const f = incOf; incOf = c => { const v = f(c); if (!G.th || G.demo || TUT || c.o !== 0) return v; const n = nCit(); return v / (1 + (bas2(G.god) ? .09 : .045) * Math.max(0, n - 2)); }; }
{ const f = step; step = dt => { f(dt); if (!G || G.over || !G.th || G.demo) return; const e = entT() / 60 * dt; if (e) G.gold = Math.max(0, G.gold - e); if (basN()) G.gold += basN() * rym().r / 60 * dt; basPas(dt); }; }
/* ---------- LE ROYAUME DE CHAQUE DIEU : il grandit par ce que ce dieu est, pas par ses murs ---------- */
// ic, nom, ce qui le fait grandir (icône, compte, pas), soldats par niveau, ressource par niveau, puis le lieu qu'il pose sur la terre
const bas2 = g => g === 'hades' || g === 'hel', RYM = {
  hades: { n: 'Royaume des morts', u: 'skull', v: () => G.kills, p: 35, s: 2, r: 6, l: { k: 2, ic: 'gate', n: 'Bouche des Enfers', t: 'Tes armées passent par en bas', c: 60 } },
  hel: { n: 'Helheim', u: 'skull', v: () => G.kills + 3 * (G.tom || 0), p: 38, s: 2, r: 6, l: { k: 2, ic: 'gate', n: 'Racine d\'Yggdrasil', t: 'Tes armées passent dessous, l\'ennemi y gèle', c: 60 } },
  zeus: { n: 'Culte de Zeus', u: 'up', v: () => lvls() - 1, p: 2, s: 1, r: 8, l: { k: 0, ic: 'bolt', n: 'Pic foudroyé', t: 'La foudre y tombe sur tes ennemis', c: 80 } },
  odin: { n: 'Mémoire d\'Odin', u: 'eye', v: () => G.found2.length + (G.clr || 0), p: 1, s: 1, r: 8, l: { k: 0, ic: 'corbeau', n: 'Perchoir des corbeaux', t: 'Il voit très loin et rapporte du savoir', c: 70 } },
  hera: { n: 'Serments d\'Héra', u: 'alliance', v: () => G.court.length + 2 * Object.values(G.ppl || {}).filter(p => p.ally).length + Object.values(G.ppl || {}).filter(p => p.trade).length, p: 1, s: 1, r: 9, l: { k: 1, ic: 'lien', n: 'Foyer d\'Héra', t: 'Les peuples autour se rapprochent de toi', c: 75 } },
  freyja: { n: 'Sessrúmnir', u: 'tombe', v: () => G.tom || 0, p: 6, s: 2, r: 6, l: { k: 1, ic: 'valk', n: 'Pré de Fólkvangr', t: 'Tes armées y guérissent, tes morts y reviennent', c: 80 } }
}, rym = () => RYM[G && G.god] || RYM.zeus;
const basS = n => rym().p * n * (n + 1) / 2; function basN() { if (!G || !G.th || G.demo || TUT || !G.found2) return 0; const v = rym().v(); let n = 0; while (n < 10 && v >= basS(n + 1)) n++; return n; }
const bouL = () => G.posts.filter(p => p.k === rym().l.k), bouM = () => 1 + Math.floor((basN() + 1) / 2), bouC = () => Math.round(rym().l.c * Math.pow(1.5, bouL().length) / 5) * 5;
const basH = () => { const R = rym(), v = Math.max(0, R.v()), n = basN(), a = basS(n), b = basS(n + 1), L = R.l; return `<div class="sgb">${sgJ(L.ic, `${R.n} ${n}`, n > 9 ? 1 : (v - a) / (b - a), n > 9 ? '' : `${Math.max(0, Math.ceil(b - v))} ${ic(R.u, 17)}`, GODS[G.god].col)}</div><div class="vch" style="grid-template-columns:repeat(3,1fr)"><b>${ic('sol', 24)}+${n * R.s}</b><b>${ic(resO().ic, 24)}+${n * R.r}/min</b><b>${ic(L.ic, 24)}${bouL().length}/${bouM()}</b></div>`; };
{ const f = citySheet; citySheet = c => { const h = f(c); if (c.i || !G.th || TUT || vTab !== 'v') return h; const i = h.indexOf('<div class="chs"'); return i < 0 ? h : h.slice(0, i) + basH() + h.slice(i); }; }
{ const f = die; die = (u, a, b, c) => { f(u, a, b, c); if (G && !G.demo && !u.s && u.k === 'sol') G.tom = (G.tom || 0) + 1; }; }
{ const f = mondeSave; mondeSave = () => { const r = f(); r.mo = { ...r.mo, tom: G.tom || 0 }; return r; }; }
{ const f = stratReady; stratReady = sv => { f(sv); G.tom = sv && sv.mo && +sv.mo.tom || 0; }; }
let basV = null, basG = null, basT = 0; function basPas(dt) {
  if ((basT += dt) < .5) return; const d = basT; basT = 0; const n = basN(), R = rym(); if (basG !== G) { basG = G; basV = n; } if (n > basV) { basV = n; note({ ic: R.l.ic, t: `${R.n} grandit : +${R.s} ${R.s > 1 ? 'soldats' : 'soldat'}, +${R.r} ${resO().n}/min`, f: () => pick('city', G.cities[0]) }); } else if (n < basV) basV = n;
  if (!G.lieuT && G.t > 100 && G.st === 'calm' && !bouL().length && G.gold > bouC() + 30 && !G.tu && !G.pp) { G.lieuT = 1; note({ ic: R.l.ic, t: `${R.l.n} : touche une terre explorée pour en poser. ${R.l.t}` }); }
  for (const p of bouL()) lieuPas(p, d);
  for (const A of G.armies) { const s = A.ss; if (!s) continue; if (A.tg !== s.a) { A.ss = null; continue; } const N = NODES[s.a]; if (A.n === s.a && Math.hypot(A.x - N.x, A.z - N.z) < 2.5 && !A.fight) { A.ss = null; plonge(A, s.b); A.tg = s.tg; A.o = s.o; A.ent = 0; } }
}
// ce que fait le lieu, tout seul
function lieuPas(p, d) {
  const g = G.god; if (g === 'hel') return each(1, p.x, p.z, 17, u => { if (!u.civ) u.sl = Math.max(u.sl || 0, 1.2); }); if (g === 'hades') return; p.w = (p.w || 0) + d;
  if (g === 'zeus') { if (p.w < 4) return; const e = nearest(1, p.x, p.z, 20); if (!e || e.civ) return; p.w = 0; hurt(e, (22 + 7 * basN()) * godP(), 0, 0, 3); eclairDe(e.x, e.z); each(1, e.x, e.z, 3, u => { if (u !== e && !u.civ) hurt(u, 9 * godP(), 0, 0, 1); }); }
  else if (g === 'odin') { G.gold += 10 / 60 * d; if (p.w > 2) { p.w = 0; devoile(p.x, p.z, 38); } }
  else if (g === 'hera') { if (p.w < 12) return; p.w = 0; const V = new Set(); for (const c of G.cities) if (c.o === 2 && c.p && Math.hypot(c.x - p.x, c.z - p.z) < 60) V.add(c.p); for (const k of V) { const P = G.ppl[k]; if (P && !P.war && P.r < 65) rel(k, 1); } }
  else if (g === 'freyja') { let A = null; for (const a of G.armies) if (Math.hypot(a.x - p.x, a.z - p.z) < 20) { A = a; const i = G.armies.indexOf(a); for (const u of armyU(i)) u.hp = Math.min(u.mx, u.hp + u.mx * .02 * d); } if (p.w < 12 || !A) return; p.w = 0; if (!A.fight && !A.sg && (G.tom || 0) > (G.tor || 0) && (G.sols || 0) < solCap()) { G.tor = (G.tor || 0) + 1; const u = spawnU('sol', 0, p.x + R() * 3 - 1.5, p.z + 2); u.ar = G.armies.indexOf(A); u.em = .5; ring(p.x, p.z, 5, GODS.freyja.col); pop(p.x, 5, p.z, '+1', 26, 'sol', '#8dffb0'); } }
}
function eclairDe(x, z) { ring(x, z, 4, '#ffe27a'); burst(x, 1.2, z, '#fff3b0', 10, 8); ex(x, z, .7, 'bolt'); if (vis(x, z)) tone(90, .25, 'sawtooth', .08, 40); }
/* ---------- POSER LE LIEU ---------- */
const bouNon = n => { const q = NODES[n]; return !known(q.x, q.z) || isle(q.x, q.z) < .15 || trBarre(q.x, q.z) ? 'Pas la place' : bouL().length >= bouM() ? 'Royaume trop petit' : [...(bas2(G.god) ? gates() : bouL()), ...G.cities].some(g => Math.hypot(g.x - q.x, g.z - q.z) < 14) ? 'Trop près' : ''; };
function bouche(n) { const co = bouC(), q = NODES[n], L = rym().l; if (bouNon(n) || !payer(co)) return bad(); let x = q.x, z = q.z; const o = { k: L.k, x, z }, C = GODS[G.god].col; G.posts.push(o); postMesh(o); degage([[x - 3, z], [x + 3, z], [x, z + 3]]); ex(x, z, 2, GODS[G.god].fx); ring(x, z, 9, C); boom(.6); G.shake = .5; banner(L.n, L.t, L.ic); sfx('discover', .7); G.lieuT = 1; if (G.god === 'odin') devoile(x, z, 38); save(); }
function plonge(A, n) {
  const i = G.armies.indexOf(A), N = NODES[n], L = armyU(i), C = GODS[G.god].col, K = GODS[G.god].fx; ex(A.x, A.z, 1.6, K); ring(A.x, A.z, 8, C); A.n = A.tg = n; A.x = N.x; A.z = N.z; A.px = A.x; A.pz = A.z; let k = 0; for (const u of L) { u.in = 0; const a = k++ * 2.4, r = .8 + Math.sqrt(k) * .8; u.x = N.x + Math.cos(a) * r; u.z = N.z + Math.sin(a) * r; u.tg = null; u.em = Math.min(1.2, k * .05); } ex(N.x, N.z, 1.6, K); ring(N.x, N.z, 8, C); sonDieu(.6); toast(`${heroOf(A)} ressort : ${rym().l.n}`);
}
// le plus court des deux chemins : par la terre, ou par en dessous
function parBas(A, n) {
  if (!G || !bas2(G.god) || !G.th || TUT || G.demo) return null; const P = gates().map(g => near(g.x, g.z)); if (P.length < 2) return null; const d = dst(A.n, n); if (d < 30) return null; let a = -1, b = -1, da = 1e9, db = 1e9;
  for (const p of P) { const q = dst(A.n, p); if (q < da) { da = q; a = p; } } for (const p of P) { if (p === a) continue; const q = dst(p, n); if (q < db) { db = q; b = p; } } return b >= 0 && da + db + 6 < d * .75 ? { a, b, d: da + db + 6, r: (da + db + 6) / d } : null;
}
{ const f = eta; eta = (A, n) => { const v = f(A, n), q = A && A.x !== undefined && !A.ss && parBas(A, n); return q ? v * q.r : v; }; }
{ const f = order; order = (o, n) => { const A = cur(); if (A) A.ss = null; f(o, n); if (!A || A.tg === A.n || A.sg) return; const q = parBas(A, A.tg); if (!q || q.a === A.tg) return; A.ss = { a: q.a, b: q.b, tg: A.tg, o: A.o }; A.tg = q.a; toast(`${heroOf(A)} passe par le monde des morts`); }; }
{ const f = mnHtml; mnHtml = () => { const h = f(); if (!h || mnO[0] !== 'n' || !G.th || TUT) return h; const n = +mnO.slice(1), q = NODES[n]; if (!known(q.x, q.z)) return h; const non = bouNon(n), co = bouC(); return h + mnRow(mnB('bou', rym().l.ic, rym().l.n, non ? `<i class="ro">${non}</i>` : chp('coin', co, G.gold < co ? 'k-ro' : 'k-or'), { no: non || G.gold < co })); }; }
{ const f = $('mini').onclick; $('mini').onclick = e => { const b = e.target.closest('[data-m="bou"]'); if (!b || !G || !mnO) return f(e); if (b.classList.contains('no')) return bad(); const n = +mnO.slice(1); mnFin(); bouche(n); }; }
// leur nom, au-dessus
{ const f = stratLab; stratLab = rd => { f(rd); if (!G || G.demo || !G.th) return; for (const p of bouL()) { if (!p.l || !p.l.isConnected) p.l = mkLabel('sp', rym().l.n); if (cam.d < 120 || ctOn()) place(p.l, p.x, 7, p.z); else p.l.style.visibility = 'hidden'; } }; }

// Ce que coûte un royaume, et celui qui s'étend sous les autres : le monde des morts, ses bouches et ses chemins.
/* ---------- L'ENTRETIEN ET LES LIENS ---------- */
// les morts d'Hadès ne mangent pas ; les autres, si
const ENTRG = { hades: 0, hel: 1.2, odin: 1.8, freyja: 2, zeus: 2.4, hera: 2.2 }, nCit = () => G.cities.reduce((n, c) => n + (c.o === 0 ? 1 : 0), 0);
function entT() { if (!G || G.demo || TUT || !G.th) return 0; return Math.max(0, (G.sols || 0) - 6 - 2 * nCit()) * (ENTRG[G.god] ?? 2); }
// un marché vit de ses routes : chaque ville à toi et chaque peuple qui commerce le remplit
function lienM(c) { if (!G || !G.ppl) return 1; let n = 0; for (const k in G.ppl) if (G.ppl[k].trade || G.ppl[k].ally) n++; return 1 + .12 * Math.min(6, Math.max(0, nCit() - 1)) + .2 * Math.min(4, n); }
const autK = () => Math.min(1.2, .2 * G.cities.reduce((s, c) => s + dv(c, 2), 0));
// plus l'empire est grand, plus il en reste en chemin ; à la surface, Hadès n'est pas chez lui
{ const f = incOf; incOf = c => { const v = f(c); if (!G.th || G.demo || TUT || c.o !== 0) return v; const n = nCit(); return v / (1 + (G.god === 'hades' ? .09 : .045) * Math.max(0, n - 2)); }; }
{ const f = step; step = dt => { f(dt); if (!G || G.over || !G.th || G.demo) return; const e = entT() / 60 * dt; if (e) G.gold = Math.max(0, G.gold - e); if (basN()) G.gold += basN() * 6 / 60 * dt; basPas(dt); }; }
/* ---------- LE ROYAUME D'EN BAS ---------- */
const basS = n => 35 * n * (n + 1) / 2; function basN() { if (!G || G.god !== 'hades' || !G.th || G.demo || TUT) return 0; let n = 0; while (n < 10 && G.kills >= basS(n + 1)) n++; return n; }
const bouL = () => G.posts.filter(p => p.k === 2), bouM = () => 1 + Math.floor((basN() + 1) / 2), bouC = () => Math.round(60 * Math.pow(1.5, bouL().length) / 5) * 5;
const basH = () => { const n = basN(), a = basS(n), b = basS(n + 1); return `<div class="sgb">${sgJ('gate', `Realm of the dead ${n}`, (G.kills - a) / (b - a), `${Math.max(0, b - G.kills)} ${ic('skull', 17)}`, '#5cf0a8')}</div><div class="vch" style="grid-template-columns:repeat(3,1fr)"><b>${ic('sol', 24)}+${n * 2}</b><b>${ic('soul', 24)}+${n * 6}/min</b><b>${ic('gate', 24)}${bouL().length}/${bouM()}</b></div>`; };
{ const f = citySheet; citySheet = c => { const h = f(c); if (c.i || G.god !== 'hades' || !G.th || TUT || vTab !== 'v') return h; const i = h.indexOf('<div class="chs"'); return i < 0 ? h : h.slice(0, i) + basH() + h.slice(i); }; }
let basV = null, basG = null, basT = 0; function basPas(dt) {
  if (G.god !== 'hades' || (basT += dt) < .5) return; basT = 0; const n = basN(); if (basG !== G) { basG = G; basV = n; } if (n > basV) { basV = n; note({ ic: 'gate', t: `The realm of the dead grows: +2 soldiers, +6 souls/min`, f: () => pick('city', G.cities[0]) }); }
  for (const A of G.armies) { const s = A.ss; if (!s) continue; if (A.tg !== s.a) { A.ss = null; continue; } const N = NODES[s.a]; if (A.n === s.a && Math.hypot(A.x - N.x, A.z - N.z) < 2.5 && !A.fight) { A.ss = null; plonge(A, s.b); A.tg = s.tg; A.o = s.o; A.ent = 0; } }
}
/* ---------- LES BOUCHES DES ENFERS ---------- */
const bouNon = n => { const q = NODES[n]; return !known(q.x, q.z) || isle(q.x, q.z) < .15 || trBarre(q.x, q.z) ? "No room" : bouL().length >= bouM() ? "Realm too small" : [...gates(), ...G.cities].some(g => Math.hypot(g.x - q.x, g.z - q.z) < 14) ? "Too close" : ''; };
function bouche(n) { const co = bouC(), q = NODES[n]; if (bouNon(n) || !payer(co)) return bad(); let x = q.x, z = q.z; const o = { k: 2, x, z }; G.posts.push(o); postMesh(o); degage([[x - 3, z], [x + 3, z], [x, z + 3]]); ex(x, z, 2, 'soul'); ring(x, z, 9, '#5cf0a8'); boom(.6); G.shake = .5; banner("Mouth of the Underworld", "Your armies travel below", 'gate'); sfx('discover', .7); save(); }
function plonge(A, n) {
  const i = G.armies.indexOf(A), N = NODES[n], L = armyU(i); ex(A.x, A.z, 1.6, 'soul'); ring(A.x, A.z, 8, '#5cf0a8'); A.n = A.tg = n; A.x = N.x; A.z = N.z; A.px = A.x; A.pz = A.z; let k = 0; for (const u of L) { u.in = 0; const a = k++ * 2.4, r = .8 + Math.sqrt(k) * .8; u.x = N.x + Math.cos(a) * r; u.z = N.z + Math.sin(a) * r; u.tg = null; u.em = Math.min(1.2, k * .05); } ex(N.x, N.z, 1.6, 'soul'); ring(N.x, N.z, 8, '#5cf0a8'); sonDieu(.6); toast(`${heroOf(A)} comes out of a mouth of the Underworld`);
}
// le plus court des deux chemins : par la terre, ou par en dessous
function parBas(A, n) {
  if (!G || G.god !== 'hades' || !G.th || TUT || G.demo) return null; const P = gates().map(g => near(g.x, g.z)); if (P.length < 2) return null; const d = dst(A.n, n); if (d < 30) return null; let a = -1, b = -1, da = 1e9, db = 1e9;
  for (const p of P) { const q = dst(A.n, p); if (q < da) { da = q; a = p; } } for (const p of P) { if (p === a) continue; const q = dst(p, n); if (q < db) { db = q; b = p; } } return b >= 0 && da + db + 6 < d * .75 ? { a, b, d: da + db + 6, r: (da + db + 6) / d } : null;
}
{ const f = eta; eta = (A, n) => { const v = f(A, n), q = A && A.x !== undefined && !A.ss && parBas(A, n); return q ? v * q.r : v; }; }
{ const f = order; order = (o, n) => { const A = cur(); if (A) A.ss = null; f(o, n); if (!A || A.tg === A.n || A.sg) return; const q = parBas(A, A.tg); if (!q || q.a === A.tg) return; A.ss = { a: q.a, b: q.b, tg: A.tg, o: A.o }; A.tg = q.a; toast(`${heroOf(A)} goes through the world of the dead`); }; }
{ const f = mnHtml; mnHtml = () => { const h = f(); if (!h || mnO[0] !== 'n' || G.god !== 'hades' || !G.th || TUT) return h; const n = +mnO.slice(1), q = NODES[n]; if (!known(q.x, q.z)) return h; const non = bouNon(n), co = bouC(); return h + mnRow(mnB('bou', 'gate', "Mouth of the Underworld", non ? `<i class="ro">${non}</i>` : chp('coin', co, G.gold < co ? 'k-ro' : 'k-or'), { no: non || G.gold < co })); }; }
{ const f = $('mini').onclick; $('mini').onclick = e => { const b = e.target.closest('[data-m="bou"]'); if (!b || !G || !mnO) return f(e); if (b.classList.contains('no')) return bad(); const n = +mnO.slice(1); mnFin(); bouche(n); }; }
// leur nom, au-dessus
{ const f = stratLab; stratLab = rd => { f(rd); if (!G || G.demo || !G.th || G.god !== 'hades') return; for (const p of bouL()) { if (!p.l || !p.l.isConnected) p.l = mkLabel('sp', "Mouth of the Underworld"); if (cam.d < 120 || ctOn()) place(p.l, p.x, 7, p.z); else p.l.style.visibility = 'hidden'; } }; }

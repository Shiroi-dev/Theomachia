// Aller où l'on veut : toucher la terre montre ce qu'elle est, combien de temps il faut, et ce qu'on peut y bâtir. Et chaque cité nouvelle trace sa route.
/* ---------- QUELLE TERRE ---------- */
const PAYS = { route: ['pas', 'Route'], plaine: ['compass', 'Plaine'], foret: ['tree', 'Forêt'], neige: ['fimb', 'Neige'], haut: ['pick', 'Collines'] };
const estForet = (x, z) => KV > 1 && foret(x, z) > .5, paysK = (x, z) => roadDist(x, z) < 3.2 ? 'route' : estForet(x, z) ? 'foret' : MAP.W && MAP.W.thm && RGS.some(o => x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1 && dLig(o, x, z)[0] < o.w * 1.45) ? 'haut' : MAP.W && MAP.W.snow(x / WS, z / WS) > .5 ? 'neige' : 'plaine';
// où fonder : sur tes terres, loin des autres villes, avec de la place
const terreOk = n => { const q = NODES[n]; return !!(G && (G.th || G.tu && ppS && ppS.fo) && !TUT && q && n >= NC + SPOTS.length && known(q.x, q.z) && terreA(n) && G.cities.every(c => hypN(n, c) > ESPV()) && batL().every(b => hypN(b.tg, q) > ESPV()) && SPOTS.every(p => hypN(n, p) > 11) && PADS.every(p => hypN(n, p) > 5) && MTS.every(m => Math.hypot(m.x - q.x, m.z - q.z) > m.r + 6) && !G.camps.some(c => hypN(n, c) < 12)); };
// et pourquoi pas ici
const terreNon = n => { const q = NODES[n]; if (!G || !G.th || TUT || !q || !known(q.x, q.z)) return ''; if (G.cities.some(c => hypN(n, c) <= ESPV()) || batL().some(b => hypN(b.tg, q) <= ESPV())) return 'Trop près'; if (!terreA(n)) return 'Hors de tes terres'; return 'Pas la place'; };
/* ---------- LE PETIT MENU D'UN COIN DE TERRE ---------- */
let payZ = null, payV = 0, payT = 0, payF = 0; const payOn = () => !!(G && trK && !TUT && !G.pp && !G.demo && !G.found && !G.pause && !G.over && !cine && !scn && $('dip').hidden && !DU.on);
function payOuv(x, y) {
  const g = ground(x, y); if (!g || Math.abs(g[0]) > 62 * WS || Math.abs(g[1]) > 62 * WS) return; const kn = known(...g);
  if (kn && roadDist(...g) > 3 && trBarre(...g)) { payZ = { x: g[0], z: g[1], eau: isle(...g) < .15 }; mnOuv('z'); } else mnOuv('n' + epingle(...g)); payF = performance.now() + 9000;
}
{ const f = mnHtml; mnHtml = () => {
  if (mnO[0] === 'z') return mnTete(ic(payZ.eau ? 'drain' : 'pick', 40), payZ.eau ? 'Eau' : 'Montagne', '<i style="color:#ff8a70">Infranchissable</i>');
  if (mnO[0] !== 'n') return f(); const n = +mnO.slice(1), q = NODES[n]; if (!known(q.x, q.z)) return mnTete(ic('eye', 40), 'Terre inconnue', '') + mnRow(mnEnv(n)); const k = paysK(q.x, q.z), P = PAYS[k], v = k === 'route' ? 100 : Math.round(100 / (terK(q.x, q.z) || 1.5)), ok = terreOk(n), nn = ok ? '' : terreNon(n), co = batCout();
  return mnTete(ic(P[0], 40), P[1], `<i class="${v > 90 ? 've' : v < 60 ? 'ro' : ''}">${ic('pas', 18)}${v} %</i>` + (k === 'foret' ? `<i class="ve">${ic('peur', 18)}Embuscade</i>` : '')) + mnRow(mnEnv(n), ok ? mnB('bat', 'wall', 'Fonder', chp('coin', co, G.gold < co ? 'k-ro' : 'k-or'), { no: G.gold < co }) : nn && k !== 'route' ? mnB('nop', 'wall', 'Fonder', `<i class="ro">${nn}</i>`, { no: 1 }) : '');
}; }
{ const f = tap; tap = (x, y) => {
  if (!payOn() || G.arm >= 0) return f(x, y); const t = performance.now(), ct = mnCt();
  if (ct) { if (mnSous(x, y)) { payT = 0; return f(x, y); } if (t - payT < 380) { payT = 0; mnFin(); const g = ground(x, y); return g && va(cl(g[0], -58 * WS, 58 * WS), cl(g[1], -58 * WS, 58 * WS), 58); } payT = t; if (mnO) return mnFin(); return payOuv(x, y); }
  if (mnO) { mnFin(); payT = t; } const s = sheetC; payV = 0; f(x, y); if (payV && !s && !sheetC && t - payT > 300) payOuv(x, y);
}; }
{ const f = ui; ui = rd => { f(rd); if (mnO && (mnO[0] === 'n' || mnO[0] === 'z') && performance.now() > payF) mnFin(); }; }
/* ---------- UNE CITÉ NOUVELLE TRACE SA ROUTE ---------- */
function tracerRoute(n) {
  const T = arbre_(n); let r = -1, m = 1e9; for (let i = 0; i < NODES.length; i++) if (NODES[i].k === 1 && (i < NC || i >= NC + SPOTS.length) && T.D[i] < m) { m = T.D[i]; r = i; } if (r < 0) return;
  const L = lisse(chemin(n, r), 6), P = [L[0]]; for (const p of L) { const q = P[P.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) >= 2.4) P.push(p); } const e = L[L.length - 1]; if (Math.hypot(P[P.length - 1][0] - e[0], P[P.length - 1][1] - e[1]) < 1.6 && P.length > 1) P.pop(); P.push(e);
  const x = [n, r, P.map(p => [+p[0].toFixed(1), +p[1].toFixed(1)])]; G.ext.push(x); routeB(x); neuf_(); const X = P.map(p => p[0]), Z = P.map(p => p[1]); degage(P); sculpt([Math.min(...X) - 20, Math.max(...X) + 20, Math.min(...Z) - 20, Math.max(...Z) + 20]); layRoad(RPTS[RPTS.length - 1], RPTS.length - 1); if (ctM && ctM.img) ctRoutes(); ren.shadowMap.needsUpdate = true; if (omb) omb.t = 0;
}
// ce qui pousse sur le tracé s'en va
function degage(P) { for (const t of tiles) { if (!P.some(p => Math.hypot(p[0] - t.x, p[1] - t.z) < t.r + 9)) continue; for (let i = 0; i < t.rr.length; i++) { const x = t.M[i * 16 + 12], z = t.M[i * 16 + 14], r = t.small ? 3.4 : 5.4; if (P.some(p => Math.hypot(p[0] - x, p[1] - z) < r) || Math.hypot(P[0][0] - x, P[0][1] - z) < 9) for (let j = 0; j < 11; j++) t.M[i * 16 + j] = 0; } } tsK = 0; }
{ const f = found; found = n => { if (NODES[n].k !== 1) tracerRoute(n); f(n); }; }
/* ---------- CHEZ SOI, ON VA PLUS VITE ; EN SORTANT DU BOIS, ON FRAPPE LE PREMIER ---------- */
const RTER = 60, surMesTerres = (x, z) => KV > 1 && G.cities.some(c => c.o === 0 && Math.abs(c.x - x) < RTER && Math.hypot(c.x - x, c.z - z) < RTER);
{ const f = thStep; let t = 0; thStep = dt => { f(dt); if (!trK || G.pause || TUT || DL2 || (t += dt) < .4) return; const d = t; t = 0;
  for (const A of [...G.armies, ...(G.expe || [])]) { A.vk = surMesTerres(A.x, A.z) ? 1.2 : 1; if (estForet(A.x, A.z) && roadDist(A.x, A.z) > 4) A.bois = G.t; let L = []; each(1, A.x, A.z, 9, e => L.push(e)); if (L.length > 2 && G.t - (A.bois ?? -99) < 7 && !(A.emb > G.t)) { A.emb = G.t + 45; for (const e of L) { e.sl = Math.max(e.sl || 0, 2.6); hurt(e, e.mx * (e.k === 'boss' ? .04 : .2)); } ring(A.x, A.z, 11, '#8dffb0'); pop(A.x, 6, A.z, 'Embuscade', 26, 'peur', '#8dffb0'); sfx('good', .5); buzz(20); } else if (L.length > 2) A.emb = Math.max(A.emb || 0, G.t + 8); } }; }
// une fois, sans rien bloquer : on le dit
{ const f = ui; let t = 0; ui = rd => { f(rd); if (!payOn() || !G.th || store.get('pay60') || sheetC || G.st !== 'calm' || G.t < 45 || (t += rd) < 3) return; store.set('pay60', 1); note({ ic: 'pas', t: 'Touche la terre : ton armée va où tu veux, et tu peux y fonder une cité' }); }; }

// Le voyage : embuscades qui sortent du décor, trouvailles et rencontres entre deux villes.
const EMB = { g: ['Brigands des collines', 'Morts sans repos', 'Harpies affamées'], n: ['Pillards des bois', 'Draugrs égarés', 'Loups d\'hiver'] };
const TROUV = [['coin', 'Un chariot renversé, encore plein', () => { G.gold += 35 + G.wave * 4; }], ['skull', 'Un vieux champ de bataille, plein de choses à prendre', () => { if (G.god === 'hel') G.seats += 2; else G.souls += 18; }], ['shield', 'Trois déserteurs demandent à servir', () => { const k = G.voyA; for (let i = 0; i < 3; i++) { const A = G.armies[k], u = spawnU('sol', 0, A.x + R() * 4 - 2, A.z + R() * 4 - 2); u.ar = k; u.em = .4 + i * .2; } }], ['compass', 'Une borne gravée montre le chemin', () => { const A = G.armies[G.voyA]; devoile(A.x, A.z, 22 * WS); }], ['anvil', 'Une forge abandonnée, le feu couve encore', () => { G.up.atk++; }]];
// un point de la route, un peu plus loin devant l'armée
function devant(A, d) { let n = A.n, l = 0; for (let i = 0; i < 40 && n !== A.tg; i++) { const m = NX[n][A.tg]; l += Math.hypot(NODES[m].x - NODES[n].x, NODES[m].z - NODES[n].z); n = m; if (l >= d) break; } return l >= d * .6 ? n : -1; }
const libre = n => n >= 0 && G.cities.every(c => Math.hypot(c.x - NODES[n].x, c.z - NODES[n].z) > 11) && G.camps.every(c => Math.hypot(c.x - NODES[n].x, c.z - NODES[n].z) > 13);
function embuscade(A, i) {
  const n = devant(A, 11); if (!libre(n) || G.U.length > 460) return 0; const p = NODES[n], f = Math.max(14, armyF(i)) * (.22 + R() * .22), one = specF({ small: 1 }), c = cl(Math.round(f / Math.max(1, one)), 4, 22), s = R() < .4 ? { fast: Math.ceil(c * .6), small: Math.floor(c * .4) } : { small: c }, L = EMB[panAt(p.x, p.z) === 'g' ? 'g' : 'n'];
  const o = { gd: 9000 + (G.ebn = (G.ebn || 0) + 1), x: p.x, z: p.z, n, l: 1, k: 'bri', s: {}, nm: un(...L), up: 1, amb: 1 }; G.camps.push(o); let j = 0; for (const k in s) for (let q = 0; q < s[k]; q++, j++) { const a = R() * 6.28, r = 4 + R() * 4, u = spawnU(k, 1, p.x + Math.cos(a) * r, p.z + Math.sin(a) * r); u.gd = o.gd; u.em = .2 + j * .05; smoke(u.x, .4, u.z, 1.5, '#4d5a34', 1); }
  if (vis(p.x, p.z)) { burst(p.x, 1, p.z, '#6f7f42', 18, 8); sfx4('rale1', .6 * hear(p.x, p.z), .8, p.x, p.z); } note({ ic: 'skull', big: 1, t: `Embuscade ! ${o.nm} contre ${heroOf(A)}`, f: () => look(p.x, p.z, 34) }); return 1;
}
function trouvaille(A, i) { G.voyA = i; const t = un(...TROUV); popAt(A.x, 3, A.z); t[2](); ring(A.x, A.z, 5, '#ffd35c'); sfx4('carte', .4 * hear(A.x, A.z)); note({ ic: t[0], t: `${heroOf(A)} : ${t[1].toLowerCase()}`, f: () => look(A.x, A.z, 34) }); return 1; }
function rencontre(A) { const n = devant(A, 16); if (!libre(n) || G.mev.length > 5) return 0; const k = un('refug', 'caravan', 'caravan', 'bard', 'refug', ...(pplK().some(p => !G.ppl[p].war) ? ['pilg'] : [])), E = EVS[k], e = { k, n, tg: n, x: NODES[n].x, z: NODES[n].z, t: 70, f: 0 }; if (k === 'pilg') e.p = rnd(pplK().filter(p => !G.ppl[p].war)); G.mev.push(e); return 1; }
// une tour ne vise que ceux qui viennent se battre : un gardien chez lui, dans sa cour, n'est pas une cible d'entraînement
const cibleT = (x, z, r) => { let b = null, m = 1e9; each(1, x, z, r, (u, d) => { if (d < m && (u.gd < 0 || u.tg && u.tg.hp > 0)) { m = d; b = u; } }); return b; };
/* ---------- LE DÉCOR DES ROUTES : cours, prairies, vieux éboulis, et les cours fermées des monstres ---------- */
function haltes(plaza) {
  const O = { tc: [], fl: [], rk: [], st: [] }; if (!((MAP.map.v || 0) > 2)) return O;
  const pose = (k, x, z, sc, a) => { const m = stat(k, sc); m.position.set(x, -.12, z); m.rotation.y = a; scene.add(m); };
  for (const o of MAP.A) { const e = NODES[NODES[o.n].l[0]], en = Math.atan2(e.z - o.z, e.x - o.x), g = panAt(o.x, o.z) === 'g'; plaza(o.x, o.z, 8); for (let i = 0; i < 22; i++) { const a = en + .42 + i / 21 * (6.283 - .84), r = 9 + (i % 2) * .5; O.st.push({ x: o.x + Math.cos(a) * r, z: o.z + Math.sin(a) * r, a: rr() * 6, rx: rr() * .3, s: 3 + rr() * 2.2 }); if (i % 5 === 2) O.rk.push({ x: o.x + Math.cos(a) * 11.5, y: 0, z: o.z + Math.sin(a) * 11.5, a: rr() * 6, s: .9 + rr() * .7 }); }
    for (const s of [-1, 1]) O.tc.push([o.x + Math.cos(en + s * .36) * 9, o.z + Math.sin(en + s * .36) * 9], [o.x + Math.cos(en + s * 2.2) * 6.5, o.z + Math.sin(en + s * 2.2) * 6.5]); pose(g ? 'ruin' : 'stones', o.x + Math.cos(en + 3.14) * 7.6, o.z + Math.sin(en + 3.14) * 7.6, 1.15, -en); }
  const H = []; midNodes().forEach(i => { const n = NODES[i]; if (n.l.length !== 2 || G.cities.some(c => Math.hypot(c.x - n.x, c.z - n.z) < 17) || SPOTS.some(c => Math.hypot(c.x - n.x, c.z - n.z) < 15) || MAP.A.some(c => Math.hypot(c.x - n.x, c.z - n.z) < 16) || H.some(c => Math.hypot(c.x - n.x, c.z - n.z) < 26) || onWay(n.x, n.z, 7)) return; H.push(n); });
  H.slice(0, OPT.eco ? 9 : 18).forEach((n, k) => { const m = NODES[n.l[0]], a = Math.atan2(m.z - n.z, m.x - n.x) + 1.57, s = k % 2 ? 1 : -1, x = n.x + Math.cos(a) * 7.4 * s, z = n.z + Math.sin(a) * 7.4 * s, g = panAt(n.x, n.z) === 'g', t = k % 3;
    if (t === 0) { plaza(n.x, n.z, 6.2); if (isle(x, z) > .3 && segDist(x, z) > 5) pose(g ? 'ruin' : 'stones', x, z, .8, a); for (const q of [.8, 2.35, 3.95, 5.5]) O.tc.push([n.x + Math.cos(a + q - 1.57) * 5.6, n.z + Math.sin(a + q - 1.57) * 5.6]); }
    else if (t === 1) for (let i = 0; i < 70; i++) { const q = rr() * 6.283, r = 3.9 + rr() * 9, X = n.x + Math.cos(q) * r, Z = n.z + Math.sin(q) * r; if (segDist(X, Z) > 2.6 && isle(X, Z) > .2) O.fl.push([X, Z]); }
    else for (let i = 0; i < 12; i++) { const r = 3.6 + rr() * 5.5, q = a + (rr() - .5) * 1.5 + (s < 0 ? 3.14 : 0), X = n.x + Math.cos(q) * r, Z = n.z + Math.sin(q) * r; if (segDist(X, Z) < 2.5) continue; (i % 3 ? O.st : O.rk).push({ x: X, y: 0, z: Z, a: rr() * 6, s: i % 3 ? 2 + rr() * 2.5 : .5 + rr() * .5 }); } });
  return O;
}
// un éboulement coupe la route quelques secondes, le temps de dégager
function eboulis(A) { const n = devant(A, 9); if (!libre(n)) return 0; const p = NODES[n]; for (let i = 0; i < 7; i++) G.q.push({ t: i * .13, f: () => { const x = p.x + R() * 6 - 3, z = p.z + R() * 6 - 3; debris(x, z, 5, 7, 0); smoke(x, .5, z, 2.4, '#8a7a5c', 1.6); } }); G.shake = Math.max(G.shake, vis(p.x, p.z) ? .35 : 0); sfx2('boulder', hear(p.x, p.z) * .8, .8, p.x, p.z); A.blk = 5; note({ ic: 'pick', t: `Éboulement devant ${heroOf(A)}, ses hommes dégagent la route`, f: () => look(p.x, p.z, 34) }); return 1; }
function voyStep(dt) {
  if (G.demo || TUT || G.ascT > 0) return; G.armies.forEach((A, i) => {
    const m = A.vx0 === undefined ? 0 : Math.hypot(A.x - A.vx0, A.z - A.vz0); A.vx0 = A.x; A.vz0 = A.z; if (A.n === A.tg || A.o === 'back' || A.fight || m > 12) return; A.voy = (A.voy ?? 26 + R() * 14) - m; if (A.voy > 0) return;
    const r = R(), ok = G.st !== 'calm' || r < .46 ? embuscade(A, i) : r < .66 ? trouvaille(A, i) : r < .76 ? eboulis(A) : rencontre(A); A.voy = ok ? 34 + R() * 34 : 8;
  });
}

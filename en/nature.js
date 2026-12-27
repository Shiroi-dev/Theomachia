// La nature n'est pas un décor : on rase une montagne, on assèche un bras de fleuve, on couche une forêt. Ça rapporte, et tout le monde ne le prend pas bien.
/* ---------- CE QU'ON PEUT CHANGER ---------- */
const NATK = {
  bois: { ic: 'tree', n: "Forest", v: "Clear", c: 30, g: 110, t: "The timber goes to the city. The land is freed: you march faster there, and you can build.", u: ['compass', "Free land"], d: "A forest has just fallen" },
  gue: { ic: 'drain', n: "River", v: "Drain", c: 80, g: 0, t: "This arm of the river runs dry. Your armies cross on foot, with no bridge to look for.", u: ['pas', "A crossing"], d: "A river has stopped flowing" },
  mt: { ic: 'pick', n: "Mountain", v: "Raze", c: 150, g: 150, t: "The mountain falls and crushes everything at its feet. A road opens in its place.", u: ['pas', "A road"], d: "A mountain is gone" },
  lake: { ic: 'drain', n: "Marsh", v: "Drain", c: 150, g: 150, t: "The marsh boils. A road rises from the mud.", u: ['pas', "A road"], d: "A marsh has vanished" },
  rift: { ic: 'rainbow', n: "Rift", v: "Throw a bridge", c: 150, g: 150, t: "A rainbow spans the rift. It can be crossed at last.", u: ['pas', "A road"], d: "A bridge of light has been thrown" }
};
// qui aime, qui déteste. Les dieux d'abord, les héros ensuite
const NATG = {
  bois: [['ares', 'hel', 'loki', 'ulysse', 'heracles', 'ajax'], ['freyja', 'hera', 'odin', 'skadi', 'circe', 'hogni']],
  gue: [['ares', 'hades', 'heracles', 'starkad'], ['poseidon', 'freyja', 'circe', 'ulysse']],
  lake: [['ares', 'hades', 'heracles', 'starkad'], ['poseidon', 'freyja', 'circe', 'medee']],
  mt: [['thor', 'hades', 'ares', 'loki', 'sigurd', 'heracles'], ['zeus', 'odin', 'skadi', 'jason']],
  rift: [['zeus', 'hera', 'odin', 'freyja', 'brynhild', 'hervor'], ['hel', 'hades', 'loki', 'medee']]
};
const NATM = {
  zeus: ["A bridge of light. At last, someone with taste.", "I grew up on a mountain. Touch another one and I will touch you."], hades: ["You dig. I am starting to like you.", "That rift was breathing. I could hear it from below."],
  hera: ["It is clean. It is beautiful. Go on.", "Nymphs lived in those trees. They prayed to me all night."], poseidon: ['', "That river ran to the sea. The sea is me."],
  odin: ["A second Bifröst. Mine never looked so lonely.", "My ravens slept there. They circled for three days before coming home."], hel: ["Less green. Easier to breathe.", "A road of colours, above my house. How vulgar."],
  freyja: ["How pretty. Did you make it for me?", "Everything that grew there, I had named."], thor: ["In one blow? Show me how you hold your hammer.", ''], ares: ["Nothing in the way. A true battlefield.", ''], loki: ["You break things to see what happens. We will get along.", "A bridge. And now people can talk to each other? How dull."]
};
// ce qui existe dans cette partie : b = bois, g = bras de fleuve, m = les obstacles de toujours
let NAT = [], natF = new Set(), natL2 = new Map();
function natListe() {
  NAT = []; if (!trK || !MAP.W || !MAP.W.thm) return MTS.forEach((m, i) => NAT.push({ id: 'm' + i, k: m.k || 'mt', x: m.x, z: m.z, r: m.r, nm: m.n, i })); let s = 91; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, P = trP, h = trN >> 1, loin = (x, z, d) => NAT.every(o => Math.hypot(o.x - x, o.z - z) > d);
  MTS.forEach((m, i) => NAT.push({ id: 'm' + i, k: m.k || 'mt', x: m.x, z: m.z, r: m.r, nm: m.n, i })); let n = 0; const D = WS > 5 ? 74 : 46;
  for (let k = 0; k < 9000 && n < (WS > 5 ? 34 : 12); k++) { const i = r() * trN | 0, j = r() * trN | 0, x = (i - h) * P, z = (j - h) * P; if (!trK[j * trN + i] || foret(x, z) < .62) continue; const d = roadDist(x, z); if (d < 11 || CPOS.some(c => Math.hypot(c[0] - x, c[1] - z) < 24) || SPOTS.some(p => Math.hypot(p.x - x, p.z - z) < 20) || !loin(x, z, D)) continue; NAT.push({ id: 'b' + n++, k: 'bois', x, z, r: 17 }); }
  n = 0; for (const q of RIVS) { let l = 0; for (let i = 2; i < q.L.length - 2; i++) { l += Math.hypot(q.L[i][0] - q.L[i - 1][0], q.L[i][1] - q.L[i - 1][1]); const [x, z] = q.L[i], a = q.L[i - 1], b = q.L[i + 1], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx2 = -(b[1] - a[1]) / m, nz = (b[0] - a[0]) / m; if (rivD(x, z) > -.2 || roadDist(x, z) < 26 || PONTS.some(p => Math.hypot(p.x - x, p.z - z) < 44) || !loin(x, z, D)) continue; let A = null, B = null; for (let d = 6; d < 26 && !(A && B); d += 2) { if (!A && terK(x + nx2 * d, z + nz * d) && !trBarre(x + nx2 * d, z + nz * d)) A = [x + nx2 * (d + 4), z + nz * (d + 4)]; if (!B && terK(x - nx2 * d, z - nz * d) && !trBarre(x - nx2 * d, z - nz * d)) B = [x - nx2 * (d + 4), z - nz * (d + 4)]; } if (A && B && !trBarre(...A) && !trBarre(...B)) NAT.push({ id: 'g' + n++, k: 'gue', x, z, r: 12, A, B }); } }
}
/* ---------- CE QUI CHANGE DANS LE MONDE ---------- */
function natPose(o) { // le terrain et les chemins ; le même code en jouant et en reprenant une partie
  if (o.k === 'bois') { DEB.push([o.x, o.z, o.r]); const h = trN >> 1, R0 = Math.ceil(o.r / trP); if (trK) { const ci = Math.round(o.x / trP) + h, cj = Math.round(o.z / trP) + h; for (let j = cj - R0; j <= cj + R0; j++) for (let i = ci - R0; i <= ci + R0; i++) if (trK[j * trN + i] && Math.hypot((i - h) * trP - o.x, (j - h) * trP - o.z) < o.r) trK[j * trN + i] = trPrix((i - h) * trP, (j - h) * trP); } NODES.forEach((q, a) => { if (q.k === 1 || q.pin || Math.hypot(q.x - o.x, q.z - o.z) >= o.r) return; const k = terK(q.x, q.z) || q.k, f = k / q.k; q.k = k; for (const e of q.e) { const b = NODES[e[0]], w = e[1] * (1 + f) / 2; e[1] = w; const x = b.e.find(x => x[0] === a); if (x) x[1] = w; } }); neuf_(); }
  if (o.k === 'gue') { const P = []; for (let i = 0; i <= 10; i++) P.push([lerp(o.A[0], o.B[0], i / 10), lerp(o.A[1], o.B[1], i / 10)]); for (const p of P) GUES.push([p[0], p[1], 11]); natGue(o); }
}
function natGue(o) { const prx = p => { let b = -1, m = 1e9; for (let i = NC + SPOTS.length; i < NODES.length; i++) { const q = NODES[i]; if (q.pin || q.k === 1) continue; const d = Math.hypot(q.x - p[0], q.z - p[1]); if (d < m) { m = d; b = i; } } return b; }, a = prx(o.A), b = prx(o.B); if (a < 0 || b < 0 || a === b) return; const w = Math.hypot(NODES[a].x - NODES[b].x, NODES[a].z - NODES[b].z) * 1.5; NODES[a].e.push([b, w]); NODES[b].e.push([a, w]); if (trK) { const n = Math.ceil(w / 3), h = trN >> 1; for (let i = 0; i <= n; i++) { const x = lerp(NODES[a].x, NODES[b].x, i / n), z = lerp(NODES[a].z, NODES[b].z, i / n), q = (Math.round(z / trP) + h) * trN + Math.round(x / trP) + h; trK[q] = trK[q] || 1.5; } } neuf_(); }
function natCharge(sv, demo) { DEB.length = 0; natF = new Set(); for (const l of natL2.values()) l.remove(); natL2.clear(); NAT = []; if (demo) return; natListe(); for (const id of sv && sv.nat || []) { const o = NAT.find(o => o.id === id); natF.add(id); if (o && o.k !== 'mt' && o.k !== 'lake' && o.k !== 'rift') natPose(o); } }
{ const f = mondeSave; mondeSave = () => ({ ...f(), nat: [...natF] }); }
const natFait = o => o.id[0] === 'm' ? G.open.includes(o.i) : natF.has(o.id), natCo = o => o.k === 'bois' || o.k === 'gue' ? NATK[o.k].c : razeCost();
function natFais(o) {
  const K = NATK[o.k], co = natCo(o); if (natFait(o) || G.souls < co) return bad(); if (o.id[0] === 'm') raze(o.i); else {
    G.souls -= co; natF.add(o.id); natPose(o); const X = [o.x - o.r - 26, o.x + o.r + 26, o.z - o.r - 26, o.z + o.r + 26]; look(o.x, o.z, 66); horn(); buzz([40, 40, 120]); G.shake = .9; boom(.7);
    if (o.k === 'bois') { let n = 0; for (const t of tiles) if (t.B.ar && Math.hypot(t.x - o.x, t.z - o.z) < o.r + t.r) for (let i = 0; i < t.rr.length; i++) { const x = t.M[i * 16 + 12], z = t.M[i * 16 + 14]; if (Math.hypot(x - o.x, z - o.z) > o.r || !t.M[i * 16 + 5]) continue; for (let j = 0; j < 11; j++) t.M[i * 16 + j] = 0; if (n++ < 26) G.q.push({ t: n * .035, f: () => { smoke(x, 1.2, z, 2.2, '#6b5a3c', .9); debris(x, z, 2, 6, 0); } }); } tsK = 0; } else for (let i = 0; i < 16; i++) G.q.push({ t: i * .05, f: () => smoke(o.x + R() * 18 - 9, .5, o.z + R() * 18 - 9, 3.6, '#a9c6d2', 2.4) });
    G.q.push({ t: .5, f: () => { sculpt(X); ren.shadowMap.needsUpdate = true; if (omb) omb.t = 0; if (K.g) { G.gold += K.g; popAt(o.x, 5, o.z); pop(o.x, 6, o.z, '+' + K.g, 34, 'coin'); } if (ctM && ctM.img) ctRoutes(); } });
  } natDit(o); const l = natL2.get(o.id); if (l) { l.remove(); natL2.delete(o.id); } Qd('raze'); save();
}
/* ---------- CE QU'ILS EN PENSENT ---------- */
const natAvis = k => { const [A, B] = NATG[k], ok = g => HEROES[g] ? G.court.includes(g) || g === hero0() : g !== G.god && renD(g) && (G.ppl['D' + g] || g === G.foe || G.eye[g] !== undefined); return [A.filter(ok), B.filter(ok)]; };
function natDit(o) {
  if (!G.th) return; const [A, B] = natAvis(o.k), va = (g, d) => { if (HEROES[g]) return loyAdd(g, d * .7, 1); if (G.ppl['D' + g]) rel('D' + g, d); else if (g !== G.foe && G.eye[g] !== undefined) eyeAdd(g, d); }; for (const g of A) va(g, 9); for (const g of B) va(g, -11);
  const c = [...G.cities].filter(c => c.o === 2 && c.p && !dieuK(c.p) && known(c.x, c.z)).sort((a, b) => Math.hypot(a.x - o.x, a.z - o.z) - Math.hypot(b.x - o.x, b.z - o.z))[0]; if (c && Math.hypot(c.x - o.x, c.z - o.z) < 120) { rel(c.p, o.k === 'gue' ? -5 : o.k === 'rift' ? 5 : -4); }
  const D = [...B.filter(g => NATM[g] && NATM[g][1]).map(g => [g, 1]), ...A.filter(g => NATM[g] && NATM[g][0]).map(g => [g, 0])].slice(0, 2); D.forEach(([g, m], i) => G.q.push({ t: 2.6 + i * 5, f: () => note({ img: ART.portrait[g], bon: !m, t: `${DEITY[g] ? DEITY[g].n : GODS[g].name}: ${NATM[g][m]}` }) })); if (!D.length) G.q.push({ t: 2.4, f: () => note({ ic: NATK[o.k].ic, t: NATK[o.k].d }) });
}
/* ---------- LE LOGO SUR LA CARTE, ET SA FICHE ---------- */
function natFiche(id) {
  const o = NAT.find(o => o.id === id); if (!o || natFait(o)) return; const K = NATK[o.k]; look(o.x, o.z + 5, 58); openSheet({ t: '~', ic: K.ic, ti: o.nm || K.n, h: () => { const [A, B] = G.th ? natAvis(o.k) : [[], []], co = natCo(o), im = (g, c, d) => `<span class="nav ${c}"><img src="${ART.portrait[g]}" alt="${HEROES[g] ? HEROES[g].n : (DEITY[g] || { n: GODS[g] && GODS[g].name }).n}"><b>${d}</b></span>`;
    return `<p>${K.t}</p><div class="vch nvc">${K.g ? `<b class="ve">${ic('coin', 24)}+${K.g}</b>` : ''}<b class="ve">${ic(K.u[0], 24)}${K.u[1]}</b></div>${A.length || B.length ? `<h3>What they think of it</h3><div class="navs">${A.map(g => im(g, 've', HEROES[g] ? '+6' : '+9')).join('')}${B.map(g => im(g, 'ro', HEROES[g] ? '−8' : '−11')).join('')}</div>` : ''}<div class="vfs">${vfT(K.ic, K.v, chp('coin', co, 'k-or'), '~nat ' + id, { on: 'hot', no: G.souls < co })}</div>`; } });
}
{ const f = royAct; royAct = (k, v) => { if (k === 'nat') { const o = NAT.find(o => o.id === v); closeSheet(); if (o) natFais(o); return 1; } return f(k, v); }; }
{ const f = openSheet; openSheet = (s, live) => { if (s && s.t === 'mt' && G && G.th && !live) return natFiche('m' + s.m); return f(s, live); }; }
{ const f = stratLab; let t = 0; stratLab = rd => { f(rd); if (!G || G.demo || TUT || G.tu || !NAT.length) return; const on = !sheetC && cam.d < 170 && ctk < .2 && !G.arm && G.arm !== 0 || G.arm < 0 && !sheetC && cam.d < 170 && ctk < .2, D = cam.d * 1.15;
  for (const o of NAT) { let l = natL2.get(o.id); const v = on && Math.abs(o.x - cam.x) < D && Math.abs(o.z - cam.z) < D && !natFait(o) && known(o.x, o.z); if (!v) { if (l) l.style.visibility = 'hidden'; continue; } if (!l || !l.isConnected) { const K = NATK[o.k]; l = mkLabel('nat', `${ic(K.ic, 26)}${K.g ? `<b>${ic('coin', 15)}+${K.g}</b>` : `<b>${ic(K.u[0], 16)}</b>`}`); l.onclick = () => { if (!G.pause && !sheetC) { sfx('open', .4); natFiche(o.id); } }; natL2.set(o.id, l); } place(l, o.x, o.k === 'mt' ? o.r + 3 : 4, o.z); } if ((t -= rd) < 0) { t = .5; for (const o of NAT) if (natFait(o)) { const l = natL2.get(o.id); if (l) { l.remove(); natL2.delete(o.id); } } } if (G.mtL) for (const e of G.mtL) if (e) e.style.visibility = 'hidden'; }; }
{ const f = ranger; ranger = () => f(); }

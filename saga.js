// Le monde des dieux : une seule carte, de l'île de Crète aux glaces de Hel. Tous les dieux y vivent en même temps.
// Même dessin que la carte de tarot (art/th_carte.webp) : toute retouche ici demande de refaire l'image.
const GEO = {
  P: [[[-46, -60], [4, -60], [10, -52], [4, -44], [1, -38], [5, -32], [-1, -25], [-7, -19], [-13, -20], [-17, -26], [-22, -24], [-30, -24], [-38, -30], [-40, -40], [-47, -50]], [[16, -60], [60, -60], [60, 10], [53, 11], [47, 6], [43, 8], [40, 3], [35, 6], [31, 13], [30, 17], [24, 20], [19, 22], [15, 26], [11, 25], [12, 31], [17, 37], [18, 43], [11, 42], [5, 41], [-3, 41], [-9, 36], [-12, 29], [-16, 21], [-23, 14], [-22, 20], [-14, 28], [-8, 35], [-10, 38], [-16, 34], [-19, 41], [-22, 34], [-30, 24], [-36, 20], [-46, 24], [-60, 26], [-60, 2], [-50, -4], [-42, -9], [-33, -12], [-31, -20], [-26, -21], [-24, -13], [-14, -11], [-4, -13], [6, -15], [13, -20], [16, -26], [22, -28], [20, -34], [17, -42], [22, -50]], [[-8, 45], [0, 43.5], [8, 44.5], [12, 49], [9, 56], [5, 53], [1, 58.5], [-4, 57], [-8, 52]], [[31, 22], [42, 17], [60, 20], [60, 50], [50, 49], [42, 52], [36, 46], [33, 38], [29, 31]]],
  I: [[22, 54, 6.5], [41, 56, 4], [24, 44, 4], [-17, 46, 4.5], [25, 33, 3.5], [-54, -49, 7.5], [-17, -15.5, 4.2], [4, -22, 3.6], [-55, -22, 7.5], [-53, -14, 6]],
  // fleuves : [largeur à la source, largeur à la mer], tracé
  R: [[[2.2, 4.6], [[-27, 1], [-19, 3], [-11, 2.5], [-4, 6], [3, 9.5], [10, 8], [17, 9.5], [24, 8], [33, 9]]],
    [[1.8, 3.8], [[-31, 13], [-35, 6], [-39, 0], [-40, -10]]],
    [[1.6, 3.4], [[6, 1], [2, -4], [5, -10], [4, -16]]],
    [[2, 4.4], [[28, -34], [33, -24], [30, -14], [35, -6], [37, 5]]],
    [[1.6, 3.6], [[-18, -55], [-10, -49], [-8, -42], [3, -40]]],
    [[1.4, 2.8], [[-5, 20], [-7, 26], [-6, 32], [-10, 37]]],
    [[1.4, 3], [[13, 14], [17, 17], [18, 23]]],
    [[1.8, 4.2], [[57, -34], [51, -22], [54, -8], [46, -1], [46, 8]]],
    [[1.4, 3], [[54, 32], [46, 35], [39, 33], [31, 35]]],
    [[1.4, 3], [[-37, 15], [-30, 18], [-23, 17]]]],
  // chaînes de montagnes : tracé, demi-largeur, hauteur
  M: [[[[-10, 12], [-1, 15], [-1, 23], [0, 29]], 3.2, 9],
    [[[6, 14], [13, 12], [24, 13]], 2.6, 8],
    [[[-42, 13], [-34, 10], [-26, 8], [-16, 9]], 3.6, 12],
    [[[3, 3], [11, -1], [19, 1], [22, 5]], 3.2, 9],
    [[[-20, -59], [-25, -47], [-27, -37], [-24, -29]], 3.8, 12],
    [[[41, 46], [49, 43], [60, 41]], 3.2, 9],
    [[[50, 14], [60, 15]], 2.6, 10],
    [[[58, -52], [56, -44], [59, -36]], 3.2, 10],
    [[[-1, 49], [2, 54]], 1.8, 6],
    [[[-54, 8], [-46, 14], [-52, 20]], 3, 8],
    [[[24, -58], [28, -50]], 2.6, 8],
    [[[-20, 24], [-14, 31]], 1.6, 6]],
  // villes : nom, x, z, à qui elle est au premier jour
  C: [['Ténare', -3, 55, 'hades'], ['Argos', 7, 49, 'ach'], ['Olympe', 5, 22, 'zeus'], ['Uppsala', -4, -33, 'odin'], ['Breiðablik', -33, -36, ''], ['Eljudnir', -34, -54, 'hel'], ['Pylos', -5, 48, 'ach'], ['Athènes', 13, 39, 'ach'], ['Delphes', 1, 36, 'ach'], ['Ithaque', -17, 46, ''], ['Dodone', -8, 23, ''], ['Abdère', 19, 18, 'thr'], ['Byzance', 27, 16, 'thr'], ['Troie', 34, 27, 'tro'], ['Samos', 35, 40, 'hera'], ['Cnossos', 22, 54, 'cre'], ['Rhodes', 41, 56, 'cre'], ['Délos', 24, 44, ''], ['Cumes', -16, 36, ''], ['Aquilée', -22, 10, ''], ['Alésia', -49, 8, ''], ['Carnuntum', -13, -1, ''], ['Porte de Fer', 6, 5, ''], ['Olbia', 31, -1, 'rus'], ['Holmgard', 35, -22, 'rus'], ['Folkvang', 55, 2, 'freyja'], ['Colchide', 56, 26, ''], ['Hedeby', -28, -14, 'dan'], ['Hleiðra', -17, -15.5, 'dan'], ['Jomsborg', -8, -9, ''], ['Truso', 11, -14, ''], ['Skara', -12, -26, 'got'], ['Visby', 4, -22, 'got'], ['Jórvík', -55, -22, ''], ['Þingvellir', -54, -49, ''], ['Nidavellir', -14, -45, 'nai'], ['Pohjola', 31, -46, 'fin'], ['Járnviðr', 50, -48, '']]
};
const THV = { hera: ['Troie', 'Rhodes'], freyja: ['Olbia', 'Holmgard'] }; // leurs vraies voisines, par la route
const SAGF = { hades: 'odin', hel: 'odin', zeus: 'odin', odin: 'zeus', hera: 'odin', freyja: 'zeus' }; let TW = 4.3;
const lisse = (P, n = 8) => { const q = [[2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]], ...P, P[P.length - 1].map((v, i) => 2 * v - P[P.length - 2][i])], o = []; for (let i = 1; i < q.length - 2; i++) for (let k = 0; k < n; k++) { const t = k / n; o.push([0, 1].map(j => { const [a, b, c, d] = [q[i - 1][j], q[i][j], q[i + 1][j], q[i + 2][j]]; return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); })); } o.push(P[P.length - 1]); return o; };
const ligneT = (P, m) => { const L = lisse(P).map(p => [p[0] * TW, p[1] * TW]); return { L, x0: Math.min(...L.map(p => p[0])) - m, x1: Math.max(...L.map(p => p[0])) + m, z0: Math.min(...L.map(p => p[1])) - m, z1: Math.max(...L.map(p => p[1])) + m }; };
const RIVS = [], RGS = []; // la même terre à deux tailles : les parties déjà commencées gardent la leur
function thTaille(t) { if (t === TW && RIVS.length) return; TW = t; RIVS.length = RGS.length = 0; RIVS.push(...GEO.R.map(([w, p]) => ({ ...ligneT(p, 28), w: t > 5 ? w.map(v => v * 1.3) : w }))); RGS.push(...GEO.M.map(([p, w, h]) => ({ ...ligneT(p, w * TW * 2), w: w * TW, h: t > 5 ? h * 1.25 : h }))); for (const W of WORLDS) if (W.thm) W.ws = t; }
thTaille(4.3);
// distance à une ligne, et où l'on est dessus (0 la source, 1 la mer)
const dLig = (q, x, z) => { let m = 1e9, k = 0; const L = q.L; for (let i = 1; i < L.length; i++) { const ax = L[i - 1][0], az = L[i - 1][1], dx = L[i][0] - ax, dz = L[i][1] - az, t = cl(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1), d = Math.hypot(ax + dx * t - x, az + dz * t - z); if (d < m) { m = d; k = (i - 1 + t) / (L.length - 1); } } return [m, k]; };
let GUES = []; // là où une route longe un fleuve, on comble
const rivD = (x, z) => { let m = 9; for (const r of RIVS) { if (x < r.x0 || x > r.x1 || z < r.z0 || z > r.z1) continue; const [d, k] = dLig(r, x, z); m = Math.min(m, (d - lerp(r.w[0], r.w[1], k)) / 5); } if (m < 1) for (const g of GUES) m = Math.max(m, 1.2 - Math.hypot(g[0] - x, g[1] - z) / (g[2] || 6)); return m; };
function thHaut(x, z, d, e, fl) {
  const q = rivD(x, z), E = Math.min(e, q); let r = 0; if (d > 5) for (const o of RGS) { if (x < o.x0 || x > o.x1 || z < o.z0 || z > o.z1) continue; const [a] = dLig(o, x, z), k = sm(o.w * 1.25, o.w * .1, a); if (k > 0) r = Math.max(r, k * o.h * (.72 + .5 * Math.abs(Math.sin(x * .21 + Math.sin(z * .17) * 2) * Math.cos(z * .19 + x * .05)))); }
  return (sm(4.6, 13, d) * MAP.amp * (2.2 + 1.9 * wob(x, z)) + r * sm(5, 17, d)) * fl * sm(0, .4, E) - (1 - sm(-.30, .14, E)) * 5;
}
WORLDS.push({ n: 'Le monde des dieux', t: 'De la Crète aux glaces de Hel, une seule carte.', reg: 1, thm: 1, ws: TW, amp: 1.5, side: 't', snow: (x, z) => cl((-3 - z) / 17, 0, 1), P: GEO.P, I: GEO.I, C: GEO.C.map(c => [c[1], c[2]]), N: GEO.C.map(c => c[0]), pp: {}, bar: [], ns: 24, rv: rivD, th: god => {
  const foe = SAGF[god], D = (a, b) => Math.hypot(a[1] - b[1], a[2] - b[2]), L = [...GEO.C], ot = f => L.splice(L.findIndex(f), 1)[0], me = ot(c => c[3] === god), fo = ot(c => c[3] === foe), fw = ot(c => c[0] === (foe === 'odin' ? 'Skara' : 'Dodone')), v = THV[god] ? THV[god].map(n => L.find(c => c[0] === n)) : [...L].sort((a, b) => D(me, a) - D(me, b)).slice(0, 2), O = [me, ...v, fw, fo, ...L.filter(c => !v.includes(c))], pp = {};
  O.forEach((c, i) => { if (i && i !== 3 && i !== 4 && c[3]) pp[i] = GODS[c[3]] ? 'D' + c[3] : c[3]; });
  return { ...WORLDS[TH_T], ws: TW, th: 0, C: O.map(c => [c[1], c[2]]), N: O.map(c => GODS[c[3]] ? GODS[c[3]].cap : c[0]), pp };
} });
const TH_T = WORLDS.length - 1;
/* ponts : une route qui coupe un fleuve l'enjambe */
let PONTS = [];
function thPonts() {
  PONTS = []; GUES = []; const G2 = []; for (const P of RPTS) { let i = 0; while (i < P.length) { if (rivD(P[i][0], P[i][1]) > .25) { i++; continue; } let j = i; while (j + 1 < P.length && rivD(P[j + 1][0], P[j + 1][1]) <= .25) j++; const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, j + 1)], l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (j - i > 7 || i === 0 || j === P.length - 1) for (let k = i; k <= j; k++) G2.push(P[k]); else if (!CPOS.some(c => Math.hypot(c[0] - (a[0] + b[0]) / 2, c[1] - (a[1] + b[1]) / 2) < 9 + l / 2)) PONTS.push({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, a: Math.atan2(b[0] - a[0], b[1] - a[1]), l: l + 3 }); i = j + 1; } } GUES = G2;
}
const PONT = () => { const L = []; for (const s of [-1, 1]) { L.push(['b', '#a89c84', s * 3.55, .42, 0, .5, .8, 1], ['b', '#d0c2a2', s * 3.55, .86, 0, .66, .14, 1.01]); } L.push(['b', '#575145', 0, -.32, 0, 7.4, .5, 1]); return L; };
/* quatre dieux n'ont pas de royaume : ils ont un sanctuaire, et on les y trouve */
const SANC = [['poseidon', 17, 43], ['ares', 22, 21], ['thor', -21, -37], ['loki', 45, -47]];
const sancPos = () => SANC.map(([g, a, b]) => { let r = null, m = 1e9; for (let i = 0; i < 700; i++) { const k = i * 2.4, d = Math.sqrt(i) * 1.7, x = a * TW + Math.cos(k) * d, z = b * TW + Math.sin(k) * d, q = roadDist(x, z); if (q < 9.5 || isle(x, z) < .45 || rivD(x, z) < 1.4 || RGS.some(o => dLig(o, x, z)[0] < o.w * .8 + 4) || SPOTS.some(p => Math.hypot(p.x - x, p.z - z) < 13) || CPOS.some(c => Math.hypot(c[0] - x, c[1] - z) < 17)) continue; const s = d + Math.abs(q - 13); if (s < m) { m = s; r = { g, x, z, y: height(x, z, q), a: Math.PI * .1 }; } } return r; }).filter(Boolean);
/* montagnes, ponts : posés avec le reste du décor */
function thDecor() {
  const mt = { g: [], n: [] }, ok = (x, z, r) => roadDist(x, z) > r + 2.6 && isle(x, z) > .3 && rivD(x, z) > 1.1 && !SPOTS.some(p => Math.hypot(p.x - x, p.z - z) < r + 5) && !(MAP.A || []).some(p => Math.hypot(p.x - x, p.z - z) < r + 7) && !MTS.some(m => Math.hypot(m.x - x, m.z - z) < m.r + r) && !wondL.some(w => Math.hypot(w[0] - x, w[1] - z) < w[2] + r);
  for (const o of RGS) { let L = 0; for (let i = 1; i < o.L.length; i++) L += Math.hypot(o.L[i][0] - o.L[i - 1][0], o.L[i][1] - o.L[i - 1][1]); const n = Math.round(L / 9 * Math.max(1, o.w / 9)); for (let k = 0, m = 0; k < n * 5 && m < n; k++) { const p = o.L[rr() * o.L.length | 0], a = rr() * 6.28, q = rr() * o.w * .95, x = p[0] + Math.cos(a) * q, z = p[1] + Math.sin(a) * q, s = (.55 + o.h * .055) * (.7 + rr() * .6) * (1 - q / o.w * .35), r = 6 * s; if (!ok(x, z, r * .82) || Object.values(mt).some(M => M.some(u => Math.hypot(u.x - x, u.z - z) < (u.s + s) * 3.4))) continue; m++; mt[panAt(x, z)].push({ x, y: Math.max(-.2, height(x, z, roadDist(x, z)) - 2.4), z, a: rr() * 6, s }); } }
  for (const k in mt) if (mt[k].length) field('mt' + k, mt[k], { sh: 1 });
  if (PONTS.length) { const m = new THREE.InstancedMesh(build(PONT()), vmat(), PONTS.length); PONTS.forEach((p, i) => { dum.position.set(p.x, 0, p.z); dum.rotation.set(0, p.a, 0); dum.scale.set(1, 1, p.l); dum.updateMatrix(); m.setMatrixAt(i, dum.matrix); m.setColorAt(i, COL.set('#fff')); }); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; scene.add(m); }
}
/* ---------- LA SAGA : cinq chapitres qui arrivent en jouant, sur la même partie ---------- */
const sagaOf = (god, k) => { const c = CAMPS[god] && CAMPS[god][k]; return c ? { ...c, id: 'saga-' + god, th: 1, god, k, foe: SAGF[god], map: { t: TH_T, seed: 1, big: 0 }, W: 99, goal: G && G.th && G.th.ch === k && G.th.nx > 0 ? ENTR : c.goal } : null; };
// entre deux chapitres, on souffle : le monde continue sans rien te demander
const ENTR = etapes({ ic: 'hour', a: 'Le calme', t: 'Renforce tes villes. La suite viendra à toi', p: () => mmss(Math.max(0, G.th.nx - G.t)), ok: () => 0 });
function thIntro() {
  const k = CAMP.k; parole(HIST[CAMP.god][k], { ti: CAMP.n, st: `Chapitre ${k + 1}`, fin: () => { if (G.pp) return; const a = CAMP.goal.L[0]; banner(`Acte I, ${a.a}`, a.t, a.ic || 'laurel'); } });
}
// un chapitre se termine : la scène, la récompense, puis du temps libre avant le suivant
function thChap() {
  const k = CAMP.k; if (k >= 4) return 0; G.th.nx = G.t + 95; const c = CAMP; G.th.ch = k + 1; G.gs = 0; G.ms = null; const s = store.get('camp') || {}; s[c.god] = Math.max(s[c.god] || 0, k + 1); store.set('camp', s); Qd('camp'); xpGo(80);
  parole(FINS[c.god][k], { ti: 'Chapitre accompli', st: c.n, fin: () => { G.gold += 150 + k * 60; troupeNeuve(G.army, 6); banner(`Chapitre ${k + 1} accompli`, thAct2(k + 1), 'laurel'); thMonde(k + 1); save(); } }); CAMP = sagaOf(c.god, k + 1); return 1;
}
const thAct2 = k => ['', 'Les dieux commencent à piller. Garde tes voisins à l\'œil', 'Les dieux veulent des peuples à eux. Trouve tes alliés', 'La Grèce et le Nord sont en guerre', 'La Theomachia commence. Chacun choisit son camp'][k];
function thSuite() { if (!(G.th.nx > 0) || G.t < G.th.nx || G.st !== 'calm' || G.pause || sheetC || !$('dip').hidden || G.tm < 12) return; G.th.nx = 0; CAMP = sagaOf(CAMP.god, G.th.ch); G.gs = 0; G.ms = null; thIntro(); save(); }
// ta capitale tombe : tant qu'il te reste une autre ville, un dieu ne meurt pas
function thChute(how) {
  if (how !== 'war') return 1; const o = G.cities.filter(c => c.o === 0 && c.i), c = G.cities[0]; if (!o.length && (G.th.chu = (G.th.chu || 0) + 1) > 2) return 0;
  c.o = 0; c.p = null; c.l = Math.max(1, c.l - 1); c.hp = cmax(c) * .6; c.d = c.d.slice(0, Math.max(1, c.d.length - 1)); cityMesh(c); const v = Math.floor(G.gold * .5); G.gold -= v; for (const u of G.U) if (u.s && Math.hypot(u.x - c.x, u.z - c.z) < 30) { u.hp = 0; smoke(u.x, 1, u.z, 1.6, '#8a7a5c'); } G.spawn.length = 0; flash('#ff3a1a'); boom(1);
  dip({ n: GODS[G.god].cap, img: ART.portrait[hero0()], col: GODS[G.god].col, sub: 'Ta capitale a été saccagée', q: 'Ils sont entrés, ils ont tout pris, et on les a jetés dehors. Il reste des murs. On reconstruit, et la prochaine fois on laisse du monde à la maison.', ch: [{ n: 'Reconstruire', main: 1, t: `−${v} ${resO().n}, un niveau perdu`, f: undip }] }); save(); return 1;
}

// Liens entre héros (amitiés, rancunes) et rivaux : ceux que tu as vexés lèvent une armée contre toi.
const TIES = [
  { a: 'ajax', b: 'ulysse', d: -1, why: "The arms of Achilles", q: { ajax: "Odysseus, here? He stole the arms of Achilles from me with words. It's him or me.", ulysse: "Ajax. I thought that story was buried. So did he, come to think of it. I won't sleep under the same roof." } },
  { a: 'brynhild', b: 'hogni', d: -1, why: "The death of Sigurd", q: { brynhild: "Högni set the trap where Sigurd died. Choose. I won't wait long.", hogni: "She looks at me like a dead man running late. Either you send her away, or I pack my things." } },
  { a: 'circe', b: 'ulysse', d: 1, why: "A year's holiday on her island", q: "Circe and Odysseus exchange a smile. Nobody touches their glass." },
  { a: 'circe', b: 'medee', d: 1, why: "Aunt and niece, same garden", q: "Medea kisses her aunt. The palace plants all grow at once." },
  { a: 'brynhild', b: 'skadi', d: 1, why: "Two huntresses, one winter", q: "Skadi and Brynhildr go hunting without a word. They come back laughing." }
];
const GTIES = { loki: { h: 'skadi', q: "Loki, at your table. He got my father killed. Send him away, or I go back to the snow." }, thor: { h: 'starkad', q: "Thor is the one who cursed me and tore off my arms. Him or me, and I'm being polite." } };
const placeN = n => { const c = G.cities.find(c => c.n === n), i = n - NC, s = SPOTS[i]; return c ? c.name || "the city" : s && i >= 0 && G.found2.includes(i) ? s.n[spotG(i) ? 0 : 1] : "the road"; };
const inC = h => G.court.includes(h), isRiv = h => !!(G && G.rv && G.rv.some(r => r.h === h)), rivOf = gd => G.rv.find(r => r.id === gd), tiesOf = h => TIES.filter(t => (t.a === h || t.b === h) && inC(t.a === h ? t.b : t.a));
const tieV = h => tiesOf(h).reduce((s, t) => s + t.d * 20, 0), tieT = h => tiesOf(h).map(t => { const o = HEROES[t.a === h ? t.b : t.a].n; return ` <strong style="color:${t.d > 0 ? '#8dffb0' : '#ff8a70'}">${t.d > 0 ? `Friend of ${o}, already at your court.` : `Enemy of ${o}, already at your court.`}</strong>`; }).join('');
// chaque amitié à la cour rend l'armée plus forte
const bonds = () => { let n = 1; for (const t of TIES) if (t.d > 0 && inC(t.a) && inC(t.b)) n += .08; return n + (G.peace || 0) * .12; };
function leave(h, riv) { G.court = G.court.filter(x => x !== h); const k = armyOf(h); if (k > 0) dropArmy(k); G.U = G.U.filter(u => { if (u.hid !== h || u.s) return true; smoke(u.x, 1, u.z, 2, '#8a7a5c'); return false; }); if (riv && G.rv.length < 2) newRiv(h); else G.gone.push(h); save(); }
function clash(h, sub, q, o) { // h pose un ultimatum : lui, l'autre, ou la paix
  const H = HEROES[h], base = { n: H.n, img: ART.portrait[h], col: H.col }, p = Math.min(90, 40 + renown()); horn();
  dip({ ...base, sub: `<strong style="color:#ff8a70">${sub}</strong>`, q, ch: [
    { n: `Keep ${H.n}`, t: `${o.n} leaves${o.riv ? " and becomes your rival" : ''}`, f: () => { o.drop(); undip(); toast(`${o.n} leaves your court.`); } },
    { n: `Keep ${o.n}`, t: `${H.n} leaves and becomes your rival`, f: () => { leave(h, 1); undip(); toast(`${H.n} leaves your court.`); } },
    { n: "Reconcile them", t: `120 gold. ${p}% chance. Success: they both stay, and the army hits 12% harder`, off: G.gold < 120, f: () => { G.gold -= 120; if (R() * 100 < p) { G.peace = (G.peace || 0) + 1; sfx('good', .7); dip({ ...base, big: 1, sub: "Peace is made", q: "We'll never be friends. But we'll fight together, for you.", ch: bye }); save(); } else { sfx('bad', .7); leave(h, 1); dip({ ...base, sub: "They couldn't get along", q: "You tried, thank you. But it's impossible. I'm leaving.", ch: bye }); } } }] });
}
function tie(h) {
  if (!inC(h) || G.over) return; for (const t of tiesOf(h)) { const o = t.a === h ? t.b : t.a; if (t.d > 0) { note({ img: ART.portrait[o], t: `${t.why}: your army hits 8% harder` }); toast(t.q); feat('odin', 6); continue; }
    return clash(o, t.why, t.q[o], { n: HEROES[h].n, riv: 1, drop: () => leave(h, 1) }); }
  for (const k in GTIES) if (GTIES[k].h === h && G.ally.includes(k)) return tieGod(k);
}
function tieGod(k) { const t = GTIES[k]; if (!t || !inC(t.h) || G.over) return; clash(t.h, "An old grudge", t.q, { n: DEITY[k].n, drop: () => { G.ally = G.ally.filter(x => x !== k); G.eye[k] = 0; save(); } }); }
/* ---------- RIVAUX ---------- */
let rid = 200;
const rivLoad = L => { G.rv = L.map(([h, n, w]) => ({ h, id: rid++, on: n >= 0 ? 1 : 0, n: n >= 0 ? n : 0, x: n >= 0 ? NODES[n].x : 0, z: n >= 0 ? NODES[n].z : 0, w, c: -1, sie: 0 })); };
function newRiv(h) { if (isRiv(h)) return; G.rv.push({ h, id: rid++, on: 0, n: 0, x: 0, z: 0, w: 60 + R() * 30, c: -1, sie: 0 }); note({ img: ART.portrait[h], t: gG(h, `${HEROES[h].n} is raising an army against you and will march in about a minute`) }); }
function rivTroops(r) { const n = Math.min(26, 8 + G.wave), H = spawnU('champ', 1, r.x, r.z, r.h); H.gd = r.id; H.y = 14; H.vy = -6; H.entr = 1; if (G.th) nemForce(H, r.h); tag(H, G.th ? nemNom(r.h) : HEROES[r.h].n); for (let i = 0; i < n; i++) { const u = spawnU(i % 6 === 5 ? 'big' : i % 5 === 4 ? 'fast' : 'small', 1, r.x + R() * 7 - 3.5, r.z + R() * 7 - 3.5); u.gd = r.id; u.em = .5 + R() * .4; } }
function rivStep(dt) {
  if ((G.st === 'wave') && court('circe') && (G.pigT -= dt) <= 0) { G.pigT = 3 / court('circe'); const L = G.U.filter(u => u.s && u.gd < 0 && u.k !== 'boss' && u.k !== 'champ' && u.k !== 'big' && vis(u.x, u.z)), u = rnd(L); if (u) { u.fl = 0; hurt(u, 1e6, 0, 0, 3); burst(u.x, 1.4, u.z, '#ff9ab8', 16, 6); smoke(u.x, 1, u.z, 1.8, '#e8a0b0', 1); pop(u.x, 3, u.z, '+5', 24); G.gold += 5; } }
  if (G.st === 'wave' || !TUT) for (const r of G.rv) {
    if (!r.on) { if ((r.w -= dt) > 0) continue; const own = G.cities.filter(c => c.o === 0), F = G.cities.filter(c => c.o === 1).map(c => c.n); if (!F.length) F.push(...NODES.map((_, i) => i).filter(i => own.every(c => ND[c.n][i] > 34))); if (!F.length || !own.length) { r.w = 20; continue; } const n = F.sort((a, b) => Math.min(...own.map(c => ND[c.n][a])) - Math.min(...own.map(c => ND[c.n][b])))[0]; Object.assign(r, { on: 1, n, x: NODES[n].x, z: NODES[n].z, w: 0, c: -1 }); rivTroops(r); }
    if (r.w > 0) { r.w -= dt; continue; } if (r.c < 0 || G.cities[r.c].o !== 0) { const L = G.cities.filter(c => c.o === 0).sort((a, b) => ND[r.n][a.n] - ND[r.n][b.n]); if (!L.length) continue; if (r.sie) { r.sie = 0; r.w = 14; } r.c = L[0].i; note({ img: ART.portrait[r.h], t: `${HEROES[r.h].n} marches on ${L[0].name}`, f: () => look(r.x, r.z, 46) }); G.log && 0; continue; }
    const t = G.cities[r.c].n, c = G.cities[r.c]; if (!r.sie && Math.hypot(c.x - r.x, c.z - r.z) < 9) { r.sie = 1; toast(`${HEROES[r.h].n} attacks ${c.name}!`); horn(); } if (r.sie || r.n === t && Math.hypot(c.x - r.x, c.z - r.z) < 1) continue;
    const m = NODES[NX[r.n][t]], dx = m.x - r.x, dz = m.z - r.z, l = Math.hypot(dx, dz), v = 2.6 * (WS > 1.5 ? 1.3 : 1) * dt; if (l <= v) { r.n = NX[r.n][t]; r.x = m.x; r.z = m.z; } else { r.x += dx / l * v; r.z += dz / l * v; }
  }
}
function rivLost(gd) { // vaincu : son armée se disperse, et tu décides de son sort
  const r = rivOf(gd); if (!r) return; if (G.th && nemFuit(r)) return; G.rv = G.rv.filter(x => x !== r); for (const u of G.U) if (u.gd === gd && !u.hid) { u.gd = -1; u.hp = Math.min(u.hp, 1); smoke(u.x, 1, u.z, 1.4, '#8a7a5c', 1); u.kx = R() * 20 - 10; u.kz = R() * 20 - 10; } G.gold += 120; pop(r.x, 6, r.z, '+120', 34); feat('ares', 40); Qd('rival'); feat('odin', 12); G.ev.push({ h: r.h, t: gG(r.h, HEROES[r.h].n + " is your prisoner"), f: () => prisoner(r.h) }); note({ img: ART.portrait[r.h], t: `${HEROES[r.h].n} is defeated, +120 gold. Their fate will be in your hands` });
}

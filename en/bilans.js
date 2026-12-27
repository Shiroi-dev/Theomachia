// Petits bilans : ce qui entre et ce qui sort s'affiche là où ça se passe, puis sous le compteur en haut.
const BIL = new Map(); // on additionne pendant une demi-seconde, pour un seul chiffre lisible
function bilan(k, x, y, z, i, n) { if (!G || G.demo || !n) return; const q = k + i, b = BIL.get(q); if (b) { b.n += n; b.x = x; b.z = z; return; } BIL.set(q, { x, y, z, i, n, t: .55 }); }
const signe = n => (n > 0 ? '+' : '−') + Math.abs(Math.round(n));
let bk = 0; function bilanStep(rd) {
  if (!G || G.demo) return; for (const [q, b] of BIL) if ((b.t -= rd) <= 0) { BIL.delete(q); const n = Math.round(b.n); if (n && cam.d < 150 && known(b.x, b.z)) pop(b.x + (bk++ % 3 - 1) * 2.6, b.y, b.z, signe(n), 19, b.i, n < 0 ? '#ff9a80' : b.i === 'coin' || b.i === 'soul' ? resO().col : '#e9f6ff'); }
  hudBil(rd);
}
/* sous les compteurs : seulement ce qui change d'un coup, pas le revenu régulier */
const HB = { gold: [0, 0], arm: [0, 0] }; let hG = null, hV = null;
function hudBil(rd) {
  if (hG !== G) { hG = G; hV = null; for (const k in HB) HB[k] = [0, 0]; } const inc = G.pause ? 0 : G.cities.reduce((s, c) => s + (c.o === 0 ? incOf(c) + dv(c, 2) * .5 : 0), sigO() + 2) * rd * 1.3, v = [G.gold, G.sols || 0]; if (hV) ['gold', 'arm'].forEach((k, i) => { let d = v[i] - hV[i]; if (i === 0 && d > 0 && d <= inc + .02) d = 0; const b = HB[k]; b[0] += d; b[1] += rd; if (b[1] > .75) { b[1] = 0; const n = Math.round(b[0]); if (n) { b[0] -= n; hudFlot(k, n); } } }); hV = v;
}
function hudFlot(id, n) { // le gain s'écrit dans la case de la ressource, à côté de son chiffre
  const p = $(id), c = p && p.closest('.rs1'); if (!c || !c.getBoundingClientRect().width) return; let e = c.querySelector('.hbi'); if (!e) { e = document.createElement('i'); e.className = 'hbi'; c.append(e); } e.n = (e.classList.contains('on') ? e.n : 0) + n; if (!e.n) return e.classList.remove('on'); e.textContent = signe(e.n); e.className = 'hbi on ' + (e.n > 0 ? 'v' : 'r'); clearTimeout(e.T); e.T = setTimeout(() => e.classList.remove('on'), 1700);
}
/* ce qui se passe sur le terrain */
let bsT = 0; function terrainStep(dt) {
  if (G.demo || (bsT -= dt) > 0) return; bsT = .3; G.armies.forEach((A, i) => { let soin = 0; for (const u of G.U) { if (u.s || u.ar !== i || u.rd >= 0) continue; if (u.neuf && Math.hypot(u.x - A.x, u.z - A.z) < 5.5) { u.neuf = 0; bilan('a' + i, A.x, 5.4, A.z, 'sol', 1); } if (A.here && A.here.o === 0 && u.hp < u.mx - 1) soin = 1; } if (soin && (A.sT = (A.sT || 0) - .3) <= 0) { A.sT = 3; pop(A.x, 5.6, A.z, Math.round(santeA(i) * 100) + ' %', 18, 'dev', '#8dffb0'); } });
  for (const c of G.cities) if (c.o === 0 && (c.rT = (c.rT ?? 5 + R() * 5) - .3) <= 0) { c.rT = 10; bilan('r' + c.i, c.x, 7.4, c.z, 'coin', incOf(c) * 10); }
}

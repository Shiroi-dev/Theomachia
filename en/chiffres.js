// Les chiffres : la force d'une ville, d'une armée, d'une horde, dans la même unité, chacun collé à son icône.
/* d'où vient la défense d'une ville : ses murs, ses tours, sa garnison, et les armées sur place */
function defC(c) {
  let h = c.hp / .6, d = (6 + c.l * 2) * mk.m() / .7; const TW = TOW(GODS[G.god].pan), T = toursDe(c).filter(i => G.pads[i] && !(G.pads[i].b > 0)); let td = 0; for (const i of T) { const t = G.pads[i], x = TW[t.k]; td += x.d * Math.pow(1.6, t.l - 1) * (1 + G.up.eng * .25 + rich(3) * .2) * mk.m() / x.cd; }
  const g = G.U.filter(u => u.s === 0 && u.gar === c.i && u.hp > 0), P = G.armies.map((A, i) => i).filter(i => presDe(G.armies[i], c) && troops(i)); let ah = 0, ad = 0; const add = (L, k) => { for (const u of L) { ah += u.hp; ad += dps(u) * k; } }; add(g, myK()); for (const i of P) add(armyU(i), myK(G.armies[i]));
  return { t: fOf(h + ah, d + td + ad), m: fOf(h, d), tn: T.length, td: Math.round(td), gn: g.length, gf: force(g, myK()), an: P.reduce((s, i) => s + troops(i), 0), af: P.reduce((s, i) => s + armyF(i), 0) };
}
const defK = c => { if (!(c.dT > G.t) || c.dG !== G) { c.dT = G.t + .6; c.dG = G; c.dF = defC(c); } return c.dF; };
/* ce qui arrive sur cette ville */
const menC = c => { if (!hSu()) return null; const L = cols(), i = L.findIndex(o => o.t === c.i); if (i < 0) return null; const w = G.st === 'calm' ? G.wave + 1 : G.wave, m = waveMix(w), f = specF({ small: m.small, fast: m.fast, big: m.big }); return { n: w, f: Math.round(f * partH(i, L.length)), s: G.st === 'calm' ? G.tm + L[i].s : 0 }; };
// L : [icône, chiffre, nom, couleur]
const stats2 = L => `<div class="sts">${L.filter(Boolean).map(([i, v, n, c]) => `<div class="${c || ''}"><b>${ic(i, 26)}${v}</b><small>${n}</small></div>`).join('')}</div>`, pMin = v => `${v < 0 ? '−' : '+'}${Math.abs(Math.round(v))}/min`;
const duelB = (a, b, ta, tb, ia, ib) => { const v = verd(a, b); return `<div class="due"><div><b>${ic(ia, 26)}${a}</b><small>${ta}</small></div><s><u style="width:${a / Math.max(1, a + b) * 100}%;background:${v[2]}"></u></s><div><b>${ic(ib, 26)}${b}</b><small>${tb}</small></div></div>`; };
function villeS(c) { // la ville en un coup d'œil
  const D = defC(c), M = menC(c), rec = recrC(c), T = prodT(c); return (M ? duelB(D.t, M.f, "Defence", M.s ? `Horde ${M.n}, ${mmss(M.s)}` : `Horde ${M.n}`, 'shield', 'horn') : '') + stats2([[ 'shield', D.t, "Defence" ], ['coeur', `${Math.round(c.hp)}<i>/${Math.round(cmax(c))}</i>`, "Wall health", c.hp < cmax(c) * .5 ? 'ro' : ''], incOf(c) * 60 < .5 && G.god === 'hades' ? ['coin', '+1', "Per enemy killed", 've'] : ['coin', pMin(incOf(c) * 60), "Income", 've'], ['bow', `${D.tn}<i>/${toursDe(c).length}</i>`, D.td ? `Towers, ${D.td} damage/s` : "Towers"], ['sol', D.gn, D.gn ? `Garrison, strength ${D.gf}` : "Garrison"], ['flag', D.an, D.an ? `Armies, strength ${D.af}` : "Armies"], rec && ['recrue', c.why ? "Stopped" : pMin(60 / T), "Soldiers trained", c.why ? 'ro' : 've'], ['up', habit(c), "Population"], ['anvil', `${c.d.length}<i>/${placeV(c)}</i>`, "Districts"]]);
}
function armeeS(i) {
  const A = G.armies[i], L = armyU(i), s = Math.round(santeA(i) * 100), k = myK(A), d = Math.round(L.reduce((s, u) => s + dps(u), 0) * k), h = Math.round(L.reduce((s, u) => s + u.hp, 0)), F = FORM[A.f || 0]; return stats2([['poing', armyF(i), "Strength"], ['sol', troops(i), "Soldiers"], ['coeur', s + ' %', "Health", s < 45 ? 'ro' : 've'], ['att', d + '/s', "Damage"], ['dev', h, "Hit points"], ['pas', (4 * F.v * (WS > 1.5 ? 1.15 : 1)).toFixed(1).replace('.', LANG === 'en' ? '.' : ',') + '/s', "Speed"], [F.ic, F.n, 'Formation'], ['anvil', '+' + G.up.atk * 25 + ' %', 'Forge'], ['shield', '+' + G.up.def * 25 + ' %', "Shields"]]);
}

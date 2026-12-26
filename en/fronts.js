// D'où vient la horde, par où elle passe, qui attaque qui : tout ce qui bouge sur la carte, en un coup d'œil.
/* ---------- COLONNES : un départ au hasard à chaque vague, plus loin quand la horde est grosse ---------- */
const CAPD = LANG === 'en' ? ['from the north', 'from the north-east', 'from the east', 'from the south-east', 'from the south', 'from the south-west', 'from the west', 'from the north-west'] : ["from the north", 'du nord-est', "from the east", 'du sud-est', "from the south", 'du sud-ouest', "from the west", 'du nord-ouest'];
const cap8 = (a, b) => CAPD[(Math.round(Math.atan2(a.x - b.x, b.z - a.z) / .7854) + 8) % 8];
const vHorde = () => WS > 1.5 ? 4.6 : 2.7;
function colMake(w) {
  const own = G.cities.filter(c => c.o === 0); if (!own.length) return []; const nb = own.length > 1 ? TUT || w < 2 ? 1 : Math.min(own.length, w < 5 ? 2 : w < 8 ? 3 : 4) : w >= 6 ? 2 : 1, L = [], sec = lerp(15, 62, Math.min(1, w / (Math.min(20, G.W) * .8))) * (G.dif === 0 ? 1.15 : 1);
  // les cibles d'abord : dès que tu as plusieurs villes, la horde se sépare et chacune prend la sienne
  const cap = own.find(c => c.i === 0), au = own.filter(c => c !== cap).sort(() => R() - .5), T = own.length > 1 && !TUT && w > 1 ? [...(cap && (w >= G.W || R() < .75) ? [cap] : []), ...au].slice(0, nb) : [];
  const near1 = NODES.map((_, n) => { let b = own[0], m = 1e9; for (const c of own) if (ND[n][c.n] < m) { m = ND[n][c.n]; b = c; } return [b, m]; }), far = Math.max(...near1.map(q => q[1] < 1e8 ? q[1] : 0));
  for (let i = 0; i < nb; i++) {
    const D = Math.min(far, sec * vHorde() * (1 - i * .18)); let b = -1, m = 1e9; NODES.forEach((n, k) => { const [c, d] = near1[k]; if (d > 1e8 || d < Math.min(18, far * .5) || k < NC + SPOTS.length || G.cities.some(q => Math.hypot(q.x - n.x, q.z - n.z) < 9) || (G.camps || []).some(q => Math.hypot(q.x - n.x, q.z - n.z) < 8)) return; let s = Math.abs(d - D) + R() * D * .4; if (T[i] && c !== T[i]) s += 90; for (const o of L) s += Math.max(0, 70 - Math.hypot(o.x - n.x, o.z - n.z)) + (o.t === c.i ? 25 : 0); if (G.colP) for (const o of G.colP) s += Math.max(0, 50 - Math.hypot(o[0] - n.x, o[1] - n.z)); for (const a of G.armies) s += Math.max(0, 26 - Math.hypot(a.x - n.x, a.z - n.z)) * 4; if (s < m) { m = s; b = k; } });
    if (b < 0) { const c = G.cities.find(c => c.o === 1) || G.cities[4]; b = c.n; } const c = T[i] || near1[b][0], d = ND[b][c.n]; L.push({ n: b, x: NODES[b].x, z: NODES[b].z, t: c.i, d, s: d / vHorde(), nn: NODES.length });
  }
  G.colP = L.map(c => [c.x, c.z]); return L;
}
function cols() {
  const w = G.st === 'calm' ? G.wave + 1 : G.wave; if (!G.cols || G.cols.w !== w) G.cols = { w, L: colMake(w) };
  for (const c of G.cols.L) { if (c.nn !== NODES.length) { c.n = near(c.x, c.z); c.nn = NODES.length; c.k = ''; } if (G.cities[c.t].o !== 0) { const t = closest(c.n, x => x.o === 0); if (t >= 0) { c.t = t; c.d = ND[c.n][G.cities[t].n]; c.s = c.d / vHorde(); c.k = ''; } } } return G.cols.L;
}
const dOu = c => cap8(c, G.cities[c.t]), vers = () => [...new Set(cols().map(c => G.cities[c.t].name))], hSu = () => G.st === 'wave' || G.god === 'odin' && G.wave > 0 || G.tm < 75 || !!TUT;
/* le chemin s'allume au sol, l'étiquette suit la tête de la colonne */
let colM = [], colS = null, colT = 0; const chemin = (n, t) => { const p = [[NODES[n].x, NODES[n].z]]; let k = 0; while (n !== t && k++ < 400) { n = NX[n][t]; p.push([NODES[n].x, NODES[n].z]); } return p; };
function colDraw(T) {
  if (colS !== scene) { colS = scene; colM = []; } const on = !G.demo && !G.over && hSu() && !(G.ascT > 0), L = on ? cols() : [];
  if (on && T !== colT) { colT = T; for (const c of L) { c.m = 0; c.u = null; c.dd = 1e9; } if (G.st === 'wave') for (const u of G.U) if (u.s && u.co !== undefined && u.gd < 0 && L[u.co]) { const c = L[u.co], d = u.pn === undefined ? c.d : ND[u.pn][G.cities[c.t].n]; c.m++; if (d < c.dd) { c.dd = d; c.u = u; } } }
  for (let i = 0; i < 4; i++) {
    const c = L[i], vit = c && (G.st === 'calm' || c.u); let m = colM[i]; if (!vit) { if (m) m.visible = false; if (c && c.e) c.e.style.visibility = 'hidden'; continue; }
    if (!m) { m = colM[i] = new THREE.Mesh(new THREE.BufferGeometry(), ART.add('#ff4a22', ART.T.chev.clone(), .9)); m.material.map.needsUpdate = true; m.frustumCulled = false; m.renderOrder = 9; m.material.depthTest = false; scene.add(m); }
    const n = c.u && c.u.pn !== undefined ? c.u.pn : c.n, k = n + '>' + c.t; if (c.k !== k || m.k !== k) { c.k = m.k = k; const p = chemin(n, G.cities[c.t].n); m.geometry.dispose(); m.geometry = p.length > 1 ? ribbon(p, 1.5, .4) : new THREE.BufferGeometry(); }
    m.visible = c.d > 0; m.material.opacity = (G.st === 'calm' ? .5 : .75) + Math.sin(T * 4) * .15; m.material.map.offset.y = -(T * .9) % 1;
  }
}
/* ---------- LES FRONTS ---------- */
function frontL() {
  const F = [], pris = new Set(); if (hSu() && !(G.ascT > 0)) { const T = specN(); cols().forEach((c, i) => { const C = G.cities[c.t]; if (G.st === 'calm') return F.push({ i: 'horn', n: Math.round(T * partH(i, G.cols.L.length)), to: C.name, g: tenue(C), ci: C.i, s: G.tm + c.s, x: c.x, z: c.z, c: 'v', p: 2 }); if (!c.u) return; const a = c.dd < 9; if (a) pris.add(C.i); F.push({ i: 'skull', n: c.m, to: C.name, s: a ? 0 : c.dd / vHorde(), x: c.u.x, z: c.u.z, c: 'e', h: a ? C.hp / cmax(C) : -1, p: a ? 0 : 1.5 }); }); }
  for (const r of G.rv) if (r.on && r.c >= 0) { const C = G.cities[r.c]; if (C.o !== 0) continue; if (r.sie) pris.add(C.i); F.push({ img: ART.portrait[r.h], to: C.name, s: r.sie ? 0 : ND[r.n][C.n] / (2.6 * (WS > 1.5 ? 1.3 : 1)) + Math.max(0, r.w), x: r.x, z: r.z, c: 'e', h: r.sie ? C.hp / cmax(C) : -1, p: r.sie ? 0 : 1.6 }); }
  for (const C of G.cities) if (C.o === 0 && C.hit > -2 && C.hp < cmax(C) * .995 && !pris.has(C.i)) F.push({ i: 'skull', to: C.name, s: 0, x: C.x, z: C.z, c: 'e', h: C.hp / cmax(C), p: 0 });
  G.armies.forEach((A, i) => { if (!A.fight && !A.siege) return; const c = A.siege || (A.here && A.here.o === 0 ? A.here : null), q = !c && (G.camps || []).find(q => Math.hypot(q.x - A.x, q.z - A.z) < 12); F.push({ img: ART.portrait[A.hid || GODS[G.god].hero], to: c ? c.name : q ? q.nm : "on the road", s: 0, x: A.x, z: A.z, c: 'm', h: A.siege ? A.siege.hp / cmax(A.siege) : santeA(i), p: 1, lose: A.lose }); });
  for (const e of asL()) F.push({ i: 'siege', n: expU(e.id).length, to: "Assault", s: 0, x: e.x, z: e.z, c: 'm', h: -1, p: 2.2 });
  return F.sort((a, b) => a.p - b.p || a.s - b.s);
}
// la première colonne est la plus grosse ; les autres se partagent le reste
const partH = (i, n) => n < 2 ? 1 : i ? .5 / (n - 1) : .5, tireH = n => n < 2 || R() < .5 ? 0 : 1 + (R() * (n - 1) | 0), tenue = c => garN(c) > 0 || G.armies.some((A, i) => presDe(A, c) && troops(i) > 0) || toursDe(c).some(i => G.pads[i]);
const specN = () => { const m = waveMix(G.wave + 1); return m.small + m.fast + m.big; };
const froH = f => `<span class="fi">${f.img ? `<img src="${f.img}" alt="">` : ic(f.i, 30)}${f.n ? `<b>${f.n}</b>` : ''}</span><i class="fl">${f.s > 0 ? '<svg viewBox="0 0 20 20"><path d="M3 2L15 10L3 18L7 10Z"/></svg>' : ic('att', 22)}</i><span class="ft"><b>${f.to}</b>${f.s > 0 ? `<small>${f.g === undefined ? '' : `<i class="${f.g ? 'gd1' : 'gd0'}">${ic(f.g ? 'shield' : 'peur', 18)}</i>`}${ic('hour', 16)}${mmss(f.s)}</small>` : f.h >= 0 ? `<s><u style="width:${cl(f.h, 0, 1) * 100}%"></u></s>` : ''}</span>`;
let froT = 0, froL = []; function frontsUI() {
  const e = $('fro'); alerteV(); L1(); if (performance.now() - froT < 400) return; froT = performance.now(); froL = G.over ? [] : frontL().slice(0, 4); while (e.children.length > froL.length) e.lastChild.remove();
  froL.forEach((f, i) => { let b = e.children[i]; if (!b) { b = document.createElement('button'); e.append(b); } const k = 'fr ' + f.c + (f.s > 0 ? '' : ' cb') + (f.lose ? ' ko' : '') + (frOuv(f) ? ' ouv' : '') + (f.g === undefined ? '' : f.g ? ' tn' : ' nu'), h = froH(f); if (b.className !== k) b.className = k; if (b.v !== h) { b.v = h; b.innerHTML = h; } });
}
$('fro').onclick = e => { const b = e.target.closest('button'), f = b && froL[[...$('fro').children].indexOf(b)]; if (!f) return; sfx('click', .5); if (f.ci !== undefined && !TUT) { const c = G.cities[f.ci]; vTab = 'v'; openSheet({ t: 'city', c: c.i }); $('sheet').scrollTop = 0; return look(c.x, c.z + 5, 46); } cam.to = { x: f.x, z: f.z + 3, d: Math.min(cam.d, 52), t: 0 }; };
// l'étiquette de chaque colonne, visible même sous la brume : tes éclaireurs la suivent
function L1() { if (!hSu() || G.ascT > 0 || G.over) return document.querySelectorAll('.lb.hrd').forEach(e => { e.style.visibility = 'hidden'; }); cols().forEach(c => { if (!c.e || !c.e.isConnected) c.e = mkLabel('hrd'); if (G.st === 'wave' && !c.u) { c.e.style.visibility = 'hidden'; return; } const o = c.u || c, s = G.st === 'calm' ? G.tm + c.s : c.dd / vHorde(), h = `${ic(G.st === 'calm' ? 'horn' : 'skull', 24)}<b>${G.cities[c.t].name}</b>${s > 2 ? `<small>${mmss(s)}</small>` : ''}`; if (c.e.v !== h) { c.e.v = h; c.e.innerHTML = h; } place(c.e, o.x, 6.5, o.z); }); }
/* une ville prise à partie : on te le dit une fois, avec le nom de l'agresseur */
function alerteV() { for (const c of G.cities) { if (c.o !== 0 || !(c.hit > 0)) continue; if (c.alT && G.t - c.alT < 30) { c.alT = Math.max(c.alT, G.t - 15); continue; } c.alT = G.t; const u = nearest(1, c.x, c.z, 13), r = u && u.gd >= 200 && u.gd < 300 && rivOf(u.gd), q = r ? HEROES[r.h].n : u && u.co !== undefined ? G.th ? asQ() || GODS[G.foe].name : "The Horde" : G.th ? u && G.th.T.some(a => a.id === u.gd) ? nomK(thGd(u.gd).k) : "A warband" : GODS[G.foe].name; note({ ic: 'wall', ...(r ? { img: ART.portrait[r.h] } : {}), t: `${q} attacks ${c.name}`, f: () => look(c.x, c.z), log: 1 }); buzz([30, 50, 30]); } }
const froRows = () => { const L = frontL(); return L.length ? `<div class="frs">${L.map(f => `<div class="fr ${f.c}${f.s > 0 ? '' : ' cb'}">${froH(f)}</div>`).join('')}</div>` : ''; };

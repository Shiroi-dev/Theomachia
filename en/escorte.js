// Ramener des gens chez soi : ils attendent dans leur ville, ils suivent l'armée qui vient les chercher, et ils dorment chez toi le soir.
// Et à chaque réponse : ce que ça change, et chez qui.
/* ---------- QUI ON RAMÈNE ---------- */
const CORTG = { p: ['pretresse'], n: ['villageoise', 'villageois', 'villageoise'], a: ['villageoise', 'villageois', 'pretresse'], v: ['valkyrie'] };
const cortA = e => e && e.A && G.armies.includes(e.A) && troops(G.armies.indexOf(e.A)) ? e.A : null, cortL = () => { const L = G.ms.L[0]; return { x: L.x, z: L.z, n: L.n ?? nd(L), v: L.v, nm: msA().a }; };
{ const f = msNew; msNew = a => { f(a); if (a.k !== 'cort' || !G.th || !a.v) return; const c = G.cities.find(c => c.name === a.v); if (!c) return; G.ms.L = [{ x: c.x, z: c.z + 7, n: c.n, v: c.name, c: c.i }]; devoile(c.x, c.z, 18); }; }
{ const f = msGo; msGo = () => { if (!G.ms || G.ms.k !== 'cort' || G.ms.i !== (G.gs || 0) || !G.ms.L || !G.ms.L[0]) return f(); if (!G.ms.go) return [cortL()]; const e = msE(); if (e && !cortA(e)) return [{ x: e.x, z: e.z, n: e.n, nm: msA().a }]; const c = G.cities[0]; return [{ x: c.x, z: c.z, n: c.n, nm: msA().a, v: c.name }]; }; }
{ const f = msP; msP = () => G.ms.k === 'cort' ? `${G.ms.go ? msA().n : 0}/${msA().n}` : f(); }
{ const f = stageM; stageM = () => { const S = G.ms; if (!S || S.k !== 'cort') return f(); const A = cortA(msE()); return !S.go ? ['pas', S.L[0].v ? `They are waiting for you in the city: ${S.L[0].v}` : "Go and get them"] : A ? ['flag', `Bring ${heroOf(A)} back to your capital, ${G.cities[0].name}`] : ['pas', "An army must come back for them"]; }; }
{ const f = msAct; msAct = k => { if (k === 'msgo' && G.ms && G.ms.k === 'cort' && G.ms.go) { const A = cortA(msE()); if (A) G.sel = G.armies.indexOf(A); } return f(k); }; }
{ const f = msSave; msSave = () => { const s = f(), e = msE(); if (s && s.k === 'cort') { s.go = G.ms.go || 0; s.a = e && e.A ? G.armies.indexOf(e.A) : -1; if (e && s.go) s.p = [Math.round(e.x), Math.round(e.z), e.n]; } return s; }; }
// la ville qui les abrite ouvre ses portes : on n'assiège pas ceux qui les ont cachés
{ const f = hostile; hostile = c => c.o === 2 && !c.p && G.ms && !G.ms.ok && G.ms.k === 'cort' && G.ms.L[0] && G.ms.L[0].c === c.i ? false : f(c); }
{ const f = statC; statC = c => { const s = f(c); return s === 'libre' && !hostile(c) ? 'neutre' : s; }; }
function cortNe() { // ils apparaissent là où on les attend, ou là où tu les avais laissés
  const S = G.ms, a = msA(), o = S.go && S.p && NODES[S.p[2]] ? { x: S.p[0], z: S.p[1], n: S.p[2] } : cortL(), e = { id: G.exn = (G.exn || 0) + 1, cv: 1, k: 'm', nm: a.a, x: o.x, z: o.z, n: o.n, tg: o.n, o: 'hold', f: 0, here: null, siege: null, t0: G.t, A: S.go && G.armies[S.a] || null }, L = CORTG[a.w || (GODS[G.god].pan === 'g' ? 'p' : 'n')], n = Math.min(12, a.n); e.n0 = n; (G.expe = G.expe || []).push(e);
  for (let i = 0; i < n; i++) { const m = L[i % L.length], u = spawnU('rise', 0, o.x + (i % 6 - 2.5) * 1.5, o.z + (i / 6 | 0) * 1.6); if (!inst[m]) inst[m] = sculpt2(m, m === 'valkyrie' ? 40 : 16); u.m = inst[m]; u.ar = -1; u.ex = e.id; u.life = 0; u.civ = 1; u.ame = a.w === 'a' ? 1 : 0; u.S = { ...u.S, v: 7, d: 0 }; u.d = 0; u.hp = u.mx = 60; u.em = 0; } return e;
}
function cortPas() {
  const S = G.ms, a = msA(); let e = msE(); if (!e) e = cortNe(); const L = expU(e.id), c = G.cities[0]; for (const u of L) u.hp = u.mx;
  let A = cortA(e); if (!A) { if (e.A) { e.A = null; note({ ic: a.ic, big: 1, t: `${a.a}: nobody is escorting them anymore. An army must come back`, f: () => look(e.x, e.z) }); }
    A = G.armies.find((A, i) => troops(i) && Math.hypot(A.x - e.x, A.z - e.z) < 13); if (!A) return; e.A = A; const p = !S.go; S.go = 1; horn(); ring(e.x, e.z, 8, '#ffd35c'); note({ ic: a.ic, big: 1, t: `${a.a}: ${p ? "following" : "back on the road with"} ${heroOf(A)}. Heading for ${c.name}`, f: () => { G.sel = G.armies.indexOf(A); msAct('msgo'); } }); if (p) sayM('go'); save(); return; }
  const q = msK(); if (S.w < 2 && q > [.3, .65][S.w]) { S.w++; msVague(A, .42, "Kidnappers"); note({ ic: 'skull', big: 1, t: `${heroOf(A)} is under attack on the road`, f: () => look(A.x, A.z) }); }
  if (c.o === 0 && Math.hypot(A.x - c.x, A.z - c.z) < 13) { for (const u of L) { if (u.ame) flyer(u, 'soul', 1); burst(u.x, 1.2, u.z, '#ffd98a', 5, 4); u.dead = 1; } G.U = G.U.filter(u => !u.dead); G.expe = G.expe.filter(x => x !== e); if (e.lab) e.lab.remove(); S.ok = 1; }
}
// à chaque image, le groupe marche juste derrière l'armée
{ const f = rangs; rangs = dt => { const e = G.ms && G.ms.k === 'cort' && msE(), A = e && cortA(e); if (e) { e.siege = null; e.o = 'hold'; } if (A) { const s = Math.sin(A.fr || 0), c = Math.cos(A.fr || 0), dx = A.x - s * 6 - e.x, dz = A.z + (A.hz || 0) - c * 6 - e.z, l = Math.hypot(dx, dz); if (l > 45) { e.x += dx; e.z += dz; for (const u of expU(e.id)) { u.x += dx; u.z += dz; } } else if (l > .05) { const k = Math.min(1, 9 * dt / l); e.x += dx * k; e.z += dz * k; } e.n = e.tg = A.n; } f(dt); }; }
{ const f = mnHtml; mnHtml = () => { const h = f(); if (!h || mnA || !G.ms || G.ms.k !== 'cort' || G.ms.ok || !msEn()) return h; const e = msE(), t = mnO[0] === 'c' && !G.ms.go && G.ms.L[0].c === +mnO.slice(1) ? "They are waiting for you here" : mnO[0] === 'a' && e && e.A && e.A === G.armies[+mnO.slice(1)] ? "With this army" : ''; return t ? h.replace('</header>', `</header><p class="mso">${ic(msA().ic, 22)}<b>${msA().a}</b> ${t}</p>`) : h; }; }
/* ---------- CE QUE ÇA CHANGE, ET CHEZ QUI ---------- */
const fxC = (p, n, t) => `<i class="fxi ${n < 0 ? 'fxd' : 'fxu'}">${p}<span>${t} ${n > 0 ? '+' : '−'}${Math.abs(n)}</span></i>`, fxP = h => ART.portrait[h] ? `<img src="${ART.portrait[h]}" alt="">` : '', fxNm = h => HEROES[h] ? HEROES[h].n : DEITY[h] ? DEITY[h].n : GODS[h] ? GODS[h].name : '';
// d'abord la personne en face, puis ta réputation, puis l'humeur de ton dieu
function fxRow(k, f, w, k2) {
  const L = [], dn = w ? lnN(k2) : 0; if (dn) L.push(fxC(fxP(w), dn, fxNm(w))); if (f && f.fx && PEOPLES[f.fx[0]]) { const [p, n] = f.fx; L.push(fxC(ic(PEOPLES[p].ic, 19), n, vilK(p)[0] ? vilK(p)[0].name : PEOPLES[p].n)); } else if (f && f.fx) { const [h, n] = f.fx; if (n === '?') L.push(`<i class="fxi">${fxP(h)}<span>${fxNm(h)}?</span></i>`); else if (n) L.push(fxC(fxP(h), n, fxNm(h))); }
  if (f && f.gain) L.push(fxC(ic(resO().ic, 19), f.gain, resO().n)); const T = TFX[k]; if (T && G && !G.demo && G.th) { if (T.rp > 0) L.push(fxC(ic('coeur', 19), T.rp, "Loved")); if (T.rp < 0) L.push(`<i class="fxi fxd">${ic('poing', 19)}<span>Feared +${-T.rp}</span></i>`); if (T.jg) L.push(fxC(ic(HUMD[G.god].ic, 19), T.jg, HUMD[G.god].n)); if (T.or) L.push(fxC(ic(resO().ic, 19), T.or, resO().n)); } return L.length ? `<small class="fxr">${L.join('')}</small>` : '';
}
// la première fois, on explique ce que veulent dire ces mots
{ const f = tonFx; tonFx = k => { f(k); const T = TFX[k]; if (T && T.rp && G && G.th && !G.demo && !store.get('rpx')) { store.set('rpx', 1); setTimeout(() => G && !G.over && note({ ic: 'coeur', big: 1, t: "Loved or feared, that is your reputation. Tap here to see what it changes", f: () => dieuSheet() }), 1200); } }; }

// La terre de chacun : d'où viennent tes héros, ce qui arrive là-bas, et ce qu'il leur reste à faire. Les murs protègent aussi l'ennemi. Et on ne sait rien d'un dieu qu'on n'a jamais croisé.
/* ---------- CHEZ QUI ---------- */
// ceux qui n'ont pas de quête ont quand même une terre
const NATV = { achille: 'Dodone', heracles: 'Argos', jason: 'Dodone', sigurd: 'Hedeby', hervor: 'Olbia', starkad: 'Hleiðra' };
const deV = n => LANG === 'en' ? n : (/^[AEIOUÉÈHÓ]/.test(n) && !/^(Hl|Hö)/.test(n) ? 'd\'' : 'de ') + n;
const natOk = () => !!(G && G.th && !G.demo && !TUT && !G.over), natL = () => [hero0(), ...G.court].filter(h => QH[h] || NATV[h]), natC = h => QH[h] ? qhV(h) : G.cities.find(c => c.name === NATV[h]), natDe = c => natOk() ? natL().filter(h => natC(h) === c) : [], natS = h => (G.nat = G.nat || {})[h] = G.nat[h] || { H: [] };
const natEv = (h, k) => { const S = natS(h); S.H.unshift([k, Math.round(G.t)]); S.H.length = Math.min(3, S.H.length); };
const NATE = { att: ['att', 'Attaquée', 'r'], sauv: ['shield', 'Défendue par toi', 'v'], tenu: ['wall', 'Elle a tenu bon', 'v'], laisse: ['drain', 'Laissée seule', 'r'], pris: ['skull', 'Tombée', 'r'], libre: ['flag', 'Ville libérée', 'v'] };
/* qui marche dessus, ou l'assiège déjà */
const natMal = c => c.sie || G.th.sac[c.i] > G.t || c.o === 0 && c.hit > -2 || G.th.T.some(A => A.c === c.i && A.k !== thO(c) && (A.st === 'sie' || A.st === 'mar' && Math.hypot(A.x - c.x, A.z - c.z) < 70));
function natVa(h) { // un appui, et il part
  const c = natC(h), i = Math.max(0, armyOf(h)), S = natS(h), A = G.armies[i]; if (!c || !A) return; const nv = S.a && !S.rep; S.rep = 1; const s = G.sel; G.sel = i; order('att', c.n); G.sel = s; look(A.x, A.z, 60); if (nv && G.court.includes(h)) loyAdd(h, 8, 1); toast(`${nomNu(h)} part défendre ${c.name}`); save();
}
// chez un héros qui marche avec toi, on n'entre pas en ennemi
const natP = new Set(); let natPG = null; { const f = hostile; hostile = c => c.o === 2 && !c.p && natPG === G && natP.has(c.i) ? false : f(c); }
let natT = 0; function natPas(dt) {
  if (!natOk() || G.pause || DL2 || (natT += dt) < 1) return; natT = 0; natP.clear(); natPG = G; for (const h of natL()) { const q = qhE(h), c = natC(h), S = natS(h); if (c && (q && q.e === 'route' && G.court.includes(h) || S.a && S.rep)) natP.add(c.i); }
  for (const h of natL()) {
    if (G.mor && G.mor[h]) continue; const c = natC(h); if (!c) continue; const S = natS(h), o = c.o + (c.p || ''), mal = natMal(c), cour = G.court.includes(h), im = ART.portrait[h], n = nomNu(h), i = Math.max(0, armyOf(h)), A = G.armies[i];
    if (S.o === undefined) S.o = o; if (A && Math.hypot(A.x - c.x, A.z - c.z) < 45) S.la = G.t;
    if (!S.a && mal && !(S.cd > G.t)) { S.a = 1; S.f = 0; S.rep = S.la > G.t - 3 ? 1 : 0; S.cd = G.t + 260; natEv(h, 'att'); if (!S.rep) { sfx2('horn', .5); S.vuD = S.sait = 0; if (cour && G.st === 'calm' && !cur().fight && !A.fight && !sheetC && !scn && !cine && !ptr.size && $('dip').hidden && !G.pause && !ctOn()) natDial(h); else note({ talk: 1, va: 1, big: 1, h, img: im, t: `${n} : on attaque ${c.name}, chez moi !`, f: () => natDial(h) }); } }
    if (S.o !== o) { const moi = c.o === 0, mieux = moi || thO(c) !== 'foe' && !hostile(c); S.o = o; S.a = 0; natEv(h, mieux ? 'libre' : 'pris'); if (cour) { if (moi) loyAdd(h, 10, 1); else if (!mieux && !S.rep && !S.sait) loyAdd(h, -8, 1); } if (!mieux) note({ big: 1, img: im, t: `${c.name} est tombée. ${gG(h, S.rep ? 'Il veut la reprendre' : 'Il t\'en veut')}`, f: () => natVa(h) }); continue; }
    if (S.a && !mal) { if (!S.f) { S.f = G.t; continue; } if (G.t - S.f < 6) continue; S.a = 0; const la = S.la > G.t - 14; natEv(h, la ? 'sauv' : S.rep ? 'tenu' : 'laisse'); if (la) { if (cour) loyAdd(h, 10, 1); if (c.p && G.ppl[c.p]) rel(c.p, 10); note({ big: 1, bon: 1, img: im, t: `${c.name} est sauvée : ${n} ne l'oubliera pas`, f: () => cour ? loySheet(h) : look(c.x, c.z, 70) }); } else if (cour && !S.rep && !S.sait) loyAdd(h, -5, 1); } else if (mal) S.f = 0;
  }
}
/* ---------- DANS SA FICHE : sa quête, le temps qu'il lui reste, et ce qui s'est passé là-bas ---------- */
const natIl = t => { const s = G.t - t; return s < 60 ? 'à l\'instant' : `il y a ${Math.floor(s / 60)} min`; }, natReste = h => { const q = qhE(h); return q && q.e === 'route' ? Math.max(0, PATI + (q.p || 0) - q.t) : 0; };
function natH(h, court) {
  const c = natOk() && natC(h); if (!c) return ''; const q = qhE(h), rt = q && q.e === 'route' && G.court.includes(h), S = natS(h), u = uH(h), D = u ? dst(near(u.x, u.z), c.n) : 0, r = natReste(h), mal = malV(c), et = S.a ? chp('att', 'Attaquée', 'k-ro') : mal ? chp('skull', 'À l\'ennemi', 'k-ro') : c.o === 0 ? chp('crown', 'À toi', 'k-ve') : chp('paix', 'En paix', 'k-ve');
  if (court && !rt && !S.a) return ''; const L = S.H.filter((e, i) => i < (court ? 1 : 3)).map(([k, t]) => { const E = NATE[k]; return E ? `<li class="${E[2]}">${ic(E[0], 22)}<b>${E[1]}</b><small>${natIl(t)}</small></li>` : ''; }).join('');
  return `<h3 class="grp">${ic(rt ? 'flag' : 'wall', 24)}${rt ? 'Sa quête' : 'Sa terre'}</h3><div class="nath${rt ? ' q' : ''}${S.a ? ' mal' : ''}"><b>${rt ? QH[h].ti : c.name}</b><p class="ntc">${rt ? chp('wall', c.name) : ''}${et}${D > 8 ? pied(D / 5) : ''}</p>${rt ? `<p class="ntc">${chp('hour', `${r > 5 ? mmss(Math.ceil(r / 60) * 60).replace(' min 00', ' min') : 'Il part'}`, r < 600 ? 'k-ro' : 'k-tm')}<s><u style="width:${cl(r / (PATI + (q.p || 0)) * 100, 0, 100)}%" class="${r < 600 ? 'r' : ''}"></u></s></p><p class="ntc">${ic('gift', 22)}${chp('lien', '100', 'k-ve')}${chp('coin', h === 'hogni' ? '+300' : '+100', 'k-ve')}</p>` : ''}${L ? `<ul>${L}</ul>` : ''}</div>`
    + (S.a || rt || !court ? `<div class="czs" style="--n:2">${cz('eye', 'Voir', chp('wall', c.name), '~natv ' + h, { s: 'b' })}${cz(S.a ? 'shield' : 'flag', S.a ? 'Défendre' : 'Y aller', (D > 8 ? pied(D / 5) : '') + (S.a && !S.rep && G.court.includes(h) ? chp('lien', '+8', 'k-ve') : ''), '~natg ' + h, { s: S.a ? 'r' : 'q' })}</div>` : '');
}
{ const f = royAct; royAct = (k, v) => { if (k === 'natv') { const c = natC(v); closeSheet(); if (c) look(c.x, c.z, 90); return 1; } if (k === 'natg') { closeSheet(); if (natS(v).a) natVa(v); else { const c = natC(v), i = Math.max(0, armyOf(v)), s = G.sel; G.sel = i; order('att', c.n); G.sel = s; look(G.armies[i].x, G.armies[i].z, 60); toast(`${nomNu(v)} part pour ${c.name}`); } return 1; } return f(k, v); }; }
{ const f = loyH; loyH = h => { const s = f(h), x = natH(h), i = s.indexOf('<div class="moe'), k = i > 0 ? i : s.indexOf('<button'); return !x ? s : k > 0 ? s.slice(0, k) + x + s.slice(k) : s + x; }; }
{ const f = armee1; armee1 = () => { const h = f(), x = natH(cur().hid || hero0(), 1), i = h.indexOf('<h3 class="grp">'); return !x ? h : i > 0 ? h.slice(0, i) + gG(cur().hid || hero0(), x) + h.slice(i) : h + x; }; }
/* sur la fiche d'une ville : qui vient de là */
{ const f = clair; clair = R0 => { f(R0); if (!natOk() || !sheetC || sheetC.t !== 'city' || !G.cities[sheetC.c]) return; const L = natDe(G.cities[sheetC.c]), hd = R0.querySelector('header'); if (L.length && hd && !R0.querySelector('.natc')) hd.insertAdjacentHTML('afterend', `<p class="natc">${L.map(h => `<span><img src="${ART.portrait[h]}" alt="">${ic('coeur', 20)}<b>La terre ${deV(nomNu(h))}</b></span>`).join('')}</p>`); }; }
{ const f = thStep; thStep = dt => { f(dt); natPas(dt); }; }
{ const f = mondeSave; mondeSave = () => { const r = f(), N = {}; for (const h in G.nat || {}) { const S = G.nat[h]; N[h] = { o: S.o, H: S.H.map(([k, t]) => [k, Math.round(t - G.t)]), cd: Math.max(0, Math.round((S.cd || 0) - G.t)) }; } r.mo = { ...r.mo, nat: N, ren: G.ren || {} }; return r; }; }
{ const f = stratReady; stratReady = sv => { f(sv); const m = sv && sv.mo; G.nat = {}; G.ren = m && m.ren || {}; if (m && m.nat) for (const h in m.nat) { const S = m.nat[h]; if (QH[h] || NATV[h]) G.nat[h] = { o: S.o, H: (S.H || []).filter(e => NATE[e[0]]).map(([k, t]) => [k, G.t + t]), cd: G.t + (S.cd || 0) }; } }; }
/* ---------- CEUX QU'ON N'A PAS RENCONTRÉS ---------- */
// rencontré : il t'a parlé, ou tu es allé chez lui. À partir du quatrième chapitre, tout le monde se connaît
const renD = g => !G.th || g === G.god || g === G.foe && guerreF() || !!(G.ren || {})[g] || G.th.ch >= 3 || G.ally.includes(g) || !!(G.ppl && G.ppl['D' + g] && G.ppl['D' + g].ally), renK = k => !G.th || k === 'me' || (dieuK(k) ? renD(dieuK(k)) : !!(G.ren || {})[k] || !!(G.ppl[k] && (G.ppl[k].ally || G.ppl[k].trade || G.ppl[k].war))), renSet = k => { if (natOk() && k && !(G.ren = G.ren || {})[k]) { G.ren[k] = 1; } };
{ const f = dip; dip = o => { if (natOk() && o && o.img) { const g = Object.keys(DEITY).concat(Object.keys(GODS)).find(g => ART.portrait[g] === o.img); if (g) renSet(g); } return f(o); }; }
{ const f = parole; parole = (L, o) => { if (natOk() && Array.isArray(L)) for (const l of L) if (Array.isArray(l) && (GODS[l[0]] || DEITY[l[0]])) renSet(l[0]); return f(L, o); }; }
{ const f = peopleSheet; peopleSheet = c => { const k = c.p; if (k && natOk() && (!dieuK(k) || joint(k) && connu(k))) renSet(dieuK(k) || k); return f(c); }; }
{ const f = note; note = o => { // pas de nouvelles d'un dieu dont on ignore tout, sauf s'il s'en prend à toi
  if (natOk() && o && o.img && !o.talk) { const g = Object.keys(GODS).concat(Object.keys(DEITY)).find(g => ART.portrait[g] === o.img); if (g && !renD(g) && !G.cities.some(c => c.o === 0 && String(o.t).includes(c.name))) return; } return f(o); }; }
{ const f = dieuxH; dieuxH = () => { if (!G.th) return f(); const s = f(), T = document.createElement('template'); T.innerHTML = s; const L = dieuxJ(), O = [...L.filter(mien), ...L.filter(k => !mien(k))]; [...T.content.querySelectorAll('.dvi')].forEach((e, i) => { const k = O[i]; if (!k || renD(k)) return; const m = mien(k); e.className = 'dvi inc'; e.innerHTML = m ? `<img src="${ART.portrait[k]}" alt=""><b>${DEITY[k].n}<small>Jamais rencontré</small></b><button data-a="~dpar ${k}">Faire connaissance</button>` : `<i class="dnul">?</i><b>Un inconnu<small>Jamais rencontré</small></b>`; }); return T.innerHTML; }; }
/* ---------- L'ENNEMI AUSSI A DES MURS ---------- */
// tant que la muraille tient, sa garnison tire de l'intérieur. À la moitié, c'est la brèche : ils sortent
const gdV = c => G.U.filter(u => u.s && u.gd === c.i && u.hp > 0), brec = c => cmax(c) * .5; let gmT = 0;
function gdSort(c, L) { L.forEach((u, i) => { if (!u.in) return; u.in = 0; const a = i / L.length * 6.28; u.x = c.x + Math.cos(a) * 6; u.z = c.z + Math.sin(a) * 6; u.tg = null; u.rt = 0; }); }
function gdPas(dt) {
  if (!natOk() || (gmT += dt) < .5) return; const d = gmT; gmT = 0;
  for (const c of G.cities) {
    if (c.o === 0 || !c.gOn) { if (c.bre) c.bre = 0; continue; } const L = gdV(c); if (!L.length) continue; if (!hostile(c) || sealed(c)) { gdSort(c, L); continue; }
    if (!c.bre && c.hp < brec(c)) { c.bre = 1; gdSort(c, L); for (const u of L) u.hp *= .7; ring(c.x, c.z, 10, '#ffb070'); debris(c.x, c.z + 4, 12, 9, 0); boom(.5); G.shake = .4; if (vis(c.x, c.z)) banner('La brèche est ouverte', `${c.name} : ${L.length} gardes sortent`, 'cata'); }
    if (c.bre) continue; let D = 0; for (const u of L) { D += dps(u); if (u.in || u.jt || u.hold || u.y > .1 || u.em > 0 || Math.hypot(u.x - c.x, u.z - c.z) > 15) continue; u.in = 1; u.x = c.x; u.z = c.z; u.tg = null; }
    const F = []; each(0, c.x, c.z, 13.5, u => { if (!u.civ && F.length < 24) F.push(u); }); if (!F.length) continue; const n = Math.min(6, 1 + Math.ceil(L.length / 6)); D *= .15 * d / n;
    for (let i = 0; i < n; i++) { const e = F[R() * F.length | 0], a = i / n * 6.28 + G.t; G.proj.push({ k: 0, x: c.x + Math.cos(a) * 2.6, y: 4.6, z: c.z + Math.sin(a) * 2.6, e, t: 0, du: .34 + R() * .12, D }); }
  }
}
{ const f = thStep; thStep = dt => { f(dt); gdPas(dt); }; }

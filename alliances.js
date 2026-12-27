// Les cités libres choisissent leur camp : chaque dieu proche les courtise, elles commercent entre elles, et on peut retourner une alliance.
/* ---------- LES LIENS ENTRE PEUPLES ---------- */
const petit = k => k && !dieuK(k) && G.ppl[k], hachA = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };
const LIENP = [['Amis', '#8dffb0', 'lien'], ['Commerce', '#ffd98a', 'coin'], ['Méfiance', '#ffc07a', 'eye'], ['Rivalité', '#ff8a70', 'att']];
const lienP = (a, b) => { if (G.ppl[a] && G.ppl[b] && G.ppl[a].ally && G.ppl[b].ally) return 0; const v = hachA([a, b].sort().join()) % 100 + (PPAN(a) === PPAN(b) ? 8 : -12); return v > 78 ? 0 : v > 40 ? 1 : v > 14 ? 2 : 3; };
const distP = (a, b) => { let m = 1e9; for (const x of vilK(a)) for (const y of vilK(b)) m = Math.min(m, dst(x.n, y.n)); return m; };
const PRES_D = 330, presP = k => dieuxT().filter(q => vilK(q).length && distP(k, q) < PRES_D), voisP = k => pplK().filter(o => o !== k && !dieuK(o) && distP(k, o) < 260).sort((a, b) => distP(k, a) - distP(k, b)).slice(0, 4);
const inflK = (k, q) => q === 'me' ? G.ppl[k].r : (G.ppl[k].o || {})[q] || 0, protK = k => { const P = G.ppl[k]; return P.ally ? 'me' : P.al || ''; };
const affP = (q, k) => hachA(q + k) % 27 - 13 + (GODS[dieuK(q)].pan === PPAN(k) ? 6 : -10);
/* ---------- CE QU'UN PEUPLE ALLIÉ APPORTE ---------- */
const BONP = { ach: ['sol', '+4 soldats toutes les 2 min'], dan: ['sol', '+4 soldats toutes les 2 min'], att: ['coin', '+30/min en plus'], rus: ['coin', '+30/min en plus'], cre: ['wall', 'Murs et garnisons +12 %'], nai: ['wall', 'Murs et garnisons +12 %'], got: ['poing', 'Dégâts de l\'armée +8 %'], tro: ['shield', 'Blessures −8 %'], thr: ['pas', 'Armées 12 % plus rapides'], fin: ['star', 'Pouvoirs +12 %'] }, bonP = k => BONP[k] || ['coin', '+30/min en plus'];
const aBon = (...L) => { let n = 0; if (G && G.ppl && !G.demo) for (const k of L) if (G.ppl[k] && G.ppl[k].ally && vilK(k).length) n++; return n; };
{ const f = mk.f; mk.f = () => f() * (1 + .08 * aBon('got')); } { const f = mk.d; mk.d = () => f() * (1 + .12 * aBon('fin')); } { const f = mk.m; mk.m = () => f() * (1 + .12 * aBon('cre', 'nai')); }
{ const f = hurt; hurt = (u, d, a, b, c) => f(u, u.s === 0 && G.b8 ? d * .92 : d, a, b, c); }
/* ---------- LE TEMPS QUI PASSE ---------- */
function allPas(d) {
  G.b8 = aBon('tro'); if ((G.alT = (G.alT || 0) - d) > 0) return; G.alT = 6;
  for (const k of pplK()) { const P = G.ppl[k]; if (dieuK(k) || !P) continue; P.o = P.o || {}; const L = presP(k); for (const q in P.o) if (!L.includes(q)) { P.o[q] -= 1; if (P.o[q] <= 0) delete P.o[q]; }
    for (const q of L) { const D = distP(k, q), v = P.o[q] ?? cl(34 - D * .08 + affP(q, k) * .5, 4, 34), cible = cl(84 - D * .17 + affP(q, k), 0, P.ally ? 58 : 92); P.o[q] = v + cl((cible - v) * .03, -.8, P.al && P.al !== q ? .25 : P.r > 40 ? .28 : .5); }
    P.f = Math.round(P.o.foe || 0); let b = '', m = 70; for (const q of L) if (P.o[q] > m) { m = P.o[q]; b = q; }
    if (P.al && (!vilK(P.al).length || (P.o[P.al] || 0) < 52)) { const q = P.al; P.al = ''; ctTer = ''; alHalo(k); if (connuV(k)) note({ ic: PEOPLES[k].ic, t: `${PEOPLES[k].n} : leur alliance avec ${connu(q) ? nomK(q) : 'un dieu lointain'} est rompue`, f: () => gotoP(k) }); }
    if (!P.al && !P.ally && !P.war && b && G.t > 330 && P.r < m && R() < .12) { P.al = b; P.trade = P.trade && P.r > 10 ? 1 : 0; ctTer = ''; alHalo(k); if (connuV(k)) note({ ic: PEOPLES[k].ic, t: `${PEOPLES[k].n} s'allient avec ${connu(b) ? nomK(b) : 'un dieu lointain'}`, f: () => gotoP(k) }); }
    P.foeAlly = P.al === 'foe' && guerreF() ? 1 : 0; if (P.ally && P.r > 74) P.r -= .04;
    if (!P.ally && !P.al && !P.war && P.r >= 70 && !P.pr) { P.pr = 1; note({ talk: 1, ic: PEOPLES[k].ic, t: `${PEOPLES[k].n} te font confiance : ils veulent s'allier avec toi`, f: () => gotoP(k) }); } }
  for (const k in G.ppl) { const P = G.ppl[k]; if (!P.ally || dieuK(k) || !vilK(k).length) continue; G.gold += 6 * (bonP(k)[0] === 'coin' ? .7 : .2) * mk.t(); if (bonP(k)[0] === 'sol' && (P.tS = (P.tS ?? 60) - 6) <= 0) { P.tS = 120; if ((G.sols || 0) < solCap()) { const c = vilK(k)[0]; troupeNeuve(G.army, 4); if (vis(c.x, c.z)) pop(c.x, 6, c.z, '+4', 28, 'sol', '#8dffb0'); log('sol', `${PEOPLES[k].n} t'envoient 4 soldats`); } } }
}
const connuV = k => vilK(k).some(c => known(c.x, c.z)), alHalo = k => { for (const c of vilK(k)) sansOmbre(c, () => halo(c)); };
{ const f = thStep; let t = 0; thStep = dt => { f(dt); if (!G.th || TUT || G.over || G.pause) return; if ((t += dt) < 1) return; const d = t; t = 0; allPas(d); espPas(d); }; }
{ const f = halo; halo = c => { f(c); const P = c.p && G.ppl && G.ppl[c.p]; if (P && P.ally && c.r) c.r.material.color.set(GODS[G.god].col); }; }
/* ---------- LES ESPIONS ---------- */
const ESPION = { hades: ['Une ombre qui écoute', .6], zeus: ['Un aigle trop curieux', .42], hera: ['Un des yeux d\'Argos', .55], hel: ['Un corbeau mort', .5], odin: ['Huginn et Muninn', .7], freyja: ['Un faucon de plumes', .58] };
const espC = k => (G.esp || []).find(e => e.k === k), espP = k => Math.min(.88, ESPION[G.god][1] + (G.court.includes('ulysse') ? .15 : 0) + (G.court.includes('hogni') ? .06 : 0)), cibE = k => { const P = G.ppl[k]; if (P.al) return P.al; let b = '', m = 24; for (const q of presP(k)) if ((P.o || {})[q] > m) { m = P.o[q]; b = q; } return b; }, espCout = () => 45 + Math.round(G.t / 60) * 2;
function espPart(k) { const v = cibE(k); if (!v || espC(k)) return; (G.esp = G.esp || []).push({ k, v, t: 32, T: 32 }); toast(`${ESPION[G.god][0]} part vers ${vilK(k)[0].name}`); save(); }
function espPas(d) {
  for (const e of G.esp || []) { if ((e.t -= d) > 0) continue; e.ok = 1; const P = G.ppl[e.k]; if (!P || !vilK(e.k).length) continue; const Q = PEOPLES[e.k], qui = connu(e.v) ? nomK(e.v) : 'cet inconnu'; if (e.v !== 'foe') G.th.vu[e.v] = 1;
    if (R() < espP(e.k)) { const n = 22 + Math.round(R() * 12); P.o[e.v] = Math.max(0, (P.o[e.v] || 0) - n); const casse = P.al === e.v && P.o[e.v] < 52; P.said = casse ? `${qui} nous mentait depuis le début. C'est fini entre nous.` : `On raconte de drôles de choses sur ${qui}. On va y réfléchir.`; if (casse) { P.al = ''; P.foeAlly = 0; ctTer = ''; alHalo(e.k); } sfx('good', .7); note({ big: 1, ic: 'masque', t: casse ? `Alliance brisée : ${Q.n} quittent ${qui}` : `La rumeur prend : ${qui} perd ${n} de confiance chez ${Q.n}`, f: () => gotoP(e.k) }); }
    else { rel(e.k, -9); if (G.ppl[e.v]) rel(e.v, -10); P.said = 'On a trouvé ton espion caché dans la réserve. Il avait l\'air bête. Toi aussi.'; sfx('bad', .6); note({ big: 1, ic: 'masque', t: `Ton espion s'est fait prendre chez ${Q.n} : −9 de confiance`, f: () => gotoP(e.k) }); } if (sheetC && sheetC.t === 'city' && G.cities[sheetC.c] && G.cities[sheetC.c].p === e.k) openSheet(sheetC); }
  if (G.esp) G.esp = G.esp.filter(e => !e.ok);
}
/* ---------- GAGNER LEUR CONFIANCE : chaque dieu à sa façon ---------- */
const GAGNE = {
  hades: { n: 'Leur rendre un mort', t: 'Une nuit, une famille revoit un des siens', ic: 'soul', c: 50, d: 16, dit: 'Ma mère s\'est assise à table. Elle a ri. Merci pour cette nuit.' },
  zeus: { n: 'Leur envoyer un signe', t: 'Un orage au bon moment, et ils te prient', ic: 'bolt', c: 0, d: 13, cd: 75, dit: 'La foudre est tombée juste à côté du voleur. On a compris le message.' },
  hera: { n: 'Exiger un serment', t: 'Ils jurent, et ils paient. Il faut leur faire peur, ou honneur', ic: 'crown', c: 0, d: 17, cd: 75, fier: 1, dit: 'On a juré devant tout le monde. On s\'en souviendra, et toi aussi.' },
  hel: { n: 'Leur garder une place à table', t: 'Leurs morts mangeront au chaud', ic: 'siege', c: 45, d: 16, dit: 'Alors il y a une chaise pour nous, là-bas ? C\'est bête, mais ça rassure.' },
  odin: { n: 'Leur confier un secret', t: 'Le savoir vaut plus cher que l\'or', ic: 'rune', c: 40, d: 15, dit: 'Comment tu savais ça ? Non. Ne réponds pas. Merci.' },
  freyja: { n: 'Pleurer leurs morts avec eux', t: 'Tes larmes sont en or, et elles sont vraies', ic: 'larme', c: 40, d: 16, dit: 'Personne n\'avait jamais pleuré pour nous. Reste manger.' }
}, gagD = P => Math.max(6, GAGNE[G.god].d - (P.gifts || 0));
const peurH = c => armyF(G.sel) > cityF(c) * .8 && Math.hypot(cur().x - c.x, cur().z - c.z) < 70 || renown() > 34;
/* ---------- LA FICHE D'UNE CITÉ LIBRE ---------- */
const barA = (img, n, v, al, me) => `<span class="alq${me ? ' moi' : ''}">${img}<b>${n}</b></span><s><u class="${v < 0 ? 'ng' : me ? '' : 'fo'}" style="width:${Math.min(100, Math.abs(v))}%"></u><em></em></s><i>${al ? ic('alliance', 22) : ic('lien', 18) + `<b>${String(Math.round(v)).replace('-', '−')}</b>`}</i>`, faceA = q => q === 'me' || connu(q) ? `<img src="${ART.portrait[dieuK(q)]}" alt="">` : `<img src="" alt="" class="nul">`;
// ce que coûte une guerre : leur confiance, celle des autres, le commerce, et la colère de leur protecteur
const gueC = (k, pr) => { const P = G.ppl[k]; return chp('lien', '−' + Math.max(0, Math.round(P.r + 60)), 'k-ro') + chp('gens', '−8', 'k-ro') + (P.trade || P.ally ? chp('coin', '−30/min', 'k-ro') : '') + (pr && pr !== 'me' && pr !== 'foe' && connu(pr) ? chp(DIC[dieuK(pr)] || 'crown', '−22', 'k-ro') : ''); };
function allSheet(c) {
  const k = c.p, P = G.ppl[k], Q = PEOPLES[k], w = relW(P), n = vilK(k).length, pr = protK(k), L = ['me', ...presP(k)].map(q => [q, inflK(k, q)]).sort((a, b) => b[1] - a[1]), V = voisP(k), tr = [...(P.trade || P.ally ? ['me'] : []), ...presP(k).filter(q => inflK(k, q) > 30)], T2 = V.filter(o => lienP(k, o) < 2), G1 = GAGNE[G.god], e = espC(k), cib = cibE(k), nq = q => q === 'me' ? 'Toi' : connu(q) ? nomK(q) : 'Un inconnu';
  let h = `<div class="ppl" style="--h:${Q.col}">${ic(Q.ic, 54)}<div><b>${Q.n}</b><small style="color:${w[1]}">${w[0]}</small><small>${n > 1 ? n + ' villes' : 'Une ville'}</small></div></div><p class="qt">« ${P.said || Q.hi[G.god]} »</p>`;
  h += `<h3>${P.ally ? 'Leur confiance' : 'Qui a leur confiance'}</h3><div class="rel alr">${L.map(([q, v]) => barA(faceA(q), nq(q), v, pr === q, q === 'me')).join('')}</div>`;
  h += `<div class="orv alb"${P.ally ? ' style="--h:#8dffb0"' : ''}>${ic(bonP(k)[0], 38)}<div><b>${P.ally ? 'Ce qu\'ils t\'apportent' : 'S\'ils deviennent tes alliés'}</b><em class="alg2">${bonP(k)[1]}${chp('coin', '+12/min', 'k-ve')}</em></div></div>` + moeurs(k);
  if (V.length || tr.length) h += `<h3 class="dt">Autour d'eux</h3><div class="alv dt">${tr.length || T2.length ? `<div class="alt"><b>Ils commercent avec</b><span>${tr.map(q => faceA(q) + `<i>${nq(q)}</i>`).join('')}${T2.map(o => ic(PEOPLES[o].ic, 24) + `<i>${PEOPLES[o].n}</i>`).join('')}</span></div>` : ''}${V.map(o => { const l = LIENP[lienP(k, o)]; return `<div>${ic(PEOPLES[o].ic, 28)}<b style="color:${PEOPLES[o].col}">${PEOPLES[o].n}</b><em style="color:${l[1]}">${l[0]}</em></div>`; }).join('')}</div>`;
  const O = [], va = cz('flag', 'Attaquer', pied(eta(cur(), c.n)) + frc(cityF(c), 'k-ro'), 'go', { s: 'r', t: 'Prendre la ville de force' }); if (P.war) return h + czs([va, cz('paix', 'Faire la paix', chp('lien', '+50', 'k-ve'), '~pp peace', { c: 120, t: 'Un tribut, et on oublie' })]); if (P.foeAlly) O.push(va);
  if (!P.ally && P.r >= 70) O.push(pr ? cz('alliance', 'Alliance', '', '', { no: `Déjà jurée à ${nq(pr)}` }) : cz('alliance', 'Alliance', chp('coin', '+12/min', 'k-ve') + chp(bonP(k)[0], ''), '~pp ally', { t: 'Ils gardent leurs lois, et leur force est à tes côtés' }));
  if (!P.ally) { const cd = (P.gc || 0) - G.t; O.push(cz(G1.ic, G1.n, chp('lien', '+' + gagD(P), 'k-ve'), '~pp gagne', { c: G1.c, no: cd > 0 ? Math.ceil(cd) + ' s' : '', t: G1.t })); }
  if (!P.trade && !P.ally) O.push(cz('coin', 'Commerce', chp('coin', '+30/min', 'k-ve'), '~pp trade', { no: P.r >= 25 ? '' : 'Dès 25 de confiance', t: 'Une route marchande' }));
  if (P.ally || P.r >= 45) { const cd = (P.mc || 0) - G.t; O.push(cz('sol', 'Guerriers', chp('sol', '+8', 'k-ve') + (P.ally ? '' : chp('lien', '−15', 'k-ro')), '~pp men', { no: cd > 0 ? mmss(cd) : '', t: '8 soldats rejoignent l\'armée choisie' })); }
  if (e) O.push(cz('masque', 'Espion', chp('hour', Math.ceil(e.t) + ' s', 'k-tm'), '', { no: 'Au travail' })); else if (cib) O.push(cz('masque', 'Espion', chp('masque', Math.round(espP(k) * 100) + ' %') + chp('lien', '−9', 'k-ro'), '~pp espion', { c: espCout(), s: 'b', t: `${ESPION[G.god][0]}. ${Math.round(espP(k) * 100)} % de chances de nuire à ${nq(cib)}` }));
  if (!P.ally) { if (!(P.tc > G.t)) O.push(cz('poing', 'Menacer', chp('peur', menP() + ' %') + chp('coin', '+60', 'k-ve') + chp('lien', '−20', 'k-ro'), '~pp threat', { t: `${menP()} % de chances : +60. Sinon −20 de confiance. On te craint davantage` })); O.push(cz('att', 'Guerre', gueC(k, pr), '~pp war', { t: pr && pr !== 'me' ? `${nq(pr)} le prendra très mal` : 'Les autres peuples n\'aimeront pas ça' })); } return h + czs(O);
}
{ const f = peopleSheet; peopleSheet = c => G.th && petit(c.p) ? allSheet(c) : f(c); }
{ const f = peopleAct; peopleAct = (a, cost, btn) => {
  const c = G.cities[sheetC.c], k = c && c.p, P = G.ppl[k]; if (!G.th || !petit(k)) return f(a, cost, btn); if (a === 'ally' && P.al) return; if (cost > G.gold) return bad();
  if (a === 'gagne') { const g = GAGNE[G.god]; if (P.gc > G.t) return; P.gc = G.t + (g.cd || 20); G.gold -= cost; if (g.fier && !peurH(c)) { rel(k, -7); jg(-8); P.said = 'Jurer ? Devant qui ? On ne voit ni ton armée, ni ta gloire. Reviens plus grande.'; sfx('bad', .6); } else { const d = gagD(P); P.gifts = (P.gifts || 0) + 1; rel(k, d); if (g.fier) { G.gold += 35; pop(c.x, 6, c.z, '+35', 30); } if (G.god === 'odin') for (const q of presP(k)) if (q !== 'foe') G.th.vu[q] = 1; jg(g.fier ? 9 : 5); P.said = g.dit; sfx('good', .7); } openSheet(sheetC); return save(); }
  if (a === 'espion') { G.gold -= cost; sfx('click', .7); espPart(k); return openSheet(sheetC); }
  if (a === 'men') { if (P.mc > G.t) return; P.mc = G.t + 150; if (P.ally) P.r = Math.min(100, P.r + 15); }
  const al = P.al; f(a, cost, btn); if (a === 'ally' && P.ally) { P.pr = 1; ctTer = ''; for (const q in P.o || {}) P.o[q] *= .6; jg(15); alHalo(k); banner(PEOPLES[k].n, 'Tes alliés', 'alliance'); } if (a === 'war' && al && al !== 'foe' && G.ppl[al]) rel(al, -22); if (sheetC) openSheet(sheetC); }; }
STAT.allie[3] = 'Elle est de ton côté. Elle garde ses lois, se défend seule, et te donne ses bonus.';
{ const f = relW; relW = P => P.al && P.al !== 'foe' && !P.war ? [connu(P.al) ? 'Allié ' + GVX[dieuK(P.al)] : 'Allié d\'un dieu lointain', '#ffc07a'] : f(P); }
/* ---------- LA CARTE : une terre alliée porte aussi tes couleurs ---------- */
{ const f = ctStep; ctStep = rd => { if (G && G.th) { const s = Object.keys(G.ppl).filter(k => protK(k)).map(k => k + protK(k)).join(); if (G.alS !== s) { G.alS = s; ctTer = ''; } } f(rd); }; }
/* ---------- FONDER UNE CITÉ : chez toi, et à bonne distance ---------- */
const ESPV = () => Math.max(12, WS > 5 ? 34 : WS * 5.4), TERR = () => Math.max(40, WS > 5 ? 170 : WS * 17), hypN = (n, c) => Math.hypot(NODES[n].x - c.x, NODES[n].z - c.z);
const terreA = n => { let b = null, m = 1e9; for (const c of G.cities) { const d = hypN(n, c) * (c.o === 0 ? .92 : 1); if (d < m) { m = d; b = c; } } return b && b.o === 0 && m < TERR(); };
{ const vieux = sites; let cle = '', L = []; sitesT = () => { const k = G.sid + G.cities.map(c => c.o).join('') + G.open.length; if (k === cle) return L; cle = k; const own = G.cities.filter(c => c.o === 0); for (const S of [1, .74]) { const C = []; for (let i = NC + SPOTS.length; i < NODES.length; i++) { if (NODES[i].k !== 1 || G.cities.some(c => c.n === i)) continue; let m = 1e9; for (const c of G.cities) m = Math.min(m, hypN(i, c)); if (m < ESPV() * S || !terreA(i) || SPOTS.some(p => hypN(i, p) < 11) || PADS.some(p => hypN(i, p) < 5) || !own.some(c => dst(c.n, i) < TERR() * 2.2)) continue; C.push([i, m]); } C.sort((a, b) => b[1] - a[1]); L = []; for (const [i] of C) if (L.length < 6 && L.every(j => hypN(i, NODES[j]) > ESPV() * S)) L.push(i); if (L.length) break; } return L; }; }

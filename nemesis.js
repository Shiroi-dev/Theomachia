// Les héros ennemis ne meurent pas : ils reviennent, plus forts, et ils se souviennent. Et quand deux héros se trouvent, ils se battent en duel.
const nemO = h => { const N = G.th ? G.th.nm : {}; return N[h] = N[h] || { lv: 0, d: 0, v: 0, l: '', rep: 0 }; }, FEMH = ['hervor', 'brynhild', 'skadi', 'medee', 'circe'], femH = h => FEMH.includes(h);
const EPI = [['', ''], ['le Balafré', 'la Balafrée'], ['le Revenant', 'la Revenante'], ['l\'Acharné', 'l\'Acharnée'], ['que la mort refuse', 'que la mort refuse']];
const nomNu = h => (HEROES[h] || CHAMP[h] || { n: h }).n, nemNom = h => { const e = EPI[Math.min(4, nemO(h).lv)][femH(h) ? 1 : 0]; return nomNu(h) + (e ? ' ' + e : ''); };
function nemForce(u, h) { const l = nemO(h).lv; u.nem = h; u.mx *= 1 + l * .35; u.hp = u.mx; u.d *= 1 + l * .18; u.sc *= 1 + l * .06; }
// ce qu'ils disent en te retrouvant, selon ce qui s'est passé la dernière fois
const NEMQ = {
  retour: ['{v}. Tu te rappelles ? Moi, tous les jours.', 'Tu m\'as laissé pour mort à {v}. Tu aurais dû vérifier.', 'J\'ai une cicatrice qui porte ton nom. Elle vient de {v}.', 'Encore toi. Encore moi. {v} ne m\'a pas suffi.'],
  retourF: ['{v}. Tu te rappelles ? Moi, tous les jours.', 'Tu m\'as laissée pour morte à {v}. Tu aurais dû vérifier.', 'J\'ai une cicatrice qui porte ton nom. Elle vient de {v}.', 'Encore toi. Encore moi. {v} ne m\'a pas suffi.'],
  gagne: ['La dernière fois, tes hommes ont couru. On recommence ?', 'Je t\'ai déjà fait reculer une fois. J\'ai bien aimé.'],
  fuite: ['Ce n\'est pas fini. Je reviendrai.', 'Retiens mon nom. Tu vas le réentendre.', 'Profites-en. La prochaine fois, je ne tomberai pas.']
};
const nemRep = (h, k) => rnd(NEMQ[k === 'retour' && femH(h) ? 'retourF' : k]).replace('{v}', nemO(h).l || 'Cette bataille'), ouJe = o => { const c = G.cities.slice().sort((a, b) => Math.hypot(a.x - o.x, a.z - o.z) - Math.hypot(b.x - o.x, b.z - o.z))[0]; return c ? c.name || GODS[G.god].cap : ''; };
const nemCri = (h, t) => { const e = $('nemb'); e.innerHTML = `<img src="${ART.portrait[h]}" alt=""><div><b>${nemNom(h)}</b><span>${t}</span></div>`; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); clearTimeout(nemCri.t); nemCri.t = setTimeout(() => e.classList.remove('on'), 5200); sfx2('drums', .5); };
function nemSalut(A) { const N = nemO(A.h); if (N.d) nemCri(A.h, nemRep(A.h, 'retour')); else if (N.v) nemCri(A.h, nemRep(A.h, 'gagne')); }
// il tombe : il s'échappe, et il s'endurcit
function nemChute(h, o) { const N = nemO(h); N.d++; N.lv = Math.min(4, N.lv + 1); N.l = ouJe(o); N.rep = G.t + 230 + R() * 90; nemCri(h, nemRep(h, 'fuite')); G.gold += 90; pop(o.x, 6, o.z, '+90', 32); log('skull', `${nomNu(h)} est vaincu à ${N.l}, et s'enfuit`.replace('est vaincu', femH(h) ? 'est vaincue' : 'est vaincu'), ART.portrait[h]); feat('ares', 30); feat('odin', 10); ring(o.x, o.z, 12, '#ffd35c'); }
function nemFuit(r) { // un rival que tu as vexé : il s'échappe deux fois, la troisième il est à toi
  const N = nemO(r.h); if (N.d >= 2) return 0; G.rv = G.rv.filter(x => x !== r); for (const u of G.U) if (u.gd === r.id) { u.gd = -1; u.hp = Math.min(u.hp, 1); } nemChute(r.h, r); G.rv.push({ h: r.h, id: rid++, on: 0, n: 0, x: 0, z: 0, w: 260 + R() * 80, c: -1, sie: 0 }); return 1;
}
/* ---------- LE DUEL : trois échanges. On lit son geste, on répond avec le bon ---------- */
// frappe < parade < feinte < frappe
const COUP = [['att', 'Frapper'], ['shield', 'Parer'], ['masque', 'Feinter']], BAT = (a, b) => a === b ? 0 : (a === 1 && b === 0 || a === 2 && b === 1 || a === 0 && b === 2) ? 1 : -1; let DL2 = null, nemC = 0;
const heroU = () => G.U.find(u => !u.s && u.k === 'hero' && u.hp > 0);
function nemStep(dt) {
  if (DL2) { nemTour(dt); return; } if ((nemC -= dt) > 0 || G.over || TUT || sheetC || G.pause || scn) return; nemC = .5; const e = $('dub'), H = G.U.filter(u => !u.s && (u.k === 'hero' || u.hid) && u.hp > 0), V = G.U.filter(u => u.s && u.nem && u.hp > 0 && u.y < 1 && !(u.dk > G.t)); let b = null; for (const u of H) for (const v of V) if (Math.hypot(u.x - v.x, u.z - v.z) < 16) b = b || [u, v]; if (!b) { e.classList.remove('on'); return; }
  if (!e.classList.contains('on')) { e.innerHTML = `<img src="${ART.portrait[b[0].hid || hero0()]}" alt=""><span>${ic('att', 34)}<b>Duel</b></span><img src="${ART.portrait[b[1].nem]}" alt="">`; e.classList.add('on'); sfx('horn', .4); } e.onclick = () => { if (b[0].hp > 0 && b[1].hp > 0) nemDuel(b[0], b[1]); };
}
function nemDuel(u, v) {
  $('dub').classList.remove('on'); $('game').classList.add('dl2'); audio(); closeSheet(); DL2 = { u, v, n: 0, a: 0, b: 0, st: 0, t: 1.1, last: -1 }; const e = $('due2'); e.innerHTML = `<div class="dh2"><div><img src="${ART.portrait[u.hid || hero0()]}" alt=""><b>${u.hid ? HEROES[u.hid].n : GODS[G.god].heroName}</b><p></p></div><i>${ic('att', 40)}</i><div><img src="${ART.portrait[v.nem]}" alt=""><b>${nemNom(v.nem)}</b><p></p></div></div><div class="gst"></div><s><u></u></s><div class="cps">${COUP.map(([i, n], k) => `<button data-k="${k}">${ic(i, 46)}<b>${n}</b></button>`).join('')}</div>`; e.hidden = false; e.classList.add('off'); e.onclick = q => { const b = q.target.closest('[data-k]'); if (b && DL2 && DL2.st === 2) nemCoup(+b.dataset.k); }; cam.to = { x: (u.x + v.x) / 2, z: (u.z + v.z) / 2 + 3, d: 32, t: 0 }; nemPts(); horn();
}
const nemPts = () => { const [a, b] = $('due2').querySelectorAll('.dh2 p'); a.innerHTML = '<i class="on"></i>'.repeat(DL2.a) + '<i></i>'.repeat(2 - DL2.a); b.innerHTML = '<i class="on"></i>'.repeat(DL2.b) + '<i></i>'.repeat(2 - DL2.b); };
function nemTour(dt) {
  const D = DL2, e = $('due2'), g = e.querySelector('.gst'), rt = Math.min(.05, Math.max(dt, .001)) / (G.slow > 0 ? .22 : 1); if (G.over) { e.hidden = true; DL2 = null; $('game').classList.remove('dl2'); return; } G.slow = Math.max(G.slow, .12); D.u.hp = Math.max(D.u.hp, D.u.mx * .3); D.v.hp = Math.max(D.v.hp, D.v.mx * .3); const x = (D.u.x + D.v.x) / 2, z = (D.u.z + D.v.z) / 2, a = Math.atan2(D.v.x - D.u.x, D.v.z - D.u.z); D.u.x += (x - Math.sin(a) * 1.5 - D.u.x) * .12; D.u.z += (z - Math.cos(a) * 1.5 - D.u.z) * .12; D.v.x += (x + Math.sin(a) * 1.5 - D.v.x) * .12; D.v.z += (z + Math.cos(a) * 1.5 - D.v.z) * .12; D.u.f = a; D.v.f = a + 3.14;
  if ((D.t -= rt) > 0) { if (D.st === 2) e.querySelector('s u').style.width = D.t / D.T * 100 + '%'; return; }
  const lv = nemO(D.v.nem).lv; if (D.st === 0) { D.k = R() * 3 | 0; if (D.k === D.last && R() < .6) D.k = (D.k + 1) % 3; D.last = D.k; D.st = 1; D.t = Math.max(.5, .95 - lv * .1); g.className = 'gst on'; g.innerHTML = ic(COUP[D.k][0], 74); sfx('sword', .4); e.querySelector('s u').style.width = '100%'; }
  else if (D.st === 1) { g.className = 'gst'; D.st = 2; D.T = D.t = 2.6 - lv * .2; e.classList.remove('off'); buzz(15); }
  else if (D.st === 2) nemCoup(-1); else if (D.st === 3) { if (D.a > 1 || D.b > 1) nemFinD(D.a > 1); else { D.st = 0; D.t = .35; g.className = 'gst'; g.innerHTML = ''; } }
}
function nemCoup(k) { const D = DL2, e = $('due2'), g = e.querySelector('.gst'), r = k < 0 ? -1 : BAT(k, D.k); D.st = 3; D.t = 1; e.classList.add('off'); g.className = 'gst on ' + (r > 0 ? 'ok' : r < 0 ? 'ko' : ''); g.innerHTML = `${k < 0 ? '' : ic(COUP[k][0], 60)}<em>${r > 0 ? 'Touché !' : r < 0 ? k < 0 ? 'Trop tard' : 'Paré' : 'Les lames se bloquent'}</em>${ic(COUP[D.k][0], 60)}`; if (r > 0) { D.a++; D.u.at = 1; ex(D.v.x, D.v.z, 1, GODS[G.god].fx === 'ice' ? 'ice' : 'fire'); sfx('hit', .8); } else if (r < 0) { D.b++; D.v.at = 1; burst(D.u.x, 1.6, D.u.z, '#ff5a3a', 22, 9); sfx('bad', .6); } else { burst((D.u.x + D.v.x) / 2, 1.8, (D.u.z + D.v.z) / 2, '#ffe08a', 26, 10); sfx('sword', .8); } G.shake = .5; buzz(r ? 45 : 20); nemPts(); }
function nemFinD(win) {
  const { u, v } = DL2, h = v.nem; $('due2').hidden = true; DL2 = null; $('game').classList.remove('dl2'); G.slow = 0; nemC = 6; ring(u.x, u.z, 14, win ? '#ffd35c' : '#ff5a3a'); if (win) { say('Son chef est tombé. Ses soldats lâchent leurs armes !'); let n = 0; for (const q of G.U) if (q.s && q.gd === v.gd && q !== v && n++ % 2 === 0) { q.hp = Math.min(q.hp, 1); smoke(q.x, 1, q.z, 1.2, '#8a7a5c'); throwU(q, v.x, v.z, 9, 6, 30); } v.hp = 1; hurt(v, 99, 6, 6, 10); ex(v.x, v.z, 2, 'fire'); flash('#ffd98a'); feat('ares', 25); Qd('rival'); } else { const N = nemO(h); N.v++; u.hp = u.mx * .3; v.dk = G.t + 60; v.hp = Math.min(v.mx, v.hp + v.mx * .4); for (const q of G.U) if (!q.s && q.ar === u.ar && q !== u) q.hp *= .82; nemCri(h, 'C\'est tout ? Relève-toi, et reviens quand tu voudras.'); G.shake = .8; }
}
const nemDraw = (T, dt, pp) => { if (!DL2) return; const x = (DL2.u.x + DL2.v.x) / 2, z = (DL2.u.z + DL2.v.z) / 2; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + T * .6; pp(x + Math.cos(a) * 5, .5 + Math.sin(T * 5 + i) * .2, z + Math.sin(a) * 5, 1.5, cc('#ffb347'), .7); } };
$('cineb').insertAdjacentHTML('beforebegin', '<div id="nemb"></div><button id="dub" aria-label="Provoquer en duel"></button><div id="due2" hidden></div>');

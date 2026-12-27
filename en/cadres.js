// Les cadres sur la carte : de près on lit tout, à mi-distance l'essentiel, de loin un visage contre un visage.
// dans un rond, le soleil ou la lune fait le tour du cadre, la tête au milieu
const ROND = /art\/(?!r_|c_)(hades|zeus|hera|poseidon|ares|apollon|eris|medee|circe|achille|ajax|ulysse|jason|heracles|hel|odin|freyja|thor|loki|baldr|brynhild|skadi|hervor|sigurd|hogni|starkad|inconnu)\.webp/g;
function rondS(s) { return s.replace(ROND, 'art/r_$1.webp'); }
document.addEventListener('load', e => { const i = e.target; if (!i || i.tagName !== 'IMG') return; const s = i.getAttribute('src') || '', n = rondS(s); if (n === s || i.closest('.mni,.cdi')) return; const r = x => x && /%/.test(getComputedStyle(x).borderTopLeftRadius) || x && parseFloat(getComputedStyle(x).borderTopLeftRadius) >= x.offsetWidth * .45 && x.offsetWidth > 0; if (Math.abs(i.offsetWidth - i.offsetHeight) < 4 && (r(i) || r(i.parentNode) && getComputedStyle(i.parentNode).overflow !== 'visible')) i.src = n; }, true);
const cdOn = () => !!(G && G.th && !G.demo && !TUT), cdZ = () => ctOn() ? 2 : 0;
const cdMed = (im, s, c, cl = '') => `<span class="cdm ${cl}" style="--v:${Math.round((s ?? 1) * 100)}%;--cc:${c}"><i>${rondS(im)}</i></span>`, cdImg = h => `<img src="${ART.portrait[h]}" alt="">`;
const cdRouge = '#ff5a3a', cdBleu = '#7cc4ff';
/* ---------- DEUX CADRES FACE À FACE ---------- */
const A2 = (c, i) => G.armies.map((A, k) => k).filter(k => k === i || G.armies[k].siege === c && troops(k));
duelCadre = function (A, i, L, F) {
  const c = A.siege, B = c ? A2(c, i) : [i], chef = B.includes(G.sel) ? G.sel : B[0]; A.cach = chef !== i; if (A.cach) return; let m = 0; const U = []; for (const k of B) { const l = armyU(k); m += force(l, myK(G.armies[k])); U.push(...l); }
  const f = Math.max(1, A.sg && c ? Math.round(cityF(c) + c.hp / 90) : force(F)), v = m / f, o = A.adv = advDe(A, F), g = c && dieuK(thO(c)), s = santeA(i), fs = o.v !== undefined ? o.v : F.length ? F.reduce((n, u) => n + u.hp / u.mx, 0) / F.length : 1; if (g) o.im = cdImg(g); A.lose = v < .6; const e = A.duo;
  const autres = B.filter(k => k !== i).map(k => cdMed(cdImg(G.armies[k].hid || hero0()), santeA(k), 'var(--god)', 'pt')).join('');
  const cote = (cl, im, n, fo, vie, ty, col) => `<div class="cdc ${cl}" style="--cc:${col}"><span class="cdi">${im}<u style="height:${Math.round(vie * 100)}%"></u></span><p><b>${n}</b><em>${ic('sol', 17)}${ty}</em><strong>${ic('poing', 19)}${fo}</strong></p></div>`;
  const h = cote('moi', cdImg(A.hid || hero0()), heroOf(A), m, s, B.reduce((n, k) => n + troops(k), 0) + autres, 'var(--god)') + `<i class="ep">${ic(A.sg && !A.as ? 'tente' : 'att', 32)}</i>` + cote('adv', o.im, o.n, f > 1 ? f : 0, fs, F.length || (c ? sgGa(c) : 0), cdRouge) + `<s><u style="width:${m / (m + f) * 100}%"></u></s>`;
  e.className = 'lb duo' + (A.lose ? ' ko' : v > 1.05 ? ' ok' : ''); if (e.v !== h) { e.v = h; e.innerHTML = h; }
};
{ const f = stratLab; stratLab = rd => { f(rd); if (!cdOn()) return; for (const A of G.armies) if (A.cach && A.duo && (A.fight || A.sg)) { A.duo.style.visibility = 'hidden'; A.duo.px = -999; } }; }
/* ---------- QUI EST DANS LA VILLE, QUI EST DEVANT ---------- */
function cdQui(c) { // les tiennes d'abord, puis les amis, puis les ennemis
  const L = []; G.armies.forEach((A, i) => { if (A.here === c && A.n === A.tg && troops(i)) L.push({ k: 'a' + i, im: cdImg(A.hid || hero0()), n: heroOf(A), m: troops(i), f: A.fK > G.t ? A.fo : armyF(i), s: santeA(i), c: 'var(--god)', o: 0 }); });
  for (const A of G.th.T) { if (Math.hypot(A.x - c.x, A.z - c.z) > 24 || !(vis(A.x, A.z) || A.vuC > G.t)) continue; const mal = ennemis('me', A.k) || c.o === 0 && A.st === 'sie' && A.c === c.i; L.push({ k: 't' + A.id, im: A.h ? cdImg(A.h) : dieuK(A.k) ? cdImg(dieuK(A.k)) : ic(PEOPLES[A.k] ? PEOPLES[A.k].ic : 'flag', 26), n: nomK(A.k), m: Math.round(A.men), f: A.fF > G.t ? A.ff : thF(A.men), s: 1, c: mal ? cdRouge : cdBleu, o: mal ? 2 : 1 }); } return L.sort((a, b) => a.o - b.o);
}
let cdT = 0; function cdVilles(rd) {
  if (!cdOn()) return; const go = (cdT -= rd) <= 0, z = cdZ(), ct = ctOn(); if (go) cdT = .3;
  for (const c of G.cities) {
    if (!c.lb) continue; if (go) {
      const kn = known(c.x, c.z), L = kn && !ct ? cdQui(c) : [], N = L.filter(q => q.o === 0 && !G.armies[+q.k.slice(1)].sg), loin = z > 0; c.cdL = L;
      // de loin : une rangée de visages sous le nom de la ville
      let e = c.lb.cdE; const seul = q => q.o || !(G.armies[+q.k.slice(1)].sg || G.armies[+q.k.slice(1)].fight), V = loin ? L.filter(q => seul(q) && (z === 2 || q.o || N.length > 1 || G.armies[+q.k.slice(1)].in)) : [], M = 5, h = V.slice(0, M).map(q => `<span data-k="${q.k}">${cdMed(q.im, q.s, q.c)}${z === 1 ? `<b>${ic('poing', 15)}${q.f}</b>` : ''}</span>`).join('') + (V.length > M ? `<b>+${V.length - M}</b>` : '');
      if (!e || !e.isConnected) { if (h) { e = c.lb.cdE = document.createElement('div'); e.className = 'cdv'; c.lb.append(e); e.v = ''; } } if (e && e.v !== h) { e.v = h; e.innerHTML = h; e.hidden = !h; c.lb.w = undefined; } if (e && h && c.lb.lastElementChild !== e) c.lb.append(e);
      // de près : un seul cadre sous les murs, une ligne par armée
      const P = !loin && c.o === 0 ? N.filter(q => G.armies[+q.k.slice(1)].in) : []; let p = c.cdP; if (P.length && (!p || !p.isConnected)) { p = c.cdP = mkLabel('cdg'); p.v = ''; } if (p) { const k = P.map(q => `<span data-k="${q.k}"${q.k === 'a' + G.sel ? ' class="on"' : ''}>${cdMed(q.im, q.s, q.c)}<b>${q.n}</b><i>${ic('sol', 17)}${q.m}</i><i>${ic('poing', 17)}${q.f}</i></span>`).join(''); if (p.v !== k) { p.v = k; p.innerHTML = k; } p.on = P.length; }
    }
    const p = c.cdP, L = c.cdL || []; if (p) { if (p.on && !ct && cdZ() === 0) { place(p, c.x, .3, c.z + 6.4 * (c.k || 1), 0); } else { p.style.visibility = 'hidden'; p.px = -999; } }
    // ces armées-là n'ont plus besoin de leur étiquette à elles
    if (L.length && !ct) for (const q of L) { const i = +q.k.slice(1); if (q.k[0] === 'a') { const A = G.armies[i], l = armLab[i]; if (l && A && A.in && (z > 0 || p && p.on)) { l.style.visibility = 'hidden'; l.px = -999; } } else if (z > 0) { const A = thId(q.k); if (A && A.lab) { A.lab.style.visibility = 'hidden'; A.lab.px = -999; } } }
  }
}
{ const f = ui; ui = rd => { f(rd); if (G) cdVilles(rd); }; }
/* ---------- TOUCHER UN VISAGE, C'EST TOUCHER L'ARMÉE ---------- */
const cdSous = (x, y) => { if (!cdOn() || ctOn()) return null; for (const c of G.cities) for (const e of [c.lb && c.lb.cdE, c.cdP]) { if (!e || !e.isConnected || e.hidden || (e.style.visibility || e.parentNode.style.visibility) === 'hidden') continue; for (const s of e.children) { const r = s.getBoundingClientRect(); if (s.dataset.k && r.width && x > r.left - 3 && x < r.right + 3 && y > r.top - 4 && y < r.bottom + 4) return s.dataset.k; } } return null; };
{ const f = tap; tap = (x, y) => { if (!G || G.pause || TUT || G.pp || G.found || G.arm >= 0) return f(x, y); const k = cdSous(x, y); if (!k) return f(x, y); mnFin(); sfx('click', .5); if (k[0] === 't') return armS(thId(k)); selArmy(+k.slice(1), 1); aTab = 'e'; openSheet({ t: 'camp' }); }; }
{ const f = pickArmy; pickArmy = (x, y) => { const i = f(x, y); if (i >= 0 || !G || G.pp || TUT || mnCt()) return i; const k = cdSous(x, y); return k && k[0] === 'a' ? +k.slice(1) : i; }; }
/* ---------- SUR LA GRANDE CARTE : sous la ville, ceux qui y sont, et contre qui ---------- */
{ const f = ctJetons; ctJetons = () => {
  if (!cdOn()) return f(); const H = []; ctW++; for (const c of G.cities) { if (!known(c.x, c.z)) continue; const L = cdQui(c); if (!L.length) continue; const A = L.filter(q => q.o < 2), B = L.filter(q => q.o === 2), bat = A.some(q => q.k[0] === 'a' && (G.armies[+q.k.slice(1)].sg || G.armies[+q.k.slice(1)].fight)), v = q => cdMed(q.im, q.s, q.c); ctTok('g' + c.i, A.slice(0, 4).map(v).join('') + (B.length || bat ? ic(bat && !A.some(q => q.k[0] === 'a' && G.armies[+q.k.slice(1)].as) ? 'tente' : 'att', 22) : '') + B.slice(0, 4).map(v).join('') + (bat && !B.length ? cdMed(dieuK(thO(c)) ? cdImg(dieuK(thO(c))) : ic(PEOPLES[c.p] ? PEOPLES[c.p].ic : 'wall', 22), c.hp / cmax(c), cdRouge) : ''), '#ffd98a', c.x, c.z, 'tgrp'); H.push(...L.map(q => q.k)); } ctW--;
  f(); for (const k of H) { const e = ctTk.get(k); if (e) e.style.visibility = 'hidden'; }
}; }

// L'écran : une disposition d'aujourd'hui, avec les cadres d'avant. Ce qui n'a rien à dire se replie tout seul.
/* ---------- ACCUEIL ---------- */
$('resume').onclick = () => { audio(); const r = RUNS.all()[0]; if (r) return resumeRun(r); sfx('click', .6); MODE = 'libre'; showMenu('gods'); };
function accueilUI(r) { const b = $('resume'); b.hidden = false; if (!r) b.innerHTML = `${ic('play', 40)}<b>Play</b><span>Choose your god, and march to war</span>`; else b.innerHTML = `${ic('play', 40)}<b>Resume</b><span>${runName(r)}, horde ${r.wave + 1}</span>`; for (const [k, g] of [['hcp', 'hades'], ['hfr', 'odin'], ['hnet', 'loki']]) $(k).style.setProperty('--im', `url(${ART.portrait[g]})`); }
/* ---------- EN JEU : on range ---------- */
$('pau').before($('wave')); $('mapb').after($('tmp')); $('dieu').after($('nbar')); $('ord').prepend($('armt')); $('hud').append($('armd')); $('armt').innerHTML = '<img alt=""><em></em><b></b>'; $('mapb').insertAdjacentHTML('beforeend', "<small>Map</small>");
$('armt').onclick = () => { if (!G || G.over || G.demo) return; sfx('click', .5); if (G.armies.length < 2 && !G.court.length) { aTab = 'e'; armOpen(false); return openSheet({ t: 'camp' }); } closeSheet(); armOpen(!$('armd').classList.contains('on')); };
// un mot par pouvoir : on sait ce qu'on touche avant de toucher
const PWC = { hades: ["River", "Cerberus", "Hands", "Dead", "Cup"], zeus: ["Bolt", "Storm", "Eagles", "Columns", "Aegis"], hera: ['Argos', "Hydra", "Jealousy", 'Verdict', "Milk"], hel: ["Ship", "Winter", 'Famine', "Graves", "Horn"], odin: ["Spear", 'Valkyries', "Ravens", 'Runes', "Feast"], freyja: ["Falcon", 'Lynx', "Gold", 'Seiðr', "Necklace"] };
const pwNoms = () => { for (const i of [0, 1]) $('p' + i).parentElement.dataset.n = PWC[G.god][i]; };
function ecranStep() { // quatre fois par seconde : le portrait de l'armée choisie, ses soldats, sa santé
  const A = cur(), e = $('armt'), s = ART.portrait[A.hid || GODS[G.god].hero], h = Math.round(santeA(G.sel) * 100), n = String(troops(G.sel)); if (e.firstChild.src !== s) e.firstChild.src = s; if (e.children[1].textContent !== n) e.children[1].textContent = n; e.style.setProperty('--v', h * 3.6 + 'deg'); e.style.setProperty('--vc', h > 60 ? '#8dffb0' : h > 35 ? '#ffc060' : '#ff5a3a');
}
/* ---------- UNE HORDE S'ANNONCE EN GRAND, PUIS SE RÉDUIT À UN ROND ---------- */
let frVu = new Map(), frG = null; function frOuv(f) { if (frG !== G) { frG = G; frVu.clear(); } const k = f.c + f.to + (f.s > 0 ? 0 : 1) + G.wave, t = performance.now(); if (!frVu.has(k)) { if (frVu.size > 60) frVu.clear(); frVu.set(k, t); } return t - frVu.get(k) < 4200; }
/* ---------- LES FICHES SE FERMENT D'UN GESTE VERS LE BAS ---------- */
{ const S = $('sheet'); let y0 = 0, on = 0, d = 0; S.addEventListener('touchstart', e => { on = !!e.target.closest('header') && !e.target.closest('button') && !(TUT && TUT.on); y0 = e.touches[0].clientY; d = 0; }, { passive: true }); S.addEventListener('touchmove', e => { if (!on) return; d = Math.max(0, e.touches[0].clientY - y0); S.style.transform = d > 4 ? `translateY(${d}px)` : ''; if (d > 4 && e.cancelable) e.preventDefault(); }, { passive: false }); for (const t of ['touchend', 'touchcancel']) S.addEventListener(t, () => { if (!on) return; on = 0; S.style.transform = ''; if (d > 80) { sfx('click', .4); closeSheet(); } }); }
/* ---------- LE COMBO, LÀ OÙ ÇA TOMBE ---------- */
const CBT = [[8, "Chain", '#ffe2a0', '#ff8a3c', 0], [20, 'Massacre', '#ffc060', '#ff6a2a', 5], [40, 'Carnage', '#ff9a5a', '#ff3a1a', 10], [70, "Slaughter", '#ff7a5a', '#ff2a4a', 20], [110, "Divine wrath", '#fff6d0', '', 40]], CB = { x: 0, z: 0, n: 0, k: -1, sx: 0, sy: 0, g: null, t: 0, h: '' };
// chaque mort tire le combo vers elle ; à chaque palier, ça explose à cet endroit
function comboK(u) {
  if (G.demo) return; if (CB.g !== G || G.combo < 2) { CB.g = G; CB.k = -1; CB.x = u.x; CB.z = u.z; } CB.x = lerp(CB.x, u.x, .3); CB.z = lerp(CB.z, u.z, .3); const k = CBT.findLastIndex(c => G.combo >= c[0]); if (k <= CB.k) return; CB.k = k; CB.h = ''; if (!k) return;
  const [, , , c0, g] = CBT[k], c = c0 || GODS[G.god].col, x = CB.x, z = CB.z; G.souls += g; CB.g2 = g; CB.t2 = 1.4; const n = OPT.eco ? 1 : 1 + k; ex(x, z, .9 + k * .45, froidG(G.god) ? 'ice' : k === 4 ? 'soul' : 'fire', .8); for (let i = 0; i < n; i++) G.q.push({ t: .1 + i * .11, f: () => { const a = R() * 6.28, r = 2 + R() * 3; ex(x + Math.cos(a) * r, z + Math.sin(a) * r, .7 + k * .2, 'fire', .6); } }); ring(x, z, 6 + k * 3, c); ring(x, z, 3 + k * 2, '#fff6d0'); burst(x, 2, z, c, OPT.eco ? 14 : 16 + k * 10, 9 + k * 2); G.shake = Math.max(G.shake, calmMotion ? 0 : .16 + k * .1); if (k > 2) flash(c); if (k > 3) G.slow = Math.max(G.slow, .25); boom(.35 + k * .15); buzz([20 + k * 10, 20, 30 + k * 15]);
}
function comboUI(rd) {
  const e = $('combo'), on = G.combo > 7 && CB.g === G; if (!on) { if (e.style.opacity !== '0') e.style.opacity = 0; CB.n = 0; if (G.combo < 1) CB.k = -1; return; }
  const T = CBT[Math.max(0, CB.k)], s = scr(CB.x, 7, CB.z), x = cl(s[0], 96, W - 96), y = cl(s[1] - 34, H > 480 ? 250 : 120, H - (H > 480 ? 250 : 130)), neu = e.style.opacity !== '1'; CB.sx = neu ? x : lerp(CB.sx, x, Math.min(1, rd * 7)); CB.sy = neu ? y : lerp(CB.sy, y, Math.min(1, rd * 7)); e.style.transform = `translate(${CB.sx | 0}px,${CB.sy | 0}px)`; e.style.opacity = 1; if (CB.t2 > 0) CB.t2 -= rd;
  const h = `<div><b>${G.combo}</b><small>${T[1]}</small>${CB.t2 > 0 ? `<em>+${CB.g2}${ic('coin', 22)}</em>` : ''}<s><u></u></s></div>`; if (CB.h !== h) { CB.h = h; e.innerHTML = h; e.style.fontSize = Math.min(64, 34 + CB.k * 6 + G.combo * .08) + 'px'; e.style.setProperty('--cc', T[2]); e.style.setProperty('--cg', T[3] || GODS[G.god].col); }
  e.querySelector('u').style.width = cl(G.comboT / 1.5, 0, 1) * 100 + '%'; if (CB.n !== G.combo) { const t = performance.now(), d = CB.n && CBT.some(c => c[0] > CB.n && c[0] <= G.combo); CB.n = G.combo; if (d || t - CB.t > 130) { CB.t = t; e.firstChild.firstChild.animate(d ? [{ transform: 'scale(.6) rotate(-7deg)' }, { transform: 'scale(1.9) rotate(5deg)', offset: .3 }, { transform: 'scale(1)' }] : [{ transform: 'scale(1.32)' }, { transform: 'scale(1)' }], { duration: d ? 480 : 160, easing: 'ease-out' }); } }
}
/* ---------- LES UNITÉS ONT LEUR VRAI VISAGE ---------- */
for (const g in TROUPE) for (const t of TROUPE[g]) if (GODS[g] && GODS[g][t[0]]) t[3] = 'u_' + GODS[g][t[0]];

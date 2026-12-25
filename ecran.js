// L'écran : une disposition d'aujourd'hui, avec les cadres d'avant. Ce qui n'a rien à dire se replie tout seul.
/* ---------- ACCUEIL ---------- */
$('resume').onclick = () => { audio(); const r = RUNS.all()[0]; if (r) return resumeRun(r); sfx('click', .6); MODE = 'libre'; showMenu('gods'); };
function accueilUI(r) { const b = $('resume'); b.hidden = false; if (!r) b.innerHTML = `${ic('play', 40)}<b>Jouer</b><span>Choisis ton dieu, et pars en guerre</span>`; else b.innerHTML = `${ic('play', 40)}<b>Reprendre</b><span>${runName(r)}, horde ${r.wave + 1}</span>`; for (const [k, g] of [['hcp', 'hades'], ['hfr', 'odin'], ['hnet', 'loki']]) $(k).style.setProperty('--im', `url(${ART.portrait[g]})`); }
/* ---------- EN JEU : on range ---------- */
$('pau').before($('wave')); $('mapb').after($('tmp')); $('dieu').after($('nbar')); $('ord').prepend($('armt')); $('hud').append($('armd')); $('armt').innerHTML = '<img alt=""><em></em><b></b>'; $('mapb').insertAdjacentHTML('beforeend', '<small>Carte</small>');
$('armt').onclick = () => { if (!G || G.over || G.demo) return; sfx('click', .5); if (G.armies.length < 2 && !G.court.length) { aTab = 'e'; armOpen(false); return openSheet({ t: 'camp' }); } closeSheet(); armOpen(!$('armd').classList.contains('on')); };
// un mot par pouvoir : on sait ce qu'on touche avant de toucher
const PWC = { hades: ['Fleuve', 'Cerbère', 'Mains', 'Morts', 'Coupe'], zeus: ['Foudre', 'Tempête', 'Aigles', 'Colonnes', 'Égide'], hera: ['Argos', 'Hydre', 'Jalousie', 'Verdict', 'Lait'], hel: ['Navire', 'Hiver', 'Famine', 'Tombes', 'Corne'], odin: ['Lance', 'Valkyries', 'Corbeaux', 'Runes', 'Festin'], freyja: ['Faucon', 'Lynx', 'Or', 'Seiðr', 'Collier'] };
const pwNoms = () => { for (const i of [0, 1]) $('p' + i).parentElement.dataset.n = PWC[G.god][i]; };
function ecranStep() { // quatre fois par seconde : le portrait de l'armée choisie, ses soldats, sa santé
  const A = cur(), e = $('armt'), s = ART.portrait[A.hid || GODS[G.god].hero], h = Math.round(santeA(G.sel) * 100), n = String(troops(G.sel)); if (e.firstChild.src !== s) e.firstChild.src = s; if (e.children[1].textContent !== n) e.children[1].textContent = n; e.style.setProperty('--v', h * 3.6 + 'deg'); e.style.setProperty('--vc', h > 60 ? '#8dffb0' : h > 35 ? '#ffc060' : '#ff5a3a');
}
/* ---------- UNE HORDE S'ANNONCE EN GRAND, PUIS SE RÉDUIT À UN ROND ---------- */
let frVu = new Map(), frG = null; function frOuv(f) { if (frG !== G) { frG = G; frVu.clear(); } const k = f.c + f.to + (f.s > 0 ? 0 : 1) + G.wave, t = performance.now(); if (!frVu.has(k)) { if (frVu.size > 60) frVu.clear(); frVu.set(k, t); } return t - frVu.get(k) < 4200; }
/* ---------- LES FICHES SE FERMENT D'UN GESTE VERS LE BAS ---------- */
{ const S = $('sheet'); let y0 = 0, on = 0, d = 0; S.addEventListener('touchstart', e => { on = !!e.target.closest('header') && !e.target.closest('button') && !(TUT && TUT.on); y0 = e.touches[0].clientY; d = 0; }, { passive: true }); S.addEventListener('touchmove', e => { if (!on) return; d = Math.max(0, e.touches[0].clientY - y0); S.style.transform = d > 4 ? `translateY(${d}px)` : ''; if (d > 4 && e.cancelable) e.preventDefault(); }, { passive: false }); for (const t of ['touchend', 'touchcancel']) S.addEventListener(t, () => { if (!on) return; on = 0; S.style.transform = ''; if (d > 80) { sfx('click', .4); closeSheet(); } }); }

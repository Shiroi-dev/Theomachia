// Parties en cours : plusieurs sauvegardes, reprise, suppression. Et l'entrée de la campagne.
const LOC = LANG === 'en' ? 'en-GB' : 'fr-FR';
const RUNS = { all: () => (store.get('runs') || []).sort((a, b) => b.at - a.at), put(d) { store.set('runs', [d, ...RUNS.all().filter(r => r.id !== d.id)]); }, del(id) { store.set('runs', RUNS.all().filter(r => r.id !== id)); } }, RUNMAX = 10;
{ const o = store.get('run3'); if (o) { RUNS.put({ id: 1, at: Date.now(), ...o }); store.set('run3', null); } } // ancienne sauvegarde unique
const runName = r => { const c = r.camp && campOf(r.camp); return `${GODS[r.god].name}, ${c ? `chapitre ${c.k + 1}` : WORLDS[(r.map || { t: 0 }).t].n}`; };
const when = t => { const d = new Date(t), n = new Date(), h = d.toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' }), k = Math.round((new Date(n.toDateString()) - new Date(d.toDateString())) / 864e5); return k === 0 ? `Aujourd'hui, ${h}` : k === 1 ? `Hier, ${h}` : d.toLocaleDateString(LOC, { day: 'numeric', month: 'long' }); };
function resumeRun(r) { if (!r) return; sel = r.god === 'hel' ? 1 : 0; CAMP = r.camp ? campOf(r.camp) : null; launch(() => newGame(r.god, r)); }
const runsFull = () => { if (RUNS.all().length < RUNMAX) return false; showMenu('runs'); $('runl').insertAdjacentHTML('afterbegin', `<p><b>Tu as déjà ${RUNMAX} parties en cours.</b> Supprimes-en une pour en commencer une autre.</p>`); return true; };
let runDel = 0;
function runsUI() {
  const L = RUNS.all(); $('runl').innerHTML = L.length ? L.map(r => { const c = r.camp && campOf(r.camp), ask = runDel === r.id; return `<div class="run"><img src="${ART.portrait[r.god]}" alt=""><div style="gap:2px"><b>${c ? `Chapitre ${c.k + 1}. ${c.n}` : WORLDS[(r.map || { t: 0 }).t].n}</b><span>${ask ? 'Supprimer cette partie pour toujours ?' : `${c ? 'Campagne' : 'Partie libre'} avec ${GODS[r.god].name}. Vague ${r.wave + 1}${r.nc ? `, ${r.nc} ville${r.nc > 1 ? 's' : ''}` : ''}`}</span>${ask ? '' : `<span style="color:#b9a888">${when(r.at)}</span>`}</div><div>${ask ? `<button data-rd="${r.id}">Supprimer</button><button class="q" data-rk="1">Garder</button>` : `<button data-rr="${r.id}">Reprendre</button><button class="q" data-ra="${r.id}">Supprimer</button>`}</div></div>`; }).join('') : '<p>Aucune partie en cours. Lance une campagne ou une partie libre depuis l\'accueil : elle se sauvegarde toute seule, et tu la retrouveras ici.</p>';
}
$('runl').onclick = e => { const b = e.target.closest('button'); if (!b) return; audio(); const d = b.dataset; sfx('click', .6); if (d.rr) return resumeRun(RUNS.all().find(r => r.id === +d.rr)); if (d.ra) runDel = +d.ra; if (d.rk) runDel = 0; if (d.rd) { RUNS.del(+d.rd); runDel = 0; } runsUI(); };
const campLine = () => { const a = campN('hades'), b = campN('hel'); return a + b ? `Hadès ${a}/5, Hel ${b}/5` : 'Deux histoires de cinq chapitres'; };
function campTabs() { $('campt').innerHTML = ['hades', 'hel'].map((g, i) => `<button data-i="${i}" class="${i === (sel === 1 ? 1 : 0) ? 'on' : ''}" style="--h:${GODS[g].col}"><img src="${ART.portrait[g]}" alt=""><b>${GODS[g].name}</b><span>${campN(g) >= 5 ? 'Histoire terminée' : `${campN(g)} sur 5`}</span></button>`).join(''); }
$('campt').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { sel = +b.dataset.i; sfx('click', .6); campUI(); } };
$('hcp').onclick = () => { audio(); showMenu('camp'); };
// Langue : on enregistre, puis on relance la page, qui charge les textes de la bonne langue
const langUI = () => document.querySelectorAll('[data-lg]').forEach(b => b.classList.toggle('on', b.dataset.lg === LANG)); langUI();
document.addEventListener('click', e => { const b = e.target.closest('[data-lg]'); if (!b || b.dataset.lg === LANG) return; if (G && !G.demo) save(); store.set('lang', b.dataset.lg); location.reload(); });
// Bouton retour d'Android et sortie du jeu : retour ferme ce qui est ouvert, met en pause, revient à l'accueil, puis propose de quitter
const seul = matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches, canQuit = seul && !/iPhone|iPad|iPod/.test(navigator.userAgent);
let garde = 0; const garder = () => { if (garde || $('intro')) return; garde = 1; try { history.pushState({ g: 1 }, ''); } catch (e) { garde = 0; } };
const quitter = () => { $('qt').hidden = false; $('qty').hidden = false; $('qtt').textContent = 'Tes parties sont sauvegardées.'; };
function retour() {
  if (!$('nom').hidden) return; if (!$('rz').hidden) { $('rz').hidden = true; return; } if (!$('qt').hidden) { $('qt').hidden = true; return; } if (!$('cardz').hidden) { $('cardz').hidden = true; return; } if (!$('insth').hidden) { $('insth').hidden = true; return; }
  if (!$('game').hidden && $('menu').hidden) { if (!$('end').hidden || !$('dip').hidden) return; if (!$('wmap').hidden) return wmap(false); if (sheetC) return closeSheet(); return pause($('pz').hidden); }
  const s = SCN.find(k => !$(k).hidden), b = s !== 'home' && $(s).querySelector('.bar [data-go]'); if (b) b.click(); else quitter();
}
addEventListener('popstate', () => { garde = 0; if (retour.fin) return; retour(); if ($('qt').hidden) garder(); });
document.addEventListener('pointerup', () => { if (!retour.fin) garder(); }, { passive: true });
$('quit').onclick = () => { audio(); sfx('click', .6); quitter(); }; $('qtn').onclick = () => { retour.fin = 0; $('qt').hidden = true; garder(); };
$('qty').onclick = () => { if (G && !G.demo) save(); retour.fin = 1; if (SND.ctx) SND.ctx.suspend(); window.close(); setTimeout(() => { if (garde) history.back(); garde = 0; $('qty').hidden = true; $('qtt').textContent = 'Tout est sauvegardé. Appuie sur Retour, ou ferme l\'appli comme d\'habitude.'; }, 400); };
$('qtn').addEventListener('click', () => { if (SND.ctx) SND.ctx.resume(); });
// Remise à zéro : il faut ouvrir la fenêtre, puis garder le doigt appuyé trois secondes. Relâcher annule.
{ let t0 = 0, raf = 0; const b = $('rzy'), u = b.firstChild, stop = () => { t0 = 0; cancelAnimationFrame(raf); u.style.width = '0'; }, fini = () => { stop(); buzz([60, 40, 120]); store.set = () => { }; try { for (const k of Object.keys(localStorage)) if (k.startsWith('pantheons-') && k !== 'pantheons-lang') localStorage.removeItem(k); sessionStorage.clear(); } catch (e) { } location.reload(); };
  const pas = () => { if (!t0) return; const k = (performance.now() - t0) / 3000; u.style.width = Math.min(100, k * 100) + '%'; if (k >= 1) return fini(); raf = requestAnimationFrame(pas); };
  b.addEventListener('pointerdown', e => { e.preventDefault(); t0 = performance.now(); buzz(20); pas(); }); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(k, stop); b.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('blur', stop);
  $('rzn').onclick = () => { stop(); $('rz').hidden = true; }; document.addEventListener('click', e => { if (e.target.closest('[data-rz]')) { sfx('bad', .5); $('rz').hidden = false; } }); }

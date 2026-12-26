// La barre du bas dit l'essentiel : qui, combien, dans quel état. Un toucher déplie toutes tes armées, un viseur t'emmène sur celle que tu as choisie.
$('tmp').insertAdjacentHTML('beforebegin', `<button id="vis" aria-label="See the selected army">${VIS}</button>`);
$('vis').onclick = () => { if (!G || G.over || G.demo || G.pause) return; const A = cur(); armOpen(false); va(A.x, A.z, 46); };
$('armt').onclick = () => { if (!G || G.over || G.demo) return; sfx('click', .5); closeSheet(); armOpen(!$('armd').classList.contains('on')); };
{ const f = armdUI; armdUI = () => { const e = $('armd'), v = e.v; f(); if (e.v === v && e.querySelector('.ro')) return; e.querySelectorAll('.lg').forEach(l => { const b = l.querySelector('[data-i]'); if (b && !l.querySelector('.ro')) l.insertAdjacentHTML('beforeend', `<button class="ro" data-voir="${b.dataset.i}" aria-label="Go and see">${VIS}</button>`); }); }; }
$('armd').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; if (b.dataset.voir) { const A = G.armies[+b.dataset.voir]; selArmy(+b.dataset.voir, 1); armOpen(false); return va(A.x, A.z, 46); }
  if (b.dataset.h) { armOpen(false); return bavarder(b.dataset.h); } if (b.dataset.all) { armOpen(false); return armiesSheet(); }
  const i = +b.dataset.i; if (i === G.sel) { armOpen(false); return openSheet({ t: 'camp' }); } selArmy(i, 1); sfx('click', .5); $('armd').v = ''; armdUI(); // un toucher choisit, un second ouvre la fiche
};
{ const f = royAct; royAct = (k, v) => { if (k === 'ordr') { const A = cur(); A.rl = 0; order(v); buzz(15); openSheet(sheetC); return 1; } return f(k, v); }; }
/* ---------- L'ACCUEIL : cinq onglets, une barre qui ne bouge pas ---------- */
const NAVP = ['home', 'cards', 'sanc', 'net', 'prof'];
{ const f = showMenu; showMenu = n => { f(n); const on = NAVP.includes(n); $('nav').hidden = !on; $('menu').classList.toggle('avn', on); $('nav').querySelectorAll('[data-go]').forEach(b => b.classList.toggle('ici', b.dataset.go === n)); }; }

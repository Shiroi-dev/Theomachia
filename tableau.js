// Le tableau de bord : en bas, l'armée choisie, puis Armées, Royaume et Capitale. Un seul cadre pour tous les boutons.
$('advw').insertAdjacentHTML('beforebegin', '<div id="barre"></div>'); $('barre').append($('armt'), $('mesar'), $('tmp'), $('cap'));
$('armt').innerHTML = `<img alt=""><em></em><span class="an"><strong></strong><span class="ab"><s></s><u></u></span><span class="ae"></span></span><b></b>`;
/* ---------- L'ARMÉE CHOISIE : qui la mène, combien ils sont, dans quel état ---------- */
{ const f = ecranStep; ecranStep = () => {
  f(); const A = cur(), e = $('armt'), h = Math.max(0, Math.min(1, santeA(G.sel))), n = heroOf(A), t = e.querySelector('strong'), [r, u] = e.querySelector('.ab').children, c = h > .6 ? '' : h > .35 ? 'moy' : 'bas'; if (t.textContent !== n) t.textContent = n;
  const p = `scaleX(${h.toFixed(3)})`; if (u.style.transform !== p) u.style.transform = r.style.transform = p; if (u.className !== c) u.className = c;
  const q = troops(G.sel) + '|' + armyF(G.sel), z = e.querySelector('.ae'); if (z.v !== q) { z.v = q; z.innerHTML = `<i>${ic('sol', 17)}${troops(G.sel)}</i><i>${ic('poing', 17)}${armyF(G.sel)}</i>`; }
  e.classList.toggle('duo', G.armies.length > 1); e.classList.toggle('feu', !!A.fight);
}; }
{ const f = misUI; misUI = () => { f(); const e = $('mis'), v = parseFloat(e.style.getPropertyValue('--v')) || 0; e.style.setProperty('--p', (v / 3.6).toFixed(1) + '%'); }; }

// L'accueil : une liste nette, une entrée par ligne. Et les parties : cinq places, qu'on voit toutes.
const SVO = (id, d) => `<svg class="svo" viewBox="0 0 48 48" aria-hidden="true"><g stroke="#140b05" stroke-width="2.4" stroke-linejoin="round">${d.replace(/@/g, 'url(#or)')}</g></svg>`;
const SVG_POU = SVO('p', '<path fill="@" d="M10 15H38L35 44H13Z"/><path fill="@" d="M6 9H42V15H6Z"/><path fill="@" d="M18 4H30V9H18Z"/><path d="M19 21L20 38M24 21V38M29 21L28 38" fill="none" stroke-width="2.6"/>'), SVG_INS = SVO('i', '<path fill="@" d="M12 4H36V44H12Z"/><path fill="#0b0705" d="M16 9H32V36H16Z"/><path fill="@" d="M21.500 12H26.500V21H31L24 30 17 21H21.500Z"/>'), SVG_PLUS = SVO('+', '<path fill="@" d="M20 7H28V20H41V28H28V41H20V28H7V20H20Z"/>'), SVG_OK = SVO('o', '<path fill="@" d="M6 25L13 18 20 26 36 8 43 15 20 40Z"/>'), SVG_NON = SVO('n', '<path fill="@" d="M12 6L24 18 36 6 42 12 30 24 42 36 36 42 24 30 12 42 6 36 18 24 6 12Z"/>');
/* ---------- LES CHIFFRES D'UNE PARTIE ---------- */
const runCh = r => { const n = r.nc || (r.c || []).filter(c => c[0] === 0).length; return `<i>${ic(RES[r.god].ic, 20)}${Math.round(r.gold || 0)}</i><i>${ic('wall', 20)}${n}</i><i>${ic('horn', 20)}${(r.wave || 0) + 1}</i>`; };
/* ---------- LA LISTE ---------- */
$('home').insertAdjacentHTML('beforeend', '<div id="mnl"></div>'); $('inst').insertAdjacentHTML('afterbegin', SVG_INS);
const mnlP = (k, im, n, d = '', cl = '') => `<button data-mn="${k}" class="${cl}"><span class="mni">${im}</span><b>${n}</b>${d}</button>`;
{ const f = accueilUI; accueilUI = r => {
  f(r); const im = g => `<img src="${ART.portrait[g]}" alt="">`, pl = m => `<em>${ic('scroll', 20)}${runsOf(m).length}/${RUNMODE}</em>`, tu = !store.get('tutF');
  $('mnl').innerHTML = (r ? mnlP('resume', im(r.god), 'Continuer', `<em class="rc">${runCh(r)}</em>`, 'go') : '') + (tu ? mnlP('htu', im('inconnu'), 'Apprendre à jouer', '', 'vi' + (r ? '' : ' go2')) : '') + mnlP('hcp', im('hades'), 'Campagne', pl('camp')) + mnlP('hfr', im('odin'), 'Partie libre', pl('libre')) + mnlP('hnet', im('loki'), 'En ligne');
}; }
$('mnl').onclick = e => { const b = e.target.closest('[data-mn]'); if (b) $(b.dataset.mn).click(); };
/* ---------- LES PLACES ---------- */
let plDel = 0; hubUI = function () {
  const C = MODE === 'camp', L = runsOf(MODE), N = Math.max(RUNMODE, L.length); $('hubt').textContent = C ? 'Campagne' : 'Partie libre'; let h = '';
  for (let i = 0; i < N; i++) { const r = L[i]; if (!r) { if (i > L.length) continue; h += `<button class="plc vide une" data-pn="1" aria-label="Nouvelle partie"><span>${SVG_PLUS}</span><b>Nouvelle partie</b></button>`; continue; }
    const c = campR(r), d = plDel === r.id; h += `<div class="plc${d ? ' sup' : ''}" data-id="${r.id}"><button class="pla" data-pl="${r.id}" aria-label="Charger"><span class="mni"><img src="${ART.portrait[r.god]}" alt=""></span><b>${GODS[r.god].name}<small>${c ? `Chapitre ${c.k + 1}` : when(r.at)}</small></b><em>${runCh(r)}</em></button>${d ? `<button class="plx oui" data-py="${r.id}" aria-label="Supprimer">${SVG_POU}</button><button class="plx non" data-pk="1" aria-label="Garder">${SVG_NON}</button>` : `<button class="plx" data-pd="${r.id}" aria-label="Supprimer cette partie">${SVG_POU}</button>`}</div>`; }
  $('hubl').innerHTML = h; $('hub').querySelector('.bar').lastElementChild.innerHTML = `<i class="nbl">${ic('scroll', 26)}${L.length}/${N}</i>`;
};
$('hubl').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset; audio(); if (d.pn) { plDel = 0; sfx('click', .6); return showMenu('gods'); } if (d.pl) { if (plDel) { plDel = 0; sfx('click', .5); return hubUI(); } sfx('click', .6); return resumeRun(RUNS.all().find(r => r.id === +d.pl)); }
  if (d.pd) { plDel = +d.pd; sfx('bad', .5); buzz(25); return hubUI(); } if (d.pk) { plDel = 0; sfx('click', .5); return hubUI(); }
  if (d.py) { const p = b.closest('.plc'); sfx('fire', .5); buzz([30, 30, 60]); p.classList.add('part'); setTimeout(() => { RUNS.del(+d.py); plDel = 0; if (!$('hub').hidden) hubUI(); }, 380); }
};
{ const f = showMenu; showMenu = n => { plDel = 0; if (n === 'runs') { MODE = runMode || (RUNS.all()[0] && RUNS.all()[0].camp ? 'camp' : 'libre'); n = 'hub'; } f(n); }; }

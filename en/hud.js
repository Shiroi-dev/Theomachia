// Haut de l'écran allégé : armées en déroulé, ordre du dieu en banderole, journal et carte à droite.
const armOpen = v => { const e = $('armd'); e.classList.toggle('on', v); $('arm').parentElement.classList.toggle('open', v); if (v) armdUI(); };
const ORDN = { att: ['att', "Attacking"], hold: ['hold', "Holding position"], back: ['back', "Falling back"] };
function armdUI() {
  const h = G.armies.map((A, i) => { const s = Math.round(santeA(i) * 100), o = A.fight ? ['att', "In battle"] : ORDN[A.o] || ORDN.hold, bas = s && s < 45; return `<button data-i="${i}" class="${i === G.sel ? 'on' : ''}"><span class="mdl"><img src="${ART.portrait[A.hid || GODS[G.god].hero]}" alt=""></span><span class="nm"><b>${heroOf(A)}</b><small>${ic(o[0], 18)}${o[1]}</small><i class="${bas ? 'bas' : ''}"><u style="width:${s}%"></u></i></span><span class="ch"><b>${ic('shield', 20)}${troops(i)}</b><small>Force ${armyF(i)}</small></span></button>`; }).join('') + `<button data-all="1" class="tt">${ic('flag', 24)}Manage my armies</button>`;
  if ($('armd').v !== h) { $('armd').v = h; $('armd').innerHTML = h; }
}
$('arm').parentElement.addEventListener('click', e => { if (!G || G.over || G.demo) return; e.stopImmediatePropagation(); sfx('click', .5); closeSheet(); armOpen(!$('armd').classList.contains('on')); }, true);
$('armd').onclick = e => { const b = e.target.closest('button'); if (!b) return; armOpen(false); if (b.dataset.all) return armiesSheet(); selArmy(+b.dataset.i); };
ren.domElement.addEventListener('pointerdown', () => armOpen(false));
/* ---------- LA BANDEROLE ---------- */
let gbK = null, gbG = null; const gbFold = v => { $('goal').classList.toggle('pli', v); store.set('gpli', v ? 1 : 0); };
function goalUI() {
  const C = CAMP && !G.over, t = C ? CAMP.goal.t : `Bring down ${GODS[G.foe].name}`, p = C ? CAMP.goal.p() : `Horde ${G.wave}/${G.W}`, k = t + '|' + p, e = $('goal'); e.hidden = !!(G.demo || G.over);
  if (gbG !== G) { gbG = G; gbK = null; e.classList.toggle('pli', !!store.get('gpli')); } if (gbK === k) return; const neuf = gbK && gbK.split('|')[0] !== t; gbK = k; e.innerHTML = `<div><small>${GODS[G.god].name} commands</small><p><span>${t}</span><b>${p}</b></p></div><i>${ic('laurel', 26)}</i>`; if (neuf) { gbFold(false); e.classList.remove('neuf'); void e.offsetWidth; e.classList.add('neuf'); }
}
$('goal').onclick = () => { sfx('open', .4); gbFold(!$('goal').classList.contains('pli')); };
let hudT = 0; function hudStep(rd) { if (!G || G.demo) return; if ((hudT -= rd) > 0) return; hudT = .25; goalUI(); if ($('armd').classList.contains('on')) { if (G.over || sheetC) armOpen(false); else armdUI(); } }
$('frz').onclick = () => $('tp').onclick();

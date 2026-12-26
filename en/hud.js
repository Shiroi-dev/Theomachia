// Haut de l'écran allégé : armées en déroulé, ordre du dieu en banderole, journal et carte à droite.
const armOpen = v => { const e = $('armd'); e.classList.toggle('on', v); $('armt').classList.toggle('open', v); if (v) armdUI(); };
const ORDN = { att: ['att', "Attacking"], hold: ['hold', "Holding position"], back: ['tente', "Falling back"] };
// ceux qui ont quelque chose à te dire : personne ne leur a parlé depuis la dernière horde
const attend = h => { const u = (G.urg || []).find(u => u.k === h); return u && $('notes').querySelector(`[data-n="${u.id}"]`); }, neuf = h => !!attend(h), aDire = () => [hero0(), ...G.court].filter(neuf);
const causeB = h => capi(h) ? '' : `<button class="cz ${neuf(h) ? 'nw' : ''}" data-h="${h}" aria-label="Talk to ${nomP(h)}">${ic('bulle', 34)}</button>`;
const courL = () => { const L = G.court.filter(h => !G.armies.some(a => a.hid === h)); return L.length ? `<div class="crl">${L.map(h => `<button data-h="${h}" class="${neuf(h) ? 'nw' : ''}"><span class="mdl"><img src="${ART.portrait[h]}" alt=""></span><small>${ic('bulle', 18)}${nomP(h)}</small></button>`).join('')}</div>` : ''; };
function armdUI() {
  const h = G.armies.map((A, i) => { const s = Math.round(santeA(i) * 100), o = A.fight ? ['att', "In battle"] : A.rl ? ROLE[A.rl] : ORDN[A.o] || ORDN.hold, bas = s && s < 45; return `<div class="lg"><button data-i="${i}" class="${i === G.sel ? 'on' : ''}"><span class="mdl"><img src="${ART.portrait[A.hid || GODS[G.god].hero]}" alt=""></span><span class="nm"><b>${heroOf(A)}</b><small>${ic(o[0], 18)}${o[1]}</small><i class="${bas ? 'bas' : ''}"><u style="width:${s}%"></u></i></span><span class="ch"><b>${ic('sol', 20)}${troops(i)}</b><small>Force ${armyF(i)}</small></span></button>${causeB(A.hid || hero0())}</div>`; }).join('') + courL() + `<button data-all="1" class="tt">${ic('flag', 24)}Manage my armies</button>`;
  if ($('armd').v !== h) { $('armd').v = h; $('armd').innerHTML = h; }
}
$('armt').onclick = () => { if (!G || G.over || G.demo) return; sfx('click', .5); closeSheet(); armOpen(!$('armd').classList.contains('on')); };
$('armd').onclick = e => { const b = e.target.closest('button'); if (!b) return; armOpen(false); if (b.dataset.h) return bavarder(b.dataset.h); if (b.dataset.all) return armiesSheet(); selArmy(+b.dataset.i); };
ren.domElement.addEventListener('pointerdown', () => armOpen(false));
/* ---------- LA BANDEROLE ---------- */
let gbK = null, gbG = null; const gbFold = v => { $('goal').classList.toggle('pli', v); store.set('gpli', v ? 1 : 0); };
function goalUI() {
  const C = CAMP && !G.over, t = C ? CAMP.goal.t : `Bring down ${DU.on ? DU.a.n : GODS[G.foe].name}`, p = C ? CAMP.goal.p() : G.th && G.th.lib ? WAYS_TO_WIN().sort((a, b) => b[3] - a[3])[0][4] : `Horde ${G.wave}/${G.W}`, k = t + '|' + p, e = $('goal'); e.hidden = !!(G.demo || G.over);
  if (gbG !== G) { gbG = G; gbK = null; e.classList.toggle('pli', !!store.get('gpli')); } if (gbK === k) return; const neuf = gbK && gbK.split('|')[0] !== t; gbK = k; e.innerHTML = `<div><small>Your design</small><p><span>${teinte(t)}</span><b>${teinte(p)}</b></p></div><i>${ic('laurel', 26)}</i>`; if (neuf) { gbFold(false); e.classList.remove('neuf'); void e.offsetWidth; e.classList.add('neuf'); }
}
$('goal').onclick = () => { if (!G || G.over || G.pause) return; sfx('open', .4); if ($('goal').classList.contains('pli')) return gbFold(false); objSheet(); };
{ let x0 = 0; $('goal').addEventListener('pointerdown', e => { x0 = e.clientX; }); $('goal').addEventListener('pointerup', e => { if (x0 - e.clientX > 34) { gbFold(true); e.stopPropagation(); } }); }
let hudT = 0; function hudStep(rd) { if (!G || G.demo) return; duelStep(rd); vifStep(rd); urgStep(rd); if ((hudT -= rd) > 0) return; hudT = .25; ecranStep(); goalUI(); misUI(); { const n = G.armies.length, b = $('armt'), c = G.armies.some(a => a.fight); b.classList.toggle('cb', c); b.classList.toggle('dit', aDire().length > 0); const t = n > 1 ? n : ''; if (b.lastElementChild.textContent !== String(t)) b.lastElementChild.textContent = t; } if ($('armd').classList.contains('on')) { if (G.over || sheetC) armOpen(false); else armdUI(); } }
$('frz').onclick = () => $('tp').onclick();
/* ---------- UNE FICHE OUVERTE VIT : on ne remplace que ce qui a changé ---------- */
function vif(e, h) {
  const t = document.createElement('template'); t.innerHTML = h; const go = (a, b) => { const A = [...a.childNodes], B = [...b.childNodes]; if (A.length !== B.length) { a.replaceChildren(...B); return; } A.forEach((x, i) => { const y = B[i]; if (x.nodeType !== y.nodeType || x.nodeName !== y.nodeName) return x.replaceWith(y); if (x.nodeType === 3) { if (x.data !== y.data) x.data = y.data; return; } if (x.nodeType !== 1) return; for (const k of y.getAttributeNames()) if (x.getAttribute(k) !== y.getAttribute(k)) x.setAttribute(k, y.getAttribute(k)); for (const k of x.getAttributeNames()) if (!y.hasAttribute(k)) x.removeAttribute(k); go(x, y); }); }; go(e, t.content);
}
let vifT = 0, doigt = 0; addEventListener('pointerdown', () => { doigt = 1; }, true); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { doigt = 0; }, true);
function vifStep(rd) { if (!sheetC || G.over || G.pause || doigt || (vifT -= rd) > 0) return; vifT = .5; openSheet(sheetC, 1); }
/* ---------- TOUCHER SES TROUPES : l'étiquette, le héros ou n'importe quel soldat ---------- */
function pickArmy(x, y) {
  const dans = (e, m) => { if (!e || e.style.visibility === 'hidden') return 0; const r = e.getBoundingClientRect(); return r.width && x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m; }; for (let i = 0; i < armLab.length; i++) if (dans(armLab[i], 9)) return i; if (G.cities.some(c => dans(c.lb, 4))) return -1;
  let b = -1, m = 30; for (const u of G.U) { if (u.s || !(u.ar >= 0) || u.rd >= 0 || u.k === 'dog' || !G.armies[u.ar]) continue; const s = scr(u.x, 1, u.z), d = Math.hypot(s[0] - x, s[1] - y) - (u.k === 'hero' || u.hid ? 12 : 0); if (d < m) { m = d; b = u.ar; } } return b;
}

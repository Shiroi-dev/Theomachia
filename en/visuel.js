// Une seule règle pour l'œil : chaque couleur a un sens, chaque case a un titre, et le détail attend qu'on le demande.
/* ---------- LE CODE COULEUR ---------- */
// v : bien ; r : mal, attaque ; j : quitter ; q : quête ; b : information, temps
const SENS = [['~pp war', 'r'], ['~pp threat', 'r'], ['~pp slur', 'r'], ['~pp', 'v'], ['~msgo', 'q'], ['~msvo', 'q'], ['~msba', 'q'], ['~msob', 'q'], ['~msca', 'q'], ['~qas', 'r'], ['~aso', 'r'], ['~asgo', 'r'], ['~mau', 'r'], ['~ren', 'v'], ['~eng', 'v'], ['~env', 'b'], ['~hor', 'r'], ['~exs', 'r'], ['~merge', 'b'], ['~agr', 'v']], sensA = a => { const s = SENS.find(s => a.startsWith(s[0])); return s ? s[1] : a === 'n' || a === 'V' || a === 'A' ? 'v' : a === 'go' ? 'r' : ''; };
const sensC = c => { if (c.s) return c.s; if (c.main) return 'v'; if (c.i === 'back' || c.f === undip) return 'j'; const t = String(c.t || ''), m = /−\d/.test(t), p = /k-ve/.test(t); return m && !p ? 'r' : p && !m ? 'v' : ''; };
/* ---------- LE DÉTAIL : caché, un appui sur « i » ou un doigt posé sur la case le montre ---------- */
const LONG = 24, clLong = s => String(s).trim().length > LONG;
let dtO = 0;
function clairN(e) { for (const n of [...e.childNodes]) if (n.nodeType === 3 && clLong(n.textContent)) { const i = document.createElement('i'); i.className = 'dt'; n.replaceWith(i); i.append(n); } if (![...e.childNodes].some(n => n.nodeType === 1 ? !n.classList.contains('dt') : n.textContent.trim())) e.classList.add('dt'); }
function clair(R0) {
  for (const b of R0.querySelectorAll('[data-a]')) { const s = sensA(b.dataset.a); if (s) b.classList.add('s-' + s); }
  for (const p of R0.querySelectorAll('p')) if (!p.className && !p.closest('.mis')) p.classList.add('dt');
  for (const s of R0.querySelectorAll('.it>span,.it2>span,.orv span,.hum small,.way>span,.prw>span,.voc button>span,.rch>span')) { const l = [...s.childNodes].reduce((n, x) => n + (x.nodeType === 3 || x.classList && !/ic|chp/.test(x.className) && !x.querySelector('.ic') ? x.textContent.length : 0), 0); if (l > LONG) { if ([...s.childNodes].every(n => n.nodeType === 3 || !n.querySelector || !n.querySelector('.ic') && !n.classList.contains('ic') && !n.classList.contains('chp') && !n.classList.contains('lyb'))) s.classList.add('dt'); else clairN(s); } }
  for (const b of R0.querySelectorAll('.it')) { const s = b.querySelector(':scope>span'); if (!s || !s.textContent.trim() || s.classList.contains('dt')) b.classList.add('sl'); }
  for (const b of R0.querySelectorAll('.it2')) { const s = b.querySelector(':scope>span'); if (s && s.classList.contains('dt')) b.classList.add('sl'); }
  // un titre qui n'a plus rien à montrer se cache avec son détail
  for (const h of R0.querySelectorAll('h3')) { let n = h.nextElementSibling, vu = 0; while (n && n.tagName !== 'H3') { if (!n.classList.contains('dt')) vu = 1; n = n.nextElementSibling; } if (!vu) h.classList.add('dt'); }
  const L = [...R0.children].filter(e => e.tagName !== 'HEADER' && !e.classList.contains('tabs')); if (L.length && L.every(e => e.classList.contains('dt'))) for (const e of L) e.classList.remove('dt');
  const hd = R0.querySelector('header'), x = hd && hd.querySelector('[data-a="x"]'); if (x && R0.querySelector('.dt')) x.insertAdjacentHTML('beforebegin', `<button data-a="~inf" class="dinf${dtO ? ' on' : ''}" aria-label="More details">i</button>`);
}
{ const f = openSheet; openSheet = (s, live) => { f(s, live); if (!sheetC) return; const e = $('sheet'); if (!live) { clair(e); afford(); } const hd = e.querySelector('header'); if (hd) e.style.setProperty('--hh', hd.offsetHeight - 2 + 'px'); e.classList.toggle('dtv', !!dtO); }; }
{ const f = vif; vif = (e, h) => { if (e !== $('sheet')) return f(e, h); f(e, h); }; }
{ const f = viseurs; viseurs = R0 => { f(R0); if (R0 !== $('sheet')) clair(R0); }; }
{ const f = royAct; royAct = (k, v) => { if (k === 'inf') { dtO = dtO ? 0 : 1; sfx('click', .5); $('sheet').classList.toggle('dtv', !!dtO); const b = $('sheet').querySelector('.dinf'); if (b) b.classList.toggle('on', !!dtO); return 1; } return f(k, v); }; }
// un doigt qui reste posé : le détail de cette case, dans une bulle
$('game').insertAdjacentHTML('beforeend', '<div id="bdt" hidden></div>'); let bdT = 0, bdV = 0, bdP = null; const bdFin = () => { clearTimeout(bdT); $('bdt').hidden = true; };
$('sheet').addEventListener('pointerdown', e => { bdFin(); bdV = 0; const b = e.target.closest('[data-a],.it2,.orv,.way,.rch'); if (!b || dtO) return; const L = [...b.querySelectorAll('.dt')].map(d => d.textContent.trim()).filter(Boolean); if (!L.length) return; bdP = [e.clientX, e.clientY]; bdT = setTimeout(() => { bdV = 1; buzz(12); const q = $('bdt'), r = b.getBoundingClientRect(); q.textContent = L.join(' '); q.hidden = false; const h = q.offsetHeight, w = q.offsetWidth; q.style.left = cl(r.left + r.width / 2 - w / 2, 8, W - w - 8) + 'px'; q.style.top = (r.top - h - 10 > 8 ? r.top - h - 10 : Math.min(H - h - 8, r.bottom + 10)) + 'px'; }, 420); });
$('sheet').addEventListener('pointermove', e => { if (bdP && Math.hypot(e.clientX - bdP[0], e.clientY - bdP[1]) > 12) bdFin(); });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { clearTimeout(bdT); if (bdV) setTimeout(() => { bdV = 0; $('bdt').hidden = true; }, 1600); });
$('sheet').addEventListener('click', e => { if (bdV) { bdV = 0; e.stopPropagation(); e.preventDefault(); } }, true); $('sheet').addEventListener('contextmenu', e => e.preventDefault());
/* ---------- LES RÉGLAGES : une ligne par option, l'explication à la demande ---------- */
{ const b = $('opts').querySelector('.bar'); b.lastElementChild.outerHTML = "<button class=\"pl dinf\" data-inf=\"1\" aria-label=\"More details\">i</button>"; b.addEventListener('click', e => { if (!e.target.closest('[data-inf]')) return; e.stopPropagation(); sfx('click', .5); const o = $('opts').classList.toggle('dtv'); b.querySelector('.dinf').classList.toggle('on', o); }); }

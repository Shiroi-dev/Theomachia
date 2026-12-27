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
  for (const b of R0.querySelectorAll('[data-a]')) { const s = sensA(b.dataset.a); if (s && !/\bs-[vrjqb]\b/.test(b.className)) b.classList.add('s-' + s); }
  for (const p of R0.querySelectorAll('p')) if (!p.className && !p.closest('.mis,.chs')) p.classList.add('dt');
  for (const s of R0.querySelectorAll('.it>span,.it2:not(.don)>span,.orv span,.hum small,.way>span,.prw>span,.voc button>span')) { const l = [...s.childNodes].reduce((n, x) => n + (x.nodeType === 3 || x.classList && !/ic|chp/.test(x.className) && !x.querySelector('.ic') ? x.textContent.length : 0), 0); if (l > LONG) { if ([...s.childNodes].every(n => n.nodeType === 3 || !n.querySelector || !n.querySelector('.ic') && !n.classList.contains('ic') && !n.classList.contains('chp') && !n.classList.contains('lyb'))) s.classList.add('dt'); else clairN(s); } }
  for (const b of R0.querySelectorAll('.it')) { const s = b.querySelector(':scope>span'); if (!s || !s.textContent.trim() || s.classList.contains('dt')) b.classList.add('sl'); }
  // un pouvoir : le texte entier attend, seuls ses chiffres restent
  for (const s of R0.querySelectorAll('.it2:not(.don)>span')) { if (s.classList.contains('dt')) continue; const L = [...s.childNodes].filter(n => !(n.nodeType === 1 && (n.tagName === 'SMALL' || /\b(ic|chp)\b/.test(n.className)))); if (L.length && L.reduce((n, x) => n + x.textContent.length, 0) > LONG) { const i = document.createElement('i'); i.className = 'dt'; s.prepend(i); i.append(...L); } }
  for (const b of R0.querySelectorAll('.rch')) { const s = b.querySelector(':scope>span'); if (s && s.classList.contains('dt')) b.classList.add('sl'); }
  for (const b of R0.querySelectorAll('.it2')) { const s = b.querySelector(':scope>span'); if (s && s.classList.contains('dt')) b.classList.add('sl'); }
  // un titre qui n'a plus rien à montrer se cache avec son détail
  for (const h of R0.querySelectorAll('h3')) { let n = h.nextElementSibling, vu = 0; while (n && n.tagName !== 'H3') { if (!n.classList.contains('dt')) vu = 1; n = n.nextElementSibling; } if (!vu) h.classList.add('dt'); }
  const L = [...R0.children].filter(e => e.tagName !== 'HEADER' && !e.classList.contains('tabs') && !e.classList.contains('seg') && !(e.tagName === 'H3' && e.classList.contains('dt'))); if (L.length && L.every(e => e.classList.contains('dt'))) for (const e of L) e.classList.remove('dt');
  const hd = R0.querySelector('header'), x = hd && hd.querySelector('[data-a="x"]'); if (x && R0.querySelector('.dt')) x.insertAdjacentHTML('beforebegin', `<button data-a="~inf" class="dinf${dtO ? ' on' : ''}" aria-label="Plus de détails">i</button>`);
}
{ const f = openSheet; openSheet = (s, live) => { if (!live && aiK) aiFin(); f(s, live); if (!sheetC) return; const e = $('sheet'); if (!live) { clair(e); afford(); } const hd = e.querySelector('header'); if (hd) e.style.setProperty('--hh', hd.offsetHeight - 2 + 'px'); e.classList.toggle('dtv', !!dtO); }; }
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
{ const b = $('opts').querySelector('.bar'); b.lastElementChild.outerHTML = '<button class="pl dinf" data-inf="1" aria-label="Plus de détails">i</button>'; b.addEventListener('click', e => { if (!e.target.closest('[data-inf]')) return; e.stopPropagation(); sfx('click', .5); const o = $('opts').classList.toggle('dtv'); b.querySelector('.dinf').classList.toggle('on', o); }); }
/* ---------- LES MÊMES MOTS PARTOUT : dans les menus aussi, une horde est une attaque ---------- */
const motM = e => { const w = document.createTreeWalker(e, 4); let n; while (n = w.nextNode()) if (/horde/i.test(n.data)) { let t = n.data; for (const [a, b] of MOTA) t = t.replace(a, b); if (t !== n.data) n.data = t; } };
for (const k of ['menu', 'pz', 'end']) { const e = $(k); if (!e) continue; motM(e); new MutationObserver(() => motM(e)).observe(e, { childList: true, subtree: true, characterData: true }); }
{ const f = WAYS_TO_WIN; WAYS_TO_WIN = () => { const W = f(); if (!G.th || !CAMP || libG()) return W; const c = G.cities[4]; W[0] = ['war', 'Guerre', `Prends ${c.name}. ${sealed(c) ? 'Les sceaux tombent au dernier acte.' : 'Son sceau est brisé.'}`, (CAMP.k + Math.min(1, (G.gs || 0) / 3)) / 5, `Chapitre ${CAMP.k + 1}/5`]; return W; }; }
/* ---------- RIEN SOUS LES BOUTONS : les étiquettes de la carte laissent la place à l'interface ---------- */
let huR = [], huT = 0; const huLib = (x, y, m = 14) => { const t = performance.now(); if (t - huT > 500) { huT = t; huR = ['top', 'dieu', 'nbar', 'mapb', 'mis', 'puis', 'fro'].map($).filter(e => e && !e.hidden).map(e => (e.id === 'puis' ? e.firstElementChild || e : e).getBoundingClientRect()).filter(r => r.width && r.height && r.height < 140); } return !huR.some(r => x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m); };

// Ce qui s'ouvre petit à petit pendant le tutoriel : rien n'apparaît avant d'avoir été montré.
/* ---------- CE QUI EST OUVERT ---------- */
const PPK = ['res', 'sol', 'ord', 'cite', 'cap', 'tour', 'dieu', 'pw0', 'pw1', 'roy', 'mesar', 'carte', 'mis', 'adv', 'guerre', 'ass', 'evts', 'heros', 'prise', 'dil', 'bouge', 'tout'];
const ppO = k => !G || !G.pp || G.pp.o.includes(k); let ppS = null, ppG = null, ppB = null, ppH = null, ppRaz = 0;
const PPE = { res: '#soulP', sol: '#solP', cap: '#cap', dieu: '#dieu', pw0: '#p0', pw1: '#p1', roy: '#tmp', mesar: '#mesar', carte: '#mapb', mis: '#mis', guerre: '#wave' };
function ppCls() { const g = $('game'); for (const k of PPK) { const o = ppO(k), e = PPE[k] && $(PPE[k].slice(1)); g.classList.toggle('lk-' + k, !o); if (e) { if (k === 'pw0' || k === 'pw1') { e.parentElement.style.removeProperty('display'); if (!o) e.parentElement.style.setProperty('display', 'none', 'important'); } else { e.style.removeProperty('display'); if (!o) e.style.setProperty('display', 'none', 'important'); } } } }
function ppOuvre(L) { const N = (L || []).filter(k => !ppO(k)); if (!N.length) return; G.pp.o.push(...N); ppCls(); for (const k of N) { const e = PPE[k] && $(PPE[k].slice(1)); if (e) { e.classList.remove('ppn'); void e.offsetWidth; e.classList.add('ppn'); setTimeout(() => e.classList.remove('ppn'), 5200); } } if (N.some(k => PPE[k])) sfx('discover', .5); }
/* ---------- LES REPÈRES ---------- */
const ppD = o => Math.hypot(cur().x - o.x, cur().z - o.z);
function ppLumiere() { let b = -1, m = 1e9; for (let n = NC + SPOTS.length; n < NODES.length; n++) { if (NODES[n].k !== 1) continue; const d = dst(G.army.n, n), q = NODES[n]; if (!(d > 13 && d < 30) || G.camps.some(c => Math.hypot(c.x - q.x, c.z - q.z) < 11) || G.cities.some(c => Math.hypot(c.x - q.x, c.z - q.z) < 8)) continue; const s = Math.abs(d - 21) + (dst(n, 3) > dst(G.army.n, 3) ? 20 : 0); if (s < m) { m = s; b = n; } } return b < 0 ? G.cities[0].n : b; }
let PPL = () => [];
const TUT0 = s => { s.r = () => (G.rocs || []).find(o => !o.hold && !o.jt && known(o.x, o.z)); let o = s.r(); if (!o) { o = rocher(cur().x, cur().z, 6, 22); if (o) devoile(o.x, o.z, 10 * WS); } if (o) look(o.x, o.z); G.prC = 0; s.j = G.jets || 0; };
/* ---------- LE FIL ---------- */
function ppFin(saute) { if (!G || !G.pp) return; G.pp = null; ppS = null; ppCls(); ppCache(); if (saute) { note({ ic: 'laurel', big: 1, t: "Everything is unlocked", f: objSheet }); sfx('good', .6); } save(); }
let ppCache = () => { $('tut').hidden = $('spot').hidden = $('doigt').hidden = true; if (ppB) ppB.visible = false; };
let ppTick = () => 0;
function ppSuite(s) { ppOuvre(s.f); if (s.out) s.out(ppS); G.pp.i++; ppS = null; ppCache(); save(); }
{ const f = tutTick; tutTick = () => { if (!G || !G.pp || TUT) return f(); }; }
{ const f = ui; ui = rd => { f(rd); if (G && G.pp && !TUT) ppTick(rd); else if (ppB && ppB.visible) ppB.visible = false; }; }
/* ---------- LE MONDE ATTEND QUE TU SOIS PRÊT ---------- */
{ const f = stratReady; stratReady = sv => { f(sv); G.pp = null; if (!G.demo && G.th) { G.th.g1 = 1; store.set('guideM', 1); } ppG = null; ppCls(); }; }
{ const f = evStep; evStep = dt => { if (ppO('evts')) f(dt); else if (G.mev.length) { G.mevT = 60; f(dt); } }; }
{ const f = roamStep; roamStep = dt => { if (ppO('heros')) f(dt); }; }
{ const f = rivStep; rivStep = dt => { if (ppO('guerre')) f(dt); }; }
{ const f = nemStep; nemStep = dt => { if (ppO('guerre')) f(dt); }; }
{ const f = voyStep; voyStep = dt => { if (ppO('evts')) f(dt); }; }
{ const f = dieuStep; dieuStep = dt => { if (ppO('dil')) f(dt); }; }
{ const f = hoPas; hoPas = dt => { if (ppO('dil')) f(dt); }; }
{ const f = qhPas; qhPas = dt => { if (ppO('heros')) f(dt); }; }
{ const f = dilemme; dilemme = k => ppO('tour') ? f(k) : 0; }
{ const f = asPas; asPas = () => { if (ppO('guerre')) return f(); if (G.th) { G.th.as = null; G.tm = Math.max(G.tm, 90); } }; }
{ const f = msEn; msEn = () => ppO('mis') && f(); }
{ const f = msFl; msFl = () => { if (G.pp && ppS && ppS.on && !ppO('mis')) { const s = ppH && ppH[G.pp.i], b = s && s.but && s.but(ppS); return b ? [b.x, b.z, 'm'] : null; } return f(); }; }
{ const f = hostile; hostile = c => c.o === 2 && !c.p && !ppO('prise') ? false : f(c); }
{ const f = siteL; siteL = () => ppO('tout') ? f() : []; }
{ const f = advice; advice = () => ppO('adv') ? f() : null; }
{ const f = cast; cast = (i, p) => { f(i, p); if (G && G.pp) G.pp.cast = 1; }; }
{ const f = pickArmy; pickArmy = (x, y) => ppO('bouge') ? f(x, y) : -1; }
/* rien ne parle à la place de ton héros tant que l'on apprend */
{ const f = note; note = o => { if (!o.pp && !ppO('evts')) return; return f(o); }; }
{ const f = say; say = (t, b) => { if (!ppO('mis')) return; f(t, b); }; }
/* ---------- CE QUI N'EST PAS ENCORE OUVERT NE S'OUVRE PAS ---------- */
{ const f = openSheet; openSheet = (s, live) => { if (G && G.pp && !TUT && s) { if (s.t === 'roy' && !ppRoy(ALIAS[s.b] || s.b)) s.b = 'vue'; const c = s.t === 'city' && G.cities[s.c]; if (c && c.o === 0 && !ppO('cite') || s.t === 'pad' && !ppO('tour') || s.t === 'roy' && !ppO('roy') || s.t === 'camp' && !ppO('sol') || s.t === 'spot' && !ppO('ord')) return; if (c && c.o !== 0 && !ppO('evts') && !G.tu) { if (ppO('bouge') && !live) order('att', c.n); return; } } f(s, live); }; }
{ const f = vtabs; vtabs = (on, L0) => { const L = L0.filter(([k]) => L0 !== VT || (k === 't' ? ppO('sol') : k === 'a' ? ppO('ass') : 1)); return L.length > 1 ? f(on, L) : ''; }; }
const ppRoy = k => k === 'guerre' ? ppO('guerre') : k === 'temple' ? ppO('mis') : k === 'fate' ? ppO('tout') : 1, ppGens = k => k === 'peuples' ? ppO('evts') : k === 'dieux' ? ppO('carte') : 1;

// Le jour au sud, la nuit au nord, et entre les deux le crépuscule qui avance. Le prologue, Moros, et les deux fins.
/* ---------- LA LUMIÈRE ---------- */
const LUM = { j: ['#ffd9a0', 1.24, '#9cc8e6', .86, '#133540', '#2a5560'], n: ['#a8c4ff', .92, '#687ec4', .80, '#080f26', '#101d42'], c: ['#ff9a6a', 1.06, '#a86cb4', .84, '#26142e', '#4a2748'] }, lumC = {}; for (const k in LUM) lumC[k] = LUM[k].map(v => typeof v === 'string' ? new THREE.Color(v) : v);
const lumT = [new THREE.Color(), 0, new THREE.Color(), 0, new THREE.Color(), new THREE.Color()]; let lumO = 0;
function lumStep() { // plus on avance dans l'histoire, plus le crépuscule mange les deux ciels
  if (!G || !G.th) return; const x = cam.x / TW, z = cam.z / TW + 6.5 - .035 * x - 8.5 * sm(40, 48, x), n = sm(8, -8, z), ch = Math.max(G.th.ch, G.th.mor ? 5 : 0), fin = G.th.fin, bord = Math.exp(-Math.pow(z / 8, 2)) * .55, c = fin === 'a' ? 0 : fin === 'b' ? 1 : cl(bord + [0, .14, .32, .55, .8, 1][ch], 0, 1), e = 1 - ecK; for (let i = 0; i < 6; i++) { const a = lumC.j[i], b = lumC.n[i], d = lumC.c[i]; if (typeof a === 'number') lumT[i] = lerp(lerp(a, b, n), d, c); else lumT[i].copy(a).lerp(b, n).lerp(d, c); }
  sunL.color.copy(lumT[0]); sunL.intensity = lumT[1] * (1 - ecK * .75); if (ecK < .05) hemL.color.copy(lumT[2]); hemL.intensity = lumT[3] * (1 - ecK * .44); scene.background.copy(lumT[4]).multiplyScalar(.75 + .25 * e); scene.fog.color.copy(lumT[5]).multiplyScalar(.75 + .25 * e);
}
/* ---------- LE PROLOGUE : six planches ---------- */
$('cineb').insertAdjacentHTML('beforebegin', '<div id="prol" hidden></div>');
function prologue(fin, L = [...PROL, { img: PROL[PROL.length - 1].img, t: PROLG[G.god] }]) {
  const e = $('prol'), me = G; let i = -1; G.pause = 1; e.innerHTML = `${'<i><b></b><em></em><b></b></i>'.repeat(2)}<p></p><footer><u>${L.map(() => '<s></s>').join('')}</u></footer><button type="button" class="pas">Passer</button>`; e.querySelectorAll('em').forEach(m => { m.innerHTML = Array.from({ length: 14 }, () => `<s style="left:${R() * 100 | 0}%;animation-delay:-${(R() * 9).toFixed(1)}s;animation-duration:${(6 + R() * 6).toFixed(1)}s"></s>`).join(''); }); e.hidden = false; const [a, b] = e.querySelectorAll('i'), vues = q => ['', 'f'].map(s => VU('art/' + q + s + '.webp')), end = () => { e.classList.remove('on'); setTimeout(() => e.hidden = true, 420); store.set('prol', 1); if (G === me) { G.pause = 0; fin(); } };
  const va = () => { if (++i >= L.length) return end(); const n = i % 2 ? b : a, o = i % 2 ? a : b; vues(L[i].img).forEach((u, k) => n.querySelectorAll('b')[k].style.backgroundImage = `url(${u})`); n.className = ''; void n.offsetWidth; n.className = 'on z' + i % 3; o.classList.remove('on'); const p = e.querySelector('p'); p.className = ''; p.innerHTML = teinte(esc(L[i].t)); void p.offsetWidth; p.className = 'on'; e.querySelectorAll('u s').forEach((s, k) => s.classList.toggle('on', k <= i)); if (i) sfx('page', .5); if (L[i + 1]) vues(L[i + 1].img).forEach(u => new Image().src = u); };
  e.onclick = v => { if (v.target.closest('button')) return end(); va(); }; void e.offsetWidth; e.classList.add('on'); sfx2('drums', .6); va();
}
{ const f = thIntro; thIntro = () => { if (CAMP.k === 0 && !(G.gs > 0) && typeof PROL === 'object') prologue(f); else f(); }; }
/* ---------- MOROS ---------- */
Object.defineProperty(HEROES, 'moros', { enumerable: false, value: { n: 'Moros', pan: 'g', col: '#ff9a7a', aff: {}, ok: [''], ko: [''] } });
for (const [k, n, c] of [['apollon', 'Apollon', '#ffd070'], ['baldr', 'Baldr', '#e6f8ff'], ['eris', 'Éris', '#ff5a7a']]) Object.defineProperty(HEROES, k, { enumerable: false, value: { n, pan: k === 'baldr' ? 'n' : 'g', col: c, aff: {}, ok: [''], ko: [''] } });
Object.defineProperty(HEROES, 'inconnu', { enumerable: false, value: { n: '???', pan: 'g', col: '#b79ae0', aff: {}, ok: [''], ko: [''] } });
// toi, avant d'être un dieu : une ombre, à ton nom
Object.defineProperty(HEROES, 'toi', { enumerable: false, value: { get n() { return String(store.get('nom') || 'Toi').replace(/[<>&"]/g, '').slice(0, 16); }, pan: 'g', col: '#d8a94e', aff: {}, ok: [''], ko: [''] } });
for (const k of ['apollon', 'baldr', 'eris', 'moros', 'inconnu', 'toi']) Object.defineProperty(ART.portrait, k, { enumerable: false, value: `art/${k}.webp` });
const morGd = () => G.camps.find(c => c.nm === 'Le Crépuscule');
function thFinale() { // la capitale est tombée : il se montre enfin
  const W = G.th; if (W.mor) return; W.mor = 1; G.gs = Math.min(G.gs || 0, CAMP.goal.L.length); parole(FINS[CAMP.god][4], { ti: CAMP.n, st: 'La capitale est tombée', fin: () => setTimeout(() => G && !G.over && parole(MOR[G.god], { ti: 'Moros', st: 'Ørlög', fin: () => { morVient(); save(); } }), 700) });
}
function morVient() {
  const W = G.th, A = G.army, n0 = devant({ n: A.n, tg: G.cities[0].n }, 14), o = n0 >= 0 ? NODES[n0] : { x: A.x + 11, z: A.z + 4 }, gd = 9000 + (G.ebn = (G.ebn || 0) + 1), f = Math.max(60, msG()) * .8, c = cl(Math.round(f / Math.max(1, specF({ small: 1 }))), 16, 46); W.mor = 2; G.camps.push({ gd, x: o.x, z: o.z, n: near(o.x, o.z), l: 5, k: 'bri', s: {}, nm: 'Le Crépuscule', up: 1, amb: 1 });
  for (let i = 0; i < c; i++) { const a = i / c * 6.283, r = 6 + (i % 3) * 1.6, u = spawnU(i % 9 === 8 ? 'big' : i % 4 === 3 ? 'fast' : 'small', 1, o.x + Math.cos(a) * r, o.z + Math.sin(a) * r); u.gd = gd; u.em = .3 + (i % 8) * .06; smoke(u.x, .5, u.z, 1.6, '#6a3a6a', 1); }
  if (!inst.circe) inst.circe = sculpt2('circe', 4); const u = spawnU('champ', 1, o.x, o.z); u.m = inst.circe; u.nem = 'moros'; u.gd = gd; u.y = 16; u.vy = -6; u.entr = 1; u.sc *= 1.35; u.mx *= 2.4; u.hp = u.mx; tag(u, 'Moros'); W.mu = u; flash('#ff9a7a'); boom(1); horn(); look(o.x, o.z, 46); nemCri('moros', rnd(MORC)); banner('Moros', 'Bats-le, ou défie-le en duel', 'att');
}
let moroT = 0; function finPas() { // appelé deux fois par seconde
  const W = G.th; if (W.mor === 2) { if (!W.mu || !G.U.includes(W.mu) && W.mu.hp > 0) { if (!morGd()) return void morVient(); } else if (W.mu.hp <= 0) { W.mor = 3; G.camps = G.camps.filter(c => c.nm !== 'Le Crépuscule'); for (const u of G.U) if (u.s && u.gd >= 9000) u.hp = 0; setTimeout(() => G && G.th === W && thFin2(), 1500); } else if (++moroT % 50 === 0) nemCri('moros', rnd(MORC)); } if (W.mor === 1 && !scn && !G.pause && ++W.mt > 8) morVient(); if (W.mor === 3 && !scn && !G.pause && ++W.mt > 14) thFin2(); if (W.mor === 1 || W.mor === 3) W.mt = W.mt || 0; repere();
}
function thFin2() { if (G.over || G.th.mor === 4) return; G.th.mor = 4; const F = FIN2[G.god]; parole([...F.av, { c: [[F.a[0], F.a[1], 'finA'], [F.b[0], F.b[1], 'finB']] }], { ti: 'Moros', st: 'Le choix', obl: 1, fin: () => { G.won = 1; for (const u of G.U) if (u.s && u.gd < 0) u.hp = 0; const s = store.get('fins') || {}; s[G.god] = [...new Set([...(s[G.god] || []), G.th.fin])]; store.set('fins', s); setTimeout(() => finish(true, 'camp'), 2600); } }); }
const finE = v => { G.th.fin = v; flash(v === 'a' ? '#fff0c0' : '#6a3a8a'); };
Object.assign(EFC, { finA: () => ['Le destin s\'accomplit', 'laurel', () => finE('a')], finB: () => ['Tu gardes ton trône', 'crown', () => finE('b')] });
const finT = () => G.th && G.th.fin && typeof FINT === 'object' ? FINT[G.th.fin] : null, finVu = g => { const L = (store.get('fins') || {})[g] || []; return `<small class="fvu">${['a', 'b'].map(k => `<i class="${L.includes(k) ? 'on' : ''}">${ic(k === 'a' ? 'laurel' : 'crown', 22)}</i>`).join('')}Fins vues : ${L.length}/2</small>`; };
/* ---------- LES NOUVEAUX TEXTES PRENNENT LEUR PLACE ---------- */
if (typeof MIS2 === 'object') for (const g in MIS2) MIS2[g].forEach((L, k) => { CAMPS[g][k].goal = etapes(...L); });
if (typeof IDL2 === 'object') for (const g in IDL2) PENSE[g].idle = IDL2[g]; if (typeof LT2 === 'object') for (const g in LT2) Object.assign(LINES[g], LT2[g]);
/* une partie commencée sur l'ancienne carte reprend au même chapitre, sur la nouvelle */
{ const f = resumeRun; resumeRun = r => { const o = r && r.mo && r.mo.th; if (!o || o.tt || !(o.ch >= 0)) return f(r); const ch = Math.min(4, o.ch | 0), g = r.god; sel = Math.max(0, SELG.indexOf(g)); launch(() => { CAMP = sagaOf(g, 0); newGame(g); const W = G.th; W.ch = ch; G.gold += ch * 250; for (let i = 1; i <= ch; i++) thMonde(i); G.camI = 0; CAMP = sagaOf(g, ch); G.gs = 0; G.ms = null; for (let i = 0; i < ch * 8; i++) spawnU('sol', 0, G.army.x + R() * 5 - 2.5, G.army.z + R() * 5 - 2.5); apres(thIntro); RUNS.del(r.id); save(); toast('La carte du monde a changé. Tu reprends au même chapitre, depuis ta capitale.'); }); }; }

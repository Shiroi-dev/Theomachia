// Profil de divinité : une icône, un panthéon, des échelons, et des quêtes du jour et de la semaine.
const PANS = { g: { n: "Olympus", col: '#ffcf6a', t: "The Greek gods", r: ["Mortal", "Initiate of Eleusis", 'Hoplite', "Argonaut", 'Oracle', "Hero", "Demigod", 'Titan', "Olympian", 'Primordial'] }, n: { n: 'Asgard', col: '#a8e0ff', t: "The Norse gods", r: ["Mortal", 'Karl', "Skald", "Berserker", 'Jarl', 'Einheri', "Warden of Yggdrasil", "Álfr", "Áss", "Norn"] } };
const AV0 = ['hades', 'hel', 'ulysse', 'brynhild', 'ajax', 'skadi'], RSTEP = 3; // un titre tous les trois niveaux
const PROF = { ic: 'hades', pan: 'g', xp: { g: 0, n: 0 }, ...(store.get('prof') || {}) }, profSave = () => store.set('prof', PROF);
const lvNeed = l => 80 + l * 30, lvOf = x => { let l = 1; while (x >= lvNeed(l)) { x -= lvNeed(l); l++; } return [l, x, lvNeed(l)]; }, rankN = l => Math.min(9, Math.floor((l - 1) / RSTEP)), avOk = k => AV0.includes(k) || cards()[k] === 2;
const avH = (k, l) => `<span class="av"${l >= 19 ? ' style="--rf:hue-rotate(150deg) brightness(1.25)"' : ''}><img src="${ART.portrait[k]}" alt="">${l ? `<b>${l}</b>` : ''}</span>`;
/* ---------- QUÊTES ---------- */
const QD = [['kill', 150, "Defeat 150 monsters"], ['kill', 300, "Defeat 300 monsters"], ['wave', 3, "Repel 3 hordes"], ['wave', 5, "Repel 5 hordes"], ['city', 1, "Take a city"], ['tower', 3, "Build or upgrade 3 towers"], ['dist', 2, "Complete 2 districts"], ['hero', 1, "Rally a hero"], ['power', 4, "Use 4 divine powers"], ['spot', 1, "Explore a sacred place"]];
const QW = [['kill', 2000, "Defeat 2000 monsters"], ['wave', 25, "Repel 25 hordes"], ['win', 1, "Win a game"], ['camp', 1, "Complete a campaign chapter"], ['city', 8, "Take 8 cities"], ['hero', 4, "Rally 4 heroes"], ['god', 1, "Ally with a god"], ['rival', 1, "Capture a rival"], ['power', 25, "Use 25 divine powers"]];
const dayN = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); }, weekN = () => Math.floor((dayN() + 3) / 7);
const draw3 = (L, s) => { const o = []; let x = s * 7919 + 13; while (o.length < 3) { x = (x * 48271) % 2147483647; const i = x % L.length; if (!o.some(j => L[j][0] === L[i][0])) o.push(i); } return o; };
function quests() { const d = dayN(), w = weekN(); if (!PROF.d || PROF.d.k !== d) PROF.d = { k: d, q: draw3(QD, d), p: [0, 0, 0] }; if (!PROF.w || PROF.w.k !== w) PROF.w = { k: w, q: draw3(QW, w), p: [0, 0, 0] }; return [[PROF.d, QD, 40, 3], [PROF.w, QW, 150, 8]]; }
let qT = 0; const Qd = (k, n = 1) => { if (!G || G.demo) return; for (const [S, L, xp, f] of quests()) S.q.forEach((i, j) => { const [key, max, t] = L[i]; if (key !== k || S.p[j] >= max) return; S.p[j] = Math.min(max, S.p[j] + n); if (S.p[j] < max) return; store.set('fav', fav() + f); PROF.neu = 1; note({ ic: 'star', t: `Quest complete: ${t}. +${xp} experience, +${f} favours` }); sfx('discover', .6); xpGo(xp); }); clearTimeout(qT); qT = setTimeout(profSave, 1500); };
function xpGo(n) { if (!G || G.demo) return; const a = lvOf(PROF.xp[PROF.pan])[0]; PROF.xp[PROF.pan] += n; G.xp = (G.xp || 0) + n; const b = lvOf(PROF.xp[PROF.pan])[0]; if (b > a) { store.set('fav', fav() + 2 * (b - a)); PROF.neu = 1; const r = rankN(b) > rankN(a); note({ img: ART.portrait[PROF.ic], t: r ? `Level ${b}. New title: ${PANS[PROF.pan].r[rankN(b)]}` : `Your profile reaches level ${b}. +${2 * (b - a)} favours` }); } profSave(); }
/* ---------- ÉCRANS ---------- */
function profUI() { const l = lvOf(PROF.xp[PROF.pan])[0]; $('pfb').innerHTML = avH(PROF.ic, l) + (PROF.neu ? '<i></i>' : '') + `<span>${esc(store.get('nom') || '')}</span>`; $('pfb').hidden = !store.get('nom'); }
const panBtns = () => Object.entries(PANS).map(([k, p]) => { const l = lvOf(PROF.xp[k])[0]; return `<button data-pan="${k}" class="${PROF.pan === k ? 'on' : ''}" style="--h:${p.col}"><b>${p.n}</b><span>${p.t}${PROF.xp[k] ? `, level ${l}` : ''}</span></button>`; }).join('');
const avBtns = L => L.map(k => `<button data-av="${k}" class="${PROF.ic === k ? 'on' : avOk(k) ? '' : 'lk'}" aria-label="${cname(k)}">${avH(k)}</button>`).join('');
const nomPick = () => { $('noma').innerHTML = avBtns(AV0); $('nomp').innerHTML = panBtns(); };
function profPage() {
  PROF.neu = 0; const P = PANS[PROF.pan], [l, x, m] = lvOf(PROF.xp[PROF.pan]), r = rankN(l), h = 24 - new Date().getHours(), jw = 7 - (dayN() + 3) % 7;
  const list = ([S, L, xp, f]) => S.q.map((i, j) => { const [, max, t] = L[i], p = S.p[j], ok = p >= max; return `<div class="qs ${ok ? 'ok' : ''}"><b>${t}</b><em>${ok ? "Done" : `+${xp}`}</em><s><u style="width:${p / max * 100}%"></u></s><i>${p}/${max}</i></div>`; }).join(''), [D, Wk] = quests();
  $('profl').innerHTML = `<div class="pfh" style="--h:${P.col}">${avH(PROF.ic, l)}<h3>${esc(store.get('nom') || 'Champion')}</h3><span>${P.r[r]}</span><small>Level ${l}. ${x}/${m} experience</small><div class="xp"><u style="width:${x / m * 100}%"></u></div></div>
  <h3>Your pantheon</h3><div class="pns">${panBtns()}</div><p>Experience goes to the chosen pantheon. Switch whenever you like, each one keeps its own ranks.</p>
  <h3>Daily quests<small>${h} h left</small></h3>${list(D)}<h3>Weekly quests<small>${jw} day${jw > 1 ? 's' : ''} left</small></h3>${list(Wk)}
  <p>They progress in campaign and free games alike. Each quest also earns favours for the Temple.</p>
  <h3>Your icon</h3><div class="avs">${avBtns(CARDS)}</div><p>Greyed-out icons unlock when you earn their card.</p>
  <h3>Ranks</h3><div class="ldd" style="--h:${P.col}">${P.r.map((n, i) => `<div class="${i === r ? 'cr' : i < r ? 'dn' : ''}">${n}<span>Level ${i * RSTEP + 1}</span></div>`).join('')}</div>
  <button class="gold" id="pfn">Change nickname</button>`; $('pfn').onclick = () => askName(() => showMenu('prof')); profSave();
}
document.addEventListener('click', e => { const p = e.target.closest('[data-pan]'), a = e.target.closest('[data-av]'); if (!p && !a) return; if (p) PROF.pan = p.dataset.pan; if (a) { if (!avOk(a.dataset.av)) return sfx('bad', .4); PROF.ic = a.dataset.av; } sfx('click', .6); profSave(); profUI(); if (!$('nom').hidden) nomPick(); else if (!$('prof').hidden) { const y = $('profl').scrollTop; profPage(); $('profl').scrollTop = y; } });

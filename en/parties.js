// Parties en cours : plusieurs sauvegardes, reprise, suppression. Et l'entrée de la campagne.
const LOC = LANG === 'en' ? 'en-GB' : 'fr-FR';
const RUNS = { all: () => (store.get('runs') || []).sort((a, b) => b.at - a.at), put(d) { store.set('runs', [d, ...RUNS.all().filter(r => r.id !== d.id)]); }, del(id) { store.set('runs', RUNS.all().filter(r => r.id !== id)); } }, RUNMAX = 10;
{ const o = store.get('run3'); if (o) { RUNS.put({ id: 1, at: Date.now(), ...o }); store.set('run3', null); } } // ancienne sauvegarde unique
const runName = r => { const c = r.camp && campOf(r.camp); return `${GODS[r.god].name}, ${c ? `chapter ${c.k + 1}` : WORLDS[(r.map || { t: 0 }).t].n}`; };
const when = t => { const d = new Date(t), n = new Date(), h = d.toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' }), k = Math.round((new Date(n.toDateString()) - new Date(d.toDateString())) / 864e5); return k === 0 ? `Today, ${h}` : k === 1 ? `Yesterday, ${h}` : d.toLocaleDateString(LOC, { day: 'numeric', month: 'long' }); };
function resumeRun(r) { if (!r) return; sel = r.god === 'hel' ? 1 : 0; CAMP = r.camp ? campOf(r.camp) : null; launch(() => newGame(r.god, r)); }
const runsFull = () => { if (RUNS.all().length < RUNMAX) return false; showMenu('runs'); $('runl').insertAdjacentHTML('afterbegin', `<p><b>You already have ${RUNMAX} games in progress.</b> Delete one to start another.</p>`); return true; };
let runDel = 0;
function runsUI() {
  const L = RUNS.all(); $('runl').innerHTML = L.length ? L.map(r => { const c = r.camp && campOf(r.camp), ask = runDel === r.id; return `<div class="run"><img src="${ART.portrait[r.god]}" alt=""><div style="gap:2px"><b>${c ? `Chapter ${c.k + 1}. ${c.n}` : WORLDS[(r.map || { t: 0 }).t].n}</b><span>${ask ? "Delete this game forever?" : `${c ? "Campaign" : "Free game"} with ${GODS[r.god].name}. Wave ${r.wave + 1}${r.nc ? `, cities: ${r.nc}` : ''}`}</span>${ask ? '' : `<span style="color:#b9a888">${when(r.at)}</span>`}</div><div>${ask ? `<button data-rd="${r.id}">Delete</button><button class="q" data-rk="1">Keep</button>` : `<button data-rr="${r.id}">Resume</button><button class="q" data-ra="${r.id}">Delete</button>`}</div></div>`; }).join('') : "<p>No game in progress. Start a campaign or a free game from the home screen: it saves itself, and you'll find it here.</p>";
}
$('runl').onclick = e => { const b = e.target.closest('button'); if (!b) return; audio(); const d = b.dataset; sfx('click', .6); if (d.rr) return resumeRun(RUNS.all().find(r => r.id === +d.rr)); if (d.ra) runDel = +d.ra; if (d.rk) runDel = 0; if (d.rd) { RUNS.del(+d.rd); runDel = 0; } runsUI(); };
const campLine = () => { const a = campN('hades'), b = campN('hel'); return a + b ? `Hades ${a}/5, Hel ${b}/5` : "Two stories of five chapters"; };
function campTabs() { $('campt').innerHTML = ['hades', 'hel'].map((g, i) => `<button data-i="${i}" class="${i === (sel === 1 ? 1 : 0) ? 'on' : ''}" style="--h:${GODS[g].col}"><img src="${ART.portrait[g]}" alt=""><b>${GODS[g].name}</b><span>${campN(g) >= 5 ? "Story complete" : `${campN(g)} of 5`}</span></button>`).join(''); }
$('campt').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { sel = +b.dataset.i; sfx('click', .6); campUI(); } };
$('hcp').onclick = () => { audio(); showMenu('camp'); };
// Langue : on enregistre, puis on relance la page, qui charge les textes de la bonne langue
const langUI = () => document.querySelectorAll('[data-lg]').forEach(b => b.classList.toggle('on', b.dataset.lg === LANG)); langUI();
document.addEventListener('click', e => { const b = e.target.closest('[data-lg]'); if (!b || b.dataset.lg === LANG) return; if (G && !G.demo) save(); store.set('lang', b.dataset.lg); location.reload(); });

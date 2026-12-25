// Choisir son dieu : son nom en grand, sa carte en plein écran, et des icônes à toucher plutôt que des phrases.
const ARCN = { jason: ['0', 'Le Fou'], ulysse: ['I', 'Le Bateleur'], medee: ['II', 'La Papesse'], hera: ['III', 'L\'Impératrice'], zeus: ['IV', 'L\'Empereur'], thor: ['V', 'Le Pape'], freyja: ['VI', 'L\'Amoureux'], ares: ['VII', 'Le Chariot'], heracles: ['VIII', 'La Force'], skadi: ['IX', 'L\'Ermite'], starkad: ['X', 'La Roue de Fortune'], brynhild: ['XI', 'La Justice'], odin: ['XII', 'Le Pendu'], hades: ['XIII', 'La Mort'], circe: ['XIV', 'Tempérance'], hogni: ['XV', 'Le Diable'], ajax: ['XVI', 'La Maison Dieu'], sigurd: ['XVII', 'L\'Étoile'], hel: ['XVIII', 'La Lune'], achille: ['XIX', 'Le Soleil'], hervor: ['XX', 'Le Jugement'], poseidon: ['XXI', 'Le Monde'], loki: ['XXII', 'L\'arcane en trop'] };
// pourquoi cet arcane-là
const ARCQ = { jason: 'Parti avec une seule sandale, sans savoir où.', ulysse: 'Le tour est joué avant que tu regardes ses mains.', medee: 'Elle sait, et elle garde le rideau fermé.', hera: 'Celle qui règne, avec ou sans lui.', zeus: 'Le trône, l\'ordre et la foudre.', thor: 'Son marteau bénit les mariages autant qu\'il tue les géants.', freyja: 'L\'amour, et ce qu\'il oblige à choisir.', ares: 'La guerre qui avance toute seule.', heracles: 'Un homme, un lion, des mains nues.', skadi: 'Seule sur sa montagne, et très bien comme ça.', starkad: 'Béni par Odin, maudit par Thor. Trois vies de suite.', brynhild: 'Elle décide qui tombe. Une fois, elle a dit non.', odin: 'Neuf nuits pendu à l\'arbre, pour apprendre les runes.', hades: 'La carte que personne ne nomme.', circe: 'Tout est dans le mélange.', hogni: 'L\'or tient la chaîne.', ajax: 'Le rempart des Grecs. Même les tours tombent.', sigurd: 'Le plus brillant, et le plus loin.', hel: 'Deux visages, deux loups, et la nuit entre les deux.', achille: 'Une vie courte, en pleine lumière.', hervor: 'Elle a réveillé son père mort pour réclamer son épée.', poseidon: 'Il en fait le tour, et il le secoue.', loki: 'Il n\'y a que vingt-deux arcanes. Il s\'est glissé dedans quand même.' };
// ce qui change vraiment d'un dieu à l'autre : d'où vient sa ressource, et comment naît son armée
const CHD = {
  hades: ['Chaque mort', 'helmG', 'Le nombre', 'Un hoplite coûte quelques âmes. Tu auras la plus grande armée de toutes.'],
  hel: ['Les morts des deux camps', 'siege', 'Des places à table', 'Les places sont comptées, mais un convive tombé revient sans rien coûter.'],
  zeus: ['Tes villes te prient', 'poing', 'Une offrande', 'Tes villes t\'envoient peu de guerriers, sans rien demander. Chacun en vaut deux.'],
  odin: ['Lieux découverts', 'chope', 'Le Valhalla', 'Peu de braves, mais tes morts reviennent après la horde, plus forts à chaque fois.'],
  hera: ['Fidélité des tiens', 'masque', 'Prêtée, ou soumise', 'Tes peuples alliés te prêtent des soldats, et les monstres à genoux se battent pour toi.'],
  freyja: ['Soldats pleurés', 'lance', 'Des Valkyries', 'Peu de braves. Tous les 22 morts, une Valkyrie de plus suit ton champion.'] };
let chK = 1, chG = '';
const choixCartes = () => { $('car').innerHTML = SELG.map(k => `<article class="card"><div class="arch"><div class="cd"><img src="${CA(k)}" alt="${GODS[k].name}"><img class="bk" src="art/c_dos.webp" alt=""><u></u></div></div></article>`).join(''); };
function choixUI() {
  const g = SELG[sel]; if (!g) return; const G2 = GODS[g], s = $('gods'), Z = RES[g], D = CHD[g], neu = chG !== g; if (neu) { chG = g; chK = 1; s.style.setProperty('--vc', G2.col); $('chn').innerHTML = `<h2>${G2.name}</h2><small><b>${ARCN[g][0]}</b>${ARCN[g][1]}</small>`; }
  const L = [[Z.ic, Z.N, Z.t, D[0]], [DONG[g][0], DONG[g][1], DONS[g], 'Passif'], [D[1], D[2], D[3], 'Armée'], ...G2.pw.map((p, k) => [PWI[g][k], p.n, p.t || p.hint + '.']), ['', G2.heroName, HEROS[G2.hero] + '.']], q = L[chK], on = i => i === chK ? 'on' : '';
  $('cht3').innerHTML = L.slice(0, 3).map((l, i) => `<button data-i="${i}" class="${on(i)}">${ic(l[0], 36)}<b>${l[1]}</b><small>${l[3]}</small></button>`).join('');
  $('chi').innerHTML = L.slice(3).map((l, i) => `<button data-i="${i + 3}" class="${on(i + 3)}" aria-label="${l[1]}">${l[0] ? ic(l[0], 32) : `<img src="${ART.portrait[G2.hero]}" alt="">`}</button>`).join(''); $('cht').innerHTML = `<b>${q[1]}</b><span>${q[2]}</span>`;
  // la rangée de visages défile : elle tient à six comme à trente, un losange sépare les panthéons
  if (!neu && $('dots').children.length) return; const d = $('dots'); d.innerHTML = SELG.map((k, i) => `${i && GODS[k].pan !== GODS[SELG[i - 1]].pan ? '<s></s>' : ''}<button data-i="${i}" class="${i === sel ? 'on' : ''}" style="--c:${GODS[k].col}" aria-label="${GODS[k].name}"><img src="${ART.portrait[k]}" alt=""></button>`).join('');
  const b = d.querySelector('.on'); if (b) d.scrollLeft = b.offsetLeft - d.clientWidth / 2 + 20;
}
{
  const s = $('gods'), va = i => $('car').children[i].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); s.querySelector('.bar h2').outerHTML = '<div id="chn"></div>'; s.classList.add('chg'); $('car').insertAdjacentHTML('afterend', '<div id="cht3"></div><div id="chi"></div><div id="cht"></div>');
  $('chi').onclick = $('cht3').onclick = e => { const b = e.target.closest('button'); if (!b) return; chK = +b.dataset.i; sfx('click', .5); choixUI(); };
  $('dots').onclick = e => { const b = e.target.closest('button'); if (b) { sfx4('carte', .5); va(+b.dataset.i); } };
  $('car').onclick = e => { const c = e.target.closest('.card'), i = [...$('car').children].indexOf(c); if (c && i !== sel) { sfx4('carte', .5); va(i); } };
}

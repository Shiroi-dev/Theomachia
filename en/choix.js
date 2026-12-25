// Choisir son dieu : son nom en grand, sa carte en plein écran, et des icônes à toucher plutôt que des phrases.
const ARCN = { jason: ['0', "The Fool"], ulysse: ['I', "The Magician"], medee: ['II', "The High Priestess"], hera: ['III', "The Empress"], zeus: ['IV', "The Emperor"], thor: ['V', "The Hierophant"], freyja: ['VI', "The Lovers"], ares: ['VII', "The Chariot"], heracles: ['VIII', "Strength"], skadi: ['IX', "The Hermit"], starkad: ['X', "The Wheel of Fortune"], brynhild: ['XI', "Justice"], odin: ['XII', "The Hanged Man"], hades: ['XIII', "Death"], circe: ['XIV', "Temperance"], hogni: ['XV', "The Devil"], ajax: ['XVI', "The Tower"], sigurd: ['XVII', "The Star"], hel: ['XVIII', "The Moon"], achille: ['XIX', "The Sun"], hervor: ['XX', "Judgement"], poseidon: ['XXI', "The World"], loki: ['XXII', "The card too many"] };
// pourquoi cet arcane-là
const ARCQ = { jason: "He set off with a single sandal and no idea where to.", ulysse: "The trick is over before you look at his hands.", medee: "She knows, and she keeps the curtain closed.", hera: "The one who rules, with or without him.", zeus: "The throne, the order and the lightning.", thor: "His hammer blesses weddings as often as it kills giants.", freyja: "Love, and the choice it forces on you.", ares: "War, rolling along by itself.", heracles: "A man, a lion, bare hands.", skadi: "Alone on her mountain, and quite happy there.", starkad: "Blessed by Odin, cursed by Thor. Three lives in a row.", brynhild: "She decides who falls. Once, she said no.", odin: "Nine nights hanging from the tree, to learn the runes.", hades: "The card nobody names.", circe: "It's all in the mixing.", hogni: "Gold holds the chain.", ajax: "The rampart of the Greeks. Even towers fall.", sigurd: "The brightest, and the furthest away.", hel: "Two faces, two wolves, and the night in between.", achille: "A short life, in full light.", hervor: "She woke her dead father to claim her sword.", poseidon: "He goes all the way around it, and he shakes it.", loki: "There are only twenty-two arcana. He slipped in anyway." };
// ce qui change vraiment d'un dieu à l'autre : d'où vient sa ressource, et comment naît son armée
const CHD = {
  hades: ["Every death", 'helmG', "Sheer numbers", "A hoplite costs a few souls. You'll have the largest army of all."],
  hel: ["The dead of both sides", 'siege', "Seats at the table", "Seats are limited, but a fallen guest comes back for free."],
  zeus: ["Your towns pray to you", 'poing', "An offering", "Your towns send you few warriors and ask for nothing. Each is worth two."],
  odin: ["Places discovered", 'chope', "Valhalla", "Few warriors, but your dead come back after the horde, stronger every time."],
  hera: ["Your people's loyalty", 'masque', "Lent, or tamed", "Your allied peoples lend you soldiers, and kneeling monsters fight for you."],
  freyja: ["Soldiers mourned", 'lance', "Valkyries", "Few warriors. Every 22 dead, one more Valkyrie follows your champion."] };
let chK = 1, chG = '';
const choixCartes = () => { $('car').innerHTML = SELG.map(k => `<article class="card"><div class="arch"><div class="cd"><img src="${CA(k)}" alt="${GODS[k].name}"><img class="bk" src="art/c_dos.webp" alt=""><u></u></div></div></article>`).join(''); };
function choixUI() {
  const g = SELG[sel]; if (!g) return; const G2 = GODS[g], s = $('gods'), Z = RES[g], D = CHD[g], neu = chG !== g; if (neu) { chG = g; chK = 1; s.style.setProperty('--vc', G2.col); $('chn').innerHTML = `<h2>${G2.name}</h2><small><b>${ARCN[g][0]}</b>${ARCN[g][1]}</small>`; }
  const L = [[Z.ic, Z.N, Z.t, D[0]], [DONG[g][0], DONG[g][1], DONS[g], "Passive"], [D[1], D[2], D[3], "Army"], ...G2.pw.map((p, k) => [PWI[g][k], p.n, p.t || p.hint + '.']), ['', G2.heroName, HEROS[G2.hero] + '.']], q = L[chK], on = i => i === chK ? 'on' : '';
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

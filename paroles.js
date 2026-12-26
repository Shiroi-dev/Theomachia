// Ce que tes héros pensent de la guerre, et ce que les dieux racontent quand on leur pose une question.
/* ---------- « QUE PENSES-TU DE CETTE GUERRE ? » : ça dépend de comment elle tourne ---------- */
const GUERRE = { // [on perd, on se tient, on gagne]
  achille: ['On recule. Je n\'ai pas appris ce mot-là, il faudra me l\'épeler.', 'Ils tiennent, on tient. À Troie, ça a duré dix ans comme ça. Moi, je n\'ai pas dix ans.', 'On gagne. C\'est le moment où les hommes deviennent bêtes. Garde-moi à l\'œil.'],
  sigurd: ['Les mésanges font leurs valises. Je ne leur ai pas demandé pourquoi. Ça se voit.', 'Personne ne tombe, personne n\'avance. On dirait deux bœufs sur un pont.', 'Tout va bien. La dernière fois que tout allait bien, on m\'a servi à boire. Alors je surveille mon verre.'],
  heracles: ['C\'est lourd. J\'ai porté pire. Pas souvent.', 'On pousse, ils poussent. Laisse-moi une bonne prise, et je finis le travail.', 'Ils courent ! Je n\'aime pas frapper des gens qui courent. Je peux m\'asseoir ?'],
  starkad: ['J\'ai déjà vu un roi perdre comme ça. Il était très poli, à la fin.', 'Une guerre honnête. Ça existe encore, donc.', 'On gagne. C\'est là qu\'on m\'a toujours demandé quelque chose d\'horrible. J\'attends.'],
  jason: ['Quand l\'Argo prenait l\'eau, on chantait. Ça n\'enlevait pas l\'eau. Mais on chantait.', 'Il nous faut un but plus grand que « tenir ». Les gens ne rament pas pour tenir.', 'On y est presque. C\'est exactement là que je fais des bêtises, d\'habitude. Parle-moi avant.'],
  hervor: ['Ils sont dans nos murs. Tant mieux, l\'épée n\'aura pas à marcher.', 'C\'est équilibré. Je déteste. On pourrait en réveiller quelques-uns ?', 'Ils ont peur de nous. Ils ont raison. On continue ?'],
  ulysse: ['On perd, mais discrètement. Avec un peu de chance, ils ne l\'ont pas remarqué.', 'Équilibre parfait. Celui qui ment le premier l\'emporte. J\'ai commencé hier.', 'On gagne trop vite. J\'ai regardé sous le cheval, il n\'y a personne. Enfin, je vais vérifier encore.'],
  medee: ['Tu perds une maison. On s\'y fait. Il ne faut simplement rien laisser derrière qui puisse leur servir.', 'Ils attendent que tu te trompes. Toi aussi, tu attends qu\'ils se trompent. Je peux aider quelqu\'un à se tromper.', 'Tu gagnes. Souviens-toi de ceux qui étaient là avant. Les gens oublient, c\'est ce qu\'ils font de mieux.'],
  ajax: ['Je ne bouge pas. Dis aux autres de se mettre derrière.', 'Ça va. J\'ai connu plus serré. Une fois, il n\'y avait que moi, et un bateau.', 'On gagne ? Pour de vrai ? Et personne ne le racontera à ma place, cette fois ?'],
  circe: ['Le vin tourne, les murs tombent. Je garde quand même la nappe.', 'Une guerre qui n\'avance pas. J\'ai eu un invité comme ça. Un an, il est resté.', 'Vous gagnez, et vous êtes encore tous sur deux jambes. Je suis impressionnée.'],
  brynhild: ['Beaucoup de braves tombent bien. J\'aurais du travail, si je travaillais encore.', 'Personne n\'a choisi le vainqueur. Je connais ce silence, au-dessus d\'un champ. Il ne dure pas.', 'La victoire te suit. Ne te retourne pas trop vite, elle est farouche.'],
  skadi: ['La meute recule. Quand une meute recule, elle choisit l\'endroit. Choisis.', 'Le vent tourne. Attends encore un peu.', 'La bête saigne. C\'est là qu\'elle mord. Pas trop près.'],
  hogni: ['J\'ai caché une barque. Il y a deux places. Je te le dis par amitié, et l\'autre est chère.', 'Stable. J\'aime bien stable. On est payés pareil, et on dort.', 'On gagne ! Je propose qu\'on parle du partage maintenant, pendant que tout le monde sourit.'],
};
const etatG = () => { const o = G.cities.filter(c => c.o === 0).length, e = G.cities.filter(c => c.o === 1).length, c = G.cities[0]; return c.hp < cmax(c) * .6 || o < e - 1 || o < 2 && G.wave > 3 ? 0 : o > e + 1 || G.sols > 30 && o >= e ? 2 : 1; };
/* et un vrai conseil, tiré de ce qui se passe */
function conseilG(h) {
  const v = vers(), P = PADS.filter((p, i) => padOk(i) && !G.pads[i]).length, L = G.court.filter(x => x !== h && loy(x) < 40), k = (G.camps || []).filter(c => known(c.x, c.z) && c.k !== 'boss' && !c.amb && specF(c.s) < armyF(0) * .7)[0];
  if (G.st === 'calm' && G.tm < 70 && v.length) return `La horde ${G.wave + 1} vise ${v[0]}. C'est là qu'il faut du monde.`; if (L.length) return `${HEROES[L[0]].n} doute. Va lui parler avant qu'il ne soit trop tard.`; if (P) return P > 1 ? `${P} socles sont vides. Une tour de plus change une bataille.` : 'Un socle est vide. Une tour de plus change une bataille.';
  if ((G.sols || 0) >= solCap()) return 'Tes villes sont pleines. Agrandis-en une avant de recruter encore.'; if (k) return `${k.nm} ne tiendrait pas contre toi. Il y a de quoi se servir.`; if (UPS.some(u => upCost(u) <= G.gold)) return 'Tu as de quoi payer un progrès. Dépense, une réserve pleine ne gagne aucune guerre.'; return 'Rien ne presse. Profite-en pour explorer.';
}
function parleG(h) { G.tg = G.tg || {}; const n = G.tg[h] !== G.wave; G.tg[h] = G.wave; if (n && HEROES[h] && h !== hero0()) loyAdd(h, 3, 1); bavarder(h, (GUERRE[h] || GUERRE.starkad)[etatG()], `<span style="color:#ffe08a">Son conseil : ${conseilG(h)}</span>`); }
/* ---------- QUESTIONNER UN DIEU : il parle de lui, et laisse voir ce qu'il aime ---------- */
const QDX = {
  zeus: ['Que veux-tu, au fond ?', 'Qu\'on lève la tête quand je passe. C\'est tout. Ça a l\'air simple, et pourtant.', 'Il aime qu\'on l\'admire'],
  poseidon: ['Pourquoi es-tu toujours fâché ?', 'On était trois frères. L\'un a eu le ciel, l\'autre la paix. Moi, j\'ai des gens qui me jettent leurs ordures et qui me demandent du poisson.', 'Il aime les offrandes, posées sur l\'eau'],
  ares: ['Tu n\'en as jamais assez ?', 'Ils ont tous une statue. Ma sœur a une ville. Moi, on enchaîne ma statue, pour que je ne m\'en aille pas. C\'est presque gentil.', 'Il aime qu\'on lui tienne tête'],
  odin: ['Qu\'as-tu vu dans le puits ?', 'Ma fin. Et une très belle truite. Les gens ne demandent jamais pour la truite.', 'Il respecte ceux qui paient le prix'],
  thor: ['Tu ne te fatigues jamais ?', 'Si ! Mais si je m\'assieds, les géants arrivent. Alors je mange debout.', 'Il aime qu\'on le défie'],
  loki: ['Pourquoi fais-tu tout ça ?', 'Un jour, tout le monde riait, et moi aussi. Je me suis demandé ce qui arriverait si j\'arrêtais. Voilà.', 'Il aime les compliments, surtout les faux'],
  hera: ['Pourquoi restes-tu avec lui ?', 'Parce que j\'ai juré. Il y en a un sur deux qui doit tenir parole, sinon ça ne s\'appelle plus un serment.', 'Elle aime les présents faits dans les règles'],
  freyja: ['Tu as retrouvé ton mari ?', 'Tous les hivers. Il rentre, il pose son chapeau, il dit qu\'il ne repartira plus. Je lui garde de la soupe. Je lui cache le chapeau.', 'Elle aime qu\'on lui tienne tête']
};
/* une deuxième façon de répondre, pour ne pas s'entendre toujours dire la même chose */
const OLY2 = {
  zeus: { flatte: 'C\'est vrai. C\'est tout à fait vrai. Répète la partie sur la barbe.', defie: 'Tu as du courage. J\'ai connu un garçon comme toi. On l\'entend encore, les soirs d\'orage.', offre: 'Un cadeau ? Pour moi ? Héra l\'a vu ? Bon. Pose ça derrière la colonne.' },
  poseidon: { flatte: 'On m\'a dit la même chose à Athènes. Et ils ont choisi un olivier.', defie: 'Répète ça au bord de l\'eau. Plus près. Encore un peu plus près.', offre: 'Un cheval ? Non ? Tant pis, c\'est l\'intention. J\'aime beaucoup les chevaux.' },
  ares: { flatte: 'Tu veux quelque chose. On ne me dit jamais ça sans un bouclier devant.', defie: 'Encore ! Personne ne fait ça deux fois ! Je t\'adore !', offre: 'C\'est quoi ? Ça ne coupe pas. Ça ne crie pas. Merci quand même.' },
  odin: { flatte: 'J\'ai écrit ce compliment. Il y a longtemps. Il était mieux avec la rime.', defie: 'Tu lances les dés, et tu regardes ma main. Regarde plutôt les dés.', offre: 'Tu donnes sans demander ce que ça vaut. Soit tu es sage, soit tu es pressé.' },
  thor: { flatte: 'Ah. Oui. Bon. On mange ?', defie: 'Toi, tu me plais ! Attends, je pose le marteau. Non. Je le garde.', offre: 'C\'est gentil. C\'est joli. Je vais le casser, je préviens.' },
  loki: { flatte: 'Continue, je prends des mesures. Pour une statue. À mes frais, bien sûr. Aux tiens.', defie: 'Oh, le doigt pointé ! On me l\'a fait devant toute l\'assemblée, une fois. J\'avais un filet sur la tête.', offre: 'Mets-la dans cette main. Regarde. Plus rien. C\'est fou, hein ?' },
  hera: { flatte: 'Quelqu\'un t\'a dit de me dire ça. Il a une barbe et il se cache derrière la porte.', defie: 'Baisse le ton. J\'ai rendu fous des hommes qui avaient beaucoup plus d\'épaules que toi.', offre: 'Bien emballé. Bien daté. Je l\'inscris. Tu sais recevoir une reine.' },
  freyja: { flatte: 'Un géant m\'a dit ça, avec les mêmes mots. On l\'a enterré jeudi.', defie: 'Oh, j\'aime ce regard ! Garde-le, il t\'ira très bien, allongé sur un bouclier.', offre: 'C\'est mignon. Mets ça avec les autres. Oui, c\'est toute la pièce, les autres.' }
};
for (const k in OLY) OLY[k].l = { flatte: [OLY[k].flatte, OLY2[k].flatte], defie: [OLY[k].defie, OLY2[k].defie], offre: [OLY[k].offre, OLY2[k].offre] };
const dqN = {}; const oly = (k, t) => { const L = OLY[k].l[t], i = dqN[k + t] = (dqN[k + t] ?? -1) + 1; return L[i % L.length]; };

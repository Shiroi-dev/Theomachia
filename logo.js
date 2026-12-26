// Le logo animé Shiroi Forge : trois coups au centre, le troisième explose et l'emblème apparaît dans le flash. 4,5 secondes.
const LOGO = (() => {
// Toute l'image est une fonction du temps : dessine(T). Adresse #t=1.70 : image figée à 1,70 s. Adresse #film : ne démarre pas seul.
// Tout est dessiné sur un seul canvas, avec des images préparées une fois (prepare) : aucun filtre pendant l'animation.
const cv = document.getElementById('sfc'); if (!cv) return null; const g = cv.getContext('2d', { alpha: false }), IM = {}, $ = q => IM[q.slice(2)];
// ---- Réglages. Longueurs en largeurs d'image (1 = largeur du logo).
// t : contact (s) ; f : force ; h : hauteur de levée ; a : bascule de la tête en l'air (degrés) ; chute, haut, stop : durées de la descente,
// du temps suspendu, de l'arrêt net ; flash : force du flash blanc ; n : étincelles ; base, pic : chaleur des lettres.
const COUPS = [
  { t: .40, f: .3, n: 70, stop: .02, flash: 0, base: .5, pic: .5 },
  { t: .95, f: .75, h: .27, a: 36, chute: .14, haut: .08, stop: .07, flash: .42, n: 230, base: .55, pic: .8 },
  { t: 1.70, f: 1.05, h: .30, a: 41, chute: .14, haut: .09, stop: .08, flash: .62, n: 340, base: .68, pic: 1 },
  { t: 2.60, f: 1.5, h: .35, a: 47, chute: .15, haut: .16, stop: .08, flash: 0, n: 90, base: .95, pic: 1.2 }];
const DUREE = 4.5, FIN = COUPS[3], ENTREE = .42;
const BOUM = FIN.t + FIN.stop;                          // l'explosion part juste après l'arrêt net
const PLEIN = BOUM + .11, ECHANGE = PLEIN + .03, OUVRE = PLEIN + .06, CLAIR = .115; // flash plein ; échange caché marteau / emblème ; le flash s'ouvre ; vitesse à laquelle il s'éteint
const X0 = .5, Y0 = .608;                               // LE point frappé, toujours le même : centre du titre
const BAS = 1.044, SOL = 1.07;                          // appui sous le titre ; sol où rebondissent les étincelles
const AX = .54, FX = .68, FY = .437, K = 1.15;          // dans l'image du marteau : milieu de la tête, face de frappe ; taille quand il frappe
const BLANC = '244,238,226';                            // blanc cassé des flashs
const POINTES = [[.31, .078], [.218, .117], [.168, .205], [.102, .28], [.097, .38], [.077, .476], [.115, .57], [.69, .078], [.783, .117], [.832, .205], [.898, .28], [.903, .38], [.927, .476], [.885, .57], [.063, 1.06], [.94, 1.06], [.5, .02]];
const borne = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, doux = u => (u = borne(u)) * u * (3 - 2 * u), mix = (a, b, u) => a + (b - a) * u;
let W = 0, H = 0, L = 1, s = 1, essai = 0, dernier = 0, S = {};

// ---- Hasard fixe : la même animation à chaque fois
let graine = 7; const R = () => (graine = graine * 16807 % 2147483647) / 2147483647, RR = (a, b) => a + (b - a) * R();
// Étincelles et gouttes : trajectoires calculées une fois (gravité, frein de l'air, rebonds au sol), relues ensuite.
const PAS = 1 / 90, P = [], BRAISES = [], ECLAIRS = [], FUMEES = [];
function particule(o) { // o : t0, x, y, vx, vy, vie, w, frein, poids, goutte, src
  const n = Math.ceil(o.vie / PAS) + 1, p = new Float32Array(2 * n), sol = SOL + RR(-.07, .13); let { x, y, vx, vy } = o;
  for (let i = 0; i < n; i++) {
    p[2 * i] = x; p[2 * i + 1] = y; const e = Math.exp(-o.frein * PAS); vx *= e; vy = vy * e + 3.3 * o.poids * PAS; x += vx * PAS; y += vy * PAS;
    if (y > sol && vy > 0) { y = sol; vy *= -(o.goutte ? .28 : RR(.3, .55)); vx = vx * .6 + RR(-.12, .12); }
  }
  o.p = p; o.n = n; P.push(o);
}
for (const c of COUPS) for (let i = 0; i < c.n; i++) { // jaillissent des deux bords de la face, à plat ou vers le haut
  const d = R() - .5, sg = d < 0 ? -1 : 1, a = -.2 + Math.pow(R(), 1.2) * 1.35, lent = R() < .25, v = (lent ? RR(.2, .8) : .6 + Math.pow(R(), 1.5) * 3.1) * (.6 + .4 * c.f), goutte = c.a && i % 16 === 0;
  particule({ src: c, t0: Math.pow(R(), 2) * .05, x: X0 + (c.a ? sg * RR(.05, .075) : d * .5), y: c.a ? Y0 + .02 : .8, vx: sg * Math.cos(a) * v * (goutte ? .5 : 1), vy: -Math.sin(a) * v * (goutte ? .7 : .9) - .1,
    vie: goutte ? RR(.6, 1) : lent ? RR(.7, 1.3) : RR(.3, .95), w: goutte ? RR(2.6, 4.6) : .6 + Math.pow(R(), 2) * 1.8, frein: goutte ? .5 : 1.7, poids: lent ? .6 : 1, goutte });
}
for (let i = 0; i < 900; i++) { // l'explosion : dans toutes les directions
  const a = R() * 6.283, lent = R() < .3, goutte = i % 20 === 0, v = goutte ? RR(.8, 2.6) : lent ? RR(1, 2.8) : 1.8 + Math.pow(R(), 1.4) * 6;
  particule({ src: null, t0: R() * .05, x: X0 + Math.cos(a) * .03, y: Y0 + Math.sin(a) * .03, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .85 - .35, vie: goutte ? RR(.9, 1.5) : lent ? RR(1, 1.75) : RR(.5, 1.3),
    w: goutte ? RR(3, 5.4) : .7 + Math.pow(R(), 2) * 2.2, frein: goutte ? 1.2 : 2.6, poids: lent ? .35 : .8, goutte });
}
// Braises qui montent : t0, départ, montée, balancement
const braise = (t0, x, y, vie, v) => BRAISES.push({ t0, x, y, vie, v, b: RR(.012, .05), o: RR(2, 5), ph: R() * 6.28, r: RR(.7, 1.9), dx: RR(-.06, .06) });
for (const c of COUPS) if (c.a) for (let i = 0; i < 16 * c.f; i++) braise(c.t + RR(0, .35), X0 + RR(-.4, .4), RR(.62, 1), RR(.7, 1.3), RR(.25, .6));
for (let i = 0; i < 95; i++) { const t0 = BOUM + RR(.1, .95); braise(t0, X0 + RR(-1.15, 1.15), RR(.35, 1.2), Math.min(RR(.8, 1.7), DUREE - .06 - t0), RR(.12, .42)); }
// Éclairs de lumière chaude : lignes brisées avec branches. Chaque point retient sa distance au contact.
function eclair(l, x, y, a, reste, dist, ep) {
  const pts = [[x, y, dist]]; let r = reste; while (r > 0) { const k = RR(.02, .06); a += RR(-.62, .62); x += Math.cos(a) * k; y += Math.sin(a) * k * .9; dist += k; r -= k; pts.push([x, y, dist]); if (r > .1 && R() < .27) eclair(l, x, y, a + RR(-1, 1), r * RR(.3, .6), dist, ep * .55); a += RR(-.1, .1); }
  l.push({ pts, ep });
}
for (const [t, n, lg, f] of [[COUPS[1].t, 6, .4, .75], [COUPS[2].t, 8, .58, 1], [FIN.t, 9, .5, 1], [BOUM, 17, 1.35, 1.7]]) { const l = []; for (let i = 0; i < n; i++) { const a = t === BOUM ? i / n * 6.283 + RR(-.15, .15) : (i % 2 ? RR(-.55, 1.1) : Math.PI - RR(-.55, 1.1)); eclair(l, X0, Y0, a, lg * RR(.5, 1), 0, f * RR(.7, 1.2)); } ECLAIRS.push({ t, l, lg, f }); }
// Fumée
for (const c of COUPS) if (c.a && c !== FIN) for (let i = 0; i < 7; i++) FUMEES.push({ t0: c.t + R() * .05, a: R() < .5 ? RR(-.7, .1) : Math.PI + RR(-.1, .7), v: RR(.22, .6), r0: .09, r1: RR(.2, .36), vie: RR(.7, 1.1), o: .7 * c.f, i: i % 4, ph: R() * 6.28 });
for (let i = 0; i < 20; i++) FUMEES.push({ t0: BOUM, a: i / 20 * 6.283 + RR(-.2, .2), v: RR(.3, .95), r0: .16, r1: RR(.4, .75), vie: RR(1.1, 1.75), o: .55, i: i % 4, ph: R() * 6.28 });

// ---- Images préparées
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const neuf = (w, h, f) => { const c = toile(w, h); f(c.getContext('2d'), c.width, c.height); return c; };
const teinte = (src, col, op = 'source-in') => neuf(src.width, src.height, (x, w, h) => { x.drawImage(src, 0, 0); x.globalCompositeOperation = op; x.fillStyle = typeof col === 'function' ? col(x, w, h) : col; x.fillRect(0, 0, w, h); if (op !== 'source-in') { x.globalCompositeOperation = 'destination-in'; x.drawImage(src, 0, 0); } });
const FLT = 'filter' in g; // Safari ancien n'a pas de filtre de canvas : on les imite
const filtre = (src, f) => FLT ? neuf(src.width, src.height, x => { x.filter = f; x.drawImage(src, 0, 0); }) : neuf(src.width, src.height, (x, w, h) => { const k = +(/grayscale\(([\d.]+)/.exec(f) || [0, 0])[1], b = +(/brightness\(([\d.]+)/.exec(f) || [0, 1])[1]; x.drawImage(src, 0, 0); x.globalCompositeOperation = 'saturation'; x.globalAlpha = k; x.fillStyle = '#808080'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'color-dodge'; x.globalAlpha = 1; const v = Math.round(255 * (1 - 1 / b)); x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-in'; x.drawImage(src, 0, 0); });
const rond = (n, arrets) => neuf(n, n, x => { const h = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); for (const [o, c] of arrets) h.addColorStop(o, c); x.fillStyle = h; x.fillRect(0, 0, n, n); });
const MARGE = .08; // autour des lueurs floues
const lueur = (src, col, flous) => neuf(src.width * (1 + 2 * MARGE) / 2, src.height + 0, (x, w) => { const k = .5, m = src.width * MARGE * k; x.canvas.height = Math.round(src.height * k + 2 * m); const t = teinte(src, col); if (!FLT) { for (const [r, a] of flous) { const q = Math.max(1, r * src.width * k * .9), W2 = Math.max(4, x.canvas.width / q | 0), H2 = Math.max(4, x.canvas.height / q | 0), p = neuf(W2, H2, y => { y.imageSmoothingQuality = 'high'; y.drawImage(t, m / x.canvas.width * W2, m / x.canvas.height * H2, src.width * k / x.canvas.width * W2, src.height * k / x.canvas.height * H2); }); x.imageSmoothingQuality = 'high'; x.globalAlpha = a; x.drawImage(p, 0, 0, x.canvas.width, x.canvas.height); } return; } for (const [r, a] of flous) { x.filter = `blur(${r * src.width * k}px)`; x.globalAlpha = a; x.drawImage(t, m, m, src.width * k, src.height * k); } });
function fixes() { // ne dépendent pas de la taille de l'écran
  S.blanc = rond(512, [[0, `rgba(${BLANC},1)`], [.25, `rgba(${BLANC},.82)`], [.55, 'rgba(250,214,164,.3)'], [1, 'rgba(230,140,70,0)']]);
  S.chaud = rond(256, [[0, 'rgba(255,214,140,1)'], [.18, 'rgba(255,150,60,.62)'], [.5, 'rgba(200,72,18,.2)'], [1, 'rgba(120,30,6,0)']]);
  S.point = rond(64, [[0, 'rgba(255,244,214,1)'], [.2, 'rgba(255,176,84,.85)'], [.5, 'rgba(255,96,24,.25)'], [1, 'rgba(200,50,8,0)']]);
  S.anneau = rond(1024, [[0, 'rgba(255,120,40,0)'], [.5, 'rgba(255,100,30,0)'], [.8, 'rgba(255,116,40,.16)'], [.92, 'rgba(255,160,80,.42)'], [.955, 'rgba(255,214,150,.8)'], [.975, 'rgba(255,150,70,.35)'], [1, 'rgba(255,90,20,0)']]);
  { const x = S.anneau.getContext('2d'); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 70; i++) { const a = R() * 6.283, d = RR(380, 520), X = 512 + Math.cos(a) * d, Y = 512 + Math.sin(a) * d, r = RR(30, 120), h = x.createRadialGradient(X, Y, 0, X, Y, r); h.addColorStop(0, `rgba(0,0,0,${RR(.15, .75)})`); h.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = h; x.fillRect(X - r, Y - r, 2 * r, 2 * r); } } // front irrégulier, comme un souffle
  S.trait = neuf(1024, 64, (x, w, h) => { const a = x.createLinearGradient(0, 0, w, 0); for (const [o, k] of [[0, 0], [.2, .12], [.42, .6], [.5, 1], [.58, .6], [.8, .12], [1, 0]]) a.addColorStop(o, `rgba(255,226,188,${k})`); x.fillStyle = a; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-in'; const b = x.createLinearGradient(0, 0, 0, h); for (const [o, k] of [[0, 0], [.35, .1], [.47, .55], [.5, 1], [.53, .55], [.65, .1], [1, 0]]) b.addColorStop(o, `rgba(0,0,0,${k})`); x.fillStyle = b; x.fillRect(0, 0, w, h); });
  S.eclat = neuf(128, 128, x => { for (const [a, l, w] of [[0, 62, 2.6], [Math.PI / 2, 62, 2.6], [Math.PI / 4, 26, 2], [-Math.PI / 4, 26, 2]]) { x.save(); x.translate(64, 64); x.rotate(a); x.fillStyle = 'rgba(240,238,232,1)'; x.beginPath(); x.moveTo(-l, 0); x.lineTo(0, -w); x.lineTo(l, 0); x.lineTo(0, w); x.fill(); x.restore(); } x.drawImage(rond(64, [[0, 'rgba(240,236,228,.9)'], [.3, 'rgba(220,214,204,.3)'], [1, 'rgba(200,190,180,0)']]), 32, 32); });
  S.rayons = neuf(1024, 1024, x => { x.translate(512, 512); for (let i = 0; i < 90; i++) { const l = 512 * RR(.4, 1), w = RR(.003, .022), a = R() * 6.283, h = x.createRadialGradient(0, 0, 0, 0, 0, l); h.addColorStop(0, `rgba(255,226,180,${RR(.15, .5)})`); h.addColorStop(.4, `rgba(255,150,70,${RR(.05, .2)})`); h.addColorStop(1, 'rgba(255,90,20,0)'); x.fillStyle = h; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, l, a - w, a + w); x.fill(); } });
  const nuage = () => neuf(256, 256, x => { for (let i = 0; i < 90; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * 74, r = RR(12, 46), X = 128 + Math.cos(a) * d, Y = 128 + Math.sin(a) * d, h = x.createRadialGradient(X, Y, 0, X, Y, r), k = RR(.09, .3); x.globalCompositeOperation = R() < .24 ? 'destination-out' : 'source-over'; h.addColorStop(0, `rgba(255,255,255,${k})`); h.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = h; x.fillRect(X - r, Y - r, 2 * r, 2 * r); } });
  const n = [0, 1, 2, 3].map(nuage); S.fumee = n.map(c => teinte(c, 'rgb(122,106,96)')); S.feu = n.map(c => teinte(c, (x, w, h) => { const k = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * .4); k.addColorStop(0, 'rgb(255,190,110)'); k.addColorStop(.5, 'rgb(232,104,36)'); k.addColorStop(1, 'rgb(130,44,14)'); return k; }));
}
function prepare() {
  const dp = devicePixelRatio || 1, k = Math.min(dp, Math.sqrt(4.2e6 / (innerWidth * innerHeight))) ; // jamais plus de 4,2 millions de points : fluide aussi en 4K
  W = cv.width = Math.round(innerWidth * k); H = cv.height = Math.round(innerHeight * k); L = Math.min(.84 * W, .72 * H); s = L / 450;
  const w = Math.min(L, 1200) , h = w * 1.2, couche = (...ids) => neuf(w, h, x => { x.imageSmoothingQuality = 'high'; for (const i of ids) x.drawImage($('#i' + i), 0, 0, w, h); });
  S.titre = couche(5, 6); S.mots = [couche(5), couche(6)]; S.marteau = couche(2);
  const creme = 'rgb(255,242,216)', or = 'rgb(255,222,160)';
  S.titreB = teinte(S.titre, or); S.titreC = neuf(w, h, x => { x.drawImage(S.titreB, 0, 0); x.globalCompositeOperation = 'destination-in'; const r = x.createRadialGradient(X0 * w, Y0 * w, 0, X0 * w, Y0 * w, .42 * w); r.addColorStop(0, '#000'); r.addColorStop(.3, 'rgba(0,0,0,.75)'); r.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = r; x.fillRect(0, 0, w, h); });
  S.titreG = lueur(S.titre, 'rgb(255,104,30)', [[.045, .55], [.014, .7]]);
  S.titreR = teinte(S.titre, 'rgb(190,34,14)'); S.titreV = teinte(S.titre, 'rgb(20,74,110)'); // franges colorées, très brèves
  S.marteauN = teinte(S.marteau, 'rgb(14,10,8)');
  S.marteauF = teinte(teinte(S.marteau, 'rgb(255,150,70)', 'multiply'), (x, w) => { const a = x.createLinearGradient(.69 * w, 0, .34 * w, 0); a.addColorStop(0, 'rgba(0,0,0,1)'); a.addColorStop(.35, 'rgba(0,0,0,.5)'); a.addColorStop(1, 'rgba(0,0,0,0)'); return a; }, 'destination-in');
  // Emblème final : couronne et ornement d'un côté, marteau et titre de l'autre ; argent, incandescent (H), blanc (B), éclat jaune-orange (J)
  for (const [nom, c] of [['cour', couche(1)], ['coeur', couche(2, 3, 4)]]) {
    S[nom] = filtre(c, 'grayscale(.85) brightness(1.42)'); S[nom + 'H'] = teinte(filtre(c, 'grayscale(1) contrast(1.35) brightness(1.15)'), 'rgb(255,140,52)', 'multiply'); S[nom + 'B'] = teinte(c, creme); S[nom + 'J'] = teinte(c, 'rgb(255,106,34)');
  }
  const tout = couche(1, 2, 3, 4); S.toutB = teinte(tout, 'rgb(236,238,240)');
  S.toutG = lueur(tout, 'rgb(196,206,224)', [[.03, .5], [.01, .4]]); S.toutO = lueur(tout, 'rgb(255,110,34)', [[.045, .7], [.014, .8]]);
  S.balai = toile(w, h); S.copie = toile(W, H); S.gc = S.copie.getContext('2d', { alpha: false });
}

// ---- Mouvement
// Le titre encaisse : 0 au contact, plein en 0,016 s, tenu pendant l'arrêt, puis remonte lentement (sans ressort).
const tasse = (c, T) => { const d = T - c.t; if (d <= 0) return 0; if (d < .016) return d / .016; const x = Math.max(0, d - c.stop) / (.06 + .025 * c.f); return x > 12 ? 0 : (1 + x) * Math.exp(-x); };
function titre(T) { let q = 0, dy = 0; if (T < ECHANGE) for (const c of COUPS) { const e = tasse(c, T); q += .07 * c.f * e; if (c.a) dy += .026 * c.f * e; } return { q, dy }; }
const contactY = T => { const e = titre(T); return BAS + e.dy - (BAS - Y0) * (1 - e.q); };
// Le marteau reste sur l'axe vertical du centre : il monte (la tête bascule en arrière), se suspend, tombe. Rien d'autre.
function pose(T) {
  if (T < ENTREE || T >= ECHANGE) return null;
  let i = 0; for (let j = 1; j < 4; j++) if (T >= COUPS[j].t) i = j;
  const p = COUPS[i], c = COUPS[Math.min(i + 1, 3)], d = T - p.t, tenu = (l, h, a, y = 0) => ({ y: contactY(T) - (FX - AX) * K - l * h - y, r: 90 + l * a, l });
  if (i === 3 || (i && d < p.stop)) return tenu(0, 0, 0);                       // arrêt net : toute la masse pèse sur les lettres
  const top = c.t - c.chute, arme = top - c.haut, deb = i ? p.t + p.stop + .13 : ENTREE;
  const u = borne((T - deb) / (arme - deb)), v = borne((T - top) / c.chute), h = borne((T - arme) / c.haut);
  if (i && T < deb) { const x = (d - p.stop) / .13; return tenu(.075 * p.f * 4 * x * (1 - x), c.h, c.a); } // rebond court et lourd
  let l = i ? .93 * doux(Math.pow(u, 1.25)) : .93; l += .07 * doux(h);          // levée lente, arrachée ; il recule encore un peu en haut
  if (T > arme && T < top) l += .008 * c.f * Math.sin((T - arme) * 80) * Math.sin(Math.PI * h); // l'effort
  l *= 1 - Math.pow(v, 2.7);                                                    // chute de plus en plus rapide
  return tenu(l, c.h, c.a, i ? 0 : 1.15 * Math.pow(1 - u, 2.2));                // la première fois il descend du haut de l'écran
}
const large = () => 1 - borne(((H / L - 1.2) / 2 - .09) / .3); // 1 : écran large, peu de place en haut ; 0 : écran haut
function camera(T) {
  let z = 1, x = 0, y = T < ECHANGE ? .1 * L * large() : 0; const e = T - BOUM;
  for (const c of COUPS) { const d = T - c.t; if (d < 0 || (c === FIN && e > 0)) continue; const k = .023 * c.f * L * Math.exp(-d / (.06 + .045 * c.f)); if (k > .15) { y += k * Math.cos(d * 58); x += k * .25 * Math.sin(d * 83); } z += .03 * c.f * Math.min(1, d / .016) * Math.exp(-d / .11); }
  if (T < BOUM) z += -.04 * doux((T - 1.95) / .5) * (1 - Math.pow(borne((T - FIN.t + FIN.chute) / FIN.chute), 2.7)); // recule quand le marteau s'arme pour le dernier coup
  if (e > 0) { const k = .05 * L * Math.exp(-e / .15); if (k > .15) { x += k * .6 * Math.sin(e * 71); y += k * Math.cos(e * 57); } z += .09 * Math.min(1, e / .03) * Math.exp(-Math.max(0, e - .1) / .24); if (e > 1.2) z = 1 + (z - 1) * (1 - doux((e - 1.2) / .4)); }
  return { z, x, y };
}
const flash = T => { if (T < BOUM) return 0; if (T < PLEIN) { const u = (T - BOUM) / (PLEIN - BOUM); return u * u * (3 - 2 * u); } return T < OUVRE ? 1 : Math.exp(-Math.pow((T - OUVRE) / CLAIR, 1.15)); };

// ---- Dessin
const im = (i, a = 1) => { if (a > .004) { g.globalAlpha = Math.min(1, a); g.drawImage(i, 0, 0, L, 1.2 * L); } };
const halo = (i, a) => { if (a > .004) { g.globalAlpha = Math.min(1, a); g.drawImage(i, -MARGE * L, -MARGE * L, L * (1 + 2 * MARGE), L * (1.2 + 2 * MARGE)); } };
const tache = (i, x, y, rx, ry, a) => { if (a > .004) { g.globalAlpha = Math.min(1, a); g.drawImage(i, x - rx, y - ry, 2 * rx, 2 * ry); } };
const op = o => g.globalCompositeOperation = o;
// Temps des effets d'un coup : presque arrêté pendant l'arrêt net, puis il part d'un coup
const elan = (c, T) => { const d = T - c.t; return d < c.stop ? d * .45 : d - c.stop * .55; };

function dessine(T) {
  dernier = T; const m = camera(T), emb = T >= ECHANGE, bx = X0 * L, by = contactY(T) * L;
  let c = null; for (const k of COUPS) if (T >= k.t) c = k;
  const d = c ? T - c.t : 9, e = T - BOUM, fl = flash(T), repos = c ? Math.exp(-Math.max(0, d - c.stop) / .24) : 0, chaud = !c ? .35 : Math.min(1, .3 + .7 * repos);
  const fond = c && c.flash ? c.flash * (d < .022 ? 1 : Math.exp(-(d - .022) / (.04 + .02 * c.f))) : 0; // flash blanc des deux premiers coups
  const vue = () => g.setTransform(m.z, 0, 0, m.z, W / 2 + m.x - m.z * L * .5, H / 2 + m.y - m.z * L * .6);
  g.setTransform(1, 0, 0, 1, 0, 0); op('source-over'); g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); vue();
  // Lueur de forge derrière les lettres
  op('lighter'); if (!emb && c) { tache(S.chaud, bx, .85 * L, 1.0 * L, .6 * L, .13 * chaud); tache(S.chaud, bx, SOL * L, .8 * L, .07 * L, .3 * chaud); }
  if (emb) { const k = Math.exp(-(T - ECHANGE) / .5); tache(S.chaud, bx, Y0 * L, 1.5 * L, 1.1 * L, .5 * k); tache(S.chaud, bx, SOL * L, 1 * L, .09 * L, .4 * k); }
  // Fumée, éclairée par le coup puis froide
  op('source-over');
  for (const q of FUMEES) {
    const t = T - q.t0; if (t < 0 || t > q.vie) continue; const u = t / q.vie, x = 1 - Math.pow(1 - u, 3), r = mix(q.r0, q.r1, x) * L, X = bx + Math.cos(q.a) * q.v * x * L, Y = (Y0 + Math.sin(q.a) * q.v * .7 * x - .34 * u) * L, a = q.o * Math.min(1, t / .05) * Math.pow(1 - u, 1.5), f = Math.exp(-t / .3);
    g.save(); g.translate(X, Y); g.rotate(q.ph + u * .5); tache(S.fumee[q.i], 0, 0, r, r, a); if (f > .02) { op('lighter'); tache(S.feu[q.i], 0, 0, r, r, a * 1.3 * f); } g.restore();
  }
  // Éclair blanc derrière le marteau : il se découpe en noir une fraction de seconde
  if (fond > .004) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = Math.min(1, fond * .9); { const k = borne(fond / c.flash); g.fillStyle = `rgb(${mix(150, 244, k) | 0},${mix(74, 238, k * k) | 0},${mix(30, 226, k * k) | 0})`; } g.fillRect(0, 0, W, H); vue(); tache(S.blanc, bx, by, 1.5 * L, 1.5 * L, .75 * fond); }
  if (e > 0 && e < 1.1) { op('lighter'); g.save(); g.translate(bx, by); g.rotate(.12 * e); const r = L * (1 + 1.5 * (1 - Math.exp(-e / .12))); tache(S.rayons, 0, 0, r, r, .95 * Math.exp(-Math.max(0, e - .1) / .24)); g.restore(); }
  op('source-over');

  if (!emb) {
    const j = titre(T), b = c ? c.base + c.pic * repos : 1, tr = () => { g.translate(bx, (BAS + j.dy) * L); g.scale(1 + .4 * j.q, 1 - j.q); g.translate(-bx, -BAS * L); };
    if (!c) { // les deux mots arrivent des côtés, avec leur traînée
      for (let n = 5; n >= 0; n--) { const u = Math.pow(borne((T - n * .007) / COUPS[0].t), 2.6), v = 1 - u, a = n ? .16 : 1; if (n && u < .02) continue; for (const [i, sg] of [[0, 1], [1, -1]]) { g.save(); g.translate(sg * v * (W / 2 + .5 * L), sg * .13 * H * v); g.translate(.5 * L, .8 * L); g.rotate(sg * .4 * v); g.translate(-.5 * L, -.8 * L); im(S.mots[i], a); g.restore(); } }
    } else {
      g.save(); tr(); op('lighter'); halo(S.titreG, .22 + .75 * repos * Math.min(1, c.f)); op('source-over'); im(S.titre, b); op('lighter'); if (b > 1) im(S.titre, (b - 1) * .8);
      if (c.a) { im(S.titreC, 1.2 * Math.exp(-Math.max(0, d - c.stop) / .2)); im(S.titreB, [0, .55, .85, 1][COUPS.indexOf(c)] * Math.exp(-Math.max(0, d - .03) / .09) + (e > 0 ? 1 : 0)); }
      else im(S.titreB, .4 * Math.exp(-d / .06));
      const fr = c.a ? Math.exp(-d / .045) * c.f : 0; if (fr > .03) { const o = .014 * L * fr; g.save(); g.translate(-o, 0); im(S.titreR, .75); g.translate(2 * o, 0); im(S.titreV, .75); g.restore(); } // séparation des couleurs
      g.restore(); op('source-over');
    }
    // Marteau, avec son flou de vitesse
    const p = pose(T); if (p) {
      const met = q => { g.save(); g.translate(bx, q.y * L); g.rotate(q.r * Math.PI / 180); g.scale(K, K); g.translate(-AX * L, -FY * L); };
      const tombe = !(c && c.a && d < c.stop + .1);
      if (tombe) for (let n = 11; n > 0; n--) { const f = pose(T - n * .0017); if (!f) continue; const v = Math.abs(f.r - p.r) + 70 * Math.abs(f.y - p.y); if (v / n > .25) { met(f); im(S.marteau, .17 * (1 - n / 13) * borne(v / n / .7)); g.restore(); } }
      met(p); im(S.marteau); const pres = Math.pow(1 - borne(p.l), 2); if (fond > .02) im(S.marteauN, 1.15 * fond);
      op('lighter'); im(S.marteauF, (c ? 1 : .3) * (.16 + .5 * pres * chaud + (c && c.a ? .9 * repos : 0)) * (1 - fond)); g.restore(); op('source-over');
    }
  }

  // ---- Lumières du choc
  op('lighter');
  for (const c of COUPS) {
    const d = T - c.t; if (d < 0 || (c === FIN && emb)) continue; const y = c.a ? by : .8 * L, t = elan(c, T), k = Math.exp(-Math.max(0, d - c.stop) / .13) * Math.min(1, c.f);
    tache(S.chaud, bx, y, L * (.2 + .3 * c.f), L * (.13 + .2 * c.f), k); if (!c.a) continue;
    tache(S.blanc, bx, y, L * .16 * c.f, L * .09 * c.f, 1.2 * Math.exp(-d / .06));
    const st = Math.exp(-Math.max(0, d - .03) / .08), l = Math.max(W, L) * (.35 + .55 * Math.min(1, d / .05)) * c.f; tache(S.trait, bx, y, l, .055 * L * c.f, st);
    const u = t / (.3 + .12 * c.f); if (u < 1) { const r = L * (.06 + (.6 + .45 * c.f) * (1 - Math.pow(1 - u, 2.6))), a = Math.pow(1 - u, 1.7) * Math.min(1, u * 9) * .8; tache(S.anneau, bx, y, r, r * .4, a); }
  }
  if (e > 0) { // l'explosion
    const y = emb ? Y0 * L : by; tache(S.trait, bx, y, Math.max(W, L) * (.5 + 1.1 * Math.min(1, e / .09)), .15 * L, 1.1 * Math.exp(-Math.max(0, e - .15) / .2)); tache(S.chaud, bx, y, L * 1.1, L * .85, .9 * Math.exp(-Math.max(0, e - .15) / .16));
    for (const [r0, du, ey, a0, x0] of [[2.1, .7, 1, .8, 0], [2.4, .95, .32, .75, .03]]) { const u = (e - x0) / du; if (u > 0 && u < 1) { const r = L * (.08 + r0 * (1 - Math.pow(1 - u, 2.4))); tache(S.anneau, bx, y, r, r * ey, a0 * Math.pow(1 - u, 1.4)); } }
  }
  // Éclairs : jaillissent en 0,05 s, puis refroidissent du blanc à l'orange
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const q of ECLAIRS) {
    const gros = q.t === BOUM, t = T - q.t, vie = gros ? .42 : .24 + .08 * q.f; if (t < 0 || t > vie || (q.t === FIN.t && e > 0)) continue; const u = t / vie, port = q.lg * 1.7 * Math.min(1, t / (gros ? .07 : .045)), a = Math.pow(1 - u, 1.5) * (.8 + .2 * Math.sin(t * 190)), y = (emb ? 0 : by - Y0 * L);
    for (const lot of [0, 1]) { const tr = new Path2D(); for (const { pts, ep } of q.l) { if ((ep > .5 * q.f) !== !lot) continue; let ok = 0; for (const [px, py, di] of pts) { if (di > port) break; const X = px * L, Y = py * L + y; ok++ ? tr.lineTo(X, Y) : tr.moveTo(X, Y); } }
      const w = s * (lot ? .55 : 1) * q.f * (1 - .5 * u); for (const [k, col, al] of [[15, '255,84,18', .1], [6, '255,120,40', .3], [2.1, u < .4 ? '255,240,212' : '255,190,110', 1]]) { g.globalAlpha = a * al; g.strokeStyle = `rgb(${col})`; g.lineWidth = Math.max(.6, w * k); g.stroke(tr); } }
  }
  // Étincelles : regroupées par température et par grosseur pour rester fluide
  const lots = {}, gouttes = [], halos = [];
  for (const p of P) {
    const t = (p.src ? elan(p.src, T) : e) - p.t0; if (t <= 0 || t >= p.vie) continue; const i = t / PAS, n = Math.min(i | 0, p.n - 2), f = i - n, q = p.p, x = mix(q[2 * n], q[2 * n + 2], f) * L, y = mix(q[2 * n + 1], q[2 * n + 3], f) * L, u = t / p.vie;
    if (p.goutte) { const o = Math.max(0, n - 1); gouttes.push(x, y, q[2 * o] * L, q[2 * o + 1] * L, u, p.w); continue; }
    const cl = Math.min(5, u * 6 | 0) * 3 + (p.w < 1.1 ? 0 : p.w < 1.9 ? 1 : 2), tr = lots[cl] || (lots[cl] = new Path2D()), lg = Math.min(n, p.src ? 3 : 4);
    if (cl % 3) halos.push(x, y, q[2 * (n - lg)] * L, q[2 * (n - lg) + 1] * L, cl);
    tr.moveTo(x, y); for (let j = 0; j <= lg; j++) if (j < lg || lg) tr.lineTo(q[2 * (n - j)] * L, q[2 * (n - j) + 1] * L);
  }
  const TEMP = [[255, 246, 222, 1], [255, 224, 160, 1], [255, 188, 98, .95], [255, 146, 54, .85], [240, 98, 26, .65], [190, 58, 14, .38]];
  for (let i = 0; i < halos.length; i += 5) { // lueur douce : une image floue étirée le long de la traînée, plus forte vers la tête (un trait large aurait un bord net)
    const x = halos[i], y = halos[i + 1], dx = x - halos[i + 2], dy = y - halos[i + 3], cl = halos[i + 4], r = [0, 5.5, 8][cl % 3] * s, l = Math.hypot(dx, dy) || 1, X = x - .35 * dx, Y = y - .35 * dy, co = m.z * dx / l, si = m.z * dy / l;
    if (Math.abs(X - bx) * m.z > W / 2 + 60 * s || Y * m.z > H) continue; // hors de l'écran
    g.setTransform(co, si, -si, co, W / 2 + m.x + m.z * (X - L * .5), H / 2 + m.y + m.z * (Y - L * .6)); tache(S.point, 0, 0, r + .5 * l, r, .42 * TEMP[cl / 3 | 0][3]);
  }
  vue();
  for (const cl in lots) { const [r, v, b, a] = TEMP[cl / 3 | 0], w = [.9, 1.5, 2.3][cl % 3] * s; g.strokeStyle = `rgb(${r},${v},${b})`; g.globalAlpha = a; g.lineWidth = w * (1 - .06 * (cl / 3 | 0)); g.stroke(lots[cl]); }
  for (let i = 0; i < gouttes.length; i += 6) { // métal fondu : grosses gouttes étirées par la vitesse
    const [x, y, xo, yo, u, w] = gouttes.slice(i, i + 6), k = 1 - u * u, [r, v, b] = TEMP[Math.min(4, u * 5 | 0)], z = w * s * (1 - .4 * u); tache(S.point, x, y, z * 3.4, z * 3.4, .8 * k); g.globalAlpha = k; g.strokeStyle = `rgb(${r},${v},${b})`; g.lineWidth = z * 1.1; g.beginPath(); g.moveTo(xo, yo); g.lineTo(x + .01, y); g.stroke();
  }
  for (const b of BRAISES) { const t = T - b.t0; if (t < 0 || t > b.vie) continue; const u = t / b.vie, r = b.r * s * 3.2, X = (b.x + b.dx * t + b.b * Math.sin(b.ph + b.o * t)) * L, Y = (b.y - b.v * t) * L; tache(S.point, X, Y, r, r, Math.sin(Math.PI * Math.pow(u, .55)) * (.75 + .25 * Math.sin(b.ph + 31 * t))); }

  let voir = null;
  if (emb) { // devant les étincelles, pour rester lisible
    // Emblème complet : il était déjà là quand le flash s'ouvre. Les côtés et l'ornement finissent d'être projetés dans la lumière.
    op('source-over'); const t = T - ECHANGE, blanc = Math.exp(-Math.pow(t / .24, 3)), roux = 1 - doux((t - .3) / .55), u = borne(t / .24) - 1, o = 1 + 2.4 * u * u * u + 1.4 * u * u, w = S.cour.width, h = S.cour.height;
    const morceaux = (nom, a) => { if (a < .004) return; g.globalAlpha = Math.min(1, a); const i = S['cour' + nom]; // gauche, droite, bas
      for (const [x0, y0, x1, y1, dx, dy, rt] of [[0, 0, .5, .8, .22, .1, .25], [.5, 0, 1, .8, -.22, .1, -.25], [0, .8, 1, 1.2, 0, -.2, 0]]) { const k = 1 - o; g.save(); g.translate(X0 * L, Y0 * L); g.translate(dx * k * L, dy * k * L); g.rotate(rt * k); if (y0) g.scale(1 - .7 * k, 1); g.translate(-X0 * L, -Y0 * L); g.drawImage(i, x0 * w, y0 * w, (x1 - x0) * w, (y1 - y0) * w, x0 * L, y0 * L, (x1 - x0) * L, (y1 - y0) * L); g.restore(); } im(S['coeur' + nom], a); };
    op('lighter'); halo(S.toutO, .9 * roux); halo(S.toutG, .5 * doux((t - .5) / .6)); op('source-over');
    // Refroidissement blanc, jaune, orange, argent : le blanc fond sur un métal qui brille encore (couche J ajoutée), sinon les bords sombres le rendraient gris
    const vif = 1 - doux((t - .16) / .56);
    morceaux('', 1); morceaux('H', roux); op('lighter'); morceaux('J', vif); op('source-over'); morceaux('B', blanc); voir = () => { vue(); op('lighter'); morceaux('J', .8 * blanc); morceaux('B', .85 * blanc * blanc); };
    // Un reflet balaie l'argent, puis les épines scintillent à son passage
    const b = (T - 3.42) / .62; if (b > 0 && b < 1) {
      const x = S.balai.getContext('2d'), X = mix(-.45, 1.45, b) * w; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, w, h); x.save(); x.transform(1, 0, -.35, 1, .21 * w, 0); const k = x.createLinearGradient(X - .17 * w, 0, X + .17 * w, 0); k.addColorStop(0, 'rgba(0,0,0,0)'); k.addColorStop(.42, 'rgba(0,0,0,.35)'); k.addColorStop(.5, 'rgba(0,0,0,1)'); k.addColorStop(.58, 'rgba(0,0,0,.35)'); k.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = k; x.fillRect(X - .17 * w, 0, .34 * w, h); x.restore(); x.globalCompositeOperation = 'source-in'; x.drawImage(S.toutB, 0, 0);
      op('lighter'); im(S.balai, 1); im(S.balai, .45);
    }
    op('lighter'); for (const [px, py] of POINTES) { const k = (T - (3.42 + .62 * (px - .35 * (py - .6) + .45) / 1.9)) / .34; if (k > 0 && k < 1) { const a = Math.sin(Math.PI * Math.pow(k, .6)), r = L * .055 * a; g.save(); g.translate(px * L, py * L); g.rotate(.5 * k); tache(S.eclat, 0, 0, r, r, a); g.restore(); } }
  }

  // ---- Déformations : air brûlant au-dessus des lettres, onde de choc, zoom brusque
  const copie = () => { S.gc.drawImage(cv, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; op('source-over'); };
  const sx = W / 2 + m.x, sy = H / 2 + m.y + m.z * (by - .6 * L), ch = !emb && c ? repos * Math.min(1, c.f) : emb ? .7 * Math.exp(-(T - ECHANGE) / .35) : 0;
  if (ch > .06 && fl < .97) { copie(); const y0 = Math.max(0, sy - .5 * L | 0), y1 = Math.min(H, sy + .42 * L | 0), pas = Math.max(2, Math.round(3.2 * s)), amp = 3 * s * ch; for (let y = y0; y < y1; y += pas) { const q = (y - y0) / (y1 - y0), o = amp * Math.sin(Math.PI * q) * (Math.sin(y / s * .085 + T * 34) + .6 * Math.sin(y / s * .19 - T * 51)); g.drawImage(S.copie, 0, y, W, pas, o, y, W, pas); } }
  for (const [t, du, r0, ey, f] of [[COUPS[1].t + .03, .3, .95, .62, .8], [COUPS[2].t + .035, .34, 1.15, .62, 1], [BOUM, .6, 2.1, 1, 1.7]]) {
    const u = (T - t) / du; if (u <= 0 || u >= 1 || fl > .97) continue; copie(); const r = L * (.05 + r0 * (1 - Math.pow(1 - u, 2.4))), ep = .1 * L * f * (.4 + u), amp = .075 * f * (1 - u);
    for (let i = 0; i < 6; i++) { const r1 = r + ep * (i / 6 - .5), r2 = r1 + ep / 6, z = 1 + amp * Math.sin(Math.PI * (i + .5) / 6); if (r1 <= 0) continue; g.save(); g.beginPath(); g.ellipse(sx, sy, r2, r2 * ey, 0, 0, 6.2832); g.ellipse(sx, sy, r1, r1 * ey, 0, 0, 6.2832); g.clip('evenodd'); g.translate(sx, sy); g.scale(z, z); g.drawImage(S.copie, -sx, -sy); g.restore(); }
  }
  const zo = e > 0 && e < .13 ? 1 - e / .13 : c && c.a && d < .07 ? .5 * c.f * (1 - d / .07) : 0; if (zo > .05) { copie(); for (const k of [1.012, 1.024, 1.037, 1.051, 1.066, 1.082]) { g.setTransform(k, 0, 0, k, sx * (1 - k), sy * (1 - k)); g.globalAlpha = .17 * Math.min(1, zo); op('lighter'); g.drawImage(S.copie, 0, 0); } }
  // ---- Voile blanc : léger sur les deux premiers coups, total sur l'explosion
  g.setTransform(1, 0, 0, 1, 0, 0); op('source-over'); const voile = Math.max(fl, .3 * fond);
  if (e > 0 && T < PLEIN) { const r = Math.hypot(W, H) * (.15 + 1.1 * e / (PLEIN - BOUM)); tache(S.blanc, sx, sy, r, r, Math.min(1, e / .03)); }
  if (voile > .003) { g.globalAlpha = voile; g.fillStyle = T > OUVRE ? `rgb(${mix(244, 226, 1 - fl) | 0},${mix(238, 176, 1 - fl) | 0},${mix(226, 128, 1 - fl) | 0})` : `rgb(${BLANC})`; g.fillRect(0, 0, W, H); }
  if (voir && T > OUVRE && T < OUVRE + .5) voir(); // l'emblème perce la lumière avant le reste
  g.globalAlpha = 1;
}

// ---- Lecture, pilotée par l'ouverture du jeu
let vivant = 0; const taille = () => { if (S.titre) { prepare(); dessine(dernier); } }; let att = 0; const suit = () => { clearTimeout(att); att = setTimeout(taille, 60); };
return {
  duree: DUREE, dessine,
  pret: () => Promise.race([Promise.all([1, 2, 3, 4, 5, 6].map(i => { const m = IM[i] = new Image(); m.src = VU(`art/lf_${i}.webp`); return m.decode(); })), new Promise((ok, ko) => setTimeout(ko, 6000))]).then(() => { fixes(); prepare(); for (const t of [.97, 2.62, 2.76, 2.95, 3.7, 0]) dessine(t); addEventListener('resize', suit); }),
  joue: () => { vivant = 1; const t0 = performance.now(), pas = () => { if (!vivant) return; const t = (performance.now() - t0) / 1000; dessine(Math.min(t, DUREE)); if (t < DUREE) requestAnimationFrame(pas); }; pas(); },
  fige: () => dessine(DUREE),
  fin: () => { vivant = 0; removeEventListener('resize', suit); for (const k in S) { const a = Array.isArray(S[k]) ? S[k] : [S[k]]; for (const c of a) if (c.canvas === undefined && c.width) c.width = c.height = 1; delete S[k]; } } // rend la mémoire
};
})();

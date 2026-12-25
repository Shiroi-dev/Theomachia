// Jouer en ligne, de téléphone à téléphone. Un service gratuit (PeerJS) présente les deux joueurs, puis tout passe en direct entre eux.
// Rien de ce qui arrive de l'autre n'est cru sur parole : on nettoie les noms, on vérifie les codes, on borne les nombres.
const LNA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', LNN = 10, lnCle = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => LNA[x % LNA.length]).join('');
const LN = { p: null, pr: null, st: 'off', F: new Map(), dem: [], room: null, L: [], att: new Map(), code: store.get('lncode') || '' };
if (!/^[A-Z2-9]{6}$/.test(LN.code)) store.set('lncode', LN.code = lnCle(6));
const lnId = c => 'theomachia-a-' + c, lnSlot = i => 'theomachia-s-' + i, amis = () => store.get('amis') || [], amisSet = L => store.set('amis', L.slice(0, 40)), amiDe = c => amis().find(a => a.c === c);
const lnNom = n => String(n || '').replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 14) || 'Champion', lnMoi = () => ({ v: VER, c: LN.code, n: lnNom(store.get('nom')), i: PROF.ic, g: LN.god || (LN.god = SELG.includes(store.get('lngod')) ? store.get('lngod') : 'hades') });
const lnNet = m => { m = m && typeof m === 'object' ? m : {}; return { v: String(m.v || '').slice(0, 6), c: /^[A-Z2-9]{6}$/.test(m.c) ? m.c : '', n: lnNom(m.n), i: typeof m.i === 'string' && Object.keys(HEROES).concat(SELG).includes(m.i) && ART.portrait[m.i] ? m.i : 'hades', g: SELG.includes(m.g) ? m.g : 'hades' }; };
const lnDit = (c, o) => { try { if (c && c.open) { c.send(o); return 1; } } catch (e) { } return 0; }, lnFin = c => { try { c && c.close(); } catch (e) { } };
const lnOpt = () => ({ debug: 0, ...(location.hostname === 'localhost' ? { host: 'localhost', port: 9100, path: '/', secure: false, config: { iceServers: [] } } : {}) });
/* ---------- SE BRANCHER ---------- */
const lnLib = () => window.Peer ? Promise.resolve() : new Promise((ok, ko) => { const s = document.createElement('script'); s.src = VU('peerjs.min.js'); s.onload = ok; s.onerror = () => { s.remove(); ko(new Error('lib')); }; document.head.append(s); });
function lnOuvre() { // une seule porte par joueur : son code. La clé gardée ici empêche un autre de prendre sa place
  if (LN.p && !LN.p.destroyed && LN.st === 'on') return Promise.resolve(); if (LN.pr) return LN.pr; LN.st = 'va'; lnUI(); let cle = store.get('lncle'); if (!cle) store.set('lncle', cle = lnCle(20));
  return LN.pr = lnLib().then(() => new Promise((ok, ko) => {
    const p = LN.p = new Peer(lnId(LN.code), { ...lnOpt(), token: cle }), t = setTimeout(() => rate('lent'), 14000), rate = r => { clearTimeout(t); if (LN.p === p) LN.p = null; try { p.destroy(); } catch (e) { } ko(new Error(r)); };
    p.on('open', () => { clearTimeout(t); LN.st = 'on'; LN.pr = null; ok(); lnAmis(); lnUI(); }); p.on('connection', c => lnEntre(c, 0));
    p.on('error', e => { if (e.type === 'peer-unavailable') { const k = (/(theomachia-[a-z]-[A-Z0-9]+)/.exec(e.message) || [])[1], f = LN.att.get(k); if (f) { LN.att.delete(k); f(); } return; } if (LN.st !== 'on') rate(e.type === 'unavailable-id' ? 'double' : 'reseau'); });
    p.on('disconnected', () => { if (LN.p !== p || p.destroyed) return; LN.st = 'va'; lnUI(); setTimeout(() => { if (LN.p === p && !p.destroyed && p.disconnected) try { p.reconnect(); } catch (e) { } }, 2500); });
  })).catch(e => { LN.pr = null; LN.st = e.message === 'double' ? 'double' : 'ko'; lnUI(); throw e; });
}
// appeler quelqu'un : la promesse rend la liaison ouverte, ou dit pourquoi elle ne s'ouvre pas
function lnVers(id, md, ms = 12000) {
  return new Promise((ok, ko) => { if (!LN.p || LN.p.destroyed || LN.p.disconnected) return ko(new Error('reseau')); let c; try { c = LN.p.connect(id, { metadata: { ...lnMoi(), ...md }, serialization: 'json', reliable: true }); } catch (e) { return ko(new Error('reseau')); } if (!c) return ko(new Error('reseau')); let f = 0; const non = r => { if (f) return; f = 1; clearTimeout(t); LN.att.delete(id); lnFin(c); ko(new Error(r)); }, t = setTimeout(() => non('bloque'), ms); LN.att.set(id, () => non('absent')); c.on('open', () => { if (f) return lnFin(c); f = 1; clearTimeout(t); LN.att.delete(id); ok(c); }); c.on('error', () => non('bloque')); });
}
/* ---------- CEUX QUI FRAPPENT À LA PORTE ---------- */
function lnEntre(c, slot) {
  const m = lnNet(c.metadata), k = c.metadata && c.metadata.k; let n = 0; const R = LN.room; if (!/^theomachia-a-/.test(c.peer) || c.peer !== lnId(m.c)) return lnFin(c);
  c.on('open', () => {
    if (k === 'info') { lnDit(c, { t: 'info', m: lnMoi(), l: !!(R && R.pub && !R.co), q: R && R.q ? 1 : 0 }); return void setTimeout(() => lnFin(c), 1500); }
    if (k === 'duel') return duelEntre(c, m, slot); if (k !== 'ami') return lnFin(c);
    if (amiDe(m.c)) return lnTient(c, m); if (LN.dem.length > 8 || (store.get('lnnon') || []).includes(m.c)) return lnFin(c); LN.dem = LN.dem.filter(d => d.m.c !== m.c); LN.dem.push({ m, c }); lnAppel('ami', m); lnUI();
  });
}
/* ---------- LES AMIS ---------- */
function lnTient(c, m) { // liaison gardée ouverte avec un ami présent
  const o = LN.F.get(m.c); if (o && o.c !== c) lnFin(o.c); const f = { c, m, e: 0 }; LN.F.set(m.c, f); const L = amis(), a = L.find(a => a.c === m.c); if (a) { Object.assign(a, { n: m.n, i: m.i, w: 0 }); amisSet(L); }
  c.on('data', d => { if (!d || typeof d !== 'object') return; if (d.t === 'moi') { f.m = { ...lnNet(d.m), c: m.c }; f.e = d.e | 0; const L = amis(), a = L.find(a => a.c === m.c); if (a) { Object.assign(a, { n: f.m.n, i: f.m.i, w: 0 }); amisSet(L); } lnUI(); } if (d.t === 'inv' && performance.now() - (f.inv || -9e9) > 5000) { f.inv = performance.now(); f.e = 1; lnAppel('inv', f.m); lnUI(); } });
  c.on('close', () => { if (LN.F.get(m.c) === f) { LN.F.delete(m.c); lnUI(); } }); lnDit(c, { t: 'moi', m: lnMoi(), e: lnEtat() }); lnUI();
}
const lnEtat = () => DU.on ? 2 : LN.room && !LN.room.co ? 1 : 0, lnCrie = () => { for (const f of LN.F.values()) lnDit(f.c, { t: 'moi', m: lnMoi(), e: lnEtat() }); };
function lnAmis() { if (LN.st !== 'on') return; for (const a of amis()) if (!LN.F.has(a.c) && !LN.att.has(lnId(a.c))) lnVers(lnId(a.c), { k: 'ami' }, 15000).then(c => lnTientA(c, a)).catch(() => { }); }
function lnTientA(c, a) { // je l'ai appelé : il n'est « présent » qu'une fois qu'il m'a répondu
  const w = d => { if (d && d.t === 'moi') { c.off('data', w); const m = { ...lnNet(d.m), c: a.c }; lnTient(c, m); const f = LN.F.get(a.c); if (f) f.e = d.e | 0; lnUI(); } }; c.on('data', w);
}
async function amiAjoute(code) {
  code = String(code || '').toUpperCase().replace(/[^A-Z2-9]/g, ''); if (code.length !== 6) return lnMot('Un code fait six caractères.'); if (code === LN.code) return lnMot('C\'est ton propre code.'); if (!amiDe(code)) amisSet([...amis(), { c: code, n: code, i: '', w: 1 }]); store.set('lnnon', (store.get('lnnon') || []).filter(c => c !== code)); lnUI();
  try { await lnOuvre(); const c = await lnVers(lnId(code), { k: 'ami' }, 15000); lnTientA(c, { c: code }); lnMot('Demande envoyée.'); } catch (e) { lnMot(e.message === 'absent' ? 'Pas en ligne. La demande partira quand vous serez connectés en même temps.' : LNR[e.message] || LNR.bloque); }
}
function amiRep(code, oui) { const d = LN.dem.find(d => d.m.c === code); LN.dem = LN.dem.filter(x => x !== d); if (!d) return lnUI(); if (!oui) { store.set('lnnon', [...(store.get('lnnon') || []), code].slice(-60)); lnFin(d.c); return lnUI(); } amisSet([...amis().filter(a => a.c !== code), { c: code, n: d.m.n, i: d.m.i }]); if (d.c.open) lnTient(d.c, d.m); else lnAmis(); lnUI(); }
function amiOte(code) { amisSet(amis().filter(a => a.c !== code)); const f = LN.F.get(code); if (f) { LN.F.delete(code); lnFin(f.c); } lnUI(); }
const LNR = { reseau: 'Pas de connexion au service de rencontre. Vérifie ton réseau et réessaie.', lent: 'Le service de rencontre ne répond pas. Réessaie dans un moment.', lib: 'Il faut être connecté à internet.', double: 'Le jeu est déjà ouvert ailleurs avec ton code. Ferme l\'autre, puis réessaie.', absent: 'Cette partie n\'est plus là.', bloque: 'Vos deux connexions refusent de se parler. Essayez tous les deux en wifi.', plein: 'Quelqu\'un a déjà pris la place.', ver: 'Vous n\'avez pas la même version du jeu. Mettez-le à jour tous les deux.', ferme: 'La partie est fermée.' };
/* ---------- LES PARTIES OUVERTES : dix places connues de tous, qu'on va regarder une par une ---------- */
const lnVoit = i => lnVers(lnSlot(i), { k: 'info' }, 9000).then(c => new Promise((ok, ko) => { const t = setTimeout(() => { lnFin(c); ko(); }, 4000); c.on('data', d => { if (!d || d.t !== 'info') return; clearTimeout(t); lnFin(c); ok({ i, m: lnNet(d.m), l: !!d.l, q: !!d.q }); }); }));
async function lnListe(max = LNN) { const R = await Promise.all(Array.from({ length: max }, (_, i) => lnVoit(i + 1).catch(() => null))); return R.filter(r => r && r.l && r.m.c !== LN.code); }
async function lnRafr() { if (LN.cherche) return; LN.cherche = 1; lnUI(); try { await lnOuvre(); LN.L = await lnListe(); } catch (e) { LN.L = []; } LN.cherche = 0; LN.vu = 1; lnUI(); }
function lnPlace(R, i = 1) { // prendre la première place libre
  if (i > LNN || LN.room !== R || !R.pub) return; let p; try { p = new Peer(lnSlot(i), lnOpt()); } catch (e) { return; } R.sp = p; p.on('open', () => { if (LN.room !== R || !R.pub) return p.destroy(); R.slot = i; duoUI(); }); p.on('connection', c => lnEntre(c, 1)); p.on('error', e => { if (e.type === 'unavailable-id') { p.destroy(); lnPlace(R, i + 1); } });
}
const lnRend = R => { if (R && R.sp) { const p = R.sp; R.sp = null; R.slot = 0; setTimeout(() => { try { p.destroy(); } catch (e) { } }, 300); } };

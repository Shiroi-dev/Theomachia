// Charge les modèles sculptés (dossier forge/) : géométrie légère + textures cuites depuis la version haute définition.
const FORGE = { tex: {}, m: {} }; {
const lowMem = (navigator.deviceMemory && navigator.deviceMemory <= 3);
// un réseau de téléphone lâche parfois : chaque fichier a quatre essais
const re = async f => { for (let n = 0; ; n++) try { return await f(); } catch (e) { if (n > 2) throw e; await new Promise(r => setTimeout(r, 600 * (n + 1))); } }, get = u => re(async () => { const r = await fetch(VU(u)); if (!r.ok) throw new Error(u + ' ' + r.status); return /json$/.test(u) ? r.json() : r.arrayBuffer(); });
const img1 = (src, half) => new Promise((ok, ko) => { const i = new Image(); i.onload = () => { if (!half) return ok(i); const c = document.createElement('canvas'); c.width = i.width >> 1; c.height = i.height >> 1; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); ok(c); }; i.onerror = () => ko(new Error(src)); i.src = VU(src); }), img = (s, h) => re(() => img1(s, h));
const tx = (i, rep) => { const t = new THREE.Texture(i); t.flipY = false; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.needsUpdate = true; return t; };
FORGE.load = async step => {
  let n = 0; const all = 14, tick = v => { step(++n / all); return v; }, P = 'forge/';
  const [meta, bin] = await Promise.all([get(P + 'geo.json').then(tick), get(P + 'geo.bin').then(tick), ...['E', 'F', 'H', 'K'].flatMap(a => ['c', 'n'].map(k => img(P + a + k + '.webp', lowMem).then(i => { FORGE.tex[a + k] = tx(i); }).then(tick))), ...['road', 'grass', 'snow', 'dirt'].map(k => img(P + k + '.webp').then(i => { FORGE.tex[k] = tx(i, true); }).then(tick))]);
  FORGE.m = meta.m; FORGE.bin = await deballe(bin, meta.z);
};
// les modèles voyagent compressés ; les vieux téléphones qui ne savent pas ouvrir la boîte passent par la petite version écrite ici
const ouvre = (src, len) => { const s = new Uint8Array(src), o = new Uint8Array(len); let p = 0, bb = 0, bn = 0, w = 0;
  const bits = n => { while (bn < n) { bb |= s[p++] << bn; bn += 8; } const v = bb & ((1 << n) - 1); bb >>>= n; bn -= n; return v; }, arbre = L => { const c = new Uint16Array(16), f = new Uint16Array(16), y = new Uint16Array(L.length); for (const l of L) c[l]++; c[0] = 0; for (let i = 1; i < 16; i++) f[i] = f[i - 1] + c[i - 1]; L.forEach((l, i) => { if (l) y[f[l]++] = i; }); return { c, y }; };
  const lit = t => { let c = 0, f = 0, i = 0; for (let l = 1; l < 16; l++) { c |= bits(1); const n = t.c[l]; if (c - n < f) return t.y[i + c - f]; i += n; f = (f + n) << 1; c <<= 1; } throw new Error('boite'); };
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DE = DB.map((_, i) => i < 2 ? 0 : (i >> 1) - 1);
  for (let fin = 0; !fin;) { fin = bits(1); const ty = bits(2); if (!ty) { bb = bn = 0; const n = s[p] | s[p + 1] << 8; p += 4; o.set(s.subarray(p, p + n), w); p += n; w += n; continue; }
    let A, B; if (ty === 1) { const L = Array.from({ length: 288 }, (_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8); A = arbre(L); B = arbre(Array(30).fill(5)); } else { const nl = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4, C = Array(19).fill(0); for (let i = 0; i < nc; i++) C[[16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15][i]] = bits(3); const t = arbre(C), L = []; while (L.length < nl + nd) { const v = lit(t); if (v < 16) L.push(v); else { const x = v === 16 ? L[L.length - 1] : 0; let n = v === 16 ? 3 + bits(2) : v === 17 ? 3 + bits(3) : 11 + bits(7); while (n--) L.push(x); } } A = arbre(L.slice(0, nl)); B = arbre(L.slice(nl)); }
    for (;;) { let v = lit(A); if (v < 256) o[w++] = v; else if (v === 256) break; else { v -= 257; let n = LB[v] + bits(LE[v]); const d = lit(B), k = DB[d] + bits(DE[d]); while (n--) { o[w] = o[w - k]; w++; } } } } return o; };
FORGE.ouvre = ouvre;
const deballe = FORGE.deballe = async (b, len) => { try { const r = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); if (r.length === len) return r; } catch (e) { } return ouvre(b, len); };
// dans la boîte : l'écart d'un sommet au suivant, octets rangés par plan
const plans = (o, n, k, W) => { const b = FORGE.bin, N = n * k, r = W === 2 ? new Uint16Array(N) : new Uint8Array(N); for (let c = 0; c < k; c++) { let v = 0; for (let i = 0; i < n; i++) { const q = o + c * n + i; v += b[q] + (W === 2 ? b[q + N] << 8 : 0); r[i * k + c] = v; } } return r; }, suite_ = (o, m) => { const b = FORGE.bin, r = new Uint16Array(m); let h = 0; for (let i = 0; i < m; i++) { const v = h - (b[o + i] | b[o + m + i] << 8); if (v === h) h++; r[i] = v; } return r; };
const crans = d => d && d.map(([m, o]) => { const b = FORGE.bin, t = new Uint16Array(m); let v = 0; for (let i = 0; i < m; i++) { v += b[o + i] | b[o + m + i] << 8; t[i] = v; } return t; });
const cache = {};
// lit un modèle : lo = version simplifiée à couleurs par sommet
FORGE.raw = (name, lo) => {
  const key = name + (lo ? '~' : ''); if (cache[key]) return cache[key]; const e = FORGE.m[name], L = lo && e.l, h = L || e.h, n = h[0], q = plans(h[2], n, 3, 2), pos = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) pos[i] = q[i] / 65535 * e.sc + e.mn[i % 3];
  const nor = new Int8Array(plans(h[4], n, 3, 1).buffer), X = plans(h[5], n, 2, 1), G = plans(h[6], n, 1, 1), idx = suite_(h[7], h[1]), nr = new Float32Array(n * 3), fx = new Float32Array(n * 3), lm = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) nr[i * 3 + k] = nor[i * 3 + k] / 127; fx[i * 3] = X[i * 2] / 255; fx[i * 3 + 1] = X[i * 2 + 1] / 255; fx[i * 3 + 2] = pos[i * 3 + 1]; lm.set(e.g[G[i]], i * 4); }
  const r = { n, pos, nor: nr, fx, lm, idx, atlas: e.a }; if (L) { const c = plans(h[3], n, 3, 1); r.col = Float32Array.from(c, v => v / 255); r.d = crans(e.m); } else { const u = plans(h[3], n, 2, 2); r.uv = Float32Array.from(u, v => v / 65535); r.d = crans(e.d); } return cache[key] = r;
};
const mkGeo = r => { const g = new THREE.BufferGeometry(), A = (k, a, s) => a && g.setAttribute(k, new THREE.BufferAttribute(a, s)); A('position', r.pos, 3); A('normal', r.nor, 3); A('fx', r.fx, 3); A('limb', r.lm, 4); A('uv', r.uv, 2); A('color', r.col, 3); A('yaw', r.yaw, 1); g.setIndex(new THREE.BufferAttribute(r.idx, 1)); g.atlas = r.atlas;
  // plus loin, les mêmes sommets avec moins de triangles : rien à recharger, la silhouette ne bouge pas
  if (r.d) { g.lods = r.d.map(t => { const l = new THREE.BufferGeometry(); for (const k in g.attributes) l.setAttribute(k, g.attributes[k]); l.setIndex(new THREE.BufferAttribute(t, 1)); l.atlas = r.atlas; l.base = g; l.addEventListener('dispose', () => { if (g.gone) return; g.cours = l; g.dispose(); g.cours = null; }); return l; }); g.addEventListener('dispose', () => { if (g.gone) return; g.gone = 1; g.lods.forEach(l => l !== g.cours && l.dispose()); g.gone = 0; }); } return g; };
// cran k d'un modèle (0 = entier)
FORGE.cran = (g, k) => { const b = g.base || g; return k > 0 && b.lods ? b.lods[Math.min(k, b.lods.length) - 1] : b; };
// les objets posés s'allègent chacun selon sa distance à la caméra
const poses = new Set(), loin = new THREE.Vector3(); FORGE.pas = (cam, f = 1) => { for (const m of poses) { let p = m; while (p.parent) p = p.parent; if (!p.isScene) { if (m.vu) poses.delete(m); continue; } m.vu = 1; loin.setFromMatrixPosition(m.matrixWorld); const d = loin.distanceTo(cam) * f, c = m.cr || 0, k = d > (c > 1 ? 134 : 142) ? 2 : d > (c > 0 ? 66 : 72) ? 1 : 0; m.cr = k; const g = FORGE.cran(m.geometry, k); if (m.geometry !== g) m.geometry = g; for (const h of m.children) if (h.ink) { if (h.geometry !== m.geometry) h.geometry = m.geometry; h.visible = d < 170 && !OPT.eco; } } };
FORGE.geo = (name, lo) => mkGeo(FORGE.raw(name, lo));
// assemble plusieurs pièces en un seul objet : [nom, x, y, z, échelle, rotation, étirement vertical]
FORGE.join = (list, atlas = 'E') => {
  let n = 0, t = 0; for (const p of list) { const r = FORGE.raw(p[0]); n += r.n; t += r.idx.length; } const R = { pos: new Float32Array(n * 3), nor: new Float32Array(n * 3), fx: new Float32Array(n * 3), lm: new Float32Array(n * 4), uv: new Float32Array(n * 2), yaw: new Float32Array(n), idx: new (n > 65535 ? Uint32Array : Uint16Array)(t), atlas }; let o = 0, j = 0; const D = [0, 1].map(k => { const l = list.map(p => { const r = FORGE.raw(p[0]); return r.d ? r.d[k] : r.idx; }), a = new R.idx.constructor(l.reduce((s, x) => s + x.length, 0)); let o = 0, j = 0; l.forEach((x, q) => { for (let i = 0; i < x.length; i++) a[j + i] = x[i] + o; j += x.length; o += FORGE.raw(list[q][0]).n; }); return a; }); R.d = D;
  for (const [name, x, y, z, s = 1, a = 0, sy = 1] of list) { const r = FORGE.raw(name), C = Math.cos(a), S = Math.sin(a); for (let i = 0; i < r.n; i++) { const k = (o + i) * 3, X = r.pos[i * 3] * s, Y = r.pos[i * 3 + 1] * s * sy, Z = r.pos[i * 3 + 2] * s; R.pos[k] = x + X * C + Z * S; R.pos[k + 1] = y + Y; R.pos[k + 2] = z - X * S + Z * C; const u = r.nor[i * 3], w = r.nor[i * 3 + 2]; R.nor[k] = u * C + w * S; R.nor[k + 1] = r.nor[i * 3 + 1]; R.nor[k + 2] = -u * S + w * C; R.fx[k] = r.fx[i * 3]; R.fx[k + 1] = r.fx[i * 3 + 1]; R.fx[k + 2] = 3; R.yaw[o + i] = a; const l = r.lm; R.lm[(o + i) * 4] = l[i * 4]; const lx = l[i * 4 + 1] * s, lz = l[i * 4 + 3] * s; R.lm[(o + i) * 4 + 1] = x + lx * C + lz * S; R.lm[(o + i) * 4 + 2] = y + l[i * 4 + 2] * s * sy; R.lm[(o + i) * 4 + 3] = z - lx * S + lz * C; } R.uv.set(r.uv, o * 2); for (let i = 0; i < r.idx.length; i++) R.idx[j + i] = r.idx[i] + o; o += r.n; j += r.idx.length; }
  return mkGeo(R);
};
const mats = {}; FORGE.mat = (atlas, o = {}) => { const k = atlas + JSON.stringify(o); return mats[k] || (mats[k] = ART.paint({ ...o, tex: atlas })); };
FORGE.lod = (o = {}) => { const k = 'lod' + JSON.stringify(o); return mats[k] || (mats[k] = ART.paint({ ...o, bk: 1 })); };
FORGE.ink = anim => { const k = 'ink' + (anim ? 1 : 0); return mats[k] || (mats[k] = ART.ink(anim)); };
// ajoute le contour à l'encre à un objet posé
FORGE.inked = m => { const h = new THREE.Mesh(m.geometry, FORGE.ink()); h.ink = 1; m.add(h); poses.add(m); return m; };
const medT = {}; FORGE.medal = (pan, dark) => { const k = 'gj'.includes(pan) ? pan : 'n', t = medT[k] || (medT[k] = new THREE.TextureLoader().load('art/med_' + k + '.webp')); t.anisotropy = 4; return ART.decal(t, dark); };
FORGE.keep = m => Object.values(mats).includes(m);
// ville : pièces posées selon le niveau et les quartiers
const RC = 5.9; // la capitale est plus large, et son monument domine tout
FORGE.city = (pan, lvl, cap, ruin, dist = []) => {
  const PI = Math.PI, N = pan === 'n', p = ruin ? N ? 'rn' : 'r' : pan, L = [], B = .95 * (1 + lvl * .05), RR = cap ? RC : 5, e = RR / 5, r0 = cap ? 4.55 : 3.72; L.push(['base_' + p, 0, 0, 0, e * 1.02]);
  if (ruin || !cap) L.push([ruin ? 'temple_' + p : N ? 'hall_n' : 'temple_' + pan, 0, .22, -.2, B * (N ? .92 : .98)]);
  const kx = cap ? 4.35 : 2.85 * B, kz = cap ? -.9 : -1.7 * B; if (!ruin && !cap) L.push(['keep_' + pan, kx, .1, kz, .8 + lvl * .05]);
  const pt = pan === 'j' ? 'n' : pan; dist.slice(0, 4).forEach((k, j) => L.push([k === 2 ? 'd2' + pan : k < 4 ? 'd' + k : { 4: 'mill', 5: 'tow1' + pt, 6: 'camp', 7: 'po0' + pt }[k], DPOS[j][0] * (cap ? 1.17 : 1), .24, DPOS[j][1] * (cap ? 1.17 : 1), k < 4 ? .98 : { 4: .5, 5: .62, 6: .62, 7: .5 }[k], k === 3 ? Math.atan2(DPOS[j][0], DPOS[j][1]) : 0]));
  const n = N ? 5 + (lvl + 1 >> 1) + (cap ? 2 : 0) : 5 + lvl + (cap ? 2 : 0); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + (cap ? .39 : .5), x = Math.cos(a) * r0, z = Math.sin(a) * r0; if (dist.some((_, j) => Math.hypot(DPOS[j][0] * (cap ? 1.17 : 1) - x, DPOS[j][1] * (cap ? 1.17 : 1) - z) < 1.6) || (!ruin && !cap && (Math.hypot(kx - x, kz - z) < 1.8 || Math.abs(x) < 1.2 && z > 0)) || (cap && [.785, 2.356, 3.927, 5.498].some(q => Math.abs(a % 6.283 - q) < .22))) continue; L.push(['house_' + p, x, .22, z, (N ? .92 : .8) + (i % 3) * .08, N ? -a + (i % 2 ? 0 : .25) : PI / 2 - a]); }
  // le Nord : une palissade et quatre tours de guet. La Grèce : un rempart de pierre et ses huit feux
  for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * 6.283, b = (i + 1) / 8 * 6.283, s = .95 + lvl * .05; if (ruin ? i % 3 : !N || i % 2) L.push(['rtower_' + p, Math.cos(a) * RR, 0, Math.sin(a) * RR, s * (N ? .95 : .92), -a]); const x = Math.cos(b) * RR * .95, z = Math.sin(b) * RR * .95; if (i % 2) L.push(['wall_' + p, x, 0, z, e * (N ? 1.12 : .98), -b, .9 + lvl * .07]); else if (!ruin) L.push(['gate_' + pan, x, 0, z, (N ? 1 : .92) * (cap ? 1.12 : 1), -b]); if (N && !ruin && cap) L.push(['wall_n', Math.cos(a) * RR * .97, 0, Math.sin(a) * RR * .97, .5, -a, 1.9]); }
  return FORGE.join(L);
};
// le monument d'un dieu et ses signes : c'est à eux qu'on reconnaît sa capitale de loin
const DCAP = new Set(['zeus', 'hades', 'hera', 'poseidon', 'ares', 'odin', 'freyja', 'hel', 'thor', 'loki']); FORGE.dcap = g => DCAP.has(g);
FORGE.gods = (g, cap, lvl) => { const L = []; if (cap) { L.push(['cap_' + g, 0, .16, 0, 1.02 + lvl * .035]); for (let i = 0; i < 4; i++) { const a = .785 + i * 1.571; L.push(['sig_' + g, Math.cos(a) * 4.45, .2, Math.sin(a) * 4.45, .82, Math.PI / 2 - a]); } } else L.push(['sig_' + g, 0, .2, 4, .72]); return FORGE.join(L, 'F'); };
FORGE.flags = (pan, lvl, cap, col) => { const L = [], RR = cap ? RC : 5, s = .95 + lvl * .05, c = col || (pan === 'g' ? '#1f8562' : '#2f7ba0'); for (let i = 1; i < 8; i += 2) { const a = (i + .5) / 8 * 6.283, x = Math.cos(a) * RR, z = Math.sin(a) * RR, y = 4.9 * s; L.push(['c', '#c9963f', x, y - .1, z, .07, 1.2, .07], ...limb(11, [x, y + .2, z], [['d', c, x + .62, y + .2, z, .56, 1.24, .05, 0, 0, -1.57], ['s', '#f0c765', x + .34, y + .2, z, .2, .2, .08]])); } return build(L); };
}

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
  FORGE.m = meta.m; FORGE.bin = bin;
};
const cache = {};
// lit un modèle : lo = version simplifiée à couleurs par sommet
FORGE.raw = (name, lo) => {
  const key = name + (lo ? '~' : ''); if (cache[key]) return cache[key]; const e = FORGE.m[name], L = lo && e.l, h = L || e.h, n = h[0], b = FORGE.bin, q = new Uint16Array(b, h[2], n * 3), pos = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) pos[i] = q[i] / 65535 * e.sc + e.mn[i % 3];
  const nor = new Int8Array(b, h[4], n * 3), X = new Uint8Array(b, h[5], n * 2), G = new Uint8Array(b, h[6], n), idx = new Uint16Array(b, h[7], h[1]), nr = new Float32Array(n * 3), fx = new Float32Array(n * 3), lm = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) nr[i * 3 + k] = nor[i * 3 + k] / 127; fx[i * 3] = X[i * 2] / 255; fx[i * 3 + 1] = X[i * 2 + 1] / 255; fx[i * 3 + 2] = pos[i * 3 + 1]; lm.set(e.g[G[i]], i * 4); }
  const r = { n, pos, nor: nr, fx, lm, idx, atlas: e.a }; if (L) { const c = new Uint8Array(b, h[3], n * 3); r.col = Float32Array.from(c, v => v / 255); } else { const u = new Uint16Array(b, h[3], n * 2); r.uv = Float32Array.from(u, v => v / 65535); } return cache[key] = r;
};
const mkGeo = r => { const g = new THREE.BufferGeometry(), A = (k, a, s) => a && g.setAttribute(k, new THREE.BufferAttribute(a, s)); A('position', r.pos, 3); A('normal', r.nor, 3); A('fx', r.fx, 3); A('limb', r.lm, 4); A('uv', r.uv, 2); A('color', r.col, 3); A('yaw', r.yaw, 1); g.setIndex(new THREE.BufferAttribute(r.idx, 1)); g.atlas = r.atlas; return g; };
FORGE.geo = (name, lo) => mkGeo(FORGE.raw(name, lo));
// assemble plusieurs pièces en un seul objet : [nom, x, y, z, échelle, rotation, étirement vertical]
FORGE.join = (list, atlas = 'E') => {
  let n = 0, t = 0; for (const p of list) { const r = FORGE.raw(p[0]); n += r.n; t += r.idx.length; } const R = { pos: new Float32Array(n * 3), nor: new Float32Array(n * 3), fx: new Float32Array(n * 3), lm: new Float32Array(n * 4), uv: new Float32Array(n * 2), yaw: new Float32Array(n), idx: new (n > 65535 ? Uint32Array : Uint16Array)(t), atlas }; let o = 0, j = 0;
  for (const [name, x, y, z, s = 1, a = 0, sy = 1] of list) { const r = FORGE.raw(name), C = Math.cos(a), S = Math.sin(a); for (let i = 0; i < r.n; i++) { const k = (o + i) * 3, X = r.pos[i * 3] * s, Y = r.pos[i * 3 + 1] * s * sy, Z = r.pos[i * 3 + 2] * s; R.pos[k] = x + X * C + Z * S; R.pos[k + 1] = y + Y; R.pos[k + 2] = z - X * S + Z * C; const u = r.nor[i * 3], w = r.nor[i * 3 + 2]; R.nor[k] = u * C + w * S; R.nor[k + 1] = r.nor[i * 3 + 1]; R.nor[k + 2] = -u * S + w * C; R.fx[k] = r.fx[i * 3]; R.fx[k + 1] = r.fx[i * 3 + 1]; R.fx[k + 2] = 3; R.yaw[o + i] = a; const l = r.lm; R.lm[(o + i) * 4] = l[i * 4]; const lx = l[i * 4 + 1] * s, lz = l[i * 4 + 3] * s; R.lm[(o + i) * 4 + 1] = x + lx * C + lz * S; R.lm[(o + i) * 4 + 2] = y + l[i * 4 + 2] * s * sy; R.lm[(o + i) * 4 + 3] = z - lx * S + lz * C; } R.uv.set(r.uv, o * 2); for (let i = 0; i < r.idx.length; i++) R.idx[j + i] = r.idx[i] + o; o += r.n; j += r.idx.length; }
  return mkGeo(R);
};
const mats = {}; FORGE.mat = (atlas, o = {}) => { const k = atlas + JSON.stringify(o); return mats[k] || (mats[k] = ART.paint({ ...o, tex: atlas })); };
FORGE.lod = (o = {}) => { const k = 'lod' + JSON.stringify(o); return mats[k] || (mats[k] = ART.paint({ ...o, bk: 1 })); };
FORGE.ink = anim => { const k = 'ink' + (anim ? 1 : 0); return mats[k] || (mats[k] = ART.ink(anim)); };
// ajoute le contour à l'encre à un objet posé
FORGE.inked = m => { const h = new THREE.Mesh(m.geometry, FORGE.ink()); h.ink = 1; m.add(h); return m; };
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

// La terre sous les pas : un filet de points sur tout ce qui se traverse, des chemins lissés, et une seule façon de marcher pour tout le monde.
/* ---------- CE QUI SE TRAVERSE ---------- */
let trP = 8, trN = 0, trK = null; // le quadrillage : 0 = eau ou montagne, sinon le prix du pas (1 = route)
const DEB = []; const foret = (x, z) => DEB.some(d => (d[0] - x) ** 2 + (d[1] - z) ** 2 < d[2] * d[2]) ? 0 : sm(.12, .42, Math.sin(x * .041 + Math.sin(z * .023) * 1.7) * .5 + Math.sin(z * .037 - x * .017 + 1.3) * .5 + Math.sin(x * .093 + z * .071) * .22);
const trBarre = (x, z) => isle(x, z) < .15 || MTS.some(m => Math.hypot(m.x - x, m.z - z) < m.r + 1.2) || !!(MAP.W && MAP.W.thm) && RGS.some(o => x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1 && dLig(o, x, z)[0] < o.w * .9);
const trPrix = (x, z) => { let k = 1.45; if (MAP.W && MAP.W.thm) { if (KV > 1) k += foret(x, z) * .55; k += (MAP.W.snow(x / WS, z / WS) > .5 ? .2 : 0); for (const o of RGS) if (x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1 && dLig(o, x, z)[0] < o.w * 1.45) { k += .4; break; } } else k += .15; return k; };
function piste() {
  trK = null; pinA = -1; if (!PISTE || TUTM) return; const P = trP = WS > 5 ? 11 : WS > 2 ? 9 : 7, n = trN = Math.ceil(62 * WS / P) * 2 + 1, h = n >> 1, K = new Float32Array(n * n), I = new Int32Array(n * n).fill(-1); rdMk();
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i - h) * P, z = (j - h) * P; if (!trBarre(x, z)) K[j * n + i] = trPrix(x, z); }
  // pas de point collé à une route ou dans une ville : là, on suit la route
  const C = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = j * n + i, x = (i - h) * P, z = (j - h) * P; if (!K[q] || CPOS.some(c => Math.abs(c[0] - x) < 9 && Math.hypot(c[0] - x, c[1] - z) < 9) || SPOTS.some(p => Math.hypot(p.x - x, p.z - z) < 7) || roadDist(x, z) < 4.4) continue; I[q] = C.length; C.push({ x, z, l: [], r: [], e: [], k: K[q], q }); }
  // les liens entre voisins, et vers la route la plus proche
  const R0 = [], sec = (a, b) => { for (let s = 1; s < 4; s++) if (trBarre(a.x + (b.x - a.x) * s / 4, a.z + (b.z - a.z) * s / 4)) return 0; return 1; };
  C.forEach((c, a) => { const i = c.q % n, j = c.q / n | 0; for (const [u, v] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) { const b = i + u < 0 || i + u >= n || j + v >= n ? -1 : I[(j + v) * n + i + u]; if (b >= 0 && sec(c, C[b])) { const d = Math.hypot(u, v) * P * (c.k + C[b].k) / 2; c.e.push([b, d]); C[b].e.push([a, d]); } }
    const L = [], k0 = rdK(c.x, c.z); for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (const r of rdG.get(k0 + u * 1024 + v) || []) { const d = Math.hypot(r.x - c.x, r.z - c.z); if (d < P * 1.25) L.push([d, r]); } L.sort((p, q) => p[0] - q[0]); if (L[0] && sec(c, L[0][1])) R0.push([a, L[0][1], L[0][0] * c.k]); });
  // une île sans route ni pont ne compte pas
  const vu = new Uint8Array(C.length), st = []; for (const [a] of R0) if (!vu[a]) { vu[a] = 1; st.push(a); } while (st.length) for (const [b] of C[st.pop()].e) if (!vu[b]) { vu[b] = 1; st.push(b); }
  const id = new Int32Array(C.length).fill(-1); C.forEach((c, a) => { if (vu[a]) id[a] = NODES.push(c) - 1; }); C.forEach((c, a) => { if (vu[a]) c.e = c.e.map(([b, d]) => [id[b], d]); }); const où = new Map(NODES.slice(0, NRD).map((r, i) => [r, i])); for (const [a, r, d] of R0) { const m = où.get(r); C[a].e.push([m, d]); r.e.push([id[a], d]); }
  trK = K; pinA = NODES.length; for (let i = 0; i < PINS; i++) NODES.push({ x: 1e5 + i * 50, z: 1e5, l: [], r: [], e: [], k: 1.5, pin: 1 });
}
/* ---------- AU POINT PRÈS : quelques points mobiles, posés là où le doigt a touché ---------- */
const PINS = 40; let pinA = -1; const pinPris = () => { const S = new Set(); if (!G || !G.armies) return S; const o = q => { if (q) for (const k of ['n', 'tg', 'jn', 'jg']) if (q[k] !== undefined) S.add(q[k]); }; G.armies.forEach(o); (G.expe || []).forEach(o); (G.bt || []).forEach(o); (G.wand || []).forEach(o); (G.rv || []).forEach(o); G.cities.forEach(o); (G.camps || []).forEach(o); if (G.th) { G.th.T.forEach(o); (G.th.E || []).forEach(o); } for (const e of G.ext || []) if (Array.isArray(e)) { S.add(e[0]); S.add(e[1]); } if (typeof mnO === 'string' && mnO[0] === 'n') S.add(+mnO.slice(1)); return S; };
function pinPose(i, x, z) { const q = NODES[i]; for (const [b] of q.e) NODES[b].e = NODES[b].e.filter(e => e[0] !== i); q.e = []; q.x = x; q.z = z; q.k = terK(x, z) || 1.5; const L = []; rdV++; rdMk(); const k0 = rdK(x, z); for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (const b of ndG.get(k0 + u * 1024 + v) || []) if (b !== i && !NODES[b].pin) { const n = NODES[b], d = Math.hypot(n.x - x, n.z - z); if (d > .1 && d < trP * 1.7) L.push([d, b]); } L.sort((a, b) => a[0] - b[0]); for (const [d, b] of L.slice(0, 9)) { let ok = 1; for (let s = 1; s < 4; s++) if (trBarre(x + (NODES[b].x - x) * s / 4, z + (NODES[b].z - z) * s / 4)) { ok = 0; break; } if (!ok) continue; const w = d * (q.k + (NODES[b].k === 1 ? q.k : NODES[b].k)) / 2; q.e.push([b, w]); NODES[b].e.push([i, w]); } neuf_(); return q.e.length; }
// le point exact, ou le plus proche si on est sur une route, dans une ville, ou trop près d'un point qui existe déjà
let pinT = 0; function epingle(x, z) {
  const n = near(x, z), q = NODES[n]; if (pinA < 0 || Math.hypot(q.x - x, q.z - z) < 1.6 || roadDist(x, z) < 2.7 || trBarre(x, z)) return n; const P = pinPris(); for (let j = 0; j < PINS; j++) { const i = pinA + (pinT + j) % PINS; if (P.has(i)) continue; pinT = (i - pinA + 1) % PINS; if (pinPose(i, x, z)) { if (G) (G.pins = G.pins || {})[i - pinA] = [+x.toFixed(1), +z.toFixed(1)]; return i; } return n; } return n;
}
const pinCharge = P => { if (pinA < 0) return; for (const i in P || {}) pinPose(pinA + +i, P[i][0], P[i][1]); };
const terK = (x, z) => { if (!trK) return 1.5; const h = trN >> 1, i = Math.round(x / trP) + h, j = Math.round(z / trP) + h; return i < 0 || j < 0 || i >= trN || j >= trN ? 0 : trK[j * trN + i]; };
/* ---------- LISSER : couper droit tant que rien ne gêne ---------- */
const trDroit = (x, z, q) => { const d = Math.hypot(q.x - x, q.z - z), n = Math.ceil(d / 4); let s = 0; for (let i = 1; i < n; i++) { const a = x + (q.x - x) * i / n, b = z + (q.z - z) * i / n, k = terK(a, b); if (!k || i % 2 && isle(a, b) < .1) return 1e9; s += k * d / n; } return s + d / n * 1.5; };
function jalon(x, z, n, t) { // où marcher tout droit, maintenant
  let m = nx(n, t); if (m === t || NODES[m].k === 1 && NODES[n].k === 1) return m; let b = m, c = dst(n, t) - dst(m, t); for (let i = 0; i < 14; i++) { if (NODES[m].k === 1) break; const q = nx(m, t); if (q === m) break; m = q; c = dst(n, t) - dst(m, t); if (trDroit(x, z, NODES[m]) <= c * KV * 1.05 + 5) b = m; if (m === t) break; } return b;
}
// un pas vers le but ; rend 0 quand on y est
function marche(o, v, dt) {
  if (o.jg !== o.tg) { if (o.n === o.tg && o.x === NODES[o.n].x && o.z === NODES[o.n].z) return 0; o.jg = o.tg; o.jn = jalon(o.x, o.z, o.n, o.tg); o.jq = 0; }
  if (o.jn === undefined) { if (o.n === o.tg) return 0; o.jn = jalon(o.x, o.z, o.n, o.tg); } const q = NODES[o.jn]; if (!q) { o.jn = undefined; o.n = near(o.x, o.z); return 0; }
  const hors = q.k !== 1 || NODES[o.n].k !== 1; if ((o.jq = (o.jq || 0) - dt) <= 0) { o.jq = .4; o.kt = hors ? terK(o.x, o.z) || 1.5 : 1; if (hors && roadDist(o.x, o.z) < 2.6) o.kt = 1; if (hors) { const m = near(o.x, o.z); if (m !== o.tg) o.n = m; } }
  const dx = q.x - o.x, dz = q.z - o.z, l = Math.hypot(dx, dz), p = v * dt * KV / (o.kt || 1); if (l > .01) o.f_ = Math.atan2(dx, dz); if (l <= p + .02) { o.n = o.jn; o.x = q.x; o.z = q.z; o.jn = undefined; } else { o.x += dx / l * p; o.z += dz / l * p; } return 1;
}
const enRoute = o => o.n !== o.tg || o.jg === o.tg && o.jn !== undefined;
// ce qu'il reste à marcher, dans la même unité que nd
const ndA = (A, t) => A.jn !== undefined && NODES[A.jn] && A.jg === t ? dst(A.jn, t) + Math.hypot(NODES[A.jn].x - A.x, NODES[A.jn].z - A.z) * (A.kt || 1) / KV : dst(A.n, t);
/* ---------- LE CHEMIN, pour le dessiner ---------- */
function chemin(n, t, x, z) {
  const p = [[x ?? NODES[n].x, z ?? NODES[n].z]]; let k = 0; while (n !== t && k++ < 400) { const [a, b] = p[p.length - 1], m = jalon(a, b, n, t); if (m === n) break; const q = NODES[m], l = Math.hypot(q.x - a, q.z - b); if (q.k !== 1 || NODES[n].k !== 1) for (let s = 9; s < l - 4; s += 9) p.push([a + (q.x - a) * s / l, b + (q.z - b) * s / l]); p.push([q.x, q.z]); n = m; } return p;
}

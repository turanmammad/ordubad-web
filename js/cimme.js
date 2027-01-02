// Kənd çayları və çimmə gölləri: çayın ortasında aşağı tərəf və yanlar yumru daşla bənd edilir, yuxarı açıq qalır; su yığılır və bəndin daşlarının üstündən aşıb gedir. Çayların xətti peykdən və relyefdəndir, göllərin dəqiq yeri təxminidir
import * as THREE from 'three';
import * as C from './core.js';
import * as W from './world.js';
import * as DR from './dere.js';
import { std } from './city.js';
import { xett, nov } from './tebiet2.js';
const { ground, lerp, clamp, MOBILE } = C;
const R = (s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296))(4417), ara = (a, b) => lerp(a, b, R());
/* real görünüşlü axar hissələr: [çayın bir nöqtəsi, başı, sonu, en] */
const CAYLAR = [[[-13100, -18544], [-13100, -18544], [-15500, -19165], 3.4], [[-15470, -19140], [-15218, -19369], [-15722, -19260], 7]];
/* göllər: [x, z, çayın eni]; çayın ən yaxın nöqtəsinə oturur */
const GOLLER = [[-15683, -19237, 7], [-15525, -19178, 7], [-13549, -18736, 3.4], [-14126, -18640, 3.4],
  /* Ələhi, Bist, Xurs, Ağrı, Xanağa, Vələver */ [-11423, -29218, 6], [-12838, -26654, 6.5], [-10794, -33408, 5.5], [-8378, -2110, 5], [-8315, -502, 5], [-8230, -4632, 5]];
export const GL = () => Q; export const YERLER = [], AT = { cimme: ['Biləv çimmə gölü', 'Bilav swimming hole', -15683, -19237, 0, 14], cimme2: ['Behrud çimmə gölü', 'Behrud swimming hole', -13549, -18736, 0, 13] };
const Q = [];
/* su aşağı axır: xətt yuxarıdan başlamalıdır */
const asagi = o => { const n = o.length - 1; if (ground(o[0].x, o[0].z) < ground(o[n].x, o[n].z)) { const L = o[n].d; o.reverse(); for (const q of o) { q.d = L - q.d; q.tx = -q.tx; q.tz = -q.tz; } } return o; };
const yaxin = (x, z) => { let b = null, e = 60; for (const w of C.waters) { if (!w.some((q, i) => i && Math.min(q[0], w[i - 1][0]) - 60 < x && Math.max(q[0], w[i - 1][0]) + 60 > x && Math.min(q[1], w[i - 1][1]) - 60 < z && Math.max(q[1], w[i - 1][1]) + 60 > z)) continue; const [d, k] = xett(w, x, z); if (d < e) { e = d; b = [w, k]; } } return b; };
const gizlet = (w, P, r) => { const k = w.oz; w.oz = (x, z) => k && k(x, z) || xett(P, x, z)[0] < r; };
const goldan = (x, z, k = 3) => Q.some(g => Math.hypot(g.x - x, g.z - z) < g.A + k);

export function yollar() {
  const L = [];
  for (const [n, a, b, e] of CAYLAR) { const y = yaxin(...n); if (!y) continue; const w = y[0], i = Math.round(xett(w, ...a)[1]), j = Math.round(xett(w, ...b)[1]), P = w.slice(i, j + 1); if (P.length > 1) { gizlet(w, P, e / 2 + 3); L.push(nov(P, e)); } }
  for (const o of L) asagi(o);
  for (const [x, z, e] of GOLLER) {
    let o = L.find(o => o.some(q => Math.hypot(q.x - x, q.z - z) < 14));
    if (!o) { const y = yaxin(x, z); if (!y) continue; const [w, k] = y; /* göldən hər tərəfə 45 m */ const kes = s => { const r = []; let i = s < 0 ? Math.floor(k) : Math.ceil(k), p = null, t = 0; { const a = Math.min(Math.floor(k), w.length - 2), f = k - a; p = [lerp(w[a][0], w[a + 1][0], f), lerp(w[a][1], w[a + 1][1], f)]; } for (; i >= 0 && i < w.length && t < 45; i += s) { const d = Math.hypot(w[i][0] - p[0], w[i][1] - p[1]); if (d < 1) continue; const f = Math.min(1, (45 - t) / d); p = [lerp(p[0], w[i][0], f), lerp(p[1], w[i][1], f)]; r.push(p); t += d; } return r; }; const P = [...kes(-1).reverse(), ...kes(1)]; if (P.length < 2) continue; gizlet(w, P, e / 2 + 3); L.push(o = asagi(nov(P, e))); }
    const k = o.reduce((a, q, i) => Math.hypot(q.x - x, q.z - z) < Math.hypot(o[a].x - x, o[a].z - z) ? i : a, 0), c = o[k], B = e / 2 + 1.5; Q.push({ x: c.x, z: c.z, o, k, B, A: B + 1.5, e, f: R() * 6 });
    for (const s of [-8, -4, 0, 4]) { const q = o[clamp(k + s / 2, 0, o.length - 1)]; W.agacsiz.push([q.x, q.z, B + 3]); W.otsuz.push([q.x, q.z, B + .8]); }
  }
  for (const o of L) {
    for (let i = 0; i < o.length; i += 3) { W.agacsiz.push([o[i].x, o[i].z, o[i].w / 2 + 2]); W.otsuz.push([o[i].x, o[i].z, o[i].w / 2 + 1]); }
    for (const q of o) q.ac = .25 + .2 * Math.sin(q.d * .03);
    for (let i = 0; i < o.length - 1; i += 45) { const a = o.slice(i, i + 46), c = a[a.length >> 1]; if (a.length > 2) YERLER.push({ x: c.x, z: c.z, r: 55, q: MOBILE ? 260 : 520, f: s => { DR.yataq(s, a); DR.axin(s, a); const l = parcala(a); for (const p of l) if (p.length > 1) { DR.daslar(s, p); DR.yasil(s, p); } } }); } }
  for (const g of Q) YERLER.push({ x: g.x, z: g.z, r: g.A + 4, q: MOBILE ? 260 : 520, f: s => gol(s, g) });
}
const parcala = (a, k) => { const l = [[]]; for (const q of a) if (goldan(q.x, q.z, k)) { if (l[l.length - 1].length) l.push([]); } else l[l.length - 1].push(q); return l; };

const RENG = ['#b4b1a8', '#a09e96', '#c2beb2', '#8f8e86', '#a89f8f', '#9a9488'].map(c => new THREE.Color(c));
const D = 3, UC = 16; /* bənd mərkəzdən 3 m aşağıda, göl ən çoxu 16 m yuxarı uzanır */
function gol(s, g) {
  const { o: A, B, e } = g;
  /* çay boyu: u aşağı (m), v sola/sağa */
  const T = (u, v) => { const k = clamp(g.k + u / 2, 0, A.length - 1.001), i = Math.floor(k), f = k - i, a = A[i], b = A[i + 1], tx = lerp(a.tx, b.tx, f), tz = lerp(a.tz, b.tz, f); return [lerp(a.x, b.x, f) - tz * v, lerp(a.z, b.z, f) + tx * v]; }, G = (u, v) => ground(...T(u, v));
  const cay = u => Math.max(G(u, 0), Math.min(G(u, e / 3), G(u, -e / 3))) + .15; /* axarın üzü */
  let ic = -1e9; for (let u = -3; u < D; u++) ic = Math.max(ic, G(u, 0), Math.min(G(u, B * .6), G(u, -B * .6))); const as = G(D + 1, 0), Y = clamp(ic + .35, as + .7, as + 1.5);
  /* su bənddən yuxarı axarın üzü gölün səviyyəsinə çatana qədər yığılır */ let L = 6; while (L < UC && cay(-L) < Y + .02) L += .5;
  const hw = u => lerp(e / 2, B, C.smooth(-L, -L * .25, u)) * (1 + .05 * Math.sin(u * 1.1 + g.f)), qov = v => D - 1.5 * (v / B) ** 2; /* bəndin xətti: ortası aşağı qabarır */
  const ag = (P, U, K, I, mats, ro) => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); if (K) b.setAttribute('color', new THREE.Float32BufferAttribute(K, 4)); b.setIndex(I); b.computeVertexNormals(); if (b.attributes.normal.getY(0) < 0) { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; b.setIndex(I); b.computeVertexNormals(); } mats.forEach((q, i) => { const m = new THREE.Mesh(b, q); m.position.set(g.x, 0, g.z); m.renderOrder = ro + i; s.add(m); }); };
  const lent = (US, V, yf, uf, kf) => { const P = [], U = [], K = [], I = [], n = V.length; US.forEach((u, i) => { V.forEach(v => { const [pu, pv] = uf ? uf(u, v) : [u, v * hw(u)], [x, z] = T(pu, pv); P.push(x - g.x, yf(u, v, x, z), z - g.z); if (kf) { U.push(pv / 2.5, -pu / 7); K.push(1, 1, 1, kf(u, v)); } else U.push(9, 0); }); if (i) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a - n; I.push(b, b + 1, a, b + 1, a + 1, a); } }); return [P, U, kf && K, I]; };
  const V5 = [-1, -.7, -.35, 0, .35, .7, 1], US = Array.from({ length: 15 }, (_, i) => i / 14), uq = (t, v) => { const u1 = qov(v * B) + .1, u = lerp(-L, u1, t); return [u, v * hw(u)]; };
  /* gölün üzü, üstündə yuxarıdan gələn axın: girişdə güclü, ortada sakit, bəndin başında yenə sürətli */
  ag(...lent(US, V5, () => Y, uq), [W.suM()], 2);
  ag(...lent(US, V5, () => Y + .025, uq, (t, v) => (1 - v * v) * (.16 + .84 * (1 - C.smooth(0, .42, t)) + .45 * C.smooth(.86, 1, t))), DR.suMat(), 4);
  /* bəndin üstündən aşan su: daşların başı, enişi, sonra çay */
  const ES = [0, .35, .8, 1.25, 1.9, 3.2], eu = (u, v) => [qov(v * B) + u, v * lerp(B * .82, e / 2, C.smooth(.8, 3.2, u))], alt = (x, z) => ground(x, z) + .2;
  ag(...lent(ES, V5, (u, v, x, z) => { const a = alt(x, z); return u < .1 ? Y + .03 : u < .5 ? Math.max(Y - .02, a) : Math.max(a, lerp(Y - .06, a, C.smooth(.35, 1.9, u))); }, eu, (u, v) => (Math.abs(v) > .9 ? 0 : 1) * (u > 3 ? .2 : u > .2 && u < 1.6 ? .5 : .9)), DR.suMat(), 6);
  /* daşlar */
  const DL = [[], []], o = new THREE.Object3D(), c = new THREE.Color(), das = (x, y, z, w, h, k = 1) => { o.position.set(x - g.x, y, z - g.z); o.rotation.set(ara(-.22, .22), R() * 6.28, ara(-.22, .22)); o.scale.set(w, h, w * ara(.7, 1)); o.updateMatrix(); DL[R() * 2 | 0].push([o.matrix.clone(), RENG[R() * RENG.length | 0], ara(.78, 1.08) * k]); };
  const yig = (u, v, tp) => { const [x, z] = T(u, v), y0 = ground(x, z); if (y0 > tp - .1) return; for (let y = y0; y < tp;) { const h = ara(.28, .46), w = ara(.45, .85); das(x + ara(-.08, .08), Math.min(y + h * .4, tp - h * .42), z + ara(-.08, .08), w, h * 1.25, y < Y - .25 ? .8 : 1); y += h * .8; } };
  /* aşağı bənd: daşların başı suyun altındadır, tək-tək daş sudan çıxır */
  for (let v = -B; v <= B; v += .4) for (let r = 0; r < 4; r++) { const orta = Math.abs(v) < B * .78; yig(qov(v) + .1 + r * .4 + ara(-.1, .1), v + ara(-.1, .1), (orta ? Y - .07 : Y + ara(.1, .28)) - r * .24); if (orta && R() < .24) { const [x, z] = T(qov(v) + .3 + r * .4, v); das(x, Y + .03 - r * .25, z, ara(.45, .9), ara(.38, .58)); } }
  /* yanlar: bənddən yuxarı getdikcə alçalır və bitir, giriş boşdur */
  for (const k of [-1, 1]) for (let u = D - 1.6; u > -L * .5; u -= .42) { const f = C.smooth(-L * .5, -L * .2, u); for (let r = 0; r < 2; r++) { const w = k * (hw(u) + .1 + r * .42), [x, z] = T(u, w), y0 = ground(x, z), tp = Y + ara(.06, .26) * f - r * .24; if (y0 > tp - .1) { if (!r && R() < .5 * f) das(x, y0 + .06, z, ara(.35, .8), ara(.22, .42)); } else yig(u + ara(-.1, .1), w, tp); } }
  /* kənarda oturmağa yastı qaya və dəsmal */
  for (const [k, u] of [[1, .2], [-1, -1.6]]) { const [x, z] = T(u, k * (B + 1.7)), y = Math.max(ground(x, z), Y - .1); das(x, y + .12, z, ara(1.5, 2), .6); const m = new THREE.Mesh(new THREE.BoxGeometry(.62, .03, 1.05), std(k > 0 ? '#c8553d' : '#3f7fa8', { roughness: 1 })); m.position.set(x, y + .42, z); m.rotation.y = R() * 3; m.castShadow = true; s.add(m); }
  /* bənddən aşağıda su ilə gəlmiş daşlar */ for (let i = 0; i < (MOBILE ? 16 : 46); i++) { const [x, z] = T(D + 1.2 + R() * 6, ara(-1, 1) * B); das(x, ground(x, z) + .06, z, ara(.18, .6), ara(.14, .4)); }
  DL.forEach((l, i) => { if (!l.length) return; const m = new THREE.InstancedMesh(DR.geo()[i], DR.das(), l.length); m.position.set(g.x, 0, g.z); l.forEach(([M, k, v], j) => { m.setMatrixAt(j, M); m.setColorAt(j, c.copy(k).multiplyScalar(v)); }); m.castShadow = !MOBILE; m.receiveShadow = true; m.computeBoundingSphere(); s.add(m); });
  g.olcu = { Y, as, ic, L };
}

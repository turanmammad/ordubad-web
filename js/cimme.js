// Kənd çayları və çimmə gölləri: kənd adamları çayın qabağını yumru daşla kəsib göl düzəldir. Çayların xətti peykdən və relyefdəndir, göllərin dəqiq yeri təxminidir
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
/* göllər: [x, z, çayın eni, yarımen]; çayın ən yaxın nöqtəsinə oturur */
const GOLLER = [[-15683, -19237, 7, 6.2], [-15525, -19178, 7, 6], [-13549, -18736, 3.4, 4.6], [-14126, -18640, 3.4, 4.4],
  /* Ələhi, Bist, Xurs, Ağrı, Xanağa, Vələver */ [-11423, -29218, 6, 5.6], [-12838, -26654, 6.5, 6], [-10794, -33408, 5.5, 5.4], [-8378, -2110, 5, 5], [-8315, -502, 5, 5.2], [-8230, -4632, 5, 5]];
export const YERLER = [], AT = { cimme: ['Biləv çimmə gölü', 'Bilav swimming hole', -15683, -19237, 0, 14], cimme2: ['Behrud çimmə gölü', 'Behrud swimming hole', -13549, -18736, 0, 13] };
const Q = [];
const yaxin = (x, z) => { let b = null, e = 60; for (const w of C.waters) { if (!w.some((q, i) => i && Math.min(q[0], w[i - 1][0]) - 60 < x && Math.max(q[0], w[i - 1][0]) + 60 > x && Math.min(q[1], w[i - 1][1]) - 60 < z && Math.max(q[1], w[i - 1][1]) + 60 > z)) continue; const [d, k] = xett(w, x, z); if (d < e) { e = d; b = [w, k]; } } return b; };
const gizlet = (w, P, r) => { const k = w.oz; w.oz = (x, z) => k && k(x, z) || xett(P, x, z)[0] < r; };
const goldan = (x, z, k = 3) => Q.some(g => Math.hypot(g.x - x, g.z - z) < g.A + k);

export function yollar() {
  const L = [];
  for (const [n, a, b, e] of CAYLAR) { const y = yaxin(...n); if (!y) continue; const w = y[0], i = Math.round(xett(w, ...a)[1]), j = Math.round(xett(w, ...b)[1]), P = w.slice(i, j + 1); if (P.length > 1) { gizlet(w, P, e / 2 + 3); L.push(nov(P, e)); } }
  for (const [x, z, e, yr] of GOLLER) {
    let o = L.find(o => o.some(q => Math.hypot(q.x - x, q.z - z) < 14));
    if (!o) { const y = yaxin(x, z); if (!y) continue; const [w, k] = y; /* göldən hər tərəfə 45 m */ const kes = s => { const r = []; let i = s < 0 ? Math.floor(k) : Math.ceil(k), p = null, t = 0; { const a = Math.min(Math.floor(k), w.length - 2), f = k - a; p = [lerp(w[a][0], w[a + 1][0], f), lerp(w[a][1], w[a + 1][1], f)]; } for (; i >= 0 && i < w.length && t < 45; i += s) { const d = Math.hypot(w[i][0] - p[0], w[i][1] - p[1]); if (d < 1) continue; const f = Math.min(1, (45 - t) / d); p = [lerp(p[0], w[i][0], f), lerp(p[1], w[i][1], f)]; r.push(p); t += d; } return r; }; const P = [...kes(-1).reverse(), ...kes(1)]; if (P.length < 2) continue; gizlet(w, P, e / 2 + 3); L.push(o = nov(P, e)); }
    const c = o.reduce((a, q) => Math.hypot(q.x - x, q.z - z) < Math.hypot(a.x - x, a.z - z) ? q : a); Q.push({ x: c.x, z: c.z, tx: c.tx, tz: c.tz, A: yr * 1.25, B: yr, f: R() * 6 }); W.agacsiz.push([c.x, c.z, yr * 1.25 + 3]); W.otsuz.push([c.x, c.z, yr * 1.25 + .8]);
  }
  for (const o of L) { /* su aşağı axır: xətt yuxarıdan başlamalıdır */
    for (let i = 0; i < o.length; i += 3) { W.agacsiz.push([o[i].x, o[i].z, o[i].w / 2 + 2]); W.otsuz.push([o[i].x, o[i].z, o[i].w / 2 + 1]); }
    for (const q of o) q.ac = .25 + .2 * Math.sin(q.d * .03);
    for (let i = 0; i < o.length - 1; i += 45) { const a = o.slice(i, i + 46), c = a[a.length >> 1]; if (a.length > 2) YERLER.push({ x: c.x, z: c.z, r: 55, q: MOBILE ? 260 : 520, f: s => { DR.yataq(s, a); for (const p of parcala(a, -1.4)) if (p.length > 1) DR.axin(s, p); const l = parcala(a); for (const p of l) if (p.length > 1) { DR.daslar(s, p); DR.yasil(s, p); } } }); } }
  for (const g of Q) YERLER.push({ x: g.x, z: g.z, r: g.A + 4, q: MOBILE ? 260 : 520, f: s => gol(s, g) });
}
const parcala = (a, k) => { const l = [[]]; for (const q of a) if (goldan(q.x, q.z, k)) { if (l[l.length - 1].length) l.push([]); } else l[l.length - 1].push(q); return l; };

const RENG = ['#b4b1a8', '#a09e96', '#c2beb2', '#8f8e86', '#a89f8f', '#9a9488'].map(c => new THREE.Color(c));
function gol(s, g) {
  /* aşağı axar istiqaməti relyefdən: +u aşağı */
  const e = Math.sign(ground(g.x - g.tx * g.A, g.z - g.tz * g.A) - ground(g.x + g.tx * g.A, g.z + g.tz * g.A)) || 1, tx = g.tx * e, tz = g.tz * e, T = (u, v) => [g.x + tx * u - tz * v, g.z + tz * u + tx * v];
  const yr = t => 1 + .09 * Math.sin(t * 3 + g.f) + .06 * Math.sin(t * 5 + g.f * 2), kn = (t, k = 1) => T(Math.cos(t) * g.A * k * yr(t), Math.sin(t) * g.B * k * yr(t));
  const us = ground(...T(-g.A, 0)), as = ground(...T(g.A, 0)), ic = Math.max(...[0, .45, .8].flatMap(k => [...Array(12)].map((_, i) => ground(...kn(i / 12 * Math.PI * 2, k))))), Y = Math.min(Math.max(us + .12, as + .75, ic + .3), as + 1.9);
  /* suyun üzü: daş cərgəsinin altına girir */
  { const n = 48, P = [g.x, Y, g.z], I = []; for (let i = 0; i < n; i++) { const [x, z] = kn(i / n * Math.PI * 2, 1.02); P.push(x, Y, z); I.push(0, 1 + (i + 1) % n, 1 + i); } const b = new THREE.BufferGeometry(); for (let i = 0; i < P.length; i += 3) { P[i] -= g.x; P[i + 2] -= g.z; } b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(P.flatMap((_, i) => i % 3 ? [] : [9, 0]), 2)); b.setIndex(I); b.computeVertexNormals(); const m = new THREE.Mesh(b, W.suM()); m.position.set(g.x, 0, g.z); m.renderOrder = 4; s.add(m); }
  /* daşlar */
  const L = [[], []], o = new THREE.Object3D(), c = new THREE.Color(), das = (x, y, z, w, h, k = 1) => { o.position.set(x - g.x, y, z - g.z); o.rotation.set(ara(-.22, .22), R() * 6.28, ara(-.22, .22)); o.scale.set(w, h, w * ara(.7, 1)); o.updateMatrix(); L[R() * 2 | 0].push([o.matrix.clone(), RENG[R() * RENG.length | 0], ara(.78, 1.08) * k]); };
  const len = Math.PI * (g.A + g.B), n = Math.round(len / .42);
  for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, asagi = Math.cos(t), ax = Math.abs(Math.sin(t)) * g.B < .6 && asagi > 0, giris = asagi < -.72, ust = ax ? Y - .14 : Y + ara(.1, .3);
    for (let sr = 0; sr < (asagi > .2 ? 3 : 2); sr++) { const [x, z] = kn(t + ara(-.02, .02), 1.03 + sr * .075), y0 = ground(x, z), tp = ust - sr * .26; if (giris && y0 > Y - .3) continue;
      if (y0 > tp - .12) { if (!sr && R() < .55) das(x, y0 + .08, z, ara(.35, .9), ara(.25, .45)); continue; }
      for (let y = y0; y < tp;) { const h = ara(.3, .48), w = ara(.5, .85); das(x + ara(-.08, .08), Math.min(y + h * .4, tp - h * .3), z + ara(-.08, .08), w, h * 1.25, y < Y - .25 ? .86 : 1); y += h * .8; } } }
  /* kənarda oturmağa yastı qaya */ const yas = []; for (const t of [1.35, 1.75, -1.5]) { const [x, z] = kn(t, 1.24), y = Math.max(ground(x, z), Y - .1); das(x, y + .12, z, ara(1.5, 2.1), .62); yas.push([x, y + .36, z]); }
  /* dibdə və axında xırda daş */ for (let i = 0; i < (MOBILE ? 20 : 60); i++) { const t = R() * 6.28, k = 1.15 + R() * .5, [x, z] = kn(t, k); das(x, ground(x, z) + .05, z, ara(.15, .45), ara(.12, .3)); }
  L.forEach((l, i) => { if (!l.length) return; const m = new THREE.InstancedMesh(DR.geo()[i], DR.das(), l.length); m.position.set(g.x, 0, g.z); l.forEach(([M, k, v], j) => { m.setMatrixAt(j, M); m.setColorAt(j, c.copy(k).multiplyScalar(v)); }); m.castShadow = !MOBILE; m.receiveShadow = true; m.computeBoundingSphere(); s.add(m); });
  /* bəndin başından süzülən su */
  { const P = [], U = [], K = [], I = [], S = [[g.A * .96, Y + .02], [g.A * 1.1, Y - .03], [g.A * 1.2, null], [g.A * 1.45, null]]; S.forEach(([u, y], i) => { for (const v of [-.62, 0, .62]) { const [x, z] = T(u * yr(0), v * (1 + i * .25)); P.push(x - g.x, y ?? ground(x, z) + (i === 2 ? .3 : .17), z - g.z); U.push(v, -i * .25); K.push(1, 1, 1, v && i === 3 ? .2 : 1); } if (i) for (let j = 0; j < 2; j++) { const a = i * 3 + j, b = a - 3; I.push(b, b + 1, a, b + 1, a + 1, a); } }); const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); b.setAttribute('color', new THREE.Float32BufferAttribute(K, 4)); b.setIndex(I); b.computeVertexNormals(); if (b.attributes.normal.getY(0) < 0) { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; b.setIndex(I); b.computeVertexNormals(); } DR.suMat().forEach((q, i) => { const m = new THREE.Mesh(b, q); m.position.set(g.x, 0, g.z); m.renderOrder = 5 + i; s.add(m); }); }
  /* dəsmallar */ yas.slice(0, 2).forEach(([x, y, z], i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.62, .03, 1.05), std(['#c8553d', '#3f7fa8'][i], { roughness: 1 })); m.position.set(x, y + .06, z); m.rotation.y = R() * 3; m.castShadow = true; s.add(m); });
}

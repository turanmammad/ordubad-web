// Cümə məscidinin qarşısındakı park: çəhrayı cığırlar, dairəvi ləkə, ağ sürahili keçid (peyk + məscidin yuxarıdan fotosu; ağacların yeri təxminidir)
import * as C from './core.js';
import * as W from './world.js';
import { Site, lamp, bush, bench, tree } from './city.js';
import { Yer } from './krug.js';
const PI = Math.PI, CX = -134, CZ = -145, RO = 8, RI = 4.7;
const SAHE = [[-139, -171.3], [-112, -170.3], [-113, -162], [-122.6, -137.2], [-125.6, -131.6], [-136.6, -113.9], [-139, -114.6], [-153.6, -129.4], [-157, -137], [-158.5, -150], [-150, -160], [-142.5, -168]];
/* [A, B, en] cığırlar: peykdə görünən V uc, içəri cığırlar, muzeyin cənub zolağı */
const YOL = [[[-137.2, -116.6], [-151.6, -130.6], 4], [[-137.2, -116.6], [-127.4, -132.6], 4], [[-148.2, -130.8], [-139.6, -139.6], 3], [[-127.4, -132.6], [-128.6, -138.6], 3], [[-139, -151.5], [-143, -149.6], 2.6], [[-142, -146.4], [-154, -148.4], 3.2], [[-129.6, -152], [-124.2, -157.4], 3], [[-124.2, -157], [-124.6, -169], 3.2], [[-138.6, -169.2], [-112.6, -168.4], 3.4]];
const hal = (r, n = 40) => Array.from({ length: n }, (_, i) => [CX + Math.cos(i / n * PI * 2) * r, CZ + Math.sin(i / n * PI * 2) * r]);
const seg = (x, z, [a, b]) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); };
const bos = (x, z, e) => !YOL.some(y => seg(x, z, y) < y[2] / 2 + e) && Math.abs(Math.hypot(x - CX, z - CZ) - (RO + RI) / 2) > (RO - RI) / 2 + e;
export function build(scene) {
  const S = new Site(scene, CX, CZ, 0), m = S.m, L = (x, z) => [x - CX, z - CZ], yol = (x, z) => C.roadDist(x, z).d < .5, R = C.rng(613);
  const O = new Yer(scene, 3); O.pol(SAHE, (i, j) => (i * 7 + j * 5) % 4 ? '#5d6138' : '#6b6442', .13, 2.4, yol); O.done(1, .95);
  const K = new Yer(scene, 4), P = new Yer(scene, 5), pk = (i, j) => (i + j) % 2 ? '#8f4f41' : '#96564a', ag = '#a9a08f';
  for (const [A, B, e] of YOL) { K.xet(A, B, e + .5, ag, .16); P.xet(A, B, e, '#93534a', .2); } K.pol(hal(RO + .25), ag, .165, 2); P.pol(hal(RO), pk, .21, 1.6); K.done(1, .9); P.done(2, .85);
  const T = new Yer(scene, 4), T2 = new Yer(scene, 5); T.pol(hal(RI + .2), ag, .235, 1.6); T.done(3, .9); T2.pol(hal(RI), (i, j) => (i + j) % 3 ? '#85714f' : '#7b6a49', .26, 1.6); T2.done(4, .95);
  /* ləkənin bordürü */ for (let i = 0; i < 30; i++) { const a = (i + .5) / 30 * PI * 2, u = Math.cos(a) * RI, v = Math.sin(a) * RI; m.box(1.02, .26, .16, '#b9b09d', { x: u, y: S.h(u, v) + .28, z: v, ry: -a + PI / 2 }); }
  tree(S, .3, .2, 7);
  /* ağ sürahi: yola çıxan keçidin iki yanı, ucları açılan */
  const D = [[[-127.6, -136.6], [-123.6, -138]], [[-126.4, -133.6], [-122.4, -135.2]]], W0 = '#d9d5c8'; for (const [A, B] of D) { const [a, b] = L(...A), [c, d] = L(...B), l = Math.hypot(c - a, d - b), ry = -Math.atan2(d - b, c - a), n = 11; for (let i = 0; i <= n; i++) { const t = i / n, u = a + (c - a) * t, v = b + (d - b) * t, y = S.h(u, v) + .12; if (i === 0 || i === n) { m.box(.34, 1.05, .34, W0, { x: u, y: y + .5, z: v, ry }); m.box(.44, .1, .44, W0, { x: u, y: y + 1.07, z: v, ry }); } else m.cyl(.055, .085, .62, W0, { x: u, y: y + .42, z: v }, 8); }
    const y0 = S.h(a, b) + .12, y1 = S.h(c, d) + .12, rz = Math.atan2(y1 - y0, l); for (const [h, w, q] of [[.1, .26, .14], [.78, .24, .12]]) m.box(l, q, w, W0, { x: (a + c) / 2, y: (y0 + y1) / 2 + h, z: (b + d) / 2, ry, rz }); C.addBox((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, l / 2, .15, ry, (y0 + y1) / 2 + .9); }
  { const Q = new Yer(scene, 5); Q.xet([-127.6, -135.2], [-122.4, -136.8], 2.8, '#b3ab99', .215); /* Dübəndi binasından cənuba enən qırmızı daş cığır (peyk) */ Q.xet([-140.5, -253.5], [-136.5, -244], 2.3, '#8a4d43', .16); Q.xet([-136.5, -244], [-130.8, -230.5], 2.3, '#8a4d43', .165); Q.done(2, .9); }
  /* yol kənarı: alçaq daş divar, üstündə tünd məhəccər (peykdə tünd xətt və kölgəsi) */
  const A = [-112.4, -166.4], B = [-122.9, -139.4], N = 12; for (let i = 0; i < N; i++) { const t = (i + .5) / N, x = A[0] + (B[0] - A[0]) * t, z = A[1] + (B[1] - A[1]) * t, l = Math.hypot(B[0] - A[0], B[1] - A[1]) / N, ry = -Math.atan2(B[1] - A[1], B[0] - A[0]), [u, v] = L(x, z), y = S.h(u, v), dy = Math.abs(S.h(u + .44, v - 1.12) - S.h(u - .44, v + 1.12)); m.box(l + .02, .75 + dy, .3, '#8d8577', { x: u, y: y + .2, z: v, ry }); m.box(l + .02, .08, .38, '#a39b8b', { x: u, y: y + .62 + dy / 2, z: v, ry }); m.box(l, .05, .05, '#2b2a2a', { x: u, y: y + 1.35, z: v, ry }); for (let k = 0; k < 9; k++) { const e = (k - 4) * l / 9; m.box(.03, .75, .03, '#2b2a2a', { x: u + Math.cos(ry) * e, y: y + 1, z: v - Math.sin(ry) * e }); } C.addBox(x, z, l / 2, .18, ry, y + 1.4); }
  for (const [x, z] of [[-125.4, -139.8], [-142.6, -139.6], [-140.6, -125.2], [-131.2, -128.8], [-127, -158.5], [-144.6, -151.2]]) lamp(S, ...L(x, z));
  for (const [x, z, a] of [[-134, -135.4, PI], [-143.8, -144.2, PI / 2], [-132.6, -155, 0]]) if (bos(x, z, .3)) bench(S, ...L(x, z), a);
  /* ağaclar: peykdə örtülü hissələr */ const E = []; for (let i = 0; i < 900 && E.length < 30; i++) { const x = -158 + R() * 46, z = -169 + R() * 52; if (!C.inPoly(SAHE, x, z) || !bos(x, z, 1.1) || Math.hypot(x - CX, z - CZ) < RI + 1 || C.roadDist(x, z).d < 2 || seg(x, z, [A, B]) < 1.6 || seg(x, z, [[-128, -136], [-121, -138]]) < 3.4 || E.some(e => Math.hypot(e[0] - x, e[1] - z) < 4.6)) continue; /* V ucun içi açıqdır */ if (z > -131 && R() < .75) continue; E.push([x, z]); tree(S, ...L(x, z), 5 + R() * 2.6); }
  for (let i = 0; i < 26; i++) { const x = -156 + R() * 42, z = -168 + R() * 50; if (C.inPoly(SAHE, x, z) && bos(x, z, .7) && C.roadDist(x, z).d > 1.5) bush(S, ...L(x, z), .35 + R() * .25, R() < .5 ? '#3d5230' : '#4b5a34'); }
  S.done();
}
/* avtomatik ağac və ot cığırların üstünə düşməsin */
export const YER = 'P ' + SAHE.map(p => p.join(',')).join(' ');

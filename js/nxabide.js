// Naxçıvanın iki türbəsinin həyəti: Nuh türbəsi (dəyirmi meydança, iki sütunlu qövs, xiyaban) və Yusif Küseyir oğlu türbəsi (hasarlı həyət). Yerlər peykdən, görünüş şəkillərdən; sütunların sayı və hündürlüklər təxminidir
import * as THREE from 'three';
import * as C from './core.js';
import { Site, bench, lamp, bush, tree } from './city.js';
import { Yer } from './krug.js';
import { kill, bos, dairev } from './nax.js';
const { lerp } = C, TAU = Math.PI * 2;
/* Xan sarayının qabağa çıxan iki qülləsi və eyvan sütunları: keçilməzdir */
function saray() { const a = -.805, c = Math.cos(a), q = Math.sin(a), B = (u, v, hw, hd, h) => { const x = -53565 + u * c + v * q, z = -32829 - u * q + v * c; C.addBox(x, z, hw, hd, a, C.ground(x, z) + h); }; for (const u of [0, 14]) { B(u, -6.2, 3.35, .75, 15); for (const e of [-2.9, 2.9]) B(u + e, -7.9, .25, .25, 5); } }
export const RELYEF = [], YERLER = [], AT = {};
const N = [-52953, -31919.5], MEY = [-52954.5, -31920], D1 = [-52893, -31960.5], D2 = [-52874, -31928], GIR = [-52918, -31946], DS = ['#c9c2b3', '#c2bbab', '#cfc8ba'], KOL = '#d9c5b6';
const das = (i, j) => DS[(i * 5 + j * 3) % 3];

function nuh(scene) {
  const S = new Site(scene, ...N, 0), m = S.m, Y = new Yer(scene, 5), L = (x, z) => [x - S.x, z - S.z];
  Y.pol(dairev(MEY, 15.8, 48), das, .12, 1.5); Y.xet([-52945, -31927], GIR, 8.5, das, .125, 1.6); Y.xet(GIR, D1, 9, das, .125, 1.6); Y.pol(dairev(D1, 10.6, 40), das, .13, 1.5); Y.pol(dairev(D1, 4.1, 24), '#56683a', .17, 1.4); Y.pol(dairev(D2, 11, 40), das, .13, 1.5); Y.pol(dairev(D2, 6.9, 32), '#56683a', .17, 1.4); Y.xet([-52883, -31922], [-52960, -31876], 3.6, das, .12, 1.8);
  for (const [a, b] of [[[-52911, -31941], [-52885, -31932]], [[-52913, -31939], [-52924, -31902]], [[-52923, -31954], [-52959, -31961]], [[-52959, -31961], [-52955, -31937]], [[-52896, -31950], [-52899, -31939]], [[-52920, -31897], [-52884, -31888]], [[-52875, -31917], [-52882, -31888]]]) Y.xet(a, b, 1.7, das, .115, 1.7);
  /* iki sütunlu qövs: içəri və bayır sıra, üstdə dəyirmi tir, aralarında köndələn tirlər */
  for (const s of [-1, 1]) { const mid = Math.atan2(.82 * s, .57 * s), b = Math.max(...[-.9, 0, .9].map(q => S.h(MEY[0] - S.x + Math.cos(mid + q) * 11, MEY[1] - S.z + Math.sin(mid + q) * 11))), T = b + 7.6, n = 7, q = (r, t) => [MEY[0] - S.x + Math.cos(mid + t) * r, MEY[1] - S.z + Math.sin(mid + t) * r], at = i => (i / (n - 1) - .5) * 1.85;
    for (const r of [9.6, 12.8]) { for (let i = 0; i < n; i++) { const [u, v] = q(r, at(i)), g = S.h(u, v); m.cyl(.3, .36, T - g, KOL, { x: u, y: (T + g) / 2, z: v }, 14); m.cyl(.5, .55, .5, '#cbb6a6', { x: u, y: g + .25, z: v }, 14); m.cyl(.48, .34, .35, '#cfb6a6', { x: u, y: T - .17, z: v }, 14); S.col(u, v, .7, .7, 7); } const k = 22; for (let i = 0; i < k; i++) { const a = q(r, (i / k - .5) * 1.97), c = q(r, ((i + 1) / k - .5) * 1.97), l = Math.hypot(c[0] - a[0], c[1] - a[1]); m.box(l + .08, .75, .7, KOL, { x: (a[0] + c[0]) / 2, y: T + .37, z: (a[1] + c[1]) / 2, ry: -Math.atan2(c[1] - a[1], c[0] - a[0]) }); m.box(l + .1, .16, .95, '#d3bcad', { x: (a[0] + c[0]) / 2, y: T + .82, z: (a[1] + c[1]) / 2, ry: -Math.atan2(c[1] - a[1], c[0] - a[0]) }); } }
    for (let i = 0; i < n; i++) { const a = q(9.6, at(i)), c = q(12.8, at(i)); m.box(3.2, .5, .4, KOL, { x: (a[0] + c[0]) / 2, y: T + .4, z: (a[1] + c[1]) / 2, ry: -Math.atan2(c[1] - a[1], c[0] - a[0]) }); } }
  { /* özülün pilləkəni: keçilməzdir */ const a = -.963, c = Math.cos(a), q = Math.sin(a), x = N[0] - 2.8 * c - 5.6 * q, z = N[1] + 2.8 * q * 1 - 5.6 * c; C.addBox(x, z, 4.4, 1.3, a, C.ground(x, z) + 3.5); }
  for (const [o, r, n] of [[D1, 3.2, 8], [D2, 6, 16]]) for (let i = 0; i < n; i++) bush(S, ...L(o[0] + Math.cos(i / n * TAU) * r, o[1] + Math.sin(i / n * TAU) * r), .62, '#3f5a2c'); tree(S, ...L(...D2), 4);
  const ax = [-.82, .57], yn = [.57, .82]; for (let i = 0; i < 4; i++) for (const e of [-1, 1]) { const x = lerp(-52902, -52937, i / 3), z = lerp(-31955, -31932, i / 3); lamp(S, ...L(x + yn[0] * e * 5.4, z + yn[1] * e * 5.4)); if (i < 3) { tree(S, ...L(x + ax[0] * 5 + yn[0] * e * 8, z + ax[1] * 5 + yn[1] * e * 8), 3.6); bench(S, ...L(x + ax[0] * 3 + yn[0] * e * 5, z + ax[1] * 3 + yn[1] * e * 5), Math.atan2(yn[0] * -e, yn[1] * -e)); } }
  for (const [x, z] of [[-52905, -31925], [-52932, -31921], [-52938, -31905], [-52950, -31895], [-52900, -31915], [-52888, -31945], [-52935, -31965], [-52947, -31950], [-52912, -31910], [-52922, -31930]]) tree(S, ...L(x, z), 3.4);
  Y.done(1); S.done(); AT.nuh = ['Nuh peyğəmbər türbəsi, Naxçıvan', 'Mausoleum of the Prophet Noah, Nakhchivan', -52926, -31938, Math.atan2(27, -18.5), 3];
}
const H = [[-52823.5, -32611.5], [-52803.5, -32613], [-52802.5, -32590], [-52822.5, -32589]];
function yusif(scene) {
  const S = new Site(scene, -52811, -32596, 0), m = S.m, Y = new Yer(scene, 5), A = '#a5634a', T = '#cdb59c'; Y.pol(H, (i, j) => (i + j) % 2 ? '#d5c8b6' : '#c2ae99', .13, .9);
  H.forEach((a, i) => { const b = H[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 2.6), ry = -Math.atan2(b[1] - a[1], b[0] - a[0]); for (let q = 0; q < n; q++) { if (i === 0 && Math.abs(q - (n - 1) / 2) < .8) continue; const t = (q + .5) / n, x = lerp(a[0], b[0], t), z = lerp(a[1], b[1], t), u = x - S.x, v = z - S.z, y = S.h(u, v), w = l / n, P = (d, k = 0) => ({ x: u + Math.cos(ry) * d + Math.sin(ry) * k, z: v - Math.sin(ry) * d + Math.cos(ry) * k, ry }); m.box(w + .02, 1.3, .3, A, { ...P(0), y: y + .3 }); m.box(w + .04, .12, .42, T, { ...P(0), y: y + 1 }); m.box(.5, 1.5, .36, A, { ...P(-w / 2), y: y + 1.7 }); m.box(w, .12, .14, A, { ...P(0), y: y + 2.3 }); for (let j = 0; j < 4; j++) for (const e of [-1, 1]) m.box(.9, .07, .1, T, { ...P((j - 1.5) * .52), y: y + 1.66, rz: e * .95 }); m.box(w + .04, .16, .46, T, { ...P(0), y: y + 2.46 }); S.col(u, v, Math.abs(b[0] - a[0]) / n + .3, Math.abs(b[1] - a[1]) / n + .3, 2.4); } });
  const g = [-52813.5, -32612.2], [u, v] = [g[0] - S.x, g[1] - S.z], y = S.h(u, v); for (const e of [-1, 1]) { m.box(.7, 3, .7, A, { x: u + e * 1.75, y: y + 1.4, z: v }); m.box(.9, .2, .9, T, { x: u + e * 1.75, y: y + 3, z: v }); S.col(u + e * 1.75, v, .7, .7, 3); } for (const [x, z] of [[-52819.5, -32606], [-52807.5, -32607]]) tree(S, x - S.x, z - S.z, 2.8); for (const [p, q] of [[-6, -5], [5, -5], [-7, 3]]) { m.cyl(.07, .1, .8, '#e6e2da', { x: p, y: S.h(p, q) + .4, z: q }, 8); m.add(new THREE.SphereGeometry(.13, 10, 8), '#f3efe6', { x: p, y: S.h(p, q) + .88, z: q }); }
  Y.done(1); S.done(); AT.yusif = ['Yusif Küseyir oğlu türbəsi, Naxçıvan', 'Yusif ibn Kuseyir Mausoleum, Nakhchivan', -52813.5, -32609.5, Math.PI, 2];
}
YERLER.push({ x: -52925, z: -31930, r: 110, f: nuh }, { x: -52811, z: -32598, r: 60, f: yusif }, { x: -53565, z: -32829, r: 60, f: saray });
export function yollar() { const P = dairev(MEY, 17, 24); kill(P); bos(P, 7); bos([[-52945, -31936], [-52880, -31978], [-52874, -31960], [-52938, -31922]], 7); kill(H); bos(H, 6); }

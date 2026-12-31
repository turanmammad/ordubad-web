// Yol kənarı satıcılar: Naxçıvan–Ordubad yolunda qarpız və qovun, Aza–Dizə–Biləv yolunda xiyar və pomidor. Kəndlər və yollar Turanın təsvirinə görədir, dəqiq nöqtələr yolun kənarındakı düz yerlərdən seçilib
import * as THREE from 'three';
import * as C from './core.js';
import * as MK from './market.js';
import * as X from './cars.js';
import { Site, text, lot } from './city.js';
import { panel } from './mekan.js';
import { lampLight, agacsiz } from './world.js';
const PI = Math.PI, TAU = PI * 2, AZ = C.MOBILE ? .6 : 1, T = (s => () => (s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0, (s >>> 0) / 4294967296));
/** [x, z, yola baxan bucaq, q = qarpız-qovun | t = xiyar-pomidor, kölgəlik: c çətir, t talvar, m maşın] */
const YER = [
  /* Naxçıvan–Ordubad yolu */ [-46635.5, -27675.3, 2.485, 'q', 'c'], [-43468, -23906.3, -.87, 'q', 't'], [-38855.5, -18245.8, -.798, 'q', 'm'], [-35810, -9598.1, 1.713, 'q', 'c'], [-33577.3, -6076.3, 3.056, 'q', 't'], [-26179.4, -5592.2, -.278, 'q', 'm'], [-18542.4, -3899, -.545, 'q', 'c'], [-8983.8, 1680.2, 3.061, 'q', 't'], [-3060.7, 197.6, -3.108, 'q', 'c'],
  /* Aza–Dizə–Biləv yolu */ [-17286.7, -3189.8, -2.078, 't', 'c'], [-17055.2, -6060, 1.469, 't', 't'], [-17156.1, -6882.6, -1.45, 't', 'c'], [-17338.4, -8323.4, -1.194, 't', 'm'], [-17259.7, -8003.4, -1.491, 't', 't'], [-17480.9, -9644.3, 1.378, 't', 'c'], [-17406.4, -9904.5, -2.1, 't', 't'], [-17260.9, -11159.6, 1.608, 't', 'm']];
export const SATICI = YER.map(([x, z, , k]) => ({ x, z, k }));
for (const [x, z] of YER) agacsiz.push([x, z, 8]);
const top = new THREE.IcosahedronGeometry(1, 1), kure = new THREE.SphereGeometry(1, 12, 8), dilim = [0, 1, 2, 3, 4, 5].map(i => new THREE.SphereGeometry(1.012, 1, 7, i * TAU / 6, .34, .25, PI - .5));
/** zolaqlı qarpız: tünd kürə və altı açıq dilim */
const qarpiz = (m, x, y, z, r, q) => { const o = { x, y, z, sx: r * 1.12, sy: r, sz: r, ry: q * 6, rz: q - .5 }; m.add(kure, '#2c5529', o, [0, .4, 0, 0]); for (const d of dilim) m.add(d, '#6f9447', o, [0, .4, 0, 0]); };
const qovun = (m, x, y, z, r, q) => m.add(kure, ['#d8b23c', '#cfa437', '#dcc268'][q * 3 | 0], { x, y, z, sx: r * 1.35, sy: r, sz: r, ry: q * 6 }, [0, .6, 0, 0]);
/** yerdə, küləş üstündə qalaq: nu × nv düzüm, hər qat bir az kiçilir */
function qalaq(S, u, v, nu, nv, f, r, R) { const m = S.m, y = S.h(u, v), a = r * 2.25; m.box(nu * a + .5, .07, nv * a + .4, '#b79f62', { x: u, y: y + .03, z: v }); for (let l = 0; l < 3; l++) for (let i = 0; i < nu - l; i++) for (let j = 0; j < nv - l; j++) f(m, u + (i - (nu - l - 1) / 2) * a + (R() - .5) * .03, y + .06 + r + l * r * 1.55, v + (j - (nv - l - 1) / 2) * a, r * (.92 + R() * .14), R()); S.col(u, v, nu * a, nv * a, .8); }
/** taxta yeşik, içi dolu */
function yesik(S, u, y, v, k, R) { const m = S.m, W = .52, D = .36, H = .2; m.box(W, .02, D, '#8a6a40', { x: u, y: y + .02, z: v }); for (const e of [-1, 1]) { for (const h of [.06, .15]) m.box(W, .065, .015, '#a8834f', { x: u, y: y + h, z: v + e * D / 2 }); m.box(.02, H, D, '#987446', { x: u + e * W / 2, y: y + H / 2, z: v }); } m.box(W - .04, .02, D - .03, k ? '#8f2416' : '#2c4d1e', { x: u, y: y + .13, z: v });
  if (k) for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) m.add(top, ['#b92c1b', '#a82416', '#c23a1f'][R() * 3 | 0], { x: u - .21 + i * .084, y: y + .17 + R() * .02, z: v - .125 + j * .083, sx: .043, sy: .037, sz: .043 }, [0, .35, 0, 0]);
  else for (let i = 0; i < 3; i++) for (let j = 0; j < 7; j++) m.add(top, ['#3b6628', '#33591f', '#477532'][R() * 3 | 0], { x: u - .16 + i * .16 + (j % 2) * .03, y: y + .165 + R() * .025, z: v - .14 + j * .047, sx: .09, sy: .022, sz: .022, ry: (R() - .5) * .3 }, [0, .5, 0, 0]); }
const teref = (S, u, v) => { const m = S.m, y = S.h(u, v); m.box(.5, .7, .4, '#7a5a38', { x: u, y: y + .35, z: v }); m.box(.32, .1, .3, '#d9dddf', { x: u, y: y + .75, z: v }); m.box(.36, .02, .32, '#aeb4b7', { x: u, y: y + .82, z: v }, [.7, .3, 0, 0]); S.col(u, v, .5, .4, .9); };
const ketil = (S, u, v) => { const m = S.m, y = S.h(u, v); m.box(.36, .04, .36, '#8b6a44', { x: u, y: y + .44, z: v }); for (const a of [-1, 1]) for (const b of [-1, 1]) m.box(.04, .43, .04, '#6b4e30', { x: u + a * .14, y: y + .215, z: v + b * .14 }); };
function cetir(S, u, v, c) { const m = S.m, y = S.h(u, v), H = 2.5; m.cyl(.025, .025, H, '#d5d8d9', { x: u, y: y + H / 2, z: v }, 8); m.cyl(.22, .25, .1, '#8d9092', { x: u, y: y + .05, z: v }, 12); for (let i = 0; i < 8; i++) { const g = new THREE.ConeGeometry(1.55, .5, 1, 1, true, i * TAU / 8, TAU / 8); m.add(g, i % 2 ? '#e6e0d0' : c, { x: u, y: y + H - .2, z: v }, [0, .8, 0, 0]); const a = (i + .5) * TAU / 8; m.box(1.18, .16, .015, i % 2 ? '#e6e0d0' : c, { x: u + Math.sin(a) * 1.43, y: y + H - .52, z: v + Math.cos(a) * 1.43, ry: a }, [0, .8, 0, 0]); } S.col(u, v, .1, .1, 2.4); }
/** dörd dirək, üstü qamış */
function talvar(S, u, v, w, d, R) { const m = S.m, y = S.h(u, v), H = 2.35; for (const a of [-1, 1]) for (const b of [-1, 1]) { const p = u + a * w / 2, q = v + b * d / 2, g = S.h(p, q) - .1, t = y + H + b * .1; m.cyl(.05, .065, t - g, '#6d5137', { x: p, y: (t + g) / 2, z: q }, 7); S.col(p, q, .14, .14, 2.3); } for (const b of [-1, 1]) m.cyl(.045, .045, w + .5, '#77593c', { x: u, y: y + H + b * .1, z: v + b * d / 2, rz: PI / 2 }, 6); const n = Math.round((w + .7) / .13); for (let i = 0; i < n; i++) m.box(.15, .05, d + .6 + R() * .35, ['#a08a55', '#8f7a48', '#ae9860', '#857143'][R() * 4 | 0], { x: u - (w + .7) / 2 + (i + .5) * .13, y: y + H + .08 + R() * .03, z: v + (R() - .5) * .15, rx: -Math.atan2(.2, d) }); }
/* hər növə bir lövhə, bütün satıcılar eyni teksturadan işlədir */
const LV = {}, lovhe = (S, u, v, k) => { const t = LV[k] ||= k === 'q' ? text([['QARPIZ', 1, '#1f5a26'], ['QOVUN', 1, '#b06a08']], 1.1, .8, '#f0e6cf', { border: '#8a6a40', px: 320 }) : text([['XİYAR', 1, '#2b6420'], ['POMİDOR', 1, '#b3261a']], 1.1, .8, '#f0e6cf', { border: '#8a6a40', px: 320 }), m = S.m, y = S.h(u, v); for (const e of [-1, 1]) m.box(.05, 1.5, .03, '#6d5137', { x: u + e * .45, y: y + .75, z: v }); m.box(1.14, .84, .03, '#8a6a40', { x: u, y: y + 1.15, z: v }); panel(S, u, y + 1.15, v + .03, 1.1, .8, t, .12); panel(S, u, y + 1.15, v - .03, 1.1, .8, t, .12, PI); };
const MASIN = { q: ['pikap', 'klassik', 'mikroavtobus'], t: ['klassik', 'dordceker', 'yerli'] }, id = n => X.FLEET.findIndex(f => f.id === n);

function satici(scene, i) { const [x, z, ry, k, n] = YER[i], S = new Site(scene, x, z, ry), R = T(700 + i * 37);
  if (k === 'q') { qalaq(S, -1.7, 1.1, 6 * AZ | 0, 4, qarpiz, .165, R); qalaq(S, 1.5, 1.2, 5 * AZ | 0, 3, qovun, .125, R); if (i % 2) qalaq(S, -4.4, .6, 4, 3, qarpiz, .15, R);
    /* kəsilmiş nümunə: qırmızı içi görünür */ { const y = S.h(0, .1); S.m.box(1, .05, .5, '#8a6a45', { x: 0, y: y + .72, z: .1 }); for (const a of [-.42, .42]) for (const b of [-.18, .18]) S.m.box(.05, .7, .05, '#5b4128', { x: a, y: y + .35, z: .1 + b }); const h = new THREE.SphereGeometry(1, 14, 6, 0, TAU, PI / 2, PI / 2), d = new THREE.CircleGeometry(1, 16).rotateX(-PI / 2); for (const a of [-.24, .24]) { S.m.add(h, '#2c5529', { x: a, y: y + .9, z: .1, sx: .17, sy: .15, sz: .17 }, [0, .4, 0, 0]); S.m.add(d, '#dfe5c0', { x: a, y: y + .901, z: .1, sx: .17, sz: .17 }); S.m.add(d, '#b8302a', { x: a, y: y + .904, z: .1, sx: .15, sz: .15 }, [0, .35, 0, 0]); } S.col(0, .1, 1, .5, .9); } }
  else for (const u of [-1.6, 1.3]) { const w = 2.5, y = S.h(u, .9); S.m.box(w, .05, 1, '#8a6a45', { x: u, y: y + .6, z: .9 }); for (const a of [-1, 1]) for (const b of [-.42, .42]) S.m.box(.06, .6, .06, '#5b4128', { x: u + a * (w / 2 - .08), y: y + .3, z: .9 + b }); for (let q = 0; q < 8; q++) yesik(S, u - .9 + (q % 4) * .6, y + .62, .68 + (q >> 2) * .44, u < 0 ? q % 4 > 0 : q % 4 > 2, R); for (let q = 0; q < 3; q++) yesik(S, u - .7 + q * .7, S.h(u, 1.75), 1.75, (q + (u > 0)) % 2, R); S.col(u, .9, w, 1, .9); }
  teref(S, 2.95, -.3); ketil(S, -.9, -1.1); lovhe(S, k === 'q' ? 3.9 : 3.7, 1.6, k);
  if (n === 'c') { cetir(S, -.9, -.45, k === 'q' ? '#2f7a4a' : '#a63a2c'); }
  if (n === 't') talvar(S, -.1, -.3, 5.2, 2.6, R);
  /* maşın həmişə arxada durur; «m» olanda satış maşının yanından gedir, çətirsiz */
  { const [a, b] = S.w(n === 'm' ? -.4 : 1.2 - (i % 3), n === 't' ? -3.6 : -2.9), q = MASIN[k][i % 3]; lot(scene, Math.max(0, id(q)), [[a, b, S.ry + PI / 2 + (i % 2 ? PI : 0)]]); }
  MK.stander(S, .4, -.75, PI, 0); if (i % 3 !== 1) MK.stander(S, -.9, 2.75, 0, 1); if (i % 4 === 2) MK.stander(S, 1.4, 2.6, 0, 1);
  S.done(); { const [a, b] = S.w(3.4, -.9); S.scene && lampLight(scene, a, b, 2.4, .7); } }
export const YERLER = YER.map(([x, z], i) => ({ x, z, r: 12, f: s => satici(s, i) }));
export const AT = {};
/** ən yaxın satıcı, m məsafədən uzaqdırsa null */
export const yaxin = (x, z, m) => { let b = null; for (const s of SATICI) { const d = Math.hypot(s.x - x, s.z - z); if (d < m) { m = d; b = s; } } return b && { ...b, d: m }; };

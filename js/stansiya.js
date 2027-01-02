// Ordubad dəmir yolu stansiyası öz yerində: şəhərin cənubunda, Arazın yanında. Bina, meydan, divar, platformalar və yollar peykdən, platforma daşı və hasar fotodan; fasadın bəzəyi təxminidir
import * as THREE from 'three';
import * as C from './core.js';
import * as W from './world.js';
import * as MK from './market.js';
import { Site, bench, lamp, tree, fence, lot } from './city.js';
import { Yer, on, kor, taq, fl } from './krug.js';
import { dam, pille } from './emin.js';
import { sign, gate } from './mekan.js';
import { bos, kill } from './nax.js';
import { torpaq } from './zemin.js';
const { ground, lerp } = C, PI = Math.PI, MOBILE = C.MOBILE;
/* peyk nöqtəsi → oyun koordinatı */ const q = (x, z) => [x + 7, z + 1], cev = P => P.map(p => q(...p));
/* baş xətt oyunda artıq var, qalan hər şey ondan eninə məsafə ilə verilir (mənfi: şəhər tərəf) */
const xett = x => { const r = C.rails[0]; for (let i = 1; r && i < r.length; i++) { const a = r[i - 1], b = r[i]; if (b[1] > 3000 && (a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) { const k = (b[1] - a[1]) / (b[0] - a[0]); return [a[1] + k * (x - a[0]), k]; } } return [3460, .3]; };
const W0 = -2120, E0 = -1540, uc = x => C.smooth(W0, W0 + 110, x) * (1 - C.smooth(E0 - 110, E0, x));
const nq = (x, d) => { const [z, k] = xett(x), l = Math.hypot(1, k); return [x - k / l * d, z + d / l]; };
const YOL = [-9.1, 5, 10, 15, 20];
const MEYDAN = cev([[-1772, 3336], [-1775, 3345], [-1788, 3370], [-1795, 3375.5], [-1822, 3377], [-1834, 3394], [-1867, 3385], [-1862, 3399], [-1812, 3412], [-1776, 3423], [-1748, 3430], [-1712, 3439], [-1712, 3428], [-1706, 3416], [-1729, 3408], [-1740, 3398], [-1743, 3392], [-1736, 3378], [-1734, 3368], [-1757, 3359], [-1759, 3350], [-1755, 3340]]);
let PL; const plat = () => PL ||= [...cev([[-1866, 3399.6], [-1812, 3412.6], [-1776, 3423.6], [-1748, 3430.6], [-1712, 3440], [-1686, 3450], [-1676, 3476]]), ...[-1672, -1710, -1750, -1790, -1830, -1870].map(x => nq(x, -11.1))];
const YATAQ = [[-1851, 3415, 8.5], [-1830, 3423, 6.5], [-1772, 3443, 5.6], [-1756, 3448, 6], [-1739, 3453, 5.6]];
export const YERLER = [{ x: -1785, z: 3430, r: 130, f: bina }, { x: -1770, z: 3400, r: 130, f: meydan }, { x: -1830, z: 3450, r: 320, f: relsler }];
export const AT = { stansiya: ['Dəmir yolu vağzalı', 'Railway station', ...q(-1791, 3447), 0, 26] };
/** küçə peykdə meydanın ağzında bitir */
export function yollar() { for (const r of C.roads) { const e = r.p[r.p.length - 1]; if (Math.hypot(e[0] + 1769, e[1] - 3370) < 3) { e[0] = -1761; e[1] = 3349; } } }
export function evler() { kill([...cev([[-1880, 3392], [-1812, 3408], [-1776, 3419], [-1748, 3427], [-1712, 3437], [-1676, 3452]]), nq(-1664, -4), nq(-1880, -4)]); kill(MEYDAN); for (const P of [MEYDAN, plat()]) bos(P, 9); for (let x = -2000; x < -1600; x += 12) for (const d of [-9, 4, 17]) W_keep(nq(x, d)); }
const W_keep = p => W.keeps.push([...p, 7]);

/* relyefə oturan uzun qutu */
const uzun = (S, a, b, w, h, col, up) => { const ya = ground(...a), yb = ground(...b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); S.m.box(Math.hypot(l, yb - ya) + .03, h, w, col, { x: (a[0] + b[0]) / 2 - S.x, y: (ya + yb) / 2 + up, z: (a[1] + b[1]) / 2 - S.z, ry: -Math.atan2(b[1] - a[1], b[0] - a[0]), rz: Math.atan2(yb - ya, l) }); };
const cek = (S, P, f, d = 5) => { for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / d)), at = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; for (let k = 0; k < n; k++) f(at(k / n), at((k + 1) / n)); } };
/** alçaq krem divar: üstü ağ daş */
const divar = (S, P, h = 1.1) => cek(S, P, (a, b) => { uzun(S, a, b, .28, h + .4, '#dccfae', h / 2 - .2); uzun(S, a, b, .4, .1, '#f2ecdc', h + .04); const o = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; C.addBox(...o, Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, .16, -Math.atan2(b[1] - a[1], b[0] - a[0]), ground(...o) + h); });

/** zalın qapıları: [x, z, divara doğru istiqamət]; bina qurulanda dolur, əvvəlcə hesablanır */
export function qapilar() { const S = on(null, q(-1808.3, 3432.5), q(-1780, 3442.8), q(-1797, 3430)), e = Math.sign(S.w(1, 0)[0] - S.x) || 1, u = 5.3 * e; return [[...S.w(u, 2.4), ...[S.w(0, -1), S.w(0, 0)].reduce((a, b) => [a[0] - b[0], a[1] - b[1]])], [...S.w(u, -17.8), ...[S.w(0, 1), S.w(0, 0)].reduce((a, b) => [a[0] - b[0], a[1] - b[1]])]]; }
function bina(scene) {
  const S = on(scene, q(-1808.3, 3432.5), q(-1780, 3442.8), q(-1797, 3430)), m = S.m, DV = '#e6d6b4', TR = '#f6f1e4', RD = '#8b2a33', BS = '#a5977f', H = 4.95;
  const hs = [-15, 0, 15].flatMap(u => [S.h(u, .5), S.h(u, -15.5)]), y = Math.max(...hs) + .4, o = { fl: 1, fh: 4.6, wall: DV, base: BS, trim: TR, y, cap: 1, skip: () => true };
  /* +u şərqdir və ya qərb: on() istiqaməti çevirə bilər, ona görə işarə ölçülür */ const e = Math.sign(S.w(1, 0)[0] - S.x) || 1, sol = -11.3 * e, sag = 5.3 * e, ara = -5.9 * e;
  kor(S, { ...o, u: sol, L: 7.6, D: 14 }); kor(S, { ...o, u: sag, L: 19.5, D: 15.6 }); m.box(3.4, H - .9, 10, DV, { x: ara, y: y + (H - .9) / 2, z: -7.2 }); m.box(3.6, .2, 10.4, '#8d8578', { x: ara, y: y + H - .8, z: -7.2 }); m.box(3.4, 1.6, 10, BS, { x: ara, y: y - .75, z: -7.2 }); S.col(ara, -7.2, 3.4, 10, H);
  /* damlar: qərb qanadı uzununa, əsas hissə iki eninə damın arasında hündür */ const Y = y + H + .2; dam(S, sol, -7, 8.8, 15.2, Y, RD, 2.5); for (const k of [-6.2, 6.2]) dam(S, sag + k, -7.8, 8.6, 16.8, Y, RD, 2.3); dam(S, sag, -7.8, 20.6, 9, Y, '#8f2c35', 2.6); dam(S, sag - 1.5 * e, -4.6, 7.6, 10.6, Y + .02, '#943038', 2.9);
  /* pəncərələr: platforma və meydan tərəfdə tağlı, yanlarda düz */
  const uz2 = [[S, 1], [new Site(scene, ...S.w(0, -15.6), S.ry + PI), -1]];
  for (const [T, i] of uz2) { const qp = sag * i; for (const p of [-7.6, -4.6, 0, 4.6, 7.6]) { if (p) taq(T, qp + p, y + .95, 1.5, 2.9, { trim: TR }); else { gate(T, qp, y + .02, .06, 2, 'GİRİŞ', true); T.m.box(3.4, 3.5, .1, TR, { x: qp, y: y + 1.75, z: .02 }); } } for (const p of [-9.5, -6.1, -3.1, 3.1, 6.1, 9.5]) T.m.box(.42, H, .2, TR, { x: qp + p, y: y + H / 2, z: .08 }); T.m.box(19.6, .35, .22, TR, { x: qp, y: y + H - .35, z: .08 });
    for (const p of [-1.9, 1.9]) taq(T, sol * i + p, y + .95, 1.5, 2.9, { trim: TR }); sign(T, qp, y + 4.15, .2, 6.4, .78, [['ORDUBAD', 1, '#fff', '#0d2f5c']], '#1d4f8f', { em: .45 }); }
  /* çardaq və pillə: platforma tərəfdə krem daş döşəmə yola qədər enir */ pille(S, sag, y, .1, 5.4, '#d8ccb0', 2.6); m.box(5.6, .2, 2.5, TR, { x: sag, y: y + 3.45, z: 1.3 }); for (const k of [-2.5, 2.5]) m.cyl(.13, .15, 3.4, TR, { x: sag + k, y: y + 1.72, z: 2.3 }, 14); const N = uz2[1][0]; pille(N, -sag, y, .1, 4.4, '#d8ccb0', 1.6); N.m.box(5, .2, 1.8, TR, { x: -sag, y: y + 3.45, z: .95 }); N.done();
  const G = new Yer(scene, 6); G.ort(S.w(-10, .2), S.w(5, .2), S.w(5, 9.6), S.w(-10, 9.6), (i, j) => (i + j) % 2 ? '#bdb08c' : '#b5a884', .14, 1.5); G.done(2); for (const u of [-11.8 * e, 12.6 * e]) bench(S, u, 1.5, PI);
  /* saxlanc və köşklər: peykdə mavi damlı üç tikili */ const MV = '#3f78b8';
  const tik = (A, B, M, D, w, ad) => { const T = on(scene, cev([A])[0], cev([B])[0], q(...M)), h = kor(T, { D, fl: 1, fh: w, wall: '#efeae0', base: '#b5aa96', trim: '#fbf9f3', roof: MV, rh: 1.3, step: 3.6, ww: 1.3, wh: 1.4, skip: (i, k, p) => !i && Math.abs(p - (ad ? -3 : 0)) < 1.6 }); gate(T, ad ? -3 : 0, h + .02, .1, 1.3, '', false); pille(T, ad ? -3 : 0, h, .1, 2, '#c9bda8', .9); T.done(); };
  tik([-1747, 3440], [-1731, 3446], [-1738, 3437], 7.5, 3.1); tik([-1728, 3465], [-1695, 3475.5], [-1708, 3462], 12.6, 3.6, 1); tik([-1871.5, 3410.5], [-1863.5, 3413], [-1867, 3408], 5, 2.7);
  MK.stander(S, sag - 6, 4, 1, 0); MK.stander(S, sag - 5.2, 4.6, 4, 0); MK.stander(S, sag + 4.6, 6, 0, 0); MK.walker(S, [[-14, 7.5], [14, 7.5]], 1, 5); S.done();
}

function meydan(scene) {
  const D = new Yer(scene, 4), S = new Site(scene, ...q(-1785, 3400), 0);
  torpaq(scene, MEYDAN, { col: '#68686b', yum: .35 }); const Z = cev([[-1715, 3436], [-1700, 3443], [-1684, 3452], [-1680, 3458], [-1685, 3475]]); for (let i = 1; i < Z.length; i++) { const [a, b] = [Z[i - 1], Z[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = (b[0] - a[0]) / l, e = (b[1] - a[1]) / l, n = 3.4, p = (o, f, g) => [o[0] + c * f - e * g, o[1] + e * f + c * g]; torpaq(scene, [p(a, -2, n), p(b, 2, n), p(b, 2, -n), p(a, -2, -n)], { col: '#68686b', yum: .3 }); }
  /* platformanın boz-bej plitəsi, yol kənarında çəhrayı daşlar */ D.pol(plat(), (i, j) => ['#9c9180', '#968a78', '#a29786'][(i * 7 + j * 13) % 3], .08, 2.2); const B = []; for (let x = -1990; x <= -1676; x += 6) B.push(x); for (let i = 1; i < B.length; i++) if (B[i] <= -1866) { const a = B[i - 1], b = B[i]; D.q(nq(a, -11.1), nq(b, -11.1), nq(b, -18), nq(a, -18), i % 2 ? '#9c9180' : '#968a78', .08); } for (const x of B) for (const d of [-12.6, -15]) { const o = nq(x + (d < -14 ? 3 : 0), d); if (d < -14 && x > -1815 && x < -1780) continue; D.xet([o[0] - .55, o[1]], [o[0] + .55, o[1]], .9, '#8f6d5c', .1); } D.done(2);
  /* divarlar: bina qabağı açıq qalır */ divar(S, cev([[-1862, 3400], [-1812, 3412]])); divar(S, cev([[-1774, 3424.4], [-1749, 3432]])); divar(S, cev([[-1730, 3437], [-1712, 3444]])); for (const p of [[-1811, 3412.6], [-1775, 3424]]) { const [x, z] = q(...p); S.m.box(1.5, 2.1, 1.5, '#e9dfc6', { x: x - S.x, y: ground(x, z) + .95, z: z - S.z, ry: -.3 }); S.m.box(1.9, .16, 1.9, '#f8f4ea', { x: x - S.x, y: ground(x, z) + 2.05, z: z - S.z, ry: -.3 }); C.addBox(x, z, .75, .75, -.3, ground(x, z) + 2); } { const P = []; for (let x = -1990; x <= -1870; x += 20) P.push(nq(x, -18.3)); divar(S, P, 1.6); }
  /* meydanın səkiləri */ for (const P of [[[-1775, 3345], [-1788, 3370], [-1795, 3375.5], [-1822, 3377], [-1834, 3394]], [[-1706, 3416], [-1729, 3408], [-1740, 3398], [-1743, 3392], [-1736, 3378], [-1734, 3368], [-1757, 3359]]]) cek(S, cev(P), (a, b) => uzun(S, a, b, 1.5, .5, '#b9ae9a', -.05), 3);
  /* daş haşiyəli dairəvi ağac ləkləri */ YATAQ.forEach(([x, z, r], k) => { const [X, Y] = q(x, z), n = Math.round(r * 2.6), P = []; for (let i = 0; i < 20; i++) P.push([X + Math.cos(i / 20 * PI * 2) * r, Y + Math.sin(i / 20 * PI * 2) * r]); torpaq(scene, P, { col: '#b7a27f', yum: .5 }); for (let i = 0; i < n; i++) { const a = i / n * PI * 2, u = X + Math.cos(a) * r, v = Y + Math.sin(a) * r; S.m.box(.75, .5, .45, i % 2 ? '#8f8370' : '#9f927c', { x: u - S.x, y: ground(u, v) + .18, z: v - S.z, ry: -a + PI / 2 + (i % 3 - 1) * .12 }); } const t = k === 1 ? [[0, -3, 7], [2.5, 1, 7.5], [-1, 3.4, 6.5], [4.5, 4, 6]] : k === 0 ? [[0, 0, 4.2]] : [[-r * .4, r * .25, 5.2], [r * .35, -r * .3, 4.4]]; for (const [u, v, h] of t) tree(S, X + u - S.x, Y + v - S.z, h); });
  for (const p of [[-1840, 3408], [-1818, 3419], [-1766, 3433], [-1750, 3438], [-1721, 3447], [-1802, 3382], [-1738, 3402], [-1800, 3408.5]]) { const [x, z] = q(...p); lamp(S, x - S.x, z - S.z); } for (const [x, z] of [[-1842, 3421], [-1764, 3450], [-1748, 3455]]) { const p = q(x, z); bench(S, p[0] - S.x, p[1] - S.z, -.3); }
  lot(scene, fl('klassik'), [[...q(-1752, 3424), 1.27], [...q(-1847, 3396.5), 1.8]]); lot(scene, fl('yerli'), [[...q(-1740, 3427), 1.27]]); MK.walker(S, [[-12, -20], [-6, 10]], 1, 6); S.done();
}

const BL = ['#5f584b', '#635b4e', '#665e51', '#5c5549', '#615a4d'];
function relsler(scene) {
  { const P = []; for (let x = -1960; x <= -1640; x += 40) P.push(nq(x, -11.5)); for (let x = -1640; x >= -1960; x -= 40) P.push(nq(x, 24)); torpaq(scene, P, { col: '#857a68', yum: 4 }); }
  const Y = new Yer(scene, 3), X = new Yer(scene, 6), S = new Site(scene, ...nq(-1790, 0), 0), T = MOBILE ? 12 : 8;
  for (const d0 of YOL) for (let x = W0; x < E0 - 1; x += T) { const e = Math.min(E0, x + T), da = d0 * uc(x), db = d0 * uc(e); if (Math.min(Math.abs(da), Math.abs(db)) < 2.1) continue; const a = nq(x, da), b = nq(e, db); Y.xet(a, b, 4.2, () => BL[Math.random() * 5 | 0], .1, MOBILE ? 2.8 : 1.4); for (const o of [-.76, .76]) X.xet(nq(x, da + o), nq(e, db + o), .15, '#8d8a86', .22, T); for (let s = 0; s < T; s += MOBILE ? 2.4 : 1.3) { const d = lerp(da, db, s / T); X.xet(nq(x + s, d - 1.3), nq(x + s, d + 1.3), .28, '#4a4239', .15, 3); } } Y.done(1, 1); X.done(2, .7);
  /* birinci platformanın kənarı və yolların arasındakı alçaq dar platforma */
  const K = new Yer(scene, 5); for (let x = -1990; x < -1676; x += 6) uzun(S, nq(x, -11.2), nq(x + 6, -11.2), .35, .5, '#b8b1a4', .02); for (let x = -1972; x < -1700; x += 6) { const a = x, b = x + 6; for (const d of [-6.3, -3.1]) uzun(S, nq(a, d), nq(b, d), .25, .7, '#a9a397', .05); K.q(nq(a, -6.3), nq(b, -6.3), nq(b, -3.1), nq(a, -3.1), (x / 6 | 0) % 2 ? '#989082' : '#928a7b', .39); } K.done(2);
  /* uzaq tərəfdə qara metal hasar, işıq dirəkləri */ const P = []; for (let x = -1920; x <= -1640; x += 14) { const p = nq(x, 25); P.push([p[0] - S.x, p[1] - S.z]); } fence(S, P, '#26292b', 1.5); for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], o = S.w((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); C.addBox(...o, 7.3, .08, -Math.atan2(b[1] - a[1], b[0] - a[0]), ground(...o) + 1.5); }
  for (let x = -1940; x <= -1690; x += 36) { const p = nq(x, -4.7); lamp(S, p[0] - S.x, p[1] - S.z); } S.done();
}

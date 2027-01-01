// Ordubadın qərb girişi: bayraq parkı, qırmızı damlı iki bina, dayanacaqlar, ağ xiyaban. Yerlər və ölçülər peykdən (Esri), fasadlar və dirəyin hündürlüyü təxminidir
import * as THREE from 'three';
import * as C from './core.js';
import * as M from './models.js';
import { Site, bench, lamp, bush, tree, fence, lot } from './city.js';
import { Yer, on, kor, pen, ic, fl } from './krug.js';
import { lampLight, agacsiz } from './world.js';
import { kill, bos, dairev } from './nax.js';
import { sign } from './mekan.js';
const { ground, lerp } = C, PI = Math.PI, MOBILE = C.MOBILE, GL = [.15, .06, 0, 0], MET = [.6, .3, 0, 0], R = (s => () => (s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0, (s >>> 0) / 4294967296))(1572);
const dolu = (x, z, r) => !!C.pushOut(x, z, r, ground(x, z) + .5);
export const RELYEF = [], YERLER = [], AT = {};
/* peyk kəsiklərindən oyun koordinatı */
const p1 = (a, b) => [-1620 + (a - 64) / 6.45, 600 + (b - 130) / 6.45], p2 = (a, b) => [-1420 + (a - 130) / 6.45, 700 + (b - 130) / 6.45];
const PARK = [[215, 105], [805, 365], [590, 830], [50, 540]].map(q => p1(...q)), DAY = [[820, 470], [1275, 712], [1065, 1135], [1020, 1100], [1110, 905], [765, 720], [680, 905], [625, 865], [735, 650]].map(q => p1(...q)), BAG = [[765, 720], [1110, 905], [1015, 1095], [680, 905]].map(q => p1(...q)), XIY = [[815, 372], [1350, 650], [1085, 1150]].map(q => p1(...q));
const HEY = [[335, 110], [825, 490], [565, 855], [330, 795], [20, 560]].map(q => p2(...q)), ASF = [[195, 395], [385, 540], [497, 632], [395, 740], [325, 795], [292, 775], [345, 690], [135, 455]].map(q => p2(...q)), EV3 = [[355, 1030], [440, 1020], [640, 1260], [565, 1320], [460, 1215]].map(q => p2(...q));
/* xiyabanın, girişlərin və abidənin qabağında yol ağacı dayanmasın */
agacsiz.push([-1584, 690, 13], [-1391, 806, 9], [-1500, 742, 9]);
export function yollar() { const D1 = [PARK[0], PARK[1], XIY[1], XIY[2], p1(590, 830), PARK[3]]; for (const P of [D1, HEY, EV3]) { kill(P); bos(P, 9); } }

const DAS = '#cfc6b4', DAS2 = '#c3b9a5', CIG = '#aab0a4', OT = '#41592f', QIR = '#6e2f2c';
/** nöqtələr boyunca addım-addım */
const boy = (P, d, f) => { let q = d / 2; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (; q < l; q += d) f(lerp(a[0], b[0], q / l), lerp(a[1], b[1], q / l), (b[0] - a[0]) / l, (b[1] - a[1]) / l); q -= l; } };

function park(scene) {
  const O = p1(415, 450), S = new Site(scene, O[0], O[1], 0), m = S.m, G = new Yer(scene, 2), Y = new Yer(scene, 5), q = (x, z) => [x - S.x, z - S.z];
  G.pol(PARK, OT, .05, 3); G.done(1, 1);
  const c = (A, B, w, col = CIG, up = .1) => Y.xet(p1(...A), p1(...B), w, col, up, 2);
  /* şimal gəzinti yolu, mərkəzi xiyabanlar */
  c([185, 75], [800, 372], 5.2, (i, j) => (i + j) % 2 ? DAS : DAS2); c([375, 525], [305, 690], 7.6, (i, j) => (i + j) % 2 ? '#c4b7a2' : '#bbae98'); c([450, 385], [512, 262], 4.4, DAS2);
  /* yan zolaqlar: iki cərgə üçbucaqlı naxış */
  for (const [A, B] of [[[215, 125], [60, 520]], [[790, 380], [590, 800]]]) { c(A, B, 5.4, '#8f9a83', .08); boy([p1(...A), p1(...B)], 2.4, (x, z, u, v) => { for (const e of [-1, 1]) { const a = [x - v * e * .3, z + u * e * .3], b = [x - v * e * 2.4, z + u * e * 2.4]; Y.t([a[0] - u, a[1] - v], [a[0] + u, a[1] + v], b, '#d6cfbe', .14); } }); }
  /* naxışlı çəp cığırlar */
  for (const [A, B, K] of [[[105, 378], [280, 460], [345, 515]], [[645, 655], [450, 548], [400, 548]]]) { const L = [p1(...A), p1(...B), p1(...K)]; for (let i = 0; i < 2; i++) Y.xet(L[i], L[i + 1], 2.6, (a, b) => (a + b) % 2 ? '#d2c8b2' : '#8f9a80', .11, 1.3); }
  /* düz cığırlar */
  for (const [A, B, w] of [[[150, 318], [345, 405], 2.8], [[485, 325], [600, 380], 2.6], [[350, 265], [470, 325], 2.4], [[480, 495], [680, 578], 3], [[295, 285], [215, 485], 2], [[610, 440], [525, 635], 2], [[225, 540], [325, 580], 1.8], [[360, 610], [470, 655], 1.8], [[250, 140], [290, 210], 1.7], [[350, 232], [500, 240], 1.7], [[530, 265], [600, 325], 1.5], [[600, 325], [615, 365], 1.5], [[655, 390], [765, 375], 1.6], [[155, 520], [60, 535], 1.6], [[200, 555], [270, 645], 1.6], [[470, 685], [420, 705], 1.6], [[420, 705], [340, 695], 1.6], [[520, 712], [575, 805], 1.7]]) c(A, B, w);
  /* dörd halqa */
  for (const o of [[310, 245], [622, 402], [190, 520], [502, 677]]) { const a = p1(...o), I = dairev(a, 4.7, 28), K = dairev(a, 6.5, 28); for (let i = 0; i < 28; i++) { const j = (i + 1) % 28; Y.q(I[i], I[j], K[j], K[i], CIG, .13); } const [u, v] = q(...a); for (let i = 0; i < 8; i++) { const t = i * PI / 4; bush(S, u + Math.cos(t) * 3.4, v + Math.sin(t) * 3.4, .5, i % 2 ? '#8a2f46' : '#4b6b34'); } bush(S, u, v, 1, '#35582f'); }
  /* mərkəz: plitə, pilləli postament, bayraq */
  { const N = 40; for (let r = 0; r < 11; r += 2.75) { const I = dairev(O, r || .01, N), K = dairev(O, r + 2.75, N); for (let i = 0; i < N; i++) { const j = (i + 1) % N; Y.q(I[i], I[j], K[j], K[i], (i + r / 2.75) % 2 ? '#d8d0bf' : '#ccc3b0', .15); } } const y = Math.max(...dairev(O, 6.4, 8).map(a => ground(...a))); for (let i = 0; i < 4; i++) m.cyl(6.2 - i * 1.05, 6.2 - i * 1.05, 2.2, i % 2 ? '#d3c8b4' : '#ddd4c2', { x: 0, y: y - 1.1 + (i + 1) * .22, z: 0 }, 8); m.cyl(1.5, 1.9, 1.1, '#b9a88f', { x: 0, y: y + 1.4, z: 0 }, 8); for (let i = 0; i < 8; i++) { const t = (i + .5) * PI / 4; bush(S, Math.cos(t) * 8.3, Math.sin(t) * 8.3, .45); } M.flag(scene, O[0], O[1], 32); S.col(0, 0, 3.4, 3.4, 4); }
  Y.done(2);
  /* yaşıllıq: cavan ağaclar, kollar, yol tərəfdə alçaq çəpər */
  boy([PARK[3], p1(272, 655)], 1.7, (x, z) => { const [u, v] = q(x, z); bush(S, u, v, .55); }); boy([p1(345, 700), p1(575, 818)], 1.7, (x, z) => { const [u, v] = q(x, z); bush(S, u, v, .55); });
  for (const a of [[180, 260], [240, 190], [390, 190], [400, 250], [250, 350], [330, 350], [185, 385], [260, 395], [120, 460], [260, 500], [280, 590], [560, 300], [660, 330], [700, 420], [540, 440], [560, 480], [650, 500], [690, 500], [600, 600], [450, 610], [600, 700], [560, 640], [410, 660], [550, 355]]) { const [u, v] = q(...p1(...a)); tree(S, u, v, 2.6 + R() * 1.6); }
  for (const a of [[330, 545], [400, 580], [292, 640], [362, 665], [450, 340], [495, 350], [330, 430], [500, 470], [640, 310], [300, 145]]) { const w = p1(...a), [u, v] = q(...w); lamp(S, u, v); lampLight(scene, w[0], w[1]); }
  for (const [a, b, t] of [[338, 500, 1.9], [468, 385, -1.2], [350, 395, 2.6], [482, 500, .5]]) { const [u, v] = q(...p1(a, b)); bench(S, u, v, t); }
  S.done();
}

/** ağ daşlı xiyaban: ortada ağac cərgəsi, dibində dairəvi yer */
function xiyaban(scene) { const Y = new Yer(scene, 5), S = new Site(scene, XIY[1][0], XIY[1][1], 0); for (let i = 0; i < 2; i++) Y.xet(XIY[i], XIY[i + 1], 5.6, (a, b) => (a + b) % 2 ? '#e2dfd6' : '#dad6cb', .1, 1.9); Y.done(2); boy(XIY, 4.7, (x, z) => { S.m.cyl(1.05, 1.05, .1, '#4b4a34', { x: x - S.x, y: ground(x, z) + .13, z: z - S.z }, 14); tree(S, x - S.x, z - S.z, 3.4 + R() * .8); }); S.done(); }

function bina1(scene) {
  const S = on(scene, [-1493.3, 702.6], [-1470.3, 714.6], [-1479, 704]), m = S.m, L = S.L, D = 11.2, y = kor(S, { D, fl: 1, fh: 4.2, wall: '#efe9dc', base: '#b9ae9c', trim: '#faf7ef', roof: QIR, rh: 3.1, step: 3.3, ww: 1.7, wh: 2.1, up: .5, skip: (i, k, p) => i === 0 && Math.abs(p) < 2.4 });
  /* giriş: dörd sütunlu eyvan, şüşə qapı */
  const g = Math.min(S.h(-4, 3), S.h(4, 3), S.h(0, 4)); m.box(8.4, y - g + .5, 3.2, '#c9c0ae', { x: 0, y: (y + g - .5) / 2, z: 1.6 }); for (let i = 0; i < Math.ceil((y - g) / .17); i++) m.box(8.4, .17 + .4, .34, i % 2 ? '#bcb29f' : '#c4baa8', { x: 0, y: y - .17 * (i + 1) - .2, z: 3.35 + i * .33 }); for (const u of [-3.8, -1.7, 1.7, 3.8]) m.cyl(.17, .2, 3.7, '#f7f4ec', { x: u, y: y + 1.85, z: 2.8 }, 14); m.box(8.8, .5, 3.6, '#f4efe4', { x: 0, y: y + 3.95, z: 1.6 }); m.box(9.2, .16, 4, QIR, { x: 0, y: y + 4.27, z: 1.6 }); m.box(3, 2.9, .12, '#2b3d49', { x: 0, y: y + 1.5, z: .06 }, GL); for (const u of [-1.5, 0, 1.5]) m.box(.09, 2.9, .16, '#e9ecec', { x: u, y: y + 1.5, z: .07 }, MET);
  /* FHN hissəsi bayraq meydanındadır (istifadəçi, 31.12); rəsmi ad nfhn.gov.az-dan, məhz bu bina olduğu dəqiqləşdirilməlidir */ sign(S, 0, y + 5, 3.2, 8.4, 1.15, [['ORDUBAD RAYON', 1, '#fff'], ['DÖVLƏT YANĞINDAN MÜHAFİZƏ HİSSƏSİ', 1.25, '#fff']], '#a3262b', { border: '#ffffff', spots: 1 });
  S.done(); lampLight(scene, ...S.w(-5.5, 3.5)); lampLight(scene, ...S.w(5.5, 3.5));
  const G = new Yer(scene, 2), Y = new Yer(scene, 5), T = new Site(scene, -1490, 720, 0), q = (x, z) => [x - T.x, z - T.z];
  for (const K of [[[820, 470], [1275, 712], [1163, 938], [735, 650]], [[735, 650], [1163, 938], [1110, 905], [765, 720]], [[1163, 938], [1065, 1135], [1020, 1100], [1110, 905]], [[735, 650], [765, 720], [680, 905], [625, 865]]]) G.ort(...K.map(a => p1(...a)), (i, j) => (i * 7 + j * 3) % 5 ? '#857b74' : '#7f766f', .07, 2.5); G.ort(...BAG, '#3a5229', .07, 2.5); G.done(1, .95);
  /* bağın haşiyəsi və cığırları */
  for (let i = 0; i < 4; i++) Y.xet(BAG[i], BAG[(i + 1) % 4], i % 2 ? 1.8 : 2.4, DAS, .12, 2); for (const [a, b, w] of [[[855, 812], [782, 950], 1.6], [[930, 850], [852, 992], 2.4], [[1010, 888], [940, 1035], 1.6]]) Y.xet(p1(...a), p1(...b), w, DAS2, .13, 2); Y.xet(p1(866, 812), p1(1012, 888), 3.6, DAS, .13, 2);
  /* dayanacağın xətləri */
  const A = p1(850, 545), B = p1(1215, 735), l = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], n = [-u[1], u[0]], P = {}; for (const o of [0, 13]) { const a = [A[0] + n[0] * o, A[1] + n[1] * o]; Y.xet(a, [a[0] + u[0] * l, a[1] + u[1] * l], .14, '#e4e1da', .11, 4); for (let s = 0; s <= l; s += 2.7) { const c = [a[0] + u[0] * s, a[1] + u[1] * s]; if (!ic(DAY, c[0] - n[0] * 5, c[1] - n[1] * 5) || !ic(DAY, c[0] + n[0] * 5, c[1] + n[1] * 5)) continue; Y.xet([c[0] - n[0] * 4.8, c[1] - n[1] * 4.8], [c[0] + n[0] * 4.8, c[1] + n[1] * 4.8], .13, '#e4e1da', .11, 5); } }
  Y.done(2);
  const yaw = Math.atan2(n[0], n[1]); [[4, 0, -1, 'klassik'], [9, 0, 1, 'yerli'], [15, 0, -1, 'muasir'], [6, 13, -1, 'klassik']].forEach(([k, o, e, id]) => { const s = (k + .5) * 2.7, x = A[0] + u[0] * s + n[0] * (o + e * 2.5), z = A[1] + u[1] * s + n[1] * (o + e * 2.5); if (!dolu(x, z, 1.2)) (P[id] ||= []).push([x, z, yaw + (e > 0 ? PI : 0)]); }); for (const id in P) lot(scene, fl(id), P[id]);
  /* bağda kollar, dayanacağın qırağında ağaclar, qırmızı-ağ şlaqbaum köşkü */
  for (let i = 0; i < (MOBILE ? 45 : 90); i++) { const a = R(), b = R(), x = lerp(lerp(BAG[0][0], BAG[1][0], a), lerp(BAG[3][0], BAG[2][0], a), b), z = lerp(lerp(BAG[0][1], BAG[1][1], a), lerp(BAG[3][1], BAG[2][1], a), b); if ([.26, .5, .75].some(t => Math.abs(a - t) < .035) || a < .04 || a > .96 || b < .12 || b > .94) continue; const [p, v] = q(x, z); i % 6 ? bush(T, p, v, .4 + R() * .35, ['#35582f', '#47682f', '#6d2f3c'][i % 3]) : tree(T, p, v, 2.4 + R()); }
  boy([p1(830, 440), p1(1290, 690)], 5.2, (x, z) => tree(T, ...q(x, z), 3 + R())); boy([p1(800, 470), p1(700, 660), p1(620, 830)], 5, (x, z) => tree(T, ...q(x, z), 3.4 + R()));
  { const [x, z] = p1(1115, 848), K = new Site(scene, x, z, S.ry), h = Math.max(K.h(-2.5, 0), K.h(2.5, 0)); K.m.box(5.4, 3.4, 2.4, '#e9e2d4', { x: 0, y: h + 1.2, z: 0 }); K.m.box(6, .2, 3, '#c77a72', { x: 0, y: h + 3, z: 0 }); pen({ m: K.m }, 0, h + 1.6, 1.6, 1.2); K.col(0, 0, 5.4, 2.4, 3.2); K.done(); }
  T.done();
}

function bina2(scene) {
  const S = on(scene, [-1380.5, 763.6], [-1360.3, 776.7], [-1360, 760]), m = S.m, o = { wall: '#eee5d6', base: '#b3a793', trim: '#faf6ec', roof: QIR }, y = kor(S, { ...o, D: 22, fl: 2, fh: 3.6, rh: 4.6, step: 3.1, up: .6, skip: (i, k, p) => i === 0 && Math.abs(p) < 2.6 || i === 2 });
  { const T = on(scene, S.w(12.1, 2.6), S.w(24.6, 2.6), S.w(18, -8)); kor(T, { ...o, D: 24.6, fl: 2, fh: 3.6, rh: 3.6, step: 3.1, y, cl: 0, skip: (i, k, p) => i === 3 && p < 9.6 }); T.done(); }
  /* arxadakı qülləli kiçik hissə və ayrıca bina */
  { const T = on(scene, S.w(-10.5, -22.2), S.w(-3.3, -22.2), S.w(-7, -28)); kor(T, { ...o, D: 8.6, fl: 2, fh: 3.6, rh: 2.8, step: 2.8, y, cl: 0, skip: i => i === 0 }); T.done(); const K = on(scene, S.w(12.8, -28.4), S.w(26.6, -28.4), S.w(19.6, -33)); kor(K, { ...o, D: 7.8, fl: 1, fh: 3.3, rh: 2.2, step: 3 }); K.done(); }
  /* əsas giriş */
  const g = Math.min(S.h(-4, 4), S.h(4, 4)), n = Math.max(1, Math.ceil((y - g) / .17)); m.box(9, y - g + .6, 3, '#cbbfa9', { x: 0, y: (y + g - .6) / 2, z: 1.5 }); for (let i = 0; i < n; i++) m.box(6, .57, .34, i % 2 ? '#bfb39e' : '#c7bba6', { x: 0, y: y - .17 * (i + 1) - .2, z: 3.15 + i * .33 }); for (const u of [-4, -2, 2, 4]) m.cyl(.24, .28, 6.6, '#f7f3ea', { x: u, y: y + 3.3, z: 2.4 }, 16); m.box(9.6, .8, 3.4, '#f3ecde', { x: 0, y: y + 7, z: 1.4 }); m.add(new THREE.CylinderGeometry(.01, 5.4, 2, 4, 1).rotateY(PI / 4), QIR, { x: 0, y: y + 8.35, z: 1.2, sz: .42 }); m.box(3.4, 2.9, .12, '#2b3d49', { x: 0, y: y + 1.5, z: .06 }, GL); m.box(3.4, 2.2, .12, '#2b3d49', { x: 0, y: y + 5.4, z: .06 }, GL); for (const u of [-1.7, 0, 1.7]) m.box(.1, 6.4, .16, '#ecefef', { x: u, y: y + 3.3, z: .07 }, MET); S.done();
  const G = new Yer(scene, 2), Y = new Yer(scene, 5), T = new Site(scene, -1370, 755, 0), q = (x, z) => [x - T.x, z - T.z], c = (A, B, w, col, up = .11, st = 2) => Y.xet(p2(...A), p2(...B), w, col, up, st);
  G.ort(HEY[0], HEY[1], HEY[2], HEY[4], OT, .05, 2.5); G.ort(HEY[4], HEY[2], HEY[3], HEY[3], OT, .05, 2.5); G.done(1, 1); for (const K of [[[195, 395], [385, 540], [345, 690], [135, 455]], [[385, 540], [497, 632], [395, 740], [345, 690]], [[345, 690], [395, 740], [318, 818], [270, 778]]]) Y.ort(...K.map(a => p2(...a)), '#66655f', .1, 2, (x, z) => C.roadDist(x, z).d < .2);
  /* çəhrayı meydança və ortasında tünd zolaq, binanın ətrafı plitə */
  Y.pol([[375, 222], [390, 260], [370, 345], [300, 385], [250, 380], [275, 310], [265, 285], [330, 260]].map(a => p2(...a)), (i, j) => (i + j) % 2 ? '#b07f72' : '#a8776b', .1, .9); c([380, 238], [255, 385], 4, '#73706c', .15); Y.pol([[560, 700], [600, 735], [520, 760], [530, 715]].map(a => p2(...a)), '#b07f72', .11, .9); c([375, 545], [560, 690], 3.2, (i, j) => (i + j) % 2 ? DAS : DAS2, .15, 1.6); c([190, 385], [385, 545], 1.6, '#b98d80', .14);
  /* hasar içi gəzinti yolu */
  for (const [A, B] of [[[345, 140], [790, 485]], [[790, 485], [560, 825]]]) c(A, B, 3.4, (i, j) => (i + j) % 2 ? '#cbbfa8' : '#c2b59d', .1, 1.7);
  { const A = p2(380, 590), B = p2(472, 660), l = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / l, (B[1] - A[1]) / l]; for (let s = 0; s <= l; s += 2.7) { const x = A[0] + u[0] * s, z = A[1] + u[1] * s; Y.xet([x + u[1] * 2.6, z - u[0] * 2.6], [x - u[1] * 2.6, z + u[0] * 2.6], .13, '#e4e1da', .14, 3); } }
  Y.done(2);
  /* hasar: giriş yolu və bina tərəfi açıqdır */
  const Hs = a => a.map(b => q(...p2(...b))); fence(T, Hs([[288, 772], [20, 560], [335, 110], [825, 490], [565, 855], [338, 800]]), '#8b8f8c', 1.3); for (const a of [[288, 772], [338, 800]]) { const [x, z] = p2(...a), h = ground(x, z); T.m.box(.6, 2.2, .6, '#d9cfbc', { x: x - T.x, y: h + 1, z: z - T.z }); T.m.box(.76, .14, .76, '#f4efe4', { x: x - T.x, y: h + 2.16, z: z - T.z }); C.addBox(x, z, .3, .3, 0, h + 2.2); }
  boy([[20, 560], [335, 110], [825, 490], [565, 855]].map(a => p2(...a)), 6, (x, z, u, v) => C.addBox(x, z, 3, .1, -Math.atan2(v, u), ground(x, z) + 1.4));
  boy([p2(380, 140), p2(800, 460)], 4.2, (x, z) => tree(T, ...q(x, z), 3 + R())); boy([p2(775, 500), p2(550, 815)], 4.2, (x, z) => tree(T, ...q(x, z), 3 + R())); boy([p2(470, 190), p2(850, 480), p2(600, 855)], 4.6, (x, z) => tree(T, ...q(x, z), 3 + R()));
  /* həyətin ağacları: yolda və binada olmayan yerlər */
  const no = [ASF, [[375, 210], [400, 260], [370, 355], [300, 400], [240, 390], [265, 300]].map(a => p2(...a))]; for (let i = 0, k = 0; i < 900 && k < (MOBILE ? 60 : 95); i++) { const [x, z] = p2(30 + R() * 620, 130 + R() * 700); if (!ic(HEY, x, z) || no.some(P => ic(P, x, z) || dairev([x, z], 2.2, 6).some(a => ic(P, ...a))) || dolu(x, z, 2.6)) continue; const w = S.x - x, d = S.z - z, a = -w * S.c + d * S.s, b = -w * S.s - d * S.c; if (a > -14 && a < 28 && b > -36 && b < 8) continue; tree(T, ...q(x, z), 3.4 + R() * 3); k++; }
  { const [x, z] = p2(160, 422), K = new Site(scene, x, z, S.ry + PI / 2), h = Math.max(K.h(-4, 0), K.h(4, 0)); K.m.box(8.4, 3.8, 4.6, '#ece6da', { x: 0, y: h + 1.2, z: 0 }); K.m.box(9, .22, 5.2, '#d8a69b', { x: 0, y: h + 3.2, z: 0 }); for (const u of [-2.6, 0, 2.6]) pen({ m: K.m }, u, h + 1.7, 1.4, 1.2); K.col(0, 0, 8.4, 4.6, 3.4); K.done(); }
  for (const a of [[400, 520], [500, 610], [300, 660], [200, 540], [600, 300], [740, 560]]) { const w = p2(...a); lamp(T, ...q(...w)); lampLight(scene, w[0], w[1]); }
  T.done(); const w = S.w(5, 9); lot(scene, fl('klassik'), [[...w, S.ry]].filter(a => !dolu(a[0], a[1], 1)));
}

/** yolun cənubundakı qırmızı damlı bina və şimal səkisinə bitişik daş meydança (peykdə görünür) */
function cenub(scene) {
  const o = { wall: '#ebe1cf', base: '#aea18d', trim: '#f7f2e7', roof: QIR, fl: 1, fh: 3.4 }; for (const [A, B, K, D, rh] of [[[545, 1165], [635, 1265], [500, 1260], 13, 3], [[442, 1060], [530, 1160], [440, 1130], 5.6, 1.7], [[430, 1032], [362, 1066], [420, 1080], 6, 1.8]]) { const S = on(scene, p2(...A), p2(...B), p2(...K)); kor(S, { ...o, D, rh, step: 3 }); S.done(); }
  const Y = new Yer(scene, 5), f = (i, j) => (i + j) % 2 ? '#d5cdbd' : '#cbc2b0', yol = (x, z) => C.roadDist(x, z).d < .4; Y.ort(...[[852, 1062], [930, 1085], [866, 1208], [786, 1144]].map(a => p2(...a)), f, .1, 1.8, (x, z) => C.roadDist(x, z).d < 5);
  for (const [a, b] of [[p1(680, 915), p1(1070, 1138)], [p2(0, 575), p2(285, 775)], [p2(338, 798), p2(840, 1180)]]) Y.ort(...(() => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * 1.3, (b[0] - a[0]) / l * 1.3]; return [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]]; })(), f, .1, 1.7, yol); Y.done(2);
}
YERLER.push({ x: -1565, z: 650, r: 60, f: park }, { x: -1480, z: 700, r: 60, f: s => { xiyaban(s); bina1(s); } }, { x: -1365, z: 760, r: 60, f: bina2 }, { x: -1345, z: 860, r: 50, f: cenub });
AT.bayraq = ['Bayraq parkı', 'Flag park', ...p1(330, 640), PI + .4, 30]; AT.giris = ['Ordubadın qərb girişi', 'Western entrance to Ordubad', ...p2(330, 740), PI - .6, 20];

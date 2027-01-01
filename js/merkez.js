// Rayon mərkəzləri: Şərur, Culfa (stansiya və yük parkı), Sədərək, Batabatın üzən adaları. Yerlər, ölçülər və dam rəngləri peykdən (Esri), fasadlar və mərtəbə sayı təxminidir
import * as THREE from 'three';
import * as C from './core.js';
import * as W from './world.js';
import { Site, bench, lamp, bush, tree, lot } from './city.js';
import { Yer, on, kor, ic, fl } from './krug.js';
import { kill, bos, dairev, qutu } from './nax.js';
import { sign } from './mekan.js';
const { ground, lerp } = C, PI = Math.PI, MOBILE = C.MOBILE, GL = [.15, .06, 0, 0], MET = [.6, .3, 0, 0], R = (s => () => (s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0, (s >>> 0) / 4294967296))(4711);
const dolu = (x, z, r) => !!C.pushOut(x, z, r, ground(x, z) + .5), yolda = (x, z, d = .3) => C.roadDist(x, z).d < d;
export const RELYEF = [], YERLER = [], AT = {};
/* peyk kəsiyinin pikseli → oyun koordinatı (z18, 2.15 px/m) */
const px = (x0, z0) => (a, b) => [x0 + a / 2.15, z0 + b / 2.15], SR = px(-90420, -72160), CU = px(-34900, -5620), SD = px(-99100, -89200), BT = px(-21060, -70340), cev = (f, P) => P.map(q => f(...q));
/** A-B ön divar, M içəri tərəf, D dərinlik → dörd künc */
const dord = (A, B, M, D) => { const l = Math.hypot(B[0] - A[0], B[1] - A[1]); let n = [-(B[1] - A[1]) / l, (B[0] - A[0]) / l]; if ((M[0] - A[0]) * n[0] + (M[1] - A[1]) * n[1] < 0) n = [-n[0], -n[1]]; return [A, B, [B[0] + n[0] * D, B[1] + n[1] * D], [A[0] + n[0] * D, A[1] + n[1] * D]]; };
const orta = P => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length], bol = (P, d) => { const o = orta(P); return P.map(p => { const l = Math.hypot(p[0] - o[0], p[1] - o[1]); return [p[0] + (p[0] - o[0]) / l * d, p[1] + (p[1] - o[1]) / l * d]; }); };
const YASIL = '#2c5f4b', GOY = '#375277', QIR = '#70403a', CEH = '#7a504e', QARA = '#33353a', DAS = '#cfc6b4', DAS2 = '#c3b9a5', CIG = '#aaa594', OT = '#41592f', damal = (i, j) => (i + j) % 2 ? DAS : DAS2, DIV = ['#e9dfcd', '#e6d8c0', '#ece5d8', '#dfd3bf'];

/* ================= binaların siyahısı: [künclər, mərtəbə, dam, qapı üzü (yoxdursa yola baxan uzun üz)] ================= */
const SB = [
  [[[462, 722], [603, 585], [632, 608], [490, 745]], 2, YASIL, 2], [[[470, 820], [607, 682], [635, 703], [498, 848]], 2, GOY, 2], [[[400, 690], [468, 755], [442, 782], [377, 717]], 1, '#3a6640'], [[[663, 625], [690, 650], [655, 683], [632, 658]], 1, QIR],
  [[[540, 213], [633, 290], [607, 318], [525, 240]], 2, QIR], [[[495, 160], [520, 183], [502, 203], [480, 182]], 1, QIR], [[[912, 208], [937, 235], [915, 257], [888, 232]], 2, '#5f2c33'], [[[962, 245], [1018, 297], [997, 325], [940, 272]], 2, CEH],
  [[[1080, 415], [1103, 440], [1075, 467], [1052, 440]], 1, QIR], [[[1155, 455], [1185, 485], [1148, 520], [1120, 490]], 2, QIR], [[[995, 495], [1018, 515], [993, 540], [972, 520]], 1, QIR], [[[1092, 513], [1117, 535], [1088, 560], [1066, 540]], 1, QIR],
  [[[1060, 710], [1143, 793], [1122, 815], [1043, 732]], 2, QIR], [[[1340, 175], [1382, 210], [1345, 250], [1303, 215]], 2, CEH], [[[230, 640], [302, 712], [277, 732], [207, 665]], 2, CEH], [[[220, 473], [270, 520], [243, 548], [195, 500]], 2, CEH], [[[275, 557], [350, 630], [328, 650], [252, 580]], 2, '#8d6f6c'],
  [[[312, 750], [342, 780], [318, 805], [287, 775]], 1, CEH], [[[300, 860], [333, 893], [290, 945], [250, 905]], 2, CEH], [[[240, 830], [265, 855], [230, 895], [200, 870]], 1, '#8a7442'], [[[570, 905], [597, 935], [510, 1000], [480, 975]], 2, QIR], [[[105, 588], [138, 620], [108, 650], [77, 615]], 2, QIR]];
const MEK = [[[822, 495], [940, 375], [850, 430], 17], [[778, 437], [800, 416], [820, 455], 19], [[868, 352], [895, 332], [915, 355], 17]];
const CB = [
  [[[622, 712], [706, 697], [706, 735], [622, 742]], 2, QIR, 2], [[[803, 692], [858, 688], [858, 726], [803, 730]], 2, QIR, 2], [[[902, 672], [978, 667], [980, 720], [904, 725]], 3, CEH, 2], [[[1130, 640], [1156, 637], [1160, 712], [1134, 714]], 3, QIR, 1], [[[118, 637], [186, 632], [188, 660], [120, 665]], 1, QIR, 2],
  [[[555, 852], [667, 845], [668, 872], [556, 879]], 4, CEH, 0], [[[708, 838], [800, 832], [801, 862], [710, 868]], 4, CEH, 0], [[[452, 840], [525, 836], [526, 872], [454, 876]], 2, YASIL, 0], [[[418, 872], [460, 870], [463, 948], [421, 950]], 2, YASIL, 3], [[[1033, 850], [1092, 846], [1094, 893], [1035, 897]], 2, QIR, 0], [[[702, 642], [793, 636], [796, 662], [704, 668]], 2, '#8f8874', 2]];
/* stansiya: uzun gövdə, uclarda çıxıntı */ const CS = [[285, 465], [443, 455], [360, 440], 17];
const DB = [[[268, 862], [290, 935], [250, 905], 19], [[440, 398], [498, 385], [470, 380], 13]], DM = [[[520, 1018], [757, 955], [630, 960], 17], [[528, 935], [573, 922], [545, 980], 22], [[665, 898], [708, 884], [700, 960], 20]];
/* parklar */
const SP = cev(SR, [[352, 192], [430, 262], [640, 440], [790, 605], [752, 640], [640, 585], [470, 700], [430, 690], [318, 420], [395, 330]]), CP = cev(CU, [[335, 545], [348, 512], [376, 498], [404, 508], [428, 540], [434, 770], [340, 775]]), DP = cev(SD, [[155, 845], [310, 787], [360, 960], [195, 1000]]), DH = cev(SD, [[495, 905], [745, 843], [757, 948], [519, 1010]]);
const KULT = [SR(587, 480), SR(450, 473), SR(405, 375), SR(445, 640), SR(752, 610)], PV = [SR(1166, 608), SR(1265, 713)], HAL = [[[1283, 522], [1393, 418]], [[1393, 418], [1487, 512]], [[1487, 512], [1487, 590]], [[1487, 590], [1435, 668]]];
/* yük parkının xətləri: qərbdə sıx, şərqdə iki xətt oyundakı dəmir yoluna qovuşur */
const RX = [-34900, -34350, -34190, -33991], NR = 10, rel = (i, x) => { const t = i / (NR - 1), a = -5620 + (243 + t * 140) / 2.15, b = -5620 + (158 + t * 152) / 2.15, k = i < 5 ? 0 : 1, c = -5516 + k * 9; if (x <= RX[1]) return lerp(a, b, (x - RX[0]) / 550); const e = (x - RX[1]) / (RX[2] - RX[1]); if (e <= 1) return lerp(b, c, e * e * (3 - 2 * e)); return lerp(c, -5503, (x - RX[2]) / (RX[3] - RX[2])); };
RELYEF.push({ P: cev(CU, [[-10, 200], [1190, 115], [1190, 330], [840, 350], [640, 440], [440, 480], [130, 490], [-10, 440]]), e: 32, y: x => lerp(720.3, 717.6, C.clamp((x + 34900) / 550, 0, 1)) });

const pus = (f, L) => L.map(([P, n, d, k]) => [cev(f, P), n, d, k]), S1 = pus(SR, SB), C1 = pus(CU, CB), dq = (f, L) => L.map(([a, b, m, d]) => dord(f(...a), f(...b), f(...m), d));
const S2 = dq(SR, MEK), D1 = dq(SD, DB), D2 = dq(SD, DM), C2 = dq(CU, [CS]);
const BAZ = [cev(SR, [[1335, 517], [1393, 452], [1452, 510], [1395, 575]]), cev(SR, [[1297, 545], [1405, 650], [1387, 668], [1279, 563]]), cev(SR, [[1130, 312], [1212, 412], [1170, 446], [1088, 346]])];
export function yollar() {
  const sil = (P, k = 2) => { const Q = bol(P, k); kill(Q); const yaxin = qutu(bol(P, 300)); for (const b of C.buildings) if (b.p.length > 3 && yaxin(b.p[0][0], b.p[0][1]) && ic(P, ...orta(b.p))) kill([[-.1, -.1], [.1, -.1], [.1, .1], [-.1, .1]].map(q => [b.p[0][0] + q[0], b.p[0][1] + q[1]])); bos(Q, 8); };
  for (const [P] of [...S1, ...C1]) sil(P); for (const P of [...S2, ...D1, ...D2, ...C2, ...BAZ]) sil(P); for (const [i, r] of [[0, 22], [1, 23]]) sil(dairev(PV[i], r, 12), 1); for (const P of [SP, CP, DP]) { kill(P); bos(P, 9); }
  for (const [a, b] of HAL) sil(dord(SR(...a), SR(...b), SR(1390, 530), 9), 1); { const P = cev(CU, [[-10, 225], [1190, 140], [1190, 325], [-10, 400]]); kill(P); bos(P, 12); }
}

/* ================= ortaq hissələr ================= */
/** giriş: pilləkən, talvar, şüşə qapı */
function giris(S, y, en = 4, dam = '#f1ebdf') { const m = S.m, g = Math.min(S.h(-en / 2, 2.2), S.h(en / 2, 2.2)), n = C.clamp(Math.ceil((y - g) / .17), 1, 14); m.box(en, y - g + .5, 1.8, '#c4b9a6', { x: 0, y: (y + g - .5) / 2, z: .9 }); for (let i = 0; i < n; i++) m.box(en, .57, .34, i % 2 ? '#b8ad9a' : '#c1b6a3', { x: 0, y: y - .17 * (i + 1) - .2, z: 1.95 + i * .33 }); for (const u of [-1, 1]) m.cyl(.13, .15, 2.9, '#f3eee3', { x: u * (en / 2 - .25), y: y + 1.45, z: 1.55 }, 10); m.box(en + .5, .26, 2.3, dam, { x: 0, y: y + 3, z: 1.1 }); m.box(Math.min(2.4, en - 1), 2.5, .12, '#2b3d49', { x: 0, y: y + 1.25, z: .06 }, GL); m.box(.08, 2.5, .16, '#e9ecec', { x: 0, y: y + 1.25, z: .07 }, MET); }
/** dörd künclü bina; qapı verilməyibsə yola yaxın uzun üzdədir */
function ev(scene, P, n, dam, k, o = {}) {
  const l = i => Math.hypot(P[i][0] - P[(i + 1) % 4][0], P[i][1] - P[(i + 1) % 4][1]), M = orta(P); if (k === undefined) { const u = l(0) + l(2) >= l(1) + l(3) ? [0, 2] : [1, 3], y = i => { const x = (P[i][0] + P[(i + 1) % 4][0]) / 2, z = (P[i][1] + P[(i + 1) % 4][1]) / 2; let d = 99; for (const t of [0, 8, 16, 24]) d = Math.min(d, C.roadDist(x + (x - M[0]) / 12 * t / 1.5, z + (z - M[1]) / 12 * t / 1.5).d + t); return d; }; k = y(u[0]) <= y(u[1]) ? u[0] : u[1]; }
  const S = on(scene, P[k], P[(k + 1) % 4], M), D = (l((k + 1) % 4) + l((k + 3) % 4)) / 2, y = kor(S, { D, fl: n, fh: n > 1 ? 3.3 : 3.7, wall: DIV[Math.abs(Math.round(P[0][0])) % 4], base: '#a89c8a', trim: '#f6f1e6', roof: dam, rh: Math.min(3.6, D * .19), step: 3.3, ww: 1.6, wh: n > 1 ? 1.75 : 2, up: .4, skip: (i, f, p) => i === 0 && f <= 0 && Math.abs(p) < 2.5, ...o }); if (!o.qapisiz) giris(S, y); if (o.ad) sign(S, 0, y + 3.65, 1.4, 7.6, .8, [[o.ad, 1, '#fff']], '#1f5fa8'); S.done(); return S;
}
/** ağaclar: siyahıdakı sahədə, yolda və binada olmayan yerlər */
function bagla(S, P, n, no = [], h = 3.2) { const X = P.map(p => p[0]), Z = P.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z), V = []; n = MOBILE ? Math.ceil(n * .55) : n; for (let i = 0; i < n * 14 && V.length < n; i++) { const x = lerp(x0, x1, R()), z = lerp(z0, z1, R()); if (!ic(P, x, z) || no.some(f => f(x, z)) || V.some(q => Math.hypot(q[0] - x, q[1] - z) < 3.4) || yolda(x, z, 1.5) || dolu(x, z, 1.8)) continue; V.push([x, z]); const u = x - S.x, v = z - S.z; V.length % 4 ? tree(S, u, v, h + R() * 2.6) : bush(S, u, v, .5 + R() * .4); } }
const yaxin = (L, d) => (x, z) => L.some(([a, b]) => { const u = b[0] - a[0], v = b[1] - a[1], t = C.clamp(((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v), 0, 1); return Math.hypot(a[0] + u * t - x, a[1] + v * t - z) < d; }), cut = L => L.slice(1).map((q, i) => [L[i], q]);
const halqa = (Y, o, a, b, col, up, n = 36) => { const I = dairev(o, a || .01, n), K = dairev(o, b, n); for (let i = 0; i < n; i++) { const j = (i + 1) % n; Y.q(I[i], I[j], K[j], K[i], typeof col === 'function' ? col(i) : col, up); } };
const isiq = (S, x, z) => { if (dolu(x, z, .5) || yolda(x, z)) return; lamp(S, x - S.x, z - S.z); W.lampLight(S.scene, x, z); };
const hamar = (L, n = 5) => new THREE.CatmullRomCurve3(L.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal').getSpacedPoints(L.length * n).map(p => [p.x, p.z]);

/* ================= Şərur ================= */
function serPark(scene) {
  const G = new Yer(scene, 2), Y = new Yer(scene, 5), S = new Site(scene, ...SR(560, 450), 0), yol = (x, z) => yolda(x, z, .2); G.pol(SP, (i, j) => (i * 5 + j * 3) % 7 ? OT : '#4a6035', .05, 3, yol); G.done(1, 1);
  const BUL = hamar(cev(SR, [[350, 195], [420, 270], [480, 330], [520, 390], [548, 440], [587, 480], [640, 510], [690, 555], [752, 610]])), XT = [[[405, 260], [480, 215]], [[455, 305], [545, 262]], [[505, 365], [600, 318]], [[535, 415], [640, 370]], [[587, 480], [690, 440]], [[405, 375], [505, 365]], [[330, 410], [405, 375]], [[405, 375], [440, 440]], [[486, 480], [587, 480]], [[445, 510], [445, 640]], [[587, 480], [530, 590]], [[530, 590], [445, 640]], [[355, 535], [418, 500]], [[640, 510], [610, 575]], [[445, 640], [475, 700]]].map(q => cev(SR, q));
  for (const [a, b] of cut(BUL)) Y.xet(a, b, 5.4, damal, .11, 1.8); for (const [a, b] of XT) Y.ort(...(() => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * .95, (b[0] - a[0]) / l * .95]; return [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]]; })(), CIG, .1, 1.9, yol);
  for (let i = 0; i < SP.length; i++) { const a = SP[i], b = SP[(i + 1) % SP.length]; Y.ort(...dord(a, b, S.w(0, 0), 1.5), CIG, .1, 1.5, yol); }
  /* yuvarlaq klumba: üç kol halqası; amfiteatr; iki kiçik dairə */
  const [K, A, B, D, E] = KULT; halqa(Y, K, 9.3, 16.3, i => i % 2 ? DAS : DAS2, .14, 40); halqa(Y, K, 0, 9.3, '#3a5229', .13, 24); halqa(Y, B, 0, 13, i => i % 2 ? CIG : DAS2, .13, 28); halqa(Y, D, 0, 8, i => i % 2 ? DAS : DAS2, .13, 24); halqa(Y, E, 0, 8, i => i % 2 ? DAS : '#b98d80', .14, 24); halqa(Y, A, 0, 11, i => i % 2 ? DAS : DAS2, .14, 30); Y.done(2);
  for (const r of [8.6, 5.8, 3]) for (const [x, z] of dairev(K, r, Math.round(r * 4))) bush(S, x - S.x, z - S.z, .55, '#2f5a30'); tree(S, K[0] - S.x, K[1] - S.z, 4);
  { const y = Math.max(...dairev(A, 12, 8).map(q => ground(...q))), m = S.m; for (let k = 0; k < 4; k++) for (let i = 0; i < 26; i++) { const t = -2.35 + i / 25 * 4.7, r = 11.6 + k * 1.5, x = A[0] + Math.cos(t) * r, z = A[1] + Math.sin(t) * r; m.box(1.5, 1.4 + k * .42, (r + .8) * 4.7 / 25 + .05, k % 2 ? '#8e8479' : '#9a9085', { x: x - S.x, y: y - 1 + (1.4 + k * .42) / 2, z: z - S.z, ry: -t }); } for (let i = 0; i < 14; i++) { const t = -2.3 + i / 13 * 4.6; C.addBox(A[0] + Math.cos(t) * 16.6, A[1] + Math.sin(t) * 16.6, .3, 2.9, -t, y + 1.7); }
    const q = SR(424, 472); m.box(7, 1.6, 13, '#b98d80', { x: q[0] - S.x, y: y - .1, z: q[1] - S.z }); m.box(.5, 5, 13, '#d9b9ac', { x: q[0] - S.x - 3.3, y: y + 2.6, z: q[1] - S.z }); for (const e of [-6.2, 6.2]) m.cyl(.16, .16, 4.6, '#efe6d8', { x: q[0] - S.x + 3, y: y + 2.9, z: q[1] - S.z + e }, 10); m.box(7.6, .25, 13.6, CEH, { x: q[0] - S.x, y: y + 5.2, z: q[1] - S.z }); C.addBox(q[0] - 3.3, q[1], .3, 6.5, 0, y + 5); }
  const no = [yaxin(cut(BUL), 4.2), yaxin(XT, 2), (x, z) => KULT.some((o, i) => Math.hypot(o[0] - x, o[1] - z) < [17.5, 20, 14, 9, 9][i])]; bagla(S, SP, 130, no);
  BUL.forEach(([x, z], i) => { if (i % 4 !== 2 || i > BUL.length - 4) return; const [a, b] = [BUL[i - 1], BUL[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], e = i % 8 === 2 ? 1 : -1; if (Math.hypot(x - K[0], z - K[1]) < 17) return; isiq(S, x + n[0] * 3.2 * e, z + n[1] * 3.2 * e); bench(S, x - n[0] * 3.1 * e - S.x, z - n[1] * 3.1 * e - S.z, Math.atan2(n[0] * e, n[1] * e)); }); S.done();
}
const serBir = (a, b) => scene => { for (const q of S1.slice(a, b)) ev(scene, ...q); };
function serMek(scene) {
  const S = ev(scene, S2[0], 3, CEH, 0); ev(scene, S2[1], 3, CEH, 0); ev(scene, S2[2], 3, CEH, 0);
  const Y = new Yer(scene, 4), P = cev(SR, [[792, 308], [832, 345], [782, 388], [745, 348]]); Y.ort(...P, '#3f6a3b', .1, 2.5); Y.done(2); const X = new Yer(scene, 7); for (let i = 0; i < 4; i++) X.xet(P[i], P[(i + 1) % 4], .14, '#dcdcd4', .13, 4); X.xet([(P[0][0] + P[3][0]) / 2, (P[0][1] + P[3][1]) / 2], [(P[1][0] + P[2][0]) / 2, (P[1][1] + P[2][1]) / 2], .14, '#dcdcd4', .13, 4); X.done(3); return S;
}
/** səkkizbucaqlı bazar pavilyonları */
function pavilyon(scene) {
  for (const [o, r, dam, ic8] of [[PV[0], 21.5, '#a5685a', 1], [PV[1], 21, '#6b3029', 0]]) {
    const S = new Site(scene, o[0], o[1], PI / 8), m = S.m, Q = dairev(o, r - 1.5, 16), y = Math.max(...Q.map(q => ground(...q))) + .15, lo = Math.min(...Q.map(q => ground(...q))) - .8, k = Math.cos(PI / 8), ap = (r - 1.6) * k, en = 2 * (r - 1.6) * Math.sin(PI / 8), g8 = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
    m.add(g8(r - 1.4, r - 1.4, y - lo), '#a89c8a', { y: (y + lo) / 2 }); m.add(g8(r - 1.6, r - 1.6, 4.4), '#e8dcc8', { y: y + 2.2 }); m.add(g8(r, r, .4), '#f3ece0', { y: y + 4.5 }); m.add(g8(ic8 ? 8 : 1.2, r, ic8 ? 2.6 : 3.8), dam, { y: y + 4.7 + (ic8 ? 1.3 : 1.9) });
    if (ic8) { m.add(g8(7.9, 7.9, 1.3), '#ece6d8', { y: y + 7.8 }); m.add(new THREE.SphereGeometry(7.8, 16, 6, 0, PI * 2, 0, PI / 2), '#2c3a44', { y: y + 8.4, sy: .45 }, GL); } else m.add(g8(.1, 1.3, 1), '#e6ddcf', { y: y + 9 });
    for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8, s = Math.sin(a), c = Math.cos(a); for (const p of [-.3, 0, .3]) { const w = p * en, h = p ? 2 : 2.7; m.box(p ? 3 : 3.2, h, .14, '#2b3d49', { x: s * (ap + .05) + c * w, y: y + (p ? 2.1 : 1.35), z: c * (ap + .05) - s * w, ry: a }, GL); } }
    for (let i = 0; i < 4; i++) C.addBox(o[0], o[1], ap, en / 2, S.ry + PI / 8 + i * PI / 4, y + 5); S.done();
  }
  const S = on(scene, ...cev(SR, [[1192, 660], [1212, 640]]), PV[1]); { const y = Math.max(S.h(-6, -5), S.h(6, -5)) + .1; S.m.box(11, .3, 13, '#a5685a', { x: 0, y: y + 4, z: -5 }); for (const u of [-5, 5]) for (const v of [0, -10]) S.m.cyl(.18, .18, 4.4, '#e9e0d0', { x: u, y: y + 1.8, z: v }, 10); } S.done();
}
/** açıq piştaxta sırası: dirəklər, dam, məhsul yeşikləri */
function talvar(scene, A, B, en, dam) { const S = on(scene, A, B, [(A[0] + B[0]) / 2 + 1, (A[1] + B[1]) / 2 - 3]), m = S.m, n = Math.ceil(S.L / 4), M = ['#7a2f26', '#94632b', '#45602f', '#8d7c3c', '#54323f']; for (let i = 0; i < n; i++) { const u = -S.L / 2 + (i + .5) * S.L / n, y = S.h(u, 0); if (yolda(...S.w(u, 0), 2)) continue; m.box(S.L / n + .05, .14, en, dam, { x: u, y: y + 3.1, z: 0, rx: .05 }); for (const e of [-1, 1]) { m.cyl(.06, .06, 3.3, '#7f8285', { x: u, y: y + 1.45, z: e * (en / 2 - .3) }, 8); const z = e * (en / 2 - 1.3); m.box(3.2, .85, 1, '#5f5040', { x: u, y: y + .42, z }); for (let k = 0; k < 5; k++) { const x = u + (k - 2) * .62; m.box(.56, .16, .8, '#75614a', { x, y: y + .93, z }); m.box(.48, .1, .7, M[(i * 2 + k * 3 + (e > 0 ? 1 : 0)) % 5], { x, y: y + 1.03, z }); } S.col(u, e * (en / 2 - 1.3), 3.2, 1, 1); } } S.done(); }
function serBazar(scene) {
  for (const [a, b] of HAL) { const S = on(scene, SR(...a), SR(...b), SR(1390, 545)); S.L += 2; const y = kor(S, { D: 9, fl: 1, fh: 4, wall: '#ddd3c2', roof: QARA, rh: 1.4, step: 4, ww: 2.6, wh: 2.4, up: .3, base: '#8b8378' }); void y; S.done(); }
  ev(scene, BAZ[0], 1, QARA, 0, { fh: 5.6, rh: 3, step: 4.2, ww: 2.4, wh: 2.6 }); ev(scene, BAZ[1], 1, QARA, 2, { fh: 3.8, rh: 1.6 });
}
function serTal(scene) { ev(scene, BAZ[2], 2, '#c9c5ba', 2, { rh: .5 }); talvar(scene, SR(1155, 705), SR(1275, 825), 8, QARA); talvar(scene, SR(1090, 630), SR(1165, 710), 5, QIR); }

/* ================= Culfa ================= */
/** xətt boyu qutu: relyefə oturur */
const uzun = (S, a, b, w, h, col, up, mt) => { const ya = ground(...a), yb = ground(...b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); S.m.box(Math.hypot(l, yb - ya) + .02, h, w, col, { x: (a[0] + b[0]) / 2 - S.x, y: (ya + yb) / 2 + up, z: (a[1] + b[1]) / 2 - S.z, ry: -Math.atan2(b[1] - a[1], b[0] - a[0]), rz: Math.atan2(yb - ya, l) }, mt); };
/** oyundakı baş xəttin həmin yerdəki z-i: üstündən ikinci rels keçməsin */
const esas = x => { for (const q of C.rails) for (let i = 1; i < q.length; i++) { const [a, b] = [q[i - 1], q[i]]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) { const z = lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); if (z > -5700 && z < -5350) return z; } } return 1e9; };
/* z-də azacıq əyilən xəttin istiqaməti: yaw ayrıca Site ilə verilir */ const YAW = Math.atan2(85, 1183);
function relsler(scene) {
  const Y = new Yer(scene, 3), X = new Yer(scene, 6), T = MOBILE ? 14 : 9; for (let i = 0; i < NR; i++) { for (let x = RX[0]; x < RX[3] - 1; x += T) { const e = Math.min(RX[3], x + T), a = [x, rel(i, x)], b = [e, rel(i, e)]; if (x >= RX[2] && i % 5 || Math.min(Math.abs(esas(x) - a[1]), Math.abs(esas(e) - b[1])) < 3.7) continue; Y.xet(a, b, 4.4, (x / T | 0) % 3 ? '#6d6558' : '#756c5e', .1, T); for (const o of [-.76, .76]) X.xet([a[0], a[1] + o], [b[0], b[1] + o], .16, '#8d8a86', .2, T); if (x < RX[1]) for (let s = 0; s < T; s += MOBILE ? 2.8 : 1.5) { const p = x + s, z = rel(i, p); X.xet([p, z - 1.3], [p, z + 1.3], .3, '#4d463d', .15, 3); } } } Y.done(1, 1); X.done(2, .7);
}
const VAQ = ['#5d3327', '#6b4030', '#6e2c25', '#55575a', '#7b7467', '#8d8a82', '#4a3a31', '#73412f'];
/** yük vaqonları: beş cərgə, sıra arasında boşluqlar */
const vaqonlar = (i0, i1) => scene => { const S = new Site(scene, ...CU(720, 260), YAW), m = S.m; for (let i = i0; i < i1; i++) { const r = [2, 3, 4, 5, 6][i], x0 = -34900 + [330, 262, 325, 330, 290][i] / 2.15; for (let x = x0 + 7; x < RX[1] - 8; x += 14.8) { if (R() < (MOBILE ? .4 : .1)) continue; const z = rel(r, x); if (Math.abs(esas(x) - z) < 4.4) continue; const a = x - S.x, b = z - S.z, u = a * S.c - b * S.s, v = a * S.s + b * S.c, y = ground(x, z) + .2, t = R(), c = VAQ[R() * VAQ.length | 0]; m.box(13.4, .3, 2.6, '#2b2b2c', { x: u, y: y + 1.1, z: v }); for (const e of [-4.4, 4.4]) m.box(2.6, .8, 2, '#232324', { x: u + e, y: y + .5, z: v });
      if (t < .2) { m.add(new THREE.CylinderGeometry(1.45, 1.45, 12.4, 12).rotateZ(PI / 2), t < .1 ? '#2e2f31' : '#a9a7a0', { x: u, y: y + 2.75, z: v }); m.cyl(.5, .5, .5, '#55575a', { x: u, y: y + 4.3, z: v }, 10); }
      else if (t < .55) { m.box(13.2, 2.9, 2.9, c, { x: u, y: y + 2.7, z: v }); m.add(new THREE.CylinderGeometry(1.55, 1.55, 13.3, 10, 1, false, -PI / 2, PI).rotateZ(PI / 2).rotateX(-PI / 2), '#7d7a72', { x: u, y: y + 4.1, z: v, sy: .4 }); m.box(2.4, 2.3, 3, '#3c332c', { x: u, y: y + 2.5, z: v }); }
      else { for (const e of [-1.4, 1.4]) m.box(13.2, 2.1, .12, c, { x: u, y: y + 2.3, z: v + e }); for (const e of [-6.55, 6.55]) m.box(.12, 2.1, 2.8, c, { x: u + e, y: y + 2.3, z: v }); m.box(13, .9 + R(), 2.6, ['#3a3733', '#8a7a5c', '#6d6a64'][R() * 3 | 0], { x: u, y: y + 1.7, z: v }); }
      C.addBox(x, z, 6.7, 1.45, YAW, y + 4.2); } } S.done(); };
function culfaSt(scene) {
  const [P] = C2, o = { wall: '#ead9bd', trim: '#f8f3e8', base: '#a2917c' }, S = ev(scene, P, 2, QIR, 0, { ...o, fh: 3.9, rh: 2.8, step: 3.6, wh: 2.1 }), L = S.L, m = S.m;
  for (const u of [-L / 2 + 5, 0, L / 2 - 5]) { const T = on(scene, S.w(u - 5, u ? 1.6 : 1.2), S.w(u + 5, u ? 1.6 : 1.2), S.w(u, -9)), y = kor(T, { ...o, L: 10, D: 19.4, fl: 2, fh: u ? 4.1 : 4.6, roof: QIR, rh: 3.6, step: 3.2, wh: 2.2, cl: 0, skip: (i, k, p) => i > 1 || !u && !k && Math.abs(p) < 2.5 }); if (!u) giris(T, y, 5); T.done(); } void m;
  /* platforma, meydan, elektrik dirəkləri */
  const Y = new Yer(scene, 4), q = (x, d) => [x, rel(NR - 1, x) + d], S2_ = new Site(scene, ...CU(360, 400), 0); for (let x = RX[0] + 40; x < RX[1] - 60; x += 6) { const a = q(x, 2.7), b = q(x + 6, 2.7); uzun(S2_, a, b, .3, .9, '#8f897e', .1); uzun(S2_, q(x, 8.4), q(x + 6, 8.4), .3, .9, '#8f897e', .1); Y.q(q(x, 2.6), q(x + 6, 2.6), q(x + 6, 8.4), q(x, 8.4), (x / 6 | 0) % 2 ? '#89837a' : '#847e75', .48); } Y.ort(...cev(CU, [[150, 478], [300, 470], [302, 522], [152, 532]]), '#66655f', .09, 2.6, (x, z) => yolda(x, z, .1)); Y.ort(...cev(CU, [[285, 470], [443, 460], [446, 484], [288, 494]]), damal, .1, 2, (x, z) => yolda(x, z, .1)); Y.done(2);
  for (let x = RX[0] + 20, k = 0; x < RX[1]; x += 45, k++) for (const r of k % 2 ? [1.5, 6.5] : [-.6, 8.5]) { const z = lerp(rel(0, x), rel(9, x), r / 9), y = ground(x, z); S2_.m.cyl(.13, .2, 9.4, '#8b8d8d', { x: x - S2_.x, y: y + 4.4, z: z - S2_.z }, 8); S2_.m.box(.12, .12, 5, '#7b7d7d', { x: x - S2_.x, y: y + 8.3, z: z - S2_.z }); C.addBox(x, z, .2, .2, 0, y + 9); }
  for (const a of [[160, 540], [225, 470], [310, 505], [430, 495]]) isiq(S2_, ...CU(...a)); S2_.done(); const w = cev(CU, [[185, 500], [200, 499], [240, 497]]).filter(a => !dolu(...a, 1.5)).map(a => [...a, 0]); lot(scene, fl('klassik'), w);
}
function culfaPark(scene) {
  const G = new Yer(scene, 2), Y = new Yer(scene, 5), S = new Site(scene, ...CU(381, 640), 0), yol = (x, z) => yolda(x, z, .2); G.pol(CP, '#4d5a34', .05, 2.6, yol); G.done(1, 1); const K = [[[376, 500], [386, 772], 2.6], [[338, 575], [428, 570], 2.2], [[338, 660], [430, 655], 2.2], [[340, 740], [432, 735], 2.2]].map(([a, b, w]) => [CU(...a), CU(...b), w]); for (const [a, b, w] of K) Y.xet(a, b, w, damal, .12, 1.7); for (let i = 0; i < CP.length; i++) Y.ort(...dord(CP[i], CP[(i + 1) % CP.length], CU(381, 640), 1.5), CIG, .1, 1.5, yol); const o = CU(381, 655); Y.q([o[0], o[1] - 6], [o[0] + 6, o[1]], [o[0], o[1] + 6], [o[0] - 6, o[1]], DAS2, .15); halqa(Y, o, 0, 2.2, '#8a7d6a', .17, 16); Y.done(2);
  bagla(S, CP, 60, [yaxin(K, 2.4), (x, z) => Math.hypot(x - o[0], z - o[1]) < 8]); for (const a of [[368, 560], [394, 610], [370, 690], [396, 750]]) { const w = CU(...a); isiq(S, ...w); } for (const [a, b, t] of [[366, 600, PI / 2], [396, 640, -PI / 2], [368, 720, PI / 2], [398, 700, -PI / 2]]) { const w = CU(a, b); bench(S, w[0] - S.x, w[1] - S.z, t); } S.done();
}
const culfaEv = (a, b) => scene => { for (const q of C1.slice(a, b)) ev(scene, ...q); };
function culfaMey(scene) { const Y = new Yer(scene, 4), S = new Site(scene, ...CU(1055, 660), 0), P = cev(CU, [[1003, 594], [1108, 588], [1112, 730], [1007, 736]]), O = [CU(1024, 710), CU(1083, 706)]; Y.ort(...P, OT, .05, 2.5, (x, z) => yolda(x, z)); Y.done(1, 1); const Z = new Yer(scene, 7); for (let i = 0; i < 4; i++) Z.ort(...dord(P[i], P[(i + 1) % 4], CU(1055, 660), 1.7), damal, .11, 1.7, (x, z) => yolda(x, z)); for (const [a, b] of [[[1050, 592], [1024, 655]], [[1050, 592], [1080, 652]], [[1018, 655], [1090, 651]], [[1054, 655], [1056, 730]]]) Z.xet(CU(...a), CU(...b), 1.8, DAS2, .13, 1.8); for (const o of O) { halqa(Z, o, 4.4, 7.6, i => i % 2 ? DAS : DAS2, .15, 26); for (const [x, z] of dairev(o, 3.6, 12)) bush(S, x - S.x, z - S.z, .5); } Z.done(2); for (const a of [[1050, 625], [1012, 640], [1100, 640]]) isiq(S, ...CU(...a)); bagla(S, P, 16, [(x, z) => O.some(o => Math.hypot(o[0] - x, o[1] - z) < 9)]); S.done(); }

/* ================= Sədərək ================= */
function sedMek(scene) {
  for (let i = 0; i < 3; i++) ev(scene, D2[i], 3, CEH, i ? 2 : 0, i ? { qapisiz: 1, cl: 0, skip: j => j === 0 || j === 1 && i > 3 } : { ad: 'Sədərək kənd tam orta məktəbi' }); const Y = new Yer(scene, 4), S = new Site(scene, ...SD(625, 912), 0), yol = (x, z) => yolda(x, z, .2); Y.ort(...DH, (i, j) => (i + j) % 2 ? '#8b8578' : '#857f72', .08, 2, yol); for (let i = 0; i < 4; i++) Y.xet(DH[i], DH[(i + 1) % 4], .4, '#756f64', .12, 3); halqa(Y, SD(625, 912), 0, 8, i => i % 2 ? DAS : '#b98d80', .13, 24); Y.done(2); for (const a of [[560, 900], [735, 870]]) isiq(S, ...SD(...a)); S.done();
}
function sedPark(scene) {
  ev(scene, D1[0], 2, QARA, 0); ev(scene, D1[1], 1, QIR, 0); const G = new Yer(scene, 2), Y = new Yer(scene, 5), S = new Site(scene, ...SD(255, 900), 0), yol = (x, z) => yolda(x, z, .2); G.ort(...DP, OT, .05, 2.6, yol); G.done(1, 1); for (let i = 0; i < 4; i++) Y.xet(DP[i], DP[(i + 1) % 4], .35, '#8b8578', .1, 3); const K = [[[305, 800], [345, 955]], [[165, 860], [310, 800]], [[195, 985], [350, 945]], [[165, 850], [200, 985]]].map(q => cev(SD, q)); for (const [a, b] of K) Y.xet(a, b, 2.6, damal, .12, 1.8); Y.ort(...cev(SD, [[290, 862], [322, 853], [343, 925], [311, 934]]), damal, .13, 1.8); Y.done(2); bagla(S, DP, 34, [yaxin(K, 2.2), (x, z) => ic(cev(SD, [[282, 850], [330, 840], [352, 935], [300, 945]]), x, z)]); for (const a of [[318, 840], [348, 940], [185, 855], [215, 985]]) isiq(S, ...SD(...a)); S.done();
}

/* ================= Batabatın üzən adaları: suyun üstündə otlu torpaq, kənarında qamış ================= */
const ADA = [[[100, 600], [125, 555], [205, 510], [260, 486], [305, 500], [375, 508], [410, 540], [432, 568], [447, 590], [430, 635], [415, 660], [375, 690], [357, 730], [364, 770], [335, 810], [270, 818], [200, 805], [110, 775], [104, 740], [107, 690], [92, 645]], [[1000, 1040], [1010, 990], [1020, 935], [1060, 895], [1130, 882], [1240, 877], [1280, 920], [1290, 945], [1200, 980], [1130, 1080], [1040, 1170], [1015, 1165], [1030, 1085]], [[105, 400], [205, 370], [165, 430], [120, 465]], [[75, 430], [105, 470], [90, 520]], [[45, 560], [85, 530], [75, 600]], [[585, 110], [640, 90], [625, 130]]].map(P => cev(BT, P));
export function adalar(scene, AD = ADA, G = [-20750, -70100], KP = BT(1115, 660)) {
  const l = W.lakeAt(...G); if (!l) return; const su = l.y - .6, Y = new Yer(scene, 0), S = new Site(scene, ...orta(AD[0]), 0), m = S.m, RN = ['#6a6238', '#5b5f33', '#746a40', '#4f5a30', '#655c36'], h = (x, z) => Math.sin(x * .31) * .09 + Math.cos(z * .27 + x * .1) * .09;
  AD.forEach((P, a) => {
    const o = orta(P), H = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 7)); for (let k = 0; k < n; k++) H.push([lerp(p[0], q[0], k / n) + Math.sin(i * 7 + k * 3) * .8, lerp(p[1], q[1], k / n) + Math.cos(i * 5 + k * 4) * .8]); }
    const K = a < 2 ? 14 : 3, N = H.length, v = (i, k) => { const p = H[i % N], t = k / K, x = lerp(o[0], p[0], t), z = lerp(o[1], p[1], t); return [x, z, su + (k === K ? .16 : .42 + h(x, z))]; };
    for (let k = 0; k < K; k++) for (let i = 0; i < N; i++) Y.q(v(i, k), v(i + 1, k), v(i + 1, k + 1), v(i, k + 1), k === K - 1 ? '#4a4a2a' : RN[Math.floor(C.clamp(2.5 + 1.5 * Math.sin(v(i, k)[0] * .13 + 2 * Math.sin(v(i, k)[1] * .09)) + 1.4 * Math.sin(v(i, k)[1] * .21 + v(i, k)[0] * .05), 0, 4.99))], 0);
    for (let i = 0; i < N; i++) { const p = v(i, K), q = v(i + 1, K); m.box(Math.hypot(q[0] - p[0], q[1] - p[1]) + .4, .7, .5, '#3d3a24', { x: (p[0] + q[0]) / 2 - S.x, y: su - .22, z: (p[1] + q[1]) / 2 - S.z, ry: -Math.atan2(q[1] - p[1], q[0] - p[0]) }); }
    for (let i = 0; i < N * (MOBILE ? 2 : 5); i++) { const t = R() < .7 ? .93 + R() * .06 : R(), p = H[R() * N | 0], x = lerp(o[0], p[0], t), z = lerp(o[1], p[1], t); m.cyl(.05, .09 + R() * .07, .5 + R() * .7, ['#6f7a3c', '#7f7a45', '#59692f'][R() * 3 | 0], { x: x - S.x, y: su + .55, z: z - S.z, rz: (R() - .5) * .3 }, 5); }
  }); Y.done(1, 1);
  /* sahildə taxta körpücük */ if (KP) { const p = KP, x = p[0] - S.x, z = p[1] - S.z; if (W.lakeAt(...p)) { m.box(12, .14, 1.8, '#7b6246', { x, y: su + .55, z }); for (const e of [-5, 0, 5]) for (const f of [-.75, .75]) m.cyl(.1, .1, 3, '#5a4632', { x: x + e, y: su - .8, z: z + f }, 8); } } S.done();
}

YERLER.push({ x: -90150, z: -71960, r: 110, f: serPark }, { x: -90170, z: -71830, r: 90, f: serBir(0, 4) }, { x: -90110, z: -72030, r: 90, f: serBir(4, 8) }, { x: -89910, z: -71935, r: 70, f: serBir(8, 14) }, { x: -90290, z: -71850, r: 90, f: serBir(14, 22) }, { x: -90020, z: -71960, r: 60, f: serMek }, { x: -89850, z: -71850, r: 70, f: pavilyon }, { x: -89775, z: -71910, r: 60, f: serBazar }, { x: -89870, z: -71930, r: 70, f: serTal },
  { x: -34620, z: -5500, r: 300, f: relsler }, { x: -34620, z: -5500, r: 300, f: vaqonlar(0, 2) }, { x: -34620, z: -5500, r: 300, f: vaqonlar(2, 5) }, { x: -34730, z: -5410, r: 70, f: culfaSt }, { x: -34722, z: -5320, r: 70, f: culfaPark }, { x: -34550, z: -5290, r: 90, f: culfaEv(0, 5) }, { x: -34600, z: -5220, r: 90, f: culfaEv(5, 11) }, { x: -34410, z: -5310, r: 40, f: culfaMey },
  { x: -98800, z: -88755, r: 70, f: sedMek }, { x: -98970, z: -88790, r: 70, f: sedPark }, { x: -20800, z: -70020, r: 260, f: s => adalar(s) });
AT.serur = ['Şərur mərkəzi', 'Sharur centre', ...SR(700, 575), .75, 40]; AT.culfa = ['Culfa stansiyası', 'Julfa railway station', ...CU(340, 510), .3, 45]; AT.sederek = ['Sədərək mərkəzi', 'Sadarak centre', ...SD(620, 1075), 0, 45]; AT.batabat = ['Batabat, üzən ada', 'Batabat, floating island', ...BT(1115, 690), .9, 60];

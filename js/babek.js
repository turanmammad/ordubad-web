// Babək qalası, Biləv körpüsünün qalığı və yanındakı iki başlı qaya. Qalanın qayası: forması Naxçıvan Televiziyasının filmindən, yeri, sərhədi və hündürlüyü peykdən (kölgə) və relyefdən. Üstündəki divar, otaq, dairəvi bina və qaya hovuzu yazılı təsvirdəndir, planı təxminidir. Körpünün görünüşü fotodan, yeri peykdən; iki başlı qayanın hündürlüyü kölgəsindən təxmin edilib
import * as THREE from 'three';
import * as C from './core.js';
import * as W from './world.js';
import * as DR from './dere.js';
import { Site } from './city.js';
import { Yer } from './krug.js';
import { Das } from './xaraba.js';
import { qayaMat, qirish } from './tebiet.js';
import { zona, nov, horgu, xett, uzaq } from './tebiet2.js';
const { ground, lerp, clamp, smooth, MOBILE } = C, PI = Math.PI, TAU = PI * 2;
const R = (s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296))(8161), ara = (a, b) => lerp(a, b, R()), renk = L => L.map(c => new THREE.Color(c));
/* ================= yerlər ================= */
const Q = new Site(null, -17792, -18076, 0), RIM = [[-17852, -18128], [-17843, -18139], [-17828, -18147], [-17812, -18160], [-17798, -18167], [-17782, -18175], [-17766, -18179], [-17757, -18168], [-17751, -18148], [-17743, -18122], [-17735, -18096], [-17731, -18072], [-17738, -18056], [-17757, -18049], [-17775, -18051], [-17793, -18047], [-17812, -18044], [-17830, -18047], [-17840, -18060], [-17846, -18082], [-17849, -18106]];
const ETEK = (x, z) => { const s = smooth(-18125, -18050, z); return lerp(lerp(1243, 1249, smooth(-17850, -17750, x)), lerp(1262, 1274, smooth(-17850, -17790, x)), s); }; /* qayanın dibi */
/* üstü: şimal-qərbdə zirvə, şərqdə alçaq çiyin, cənubda az maili meydança */
const UST = (x, z) => 1290 + 7 * smooth(-18046, -18096, z) + 24 * smooth(-18092, -18142, z + .25 * (x + 17825)) * (1 - .62 * smooth(-17806, -17776, x)) * (1 - .3 * smooth(-17838, -17854, x)) + .35 * Math.sin(x * .31) * Math.cos(z * .27);
const HV = { u: 34, v: -8 }, GIR = [-17790, -17990], CIG = [[-17440, -18370], [-17500, -18340], [-17560, -18338], [-17582, -18310], [-17600, -18250], [-17618, -18200], [-17602, -18140], [-17618, -18070], [-17612, -18030], [-17632, -17980], [-17680, -17952], [-17740, -17960], GIR, [-17797, -18018], [-17794, -18050], [-17796, -18076]];
const YOL = [[-16835, -18752], [-16866, -18735], [-16878, -18703], [-16878, -18650], [-16905, -18624], [-16951, -18597], [-16998, -18576], [-17035, -18559], [-17063, -18513], [-17091, -18480], [-17137, -18462], [-17184, -18457], [-17212, -18448], [-17230, -18410], [-17277, -18387], [-17323, -18369], [-17379, -18362], [-17444, -18371]];
export const CAY = [[-16500, -18918], [-16530, -18880], [-16551, -18840], [-16562, -18802], [-16565, -18776], [-16564, -18750], [-16562, -18722]], CZ = { x: -16650, z: -18900, s: 200 }, CB = [[-16486, -18922], ...CAY, [-16573, -18697]];
const K = { x: -16545.6, z: -18794.2, a: .437 }, yataq = k => lerp(1146.2, 1139.4, clamp(k / 8, 0, 1)), KY = yataq(xett(CB, -16560, -18794)[1]) + .9;
const SU = { x: -16586, z: -19050 }, IN = nov(CB, 7).filter(a => a.x > CZ.x + 3 && a.x < CZ.x + CZ.s - 3 && a.z > CZ.z + 3 && a.z < CZ.z + CZ.s - 3);
export const YERLER = [{ x: Q.x, z: Q.z - 30, r: 130, f: qala }, { x: K.x, z: K.z, r: 50, f: korpu }, { x: SU.x, z: SU.z, r: 60, f: sutun }], AT = { babek: ['Babək qalası', 'Babek Castle', ...Q.w(-4, 4), 0, 18], bkorpu: ['Biləv körpüsünün qalığı', 'Bilav bridge ruins', -16541, -18779, .2, 18] };
/** körpü qalığının altı: sal qayanın üstü */
export const kyer = (x, z, h) => { const u = (x - K.x) * Math.cos(K.a) - (z - K.z) * Math.sin(K.a), v = (x - K.x) * Math.sin(K.a) + (z - K.z) * Math.cos(K.a); return lerp(Math.min(h, KY + .25 * Math.max(0, u)), h, smooth(4, 13, Math.hypot(Math.max(0, Math.abs(u) - 11), v))); };
export function yollar() {
  /* torpaq yol əsas yolun öz təpəsindən ayrılır */
  let n = null, e = 60; for (const r of C.roads) if (r.k === 'U') for (const q of r.p) { const d = Math.hypot(q[0] + 16829, q[1] + 18699); if (d < e) { e = d; n = q; } }
  const P = YOL.map(q => [...q]); if (n) P.splice(0, 2, [...n], [-16852, -18716]); C.roads.push({ k: 'V', name: '', w: 3.4, dirt: 1, sk: 0, p: P }, { k: 'F', name: '', w: 1.3, dirt: 1, sk: 0, p: CIG.map(q => [...q]) });
  /* qaya: üstü meydança, dörd tərəfi sıldırım, cənubdan ensiz cığır */
  const ramp = CIG.slice(12), g0 = ground(...GIR), ry = ramp.map(([x, z]) => lerp(g0, UST(...ramp[3]), Math.min(1, (GIR[1] - z) / 78)));
  zona('z20', 20, -17950, -18250, 300 / 128, (x, z, h) => { const d = uzaq(RIM, x, z), t = UST(x, z); let y = t - 1.4 * (1 - smooth(1.6, 3.4, Math.hypot((x - Q.x - HV.u) * .8, z - Q.z - HV.v))); if (d) { const e = ETEK(x, z); y = lerp(t, lerp(Math.min(e, t - 4), h, smooth(9, 78, d)), smooth(.2, 4.5, d)); }
    const [p, k] = xett(ramp, x, z), i = Math.min(k | 0, ramp.length - 2); const en = 20; return p < en + 1 ? lerp(lerp(ry[i], ry[i + 1], k - i), y, smooth(1.3, en, p)) : y; }, 'bil');
  const w = C.waters.find(w => w.some(q => Math.abs(q[0] + 16486) < 2 && Math.abs(q[1] + 18922) < 2)); if (w) { const i = w.findIndex(q => Math.abs(q[0] + 16486) < 2 && Math.abs(q[1] + 18922) < 2), t = Math.abs((w[i + 1]?.[0] ?? 0) + 16573) < 2; w.splice(t ? i + 1 : i, 0, ...(t ? CAY : [...CAY].reverse())); }
  W.agacsiz.push([Q.x, Q.z - 34, 95], [K.x, K.z, 15], [SU.x, SU.z, 24]); for (let i = 0; i < IN.length; i += 3) W.agacsiz.push([IN[i].x, IN[i].z, 7]);
}
/* qaya rəngi: qırmızımtıl qonur laylar, çatlarda tünd */
const c0 = new THREE.Color(), c1 = new THREE.Color(), reng = (x, y, z, r, L) => { c0.set('#8a705c').lerp(c1.set('#a08a72'), smooth(.3, .9, .5 + .5 * Math.sin(y * .42 + x * .05 + z * .04))).lerp(c1.set('#6f5c50'), .6 * smooth(.2, .8, Math.sin(x * .09 - z * .13 + 1))).multiplyScalar(lerp(.52, 1.1, clamp(r / 2.6, 0, 1))); L.push(c0.r, c0.g, c0.b); };
function mes(s, P, Kk, I, x0, z0) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(Kk, 3)); g.setIndex(I); g.computeVertexNormals(); const M = new THREE.Mesh(g, qayaMat); M.position.set(x0, 0, z0); M.castShadow = !MOBILE; M.receiveShadow = true; s.add(M); }

/* ================= Babək qalası ================= */
const qab = v => 1 - Math.abs(Math.sin(v)), rng = (x, y, z, r, f, L) => { /* f: işıqlı qərb üzündə açıq, şimalda boz-qonur; üst zolaqda qırmızımtıl şibyə */
  c0.set('#77685c').lerp(c1.set('#978673'), f * smooth(.25, .9, .5 + .5 * Math.sin(x * .17 + z * .21 + y * .03))).lerp(c1.set('#80675a'), .34 * smooth(.35, .95, .5 + .5 * Math.sin(x * .23 - z * .19 + Math.sin(y * .16) * 2)) * (.35 + .65 * smooth(1272, 1300, y))).lerp(c1.set('#b5a58f'), .4 * f * smooth(.8, 1, Math.sin(x * .41 + z * .37 + Math.sin(y * .05)))).multiplyScalar(lerp(.42, 1.12, clamp(r, 0, 1))); L.push(c0.r, c0.g, c0.b); };
/* çat-çat sıldırım: iri dirəklər, müxtəlif enli sütunlar (hərəsinin öz çıxıntısı, üstü və pillələri), arada çat */
const ksr = (i, j = 0) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ 9157; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const kuy = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = smooth(0, 1, x - i), g = smooth(0, 1, y - j); return lerp(lerp(ksr(i, j), ksr(i + 1, j), f), lerp(ksr(i, j + 1), ksr(i + 1, j + 1), f), g); };
const fbm = (x, y) => kuy(x, y) * .55 + kuy(x * 2.1 + 7, y * 2.1) * .3 + kuy(x * 4.3, y * 4.3 + 3) * .15;
const sutunlar = (L, en, tx) => { const a = [0]; for (let i = 0; a[a.length - 1] < L; i++) a.push(a[a.length - 1] + en * (.55 + 1.1 * ksr(i, tx))); const k = L / a[a.length - 1]; return a.map(v => v * k); };
function qala(s) {
  const P = [], Kk = [], I = [], q = MOBILE ? 2.2 : .7, x0 = -17794, z0 = -18112, ek = new THREE.CatmullRomCurve3(RIM.map(p => new THREE.Vector3(p[0], 0, p[1])), true, 'centripetal'), LN = ek.getLength(), n = Math.round(LN / q), m = Math.round(62 / q), YOLU = CIG.slice(12), ac = [], S1 = sutunlar(LN, 6.5, 1), S2 = sutunlar(LN, 3.6, 2);
  const xana = (S, l) => { l = (l % LN + LN) % LN; let a = 0, b = S.length - 1; while (b - a > 1) { const c = a + b >> 1; S[c] <= l ? a = c : b = c; } return [a, Math.min(l - S[a], S[b] - l), S[b] - S[a]]; };
  for (let i = 0; i <= n; i++) { const t0 = i % n / n, l = t0 * LN, p = ek.getPointAt(t0), t = ek.getTangentAt(t0), nx = t.z, nz = -t.x, e = C.inPoly(RIM, p.x + nx * 2, p.z + nz * 2) ? -1 : 1, X = nx * e, Z = nz * e, f = smooth(-.2, .9, -X * .8 + Z * .6), cg = xett(YOLU, p.x, p.z)[0], yx = 1 - smooth(9, 17, cg); ac.push(cg < 9);
    const yt0 = UST(p.x, p.z), yt = lerp(yt0, Math.min(yt0, ground(p.x, p.z) - .5), yx), yb = Math.min(ETEK(p.x, p.z), ground(p.x + X * 11, p.z + Z * 11), yt - 4) - 3, boy = Math.min(1, (yt - yb) / 54), dov = (k, v) => lerp(kuy(k + 50, v), kuy(k - LN + 50, v), smooth(LN - 12, LN, l)); /* dövrənin ucları birləşir */
    for (let j = -3; j <= m; j++) { const k = Math.max(j, 0) / m, y = lerp(yt, yb, k), ly = l + 1.6 * (kuy(y * .07, 3) - .5) + .9 * (fbm(y * .3, l * .05) - .5);
      const [a, da, wa] = xana(S1, ly), [b, db, wb] = xana(S2, ly + .5 * Math.sin(y * .21)), iri = dov(l / 15, y * .034) * .7 + dov(l / 6.5 + 31, y * .03) * .3, h1 = ksr(a, 11), h2 = ksr(b, 12);
      /* hər sütun öz hündürlüyündə qırılır: qırıqdan yuxarıda geri çəkilir */
      const q1 = lerp(yb, yt, .25 + .7 * ksr(a, 13)), q2 = lerp(yb, yt, .1 + .85 * ksr(b, 14)), pl = -1.5 * ksr(a, 15) * smooth(q1 - .4, q1 + .4, y) - .7 * smooth(q2 - .3, q2 + .3, y), cat1 = 1 - smooth(0, Math.min(1.1, wa * .3), da), cat2 = 1 - smooth(0, Math.min(.45, wb * .3), db), xir = fbm(l * .45, y * .34);
      const gir = clamp(iri * 1.5 - .1, 0, 1) * .5 + .28 * h1 + .22 * xir, rf = 4.2 * boy * smooth(.5, .57, k + .14 * (kuy(l * .06, 9) - .5)), ust = smooth(-.02, .09, k), g = boy * ust * (1 - .85 * yx);
      let o = 3 + 5.5 * k * k * boy + rf + (14 * (iri - .5) + 2.2 * (h1 - .5) + 1.1 * (h2 - .5) + pl - 1.5 * cat1 - .4 * cat2 + 2.6 * (xir - .5)) * g, Y = y - 5.5 * h1 * h1 * (1 - smooth(0, .09, k)) * (1 - yx);
      if (j < 0) { o = [-2.6, -.8, 1.1][j + 3]; Y = Math.min(UST(p.x + X * o, p.z + Z * o), yt + .3 * (1 - yx)) + [-.5, .1, -1.1 * h1 * (1 - yx)][j + 3]; } else o = Math.max(o, 1.6); o = lerp(o, -3.5, yx * yx); /* cığırın yanında qaya yerə girir */
      P.push(p.x + X * o - x0, Y, p.z + Z * o - z0); rng(p.x, Y, p.z, .42 + gir * .75 - .27 * cat1 - .07 * cat2 * (1 - cat1) + .1 * h2, f, Kk); } }
  const N = m + 4; for (let i = 0; i < n; i++) if (!ac[i] && !ac[i + 1]) for (let j = 0; j < N - 1; j++) { const a = i * N + j, b = a + 1, c = a + N, d = c + 1; I.push(a, c, b, b, c, d); } yon(P, I); mes(s, P, Kk, I, x0, z0);
  /* dibinə girməmək üçün */ for (let i = 0; i < n; i += Math.max(1, Math.round(6 / q))) { if (ac[i] || ac[Math.min(n, i + 3)] || ac[Math.max(0, i - 3)]) continue; const a = i * N + 3 + Math.round(m * .8); C.addBox(P[a * 3] + x0, P[a * 3 + 2] + z0, 4, 4, 0, ETEK(P[a * 3] + x0, P[a * 3 + 2] + z0) + 9); }
  /* şərqdə alçaq çıxıntı və tək dik daş, cənub və qərbdə dağınıq qayalar: yerləri peykdəki kölgələrdən */
  kutle(s, [[-17738, -18171, 11, 8, 30], [-17726, -18166, 7, 6, 21], [-17728, -18172, 2.6, 2.4, 33], [-17812, -18030, 7, 5, 9], [-17786, -18016, 5, 6, 10], [-17877, -18069, 4, 3.5, 8], [-17735, -18034, 9, 6, 9], [-17722, -18020, 6, 5, 7], [-17748, -18016, 5, 4, 7]].filter(k => xett(YOLU, k[0], k[1])[0] > k[2] + 2));
  const D = new Das(), w = (u, v) => Q.w(u, v), dv = (a, b, h, en) => D.divar(w(...a), w(...b), h, en), h = () => [ara(.5, 1), ara(.5, 1)];
  /* kənar divarı: qismən yonulmuş daş, 0,8–1 m qalıb, yer-yer uçub, cənubda giriş */
  const O = [[-54, -30], [-51, -6], [-45, 14], [-36, 25], [-20, 28.5], [-5, 26.5], [1, 26], [17, 22], [34, 24], [50, 18], [57, 4], [53, -20]]; for (let i = 0; i < O.length - 1; i++) { if (i === 5) continue; /* giriş */ const a = O[i], b = O[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(l / 6)); for (let k = 0; k < m; k++) { if (R() < .2) { const [x, z] = w(lerp(a[0], b[0], (k + .5) / m), lerp(a[1], b[1], (k + .5) / m)); D.sep(x, z, 2.2, 14, .2, .6); continue; } const f = t => [lerp(a[0], b[0], t / m), lerp(a[1], b[1], t / m)]; dv(f(k), f(k + 1), [ara(.7, 1.05), ara(.7, 1.05)], .95); } }
  /* divara bitişik dördkünc otaqlar */
  for (const [u, v, a, b] of [[-35, 25, 6, -5], [-28.5, 26.5, 6, -5], [-21, 27.5, 6.4, -5.4], [-14, 27, 5.6, -5], [8, 23.5, 5.6, -4.8], [14.5, 22, 5.4, -4.8], [24, 22.5, 6, -5]]) { dv([u, v], [u, v + b], h()); dv([u + a, v], [u + a, v + b], h()); dv([u, v + b], [u + a * .38, v + b], h()); dv([u + a * .66, v + b], [u + a, v + b], h()); D.sep(...w(u + a / 2, v + b / 2), 2, 9, .15, .4); }
  /* dairəvi bina */
  { const r = 3.5, u = -20, v = 8, n = 14; for (let i = 0; i < n; i++) { if (i === 9) continue; const p = t => [u + Math.cos(t / n * TAU) * r, v + Math.sin(t / n * TAU) * r]; dv(p(i), p(i + 1), h(), .7); } D.sep(...w(u, v), 2.4, 16, .15, .45); }
  /* qayada yonulmuş hovuz: bir divarı hörgüdür, qalan üç tərəf qaya */
  { const { u, v } = HV, y = UST(...w(u, v)) - 1.35, S = new Site(s, Q.x, Q.z, Q.ry), KA = renk(['#8d7462', '#9a8069', '#7b6657']); S.m.box(4.4, .1, 3.2, '#4d5f58', { x: u, y: y + .55, z: v }, [.15, .1, 0, 0]); S.done(); dv([u - 2.5, v - 1.9], [u + 2.5, v - 1.9], [1.5, 1.5], .5);
    for (const [a, b, c, d] of [[u - 2.5, v + 1.9, u + 2.5, v + 1.9], [u - 2.5, v - 1.9, u - 2.5, v + 1.9], [u + 2.5, v - 1.9, u + 2.5, v + 1.9]]) for (let i = 0; i < 6; i++) { const t = (i + .5) / 6, [x, z] = w(lerp(a, c, t), lerp(b, d, t)); D.qoy(x, y + .75, z, ara(.9, 1.2), 1.75, ara(.8, 1.1), Q.ry + (a === c ? PI / 2 : 0), KA[i % 3]); } }
  /* ətək: uçub düşmüş daşlar */ const QR = renk(['#8d5f48', '#a3785c', '#7a6253', '#96705a']); for (const [x, z, r, k, b] of [[-17880, -18120, 24, 90, 1.5], [-17870, -18070, 22, 80, 1.8], [-17820, -18195, 24, 70, 1.3], [-17770, -18205, 20, 50, 1.2], [-17712, -18110, 22, 70, 1.5], [-17760, -18025, 24, 90, 1.7], [-17690, -18040, 28, 80, 1.8]]) D.sep(x, z, r, k, .25, b, QR);
  D.sep(Q.x, Q.z, 34, 150, .15, .6); D.bitir(s);
}

/* ================= Biləv körpüsü: +u şərq, +v cənub ================= */
const AR = 3.3, AH = 2.7, KK = (AR * AR - AH * AH) / 2 / AH, KR = AH + KK, EN = 1.65, AU = 3.6, yay = KY + .5;
const tag = (u, y, r = 0) => y < yay ? Math.abs(u - AU) < AR + r : Math.hypot(u - AU, y - yay + KK) < KR + r, tag2 = (u, y) => Math.hypot(u + 12.6, y - yay + .4) < 3.5;
function korpu(s) {
  const S = new Site(s, K.x, K.z, K.a), m = S.m, D = new Das(), UP = [[-11.4, 2.6], [-10.6, 3.9], [-8, 4.7], [-4, 4.75], [-1, 4.3], [3.5, 3.95], [7.4, 3], [9, 2.1], [11, .9]], us = u => { let i = 1; while (i < UP.length - 1 && u > UP[i][0]) i++; const [a, b] = UP[i - 1], [c, d] = UP[i]; return KY + lerp(b, d, clamp((u - a) / (c - a), 0, 1)) + .16 * Math.sin(u * 2.1) + .1 * Math.sin(u * 5.3); };
  const pal = renk(['#8f7a66', '#a08a73', '#7f6c5b', '#b09a80', '#96785f', '#a4917b', '#857464']), ic = renk(['#a9957b', '#b8a183', '#94806a']), alt = KY - 1.2;
  /* içlik: əhəngli çay daşı dolğu */ for (let u = -11; u < 11; u += .5) { let y0 = alt; if (Math.abs(u + .25 - AU) < AR) y0 = yay - KK + Math.sqrt(Math.max(0, KR * KR - (u + .25 - AU) ** 2)) + .1; if (Math.hypot(u + .25 + 12.6, 0) < 3.5) y0 = yay - .4 + Math.sqrt(Math.max(0, 3.5 ** 2 - (u + .25 + 12.6) ** 2)) + .1; const y1 = us(u + .25) - .15; if (y1 > y0) m.box(.52, y1 - y0, EN * 2 - .25, '#85735f', { x: u + .25, y: (y0 + y1) / 2, z: 0 }); }
  for (const e of [1, -1]) { const T = { ry: S.ry, w: (q, d) => S.w(q * e, e * EN + d * e) }; horgu(D, T, -11.4, 11.4, KY - .8, KY + 5, .36, .55, pal, (q, y) => { const u = q * e; return u > -11.3 && u < 11 && y < us(u) - .05 - (Math.sin(u * 3.7 + e) > .8 ? .5 : 0) && !tag(u, y, .42) && !tag2(u, y); });
    /* tağın yonulmuş daşları */ const tm = Math.asin(AR / KR) , n = Math.round(KR * tm * 2 / .4); for (let i = 0; i < n; i++) { const t = lerp(-tm, tm, (i + .5) / n), u = AU + (KR + .2) * Math.sin(t), y = yay - KK + (KR + .2) * Math.cos(t), [x, z] = S.w(u, e * (EN + .02)); D.qoy(x, y, z, KR * tm * 2 / n * 1.02, .46, .3, S.ry, ic[R() * 3 | 0], 0, -t); } }
  /* tağın altı */ { const tm = Math.asin(AR / KR), n = Math.round(KR * tm * 2 / .45), nv = MOBILE ? 4 : 7; for (let i = 0; i < n; i++) for (let j = 0; j < nv; j++) { const t = lerp(-tm, tm, (i + .5) / n), [x, z] = S.w(AU + KR * Math.sin(t), ((j + .5) / nv * 2 - 1) * (EN - .1)); D.qoy(x, yay - KK + KR * Math.cos(t), z, KR * tm * 2 / n * 1.02, .2, (EN * 2 - .2) / nv * 1.02, S.ry, pal[R() * 7 | 0], 0, -t); } }
  /* üstü: dağınıq dolğu və ot */ for (let u = -11; u < 10.8; u += .55) for (let v = -1.4; v <= 1.4; v += .55) { const [x, z] = S.w(u + ara(-.15, .15), v); D.qoy(x, us(u) - .08 + ara(-.08, .1), z, ara(.4, .8), ara(.2, .4), ara(.4, .7), R() * TAU, ic[R() * 3 | 0], ara(-.15, .15), ara(-.15, .15)); }
  { const g = new THREE.PlaneGeometry(.05, 1).translate(0, .5, 0), n = MOBILE ? 260 : 800, M = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), n), o = new THREE.Object3D(), c = new THREE.Color(), OT = ['#b9a563', '#a8994f', '#c9b67a', '#7f9440', '#93a04a']; M.position.set(S.x, 0, S.z); for (let i = 0; i < n; i++) { const qa = i % 5 === 0, u = qa ? AU + ara(-3, 3) : ara(-9.5, 6.5), v = qa ? ara(-3.6, -1.9) : ara(-1.5, 1.2), [x, z] = S.w(u, v); o.position.set(x - S.x, qa ? ground(x, z) : us(u) - .05, z - S.z); o.rotation.set(ara(-.25, .25), R() * TAU, ara(-.25, .25)); o.scale.set(1, qa ? ara(.9, 1.7) : ara(.35, .95), 1); o.updateMatrix(); M.setMatrixAt(i, o.matrix); M.setColorAt(i, c.set(qa ? OT[3 + i % 2] : OT[i % 3])); } M.computeBoundingSphere(); s.add(M); }
  /* cənub üzdə yarımdairəvi uçuq dayaq */ for (let y = -.6; y < 2.5; y += .32) for (let i = 0; i < 13; i++) { const t = (i + .5) / 13 * PI, r = 2.5 - Math.max(0, y - 1.2) * .5, [x, z] = S.w(-5.6 + Math.cos(t) * r, EN + Math.sin(t) * r * .75); D.qoy(x, KY + y + .16, z, .66, .34, .6, S.ry - t + PI / 2, ic[R() * 3 | 0]); } m.cyl(1.9, 2.2, 3, '#85735f', { x: -5.6, y: KY + .8, z: EN }, 16);
  S.col(-7.2, 0, 8.2, 3.3, 5); S.col(9, 0, 3.8, 3.3, 3); S.col(-5.6, 2.4, 4.4, 2, 3);
  for (const [u, v, r, n] of [[8, 3, 3, 26], [-10, 2.5, 3, 22], [0, 3.4, 2.4, 16], [6, -3.4, 3, 18], [-13, 0, 3, 18]]) D.sep(...S.w(u, v), r, n, .3, 1, pal); D.bitir(s); S.done();
}

/* ================= iki başlı qaya ================= */
/** tək qayalar: [x, z, en, qalınlıq, hündürlük] */
function kutle(s, L) {
  const P = [], Kk = [], I = [], X0 = L[0][0], Z0 = L[0][1];
  for (const [x0, z0, a, b, H] of L) { const y0 = Math.min(ground(x0 - a, z0), ground(x0 + a, z0), ground(x0, z0 + b), ground(x0, z0 - b)) - 1.5, nA = Math.max(12, Math.round(a * (MOBILE ? 2.4 : 5))), n = Math.ceil(H / (MOBILE ? 1.8 : .9)), B = P.length / 3, F = a * 7 + z0;
    for (let j = 0; j <= n + 3; j++) for (let i = 0; i <= nA; i++) { const t = i / nA * TAU, k = Math.min(j / n, 1), f = j > n ? [1, .7, .35, 0][j - n] : 1, pr = lerp(1.2, .5, Math.pow(k, 1.3)) * (1 + .09 * Math.sin(k * 11 + F) + .16 * Math.sin(t * 3 + F) * (1 - .4 * k)), cx = Math.cos(t), cz = Math.sin(t), X = x0 + cx * a * pr, Z = z0 + cz * b * pr, y = y0 + (H + 1.5) * k + (j > n ? [0, .5, .8, .9][j - n] : 0) + .1 * H * k * Math.sin(t * 2 + F), r = qirish(X * 1.6, y, Z * 1.6), d = (r - 1.3) * .09 * Math.min(a, 7) * f; P.push(X - X0 - cx * a * pr * (1 - f) + cx * d, y, Z - Z0 - cz * b * pr * (1 - f) + cz * d); rng(X, y, Z, r / 2.6, .5, Kk); }
    for (let j = 0; j < n + 3; j++) for (let i = 0; i < nA; i++) { const p = B + j * (nA + 1) + i, q = p + 1, u = p + nA + 1, v = u + 1; I.push(p, u, q, q, u, v); } C.addBox(x0, z0, a * .8, b * .8, 0, y0 + H); }
  mes(s, P, Kk, I, X0, Z0);
}
/* üçbucaqların üzü çölə: istiqaməti ilk divar üzündən oxuyur */
function yon(P, I) { let S = 0; for (let k = 0; k < I.length; k += 3) { const [a, b, c] = [I[k] * 3, I[k + 1] * 3, I[k + 2] * 3], ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2]; S += (uy * vz - uz * vy) * P[a] + (ux * vy - uy * vx) * P[a + 2]; } if (S < 0) for (let k = 0; k < I.length; k += 3) { const t = I[k + 1]; I[k + 1] = I[k + 2]; I[k + 2] = t; } }
function sutun(s) {
  const P = [], Kk = [], I = [], nA = MOBILE ? 40 : 72; /* en, qalınlıq, hündürlük: gövdə, qərb və şərq başları */
  for (const [dx, dz, a, b, H] of [[0, 0, 15, 8.5, 23], [-7, 0, 7.6, 7, 38], [6.5, -.5, 7, 6.4, 34]]) { const x0 = SU.x + dx, z0 = SU.z + dz, y0 = Math.min(ground(x0 - a, z0), ground(x0 + a, z0), ground(x0, z0 + b), ground(x0, z0 - b)) - 2, n = Math.ceil(H / (MOBILE ? 1.6 : .9)), B = P.length / 3;
    for (let j = 0; j <= n + 3; j++) for (let i = 0; i <= nA; i++) { const t = i / nA * TAU, k = Math.min(j / n, 1), y = y0 + (H + 2) * k + (j > n ? [0, .8, 1.2, 1.3][j - n] : 0), f = j > n ? [1, .7, .35, 0][j - n] : 1, pr = (dx ? lerp(1.12, .7, Math.pow(k, .8)) : lerp(1.14, .5, k * k)) * (1 + .05 * Math.sin(k * 19 + dx)), cx = Math.cos(t), cz = Math.sin(t), X = x0 + cx * a * pr, Z = z0 + cz * b * pr, r = qirish(X * 1.3, y, Z * 1.3), d = (r - 1.3) * .62 * f; P.push(dx + cx * (a * pr * f + d), y + (j >= n ? .5 * Math.sin(t * 3 + dx) * f : 0), dz + cz * (b * pr * f + d)); reng(X, y, Z, r, Kk); }
    for (let j = 0; j < n + 3; j++) for (let i = 0; i < nA; i++) { const p = B + j * (nA + 1) + i, q = p + 1, u = p + nA + 1, v = u + 1; I.push(p, u, q, q, u, v); } }
  mes(s, P, Kk, I, SU.x, SU.z); const y = ground(SU.x, SU.z); C.addBox(SU.x, SU.z, 14.5, 7, 0, y + 40); C.addBox(SU.x, SU.z, 9, 8.8, 0, y + 40);
  const D = new Das(); D.sep(SU.x, SU.z + 9, 15, 70, .3, 1.5, renk(['#8d6a55', '#a3856a', '#7a6253'])); D.bitir(s);
}

// Naxçıvanqala tarix-memarlıq muzey kompleksi. Divar, bürc, həyət və bağçaların yeri peykdən (Esri), görünüş açıq fotolardan, hündürlüklər təxminidir
import * as THREE from 'three';
import * as C from './core.js';
import * as W from './world.js';
import * as MK from './market.js';
import { Site, text, bush, tree, cone, lot, std, bench } from './city.js';
import { panel } from './mekan.js';
import { Yer, ic, fl } from './krug.js';
import { kill, bos, dairev } from './nax.js';
const PI = Math.PI, TAU = PI * 2, MOBILE = C.MOBILE, RY = .5, CS = Math.cos(RY), SN = Math.sin(RY), O = [-52946, -32056], Y0 = 870.5, w = (u, v) => [O[0] + u * CS + v * SN, O[1] - u * SN + v * CS], R = (s => () => (s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0, (s >>> 0) / 4294967296))(1387);
const DAS = '#a59c8b', DAS2 = '#9f9889', TUND = '#8d8577', KER = '#a06c60', KER2 = '#966357', AG = '#cfc8b8', TAX = '#4a2c1c', DMR = '#26282a', HOR = [0, .7, 2, 0], MET = [.6, .3, 0, 0], GL = [.15, .06, 0, 0];
/* divarların oxu: qərb, şərq, şimal, cənub */ const QB = -76, SQ = 73, SM = -80, CN = 69, TH = 2.6, HD = 4.6, QV = -6.1 /* darvazanın oxu */;
export const RELYEF = [{ P: [w(QB - 14, SM - 14), w(SQ + 14, SM - 14), w(SQ + 14, CN + 16), w(QB - 14, CN + 16)], e: 30, y: Y0 }], YERLER = [], AT = {};
export function yollar() { const P = [w(QB - 8, SM - 8), w(SQ + 9, SM - 8), w(SQ + 9, CN + 11), w(QB - 8, CN + 11)]; kill(P); bos(P, 9); W.agacsiz.push([...w(0, 0), 78]); bos([w(80, -17), w(112, -17), w(112, 5), w(80, 5)], 8); }

const tag = (a, h, y0 = 0) => { const s = new THREE.Shape(); s.moveTo(-a / 2, y0); s.lineTo(a / 2, y0); s.lineTo(a / 2, h - a / 2); s.absarc(0, h - a / 2, a / 2, 0, PI, false); s.lineTo(-a / 2, y0); return s; };
const cek = (s, d, n = 6) => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: n });
/** tağlı çərçivə: içi boş */ const cerc = (a, h, k, d) => { const s = tag(a + k * 2, h + k); s.holes.push(tag(a, h, .001)); return cek(s, d); };
/** en x hünd lövhə, ortasında tağlı boşluq */ const lovh = (en, hu, a, h, d, y0 = .001, dx = 0) => { const s = new THREE.Shape(); s.moveTo(-en / 2, 0); s.lineTo(en / 2, 0); s.lineTo(en / 2, hu); s.lineTo(-en / 2, hu); s.lineTo(-en / 2, 0); const t = new THREE.Path(); t.moveTo(dx - a / 2, y0); t.lineTo(dx + a / 2, y0); t.lineTo(dx + a / 2, h - a / 2); t.absarc(dx, h - a / 2, a / 2, 0, PI, false); t.lineTo(dx - a / 2, y0); s.holes.push(t); return cek(s, d); };
const DIS = cek(tag(.86, 1.05), .36, 3), BAY = lovh(4.4, HD - .1, 3.2, 3.9, .16);

/** S yerli nöqtəsinə bucaq altında: o(x,y,z) tikintinin öz oxlarında (z bayıra) */
const yon = (u, v, a) => { const c = Math.cos(a), s = Math.sin(a); return (x, y, z, e = {}) => ({ x: u + x * c + z * s, y: Y0 + y, z: v - x * s + z * c, ry: a, ...e }); };
const qutu = (S, u, v, hw, hd, a, top) => { const [x, z] = S.w(u, v); C.addBox(x, z, hw, hd, RY + a, top); };

/** divar kəsiyi: (u0,v0)-(u1,v1), a = bayıra baxan üzün bucağı (S oxlarında) */
function divar(S, u0, v0, u1, v1, a) {
  const L = Math.hypot(u1 - u0, v1 - v0), p = yon((u0 + u1) / 2, (v0 + v1) / 2, a), m = S.m;
  S.b.box(L, HD + 7, TH, DAS, p(0, HD / 2 - 3.5, 0), HOR); m.box(L, .22, TH + .3, AG, p(0, HD - .05, 0)); S.b.box(L, .5, TH + .24, TUND, p(0, .25, 0), HOR);
  S.b.box(L, .95, .4, DAS2, p(0, HD + .47, TH / 2 - .2), HOR); const n = Math.floor(L / 1.55); for (let i = 0; i < n; i++) S.b.add(DIS, i % 9 ? DAS2 : KER, p((i + .5 - n / 2) * 1.55, HD + .94, TH / 2 - .38), HOR);
  /* içəri üzdə kor tağlar */ const k = Math.floor(L / 4.4); for (let i = 0; i < k; i++) m.add(BAY, '#99917f', p((i + .5 - k / 2) * 4.4, 0, -TH / 2 - .16));
  const [c, d] = [(u0 + u1) / 2, (v0 + v1) / 2]; qutu(S, c, d, L / 2, TH / 2, a, Y0 + HD); const q = p(0, 0, TH / 2 - .2); qutu(S, q.x, q.z, L / 2, .22, a, Y0 + HD + 2);
}
/** bürc: qub — ağ gümbəzcik, pen — baş hissədə tağlı pəncərələr */
function burc(S, u, v, r, h, { qub = 1, pen = 0 } = {}) {
  const m = S.m, n = 28; S.b.cyl(r, r * 1.13, h + 7, DAS2, { x: u, y: Y0 + h / 2 - 3.5, z: v }, n, HOR); for (const y of [.4, .78]) m.cyl(r * (1.113 - y * .1) + .03, r * (1.118 - y * .1) + .03, .13, KER, { x: u, y: Y0 + h * y, z: v }, n); m.cyl(r + .22, r + .05, .35, KER2, { x: u, y: Y0 + h, z: v }, n);
  const k = Math.round(TAU * r / 1.5); for (let i = 0; i < k; i++) { const p = yon(u, v, i / k * TAU); S.b.add(DIS, DAS2, p(0, h + .1, r - .2), HOR); }
  if (qub) { m.cyl(r * .74, r * .74, .9, AG, { x: u, y: Y0 + h + .5, z: v }, 24); m.add(new THREE.SphereGeometry(r * .74, 24, 8, 0, TAU, 0, PI / 2), '#a9afb0', { x: u, y: Y0 + h + .9, z: v, sy: .72 }, [.35, .42, 0, 0]); m.cyl(.03, .09, .8, DMR, { x: u, y: Y0 + h + r * .533 + 1.2, z: v }, 6, MET); }
  else { m.cyl(r + .02, r + .02, .05, TUND, { x: u, y: Y0 + h + .2, z: v }, n, MET); for (let i = 0; i < k * 2; i++) { const p = yon(u, v, i / k * PI); m.box(.04, .75, .04, DMR, p(0, h + 1.25, r)); } }
  if (pen) for (let i = 0; i < 8; i++) { const p = yon(u, v, i / 8 * TAU + pen); m.add(cerc(.8, 1.35, .2, .2), KER, p(0, h - 2.2, r - .02)); m.add(cek(tag(.8, 1.35), .05), '#1b1d20', p(0, h - 2.2, r + .05), GL); }
  for (const a of [0, PI / 4]) qutu(S, u, v, r * .8, r * .8, a, Y0 + h);
}
/** divara söykənən çəp pilləkən: x istiqaməti e */
function pillek(S, u, v, a, e) { const p = yon(u, v, a), n = 19, st = HD / n; for (let i = 0; i < n; i++) S.b.box(.36, st * (i + 1), 1.5, i % 2 ? DAS : '#8c7d66', p(e * (i - n / 2) * .36, st * (i + 1) / 2, -TH / 2 - .9), HOR); S.b.box(1.6, HD, 1.5, DAS, p(e * (n / 2 * .36 + .62), HD / 2, -TH / 2 - .9), HOR); S.m.add(cerc(1, 2.1, .16, .1), KER, p(e * 3.7, 0, -TH / 2 - 1.76)); S.m.add(cek(tag(1, 2.1), .06), TAX, p(e * 3.7, 0, -TH / 2 - 1.72)); }

function darvaza(S) {
  const m = S.m, p = yon(SQ, QV, PI / 2), G = 6.35, H = 8.4, D = 5.2, A = 4.6, HA = 5.4; burc(S, SQ + 2.2, QV - 9.7, 3.75, 11.6, { qub: 0, pen: .2 }); burc(S, SQ + 2.2, QV + 9.7, 3.75, 11.6, { qub: 0, pen: .2 });
  /* ön və arxa üz */ S.b.add(lovh(G * 2, H, A, HA, .9), KER, p(0, 0, 1.6)); S.b.add(lovh(G * 2 + 6, 6.2, A, HA, .5), DAS, p(0, 0, 1.6 - D), HOR); S.b.add(lovh(6.6, 8.2, A, HA, .35), KER, p(0, 0, 1.3 - D));
  for (const s of [-1, 1]) { S.b.box(G - A / 2, H - .3, D - .9, KER2, p(s * (G + A / 2) / 2, (H - .3) / 2, 1.6 - (D - .9) / 2)); const q = p(s * (G + A / 2) / 2 + s * .02, 0, 1.6 - D / 2 + .45); qutu(S, q.x, q.z, (G - A / 2) / 2, D / 2 + .45, PI / 2, Y0 + H);
    /* yan otaqlar içəridə iki mərtəbəli görünür */ S.b.box(3.6, 9, 3.2, DAS, p(s * 9.6, 4.5, -2.4), HOR); S.b.box(3.7, 2.4, 3.3, KER, p(s * 9.6, 7.4, -2.4)); for (let i = 0; i < 3; i++) S.b.add(DIS, DAS2, p(s * 9.6 + (i - 1) * 1.4, 9, -4), HOR); for (const [x, y] of [[-.75, 4.4], [.75, 4.4], [0, 6.9]]) { m.add(cerc(.7, 1.15, .14, .1), AG, p(s * 9.6 + x, y, -4.16)); m.add(cek(tag(.7, 1.15), .06), '#1b1d20', p(s * 9.6 + x, y, -4.12), GL); } m.add(cerc(1.05, 2.4, .18, .12), KER, p(s * 9.6, 0, -4.16)); m.add(cek(tag(1.05, 2.4), .07), TAX, p(s * 9.6, 0, -4.12)); { const q = p(s * 9.6, 0, -2.4); qutu(S, q.x, q.z, 1.85, 1.65, PI / 2, Y0 + 9); }
    /* ön üzdə iki kor tağ, beş tağcıq, zolaqlar */ for (const x of [3.35, 5]) { m.add(cerc(1.05, 2.5, .13, .1), KER2, p(s * x, .5, 2.5)); } for (let i = 0; i < 5; i++) m.add(cerc(.34, .8, .08, .08), KER2, p(s * (2.95 + i * .66), 4.6, 2.5)); m.box(3.6, .12, .12, KER2, p(s * 4.45, 4.3, 2.55)); m.box(3.6, .12, .12, KER2, p(s * 4.45, 5.75, 2.55));
    /* açıq qanad */ m.box(.12, 3.9, 2.2, TAX, p(s * (A / 2 - .1), 1.95, 3.6)); for (const y of [.5, 1.5, 2.5, 3.5]) m.box(.16, .1, 2.2, DMR, p(s * (A / 2 - .1), y, 3.6), MET); }
  m.box(A, .5, D - .9, KER2, p(0, HA + .35, 1.6 - (D - .9) / 2)); m.add(cerc(A, HA, .45, .14), KER2, p(0, 0, 2.5)); m.box(4.6, .14, .12, KER2, p(0, 6.6, 2.55)); m.box(4.6, .14, .12, KER2, p(0, 7.3, 2.55)); m.box(G * 2, .25, .3, KER2, p(0, H - .1, 2.55));
  /* yarımdairənin barmaqlığı */ m.box(A, .1, .08, DMR, p(0, 3.95, 2.1), MET); for (let i = -4; i <= 4; i++) { const x = i * .5, h = HA - A / 2 + Math.sqrt(Math.max(0, A * A / 4 - x * x)) - 3.95; if (h > .1) m.box(.05, h, .05, DMR, p(x, 3.95 + h / 2, 2.1), MET); }
  const k = 9; for (let i = 0; i < k; i++) S.b.add(DIS, KER, p((i + .5 - k / 2) * 1.4, H, 1.95)); m.box(G * 2, .05, .05, DMR, p(0, H + 1.5, 2.1), MET); for (let i = 0; i < 40; i++) m.box(.035, .75, .035, DMR, p((i - 19.5) * .32, H + 1.15, 2.1), MET);
  for (const e of [-1, 1]) { const q = p(e * 2.9, 0, 3), [x, z] = S.w(q.x, q.z); m.box(.22, .34, .22, '#e8cf96', p(e * 2.9, 3.3, 2.75), [0, .4, 1, 0]); W.lampLight(S.scene, x, z, 3.3, 1); } for (const e of [-1, 1]) { const q = p(e * 1.2, 0, -5), [x, z] = S.w(q.x, q.z); W.lampLight(S.scene, x, z, 3.4, .9); }
  { const q = p(-3.35, 3.75, 2.62); panel(S, q.x, q.y, q.z, 1.5, .86, text([['“NAXÇIVANQALA”', 1.1, '#1c3f7a'], ['TARİX-MEMARLIQ', .9, '#1c3f7a'], ['MUZEY KOMPLEKSİ', .9, '#1c3f7a'], ['(VII əsr)', .7, '#1c3f7a']], 1.5, .86, '#f4f4f0', { border: '#1c3f7a' }), .15, PI / 2); }
}

/** muzey: 12 üzlü, içi açıq */
function muzey(S) {
  const m = S.m, U = -2, V = -6.3, N = 12, A = 15.6, E = 2 * A * Math.tan(PI / N), H = 7.6, DV = lovh(E + .1, H, 3, 5.6, .5, 1), QP = lovh(E + .1, H, 3, 5.2, .5), CR = cerc(3, 5.6, .34, .2), PR = cek(tag(3, 5.6, 1), .05), s = 1 / Math.cos(PI / N);
  for (let i = 0; i < N; i++) { const a = i / N * TAU, p = yon(U, V, a), qapi = i === 3; S.b.add(qapi ? QP : DV, TUND, p(0, 0, A - .5), HOR); m.box(E + .16, .8, .2, AG, qapi ? p(0, -5, A) : p(0, .4, A + .08)); m.box(E + .3, .55, .75, AG, p(0, H + .1, A - .1)); m.box(E + .2, .2, .3, AG, p(0, 6.4, A + .05));
    { const q = yon(U, V, a + PI / N); m.box(.75, H, .6, AG, q(0, H / 2, A * s - .22)); for (const [x, y, wd, hg, c, z] of [[0, 5.5, 1.5, 1, TAX, .9], [0, 5.62, 1.36, .62, ['#8fb0cc', '#b9c4c9', '#c9b48a'][i % 3], .93], [0, 5.2, 1.36, .28, ['#7d8b56', '#a8764c', '#8a6b4a'][i % 3], .93], [.25 - i % 3 * .25, 5.42, .5, .3, ['#a08a6a', '#6f7f8f', '#b08a5a'][i % 3], .95]]) m.box(wd, hg, .08, c, q(x, y, A * s - z)); m.add(cek(tag(.8, 2.4), .05), '#3a2a1e', q(0, 1.5, A * s - .92)); }
    if (qapi) { m.add(cerc(3, 5.2, .34, .2), AG, p(0, 0, A - .02)); for (const e of [-1, 1]) { m.box(.1, 3.4, 1.4, TAX, p(e * 1.45, 1.7, A - 1.2)); const q = p(e * (E / 2 + 1.5) / 2, 0, A - .25); qutu(S, q.x, q.z, (E / 2 - 1.5) / 2, .35, a, Y0 + H); } m.box(3, .12, .12, DMR, p(0, 3.6, A - .3)); m.box(3.4, .1, 1.2, AG, p(0, .05, A + .5)); }
    else { m.add(CR, AG, p(0, 0, A - .02)); m.add(CR, AG, p(0, 0, A - .68)); m.add(PR, '#e2dccb', p(0, 0, A - .3), [0, .8, .6, 0]); m.box(3, .12, .1, DMR, p(0, 4.1, A - .2)); for (const x of [-.75, 0, .75]) m.box(.07, x ? 1.2 : 1.45, .1, DMR, p(x, x ? 4.7 : 4.85, A - .2)); const q = p(0, 0, A - .25); qutu(S, q.x, q.z, E / 2, .35, a, Y0 + H);
      /* içəridə vitrin */ if (i % 3 !== 1) { m.box(2.8, .85, 1, TAX, p(0, .55, A - 4.6)); m.box(2.7, .04, .9, '#7a1f24', p(0, 1, A - 4.6)); for (const [x, z] of [[-1.35, -.45], [1.35, -.45], [-1.35, .45], [1.35, .45]]) m.box(.04, .45, .04, TAX, p(x, 1.2, A - 4.6 + z)); m.box(2.76, .03, .06, TAX, p(0, 1.43, A - 5.05)); m.box(2.76, .03, .06, TAX, p(0, 1.43, A - 4.15)); for (let k = 0; k < 4; k++) m.add(new THREE.SphereGeometry(.13 + R() * .08, 9, 7), ['#9a6b45', '#7c5a40', '#a89a82'][k % 3], p(-.95 + k * .63, 1.16, A - 4.6 + R() * .3 - .15, { sy: 1.15 })); const q = p(0, 0, A - 4.6); qutu(S, q.x, q.z, 1.4, .5, a, Y0 + 1.4); } } }
  m.cyl((A - .3) * s, (A - .3) * s, .16, '#a3937a', { x: U, y: Y0 + .1, z: V, ry: PI / N }, N, [0, .22, 0, 0]); for (const [r, c] of [[9.4, '#4d4036'], [9, '#b3a48b'], [3.4, '#4d4036'], [3, '#c0b299']]) m.cyl(r, r, .16, c, { x: U, y: Y0 + .105 + (10 - r) * .0012, z: V }, 32, [0, .22, 0, 0]);
  /* gümbəz: göy-boz metal, 12 dilim */ const r = (A + .25) * s; m.add(new THREE.SphereGeometry(r, N, 8, PI / N, TAU, 0, PI / 2), '#59646a', { x: U, y: Y0 + H + .35, z: V, sy: .43, ry: 0 }, [.3, .45, 0, 0]); m.cyl(.28, .5, .5, '#4a5358', { x: U, y: Y0 + H + .35 + r * .43, z: V }, 12); m.cyl(.02, .12, 1.7, DMR, { x: U, y: Y0 + H + 1.4 + r * .43, z: V }, 8, MET); m.add(new THREE.SphereGeometry(.24, 10, 8), DMR, { x: U, y: Y0 + H + 1.05 + r * .43, z: V }, MET);
  { /* tavan: buludlu göy */ const k = document.createElement('canvas'); k.width = 512; k.height = 256; const g = k.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, '#86a3d4'); q.addColorStop(.35, '#6d8cc2'); q.addColorStop(.85, '#5470ab'); q.addColorStop(1, '#6f9be0'); g.fillStyle = q; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 22; i++) { const x = R() * 512, y = 70 + R() * 150; for (let j = 0; j < 9; j++) { g.fillStyle = `rgba(255,255,255,${.12 + R() * .2})`; g.beginPath(); g.ellipse(x + (R() - .5) * 40, y + (R() - .5) * 13, 5 + R() * 11, 3 + R() * 5, 0, 0, TAU); g.fill(); } }
    const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; const b = new THREE.SphereGeometry(A - .4, 32, 10, 0, TAU, 0, PI / 2), I = b.index.array; for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; const no = b.attributes.normal.array; for (let i = 0; i < no.length; i++) no[i] = -no[i]; const o = new THREE.Mesh(b, std('#fff', { map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .55, roughness: .9 })); o.scale.y = .4; o.position.set(U, Y0 + H - .1, V); S.g.add(o); }
  /* bayraq */ m.cyl(.03, .03, 2.6, '#b9964a', { x: U, y: Y0 + 1.4, z: V }, 8, MET); m.cyl(.3, .35, .12, TAX, { x: U, y: Y0 + .16, z: V }, 14); ['#1f7fb4', '#b3262d', '#2f7d46'].forEach((c, i) => m.box(.05, .34, 1, c, { x: U, y: Y0 + 2.5 - i * .34, z: V + .5 }));
}

/* həyətin torları: 6 sütun x 6 sıra. P sadə plitə, t naxışlı kvadrat, g ortası yaşıl, a ortası ağaclı, G çəmən */
const SU = [-54.5, -32, -11.5, 12, 32.5, 53.5], SR = [-60, -39.5, -19.5, 9, 28.5, 50], PLN = ['PtPPaP', 'tPtgGa', 'PtxGaP', 'PgGGgP', 'gAgggg', 'PaPPaP'], CM = [[64.5, -41, 6, 14], [64.5, -20, 6, 18], [64.5, 8, 6, 18], [63.5, 28.5, 6, 14], [12, -72.5, 15, 6], [33, -72, 14, 7], [-65.5, 10.5, 6.5, 15], [-32, 60, 17, 6], [-11.5, 60, 15, 6], [12, 60, 15, 6], [32, 60, 15, 6]];
function heyet(scene, S) {
  const Y = new Yer(scene, 4), HX = 8.3, us = new Set([QB, SQ]), vs = new Set([SM, CN]); for (const u of SU) for (const d of [-HX, HX]) us.add(u + d); for (const v of SR) for (const d of [-HX, HX]) vs.add(v + d); for (const [u, v, a, b] of CM) { us.add(u - a / 2).add(u + a / 2); vs.add(v - b / 2).add(v + b / 2); } for (const u of SU) us.add(u - 4.2).add(u + 4.2); for (const v of SR) vs.add(v - 4.2).add(v + 4.2);
  const X = [...us].sort((a, b) => a - b), Z = [...vs].sort((a, b) => a - b), jit = (c, k = .05) => { const q = new THREE.Color(c); q.multiplyScalar(1 - k + R() * k * 2); return q; };
  const nov = (u, v) => { for (const [a, b, c, d] of CM) if (Math.abs(u - a) < c / 2 && Math.abs(v - b) < d / 2) return 'O'; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const a = Math.abs(u - SU[i]), b = Math.abs(v - SR[j]); if (a < HX && b < HX) { const k = PLN[j][i], ic = a < 4.2 && b < 4.2; return k === 'G' || k === 'A' ? 'O' : k === 'x' ? 'Y' : ic && (k === 'g' || k === 'a') ? 'O' : ic && k === 't' ? 'T' : (i + j) % 2 ? 'P' : 'K'; } } return 'Y'; }, RG = { O: '#47552f', Y: '#96948a', T: '#9b978a', P: '#b5a698', K: '#b9ab9d' };
  for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Z.length - 1; j++) { const a = X[i], b = X[i + 1], c = Z[j], d = Z[j + 1]; if (b - a < .02 || d - c < .02) continue; const k = nov((a + b) / 2, (c + d) / 2); Y.ort(w(a, c), w(b, c), w(b, d), w(a, d), () => jit(RG[k], k === 'O' ? .1 : .045), .07, 2.6); } Y.done(1, .88);
  /* naxışlı yollar: romb və haşiyə */ const N = new Yer(scene, 7), AC = '#c4beb0', xt = (a, b, c = .22) => N.xet(w(...a), w(...b), c, AC, .1, 9), romb = (u, v, a, b) => { const q = [[u - a, v], [u, v - b], [u + a, v], [u, v + b]]; q.forEach((p, i) => xt(p, q[(i + 1) % 4])); };
  for (const [a, b] of [[17, 66], [-68, -20]]) { xt([a, QV - 4.4], [b, QV - 4.4], .3); xt([a, QV + 3.6], [b, QV + 3.6], .3); for (let u = a + 5; u < b - 3; u += 9.6) { romb(u, QV - .4, 4, 2.9); xt([u + 4.8, QV - 4.4], [u + 4.8, QV + 3.6]); } }
  for (const v of [-73.5, 65.5]) for (let u = -62; u < 64; u += 8.2) if (!CM.some(q => Math.abs(u - q[0]) < q[2] / 2 + 4 && Math.abs(v - q[1]) < q[3] / 2 + 3)) romb(u, v, 3.4, 2.4); for (let v = -64; v < 62; v += 8.2) romb(-70, v, 2.4, 3.4); for (const u of [.2, 22.2, 43, -21.5, -43]) for (let v = -64; v < 56; v += 6.4) if (Math.hypot(u + 2, v + 6) > 21 && Math.abs(v - QV) > 6) romb(u, v, 1.4, 2.2); N.done(2, .85);
  /* ağaclar, kollar, fənərlər */ for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const k = PLN[j][i]; if (k === 'a') tree(S, SU[i], SR[j], 6 + R() * 1.5); if (k === 'A') tree(S, SU[i], SR[j], 8); if (k === 'g') { for (const [a, b] of [[-2, -2], [2, 2], [2, -2], [-2, 2]]) bush(S, SU[i] + a, SR[j] + b, .5); cone(S, SU[i], SR[j], 2.6); } } for (const [u, v, h] of [[-67, 30, 8], [33, -73, 7.5], [12, -73, 6], [65, -22, 6.5], [64, 26, 4.5], [14, 8, 4.5]]) tree(S, u, v, h); for (const [u, v, a, b] of CM) for (let i = 0; i < 3; i++) bush(S, u + (R() - .5) * a * .7, v + (R() - .5) * b * .7, .4);
  const m = S.m, fen = (u, v, isiq) => { const o = y => ({ x: u, y: Y0 + y, z: v }); m.cyl(.17, .2, .16, '#3a2519', o(.08), 10); for (let i = 0; i < 6; i++) m.cyl(.075 + i % 2 * .03, .075 + (i + 1) % 2 * .03, .2, '#4a2f20', o(.26 + i * .2), 8); m.box(.2, .3, .2, '#e8cf96', o(1.52), [0, .4, 1, 0]); m.cyl(.03, .19, .16, '#3a2519', o(1.75), 4); if (isiq) W.lampLight(S.scene, ...S.w(u, v), 1.6, .55); };
  [22, 30, 38, 46, 54, 62].forEach((u, i) => { for (const e of [-5.2, 4.4]) fen(u, QV + e, !MOBILE || i % 2); }); for (const u of [-26, -40, -54, -66]) for (const e of [-5.2, 4.4]) fen(u, QV + e, !MOBILE && u === -40); for (const u of [.2, 22.2, 43, -43]) for (const v of [-49.7, -29.3, 18.8, 39.3]) fen(u, v, 0);
  /* daş qoç heykəlləri */ for (const [u, v] of [[60, QV + 6.4], [60, QV - 7]]) { const o = (x, y, z, e = {}) => ({ x: u + x, y: Y0 + y, z: v + z, ...e }), D = '#77706a'; S.b.box(1.9, .18, .8, '#8a8378', o(0, .09, 0), HOR); m.add(new THREE.SphereGeometry(.42, 12, 9), D, o(0, .72, 0, { sx: 1.75, sy: .95, sz: .82 })); m.box(1.2, .4, .5, D, o(0, .36, 0)); m.add(new THREE.SphereGeometry(.25, 10, 8), D, o(.8, .92, 0, { sx: 1.25 })); for (const e of [-1, 1]) m.add(new THREE.TorusGeometry(.15, .055, 6, 12), '#6a635d', o(.74, .95, e * .23)); qutu(S, u, v, 1, .42, 0, Y0 + 1); }
  for (const [u, v, a] of [[24, 18.8, 0], [-22, 18.8, 0], [24, -29.3, PI], [-43, 39, 0]]) bench(S, u + 3, v, a);
}

/* darvazanın qarşısı: plitə xiyaban, bağça, dayanacaq */
function onu(scene, S) {
  const Y = new Yer(scene, 4), jit = c => () => { const q = new THREE.Color(c); q.multiplyScalar(.95 + R() * .1); return q; }, ORT = (a, b, c, d, k, up = .08) => Y.ort(w(a, c), w(b, c), w(b, d), w(a, d), k, up, 2.6);
  ORT(SQ + 2, 111, QV - 6, QV + 6, jit('#96948a')); for (const e of [-6.2, 6.2]) Y.xet(w(80, QV + e), w(111, QV + e), .5, '#d2cab9', .14);
  const SB = [w(80, QV - 6.6), w(105, QV - 6.6), [-52859, -32139], [-52893, -32131], w(79, -34)], CB = [w(80, QV + 6.6), w(106, QV + 6.6), [-52857, -32081], [-52847, -32050], [-52852, -32043], w(79, 60)]; Y.pol(SB, jit('#47552f'), .06, .9); Y.pol(CB, jit('#47552f'), .06, .9);
  const yol = P => { for (let i = 1; i < P.length; i++) Y.xet(P[i - 1], P[i], 1.7, '#c3b9a5', .11); }; yol([w(100, QV + 6), [-52861, -32090], [-52862, -32076], [-52858, -32064], [-52851, -32048]]); yol([[-52862, -32076], [-52868, -32068]]); for (const o of [[-52874, -32115], [-52864, -32094]]) Y.pol(dairev(o, 4.2, 20), '#c3b9a5', .12, .6); yol([[-52874, -32115], w(92, QV - 6)]);
  const PK = [[-52904, -32170], [-52876, -32180], [-52851, -32184], [-52851, -32143], [-52893, -32131]]; Y.pol(PK, (i, j) => (i + j) % 5 ? '#4d4f51' : '#494b4d', .08, 1); Y.done(1, .9);
  const N = new Yer(scene, 7), J = []; for (let i = 0; i < 9; i++) { const x = -52888 + i * 3.1, z = -32135.5 - i * .9; N.xet([x, z], [x + 1.2, z - 5], .12, '#d9d9d4', .1); N.xet([x + 4, z - 17], [x + 5.2, z - 22], .12, '#d9d9d4', .1); if (i % 3 === 1) J.push([x + 2.1, z - 2.9, -.236]); if (i % 4 === 2) J.push([x + 6.1, z - 19.9, -.236]); } N.xet(w(84, QV - 5.3), w(110, QV - 5.3), .22, '#cfc5b0', .12); N.xet(w(84, QV + 5.3), w(110, QV + 5.3), .22, '#cfc5b0', .12); for (let u = 87; u < 108; u += 8.4) { const q = [[u - 3.8, QV], [u, QV - 4], [u + 3.8, QV], [u, QV + 4]]; q.forEach((p, i) => N.xet(w(...p), w(...q[(i + 1) % 4]), .22, '#cfc5b0', .12)); } N.done(2, .9);
  lot(scene, fl('klassik'), J.filter((_, i) => i % 3 === 0)); lot(scene, fl('w202'), J.filter((_, i) => i % 3 === 1)); lot(scene, fl('krossover'), J.filter((_, i) => i % 3 === 2));
  for (const [u, e] of [[86, 8.5], [86, -8.5], [95, 8.5], [95, -8.5]]) cone(S, u, QV + e, 2.4); for (let i = 0; i < 14; i++) for (const e of [-7.6, 7.6]) bush(S, 82 + i * 1.7, QV + e, .34, i % 3 ? '#35582f' : '#8a3040'); for (const [x, z] of [[-52882, -32124], [-52866, -32131], [-52868, -32085], [-52860, -32058]]) { const a = x - O[0], b = z - O[1]; tree(S, a * CS - b * SN, a * SN + b * CS, 5.5); }
}

function qala(scene) {
  const S = new Site(scene, O[0], O[1], RY); heyet(scene, S);
  /* divarlar */ divar(S, QB, SM, SQ, SM, PI); divar(S, QB, CN, SQ, CN, 0); divar(S, QB, SM, QB, CN, -PI / 2); divar(S, SQ, SM, SQ, QV - 6.4, PI / 2); divar(S, SQ, QV + 6.4, SQ, CN, PI / 2);
  burc(S, QB + 1, SM + 2, 6, 8.2); burc(S, SQ + 1, SM + 1, 6.2, 8.2); burc(S, SQ, CN + 2, 6.8, 8.2); burc(S, QB, CN + 3, 4.8, 7.8); burc(S, 3.5, SM - 3, 3.3, 7); burc(S, 20.5, SM - 3, 3.3, 7); burc(S, QB - 2, 0, 3.3, 7); burc(S, -2.5, CN + 3.5, 4.4, 7.4);
  pillek(S, -34, CN, 0, 1); pillek(S, 35, CN, 0, -1); pillek(S, -34, SM, PI, 1); pillek(S, QB, 40, -PI / 2, 1);
  /* qərb divarının yanında yarımdairəvi tikili */ { const m = S.m, u = -65, v = -25; S.b.cyl(5.4, 5.6, 3.6, DAS, { x: u, y: Y0 + 1.8, z: v }, 24, HOR); S.b.box(9, 3.6, 10.8, DAS, { x: u - 4.6, y: Y0 + 1.8, z: v }, HOR); m.cyl(5.7, 5.7, .25, AG, { x: u, y: Y0 + 3.7, z: v }, 24); m.box(9, .25, 11.4, AG, { x: u - 4.6, y: Y0 + 3.7, z: v }); m.cyl(2.3, 2.3, .8, AG, { x: u + 1.6, y: Y0 + 4.1, z: v }, 20); m.add(new THREE.SphereGeometry(2.3, 20, 8, 0, TAU, 0, PI / 2), '#a9afb0', { x: u + 1.6, y: Y0 + 4.5, z: v, sy: .75 }, [.35, .42, 0, 0]); const p = yon(u, v, PI / 2); m.add(cerc(1.3, 2.5, .2, .16), KER, p(0, 0, 5.5)); m.add(cek(tag(1.3, 2.5), .08), TAX, p(0, 0, 5.52)); qutu(S, u - 2.2, v, 7, 5.4, 0, Y0 + 3.8); }
  darvaza(S); muzey(S); onu(scene, S);
  if (!MOBILE) { MK.walker(S, [[62, QV - 2], [22, QV - 2]], 1, 0); MK.walker(S, [[43, 36], [43, 0], [24, 0]], .9, 4); } MK.stander(S, 66, QV + 3, PI / 2, 0); MK.stander(S, 17.5, QV - 3.4, PI / 2, 1); MK.walker(S, [[107, QV + 2], [84, QV + 2]], 1.1, 2);
  S.done();
}
YERLER.push({ x: O[0], z: O[1], r: 110, f: qala });
{ const [x, z] = w(106, QV); AT.naxcivanqala = ['Naxçıvanqala', 'Nakhchivan Castle', x, z, RY + PI / 2, 30]; }

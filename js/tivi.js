// Tivi kənd tam orta məktəbi: bina, dördmərtəbəli bloklar, pilləkən və bağ (yerlər peykdən, üz fotodan; arxa üz və blokların pəncərə sayı təxminidir)
import * as THREE from 'three';
import * as C from './core.js';
import * as W from './world.js';
import { Site, lamp, cone, tree, bush, fence, std } from './city.js';
import { Yer } from './krug.js';
import { canvasTex } from './cume.js';
import { panel } from './mekan.js';
export const RELYEF = [], YERLER = [], AT = {};
const PI = Math.PI, MOBILE = C.MOBILE, O = [-10673.8, -24323], RY = -PI / 2, YT = 1658.6, V0 = 17.2, V1 = 53.9;
const DIVAR = '#e6cfc0', DAM = '#c9748a', AG = '#f3f0ea', DAS = '#d8c4a0', DAS2 = '#c8b18b', PIL = '#dccdb0', GL = [.12, .06, 0, 0], ISIQ = [.15, .06, 3, 0], HOR = [0, .7, 2, 0];
const MEYDAN = [[-10687.8, -24371.5], [-10648.3, -24372], [-10653.7, -24238], [-10685, -24237.4], [-10691, -24262], [-10691, -24327]];
/* meydança düz, qərbdə pilləkən boyu enir, yolda köhnə hündürlük qalır */
RELYEF.push({ P: [[-10728, -24377], [-10645, -24377], [-10645, -24224], [-10728, -24224]], e: 25, y: (x, z, h) => x > -10699 ? YT - .25 : x < -10727 ? h : C.lerp(h, YT - 1.9, (x + 10728) / 28) });
export function evler() {
  for (const [x, z] of [[-10678.5, -24272], [-10680.5, -24250.5], [-10656, -24298.5], [-10756.5, -24322], [-10678.5, -24324.5], [-10675, -24345]]) for (const q of C.rblocks) if (Math.hypot(q[0] - x, q[1] - z) < 3) q[2] = q[3] = .1;
  for (let z = -24365; z < -24235; z += 13) for (const x of [-10654, -10668, -10682]) W.keeps.push([x, z, 10]);
  for (let z = -24366; z < -24250; z += 12) for (const x of [-10698, -10708, -10718]) W.keeps.push([x, z, 9]);
  W.keeps.push([-10750.5, -24318, 11]); W.agacsiz.push([-10732, -24323, 9], [-10740, -24323, 5]); W.keeps.push([-10730, -24323, 6]);
}
/* binanın bir üzü: p sağa, q bayıra */
const uz = (S, u, v, a) => { const c = Math.cos(a), s = Math.sin(a), f = o => ({ ...o, x: u + (o.x || 0) * c + (o.z || 0) * s, z: v - (o.x || 0) * s + (o.z || 0) * c, ry: a }); return { box: (w, h, d, col, o, mt) => S.m.box(w, h, d, col, f(o), mt), das: (w, h, d, col, o) => S.b.box(w, h, d, col, f(o), HOR), add: (g, col, o, mt) => S.m.add(g, col, f(o), mt) }; };
/* üstü bucaqlı pəncərə forması */
const bucaq = (w, h, k, d) => { const s = new THREE.Shape(), r = w / 2; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - k); s.lineTo(r * .45, h); s.lineTo(-r * .45, h); s.lineTo(-r, h - k); s.lineTo(-r, 0); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); };
const tag = (w, h, d) => { const s = new THREE.Shape(), r = w / 2; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, PI, false); s.lineTo(-r, 0); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 8 }); };
const UC = bucaq(1.72, 2.02, .52, .08), UI = bucaq(1.4, 1.72, .44, .08), TC = tag(1.7, 2.5, .08), TI = tag(1.4, 2.2, .08);
const isiq = (p, y, k) => Math.abs(Math.sin(y * 7.7 + p * 3.1 + k * 5.3)) * 43758.5 % 1 < .3 ? ISIQ : GL;
function pen(T, p, y, ust, k) {
  if (ust) { const [a, b] = ust === 2 ? [TC, TI] : [UC, UI]; T.add(a, AG, { x: p, y: y - .15, z: 0 }); T.add(b, '#31454f', { x: p, y, z: .04 }, isiq(p, y, k)); T.box(.07, 1.6, .05, AG, { x: p, y: y + .8, z: .14 }); T.box(1.36, .07, .05, AG, { x: p, y: y + 1.1, z: .14 }); }
  else { T.box(1.72, 2, .1, AG, { x: p, y: y + .85, z: .03 }); T.box(1.4, 1.7, .1, '#31454f', { x: p, y: y + .85, z: .06 }, isiq(p, y, k)); T.box(.07, 1.7, .05, AG, { x: p, y: y + .85, z: .12 }); T.box(1.4, .07, .05, AG, { x: p, y: y + 1.2, z: .12 }); }
  T.box(1.95, .1, .26, AG, { x: p, y: y - .17, z: .1 });
}
const hip = (m, u, v, w, d, y, h, col) => { const a = w / 2, b = d / 2, k = Math.min(a, b), e = a - k, f = b - k, A = [[-a, 0, -b], [a, 0, -b], [a, 0, b], [-a, 0, b], [-e, h, -f], [e, h, -f], [e, h, f], [-e, h, f]], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([3, 2, 6, 3, 6, 7, 1, 0, 4, 1, 4, 5, 0, 3, 7, 0, 7, 4, 2, 1, 5, 2, 5, 6].flatMap(i => A[i]), 3)); g.computeVertexNormals(); m.add(g, col, { x: u, y, z: v }, [.35, .5, 0, 0]); };
/* korpus u0..u1, v0..v1 (ön v1). yox(üz, p, mərtəbə) doğrudursa pəncərə qoyulmur; üz: 0 ön, 1 arxa, 2 sağ, 3 sol */
function korpus(S, u0, u1, v0, v1, fl, { fh = 3.7, y = YT, yox, adim = 3.5, forma = 1, rh = 1.9, lo = 2.5, dam = 1 } = {}) {
  const w = u1 - u0, d = v1 - v0, u = (u0 + u1) / 2, v = (v0 + v1) / 2, H = fl * fh + .5, m = S.m;
  m.box(w, H + lo, d, DIVAR, { x: u, y: y + (H - lo) / 2, z: v }); S.b.box(w + .14, lo + .5, d + .14, DAS2, { x: u, y: y + (.5 - lo) / 2, z: v }, HOR); m.box(w + .9, .3, d + .9, AG, { x: u, y: y + H + .1, z: v }); m.box(w + .4, .25, d + .4, AG, { x: u, y: y + H - .15, z: v }); if (dam) hip(m, u, v, w + 1, d + 1, y + H + .25, rh, DAM);
  [[u, v1, 0, w], [u, v0, PI, w], [u1, v, PI / 2, d], [u0, v, -PI / 2, d]].forEach(([a, b, r, l], i) => { const T = uz(S, a, b, r), n = Math.max(1, Math.round((l - .6) / adim)); for (let k = 0; k < fl; k++) for (let j = 0; j < n; j++) { const p = (j + .5 - n / 2) * (l - .6) / n; if (!yox?.(i, p, k)) pen(T, p, y + .5 + k * fh + .95, k === fl - 1 && forma, i + k); } });
  for (const a of [u0, u1]) m.cyl(.07, .07, H, AG, { x: a + (a === u0 ? .25 : -.25), y: y + H / 2, z: v1 + .08 }, 6);
  S.col(u, v, w, d, H + 4); return y + H;
}
function mekteb(scene) {
  const S = new Site(scene, ...O, RY), m = S.m;
  /* uzun gövdə, iki qanad, şimal-şərq uzantısı */
  const H = korpus(S, -21.5, 22.4, -9.3, 0, 2, { yox: (i, p) => i > 1 || i === 0 && Math.abs(p) < 4.6 });
  korpus(S, -32, -21.5, -19.2, 6.4, 2, { yox: (i, p) => i === 2 && p > -6.8 && p < 3.2 || i === 3 && p > 2.6 });
  korpus(S, -42.5, -32, -19.8, -9.8, 2, { yox: i => i === 2 });
  korpus(S, 22.4, 32, -13.3, 8.2, 2, { yox: (i, p) => i === 3 && p > -7 && p < 2.8 });
  { /* giriş: daş üzlük, iki böyük şüşə, yazı */ const T = uz(S, .2, 2.9, 0), h = H - YT + .55; S.b.box(8.5, h + 2, 4.5, DAS, { x: .2, y: YT + h / 2 - 1, z: .65 }, HOR); m.box(9.3, .32, 5.2, AG, { x: .2, y: YT + h + .1, z: .7 }); hip(m, .2, .1, 9.2, 6.6, YT + h + .25, 1.7, DAM);
    for (const [y, a, n, r] of [[.25, 3.15, 6, 1], [4.75, 2.85, 5, 2]]) { T.box(5.7, a + .2, .1, AG, { y: YT + y + a / 2, z: .03 }); T.box(5.4, a, .1, '#2b3d49', { y: YT + y + a / 2, z: .07 }, y > 1 ? ISIQ : GL); for (let i = 1; i < n; i++) T.box(.08, a, .06, AG, { x: (i / n - .5) * 5.4, y: YT + y + a / 2, z: .14 }); for (let i = 1; i <= r; i++) T.box(5.4, .08, .06, AG, { y: YT + y + a * (r === 1 ? .74 : i / 3), z: .14 }); }
    for (const e of [-3.55, 3.55]) T.das(.9, h, .25, DAS2, { x: e, y: YT + h / 2, z: .06 });
    const t = canvasTex(1024, 160, (g, w, q) => { g.fillStyle = '#d8c4a0'; g.fillRect(0, 0, w, q); g.fillStyle = '#6b6862'; g.font = '700 104px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const L = 'MƏKTƏB'; [...L].forEach((c, i) => g.fillText(c, w / 2 + (i - 2.5) * 150, q / 2)); }); panel(S, .2, YT + 4.02, 3.02, 5, .78, t, .1); S.col(.2, 1.4, 8.5, 3, h + 4); }
  /* dördmərtəbəli bloklar: girişi şüşəli pillə qəfəsi */
  for (const [a, b, c, d] of [[40.5, 54, -8.8, 2.7], [63, 76.5, -7.5, 4.2]]) { const h = korpus(S, a, b, c, d, 4, { fh: 3.15, forma: 0, adim: 2.9, rh: 1.7, yox: (i, p) => i === 0 && Math.abs(p) < 1.6 }), T = uz(S, (a + b) / 2, d, 0), g = h - YT; T.box(2.5, g - 3.5, .12, '#3a505c', { y: YT + 3.1 + (g - 3.5) / 2, z: .05 }, GL); for (let i = 0; i < 9; i++) T.box(2.5, .07, .08, AG, { y: YT + 3.1 + i * (g - 3.5) / 8, z: .12 }); for (const e of [-1.25, 0, 1.25]) T.box(.08, g - 3.5, .08, AG, { x: e, y: YT + 3.1 + (g - 3.5) / 2, z: .12 }); T.box(2, 2.4, .12, '#2b3d49', { y: YT + 1.35, z: .07 }, GL); T.box(3.2, .18, 1.7, AG, { y: YT + 2.85, z: .85 }); T.das(3, .3, 1.8, PIL, { y: YT + .1, z: .9 }); }
  /* arxada birmərtəbəli köməkçi tikili */ korpus(S, 23, 33, -28.2, -23.2, 1, { fh: 3, forma: 0, rh: 1.1, lo: 3, yox: i => i === 1 });
  S.done();
}
/* daş döşəmə: 4 m-lik haşiyəli naxış */
let DT; const doseme = () => DT ||= new THREE.MeshStandardMaterial({ roughness: .9, map: canvasTex(512, 512, (g, w) => { g.fillStyle = '#d3cabb'; g.fillRect(0, 0, w, w); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const k = (i * 7 + j * 13) % 5; g.fillStyle = ['#d8d0c2', '#cec4b3', '#d4cab8', '#c9bfae', '#dad3c6'][k]; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } g.strokeStyle = '#b5a58c'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, w - 14); }, [.25, .25]) });
function meydan(scene) {
  const S = new Site(scene, ...O, RY), m = S.m, P = MEYDAN.map(([x, z]) => [z - O[1], O[0] - x]);
  { const s = new THREE.Shape(P.map(([u, v]) => new THREE.Vector2(u, -v))), g = new THREE.ShapeGeometry(s); g.rotateX(-PI / 2); const o = new THREE.Mesh(g, doseme()); o.position.y = YT; o.receiveShadow = true; S.g.add(o); }
  P.forEach((a, i) => { const b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); S.b.box(l + .3, 2.4, .35, DAS2, { x: (a[0] + b[0]) / 2, y: YT - 1.14, z: (a[1] + b[1]) / 2, ry: -Math.atan2(b[1] - a[1], b[0] - a[0]) }, HOR); });
  /* gəzən oyunçu meydançanın üstündə: iki zolaq (40 m-lik hədd) */ for (const [u, h] of [[-32, 17], [0, 17], [32, 17], [66, 19]]) { const [x, z] = S.w(u, -4); C.stairs.push({ x, z, c: S.c, s: S.s, u: 0, hw: h, v0: -18, v1: V0 + 4, v2: V0 + 4.01, y: YT, g: YT }); }
  /* çiçəkliklər */ const gul = (u0, u1, v0, v1) => { const w = u1 - u0, d = v1 - v0, u = (u0 + u1) / 2, v = (v0 + v1) / 2; m.box(w, .3, d, '#e5dfd2', { x: u, y: YT + .05, z: v }); m.box(w - .4, .32, d - .4, '#5f7d3f', { x: u, y: YT + .09, z: v }); for (let i = 0; i < w / 2.4; i++) { const x = u0 + .9 + i * 2.4; if (x > u1 - .5) break; m.add(new THREE.IcosahedronGeometry(.42, 1), i % 3 ? '#3f6a34' : '#c7a531', { x, y: YT + .6, z: v, sy: 1.3 }); } };
  gul(-19, -6.5, 2.2, 5.6); gul(7, 20, 2.2, 5.6); gul(-30, -7, 10.5, 13.5); gul(7.5, 30, 11, 14); gul(34, 52, 7, 10.5); gul(58, 76, 8, 10.6);
  { /* idman meydançası */ const u = -38.5, v = -.3; m.box(13, .06, 13, '#8f9290', { x: u, y: YT + .03, z: v }); for (const e of [-1, 1]) { m.box(12.4, .02, .1, '#f3f3ee', { x: u, y: YT + .07, z: v + e * 6.1 }); m.box(.1, .02, 12.3, '#f3f3ee', { x: u + e * 6.1, y: YT + .07, z: v }); } }
  S.done();
}
function pilleken(scene) {
  const S = new Site(scene, ...O, RY), m = S.m, yb = C.surface(...S.w(0, V1 + .4)) + .06, N = 6, n = Math.max(2, Math.round((YT - yb) / N / .16)), dy = (YT - yb) / N / n, t = .36, L = (V1 - V0 - N * n * t) / (N - 1); let v = V0, y = YT; const VM = (V0 + V1) / 2, [mx, mz] = S.w(0, VM); /* 40 m-lik hədd: mərkəz pilləkənin ortasıdır */ const en = i => 6 + 2.5 * i / (N - 1);
  const yan = (a, b, v0, v1, y0, y1) => { for (const e of [-1, 1]) { const X = e * (a / 2 + .17), Z = e * (b / 2 + .17), l = Math.hypot(v1 - v0, Z - X), k = y1 - y0; S.m.box(.32, .6 + .8, Math.hypot(l, k) + .1, AG, { x: (X + Z) / 2, y: (y0 + y1) / 2 - .3, z: (v0 + v1) / 2, ry: Math.atan2(Z - X, v1 - v0), rx: Math.atan2(-k, l) }); const [x, z] = S.w((X + Z) / 2, (v0 + v1) / 2); C.addBox(x, z, .16, l / 2, RY + Math.atan2(Z - X, v1 - v0), Math.max(y0, y1) + 1.2); } };
  for (let i = 0; i < N; i++) {
    const w = en(i); for (let k = 0; k < n; k++) S.b.box(w, 1, t + .02, k % 2 ? PIL : '#d2c1a0', { y: y - (k + 1) * dy - .5, z: v + (k + .5) * t }, HOR);
    for (let k = 0; k < n; k++) m.box(w, .05, .07, '#efe6d2', { y: y - (k + 1) * dy + .005, z: v + (k + 1) * t - .02 });
    const ve = v + n * t, ye = y - n * dy; yan(w, w, v, ve, y, ye); C.stairs.push({ x: mx, z: mz, c: S.c, s: S.s, u: 0, hw: w / 2, v0: v - VM - .05, v1: v - VM, v2: ve - VM, y, g: ye }); v = ve; y = ye;
    if (i < N - 1) { /* sahanlıq: aşağı genəlir, iki romb */ const b = en(i + 1), q = (A, col, d) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 1, 2, 0, 2, 3].flatMap(j => [A[j][0], 0, A[j][1]]), 3)); g.computeVertexNormals(); m.add(g, col, { y: y + d, z: v }); };
      q([[-w / 2, 0], [-b / 2, L], [b / 2, L], [w / 2, 0]], '#e0d5bf', 0); S.b.box(w, 1, L, PIL, { y: y - .52, z: v + L / 2 }, HOR); for (const e of [-1, 1]) { const c = e * w * .25, r = w * .22, h = L * .42; q([[c - r, L / 2], [c, L / 2 + h], [c + r, L / 2], [c, L / 2 - h]], '#b7a585', .012); q([[c - r * .86, L / 2], [c, L / 2 + h * .86], [c + r * .86, L / 2], [c, L / 2 - h * .86]], '#e9dfcb', .02); }
      yan(w, b, v, v + L, y, y); C.stairs.push({ x: mx, z: mz, c: S.c, s: S.s, u: 0, hw: w / 2, v0: v - VM - .05, v1: v + L - VM, v2: v + L - VM + .01, y, g: y });
      for (const e of [-1, 1]) { lamp(S, e * (b / 2 + .9), v + L / 2); cone(S, e * (b / 2 + 2.6), v + .6, 1.9 + i * .25); cone(S, e * (b / 2 + 4.6), v + L * .7, 1.7 + i * .2); } v += L; }
  }
  S.done();
  { const Y = new Yer(scene, 4); Y.xet(S.w(0, V1), S.w(0, V1 + 6), 9, '#cfc3ad', .09, 1.2); Y.done(1, 1); }
}
/* gövdəsi ağardılmış meyvə bağı, yol boyu dəmir hasar */
function bag(scene) {
  const S = new Site(scene, ...O, RY), a = MOBILE ? 6.6 : 5; for (let v = 21; v < 51; v += a) for (let u = -46; u < 66; u += a) { if (Math.abs(u) < 10) continue; const k = Math.sin(u * 12.9 + v * 78.2) * 43758.5 % 1, p = u + k * .8, q = v + k * .5; if (C.roadDist(...S.w(p, q)).d < 2) continue; tree(S, p, q, 3.6 + Math.abs(k) * 1.2); S.m.cyl(.1, .13, 1, '#eeece6', { x: p, y: S.h(p, q) + .5, z: q }, 7); }
  for (const [x, y] of [[-46, -6], [6, 66]]) { const L = []; for (let u = x; u <= y; u += 4) L.push([u, 53.4]); if (!MOBILE) { const M = []; for (const p of L) if (C.roadDist(...S.w(...p)).d > .8) M.push(p); if (M.length > 1) fence(S, M, '#3a3230', 1.1); } }
  S.done();
}
/* yolun qərbindəki birmərtəbəli köşk: tağlı pəncərə */
function kosk(scene) { const x = -10750.5, z = -24318, S = new Site(scene, x, z, PI / 2 - .09); let y = -1e9; for (const u of [-9, 0, 9]) for (const v of [-4.5, 4.5]) y = Math.max(y, S.h(u, v)); korpus(S, -9, 9, -4.5, 4.5, 1, { fh: 3.3, y: y + .15, forma: 2, rh: 1.7, yox: (i, p) => i === 0 && Math.abs(p) < 1 }); const T = uz(S, 0, 4.5, 0); T.box(1.8, 2.6, .1, AG, { y: y + 1.5, z: .03 }); T.box(1.5, 2.3, .1, '#2b3d49', { y: y + 1.4, z: .07 }, GL); T.das(2.6, .5, 1.4, PIL, { y: y - .05, z: .7 }); S.done(); }
YERLER.push({ x: O[0], z: O[1], r: 110, f(s) { mekteb(s); meydan(s); } }, { x: O[0] - 30, z: O[1], r: 90, f(s) { pilleken(s); bag(s); } }, { x: -10750, z: -24318, r: 50, f: kosk });
AT.tivi = ['Tivi məktəbi', 'Tivi school', -10734, -24323, -PI / 2, 45];

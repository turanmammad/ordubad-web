// Sərşəhər meydanı: kərpic məscid, küçə üstündə iki tağ, qədim çinar, bulaq köşkü (Wikimedia Commons fotoları + peyk; ölçülər təxminidir)
import * as THREE from 'three';
import * as C from './core.js';
import * as W from './world.js';
import { Site } from './city.js';
import { on } from './krug.js';
import { torpaq, govde } from './zemin.js';
const { lerp } = C, PI = Math.PI, KR = '#a98a64', KR2 = '#9b7c58', AG = '#6a4a31', TND = '#4b3626', DAS = '#857d70', SUV = '#c3b193', DAM = '#8f999b', SUSE = [.1, .25, 0, 0];
/* oxvari tağ konturu: eni 2r, düz hissə h0, tac h1 */
const oxv = (P, u, y, r, h0, h1) => { P.moveTo(u - r, y); P.lineTo(u - r, y + h0); P.quadraticCurveTo(u - r * .92, y + lerp(h0, h1, .72), u, y + h1); P.quadraticCurveTo(u + r * .92, y + lerp(h0, h1, .72), u + r, y + h0); P.lineTo(u + r, y); P.closePath(); return P; };
const duz = (a, b, c, d) => new THREE.Shape([[a, b], [c, b], [c, d], [a, d]].map(p => new THREE.Vector2(...p)));
const qal = (s, d) => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 10 });
/* dörd yamaclı dam */
function dam(w, d, h) { const a = w / 2, b = d / 2, r = Math.max(.01, a - b), P = [[-a, 0, b], [a, 0, b], [r, h, 0], [-a, 0, b], [r, h, 0], [-r, h, 0], [a, 0, -b], [-a, 0, -b], [-r, h, 0], [a, 0, -b], [-r, h, 0], [r, h, 0], [a, 0, b], [a, 0, -b], [r, h, 0], [-a, 0, -b], [-a, 0, b], [-r, h, 0]]; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); g.computeVertexNormals(); return g; }
/* taxta şəbəkə: n sütun × m yarus */
function sebeke(S, u, y, v, w, h, n, m) { S.m.box(w, h, .05, '#2b2622', { x: u, y: y + h / 2, z: v - .05 }, [.1, .3, 3, 0]); for (let i = 0; i <= n; i++) S.m.box(i % n ? .05 : .12, h, .09, AG, { x: u - w / 2 + i * w / n, y: y + h / 2, z: v }); for (let j = 0; j <= m * 3; j++) S.m.box(w, j % 3 ? .04 : .12, .09, AG, { x: u, y: y + j * h / m / 3, z: v }); }
function mescid(scene) {
  const S = new Site(scene, 264.2, -392.4, .354), q = []; for (const u of [-12, -4, 4, 12]) for (const v of [-6, 6]) q.push(S.h(u, v)); const F = [-12, -6, 0, 6, 12].map(u => S.h(u, 6.4)), y = Math.max(...F) * .6 + F.reduce((a, b) => a + b) / 5 * .4 + .15, lo = Math.min(...q) - .8, H = 7.9;
  S.b.box(24.5, y + H - lo, 10.9, KR, { y: (y + H + lo) / 2, z: -.55 }); S.b.box(24.7, y + .55 - lo, 12.15, DAS, { y: (y + .55 + lo) / 2, z: 0 }); S.col(0, 0, 24.5, 12, H + 1);
  /* ön üz: sol eyvan, beş açırım, qapı bloku, suvaqlı eyvan */
  const s = duz(-12.25, .5, 12.25, H), B = i => -7.22 + i * 2.75, hol = (...a) => s.holes.push(oxv(new THREE.Path(), ...a)); hol(-10.4, .7, 1.35, 3.6, 5.6); hol(10.75, .7, 1.15, 3.2, 5);
  for (let i = 0; i < 5; i++) { if (i === 2) hol(B(2), .52, .72, 2, 2.5); else hol(B(i), 1.05, .48, .95, 1.55); hol(B(i), 4, .98, 2.9, 3.45); } S.b.add(qal(s, 1.1), KR, { y, z: 4.9 });
  for (let i = 0; i < 5; i++) { if (i === 2) { S.m.box(1.44, 2.5, .08, AG, { x: B(2), y: y + 1.77, z: 5.3 }); S.m.box(.05, 2.4, .12, TND, { x: B(2), y: y + 1.75, z: 5.32 }); } else sebeke(S, B(i), y + 1.05, 5.4, .96, 1.5, 2, 2); sebeke(S, B(i), y + 4, 5.4, 1.96, 3.4, 4, 3); S.b.box(.34, 3.9, .14, KR2, { x: B(i) - 1.375, y: y + 5.8, z: 6.05 }); }
  for (const [u, w, c, h] of [[-10.4, 2.7, KR2, 5.5], [10.75, 2.3, SUV, 4.9]]) S.b.box(w, h, .1, c, { x: u, y: y + .7 + h / 2, z: 4.95 }); S.b.box(3, H - .7, .08, SUV, { x: 10.75, y: y + 7.1 - .55, z: 5.97, sy: .22 });
  S.b.box(17.4, .2, .22, KR2, { x: -3.5, y: y + 3.55, z: 6.05 }); S.m.box(.16, .24, .16, '#2a2a28', { x: B(2), y: y + 3.3, z: 6.3 }, [.3, .4, 3, 0]);
  /* qabarıq qapı bloku */ { const p = duz(5.2, 0, 9.1, H - .1); for (const e of [6.2, 8.1]) { p.holes.push(oxv(new THREE.Path(), e, .1, .66, 2.1, 2.6)); p.holes.push(oxv(new THREE.Path(), e, 3.05, .4, .55, .85)); } p.holes.push(oxv(new THREE.Path(), 7.15, 4.25, 1.3, 2.5, 3.2)); S.b.add(qal(p, .6), KR, { y, z: 6 }); for (const e of [6.2, 8.1]) { S.m.box(1.34, 2.6, .08, AG, { x: e, y: y + 1.4, z: 6.1 }); S.m.box(.05, 2.5, .12, TND, { x: e, y: y + 1.35, z: 6.12 }); sebeke(S, e, y + 3.05, 6.15, .8, .85, 2, 1); } sebeke(S, 7.15, y + 4.25, 6.15, 2.6, 3.2, 5, 3); S.b.box(4.4, y - lo, 1, DAS, { x: 7.15, y: (y + lo) / 2, z: 6.5 }); S.col(7.15, 6.3, 3.9, .6, H); }
  /* karniz və metal dam */ S.m.box(25.5, .22, 13.2, TND, { y: y + H + .1, z: .1 }); S.m.box(25.1, .2, 12.8, AG, { y: y + H - .1, z: .1 }); S.m.add(dam(25.6, 13.3, 2.5), DAM, { y: y + H + .2, z: .1 }, [.35, .5, 0, 0]);
  for (const [e, v0] of [[-1, -3.4], [-1, .2], [-1, 3.4], [1, -3.4], [1, 0]]) S.m.box(.1, 1.5, .95, '#2b2622', { x: e * 12.26, y: y + 5.4, z: v0 }, SUSE);
  /* məhəccər: kərpic dirək, arada ağ-mavi naxışlı panel */ for (let i = 0; i < 7; i++) { const u = -8.6 + i * 2.1, h = S.h(u, 6.95); S.b.box(.3, 1.5, .3, KR2, { x: u, y: h + .35, z: 6.95 }); if (i < 6 && i !== 3) { const k = u + 1.05, g = S.h(k, 6.95); S.m.box(1.8, .66, .07, '#c9cdc8', { x: k, y: g + .5, z: 6.95 }); for (let j = 0; j < 5; j++) S.m.box(.17, .17, .1, '#4f7f9c', { x: k - .72 + j * .36, y: g + .5, z: 6.95, rz: PI / 4 }); } }
  S.done();
}
/* küçə üstündə kərpic tağ: u oxu küçənin eninədir */
function tag(scene, x, z, ry, qaz) {
  const S = new Site(scene, x, z, ry), w = 9, r = 3.15, d = 1.5, L = S.h(-3.9, 0), R = S.h(3.9, 0), M = S.h(0, 0), y = Math.max(M, (L + R) / 2), H = 6.1, s = duz(-w / 2, -1.8, w / 2, H); s.holes.push(oxv(new THREE.Path(), 0, -1.7, r, 3.9, 6.8)); S.b.add(qal(s, d).translate(0, 0, -d / 2), KR, { y }); S.b.box(w + .3, .22, d + .3, KR2, { y: y + H + .1 }); S.b.box(w + .1, .14, d + .14, KR2, { y: y + H - .5 });
  for (const e of [-1, 1]) { S.col(e * 3.85, 0, 1.3, d, H); S.b.box(1.45, 1.4, d + .16, DAS, { x: e * 3.84, y: S.h(e * 3.84, 0) + .05 }); } if (qaz) { S.m.box(w + 1.2, .07, .07, '#c9a02c', { y: y + H + .42, z: .3 }); for (const e of [-1, 1]) S.m.box(.07, H + .5, .07, '#c9a02c', { x: e * (w / 2 + .58), y: y + H / 2 + .2, z: .3 }); } S.done(); return S;
}
function cinar(scene) {
  const S = new Site(scene, 274.5, -377.8, .36), c = [[-3.75, -3.75], [3.75, -3.75], [3.75, 3.75], [-3.75, 3.75]].map(p => S.h(...p)), y = Math.max(...c) + .7, lo = Math.min(...c) - .5; S.b.box(7.5, y - lo, 7.5, '#9c9280', { y: (y + lo) / 2 }); S.m.box(7.8, .14, 7.8, '#b0a692', { y: y + .03 }); S.m.box(6.6, .06, 6.6, '#6a5c48', { y: y + .1 }); S.col(0, 0, 7.5, 7.5, y - S.y);
  /* yoğun, düyünlü gövdə: peykdə və fotoda ən iri ağac budur */ const G = ['#a39884', '#8f8470', '#b0a591'], r = C.rng(271);
  govde(scene, S.x, y, S.z, [[2.5, 0], [2.05, .5], [1.78, 1.4], [1.64, 3], [1.52, 4.6], [1.27, 6], [.8, 8]], [[.4, 1, .36, .34], [1.3, 2.4, .44, .36], [2.2, 1.5, .34, .3], [3, 3.2, .42, .32], [3.9, 1.2, .4, .36], [4.7, 2.6, .46, .34], [5.5, 3.8, .36, .26], [5.9, 1.4, .34, .3], [2.6, 4.5, .38, .24]], 3);
  for (let i = 0; i < 7; i++) { const a = i * .9 + r() * .4, t = .5 + r() * .3, l = 6.5; S.m.add(new THREE.CylinderGeometry(.16, .5, l, 8).translate(0, l / 2, 0).rotateZ(-t).rotateY(a), G[i % 2], { y: y + 4.6 + r() * 1.4 }); } S.done();
  const t = W.bigTree(); t.position.set(S.x, y + .6, S.z); t.scale.set(21, 19, 21); scene.add(t); W.keeps.push([S.x, S.z, 6]);
  const b = W.bigTree(); b.position.set(253, C.ground(253, -371) - .2, -371); b.rotation.y = 2; b.scale.set(12, 13, 12); scene.add(b); const K = new Site(scene, 253, -371); K.m.cyl(.35, .6, 5, '#857a68', { y: K.y + 2.3 }, 10); K.col(0, 0, .9, .9, 5); K.done();
}
function bulaq(scene) {
  const S = new Site(scene, 283.6, -381.6, .69), k = [[-2.3, -2.3], [2.3, -2.3], [2.3, 2.3], [-2.3, 2.3]].map(p => S.h(...p)), y = Math.max(...k) + .12, lo = Math.min(...k) - .5, H = 3.9, h = 2.3; S.b.box(4.9, y - lo, 4.9, DAS, { y: (y + lo) / 2 });
  for (let i = 0; i < 4; i++) { const s = duz(-h, 0, h, H); s.holes.push(oxv(new THREE.Path(), 0, .01, 1.55, 1.9, 3.15)); S.b.add(qal(s, .42).translate(0, 0, h - .42).rotateY(i * PI / 2), KR, { y }); const a = i * PI / 2, P = (u, v) => ({ x: u * Math.cos(a) + v * Math.sin(a), z: -u * Math.sin(a) + v * Math.cos(a), ry: a }); S.b.box(4.95, .2, .5, KR2, { ...P(0, h - .15), y: y + H }); if (i !== 2) { for (let j = 0; j < 9; j++) S.m.cyl(.06, .07, .62, '#c9c5ba', { ...P(-1.35 + j * .3375, h - .25), y: y + .36 }, 6); S.m.box(3.1, .1, .22, '#c9c5ba', { ...P(0, h - .25), y: y + .72 }); } }
  S.b.add(new THREE.SphereGeometry(2.25, 20, 7, 0, PI * 2, 0, PI / 2), KR2, { y: y + H + .05, sy: .48 }); S.b.box(4.6, .1, 4.6, KR, { y: y + H - .02 });
  S.b.box(2.5, .6, 2.5, '#a8a192', { y: y + .3 }); S.m.box(2.1, .03, 2.1, '#35564f', { y: y + .61 }, [.2, .06, 0, 0]); S.col(0, 0, 4.6, 4.6, H); S.done();
}
/* Aşağı Anbaras meydanı: yol ayrıcında torpaq meydan, tək nəhəng çinar, taxta masa (yer: peyk; görünüş: Commons fotoları 2016; hasarların dəqiq yeri təxminidir) */
function anbaras(scene) {
  torpaq(scene, [[-512, -187], [-505.5, -182], [-497, -175], [-483.4, -168], [-482.4, -158], [-485.5, -156.2], [-498, -149.4], [-511, -150.8], [-512.3, -168]], { col: '#a5947b', ot: [[-499.5, -165, 5.5]] });
  const S = new Site(scene, -499.5, -165, 0), y = S.h(0, 0), r = C.rng(482), G = ['#7d6b55', '#6c5b48', '#8b7a63'];
  govde(scene, S.x, y, S.z, [[2.5, -.6], [2.2, .15], [1.9, .7], [1.7, 1.6], [1.58, 3], [1.52, 4.4], [1.25, 5.6], [.75, 7]], [[1.9, 1.5, .34, .3], [2.7, 2.6, .4, .26], [.6, 1.1, .3, .28], [4.1, 2.1, .42, .34], [5.2, 3.3, .36, .24], [3.4, .9, .32, .3], [5.8, 1.6, .28, .22]]);
  for (let i = 0; i < 9; i++) { const a = i * .7 + r() * .4, t = .35 + r() * .45; S.m.add(new THREE.CylinderGeometry(.13, .42, 7, 8).translate(0, 3.5, 0).rotateZ(-t).rotateY(a), i % 3 ? '#b5ab98' : G[0], { y: y + 4.2 + r() * 1.3 }); } S.col(0, 0, 3.4, 3.4, 7);
  const t = W.bigTree(); t.position.set(S.x, y + 1, S.z); t.scale.set(20, 18, 20); scene.add(t);
  /* masa və ətrafında kvadrat taxta oturacaq */ const M = new Site(scene, -504.3, -162.4, .45), m = M.m, h = M.h(0, 0), TX = '#8d7a63', BZ = '#4b5557'; m.box(1.9, .06, .75, TX, { y: h + .78 }); for (const e of [-.8, .8]) m.box(.08, .8, .08, BZ, { x: e, y: h + .38 }); for (const e of [-1, 1]) { m.box(3, .06, .28, TX, { y: h + .42, z: e * 1.15 }); m.box(.28, .06, 2.3, TX, { x: e * 1.36, y: h + .42 }); for (const f of [-1, 1]) m.box(.08, .5, .08, BZ, { x: e * 1.36, y: h + .18, z: f * 1.15 }); } M.col(0, 0, 3, 2.5, .8); M.done();
  for (const [a, b, q] of [[-2.9, 1.6, .28], [2.4, 2, .22], [1.2, -2.9, .25]]) S.m.add(new THREE.IcosahedronGeometry(q, 1), '#b9b1a0', { x: a, y: S.h(a, b) + .08, z: b, sy: .7 }); S.done();
  /* gil hasar + daş hissədə firuzəyi qapı; suvaqlı hasar + romb naxışlı firuzəyi darvaza, sarı qaz borusu */
  const FR = '#2f9f97', SR = '#c9a02c', diva = (A, B, c, H, gap) => { const K = on(scene, A, B, [(A[0] + B[0]) / 2, -130]), L = K.L, n = Math.ceil(L / 1.6), w = L / n; for (let i = 0; i < n; i++) { const u = -L / 2 + (i + .5) * w; if (gap && Math.abs(u - gap[0]) < gap[1]) continue; const g = K.h(u, 0); K.m.box(w + .02, H + .6, .4, c, { x: u, y: g + H / 2 - .3, z: -.2 }); K.m.box(w + .04, .1, .52, '#7f7058', { x: u, y: g + H + .04, z: -.2 }); K.m.cyl(.045, .045, w + .02, SR, { x: u, y: g + H * .82, z: .08, rz: PI / 2 }, 8); } return K; };
  const a = diva([-510.6, -150.9], [-498, -149.5], '#c4ab85', 2.7); { const u = -2.6, g = a.h(u, 0); a.b.box(3.6, 3.1, .5, '#a79a80', { x: u, y: g + 1.3, z: -.12 }); a.m.box(1.25, 2.1, .1, '#1f7f79', { x: u, y: g + 1.02, z: .14 }); for (const e of [-.3, .3]) { a.m.box(.52, .9, .05, FR, { x: u + e, y: g + .6, z: .2 }); a.m.box(.52, .8, .05, FR, { x: u + e, y: g + 1.52, z: .2 }); } a.col(0, -.2, a.L, .5, 2.7); a.done(); }
  const b = diva([-498, -149.5], [-485.5, -156.3], '#b3a184', 2.5, [0, 1.6]); { const g = b.h(0, 0); b.m.box(3.3, 2.3, .07, FR, { y: g + 1.15, z: -.12 }); for (const e of [-1.7, 0, 1.7]) b.m.box(.09, 2.5, .12, '#27837d', { x: e, y: g + 1.2, z: -.1 }); for (let i = 0; i < 4; i++) b.m.box(.3, .3, .03, '#d8e6df', { x: -1.25 + i * .83, y: g + 1.3, z: -.07, rz: PI / 4, sy: 1.25 }); for (const e of [-1, 1]) b.m.cyl(.05, .05, 2.9, SR, { x: e * 2, y: g + 1.3, z: .1 }, 8); for (let i = 0; i < 3; i++) b.b.box(1.1, .9, .35, '#a5a29b', { x: 3.6 + i * 1.1, y: b.h(3.6 + i * 1.1, .8) + .35, z: .8 }); b.col(0, -.2, b.L, .5, 2.5); b.col(4.7, .8, 3.3, .4, .9); b.done(); }
}
export const YER = [[-499, -166, 13], [-509, -178, 4], [-488, -161, 6], [-504, -155, 8], [264.2, -392.4, 15], [255.9, -378.7, 5], [280, -387.8, 5], [274.5, -377.8, 6], [283.6, -381.6, 4]];
export function build(scene) {
  for (const k of YER) W.keeps.push(k); mescid(scene); /* hər iki tağ küçəyə perpendikulyardır */ tag(scene, 255.9, -378.7, .354 - PI / 2); tag(scene, 280, -387.8, .69 - PI / 2, 1); cinar(scene); bulaq(scene); anbaras(scene);
  /* qərb tağının cənub dirəyindən suvaqlı palçıq hasar */ const S = new Site(scene, 254.2, -373.6, .354); for (let i = 0; i < 4; i++) { const u = -1.6 - i * 2.6, h = S.h(u, 0); if (C.roadDist(...S.w(u, 0)).d < .5) continue; S.b.box(2.7, 3, .4, SUV, { x: u, y: h + .8 }); S.m.box(2.7, .1, .6, '#8a7a62', { x: u, y: h + 2.34 }); S.col(u, 0, 2.6, .4, 2.3); } S.done();
}

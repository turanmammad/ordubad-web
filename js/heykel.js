// Heykəllər: tunc fiqur və büst (Microsoft Rocketbox modelindən, MIT, dəyişdirilib), daş qoç, dəvə, tovuz. Abidənin duruşu və postamenti rəsmi şəkillərdən, ölçüləri təxminidir
import * as THREE from 'three';
import { hook } from './hazir.js';
const PI = Math.PI, GR = [0, .2, 0, 0], V = (...a) => new THREE.Vector3(...a), wait = {}, yol = f => new URL('../data/heykel/' + f, import.meta.url).href, PHONE = matchMedia('(pointer:coarse)').matches;

/** ikili fayl: hər hissə üçün təpə və indeks sayı, sonra yer, normal, kölgəlik, uv, indeks */
const oxu = k => wait[k] ||= fetch(yol(k + '.bin')).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => {
  const H = new Uint32Array(b, 0, 4); let o = 16; const al = (T, n) => { const a = new T(b, o, n); o += Math.ceil(a.byteLength / 4) * 4; return a; };
  return [0, 1].map(i => { const n = H[i * 2], g = new THREE.BufferGeometry(), p = al(Int16Array, n * 3), q = al(Int8Array, n * 3), a = al(Uint8Array, n), u = al(Uint16Array, n * 2), c = new Float32Array(n * 3);
    for (let j = 0; j < n; j++) c[j * 3] = c[j * 3 + 1] = c[j * 3 + 2] = (a[j] / 255) ** 1.25;
    g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(p, x => x / 16000), 3)); g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(q, x => x / 127), 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2, true)); g.setIndex(new THREE.BufferAttribute(al(Uint16Array, H[i * 2 + 1]), 1)); return g; });
});
/** tunc: k fayl, t normal xəritəsinin adı; həndəsə gələnə qədər görünmür, şeyder isə əvvəldən hazırdır */
function tunc(g, k, t, y, s, col = '#6a4c3d') {
  const q = new THREE.Group(); q.position.copy(y); q.scale.setScalar(s); g.add(q);
  const M = ['body', 'head'].map(n => { const x = new THREE.TextureLoader().load(yol(`${t}_${n}.webp`)); x.anisotropy = PHONE ? 2 : 8; const m = new THREE.Mesh(new THREE.BufferGeometry(), hook(new THREE.MeshStandardMaterial({ color: col, metalness: .62, roughness: .4, normalMap: x, vertexColors: true, side: THREE.DoubleSide }), 'tunc', () => { })); m.castShadow = m.receiveShadow = true; m.visible = false; q.add(m); return m; });
  oxu(k).then(G => M.forEach((m, i) => { m.geometry = G[i]; m.visible = true; }), e => { wait[k] = null; console.warn('heykəl yüklənmədi', e); }); return q;
}
export const bust = (g, x, y, z, s = 2) => tunc(g, 'h2', 'b2', V(x, y - 1.24 * s, z), s);

/** Heydər Əliyev abidəsi: üzü +z; text lövhə düzəldən funksiyadır */
export function abide(S, u, v, text, std) {
  const g = S.h(u, v), m = S.m, R = '#8f5c50', R2 = '#9c6a5c', Q = '#5f352f', k = 2.2, kv = (a, b, h, y, c) => m.cyl(a * Math.SQRT2, b * Math.SQRT2, h, c, { x: u, y: y + h / 2, z: v, ry: PI / 4 }, 4, GR);
  for (let i = 0; i < 3; i++) m.cyl(4.7 - i * .75, 4.7 - i * .75, .5, i % 2 ? R2 : R, { x: u, y: g - .05 + i * .2, z: v, ry: PI / 8 }, 8, GR);
  let y = g + .6; kv(1.62, 1.9, .26, y, '#7d4c43'); y += .26; kv(1.42, 1.42, .06, y, '#2a1b19'); y += .06; kv(1.08, 1.4, 3.55, y, Q); const f = y; y += 3.55; kv(.93, .95, .42, y, Q); y += .42;
  /* əl söykənən dayaq daşı */ const d = u - .55, h = .955 * k; m.cyl(.27 * Math.SQRT2, .33 * Math.SQRT2, h - .09, Q, { x: d, y: y + (h - .09) / 2, z: v - .1, ry: PI / 4 }, 4, GR); m.box(.66, .09, .72, Q, { x: d, y: y + h - .045, z: v - .08 }, GR);
  tunc(S.g, 'h1', 'b3', V(u + .4, y, v), k);
  const t = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .82), std('#fff', { map: text([['HEYDƏR', 1, '#d9b25a'], ['ƏLİRZA OĞLU', 1, '#d9b25a'], ['ƏLİYEV', 1, '#d9b25a']], 1.5, .82, Q, { border: 0, px: 512 }), roughness: .3 })), a = Math.atan(.32 / 3.55), yy = 2.75; t.position.set(u, f + yy, v + 1.4 - .32 * yy / 3.55 + .012); t.rotation.x = -a; S.g.add(t); S.col(u, v, 6, 6, 9);
}

/** hamar gövdə: halqalar [x, y, z, yarımen, yarımhündürlük], aralar əyri ilə doldurulur */
export function loft(L, n = 16, q = 4) {
  const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), R = []; for (let i = 0; i < L.length - 1; i++) for (let j = 0; j < q + (i === L.length - 2 ? 1 : 0); j++) R.push(L[i].map((_, c) => cr((L[i - 1] || L[i])[c], L[i][c], L[i + 1][c], (L[i + 2] || L[i + 1])[c], j / q)));
  const P = [], I = [], Z = V(0, 0, 1), N = R.length; R.forEach((r, i) => { const a = R[Math.max(0, i - 1)], b = R[Math.min(N - 1, i + 1)], T = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), U = V().crossVectors(Z, T).normalize(), W = V().crossVectors(T, U); for (let j = 0; j < n; j++) { const f = j / n * 2 * PI, c = Math.cos(f) * Math.max(.001, r[3]), s = Math.sin(f) * Math.max(.001, r[4]); P.push(r[0] + W.x * c + U.x * s, r[1] + W.y * c + U.y * s, r[2] + W.z * c + U.z * s); } });
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; I.push(a, b, a + n, b, b + n, a + n); } for (const [i, e] of [[0, 1], [N - 1, 0]]) { const c = P.length / 3; P.push(R[i][0], R[i][1], R[i][2]); for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; e ? I.push(c, b, a) : I.push(c, a, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const kure = new THREE.SphereGeometry(1, 14, 10);
/** yerləşdirici: fiqurun başı +x tərəfə, a fırlanma, k miqyas */
const qoy = (K, x, y, z, a, k, mt) => (g, c, o = {}) => { const { x: p = 0, y: q = 0, z: r = 0, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0 } = o; if (rx || ry || rz || sx !== 1 || sy !== 1 || sz !== 1 || p || q || r) { g = g.clone(); g.applyMatrix4(new THREE.Matrix4().compose(V(p, q, r), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz))); } K.add(g, c, { x, y, z, ry: a, sx: k, sy: k, sz: k }, mt); };

/** Naxçıvan daş qoçu: bütöv daşdan yonulmuş, ayaqları gövdədən qabartma, buynuzu burulmuş */
export function qoc(K, x, y, z, a = 0, k = 1) {
  const D = '#7d766e', D2 = '#6b645d', A = qoy(K, x, y, z, a, k, [0, .92, 0, 0]), B = (w, h, d, c, o) => A(new THREE.BoxGeometry(w, h, d), c, o);
  B(1.62, .16, .62, D2, { y: .08 }); B(1.12, .5, .34, D2, { y: .38, x: -.02 });
  A(loft([[-.74, .66, 0, .04, .05], [-.71, .68, 0, .2, .2], [-.52, .72, 0, .28, .26], [-.1, .7, 0, .27, .25], [.3, .74, 0, .28, .27], [.52, .84, 0, .24, .27], [.68, .98, 0, .18, .21], [.78, 1.08, 0, .15, .16]], 18), D);
  for (const e of [-1, 1]) { for (const [p, l] of [[-.5, -.07], [.42, .05]]) { A(loft([[p, .7, e * .15, .1, .17], [p + l * .5, .5, e * .17, .085, .12], [p + l, .32, e * .175, .07, .085], [p + l, .2, e * .18, .07, .085], [p + l + .03, .155, e * .18, .08, .12]], 10, 3), D); }
    /* buynuz: gicgahdan çıxıb qulağın ətrafında burulur */ const s = []; for (let i = 0; i <= 18; i++) { const t = i / 18, f = PI * .62 + t * PI * 2.15, r = .2 - t * .115; s.push([.8 + Math.cos(f) * r, 1.07 + Math.sin(f) * r, e * (.12 + t * .1), .055 - t * .03, .06 - t * .034]); } A(loft(s, 9, 1), D2); for (let i = 1; i < 12; i++) { const q = s[i]; A(new THREE.TorusGeometry(q[4] * 1.02, .006, 4, 9), D, { x: q[0], y: q[1], z: q[2], ry: PI / 2, rz: 0 }); }
    A(kure, '#4f4943', { x: 1.0, y: 1.12, z: e * .088, sx: .022, sy: .018, sz: .012 }); A(kure, D2, { x: 1.17, y: .985, z: e * .035, sx: .014, sy: .01, sz: .012 }); }
  A(loft([[.7, 1.08, 0, .1, .1], [.82, 1.13, 0, .135, .135], [.96, 1.1, 0, .115, .12], [1.09, 1.03, 0, .08, .085], [1.18, .985, 0, .058, .06], [1.21, .97, 0, .02, .025]], 14), D); B(.1, .02, .1, D2, { x: 1.15, y: .945, rz: -.45 }); A(loft([[-.72, .78, 0, .05, .04], [-.79, .68, 0, .09, .05], [-.79, .5, 0, .08, .045], [-.76, .4, 0, .02, .02]], 10), D2);
}
/** ikihürgüclü dəvə, ayaq üstə */
export function deve(K, x, y, z, a = 0, k = 1, c = '#e6dcc6', c2 = '#cdbf9f') {
  const A = qoy(K, x, y, z, a, k, [0, .75, 0, 0]);
  A(loft([[-.86, 1.28, 0, .05, .06], [-.8, 1.3, 0, .2, .24], [-.55, 1.33, 0, .29, .34], [-.1, 1.32, 0, .33, .36], [.35, 1.3, 0, .31, .37], [.66, 1.3, 0, .24, .33], [.84, 1.28, 0, .15, .22], [.92, 1.26, 0, .05, .08]], 20), c);
  for (const [p, e] of [[-.42, -.05], [.34, .05]]) { A(loft([[p, 1.45, 0, .2, .27], [p, 1.66, 0, .17, .21], [p + e, 1.84, 0, .11, .13], [p + e * 1.6, 1.96, 0, .05, .07], [p + e * 2, 2.0, 0, .01, .01]], 14), c); A(kure, c2, { x: p + e * 1.7, y: 1.93, sx: .075, sy: .08, sz: .055 }); }
  A(loft([[.68, 1.34, 0, .17, .24], [.92, 1.2, 0, .13, .17], [1.14, 1.2, 0, .105, .13], [1.3, 1.4, 0, .09, .11], [1.37, 1.68, 0, .08, .095], [1.43, 1.92, 0, .08, .09]], 14), c); A(loft([[.98, 1.06, 0, .05, .06], [1.18, 1.1, 0, .06, .08], [1.37, 1.33, 0, .05, .06], [1.44, 1.56, 0, .03, .04]], 10), c2);
  A(loft([[1.33, 1.96, 0, .05, .06], [1.42, 2.0, 0, .1, .11], [1.56, 1.99, 0, .095, .1], [1.72, 1.93, 0, .066, .072], [1.84, 1.89, 0, .062, .066], [1.9, 1.86, 0, .03, .035]], 14), c); A(kure, c2, { x: 1.41, y: 2.1, sx: .08, sy: .055, sz: .07 });
  for (const e of [-1, 1]) { A(kure, c, { x: 1.4, y: 2.1, z: e * .1, sx: .03, sy: .06, sz: .022, rx: e * .5 }); A(kure, '#2a2018', { x: 1.57, y: 2.03, z: e * .088, sx: .022, sy: .02, sz: .012 }); A(kure, '#5d4f3c', { x: 1.86, y: 1.905, z: e * .035, sx: .016, sy: .008, sz: .01 });
    A(loft([[.56, 1.3, e * .17, .1, .17], [.6, 1.05, e * .18, .085, .12], [.6, .82, e * .18, .06, .075], [.61, .72, e * .18, .068, .078], [.6, .6, e * .18, .045, .052], [.6, .2, e * .18, .042, .046], [.61, .08, e * .18, .06, .07], [.65, .02, e * .18, .085, .12]], 12, 3), c);
    A(loft([[-.58, 1.32, e * .17, .13, .25], [-.56, 1.08, e * .18, .1, .17], [-.66, .84, e * .18, .065, .09], [-.72, .72, e * .18, .06, .075], [-.68, .58, e * .18, .045, .052], [-.64, .2, e * .18, .042, .046], [-.62, .08, e * .18, .06, .07], [-.58, .02, e * .18, .085, .12]], 12, 3), c); }
  A(loft([[-.84, 1.44, 0, .04, .04], [-.95, 1.25, 0, .028, .03], [-.95, .98, 0, .022, .024], [-.93, .84, 0, .04, .045], [-.92, .74, 0, .008, .01]], 8), c2);
}
/** tovuz: quyruğu yığılı, arxaya uzanır */
export function tovuz(K, x, y, z, a = 0, k = 1) {
  const A = qoy(K, x, y, z, a, k, [.1, .4, 0, 0]), B = '#1f5f96', G = '#1f7a5c', D = '#8a7a55';
  A(loft([[-.5, .56, 0, .03, .04], [-.4, .57, 0, .13, .12], [-.15, .56, 0, .19, .18], [.1, .6, 0, .185, .19], [.27, .72, 0, .13, .15], [.36, .9, 0, .08, .09], [.37, 1.1, 0, .055, .06], [.39, 1.26, 0, .05, .055], [.44, 1.36, 0, .058, .06], [.52, 1.37, 0, .04, .04], [.56, 1.36, 0, .01, .012]], 16), B); A(loft([[.53, 1.375, 0, .018, .02], [.6, 1.355, 0, .012, .014], [.64, 1.33, 0, .002, .003]], 8), '#d8cfae');
  for (let i = -2; i <= 2; i++) { const f = i * .3, p = [.43 + Math.sin(f) * .15 - .02, 1.41 + Math.cos(f) * .15]; A(loft([[.43, 1.4, 0, .004, .004], [(p[0] + .43) / 2, (p[1] + 1.4) / 2, 0, .004, .004], [p[0], p[1], 0, .004, .004]], 5, 1), B); A(kure, '#2f8fb0', { x: p[0], y: p[1], sx: .02, sy: .024, sz: .009 }); }
  for (const e of [-1, 1]) { A(kure, '#f1eee2', { x: .465, y: 1.375, z: e * .05, sx: .028, sy: .014, sz: .008 }); A(kure, '#15120f', { x: .468, y: 1.368, z: e * .056, sx: .011, sy: .011, sz: .006 }); A(loft([[.14, .62, e * .17, .02, .09], [-.1, .6, e * .19, .025, .13], [-.35, .58, e * .14, .02, .08], [-.52, .56, e * .09, .005, .02]], 10), '#8a6f45');
    A(loft([[0, .5, e * .08, .05, .06], [.01, .36, e * .08, .022, .024], [-.01, .2, e * .08, .016, .017], [0, .03, e * .08, .016, .018]], 8), D); for (const q of [-.5, 0, .5]) A(loft([[0, .02, e * .08, .014, .014], [.11, .012, e * .08 + q * .1, .008, .008]], 6, 1), D); }
  /* quyruq: üst-üstə uzanan lələklər, gözcükləri ilə */ for (let r = 0; r < 4; r++) for (let i = 0; i < 7 - (r > 2 ? 2 : 0); i++) { const n = 7 - (r > 2 ? 2 : 0), t = (i / (n - 1) - .5), l = .75 + r * .3, w = t * (.34 + r * .13), h = .6 - r * .02, e = .62 - l * .3; const E = [-.35 - l, Math.max(.05, h - l * .36), w], g = loft([[-.3, h, t * .12, .03, .012], [(-.3 + E[0]) / 2, (h + E[1]) / 2 + .05, w * .6, .05, .01], [E[0], E[1], E[2], .055, .008], [E[0] - .06, E[1] - .015, E[2], .01, .004]], 8, 3); A(g, r % 2 ? G : '#2b6a48'); A(kure, '#b98a3a', { x: E[0], y: E[1] + .009, z: E[2], sx: .05, sy: .008, sz: .04 }); A(kure, '#1d4f9a', { x: E[0] + .005, y: E[1] + .014, z: E[2], sx: .028, sy: .008, sz: .024 }); }
}

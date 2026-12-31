// Emin Şadlıq Sarayının tam korpusu və üzbəüz yaşayış blokları: blok girişləri həyətdən, küçə tərəfdə mağazalar (peyk: Esri z18, OSM)
import * as THREE from 'three';
import * as C from './core.js';
import * as W from './world.js';
import * as X from './cars.js';
import * as MK from './market.js';
import { Site, lot, bench, lamp, bush, tree } from './city.js';
import { asphalt } from './kend.js';
import { DOORS, vitrin, panel, sign, clear, gate } from './mekan.js';
const MET = [.6, .3, 0, 0], GL = [.15, .06, 0, 0], RED = [0, .9, 0, 0], PI = Math.PI;

/** çardaqlı dam: hw/hd yarımölçü; e0/e1 = 0 olanda həmin uc düz (qonşu bölməyə söykənir) */
export function dam(S, u, v, w, d, y, col, h, e0 = 1, e1 = 1) {
  const A = w / 2, B = d / 2, k = Math.min(B, A), P = [[-A, 0, -B], [A, 0, -B], [A, 0, B], [-A, 0, B], [e0 ? -A + k : -A, h, 0], [e1 ? A - k : A, h, 0]], F = [3, 2, 5, 3, 5, 4, 1, 0, 4, 1, 4, 5, 0, 3, 4, 2, 1, 5], g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(F.flatMap(i => P[i]), 3)); g.computeVertexNormals(); S.m.add(g, col, { x: u, y, z: v }, RED);
}
/** pilləkən: döşəmədən (y) yerə qədər; ayaq üstünə çıxa bilir. Ayağın bitdiyi v-ni qaytarır */
export function pille(S, u, y, v, w, col = '#b5aea2', land = 1.1) {
  let g = S.h(u, v + land), n = 1; for (let k = 0; k < 3; k++) { n = Math.max(1, Math.ceil((y - g) / .17)); g = S.h(u, v + land + (n - 1) * .3); }
  const dh = Math.max(.1, y - g), r = dh / n, end = v + land + (n - 1) * .3; for (let i = 0; i < n; i++) { const t = y - i * r, D = land + i * .3; S.m.box(w, t - g + .5, D, i % 2 ? col : '#c1baae', { x: u, y: (t + g - .5) / 2, z: v + D / 2 }); }
  if (n > 3) for (const e of [-1, 1]) { const x = u + e * (w / 2 - .06), L = Math.hypot(end - v - land, dh); S.m.box(.05, .05, L, '#5b6468', { x, y: (y + g) / 2 + .95, z: (v + land + end) / 2, rx: Math.atan2(dh, end - v - land) }, MET); S.m.box(.05, .05, land, '#5b6468', { x, y: y + .95, z: v + land / 2 }, MET); for (const [p, q] of [[v + .1, y], [v + land, y], [end, g + r]]) S.m.cyl(.025, .025, .95, '#5b6468', { x, y: q + .47, z: p }, 6, MET); }
  C.stairs.push({ x: S.x, z: S.z, c: S.c, s: S.s, u, hw: w / 2, v0: v - .1, v1: v + land, v2: end + .15, y, g }); return end;
}
const pencere = (S, u, yy, v, w, h, bars, trim = '#ece6d8') => { const m = S.m; m.box(w + .3, h + .3, .1, trim, { x: u, y: yy, z: v + .04 }); m.box(w, h, .08, '#22343f', { x: u, y: yy, z: v + .08 }, GL); for (const e of [-.5, 0, .5]) m.box(.07, h, .07, '#f6f6f2', { x: u + e * (w - .07), y: yy, z: v + .13 }); m.box(w, .07, .07, '#f6f6f2', { x: u, y: yy + h * .22, z: v + .13 }); m.box(w + .4, .08, .3, '#d9d2c2', { x: u, y: yy - h / 2 - .14, z: v + .16 }); if (bars) for (let q = 1; q < 7; q++) m.box(.022, h, .022, '#4d5a5c', { x: u + (q / 7 - .5) * w, y: yy, z: v + .22 }); };
/** yarımdairəvi başlıqlı hündür pəncərə */
const tag = (S, u, y, v, w, h, trim) => { const m = S.m, r = w / 2, D = (R, z, c, mt) => m.add(new THREE.CircleGeometry(R, 20, 0, PI), c, { x: u, y: y + h, z }, mt); m.box(w + .36, h + .18, .1, trim, { x: u, y: y + h / 2, z: v + .04 }); D(r + .18, v + .092, trim); m.box(w, h, .08, '#1d2f3a', { x: u, y: y + h / 2, z: v + .08 }, GL); D(r, v + .125, '#1d2f3a', GL); m.box(.07, h + r - .05, .05, '#f4f1e6', { x: u, y: y + (h + r) / 2, z: v + .14 }); for (const e of [.34, .68, 1]) m.box(w, .06, .05, '#f4f1e6', { x: u, y: y + h * e, z: v + .14 }); m.box(w + .5, .12, .3, '#efe6d0', { x: u, y: y - .1, z: v + .14 }); };

/* ---- Emin: arxa korpus, məhəllə yolu tərəfdə ikinci giriş, cənub qanadı ---- */
/** S: ön zalın yeri (u şimala, v küçəyə), y döşəmə, Wd en, D dərinlik, H hündürlük */
export function emin(scene, S, y, Wd, D, H) {
  const CR = '#e4d9c0', TR = '#f4ecd8', RD = '#84443a', m = S.m;
  /* zalın yan və arxa divarları: karniz, pəncərələr, dam */
  m.box(Wd + .5, .3, D + .4, TR, { y: y + H + .02, z: -D / 2 - .3 }); m.box(Wd + .25, .22, D - .1, TR, { y: y + 3.5, z: -D / 2 - .25 }); m.box(Wd + .16, 2.4, D, '#a59886', { y: y - 1.1, z: -D / 2 - .1 }); dam(S, 0, -D / 2 - .9, Wd + 1, D - .4, y + H + .15, RD, 2.7);
  const N = side(S, Wd / 2, -D / 2, PI / 2), G = side(S, -Wd / 2, -D / 2, -PI / 2), B = side(S, 0, -D - .1, PI);
  for (let i = 0; i < 5; i++) { const u = -D / 2 + (i + .5) * D / 5; tag(N, u, y + 4.5, 0, 1.7, 2.6, TR); if (i !== 0) pencere(N, u, y + 1.85, 0, 1.6, 1.7, 1, TR); m.box(.34, H, .16, TR, { x: Wd / 2 + .06, y: y + H / 2, z: -i * D / 5 - .3, ry: PI / 2 }); } for (let i = 0; i < 3; i++) { const u = (i - 1) * 5.2; tag(B, u, y + 4.5, 0, 1.6, 2.4, TR); } tag(G, D / 2 - 1.7, y + 4.5, 0, .9, 2.4, TR);
  for (const s of [N, B, G]) s.end();
  /* cənub qanadı: böyük tağlı pəncərələrlə toy zalı; yer cənuba enir, altında zirzəmi pəncərələri */
  { const L = 28, d = 16, u0 = -Wd / 2 - L / 2, v0 = -2.3, h = 7.4, lo = Math.min(S.h(u0 - L / 2, v0), S.h(u0 - L / 2, v0 - d)) - .8; m.box(L, y + h - lo, d, CR, { x: u0, y: (y + h + lo) / 2, z: v0 - d / 2 }); m.box(L + .16, y - lo, d + .16, '#a59886', { x: u0, y: (y + lo) / 2 - .05, z: v0 - d / 2 }); m.box(L + .6, .3, d + .8, TR, { x: u0, y: y + h, z: v0 - d / 2 }); m.box(L + .24, .2, d + .24, TR, { x: u0, y: y + .05, z: v0 - d / 2 }); dam(S, u0, v0 - d / 2, L + 1, d + 1.1, y + h + .14, RD, 3, 1, 0);
    const F = side(S, u0, v0, 0), K = side(S, u0, v0 - d, PI), E = side(S, u0 - L / 2, v0 - d / 2, -PI / 2), n = 7, w = L / n;
    for (let i = 0; i < n; i++) { const u = -L / 2 + (i + .5) * w; for (const f of [F, K]) { if (f === K && i === 3) { gate(f, u, y + .02, .08, 1.7, ''); f.m.box(2.8, .14, 1.5, '#8d8880', { x: u, y: y + 2.95, z: .75 }); pille(f, u, y, .05, 2.5); tag(f, u, y + 4.6, 0, 1.4, 1.1, TR); continue; } tag(f, u, y + 1, 0, 2.1, 3.9, TR); const b = y - f.h(u, .5); if (b > 1.7) pencere(f, u, y - b / 2 + .05, .08, 1.5, Math.min(1, b - .95), 1, '#c9bda8'); } for (const f of [F, K]) f.m.box(.42, h - .1, .2, TR, { x: -L / 2 + i * w + (i ? 0 : .21), y: y + h / 2, z: .1 }); }
    for (const u of [-5.2, 0, 5.2]) { tag(E, u, y + 1, 0, 2.1, 3.9, TR); const b = y - E.h(u, .5); if (b > 1.7) pencere(E, u, y - b / 2 + .05, .08, 1.5, 1, 1, '#c9bda8'); } for (const e of [-1, 1]) E.m.box(.42, h, .2, TR, { x: e * (d / 2 - .21), y: y + h / 2, z: .1 });
    for (const f of [F, K, E]) f.end(); S.col(u0, v0 - d / 2, L, d, h); for (const u of [-11, -4, 3, 10]) bush(S, u0 + u, v0 + 1.3, .55, '#2f5a2c'); }
  /* məhəllə yolu boyunca qərb qanadı; «o yandan» giriş buradadır */
  const Q = new Site(scene, -390.5, 306.5, -2.888), q = Q.m, L = 29, d = 10, h = 7.2, a = -L / 2, yq = Q.h(-13, .6) + .45, lo = Math.min(Q.h(L / 2, 0), Q.h(L / 2, -d)) - .8; clear(Q, L - 2, -d + 1, -1, 1e5);
  q.box(L, yq + h - lo, d, CR, { y: (yq + h + lo) / 2, z: -d / 2 }); q.box(L + .16, yq - lo, d + .16, '#a59886', { y: (yq + lo) / 2 - .05, z: -d / 2 }); q.box(L + .6, .28, d + .8, TR, { y: yq + h, z: -d / 2 }); q.box(L + .2, .18, d + .2, TR, { y: yq + 3.45, z: -d / 2 }); dam(Q, 0, -d / 2, L + 1, d + 1.1, yq + h + .14, RD, 2.3, 0, 1);
  const Z = side(Q, 0, -d, PI), M = side(Q, L / 2, -d / 2, PI / 2), n = 8, w = L / n, D2 = 1;
  for (let i = 0; i < n; i++) { const u = a + (i + .5) * w; if (i !== D2) { pencere(Q, u, yq + 1.75, 0, 1.7, 1.7, 1, TR); pencere(Q, u, yq + 5.2, 0, 1.7, 1.9, 0, TR); } else tag(Q, u, yq + 4.5, .1, 1.9, 1.2, TR); pencere(Z, -u, yq + 1.75, 0, 1.5, 1.6, 1, TR); pencere(Z, -u, yq + 5.2, 0, 1.5, 1.7, 0, TR); q.box(.3, h, .14, TR, { x: a + i * w + (i ? 0 : .15), y: yq + h / 2, z: .07 }); } for (const u of [-2.6, 2.6]) for (const k of [1.75, 5.2]) pencere(M, u, yq + k, 0, 1.5, 1.7, k < 2, TR);
  { const u = a + (D2 + .5) * w; gate(Q, u, yq + .02, .1, 2.4, ''); q.box(4.6, .22, 2.6, '#8c3a2c', { x: u, y: yq + 3.2, z: 1.3 }); q.box(4.7, .1, 2.7, TR, { x: u, y: yq + 3.04, z: 1.3 }); for (const e of [-2, 2]) { q.cyl(.13, .15, 3, '#efe6d0', { x: u + e, y: yq + 1.5, z: 2.3 }, 14); q.box(.42, .18, .42, TR, { x: u + e, y: yq + 2.95, z: 2.3 }); q.box(.42, .9, .42, '#a59886', { x: u + e, y: yq - .4, z: 2.3 }); } sign(Q, u, yq + 3.72, 2.5, 4.4, .74, [['EMİN ŞADLIQ SARAYI', 1, '#ffe9b0', '#5a0f18']], '#7d1522', { em: .5, border: '#e2b84e' }); sign(Q, u + 3.9, yq + 2.1, .22, 1.7, .5, [['GİRİŞ', 1, '#fff']], '#148a4a', { em: .6, border: '' });
    const e = pille(Q, u, yq, .1, 4.6, '#bdb2a0', 2.6); MK.EMIN2[0] = Q.w(u, 2)[0]; MK.EMIN2[1] = Q.w(u, 2)[1]; MK.stander(Q, u - 3, e + .7, 2, 0); MK.stander(Q, u + 2.9, e + .5, 4, 0); MK.walker(Q, [[u, e + .6], [u + 9, 3.2]], .8, 5); for (const x of [u - 3.4, u + 3.4]) { const yy = Q.h(x, 1.2); q.cyl(.42, .32, .55, '#cbbfa8', { x, y: yy + .27, z: 1 }, 14); bush(Q, x, 1, .5, '#2f5a2c'); } }
  Z.end(); M.end(); Q.col(0, -d / 2, L, d, h); Q.done(); clear(S, Wd - 2, -D + 1, -1, 1e5); clear(S, 80, -17, -4, 1e5);
  /* məhəlləyə giriş: yolun ağzında asfalt meydança, dayanmış maşınlar, işıq */
  asphalt(scene, [[-352, 300.5], [-362, 299.6], [-374, 299.4], [-386, 301]], 5.2, '#67645f', .09); for (const [x, z, r] of [[-356, 301, 9], [-368, 299, 8], [-380, 300, 8], [-392, 302, 7], [-404, 305, 6], [-343, 297, 6], [-391, 328.5, 9], [-385, 316, 7]]) W.keeps.push([x, z, r]);
  const P = new Site(scene, -364, 300.4, -2.888), ids = ['klassik', 'yerli', 'altiliq'].map(i => X.FLEET.findIndex(f => f.id === i)).filter(i => i >= 0); [[-354.5, 302.3, 1.62], [-361.2, 301.7, 1.6], [-355.6, 305.6, 1.66]].forEach((q, i) => lot(scene, ids[i % ids.length] ?? 1, [q])); lamp(P, -9.4, -1.2); lamp(P, 8.4, -1); P.done();
}
/** S sahəsinin yan üzü üçün köməkçi sahə (öz +v normalı ilə) */
function side(S, u, v, a) { const [x, z] = S.w(u, v), T = new Site(S.scene, x, z, S.ry + a); T.end = () => T.done(); return T; }

/* ---- yaşayış korpusu: bölmə-bölmə (yamacda pillə ilə), hər bölmə bir blok ---- */
const WL = '#cdbfa9', ST = '#ece6d8', YL = '#e8dfb6';
/** S: küçə üzü (u boyunca), uc bölmənin mərkəzi, sh: küçədəki mağazalar {pəncərə: [ad, rəng, vitrin, qapı]}, ad: həyət girişinin adı, bu: girişin pəncərə nömrəsi (həyət üzündə), hide: arxada görünməyən pəncərələr */
function bolme(S, uc, L, D, { sh = {}, ad, bu = 1, no = 1, e0 = 1, e1 = 1, back = 1, hide = [], ends = [1, 1] }) {
  const B = side(S, uc, -D, PI), m = S.m, pts = [[-L / 2, .5], [L / 2, .5], [-L / 2, -D - .5], [L / 2, -D - .5]].map(([u, v]) => S.h(uc + u, v)), y = Math.min(Math.max(...pts) + .22, Math.min(...pts) + 1.7), lo = Math.min(...pts) - .7, H = 6.9, n = Math.max(3, Math.round(L / 3.15)), w = L / n;
  m.box(L, H, D, WL, { x: uc, y: y + H / 2, z: -D / 2 }); m.box(L + .1, y - lo + .1, D + .24, '#8f857a', { x: uc, y: (y + lo) / 2, z: -D / 2 }); m.box(L + .06, .16, D + .3, ST, { x: uc, y: y + 3.25, z: -D / 2 }); m.box(L + (e0 || e1 ? 1 : .1), .24, D + 1.3, ST, { x: uc, y: y + H + .1, z: -D / 2 }); dam(S, uc, -D / 2, L + 1.1, D + 1.5, y + H + .22, '#94503f', 2.5, e0, e1);
  for (const e of [-.22, .2]) { m.box(.7, 1.6, .7, '#9a6a58', { x: uc + L * e, y: y + H + 2.1, z: -D * .36 }); m.box(.9, .12, .9, '#5b4a44', { x: uc + L * e, y: y + H + 2.95, z: -D * .36 }); }
  const face = (T, o, F) => { const q = T.m; q.cyl(.06, .06, L, '#b9bfc1', { x: o, y: y + H - .1, z: .66, rz: PI / 2 }, 8); for (const e of [-1, 1]) q.cyl(.05, .05, H + .4, '#b9bfc1', { x: o + e * (L / 2 - .2), y: y + H / 2 - .2, z: .2 }, 8); for (let i = 0; i <= n; i++) q.box(.24, H, .12, ST, { x: o - L / 2 + i * w + (i ? i === n ? -.12 : 0 : .12), y: y + H / 2, z: .06 });
    for (let i = 0; i < n; i++) { const u = o - L / 2 + (i + .5) * w; if (F && hide.includes(i)) continue;
      if (F && ad && i === bu) { /* pilləkən qəfəsi, blok qapısı */ q.box(w + .1, H + .7, .85, YL, { x: u, y: y + H / 2 + .35, z: .3 }); q.box(w + .5, .22, 1.4, '#a8483a', { x: u, y: y + H + .8, z: .4 }); q.box(1.15, 2.7, .08, '#f6f6f2', { x: u, y: y + 4.9, z: .75 }); q.box(.98, 2.55, .08, '#2c4350', { x: u, y: y + 4.9, z: .78 }, GL); for (let k = -1; k < 3; k++) q.box(1.1, .06, .06, '#f6f6f2', { x: u, y: y + 4.5 + k * .75, z: .83 }); gate(T, u, y + .02, .72, 1.5, ''); q.box(2.9, .14, 1.7, '#8d8880', { x: u, y: y + 2.95, z: 1.5 }); sign(T, u, y + 3.3, .82, 1.6, .44, [['BLOK ' + ad, 1, '#fff']], '#1b4f8f', { em: .45 });
        const end = pille(T, u, y, .72, 2.7, '#b5aea2', 1.5); for (const e of [-1.3, 1.3]) q.cyl(.045, .045, 2.9, '#6c7376', { x: u + e, y: y + 1.45, z: 2.1 }, 8); for (const e of [-1, 1]) bench(T, u + e * 2.6, Math.min(end, 2.6), e * PI / 2 * -1); MK.stander(T, u + 2.2, end + .9, 3, 0); DOORS.push(['bgir', ...T.w(u, 1.9), `Yaşayış binası ${no}, blok ${ad}`, y + 3.4, ...T.w(u, .95)]); continue; }
      const s = F ? 0 : sh[i]; if (s) { const [a, col, kind, id] = s, k = u + w * .2; q.box(w - .3, 3, .1, '#30363a', { x: u, y: y + 1.5, z: .08 }); panel(T, u - w * .22, y + 1.4, .16, w * .42, 2.3, vitrin(kind), .4); gate(T, k, y + .02, .12, 1.25, '', false); sign(T, u, y + 2.92, .22, w - .35, .56, [[a, 1, '#fff', 'rgba(0,0,0,.35)']], col, { em: .4 }); pille(T, k, y, .1, 1.7, '#b9ab97', 1); DOORS.push([id, ...T.w(k, 1.7), a, y + 2.75, ...T.w(k, .4)]); } else { pencere(T, u, y + 1.75, 0, 1.55, 1.6, 1); const b = y - T.h(u, .4); if (b > 1.35) { q.box(1, .4, .08, '#26343c', { x: u, y: y - .55, z: .16 }, GL); q.box(1.2, .06, .12, ST, { x: u, y: y - .3, z: .18 }); } }
      if (i % 3 === (F ? 0 : 1)) { q.box(w - .25, .16, 1.25, '#d5cdbd', { x: u, y: y + 3.5, z: .6 }); q.box(w - .3, 1, .07, ['#d8d2c4', '#b9c7c4', '#d6c39a'][(i + no + F) % 3], { x: u, y: y + 4.05, z: 1.18 }); for (const e of [-1, 1]) q.box(.07, 1, 1.1, '#d8d2c4', { x: u + e * (w / 2 - .18), y: y + 4.05, z: .64 }); if ((i + no) % 2 && !F) { q.box(w - .3, 1.75, .05, '#7f9aa8', { x: u, y: y + 5.45, z: 1.17 }, GL); for (let k = 0; k <= 4; k++) q.box(.06, 1.8, .08, '#f6f6f2', { x: u + (k / 4 - .5) * (w - .36), y: y + 5.45, z: 1.19 }); q.box(w - .2, .12, 1.3, '#a8483a', { x: u, y: y + 6.42, z: .62 }); } else { pencere(T, u, y + 5.2, 0, 1.3, 1.6); for (let k = 0; k < 5; k++) q.box(.32, .5, .02, ['#e8e8e4', '#7fa3c4', '#c45a4a', '#e6c65a', '#5a7a5a'][(k + F * 2) % 5], { x: u + (k - 2) * .42, y: y + 5.05, z: 1.24 }); q.cyl(.01, .01, w - .4, '#ddd', { x: u, y: y + 5.32, z: 1.24, rz: PI / 2 }, 5); } }
      else { pencere(T, u, y + 5, 0, 1.55, 1.6); if (i % 3 === 2) { q.box(.8, .55, .3, '#e8ebea', { x: u + w * .33, y: y + 3.75, z: .26 }); q.cyl(.2, .2, .02, '#8d9599', { x: u + w * .3, y: y + 3.75, z: .42, rx: 1.57 }, 14); } } } };
  face(S, uc, 0); if (back) face(B, 0, 1); [[-1, -PI / 2], [1, PI / 2]].forEach(([e, a], i) => { if (!ends[i]) return; const T = side(S, uc + e * L / 2, -D / 2, a); for (const u of [-D / 4, D / 4]) for (const k of [1.75, 5]) pencere(T, u, y + k, 0, 1.4, 1.6, k < 2); T.end(); });
  B.end(); S.col(uc, -D / 2, L, D, H); return y;
}
export function bloklar(scene) {
  /* bina 1: şimaldakı korpus, iki blok */
  const A = new Site(scene, -325.8, 284.65, -1.9); clear(A, 38, -9, -1, 1e5); clear(A, 37, .8, 12, 200);
  bolme(A, -8.65, 17.3, 10, { sh: { 0: ['TƏSƏRRÜFAT', '#3b6a4a', 'xan', 'd_tes'], 1: ['BƏRBƏR', '#2f4b66', 'foto', 'd_berb'] }, ad: '1A', bu: 3, no: 1, e1: 0, ends: [1, 0] }); bolme(A, 8.65, 17.3, 10, { sh: { 0: ['ƏT · TOYUQ', '#b3221f', 'yemek', 'd_et'] }, ad: '1B', bu: 2, no: 1, e0: 0, ends: [0, 1] }); MK.walker(A, [[-15, 3.2], [14, 3.2]], .9, 6); A.done();
  /* bina 2: L şəkilli korpus; blok 2A uzun hissədə, 2B qanadda. Hər ikisi həyətə açılır */
  const B = new Site(scene, -340, 326.5, -1.9); clear(B, 32, -11, -1, 1e5); clear(B, 36, .8, 12, 200);
  bolme(B, -8.5, 17, 12, { sh: { 0: ['MARKET', '#23733f', 'market', 'mag'], 1: ['GEYİM', '#23324a', 'geyim', 'd_geyim'] }, ad: '2A', bu: 2, no: 2, e1: 0, ends: [1, 0] }); bolme(B, 8.5, 17, 12, { sh: { 0: ['AYAQQABI', '#8a4a1e', 'geyim', 'd_ayaq'], 1: ['ÇÖRƏK', '#a3541e', 'yemek', 'd_corek'] }, no: 2, e0: 0, hide: [0, 1, 2, 3], ends: [0, 1] }); for (let k = 0; k < 4; k++) MK.stander(B, -13 + k * 8, 3.4, k * 1.7, 0); MK.walker(B, [[-16, 3.6], [15, 3.6]], 1, 4); B.done();
  const K = new Site(scene, -329.8, 348.3, -.348); clear(K, 32, -11, -1, 1e5); clear(K, 36, .8, 10, 200);
  bolme(K, -8.5, 17, 12, { no: 2, ad: '2B', bu: 0, e0: 0, e1: 0, hide: [3, 4], ends: [0, 0] }); bolme(K, 8.5, 17, 12, { sh: { 0: ['ELEKTRONİKA', '#1d4f8f', 'foto', 'd_elek'], 1: ['OYUNCAQ', '#b8408a', 'xan', 'd_oyun'] }, no: 2, e0: 0, ends: [0, 1] }); for (const u of [-9, 1, 9]) tree(K, u, 6.5, 6); bench(K, -4, 4.6, PI); K.done();
  /* həyətə keçid: iki korpusun arasından asfalt yol, blokların qabağı ilə səki */
  asphalt(scene, [[-339, 304], [-331, 306.5], [-320, 311], [-310, 317.5], [-304, 326]], 5, '#67645f', .1); asphalt(scene, [[-320, 311], [-318, 320], [-321, 329], [-322, 332]], 3.4, '#6c6964', .11); asphalt(scene, [[-319, 309], [-314.5, 300], [-311, 288], [-307.5, 276]], 3.2, '#86817a', .1); asphalt(scene, [[-321, 331], [-313, 334], [-303, 338]], 3, '#86817a', .11);
  for (const [x, z, r] of [[-334, 305.5, 8], [-324, 309, 8], [-314, 315, 9], [-306, 322, 10], [-318, 326, 9], [-310, 332, 10], [-313, 298, 7], [-310, 286, 7], [-307, 276, 6], [-300, 330, 9]]) W.keeps.push([x, z, r]);
  meydanca(scene);
}
/* blokların arasında kiçik uşaq meydançası */
function meydanca(scene) {
  const S = new Site(scene, -310, 324.5, -.348), m = S.m, H = ['#e2483d', '#f0b82c', '#2f8fc4', '#3d9a4a'], h = (u, v) => S.h(u, v) + .1; asphalt(scene, [S.w(-4.6, 0), S.w(0, 0), S.w(4.6, 0)], 7.6, '#c08a63', .13);
  { const u = -2.8, v = -1.2, y = h(u, v); for (const p of [-.6, .6]) for (const q of [-.6, .6]) m.cyl(.05, .05, 2.6, H[0], { x: u + p, y: y + 1.3, z: v + q }, 8); m.box(1.3, .08, 1.3, '#8a5a34', { x: u, y: y + 1.25, z: v }); m.add(new THREE.ConeGeometry(1.1, .75, 4), H[2], { x: u, y: y + 2.95, z: v, ry: PI / 4 }); m.box(.62, .05, 2.5, H[1], { x: u, y: y + .68, z: v + 1.75, rx: .47 }); for (const e of [-.33, .33]) m.box(.05, .18, 2.5, H[0], { x: u + e, y: y + .75, z: v + 1.75, rx: .47 }); for (let i = 0; i < 5; i++) m.box(.7, .04, .06, '#5b6468', { x: u, y: y + .22 + i * .24, z: v - .75 }); }
  { const u = 2.4, v = -.8, y = h(u, v); for (const e of [-1.5, 1.5]) for (const q of [-1, 1]) m.cyl(.045, .045, 2.35, H[2], { x: u + e, y: y + 1.08, z: v + q * .5, rx: -q * .42 }, 8); m.cyl(.05, .05, 3.2, H[2], { x: u, y: y + 2.13, z: v, rz: PI / 2 }, 8); for (const e of [-.7, .7]) { for (const q of [-.2, .2]) m.cyl(.01, .01, 1.55, '#8d9599', { x: u + e + q, y: y + 1.35, z: v }, 4); m.box(.5, .05, .24, H[0], { x: u + e, y: y + .56, z: v }); } }
  { const u = .2, v = 2.3, y = h(u, v); for (const [w, d, a, b] of [[2.2, .2, 0, 1.1], [2.2, .2, 0, -1.1], [.2, 2.2, 1.1, 0], [.2, 2.2, -1.1, 0]]) m.box(w, .28, d, H[3], { x: u + a, y: y + .1, z: v + b }); m.box(2, .12, 2, '#e8cf94', { x: u, y: y + .08, z: v }); }
  bench(S, -5.2, 1.2, -PI / 2); bench(S, 4.2, 3.2, 0); lamp(S, -5.4, -2.8); lamp(S, 5.6, 1.4); MK.stander(S, 4.4, 1.4, 2.2, 0); MK.stander(S, -4.2, 2.6, 1, 0); MK.walker(S, [[-9, 5.5], [6, 5.5]], .8, 5); for (const [u, v, t] of [[-6.8, -4.2, 5.5], [7.2, -3, 6], [8, 4.5, 5]]) tree(S, u, v, t);
  { const i = X.FLEET.findIndex(f => f.id === 'yerli'), j = X.FLEET.findIndex(f => f.id === 'klassik'); lot(scene, i < 0 ? 1 : i, [[-318.8, 316.4, -1.9]]); lot(scene, j < 0 ? 0 : j, [[-303.5, 316.5, 1.2]]); } S.done();
}

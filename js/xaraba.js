// Xarabagilan (orta əsr Gilan şəhərinin xarabalığı), Aza ilə Gilançay arasındakı təpələrdə. Qazılmış otaqların yeri, ağ torpaq və yol peykdən, hörgü və bürc fotodan; bürcün dəqiq yeri təxminidir
import * as THREE from 'three';
import * as C from './core.js';
import { torpaq } from './zemin.js';
import { agacsiz } from './world.js';
import { Site } from './city.js';
const { ground, lerp, clamp, MOBILE } = C, PI = Math.PI, TAU = PI * 2;
const R = (s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296))(4127), ara = (a, b) => lerp(a, b, R());
const BURC = [-15168, -3606], TURBE = [-15085, -3790];
/** türbənin qapısı, yolun tərəfində */ export const QAPI = [TURBE[0], TURBE[1] + 5.2];
export const YERLER = [{ x: -15030, z: -3812, r: 90, f: qazinti }, { x: BURC[0], z: BURC[1], r: 90, f: burc }, { x: TURBE[0], z: TURBE[1], r: 90, f: turbe }];
/* bürc konus təpənin başındadır */
export const RELYEF = [{ x: BURC[0], z: BURC[1], r0: 9, r1: 46, y: (x, z, o) => o + 9 }];
export const AT = { gturbe: ['Gilan türbəsi', 'Gilan Mausoleum', TURBE[0], TURBE[1], 0, 12], gilan: ['Xarabagilan', 'Kharabagilan ruins', -15040, -3800, .9, 34] };
/* magistraldan çay yatağı boyunca, sonra təpəyə */
const YOL = [[-15450, -2540], [-15415, -2603], [-15510, -2665], [-15640, -2755], [-15725, -2850], [-15775, -2950], [-15790, -3040], [-15735, -3135], [-15655, -3255], [-15608, -3395], [-15550, -3475], [-15465, -3520], [-15400, -3545], [-15345, -3580], [-15290, -3650], [-15240, -3715], [-15197, -3755], [-15150, -3767], [-15088, -3763]];
export function yollar() {
  let b = null, e = 90; for (const r of C.roads) if ('TPSUR'.includes(r.k)) for (let i = 1; i < r.p.length; i++) { const [x, z] = r.p[i - 1], X = r.p[i][0] - x, Z = r.p[i][1] - z, t = clamp(((-15482 - x) * X + (-2465 - z) * Z) / (X * X + Z * Z || 1), 0, 1), q = [x + X * t, z + Z * t], d = Math.hypot(q[0] + 15482, q[1] + 2465); if (d < e) { e = d; b = { r, i, t, q }; } }
  const p = YOL.map(q => [...q]); if (b) { let n = b.q; if (b.t < .02) n = b.r.p[b.i - 1]; else if (b.t > .98) n = b.r.p[b.i]; else b.r.p.splice(b.i, 0, n); p.unshift([...n]); }
  C.roads.push({ k: 'V', name: '', w: 3.6, dirt: 1, sk: 0, p }); agacsiz.push([-15060, -3800, 130], [-15160, -3615, 90]);
}

const RENG = ['#a39a86', '#958a74', '#aca38f', '#847b69', '#94806c', '#7d6459', '#98938a', '#b0a897'].map(c => new THREE.Color(c));
let mt, GE; const mat = () => { if (mt) return mt; const k = document.createElement('canvas'); k.width = k.height = 128; const g = k.getContext('2d'); g.fillStyle = '#dcdcdc'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 1500; i++) { const v = R() * 255 | 0; g.fillStyle = `rgba(${v},${v},${v},.16)`; g.fillRect(R() * 128, R() * 128, 1 + R() * 7, 1 + R() * 2); } const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; return mt = new THREE.MeshLambertMaterial({ map: t }); };
/* üç cür qırıq kənarlı yastı daş */
const daslar = () => GE ||= [0, 1, 2].map(() => { const g = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), a = g.attributes.position, H = {}; for (let i = 0; i < a.count; i++) { const k = [a.getX(i), a.getY(i), a.getZ(i)], q = H[k] ||= k.map((v, j) => v * ara(j === 1 ? .84 : .76, 1.06)); a.setXYZ(i, ...q); } g.computeVertexNormals(); return g; });
export class Das {
  constructor() { this.L = [[], [], []]; this.o = new THREE.Object3D(); this.o.rotation.order = 'YXZ'; }
  qoy(x, y, z, w, h, d, ry, c, ex = 0, ez = 0) { const o = this.o; o.position.set(x, y, z); o.rotation.set(ex, ry, ez); o.scale.set(w, h, d); o.updateMatrix(); this.L[R() * 3 | 0].push([o.matrix.clone(), c || RENG[R() * RENG.length | 0], ara(.78, 1.12)]); }
  bitir(s) { const c = new THREE.Color(); this.L.forEach((l, i) => { if (!l.length) return; const [x, , z] = new THREE.Vector3().setFromMatrixPosition(l[0][0]).toArray(), m = new THREE.InstancedMesh(daslar()[i], mat(), l.length); m.position.set(x, 0, z); l.forEach(([M, k, v], n) => { M.elements[12] -= x; M.elements[14] -= z; m.setMatrixAt(n, M); m.setColorAt(n, c.copy(k).multiplyScalar(v)); }); m.castShadow = !MOBILE; m.receiveShadow = true; m.computeBoundingSphere(); s.add(m); }); }
  /** quru hörgü: hər cərgə ayrı daşlardan, üstü dağınıq. h: [başda, sonda] */
  divar(a, b, h, en = .6, top = null) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, ry = -Math.atan2(uz, ux), f = R() * 9, H = u => lerp(h[0], h[1], u / l) * (.84 + .16 * Math.sin(u * 1.3 + f) + .1 * Math.sin(u * 3.7 + f * 2)), q = MOBILE ? 1.5 : 1;
    const at = u => [a[0] + ux * u, a[1] + uz * u], yb = u => { const p = at(u); return top ?? ground(...p); }; let y = -.35;
    while (y < Math.max(...h) * 1.15) { const t = ara(.1, .19) * q; let u = -ara(0, .25); while (u < l) { const w = ara(.28, .75) * q, c = clamp(u + w / 2, 0, l); if (y < H(c)) { const p = at(c), k = ara(-.03, .03); this.qoy(p[0] - uz * k, yb(c) + y + t / 2, p[1] + ux * k, w * 1.03, t * 1.06, en * ara(.9, 1.08), ry + ara(-.04, .04), null, 0, ara(-.02, .02)); } u += w; } y += t; }
    const m = at(l / 2); C.addBox(m[0], m[1], l / 2, en / 2, ry, yb(l / 2) + (h[0] + h[1]) / 2);
  }
  /** dağılmış daşlar */
  sep(x, z, r, n, a = .15, b = .55, c) { n = MOBILE ? n * .45 | 0 : n; for (let i = 0; i < n; i++) { const t = R() * TAU, d = Math.pow(R(), .7) * r, X = x + Math.cos(t) * d, Z = z + Math.sin(t) * d, w = ara(a, b) * (R() < .1 ? 1.6 : 1); if (C.roadDist(X, Z).d < 2.6) continue; this.qoy(X, ground(X, Z) + w * .1, Z, w, w * ara(.3, .6), w * ara(.6, 1), R() * TAU, c?.[R() * c.length | 0], ara(-.35, .35), ara(-.35, .35)); } }
  /** yamacda üzə çıxan lay: hündürlük xətti boyunca yastı plitələr */
  lay(x, z, n, c) { let t = 0; for (let i = 0; i < n; i++) { const N = C.normalAt(x, z, 12), q = Math.hypot(N.x, N.z) || 1, ux = -N.z / q, uz = N.x / q; t += ara(.6, 1.5); x += ux * ara(.7, 1.5); z += uz * ara(.7, 1.5); if (R() < .16) { x += ux * 3; z += uz * 3; continue; } if (C.roadDist(x, z).d < 4) continue; for (let k = 0; k < 2; k++) this.qoy(x, ground(x, z) + k * .28 - .02, z, ara(1, 2.4), ara(.2, .36), ara(.8, 1.5), -Math.atan2(uz, ux) + ara(-.15, .15), c[R() * c.length | 0], ara(-.08, .08), ara(-.08, .08)); } }
}
/* quru kollar */
function kol(s, P) { const g = new THREE.IcosahedronGeometry(1, 1), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const k = .7 + .5 * Math.abs(Math.sin(a.getX(i) * 9 + a.getZ(i) * 13 + a.getY(i) * 7)); a.setXYZ(i, a.getX(i) * k, a.getY(i) * k * .6, a.getZ(i) * k); } g.computeVertexNormals(); const m = new THREE.InstancedMesh(g, mat(), P.length), o = new THREE.Object3D(), c = new THREE.Color(), [x0, z0] = P[0]; m.position.set(x0, 0, z0); P.forEach(([x, z, r], i) => { o.position.set(x - x0, ground(x, z) + r * .2, z - z0); o.rotation.y = R() * 6; o.scale.setScalar(r); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(['#85806a', '#737360', '#968f78'][i % 3])); }); m.receiveShadow = true; m.computeBoundingSphere(); s.add(m); }
const kollar = (x, z, r, n) => Array.from({ length: MOBILE ? n >> 1 : n }, () => { const t = R() * TAU, d = Math.sqrt(R()) * r; return [x + Math.cos(t) * d, z + Math.sin(t) * d, ara(.18, .5)]; });
const daire = (x, z, a, b, n = 14) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU, k = 1 + .16 * Math.sin(t * 3 + x) + .1 * Math.sin(t * 5); return [x + Math.cos(t) * a * k, z + Math.sin(t) * b * k]; });
/* künclər arası otaqlar: U boyunca nu, V boyunca nv göz */
function otaqlar(D, [a, b, d], nu, nv, h) { const P = (u, v) => [a[0] + (b[0] - a[0]) * u + (d[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (d[1] - a[1]) * v], H = () => [h * ara(.55, 1.15), h * ara(.55, 1.15)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), W = Math.hypot(d[0] - a[0], d[1] - a[1]);
  for (let j = 0; j <= nv; j++) for (let i = 0; i < nu; i++) { const k = .55 / (L / nu), ic = j > 0 && j < nv; /* qapı yeri */ if (ic || j === nv && i % 2 === 0) { D.divar(P(i / nu, j / nv), P((i + .34) / nu, j / nv), H()); D.divar(P((i + .34 + k * 1.9) / nu, j / nv), P((i + 1) / nu, j / nv), H()); } else D.divar(P(i / nu, j / nv), P((i + 1) / nu, j / nv), H()); }
  for (let i = 0; i <= nu; i++) for (let j = 0; j < nv; j++) D.divar(P(i / nu, j / nv), P(i / nu, (j + 1) / nv), H()); }

function qazinti(s) {
  const D = new Das(), AG = '#c9bb9c';
  for (const [x, z, a, b] of [[-15037, -3797, 15, 12], [-15046, -3826, 12, 9], [-14988, -3833, 13, 10], [-15156, -3793, 10, 9]]) torpaq(s, daire(x, z, a, b), { col: AG, yum: 5, yol: 2 });
  otaqlar(D, [[-15043.7, -3804.4], [-15028.6, -3798.6], [-15047, -3792.8]], 3, 2, 1.25);
  otaqlar(D, [[-15052, -3833], [-15039.5, -3821.5], [-15055, -3829]], 4, 1, 1);
  otaqlar(D, [[-14996, -3836], [-14980, -3838.5], [-14992.5, -3827.5]], 3, 2, 1.1);
  /* torpaqdan azca görünən köhnə divarlar */ for (const [a, b] of [[[-15064, -3812], [-15056, -3806]], [[-15020, -3812], [-15009, -3809]], [[-15018, -3782], [-15010, -3786]], [[-15076, -3796], [-15068, -3788]], [[-15004, -3818], [-15001, -3810]]]) D.divar(a, b, [.45, .2]);
  for (const [x, z, r, n] of [[-15037, -3797, 17, 150], [-15046, -3826, 13, 110], [-14988, -3833, 14, 120]]) D.sep(x, z, r, n * 2, .12, .45); D.sep(-15040, -3805, 75, 1300, .12, .55);
  const Q = RENG.slice(4, 6).concat(RENG[1]); for (const [x, z] of [[-15085, -3835], [-15100, -3815], [-14985, -3800], [-14972, -3785]]) D.lay(x, z, 26, Q);
  D.bitir(s); kol(s, kollar(-15040, -3808, 70, 150));
}

/** Gilan türbəsi: altı yonma daşdan düzbucaqlı sərdabə, üstündə uçmuş kərpic qüllənin künc qalığı. Görünüş fotodan, yeri və ölçüsü təxminidir */
function turbe(s) {
  const [X, Z] = TURBE, E = 3.9, D = new Das(), S = new Site(s, X, Z, 0), m = S.m, ks = [-E, 0, E], al = Math.min(...ks.flatMap(u => ks.map(v => ground(X + u, Z + v)))), on = ground(X, Z + E), Y = Math.max(on + 2.35, ...ks.map(u => ground(X + u, Z - E) + .5)), BZ = ['#c2b8a0', '#d2c6a8', '#b5aa94', '#ddd0ae', '#c6b898'].map(c => new THREE.Color(c)), KR = ['#d9bd8c', '#cdae7c', '#e2c999', '#bf9f6e'].map(c => new THREE.Color(c));
  /* nüvə və cərgələr; qabaqda qapı boşluğu */ const H = Y - al + .5; for (const e of [-1, 1]) m.box(E - .55, H, .5, '#a89d86', { x: e * (E + .45) / 2, y: Y - H / 2, z: E - .32 }); m.box(E * 2 - .2, H, E * 2 - .9, '#a89d86', { y: Y - H / 2, z: -.35 }); m.box(1.1, Y - on - 1.75, .5, '#a89d86', { y: (Y + on + 1.75) / 2, z: E - .32 }); m.box(1, 1.8, .06, '#15100c', { y: on + .88, z: E - .42 }); C.addBox(X, Z, E, E, 0, Y);
  for (let y = Y - .24, j = 0; y > al - .4; y -= .5, j++) for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { let u = -E; while (u < E - .05) { let w = Math.min(ara(.9, 1.9), E - u); if (E - u - w < .5) w = E - u; const c = u + w / 2; let a = u, b = u + w; if (nz > 0 && y - .25 < on + 1.72 && a < .55 && b > -.55) { if (a < -.55) b = -.55; else if (b > .55) a = .55; else { u += w; continue; } } D.qoy(X + (nz ? (a + b) / 2 : nx * E), y, Z + (nz ? nz * E : (a + b) / 2), (b - a) * 1.06, .55, .36, nz ? 0 : PI / 2, BZ[R() * 5 | 0]); void c; u += w; } }
  D.qoy(X, on + 1.93, Z + E + .04, 1.9, .42, .44, 0, BZ[1]); for (let u = -E + .5; u < E; u += 1) for (let v = -E + .5; v < E; v += 1) D.qoy(X + u, Y + .03, Z + v, 1.1, .16, 1.1, R() * .1, BZ[R() * 5 | 0]);
  /* kərpic qalıq: künc hörgüsü, naxışlı taxça, künc sütunu */ const q0 = E - .3, kh = (a, b, h, z, d = .5) => { for (let y = 0, j = 0; y < h - .03; y += .13, j++) for (let u = a + (j % 2 ? -.13 : 0); u < b - .02; u += .27) { const l = Math.max(a, u), r = Math.min(b, u + .26); if (r - l > .05) m.box(r - l - .015, .115, d, '#' + KR[(j * 3 + (u * 7 | 0) + 40) % 4].getHexString(), { x: (l + r) / 2, y: Y + .16 + y, z }); } };
  kh(-E + .1, -E + .95, 1.75, q0); kh(-.05, .35, 1.5, q0); m.box(2.2, 1.9, .34, '#b39a72', { x: -1.4, y: Y + 1, z: q0 - .1 }); for (const x of [-2.9, -.08]) m.box(.1, 1.85, .56, '#d8bd8c', { x, y: Y + .98, z: q0 });
  for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) { const cx = -2.38 + i * .9, cy = Y + .56 + j * .86, r = .43; for (let k = 0; k < 8; k++) { const a = k * PI / 4 + PI / 8, t = a + PI * .75, x0 = Math.cos(a) * r, y0 = Math.sin(a) * r, x1 = Math.cos(t) * r, y1 = Math.sin(t) * r; m.box(Math.hypot(x1 - x0, y1 - y0) + .05, .055, .07, '#e0c797', { x: cx + (x0 + x1) / 2, y: cy + (y0 + y1) / 2, z: q0 + .1 + (k % 2) * .006, rz: Math.atan2(y1 - y0, x1 - x0) }); } m.box(.1, .1, .05, '#4b8f98', { x: cx, y: cy, z: q0 + .09, rz: PI / 4 }); }
  m.cyl(.3, .32, 1.55, '#cfb080', { x: .72, y: Y + .9, z: q0 }, 12); const u0 = [1.1, E - .1]; for (let u = u0[0]; u < u0[1]; u += .3) for (let y = 0; y < 1.25 - (u - u0[0]) * .3 + ara(-.15, .15); y += .2) D.qoy(X + u, Y + .2 + y, Z + q0 - .15, .36, .24, .6, R() * .3, KR[R() * 4 | 0]);
  for (let v = q0 - .3; v > -E + .4; v -= .26) for (let y = 0; y < 1.5 * Math.max(.12, (v + E) / (2 * E)) + ara(-.1, .12); y += .15) D.qoy(X - E + .35, Y + .18 + y, Z + v, .5, .17, .28, R() * .15, KR[R() * 4 | 0]);
  /* uçan hissənin ovuntusu və qapıya cığır */ D.sep(X + 2, Z - 1, 9, 160, .12, .4, KR.concat(BZ)); torpaq(s, daire(X, Z + 9, 3.4, 5.5), { col: '#c9bb9c', yum: 3, yol: 2 }); S.done(); D.bitir(s);
}

/** bürc: altı daş, üstü çiy kərpic, ortası uçub */
function burc(s) {
  const [X, Z] = BURC, y0 = Math.min(...[0, 1, 2, 3, 4, 5, 6, 7].map(i => ground(X + Math.cos(i * PI / 4) * 5, Z + Math.sin(i * PI / 4) * 5))), yc = ground(X, Z), D = new Das(), n = MOBILE ? 60 : 120, m = 22, P = [], K = [], UV = [], I = [], A = ['#75695a', '#958871', '#7f735f'].map(c => new THREE.Color(c)), q = new THREE.Color();
  /* üst kənar: iki qabaq çıxıntı, aralarında yəhər */ const ust = a => 7.2 - 3 * Math.pow(Math.max(0, Math.cos(a - 2.38)), 5) - 2 * Math.pow(Math.max(0, Math.cos(a + .76)), 4) + .14 * Math.sin(a * 9) + .1 * Math.sin(a * 23 + 1), r0 = (a, h) => 4.9 / Math.pow(Math.pow(Math.abs(Math.cos(a)), 5) + Math.pow(Math.abs(Math.sin(a)), 5), .2) * (1 - h * .016) + .05 * Math.sin(a * 17 + h * 7) + .04 * Math.sin(a * 47 - h * 11) + .05 * Math.sin(h * 13 + a * 5) + (h > 5.9 ? .2 : 0);
  const b = yc - y0 + 1; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = i / n * TAU, H = ust(a), t = j / m, ic = t > .62, v = ic ? 1 - (t - .62) / .38 : t / .6, h = ic ? H * v : lerp(-b, H, Math.min(1, v)), r = ic ? r0(a, h) - 1.5 - .3 * Math.sin(a * 5) * (1 - v) : r0(a, h) - (v > .95 ? .2 : 0); P.push(Math.cos(a) * r, h, Math.sin(a) * r); q.copy(h < 2.7 + .5 * Math.sin(a * 4) ? A[0] : h > H - .5 ? A[2] : A[1]).multiplyScalar(.88 + .07 * Math.sin(h * 21) + ara(-.06, .06) + (ic ? -.14 : 0)); K.push(q.r, q.g, q.b); UV.push(a * 1.6, h * .5); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, d = a + n + 1; I.push(a, d, a + 1, a + 1, d, d + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); mat().map.wrapS = mat().map.wrapT = THREE.RepeatWrapping; g.setIndex(I); g.computeVertexNormals(); const M = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, map: mat().map, side: THREE.DoubleSide })); M.position.set(X, yc, Z); M.castShadow = M.receiveShadow = true; s.add(M);
  C.addBox(X, Z, 4.8, 4.8, 0, yc + 6);
  /* altdakı daş üzlük */ for (let a = 0; a < TAU; a += MOBILE ? .2 : .11) for (let h = -b + .1; h < 2.2 + .6 * Math.sin(a * 4); h += .3) { const r = r0(a, h) - .02, t = a + ara(-.03, .03), e = r0(a + .02, h), N = Math.atan2(Math.sin(a + .02) * e - Math.sin(a) * r, Math.cos(a + .02) * e - Math.cos(a) * r); D.qoy(X + Math.cos(t) * r, yc + h, Z + Math.sin(t) * r, ara(.45, .8), ara(.22, .32), .34, -N, RENG[[3, 4, 1, 5][R() * 4 | 0]]); }
  torpaq(s, daire(-15148, -3618, 15, 11), { col: '#d8ccb0', yum: 4, yol: 2 }); /* qala divarının qalıqları daraq boyunca */ for (const [p, k, h] of [[[-15180, -3593], [-15190, -3580], [1.5, .5]], [[-15160, -3616], [-15152, -3627], [1.3, .4]], [[-15197, -3571], [-15204, -3561], [.8, .3]], [[-15140, -3640], [-15131, -3650], [.9, .3]]]) D.divar(p, k, h, 1.1);
  D.sep(X, Z, 20, 700, .15, .6); D.sep(X, Z, 65, 1100, .12, .5); const Q = RENG.slice(4, 6).concat(RENG[0]); for (const [x, z] of [[-15205, -3600], [-15190, -3625], [-15215, -3575], [-15140, -3590]]) D.lay(x, z, 24, Q);
  D.bitir(s); kol(s, kollar(X, Z, 55, 90));
}

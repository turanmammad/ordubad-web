// Qapıcıq zirvəsi (3904 m): relyef 32 m-lik açıq hündürlük məlumatından, örtük Sentinel-2-dən, qar ləkələri peykdən; zirvənin ucu və xırda qaya qırışları hesablanıb
import * as THREE from 'three';
import * as C from './core.js';
import * as W from './world.js';
import * as DR from './dere.js';
const { ground, lerp, clamp, smooth, MOBILE } = C, TAU = Math.PI * 2, UC = [-1808, -27848, 3904], Z0 = { x: -3856, z: -29896, c: 16, n: 257 };
const R = (s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296))(3904), ara = (a, b) => lerp(a, b, R());
let D = null, im = null; export const oxu = (b, i) => { D = new Uint16Array(b); im = i; };
const qat = (a, b, c, d, t) => b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
const dem = (u, v) => { const i = Math.floor(u), j = Math.floor(v), s = k => { const q = clamp(j + k, 0, 128) * 129, p = a => D[q + clamp(i + a, 0, 128)] / 10; return qat(p(-1), p(0), p(1), p(2), u - i); }; return qat(s(-1), s(0), s(1), s(2), v - j); };
export function yollar() {
  if (!D) return; const { x: x0, z: z0, c, n } = Z0, size = c * (n - 1), g = { name: 'z15', x0, z0, cell: c, n, q: .1, size, H: new Float32Array(n * n), zi: 15, kic: true, im }, r = v => 1 - Math.abs(Math.sin(v));
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = x0 + i * c, z = z0 + j * c, u = i / 2, v = j / 2, h = dem(u, v), gx = (dem(u + .5, v) - dem(u - .5, v)) / 32, gz = (dem(u, v + .5) - dem(u, v - .5)) / 32, m = Math.hypot(gx, gz), e = Math.min(i, j, n - 1 - i, n - 1 - j) * c, d = Math.hypot(x - UC[0], z - UC[1]);
    /* tor iti tini yumşaldır: qabarıq yerlər azca qaldırılır, sıldırımda qırışlar əlavə olunur */
    const eg = h - (dem(u - 2, v) + dem(u + 2, v) + dem(u, v - 2) + dem(u, v + 2)) / 4, eb = h - (dem(u - 6, v) + dem(u + 6, v) + dem(u, v - 6) + dem(u, v + 6)) / 4, q = smooth(.45, .95, m), a = x * .7 + z * .6; let y = h + clamp(eg, -10, 20) * .8 + clamp(eb, -25, 60) * .3 * smooth(3300, 3600, h) + q * (11 * r(a * .021 + Math.sin(z * .008) * 2) + 7 * r(x * .05 - z * .043 + h * .01) - 9);
    y = lerp(y, UC[2] - d * .62 - 5 * r(Math.atan2(z - UC[1], x - UC[0]) * 2.5) * smooth(10, 50, d), 1 - smooth(20, 150, d)); y = Math.min(y, UC[2] - d * .12); if (d < 1) y = UC[2];
    g.H[j * n + i] = lerp(ground(Math.min(x, x0 + size - .01), Math.min(z, z0 + size - .01)), y, smooth(0, 320, e)); }
  C.RAY.push(g); C.ZONES.push(g); D = null; W.agacsiz.push([UC[0], UC[1], 1700]); /* 3000 m-dən yuxarı: ağac yoxdur */
}
/* silsilədə və altındakı səpintidə iri qaya parçaları */
const KOK = [[-1808, -27848], [-1880, -27870], [-2080, -27960], [-2450, -28100]], SEN = [[-1808, -27848], [-1750, -27500], [-1740, -27150]], SIM = [[-1808, -27848], [-1690, -28050], [-1550, -28230]];
function qayalar(s) {
  const L = [[], []], o = new THREE.Object3D(), c = new THREE.Color(), REN = ['#5d5750', '#6e675e', '#4c4844', '#7b7062', '#665a4e'];
  for (let i = 0; i < (MOBILE ? 380 : 1000); i++) { const K = [KOK, SEN, SIM][i % 3], k = R() < .35 ? 0 : R() * (K.length - 1) | 0, t = k ? R() : R() ** 2, yan = (R() + R() - 1) * 75, [a, b] = K[k], X = K[k + 1][0] - a, Z = K[k + 1][1] - b, l = Math.hypot(X, Z), x = a + X * t - Z / l * yan, z = b + Z * t + X / l * yan; if (Math.hypot(x - UC[0], z - UC[1]) < 7) continue;
    const w = ara(.5, 1.6) + (R() < .2 ? ara(1, 4) : 0); o.position.set(x - UC[0], ground(x, z) + w * .1, z - UC[1]); o.rotation.set(ara(-.6, .6), R() * TAU, ara(-.6, .6)); o.scale.set(w, w * ara(.5, 1.1), w * ara(.6, 1)); o.updateMatrix(); L[R() * 2 | 0].push([o.matrix.clone(), REN[R() * 5 | 0]]); }
  L.forEach((l, i) => { const m = new THREE.InstancedMesh(DR.geo()[i], DR.das(), l.length); m.position.set(UC[0], 0, UC[1]); l.forEach(([M, k], n) => { m.setMatrixAt(n, M); m.setColorAt(n, c.set(k).multiplyScalar(ara(.9, 1.4))); }); m.castShadow = !MOBILE; m.receiveShadow = true; m.computeBoundingSphere(); s.add(m); });
}
export const YERLER = [{ x: UC[0], z: UC[1], r: 700, f: qayalar }];
export const AT = { zirve: ['Qapıcıq zirvəsi, 3904 m', 'Mount Gapyjyg summit, 3904 m', -1822, -27842, 1.2, 0] };

// Dübəndi çayı: Ordubad çayının şəhər içindəki hissəsi. Xətt OSM-dən, açıq çınqıl yatağı peykdən, köpüklü su, iri boz daşlar və sıx yaşıl sahil fotodan; daşların və kolların tək-tək yeri təxminidir
import * as THREE from 'three';
import * as C from './core.js';
import { torpaq } from './zemin.js';
import * as W from './world.js';
import { Das } from './xaraba.js';
const { ground, lerp, clamp, smooth, MOBILE } = C, TAU = Math.PI * 2;
const R = (s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296))(7351), ara = (a, b) => lerp(a, b, R());
/* xəttin istirahət məkanının altından keçən son hissəsi onu qərbdən dolanır */
const XETT = [[-272, -1014], [-253, -973], [-247, -895], [-232, -814], [-195, -742], [-190, -684], [-211, -656], [-229, -608], [-231, -562], [-268, -494], [-263, -467], [-187, -351], [-176, -312], [-173, -284], [-172, -262], [-163, -243], [-147, -229], [-142, -224]], N = 45;
const oz = (x, z) => x > -330 && x < -130 && z < -223;
/* su eni: dar axın, açıq yataqda bir az enli */
const en = d => 2.9 + .7 * Math.sin(d * .071) + .5 * Math.sin(d * .19 + 1), aciq = z => smooth(-425, -385, z) * (1 - smooth(-300, -270, z));
/* künclər yumşalır, xətt yüngülcə əyilir */
const X = (() => { const k = new THREE.CatmullRomCurve3(XETT.map(q => new THREE.Vector3(q[0], 0, q[1])), false, 'centripetal'), L = k.getLength(), n = Math.round(L / 2); return Array.from({ length: n + 1 }, (_, i) => { const u = i / n, q = k.getPointAt(u), t = k.getTangentAt(u), d = u * L, m = 1.3 * Math.sin(d * .11) * smooth(0, 20, d) * smooth(0, 30, L - d); return { x: q.x - t.z * m, z: q.z + t.x * m, tx: t.x, tz: t.z, d, w: en(d) }; }); })();
export const YERLER = []; for (let i = 0; i < X.length - 1; i += N) { const a = X.slice(i, i + N + 1), c = a[a.length >> 1]; YERLER.push({ x: c.x, z: c.z, r: 55, f: s => hisse(s, a) }); }
export const AT = { dere: ['Dübəndi çayı', 'Dubandi stream', -204, -392, 2.6, 16] };
export function yollar() {
  const w = C.waters.find(w => w.some(q => Math.abs(q[0] + 190) < 4 && Math.abs(q[1] + 684) < 4)); if (w) w.oz = oz;
  for (let i = 0; i < X.length; i += 3) W.agacsiz.push([X[i].x, X[i].z, 3.4 + 4 * aciq(X[i].z)]);
}
/* ---- su: iki qat axan naxış ---- */
let su; export function suMat() {
  if (su) return su; const qat = (bas, n, a, op) => { const k = document.createElement('canvas'); k.width = 128; k.height = 512; const g = k.getContext('2d'); if (bas) { g.fillStyle = bas; g.fillRect(0, 0, 128, 512); } for (let i = 0; i < n; i++) { const x = R() * 128, y = R() * 512, h = 8 + R() * 46, v = 205 + R() * 50 | 0; g.strokeStyle = `rgba(${v},${v + 3},${v},${a * (.3 + R() * .7)})`; g.lineWidth = 1 + R() * 4; for (const o of [-512, 0, 512]) { g.beginPath(); g.moveTo(x, y + o); g.quadraticCurveTo(x + R() * 14 - 7, y + o + h / 2, x + R() * 10 - 5, y + o + h); g.stroke(); } } const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return new THREE.MeshLambertMaterial({ map: t, vertexColors: true, transparent: true, opacity: op, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }); };
  return su = [qat('#8b958d', 300, .5, .96), qat(null, 330, .95, 1)];
}
export function tick(dt) { if (su) { su[0].map.offset.y -= dt * .16; su[1].map.offset.y -= dt * .3; } }
const kes = (a, s, o) => [a.x - a.tz * s * o, a.z + a.tx * s * o];
export function axin(s, A) {
  const P = [], U = [], K = [], I = [], x0 = A[0].x, z0 = A[0].z, V = [-1, -.72, 0, .72, 1];
  A.forEach((a, i) => { const y = Math.min(ground(...kes(a, 1, 0)), ground(...kes(a, 1, a.w / 2)) + .1, ground(...kes(a, -1, a.w / 2)) + .1); V.forEach(v => { const [x, z] = kes(a, 1, v * a.w / 2); P.push(x - x0, Math.max(y, ground(x, z)) + .15, z - z0); U.push(v * a.w / 5, -a.d / 7); K.push(1, 1, 1, Math.abs(v) > .9 ? 0 : 1); }); if (i) for (let j = 0; j < 4; j++) { const e = i * 5 + j, b = e - 5; I.push(b, e, b + 1, b + 1, e, e + 1); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 4)); g.setIndex(I); g.computeVertexNormals(); const N = g.attributes.normal; if (N.getY(0) < 0) { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; g.setIndex(I); g.computeVertexNormals(); }
  suMat().forEach((m, i) => { const o = new THREE.Mesh(g, m); o.position.set(x0, 0, z0); o.renderOrder = 2 + i; o.receiveShadow = true; s.add(o); });
}
/* ---- yumru çay daşları ---- */
let GE, dm; const DAS = ['#b9b7af', '#a8a69e', '#c6c2b6', '#98978f', '#aea595', '#b4aea4'].map(c => new THREE.Color(c));
export const geo = () => GE ||= [0, 1].map(k => { const g = new THREE.IcosahedronGeometry(.5, 2), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), q = 1 + .17 * Math.sin(x * 7 + k * 3 + y * 4) + .13 * Math.sin(z * 9 - y * 6 + k); a.setXYZ(i, clamp(x * q, -.44, .44), clamp(y * q, -.4, .36), clamp(z * q, -.43, .43)); } g.computeVertexNormals(); /* üzlər arası yumşaq keçid */ const H = {}, n = g.attributes.normal; for (let p = 0; p < 2; p++) for (let i = 0; i < a.count; i++) { const e = [a.getX(i), a.getY(i), a.getZ(i)].map(v => v.toFixed(3)).join(), h = H[e] ||= new THREE.Vector3(); if (p) { const v = h.clone().normalize(); n.setXYZ(i, v.x, v.y, v.z); } else h.add(new THREE.Vector3().fromBufferAttribute(n, i)); } return g; });
export const das = () => dm ||= (() => { const k = document.createElement('canvas'); k.width = k.height = 128; const g = k.getContext('2d'); g.fillStyle = '#dedede'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 2200; i++) { const v = R() * 255 | 0; g.fillStyle = `rgba(${v},${v},${v},.13)`; g.fillRect(R() * 128, R() * 128, 1 + R() * 4, 1 + R() * 3); } const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshLambertMaterial({ map: t }); })();
export function daslar(s, A) {
  const L = [[], []], o = new THREE.Object3D(), x0 = A[0].x, z0 = A[0].z, qoy = (x, z, w, b) => { if (C.roadDist(x, z).d < .8) return; const h = w * ara(.5, .85); o.position.set(x - x0, ground(x, z) + h * b, z - z0); o.rotation.set(ara(-.3, .3), R() * TAU, ara(-.3, .3)); o.scale.set(w, h, w * ara(.65, 1)); o.updateMatrix(); L[R() * 2 | 0].push([o.matrix.clone(), DAS[R() * DAS.length | 0], ara(.8, 1.1)]); }, q = MOBILE ? .4 : 1;
  for (const a of A) { const ac = a.ac ?? aciq(a.z); for (const e of [-1, 1]) {
    /* su kənarı cərgəsi */ for (let i = 0; i < 2; i++) if (R() < q + .1) qoy(...kes(a, e, a.w / 2 + ara(-.25, .9)), ara(.45, 1.15), .2);
    if (R() < .24 * q) qoy(...kes(a, e, a.w / 2 + ara(.3, 2.2)), ara(1.3, 2.5), .22);
    /* çınqıl */ for (let i = 0; i < (5 + 7 * ac) * q; i++) qoy(...kes(a, e, a.w / 2 + Math.pow(R(), .8) * (2.6 + 4.5 * ac)), ara(.12, .42), .12); }
    if (R() < .2) qoy(...kes(a, 1, ara(-.35, .35) * a.w), ara(.4, 1), .22); }
  const c = new THREE.Color(); L.forEach((l, i) => { if (!l.length) return; const m = new THREE.InstancedMesh(geo()[i], das(), l.length); m.position.set(x0, 0, z0); l.forEach(([M, k, v], n) => { m.setMatrixAt(n, M); m.setColorAt(n, c.copy(k).multiplyScalar(v)); }); m.castShadow = !MOBILE; m.receiveShadow = true; m.computeBoundingSphere(); s.add(m); });
}
/* ---- sahil: kollar və çinar, söyüd kölgəsi ---- */
const evde = (x, z, r) => C.rblocks.some(q => Math.abs(q[0] - x) < 30 && Math.abs(q[1] - z) < 30 && Math.hypot(q[0] - x, q[1] - z) < Math.hypot(q[2], q[3]) / 2 + r) || C.pushOut(x, z, r);
export function yasil(s, A) {
  const K = [[], []], x0 = A[0].x, z0 = A[0].z, o = new THREE.Object3D(), c = new THREE.Color(), dub = (x, z) => Math.hypot(x + 150, z + 262) < 21, at = (k, x, z, h, w, b) => { if (C.roadDist(x, z).d < (k ? 2.4 : 1) || dub(x, z) || evde(x, z, k ? 2 : .5)) return; K[k].push([x, ground(x, z) - b * h, z, h, w]); };
  A.forEach((a, i) => { const ac = a.ac ?? aciq(a.z); for (const e of [-1, 1]) {
    for (let j = 0; j < (MOBILE ? 1 : 2); j++) if (R() < .8 - .45 * ac) { const h = ara(1, 2.3); at(0, ...kes(a, e, a.w / 2 + ara(1.7, 4.6) + 5 * ac), h, h * ara(1, 1.4), .34); }
    if (i % (MOBILE ? 6 : 4) === (e > 0 ? 0 : 2) && R() < .85 - .6 * ac) { const h = ara(6.5, 10); at(1, ...kes(a, e, a.w / 2 + ara(4, 8) + 4 * ac), h, h * ara(.85, 1.15), .02); } } });
  K.forEach((l, k) => { if (!l.length) return; const m = new THREE.InstancedMesh(W.TG[k ? 2 : 0], W.treeMat, l.length); m.position.set(x0, 0, z0); l.forEach(([x, y, z, h, w], i) => { o.position.set(x - x0, y, z - z0); o.rotation.set(0, R() * TAU, 0); o.scale.set(w, h, w); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setHSL(.2 + R() * .05, .3 + R() * .15, .5 + R() * .12)); }); m.castShadow = !!k; m.computeBoundingSphere(); s.add(m); });
}
export function yataq(s, A) {
  /* çınqıl zolağı, 30 m-lik parçalarla */ for (let i = 0; i < A.length - 1; i += 15) { const a = A.slice(Math.max(0, i - 2), i + 18), r = q => q.w / 2 + 2.6 + 4.5 * (q.ac ?? aciq(q.z)) + .8 * Math.sin(q.d * .3); torpaq(s, [...a.map(q => kes(q, 1, r(q))), ...a.map(q => kes(q, -1, r(q))).reverse()], { col: '#a7a294', yum: 1.8, yol: .3 }); }
}
function hisse(s, A) {
  yataq(s, A); axin(s, A); daslar(s, A); yasil(s, A);
  /* körpü yanında daş hörgülü kanal */ const D = new Das(); let v = 0; for (let i = 0; i + 4 < A.length; i += 4) { const a = A[i], b = A[i + 4], m = A[i + 2], d = C.roadDist(m.x, m.z).d; if (d > 11 || d < 3.2) continue; v = 1; for (const e of [-1, 1]) D.divar(kes(a, e, a.w / 2 + .5), kes(b, e, b.w / 2 + .5), [.75, .75], .45); } if (v) D.bitir(s);
}

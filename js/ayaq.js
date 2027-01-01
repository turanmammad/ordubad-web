// Ayağın altındakı real səth: yaxındakı meşlərə yuxarıdan şüa salınır (plitə, bazar döşəməsi, pilləkən, səki)
import * as THREE from 'three';
import * as C from './core.js';
const rc = new THREE.Raycaster(), D = new THREE.Vector3(0, -1, 0), O = new THREE.Vector3(), B = new THREE.Sphere(); let scene = null, near = [], at = [1e9, 0], tm = 0;
export const Q = { due: 0 };
export const init = s => { scene = s; };
/** ətrafdakı möhkəm meşlərin siyahısı (adam, maşın, ağac, təkrarlanan xırda şeylər çıxılır) */
export function refresh(x, z, dt) { if (!scene) return; tm -= dt; if (tm > 0 && Math.hypot(x - at[0], z - at[1]) < 25) return; tm = 1.6; at = [x, z]; near = []; const go = o => { if (!o.visible) return; if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh) { const g = o.geometry, p = g.attributes.position, m = o.material; if (p && p.count > 3 && !g.attributes.aF && !m.isShaderMaterial && !(m.transparent && m.opacity < .9) && !m.alphaTest && !o.userData.noFoot) { if (!g.boundingSphere) g.computeBoundingSphere(); B.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if (B.radius < 1500 && Math.hypot(B.center.x - x, B.center.z - z) < B.radius + 70) near.push({ o, x: B.center.x, z: B.center.z, r: B.radius, n: (g.index ? g.index.count : p.count) / 3 }); } } for (const c of o.children) go(c); }; for (const c of scene.children) go(c); const S = new Set(near.map(q => q.o)); for (const M of [GRID, JOBS]) for (const o of M.keys()) if (!S.has(o)) M.delete(o); for (const q of near) if (q.n > HV) { const G = GRID.get(q.o); if ((!G || Math.hypot(G.x - x, G.z - z) >= PM) && !JOBS.has(q.o)) JOBS.set(q.o, gridMake(q.o, x, z)); } }
/** ağır meşlərin cədvəli kadr başına ən çox `ms` millisaniyə qurulur (əvvəl bir kadrda bütöv qurulub 40-60 ms donma verirdi) */
export function work(ms) { if (!JOBS.size) return; const t = performance.now(); for (const [o, it] of JOBS) { do { if (it.next().done) { JOBS.delete(o); break; } } while (performance.now() - t < ms); if (performance.now() - t >= ms) return; } }
/** (x,z)-də y-dən yuxarı ən çox `up` metr olan ən üst səth; yoxdursa null. `lazy`: cədvəl hələ qurulmayıbsa gözləmir, undefined qaytarır */
export function probe(x, z, y, up = .75, lazy) {
  if (!near.length) return null; const top = y + up, bot = y + up - (up + 1.2); let best = null; const L = near.filter(q => Math.hypot(q.x - x, q.z - z) <= q.r + .1); if (lazy) for (const q of L) if (q.n > HV && !covers(GRID.get(q.o), x, z)) return undefined;
  rc.set(O.set(x, top, z), D); rc.far = up + 1.2;
  for (const { o, n } of L) { if (n > HV) { const h = gridHit(o, x, z, top, bot); if (h !== null && (best === null || h > best)) best = h; continue; } HIT.length = 0; o.raycast(rc, HIT); for (const q of HIT) if (q.distance <= rc.far && (best === null || q.point.y > best)) best = q.point.y; } return best !== null && best < C.foot(x, z) - .3 ? null : best; /* relyefin altında qalan bünövrə ayaqaltı deyil */
}
/* ağır meş (bazar tövlələri ~200k üçbucaq) üçün bir dəfəlik 2 m-lik xana cədvəli: şaquli şüa yalnız öz xanasındakı üçbucaqları yoxlayır (əvvəl hər yoxlama ~5 ms idi) */
const HIT = [], GS = 2, HV = 1500, GRID = new Map(), JOBS = new Map(), V0 = new THREE.Vector3();
/* Yalnız oyunçunun ətrafındakı PR metrlik hissə cədvəllənir: bütöv meş üçün cədvəl (relyef xanası, uzun yol) yüzlərlə MB tuturdu və heç vaxt silinmirdi */
const PR = 150, PM = 70, covers = (G, x, z) => G && Math.abs(G.x - x) < PR - GS && Math.abs(G.z - z) < PR - GS;
function gridOf(o, x, z) { const G = GRID.get(o); if (covers(G, x, z)) return G; for (const it = gridMake(o, at[0], at[1]); !it.next().done;); JOBS.delete(o); return GRID.get(o); }
function* gridMake(o, X, Z) {
  const g = o.geometry, P = g.attributes.position, I = g.index, n = (I ? I.count : P.count) / 3, cells = new Map(), sd = o.material.side; let T = new Float64Array(4608), tn = 0; o.updateMatrixWorld(); const e = o.matrixWorld.elements, A = P.array, fast = P.itemSize === 3 && !P.isInterleavedBufferAttribute && !P.normalized, v = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let t = 0; t < n; t++) {
    if (t % 512 === 511) yield;
    for (let q = 0; q < 3; q++) { const i = I ? I.array[t * 3 + q] : t * 3 + q; let x, y, z; if (fast) { x = A[i * 3]; y = A[i * 3 + 1]; z = A[i * 3 + 2]; } else { V0.fromBufferAttribute(P, i); x = V0.x; y = V0.y; z = V0.z; } v[q * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; v[q * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; v[q * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
    const ax = v[0], az = v[2], bx = v[3], bz = v[5], cx = v[6], cz = v[8], lx = Math.min(ax, bx, cx), hx = Math.max(ax, bx, cx), lz = Math.min(az, bz, cz), hz = Math.max(az, bz, cz); if (hx < X - PR || lx > X + PR || hz < Z - PR || lz > Z + PR) continue;
    const ny = -((bx - ax) * (cz - az) - (bz - az) * (cx - ax)); if (Math.abs(ny) < 1e-6 || (sd === 0 && ny < 0) || (sd === 1 && ny > 0)) continue; /* üz tərəfi: Raycaster kimi */
    const id = tn; if (tn + 9 > T.length) { const q = new Float64Array(T.length * 2); q.set(T); T = q; } T.set(v, tn); tn += 9; const x0 = Math.floor(Math.max(lx, X - PR) / GS), x1 = Math.floor(Math.min(hx, X + PR) / GS), z0 = Math.floor(Math.max(lz, Z - PR) / GS), z1 = Math.floor(Math.min(hz, Z + PR) / GS); for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const k = i * 100003 + j, L = cells.get(k); if (L) L.push(id); else cells.set(k, [id]); }
  }
  GRID.set(o, { W: T.slice(0, tn), cells, x: X, z: Z });
}
function gridHit(o, x, z, top, bot) { const { W, cells } = gridOf(o, x, z), L = cells.get(Math.floor(x / GS) * 100003 + Math.floor(z / GS)); if (!L) return null; let best = null; for (let i = 0; i < L.length; i++) { const a = L[i], b = a + 3, c = a + 6, ax = W[a], az = W[a + 2], e1x = W[b] - ax, e1z = W[b + 2] - az, e2x = W[c] - ax, e2z = W[c + 2] - az, d = e1x * e2z - e1z * e2x, px = x - ax, pz = z - az, u = (px * e2z - pz * e2x) / d, v = (e1x * pz - e1z * px) / d; if (u < 0 || v < 0 || u + v > 1) continue; const y = W[a + 1] + u * (W[b + 1] - W[a + 1]) + v * (W[c + 1] - W[a + 1]); if (y <= top && y >= bot && (best === null || y > best)) best = y; } return best; }

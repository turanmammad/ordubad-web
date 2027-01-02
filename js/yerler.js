// Tanınmış yerlərin mərkəzi: hər bölgənin öz faylı var, burada yığılır. Ağır tikililər yalnız kamera yaxınlaşanda qurulur
// Bölgə faylı bunları ixrac edə bilər: RELYEF [{x,z,r0,r1,y}|{P,e,y}] · yollar() · YERLER [{x,z,r,f(scene)}] · tick(dt,cam,t,night) · AT {ad:[az,en,x,z,ry,məsafə]}
import * as C from './core.js';
import * as CT from './city.js';
import * as NX from './nax.js';
import * as N2 from './nax2.js';
import * as GR from './giris.js';
import * as YS from './yolsat.js';
import * as QL from './qala.js';
import * as DZ from './duzdag.js';
import * as MZ from './merkez.js';
import * as K1 from './kend1.js';
import * as K2 from './kend2.js';
import * as CX from './cixis.js';
import * as KH from './kehf.js';
import * as HY from './kendhey.js';
import * as TV from './tivi.js';
import * as ST from './stansiya.js';
import * as XG from './xaraba.js';
import * as DR from './dere.js';
import * as TB from './tebiet.js';
import * as ZR from './zirve.js';
import * as DS from './duzsaxta.js';
import * as NA from './nxabide.js';
import * as NB from './nxbina.js';
import * as N3 from './nxbina2.js';
import * as T2 from './tebiet2.js';
import * as BQ from './babek.js';
import * as BC from './bilcay.js';
import * as BM from './bilmrk.js';
import * as CM from './cimme.js';
const B = [NX, N2, GR, YS, QL, DZ, MZ, K1, K2, CX, KH, HY, TV, ST, XG, DR, TB, ZR, DS, NA, NB, N3, T2, BQ, BC, BM, CM], { lerp, clamp } = C, dist = (P, x, z) => { let m = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[j], u = P[i][0] - a, v = P[i][1] - b, t = clamp(((x - a) * u + (z - b) * v) / (u * u + v * v || 1), 0, 1); m = Math.min(m, Math.hypot(a + u * t - x, b + v * t - z)); } return m; };
/** yollar indekslənməzdən və kənd evləri oxunmazdan əvvəl */
export const yollar = () => { B.forEach(m => m.yollar?.()); for (const q of CM.YERLER) Q.push({ r: 60, ...q, o: null }); };   // çay və göllərin yeri yollar oxunandan sonra bilinir
/** carve-dən sonra: meydanların altı hamarlanır. y ədəd və ya f(x,z,köhnə) ola bilər */
export function relyef() {
  B.forEach(m => m.evler?.());
  for (const m of B) for (const q of m.RELYEF || []) { const X = q.P ? q.P.map(p => p[0]) : [q.x], Z = q.P ? q.P.map(p => p[1]) : [q.z], e = q.P ? q.e ?? 40 : q.r1, x0 = Math.min(...X) - e, x1 = Math.max(...X) + e, z0 = Math.min(...Z) - e, z1 = Math.max(...Z) + e;
    for (const g of [...C.GRIDS, ...C.RAY]) for (let j = Math.max(0, Math.ceil((z0 - g.z0) / g.cell)); j < Math.min(g.n, (z1 - g.z0) / g.cell); j++) for (let i = Math.max(0, Math.ceil((x0 - g.x0) / g.cell)); i < Math.min(g.n, (x1 - g.x0) / g.cell); i++) {
      const x = g.x0 + i * g.cell, z = g.z0 + j * g.cell, d = q.P ? (C.inPoly(q.P, x, z) ? 0 : dist(q.P, x, z)) : Math.max(0, Math.hypot(x - q.x, z - q.z) - q.r0), t = clamp(1 - d / (q.P ? e : q.r1 - q.r0), 0, 1); if (!t) continue;
      const k = j * g.n + i, h = g.H[k]; g.H[k] = lerp(h, typeof q.y === 'function' ? q.y(x, z, h) : q.y, t * t * (3 - 2 * t)); } } }
const Q = B.flatMap(m => m.YERLER || []).map(q => ({ r: 60, ...q, o: null })), QUR = C.MOBILE ? 900 : 1700, GOR = C.MOBILE ? 1500 : 3200; let sc = null;
export const build = scene => { sc = scene; };
const qur = q => { const n = sc.children.length; try { q.f(sc); } catch (e) { console.error(e); } CT.plant(sc); q.o = sc.children.slice(n); };
/** sınaq və ilk kadr üçün: nöqtənin ətrafını dərhal qur */
export function hazir(x, z, r = 400) { if (sc) for (const q of Q) if (!q.o && Math.hypot(q.x - x, q.z - z) < r + q.r) qur(q); }
let say = 0;
export function tick(dt, cam, t, night) { const { x, y, z } = cam.position; let bir = null, en = 1e9;
  if (++say % 6 === 0) for (const q of Q) { const d = Math.hypot(q.x - x, q.z - z, y > 2600 ? y - 2600 : 0) - q.r; if (!q.o) { if (d < en && d < (q.q || QUR)) { bir = q; en = d; } } else { const v = d < (q.q ? q.q * 1.6 : GOR); if (q.v !== v) { q.v = v; for (const o of q.o) o.visible = v; } } }
  if (bir) qur(bir);   // ən yaxın yer birinci qurulur
  for (const m of B) m.tick?.(dt, cam, t, night); }
/** «Bax» siyahısı üçün yerlər */
export const baxis = () => B.flatMap(m => Object.values(m.AT || {}));
export const Y = { Q, B };

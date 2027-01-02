// Naxçıvan 1:1 — paylaşılan əsas: koordinatlar, relyef, yollar, toqquşma.
// Oxlar: x = şərq, y = hündürlük, z = cənub. 1 vahid = 1 metr. (0,0) = 38.9083°N 46.0236°E
import * as THREE from 'three';

export const LAT0 = 38.9083, LON0 = 46.0236;
export const MOBILE = matchMedia('(pointer:coarse)').matches || innerWidth < 760;
/** tam foto tekstura və qatlı material: kompüter və planşet (qısa tərəfi 700 px-dən böyük) */
export const HI = !MOBILE || Math.min(screen.width, screen.height) >= 700;

/** yüngül rejim: telefon əvvəlki açılışda yarımçıq qalıbsa özü yandırılır */
/* Yüngül rejim yalnız real çöküşdən sonra və 1 gün müddətinə (əvvəl həmişəlik qalırdı: telefon bir dəfə ilişəndə oyun bir daha tam keyfiyyətə qayıtmırdı). */
export let LITE = false; try { localStorage.removeItem('nx-lite'); const ts = +localStorage.getItem('nx-lite2') || 0, crash = sessionStorage.getItem('nx-boot') === '1'; LITE = MOBILE && (crash || Date.now() - ts < 864e5); if (MOBILE && crash) localStorage.setItem('nx-lite2', '' + Date.now()); if (MOBILE) setBoot(); } catch { }
/* bayraq bütün oyun boyu qalır, yalnız normal çıxışda və səhifə gizlənəndə silinir: oyunun ortasındakı çöküş də tutulur */ function setBoot() { try { if (MOBILE) sessionStorage.setItem('nx-boot', '1'); } catch { } }
const cix = () => { try { sessionStorage.removeItem('nx-boot'); } catch { } };
addEventListener('pagehide', cix); addEventListener('pageshow', setBoot); document.addEventListener('visibilitychange', () => document.hidden ? cix() : setBoot());
/** şəbəkə kəsiləndə üç dəfə yenidən cəhd (fayl yarıda qırılanda da: gövdə elə burada oxunur) */
export async function get(u, n = 3) { for (let i = 0; ; i++) { try { const r = await fetch(u); if (!r.ok) throw new Error(u); return new Response(await r.blob(), { headers: { 'Content-Type': r.headers.get('Content-Type') || '' } }); } catch (e) { if (i >= n - 1) throw e; await new Promise(q => setTimeout(q, 700 * (i + 1))); } } }

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const angDiff = (a, b) => { let d = (a - b) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };

/* ---------- dünyanı bükmə (bütün materiallarda işləyir) ---------- */
export const bend = { uBc: { value: new THREE.Vector3() }, uBk: { value: new THREE.Vector4(0, -1, 60, 0) } };
THREE.ShaderChunk.common += `
uniform vec3 uBc; uniform vec4 uBk;
vec3 bendW(vec3 p){
  if(uBk.w<=0.) return p;
  float s=dot(p.xz-uBc.xz,uBk.xy)-uBk.z; if(s<=0.) return p;
  float R=1./uBk.w, a=min(s/R,2.25), e=max(0.,s-2.25*R), r=R-(p.y-uBc.y), q=r*sin(a)+e*cos(a); vec2 o=p.xz-uBk.xy*s;
  return vec3(o.x+uBk.x*q, uBc.y+R-r*cos(a)+e*sin(a), o.y+uBk.y*q);
}`;
THREE.ShaderChunk.project_vertex = `
vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
  mvPosition = instanceMatrix * mvPosition;
#endif
if( uBk.w > 0. ){ mvPosition = modelMatrix * mvPosition; mvPosition.xyz = bendW( mvPosition.xyz ); mvPosition = viewMatrix * mvPosition; }
else mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`;
THREE.Material.prototype.onBeforeCompile = function (s) { Object.assign(s.uniforms, bend); };
/** Materialın şeyderinə əlavə: edit(shader) */
export function patch(mat, key, edit) {
  mat.onBeforeCompile = s => { Object.assign(s.uniforms, bend); edit(s); };
  mat.customProgramCacheKey = () => key;
  return mat;
}

/* ---------- fayllar ---------- */
export const img = async src => { const r = await get(src), u = URL.createObjectURL(await r.blob()); try { return await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = u; }); } finally { setTimeout(() => URL.revokeObjectURL(u), 20000); } };
export function pixels(im, w = im.width, h = im.height) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data; c.width = c.height = 0; return d;
}
/** telefon: iOS kanvas yaddaşını ayrıca məhdudlaşdırır. Şəkil GPU-ya gedən kimi kanvas boşaldılır (yenidən çəkilən ekranlarda işlətmə) */
export const BOS = { on: MOBILE };
/** telefon: atributların CPU nüsxəsi GPU-ya gedəndən sonra buraxılır (yalnız sonradan oxunmayan və dəyişməyən həndəsə üçün) */
function bosalt() { this.array = new this.array.constructor(0); }
export const bos = (g, ...K) => { if (BOS.on) { g.userData.bos = true; for (const k of K) (k === 'index' ? g.index : g.attributes[k])?.onUpload(bosalt); } return g; };
export const once = t => { if (MOBILE) { t.userData.bos = true; t.onUpdate = () => { t.onUpdate = null; const c = t.image; if (c instanceof HTMLCanvasElement) c.width = c.height = 0; }; } return t; };

/* ---------- relyef: iki dəqiq zona (25 m), bütün MR (160 m), ətraf ölkələr (800 m) ---------- */
const grid = (name, x0, z0, cell, n, q) => ({ name, x0, z0, cell, n, q, size: cell * (n - 1), H: new Float32Array(n * n) });
export const ORD = grid('ord', -6400, -6400, 25, 513, .1), CITY = grid('city', -59840, -40640, 25, 513, .1);
/** kənd zonaları: Biləv–Behrud–SES və Aza–Dəstə–Vənənd, real 25 m relyef */
export const BIL = grid('bil', -19200, -22400, 25, 513, .1), ASA = grid('asa', -19200, -9600, 25, 513, .1);
export const REG = grid('reg', -118400, -112000, 160, 881, 2), OUT = grid('out', -179200, -169600, 800, 321, 4);
/** rayon mərkəzləri və kəndlər: hər biri 6.4 km, real 25 m relyef (h_zon.png, sat_zon.jpg, 4 × 3 xana) */
export const RAY = [[-43200, -57600], [-36800, -8000], [-24000, -72000], [-92800, -75200], [-102400, -92800], [-81600, -57600], [-75200, -60800], [-52800, -27840], [-6400, -12800], [-32000, -35200], [-14400, -28800], [-14400, -38400]].map(([x, z], i) => Object.assign(grid('z' + i, x, z, 25, 257, .1), { zi: i }));
export const GRIDS = [ORD, CITY, BIL, ASA, REG, OUT], ZONES = [ORD, CITY, BIL, ASA, ...RAY];
export const isVil = g => g === BIL || g === ASA || g.zi !== undefined;
export function decodeRay(im) { const w = im.width, d = pixels(im), n = 257; for (const g of RAY) { const ox = (g.zi % 4) * n, oy = (g.zi / 4 | 0) * n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = ((oy + j) * w + ox + i) * 4; g.H[j * n + i] = (d[k] * 256 + d[k + 1]) * g.q; } } }
/** dağ yolu yatağı lazım olan yerlər */
export const wild = (x, z) => { const g = gridAt(x, z); return g === REG || isVil(g); };
export function decodeHeights(g, im) { const d = pixels(im); for (let i = 0; i < g.H.length; i++) g.H[i] = (d[i * 4] * 256 + d[i * 4 + 1]) * g.q; }
function tri(g, x, z) {
  const n = g.n, A = g.H, u = clamp((x - g.x0) / g.cell, 0, n - 1.0001), v = clamp((z - g.z0) / g.cell, 0, n - 1.0001);
  const i = u | 0, j = v | 0, fx = u - i, fz = v - j, k = j * n + i;
  const a = A[k], c = A[k + 1], b = A[k + n], e = A[k + n + 1];
  return fx + fz < 1 ? a + (c - a) * fx + (b - a) * fz : e + (b - e) * (1 - fx) + (c - e) * (1 - fz);
}
/** relyef bloklarının kənarı: incə şəbəkə (25 m) qaba şəbəkə ilə (REG 160 m, OUT 800 m) həmsərhəd olan kənarda
 *  400 m zolaqda yumşaq keçidlə qaba hündürlüyə gətirilir, yoxsa sərhəddə 10–180 m pillə və yer altında boşluq qalır */
export function blendEdges() {
  const sm = t => t * t * (3 - 2 * t);
  /* qaba tora söykənən sərhəd parçaları: [x0,z0,x1,z1]. Məsafə bütün incə torlar üçün eyni parçalardan ölçülür, ona görə qonşu iki incə tor ortaq kənarda eyni hündürlükdədir (əvvəl künclərdə 18 m pillə qalırdı) */
  const kenar = (G, coarse) => { const S = []; for (const g of G) for (const [ax, az, ux, uz, ox, oz] of [[0, 0, 0, 1, -2, 0], [1, 0, 0, 1, 2, 0], [0, 0, 1, 0, 0, -2], [0, 1, 1, 0, 0, 2]]) { const X = g.x0 + ax * g.size, Z = g.z0 + az * g.size, n = g.n - 1; let b = -1; for (let i = 0; i <= n; i++) { const t = (i + .5) * g.cell, c = i < n && coarse.includes(gridAt(X + ux * t + ox, Z + uz * t + oz)); if (c && b < 0) b = i; if (!c && b >= 0) { S.push([X + ux * b * g.cell, Z + uz * b * g.cell, X + ux * i * g.cell, Z + uz * i * g.cell]); b = -1; } } } return S; };
  const one = (g, base, S, B) => { const n = g.n, H = g.H, c = g.cell, R = B * c, D = new Map(), q = v => clamp(v, 0, n - 1);
    for (const [x0, z0, x1, z1] of S) for (let j = q(Math.ceil((z0 - R - g.z0) / c)), j1 = (z1 + R - g.z0) / c; j < n && j <= j1; j++) for (let i = q(Math.ceil((x0 - R - g.x0) / c)), i1 = (x1 + R - g.x0) / c; i < n && i <= i1; i++) { const x = g.x0 + i * c, z = g.z0 + j * c, d = Math.hypot(x - clamp(x, x0, x1), z - clamp(z, z0, z1)), k = j * n + i; if (d < R && !(D.get(k) <= d)) D.set(k, d); }
    for (const [k, d] of D) { const t = tri(base, g.x0 + k % n * c, g.z0 + (k / n | 0) * c); H[k] = t + (H[k] - t) * sm(d / R); } };
  one(REG, OUT, kenar([REG], [OUT]), 10);
  const F = [...RAY, ASA, BIL, CITY, ORD], S = kenar(F, [REG, OUT]); for (const g of F) one(g, REG, S, 16);
  /* iki incə tor yanaşıdırsa: mənbə fərqi (11 m-ə qədər) alçaq növbəli torda 400 m-də əridilir */
  const P = [ORD, CITY, BIL, ASA, ...RAY];
  P.forEach((g, m) => { const n = g.n, c = g.cell, R = 400, D = new Map(), q = v => clamp(v, 0, n - 1);
    for (const h of P.slice(0, m)) for (const [x0, z0, x1, z1] of kenar([g], [h])) for (let j = q(Math.ceil((z0 - R - g.z0) / c)), j1 = (z1 + R - g.z0) / c; j < n && j <= j1; j++) for (let i = q(Math.ceil((x0 - R - g.x0) / c)), i1 = (x1 + R - g.x0) / c; i < n && i <= i1; i++) { const x = g.x0 + i * c, z = g.z0 + j * c, X = clamp(x, x0, x1), Z = clamp(z, z0, z1), d = Math.hypot(x - X, z - Z), k = j * n + i; if (d < R && !(D.get(k)?.[0] <= d)) D.set(k, [d, tri(h, X, Z) - tri(g, X, Z)]); }
    for (const [k, [d, e]] of D) g.H[k] += e * (1 - sm(d / R)); });
}
/** Duzdağ oteli kompleksi: 160 m tora sığmayan terras üçün 800 m-lik 12.5 m zona. Hündürlüyünü ümumi relyefdən alır, sonra duzdag.js hamarlayır */
export function kicik() { const g = Object.assign(grid('z12', -60000, -41440, 12.5, 65, .1), { zi: 12, kic: true }); for (let j = 0; j < g.n; j++) for (let i = 0; i < g.n; i++) g.H[j * g.n + i] = tri(REG, g.x0 + i * g.cell, g.z0 + j * g.cell); RAY.push(g); ZONES.push(g); }
export const inGrid = (g, x, z) => x > g.x0 && z > g.z0 && x < g.x0 + g.size && z < g.z0 + g.size;
export const gridAt = (x, z) => inGrid(ORD, x, z) ? ORD : inGrid(CITY, x, z) ? CITY : inGrid(BIL, x, z) ? RAY.find(g => g.ic === 'bil' && inGrid(g, x, z)) || BIL : inGrid(ASA, x, z) ? ASA : inGrid(REG, x, z) ? RAY.find(g => inGrid(g, x, z)) || REG : OUT;
export const ground = (x, z) => tri(gridAt(x, z), x, z);
export function normalAt(x, z, e = 4) {
  return new THREE.Vector3(ground(x - e, z) - ground(x + e, z), 2 * e, ground(x, z - e) - ground(x, z + e)).normalize();
}

/* ---------- vektor xəritə (OpenStreetMap) ---------- */
export const WIDTH = { T: 10, P: 8.5, S: 7, U: 5.8, R: 4.8, V: 3.6, K: 3.2, F: 1.8, Y: 45, y: 16 };
export const roads = [], areas = [], waters = [], rails = [], araz = [], canals = [], lakes = [];
/** iti döngələri 3 m-ə qədər yumşaldır, ucları yerində qalır */
function roundOff(p) {
  if (p.length < 3) return p; const o = [p[0]];
  for (let i = 1; i < p.length - 1; i++) { const a = p[i - 1], b = p[i], c = p[i + 1], u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(...u), lv = Math.hypot(...v); if (!lu || !lv) continue; const cs = (u[0] * v[0] + u[1] * v[1]) / lu / lv; if (cs < -.985) { o.push(b); continue; } const r = Math.min(3.2, lu * .4, lv * .4), s = [b[0] + u[0] / lu * r, b[1] + u[1] / lu * r], e = [b[0] + v[0] / lv * r, b[1] + v[1] / lv * r]; for (const t of [0, .33, .67, 1]) o.push([(1 - t) ** 2 * s[0] + 2 * t * (1 - t) * b[0] + t * t * e[0], (1 - t) ** 2 * s[1] + 2 * t * (1 - t) * b[1] + t * t * e[1]]); }
  o.push(p[p.length - 1]); return o;
}
export function parseVec(txt) {
  for (const line of txt.trim().split('\n')) {
    const [body, name = ''] = line.split('='), k = body[0];
    let x = 0, z = 0;
    const p = body.slice(2).trim().split(' ').map(s => { const [a, b] = s.split(','); x += +a; z += +b; return [x, z]; });
    if (k === 'A') araz.push(...p);
    else if (k === 'W') waters.push(Object.assign(p, { name, w: /Araz/.test(name) ? 62 : name ? 9 : 5 }));
    else if (k === 'Q') lakes.push({ name, p });
    else if (k === 'C') canals.push(p);
    else if (k === 'X') rails.push(p);
    else if ('HMGO'.includes(k)) areas.push({ k, p });
    else roads.push({ k, name, p: 'YK'.includes(k) ? p : roundOff(p), w: k === 'S' && name === 'Heydər Əliyev prospekti' && p[0][0] > -5000 ? 10.5 : WIDTH[k] });
  }
}
export const buildings = [], rblocks = [], /* reklam lövhəsi qoyulmayan meydanlar */ lovsuz = [];
export async function parseBlocks(buf) { const D = new Uint8Array(await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), n = D.length / 11, b = (k, i) => D[k * n + i], g = (k, i) => b(k, i) | b(k + 1, i) << 8 | b(k + 2, i) << 16; /* sütun-sütun yazılıb, x və z əvvəlkindən fərqdir */ let x = 0, z = 0; for (let i = 0; i < n; i++) { x = x + g(0, i) & 0xffffff; z = z + g(3, i) & 0xffffff; const f = b(8, i); rblocks.push([(x - 4194304) / 4, (z - 4194304) / 4, (b(6, i) | (f & 3) << 8) / 4, (b(7, i) | (f >> 2 & 3) << 8) / 4, b(9, i) / 255 * Math.PI, (b(10, i) & 127) / 5, f >> 4 & 7]); } }
/* blokların dam rəngi peykdən (data/dam.bin: R, G, B sütunları; 0 = ölçülməyib) */
export async function parseDam(buf) { const D = new Uint8Array(await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), n = D.length / 3; for (let i = 0; i < n; i++) if (D[i]) rblocks[i].c = (D[i] << 16 | D[n + i] << 8 | D[2 * n + i]); }
export function parseBld(txt) {
  for (const line of txt.trim().split('\n')) {
    const [body, name, lv, h, type] = line.split('|'); let x = 0, z = 0;
    const p = body.split(' ').map(s => { const [a, b] = s.split(','); x += +a; z += +b; return [x, z]; });
    buildings.push({ p, name: name === 'Minkiz Məscidi' ? 'Mingis məscidi' : name === 'Ordubad Cümə Məscidi' ? 'Ordubad Cümə məscidi' : name, lv: +lv || 0, h: +h || 0, type });
  }
}
export const places = [];
export const parsePlaces = t => { for (const l of t.trim().split('\n')) { const [n, r, x, z, k, e] = l.split('|'); places.push({ n, r: +r, x: +x, z: +z, k, e }); } };
export const inPoly = (p, x, z) => {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++)
    if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
  return c;
};
// Şəhərin tikili sərhədi peyk şəklinə görə
export const TOWN = [[-150, -1350], [250, -1250], [560, -900], [720, -600], [640, 0], [600, 500], [430, 1000], [150, 1500], [-300, 1650], [-900, 1400], [-1160, 950], [-900, 600], [-700, 200], [-760, -300], [-700, -700], [-450, -950]];
export const inTown = (x, z) => x > -1200 && x < 760 && z > -1400 && z < 1700 && inPoly(TOWN, x, z);
export const TOWNA = { k: 'H', p: TOWN };
// Naxçıvan şəhərinin tikili sərhədi peyk şəklinə görə
export const NAXA = { k: 'H', p: [[-54950, -36200], [-53300, -36000], [-51600, -36000], [-51100, -34600], [-51150, -32700], [-51900, -31300], [-53100, -30700], [-54200, -30900], [-55300, -30600], [-56800, -31500], [-56000, -32300], [-54800, -33300], [-54700, -34600]] };
const AG = 800, areaH = new Map();
export function indexAreas() { for (const a of areas) { const X = a.p.map(q => q[0]), Z = a.p.map(q => q[1]); a.b = [Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z)]; for (let i = Math.floor(a.b[0] / AG); i <= Math.floor(a.b[2] / AG); i++) for (let j = Math.floor(a.b[1] / AG); j <= Math.floor(a.b[3] / AG); j++) { const k = key(i, j); (areaH.get(k) || areaH.set(k, []).get(k)).push(a); } } }
export const areaAt = (x, z, kinds) => { for (const a of areaH.get(key(Math.floor(x / AG), Math.floor(z / AG))) || []) if (kinds.includes(a.k) && x > a.b[0] && x < a.b[2] && z > a.b[1] && z < a.b[3] && inPoly(a.p, x, z)) return a; return null; };
export const settled = (x, z) => inTown(x, z) || x > -56800 && x < -51050 && z > -36200 && z < -30600 && inPoly(NAXA.p, x, z) || !!areaAt(x, z, 'H');
export const pois = [], rayons = [];
export const parsePoi = t => { for (const l of t.trim().split('\n')) { const [n, k, x, z] = l.split('|'); pois.push({ n, k, x: +x, z: +z }); } };
export const parseRayons = t => { for (const l of t.trim().split('\n')) { const [n, b] = l.split('|'), p = b.split(' ').map(q => q.split(',').map(Number)); let x = 0, z = 0; p.forEach(q => { x += q[0] / p.length; z += q[1] / p.length; }); rayons.push({ n, p, x, z }); } };
export const rayonAt = (x, z) => rayons.find(r => inPoly(r.p, x, z))?.n || '';

/** Polyline boyunca bərabər addım: [x,z,ux,uz,s] */
export function walkLine(p, step) {
  const out = []; let s = 0, next = 0;
  for (let i = 0; i < p.length - 1; i++) {
    const dx = p[i + 1][0] - p[i][0], dz = p[i + 1][1] - p[i][1], L = Math.hypot(dx, dz); if (!L) continue;
    while (next <= s + L) { const t = (next - s) / L; out.push([p[i][0] + dx * t, p[i][1] + dz * t, dx / L, dz / L, next]); next += step; }
    s += L;
  }
  return out;
}

/* ---------- yol məsafəsi ---------- */
const segH = new Map(), SG = 60, key = (i, j) => (i + 40000) * 100000 + j + 40000;
export function indexRoads() {
  for (const r of roads) for (let i = 0, q = 0; i < r.p.length - 1; i++) {
    const [ax, az] = r.p[i], [bx, bz] = r.p[i + 1], s = { r, ax, az, bx, bz, s0: q, l: Math.hypot(bx - ax, bz - az) }; q += s.l; r.len = q;
    for (let u = Math.floor((Math.min(ax, bx) - 25) / SG); u <= Math.floor((Math.max(ax, bx) + 25) / SG); u++)
      for (let v = Math.floor((Math.min(az, bz) - 25) / SG); v <= Math.floor((Math.max(az, bz) + 25) / SG); v++) {
        const k = key(u, v); (segH.get(k) || segH.set(k, []).get(k)).push(s);
      }
  }
}
/** Yolun kənarına qədər məsafə (mənfi = yolun üstündə), 25 m-ə qədər dəqiq */
export function roadDist(x, z, skip, not = '') {
  let best = 99, seg = null;
  for (const s of segH.get(key(Math.floor(x / SG), Math.floor(z / SG))) || []) {
    if (s.r === skip || not && not.includes(s.r.k)) continue;
    const dx = s.bx - s.ax, dz = s.bz - s.az, t = clamp(((x - s.ax) * dx + (z - s.az) * dz) / (dx * dx + dz * dz || 1), 0, 1);
    const d = Math.hypot(x - s.ax - dx * t, z - s.az - dz * t) - s.r.w / 2;
    if (d < best) { best = d; seg = s; }
  }
  return { d: best, seg };
}

/* ---------- yol yatağı: dağ yollarında yol eninə düz, uzununa hamar olur (relyef şəbəkəsi 160 m-dir) ---------- */
const ST = 6, BED = 'TPSUR';
/** yol yatağının çəkisi: dağda 1, Ordubad şəhərində 0 (küçə, səki və qapılar yerin özündədir), şəhərin kənarından 60 m-də keçid. Kilit, Gənzə və sahil yolları əvvəl yamacla birgə 30–40° yana yatırdı */
export function yat(x, z) { const g = gridAt(x, z); if (g === REG || isVil(g)) return 1; if (g !== ORD) return 0; const p = TOWNA.p; if (inPoly(p, x, z)) return 0; let d = 60; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], u = b[0] - a[0], v = b[1] - a[1], t = clamp(((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1), 0, 1); d = Math.min(d, Math.hypot(a[0] + u * t - x, a[1] + v * t - z)); } return d / 60; }
function lineAt(r, s) { let q = 0; const p = r.p; s = clamp(s, 0, r.len || 0); for (let i = 0; i < p.length - 1; i++) { const dx = p[i + 1][0] - p[i][0], dz = p[i + 1][1] - p[i][1], l = Math.hypot(dx, dz); if (l && (q + l >= s || i === p.length - 2)) { const t = Math.min(1, (s - q) / l); return [p[i][0] + dx * t, p[i][1] + dz * t, dx / l, dz / l]; } q += l; } return [p[0][0], p[0][1], 1, 0]; }
function station(r, i) { r.Y ||= new Map(); let v = r.Y.get(i); if (v) return v; const q = lineAt(r, i * ST), h = r.w / 2, W = r.sw && !wild(q[0], q[1]) ? 0 : yat(q[0], q[1]); if (!W) v = [0, 0]; else { let m = 0, n = 0; for (let k = -3; k <= 3; k++) { const s = i * ST + k * 7; if (s < 0 || s > r.len) continue; const a = lineAt(r, s), w = 4 - Math.abs(k); m += ground(a[0], a[1]) * w; n += w; } let d = 99; for (const e of nodesNear(q[0], q[1], 26)) if (e.e.length > 2) d = Math.min(d, Math.hypot(e.x - q[0], e.z - q[1])); v = [Math.max(n ? m / n : -1e9, ground(q[0] - q[3] * h, q[1] + q[2] * h), ground(q[0] + q[3] * h, q[1] - q[2] * h), ground(q[0], q[1])) + .02, W * clamp((d - 7) / 17, 0, 1)]; } r.Y.set(i, v); return v; }
/** r yolunun s metrində yol yatağının hündürlüyü (x,z nöqtəsi üçün) */
export function bed(r, s, x, z) { const g = ground(x, z); if (!BED.includes(r.k) || !r.len) return g; const u = s / ST, i = Math.floor(u), a = station(r, i), b = station(r, i + 1), w = a[1] + (b[1] - a[1]) * (u - i); return w ? g + ((a[0] || b[0]) + ((b[0] || a[0]) - (a[0] || b[0])) * (u - i) - g) * w : g; }
/** üstündə gəzilən səth: yolda yol yatağı, kənarında torpaq */
/** yol lentinin öz səthi: meşdəki kimi sıradan-sıraya düz xətlə */
function roadRow(r, k, st) { r.RW ||= new Map(); let v = r.RW.get(k); if (v) return v; const s = Math.min(k * st, r.len), q = lineAt(r, s), h = r.w / 2, f = t => bed(r, s, q[0] - q[3] * t * h, q[1] + q[2] * t * h); v = [f(-1), f(0), f(1)]; if (r.sw) for (const e of [-1, 1]) { const o0 = h - .02, o1 = o0 + r.sw, y0 = ground(q[0] - q[3] * e * o0, q[1] + q[2] * e * o0) + .47; v.push(y0, Math.max(ground(q[0] - q[3] * e * o1, q[1] + q[2] * e * o1) + .3, y0)); } r.RW.set(k, v); return v; }
export function roadY(s, x, z, walk) { const r = s.r, dx = s.bx - s.ax, dz = s.bz - s.az, t = clamp(((x - s.ax) * dx + (z - s.az) * dz) / (s.l * s.l || 1), 0, 1), u = s.s0 + t * s.l, st = 'TPS'.includes(r.k) ? 4 : 6, k = Math.floor(u / st), k1 = (k + 1) * st, f = clamp((u - k * st) / (Math.min(k1, r.len) - k * st || 1), 0, 1), a = roadRow(r, k, st), b = roadRow(r, k + 1, st), o = ((x - s.ax - dx * t) * -dz + (z - s.az - dz * t) * dx) / (s.l || 1); if (walk) { const e = o < 0 ? 3 : 5, g = clamp((Math.abs(o) - r.w / 2) / r.sw, 0, 1), y = v => v[e] + (v[e + 1] - v[e]) * g; return y(a) + (y(b) - y(a)) * f; } const l = clamp(o / (r.w / 2), -1, 1), y = v => l < 0 ? v[1] + (v[0] - v[1]) * -l : v[1] + (v[2] - v[1]) * l; return y(a) + (y(b) - y(a)) * f; }
export const decks = [];
export function surface(x, z) { for (const d of decks) { const a = x - d[0], b = z - d[1]; if (Math.abs(a) < 30 && Math.abs(b) < 30 && Math.abs(a * d[4] - b * d[5]) < d[2] && Math.abs(a * d[5] + b * d[4]) < d[3]) return d[6] - .3; } const g = ground(x, z), { d, seg: s } = roadDist(x, z, null, 'VKFYyX'); if (!s || d > 1.4) return g; if (d < .1) return roadY(s, x, z); if (!yat(x, z)) return g; const dx = s.bx - s.ax, dz = s.bz - s.az, t = clamp(((x - s.ax) * dx + (z - s.az) * dz) / (s.l * s.l || 1), 0, 1), y = bed(s.r, s.s0 + t * s.l, x, z); return d < .4 ? y : g + (y - g) * (1.4 - d); }
/** ayağın basdığı yer: asfalt, səki, plitə və ya torpaq */
/** hündür pilləkənlər: ayaq pillənin üstündə durur */
export const stairs = [];
const onStair = (x, z, y, kp) => { for (const q of stairs) { if (kp && !q.kp) continue; const a = x - q.x, b = z - q.z; if (Math.abs(a) > 40 || Math.abs(b) > 40) continue; const u = a * q.c - b * q.s - q.u, v = a * q.s + b * q.c; if (Math.abs(u) < q.hw && v > q.v0 && v < q.v2) y = Math.max(y, v < q.v1 ? q.y : q.y + (q.g - q.y) * (v - q.v1) / (q.v2 - q.v1)); } return y; };
/** körpünün üstündədirsə ayağın hündürlüyü: altdakı dirək və daş yolu kəsmir */
export function korpude(x, z) { const y = onStair(x, z, -1e9, 1); return y > -1e8 ? y - .2 : -1e9; }
export function foot(x, z) { return stairs.length ? onStair(x, z, foot0(x, z)) : foot0(x, z); }
/** kruq meydanı: P asfaltın kənarı (qapalı xətt), b çərçivəsi, S səkilər [nöqtələr, enlər], ada orta dairə [x,z,r]. js/krug.js doldurur */
export const meydan = { P: null, b: null, S: [], ada: null };
export function meydanda(x, z) { const b = meydan.b; return !!b && x > b[0] && x < b[1] && z > b[2] && z < b[3] && inPoly(meydan.P, x, z); }
/** meydana e metrdən yaxın: kənarına hasar, dirək, boru qoyulmur */
export function meydanYan(x, z, e) { const b = meydan.b; if (!b || x < b[0] - e || x > b[1] + e || z < b[2] - e || z > b[3] + e) return false; if (inPoly(meydan.P, x, z)) return true; for (let i = 0; i < 8; i++) if (inPoly(meydan.P, x + Math.cos(i * .785) * e, z + Math.sin(i * .785) * e)) return true; return false; }
/** meydanda və səkisində torpaqdan nə qədər yuxarı basılır (yoxdursa -1) */
function meydanY(x, z) { const b = meydan.b; if (!b || x < b[0] - 5 || x > b[1] + 5 || z < b[2] - 5 || z > b[3] + 5) return -1; if (inPoly(meydan.P, x, z)) { const a = meydan.ada; return Math.hypot(x - a[0], z - a[1]) < a[2] ? .47 : .335; } let y = -1; for (const [L, W] of meydan.S) for (let i = 0; i < L.length - 1; i++) { const [ax, az] = L[i], dx = L[i + 1][0] - ax, dz = L[i + 1][1] - az, t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1); if (t < 0 || t > 1) continue; const w = W[i] + (W[i + 1] - W[i]) * t, d = Math.hypot(x - ax - dx * t, z - az - dz * t) / w; if (d < 1) y = Math.max(y, .47 - .35 * d); } return y; }
function foot0(x, z) { const my = meydanY(x, z); if (my > 0) return ground(x, z) + my; const s = surface(x, z), { d, seg } = roadDist(x, z); if (!seg) return s + .02; const r = seg.r, k = 'TPSURVKFXYy'.indexOf(r.k), t = .325 - Math.min(k, 7) * .016; if (d <= .12) return k < 5 ? s + t : roadY(seg, x, z) + t; if (r.sw && d < r.sw + .1) return Math.max(s + .3, roadY(seg, x, z, 1) + .01); return s + (d < .9 ? .16 : .06); }
/** maşının dayandığı müstəvi: dörd təkərin hər birinin basdığı yer ölçülür (l: ox məsafəsinin yarısı, w: izin yarısı) */
export function stand(x, z, yaw, l = 1.2, w = .68) { const fx = -Math.sin(yaw), fz = -Math.cos(yaw), h = (a, b) => foot(x + fx * a * l - fz * b * w, z + fz * a * l + fx * b * w), p = h(1, -1), q = h(1, 1), r = h(-1, -1), s = h(-1, 1), u = (p + q - r - s) / (4 * l), v = (q + s - p - r) / (4 * w); return { y: (p + q + r + s) / 4, n: new THREE.Vector3(-fx * u + fz * v, 1, -fz * u - fx * v).normalize() }; }
export function surfN(x, z, e = 2) { return new THREE.Vector3(surface(x - e, z) - surface(x + e, z), 2 * e, surface(x, z - e) - surface(x, z + e)).normalize(); }

/** Yanaşı gedən eyni sinif yol (iki hissəli prospekt): +1 sağda, -1 solda, 0 yoxdur */
export function twin(x, z, ux, uz, r) {
  if (!'TPS'.includes(r.k) || r.ring) return 0;
  for (const s of segH.get(key(Math.floor(x / SG), Math.floor(z / SG))) || []) {
    if (s.r === r || s.r.ring || !'TPS'.includes(s.r.k)) continue; const dx = s.bx - s.ax, dz = s.bz - s.az, l = Math.hypot(dx, dz) || 1; if (Math.abs(dx * ux + dz * uz) / l < .94) continue;
    const t = ((x - s.ax) * dx + (z - s.az) * dz) / (l * l); if (t < -.05 || t > 1.05) continue; const px = s.ax + dx * t - x, pz = s.az + dz * t - z, d = Math.hypot(px, pz); if (d > 3.5 && d < 20) return px * -uz + pz * ux > 0 ? 1 : -1;
  }
  return 0;
}

/* ---------- toqquşma qutuları ---------- */
const obH = new Map(), OG = 40;
export function addBox(x, z, hw, hd, a, top) {
  const b = { x, z, hw, hd, c: Math.cos(a), s: Math.sin(a), top }, r = Math.hypot(hw, hd);
  for (let u = Math.floor((x - r) / OG); u <= Math.floor((x + r) / OG); u++) for (let v = Math.floor((z - r) / OG); v <= Math.floor((z + r) / OG); v++) {
    const k = key(u, v); (obH.get(k) || obH.set(k, []).get(k)).push(b);
  }
  if (boxLog) boxLog.push(b);
}
/** xəritə xanası qurulanda qutuları siyahıya yazılır ki, xana silinəndə onlar da silinsin */
let boxLog = null; export const logBoxes = l => { const o = boxLog; boxLog = l; return o; };
export function dropBoxes(l) {
  const S = new Set(l), K = new Set(); for (const b of l) { const r = Math.hypot(b.hw, b.hd); for (let u = Math.floor((b.x - r) / OG); u <= Math.floor((b.x + r) / OG); u++) for (let v = Math.floor((b.z - r) / OG); v <= Math.floor((b.z + r) / OG); v++) K.add(key(u, v)); }
  for (const k of K) { const q = obH.get(k)?.filter(b => !S.has(b)); if (q?.length) obH.set(k, q); else obH.delete(k); }
}
/** Dairəni qutulardan itələyir; [dx,dz] və ya null */
export function pushOut(x, z, r, y = -1e9) {
  let ox = 0, oz = 0, hit = false;
  for (let u = Math.floor((x - r) / OG); u <= Math.floor((x + r) / OG); u++) for (let v = Math.floor((z - r) / OG); v <= Math.floor((z + r) / OG); v++)
    for (const b of obH.get(key(u, v)) || []) {
      if (y > b.top) continue;
      const px = x + ox - b.x, pz = z + oz - b.z, lx = px * b.c - pz * b.s, lz = px * b.s + pz * b.c;
      const ex = b.hw + r - Math.abs(lx), ez = b.hd + r - Math.abs(lz);
      if (ex <= 0 || ez <= 0) continue;
      hit = true;
      const mx = ex < ez ? Math.sign(lx || 1) * ex : 0, mz = ex < ez ? 0 : Math.sign(lz || 1) * ez;
      ox += mx * b.c + mz * b.s; oz += -mx * b.s + mz * b.c;
    }
  return hit ? [ox, oz] : null;
}

/* ---------- yol qrafı (nəqliyyat və marşrut) ---------- */
export const nodes = []; const nodeH = new Map(), NH = 400;
export function buildGraph() {
  const L = roads.filter(r => 'TPSURV'.includes(r.k)), ins = L.map(() => []), hash = new Map(), GS = 90;
  L.forEach((l, li) => { for (let i = 0; i < l.p.length - 1; i++) { const [ax, az] = l.p[i], [bx, bz] = l.p[i + 1], s = [li, i, ax, az, bx, bz, 0], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 45)), seen = new Set(); for (let t = 0; t <= n; t++) { const x = ax + (bx - ax) * t / n, z = az + (bz - az) * t / n; for (const d of [-7, 7]) for (const e of [-7, 7]) { const k = key(Math.floor((x + d) / GS), Math.floor((z + e) / GS)); if (!seen.has(k)) { seen.add(k); (hash.get(k) || hash.set(k, []).get(k)).push(s); } } } } });
  const near = (P, S) => { const dx = S[4] - S[2], dz = S[5] - S[3], t = ((P[0] - S[2]) * dx + (P[1] - S[3]) * dz) / (dx * dx + dz * dz || 1); if (t > .001 && t < .999 && Math.hypot(P[0] - S[2] - dx * t, P[1] - S[3] - dz * t) < 7) ins[S[0]].push([S[1] + t, P]); };
  for (const c of hash.values()) for (let a = 0; a < c.length; a++) for (let b = a + 1; b < c.length; b++) {
    const A = c[a], B = c[b]; if (A[0] === B[0]) continue;
    const rx = A[4] - A[2], rz = A[5] - A[3], sx = B[4] - B[2], sz = B[5] - B[3], D = rx * sz - rz * sx;
    if (Math.abs(D) > 1e-6) { const t = ((B[2] - A[2]) * sz - (B[3] - A[3]) * sx) / D, u = ((B[2] - A[2]) * rz - (B[3] - A[3]) * rx) / D; if (t > 0 && t < 1 && u > 0 && u < 1) { const q = [A[2] + rx * t, A[3] + rz * t]; ins[A[0]].push([A[1] + t, q]); ins[B[0]].push([B[1] + u, q]); continue; } }
    near([A[2], A[3]], B); near([A[4], A[5]], B); near([B[2], B[3]], A); near([B[4], B[5]], A);
  }
  const gr = new Map();
  const node = (x, z) => {
    const u = Math.floor(x / 7), v = Math.floor(z / 7);
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const n of gr.get(key(u + i, v + j)) || []) if (Math.hypot(n.x - x, n.z - z) < 6.6) return n;
    const n = { x, z, e: [], id: nodes.length }; nodes.push(n); const k = key(u, v); (gr.get(k) || gr.set(k, []).get(k)).push(n); return n;
  };
  L.forEach((l, li) => {
    const pts = [...l.p.map((q, i) => [i, q]), ...ins[li]].sort((a, b) => a[0] - b[0]); let prev = null;
    for (const [, q] of pts) { const n = node(q[0], q[1]); if (prev && prev !== n && !prev.e.some(e => e.to === n)) { const d = Math.hypot(n.x - prev.x, n.z - prev.z); const ux = (n.x - prev.x) / (d || 1), uz = (n.z - prev.z) / (d || 1), tw = l.ring ? -1 : twin((n.x + prev.x) / 2, (n.z + prev.z) / 2, ux, uz, l); prev.e.push({ to: n, d, r: l, bad: tw > 0 }); n.e.push({ to: prev, d, r: l, bad: tw < 0 }); } prev = n; }
  });
  let best = 0, comp = 0; for (const n of nodes) if (n.c === undefined) { const st = [n]; let cnt = 0; n.c = comp; while (st.length) { const m = st.pop(); cnt++; for (const e of m.e) if (e.to.c === undefined) { e.to.c = comp; st.push(e.to); } } if (cnt > best) { best = cnt; mainComp = comp; } comp++; }
  for (const n of nodes) { const k = key(Math.floor(n.x / NH), Math.floor(n.z / NH)); (nodeH.get(k) || nodeH.set(k, []).get(k)).push(n); }
  return best;
}
let mainComp = 0;
export const onMain = n => n.c === mainComp;
export function nodesNear(x, z, r) { const o = []; for (let i = Math.floor((x - r) / NH); i <= Math.floor((x + r) / NH); i++) for (let j = Math.floor((z - r) / NH); j <= Math.floor((z + r) / NH); j++) for (const n of nodeH.get(key(i, j)) || []) if (n.c === mainComp && n.e.length && Math.hypot(n.x - x, n.z - z) < r) o.push(n); return o; }
export function nearestNode(x, z) { let b = null, d = 1e18; for (const n of nodes) if (n.c === mainComp) { const q = (n.x - x) ** 2 + (n.z - z) ** 2; if (q < d) { d = q; b = n; } } return b; }
const PACE = { T: .62, P: .7, S: .8, U: .9, R: 1.25, V: 1.6 };
export function route(ax, az, bx, bz) {
  const A = nearestNode(ax, az), B = nearestNode(bx, bz), dist = new Map([[A, 0]]), from = new Map(), H = [[0, A]], done = new Set();
  const push = e => { let i = H.push(e) - 1; while (i) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break;[H[p], H[i]] = [H[i], H[p]]; i = p; } };
  const pop = () => { const t = H[0], l = H.pop(); if (H.length) { H[0] = l; let i = 0; for (; ;) { let c = 2 * i + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[i][0] <= H[c][0]) break;[H[c], H[i]] = [H[i], H[c]]; i = c; } } return t; };
  while (H.length) {
    const [, n] = pop(); if (n === B) break; if (done.has(n)) continue; done.add(n);
    for (const e of n.e) { const d = dist.get(n) + e.d * PACE[e.r.k]; if (d < (dist.get(e.to) ?? 1e18)) { dist.set(e.to, d); from.set(e.to, n); push([d + Math.hypot(e.to.x - B.x, e.to.z - B.z) * .6, e.to]); } }
  }
  const p = [[bx, bz]]; for (let n = B; n; n = from.get(n)) p.push([n.x, n.z]); return p.reverse();
}

/** yola çıxan binalar yolun kənarına çəkilir; çəkilməyən (yolun tam üstündə qalan) çıxarılır */
export function offRoads() {
  let mv = 0, rm = 0; for (let n = buildings.length - 1; n >= 0; n--) { const b = buildings[n]; if (b.type === 'own') continue; const pts = () => { const o = []; for (let i = 0; i < b.p.length; i++) { const a = b.p[i], q = b.p[(i + 1) % b.p.length], k = Math.max(1, Math.ceil(Math.hypot(q[0] - a[0], q[1] - a[1]) / 4)); for (let j = 0; j < k; j++) o.push([a[0] + (q[0] - a[0]) * j / k, a[1] + (q[1] - a[1]) * j / k]); } return o; }; let ok = false, hit = false, P0 = b.p;
    for (let it = 0; it < 7; it++) { let w = -.15, sg = null; for (const [x, z] of pts()) { const r = roadDist(x, z, null, 'KFyY'); if (r.seg && r.d < w) { w = r.d; sg = r.seg; } } if (!sg) { ok = true; break; } hit = true; const cx = b.p.reduce((a, q) => a + q[0], 0) / b.p.length, cz = b.p.reduce((a, q) => a + q[1], 0) / b.p.length, dx = sg.bx - sg.ax, dz = sg.bz - sg.az, l = Math.hypot(dx, dz) || 1, s = Math.sign((cx - sg.ax) * -dz + (cz - sg.az) * dx) || 1, m = -w + .35; b.p = b.p.map(q => [q[0] - dz / l * s * m, q[1] + dx / l * s * m]); }
    if (!hit) continue; const far = Math.hypot(b.p[0][0] - P0[0][0], b.p[0][1] - P0[0][1]) > 9; if (ok && !far) mv++; else { b.p = [[P0[0][0], P0[0][1]], [P0[0][0] + .5, P0[0][1]], [P0[0][0], P0[0][1] + .5]]; rm++; } } return [mv, rm];
}

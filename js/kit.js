// Həndəsə yığıcı: rəng və material (metal, pürüzlülük, işıq, boya) təpələrdə saxlanır
import * as THREE from 'three';
import { bos } from './core.js';
const V = new THREE.Vector3(), M4 = new THREE.Matrix4(), QU = new THREE.Quaternion(), EU = new THREE.Euler(), SC = new THREE.Vector3();
/** böyüyən Float32 massivi: adi JS massivi təpə başına üç dəfə çox yaddaş tuturdu */
class Buf {
  constructor() { this.a = NONE; this.length = 0; }
  room(k) { const n = this.length + k; if (n > this.a.length) { const b = new Float32Array(Math.max(n, this.a.length * 2, 432)); b.set(this.a.subarray(0, this.length)); this.a = b; } return this.a; }
  push(...v) { const a = this.room(v.length); for (let i = 0; i < v.length; i++) a[this.length++] = v[i]; return this.length; }
}
const NONE = new Float32Array(0), UNIT = new THREE.BoxGeometry(1, 1, 1), COLS = new Map(); UNIT.dim = [1, 1, 1];
const colOf = c => { if (typeof c !== 'string') return new THREE.Color(c); let q = COLS.get(c); if (!q) { q = new THREE.Color(c); if (COLS.size < 3000) COLS.set(c, q); } return q; };
export class Kit {
  constructor() { this.p = new Buf(); this.n = new Buf(); this.c = new Buf(); this.m = new Buf(); }
  add(g, color, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1 } = {}, mat = [0, .7, 0, 0]) {
    M4.compose(V.set(x, y, z), QU.setFromEuler(EU.set(rx, ry, rz)), SC.set(sx, sy, sz)); const e = M4.elements, a = g.attributes, P = a.position.array, Q = a.normal.array, I = g.index?.array, N = I ? I.length : a.position.count, ps = a.position.itemSize;
    const c = colOf(color), kx = 1 / (sx * sx), ky = 1 / (sy * sy), kz = 1 / (sz * sz), [w = 1, h = 1, d = 1] = g.dim || [], p = this.p.room(N * 3), n = this.n.room(N * 3), cl = this.c.room(N * 3), m = this.m.room(N * 4); let i3 = this.p.length, j3 = this.n.length, k3 = this.c.length, i4 = this.m.length;
    for (let i = 0; i < N; i++) {
      const q = (I ? I[i] : i) * ps, X = P[q] * w, Y = P[q + 1] * h, Z = P[q + 2] * d, u = Q[q] * kx, v = Q[q + 1] * ky, t = Q[q + 2] * kz;
      p[i3++] = e[0] * X + e[4] * Y + e[8] * Z + e[12]; p[i3++] = e[1] * X + e[5] * Y + e[9] * Z + e[13]; p[i3++] = e[2] * X + e[6] * Y + e[10] * Z + e[14];
      const nx = e[0] * u + e[4] * v + e[8] * t, ny = e[1] * u + e[5] * v + e[9] * t, nz = e[2] * u + e[6] * v + e[10] * t, l = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1); n[j3++] = nx * l; n[j3++] = ny * l; n[j3++] = nz * l;
      cl[k3++] = c.r; cl[k3++] = c.g; cl[k3++] = c.b; m[i4++] = mat[0]; m[i4++] = mat[1]; m[i4++] = mat[2]; m[i4++] = mat[3];
    }
    this.p.length = i3; this.n.length = j3; this.c.length = k3; this.m.length = i4; return this;
  }
  box(w, h, d, color, o, m) { UNIT.dim[0] = w; UNIT.dim[1] = h; UNIT.dim[2] = d; return this.add(UNIT, color, o, m); }
  cyl(r1, r2, h, color, o, n = 14, m) { return this.add(new THREE.CylinderGeometry(r1, r2, h, n), color, o, m); }
  /** raw: sonradan dəyişən həndəsə (əzilən kuzov) */
  geo(raw) { const g = new THREE.BufferGeometry(); for (const [k, b, n] of [['position', this.p, 3], ['normal', this.n, 3], ['color', this.c, 3], ['aM', this.m, 4]]) { const a = b.a.subarray(0, b.length); g.setAttribute(k, new THREE.BufferAttribute(raw || !b.length ? a.slice() : a, n)); } return raw ? g : slim(g); }
}

/** yaddaş: eyni təpələr birləşir, normal 8, rəng və material 16 bit olur (telefon üçün vacibdir) */
const half = THREE.DataUtils.toHalfFloat;
export function slim(g) {
  const A = g.attributes, n = A.position.count; if (g.index || !n) return g;
  const P = A.position.array, L = []; for (const k in A) { const a = A[k]; if (k === 'position' || a.isInstancedBufferAttribute || !(a.array instanceof Float32Array)) continue; const N = a.array.length, s = a.array; let o; if (k === 'normal') { o = new Int8Array(N); for (let i = 0; i < N; i++) o[i] = Math.round(s[i] * 127); } else if (k === 'uv' || k === 'aS') o = s; else { o = new Uint16Array(N); for (let i = 0; i < N; i++) o[i] = half(s[i]); } L.push([k, o, a.itemSize]); }
  let c = 16; while (c < n * 2) c *= 2; const T = new Int32Array(c).fill(-1), I = n > 65535 ? new Uint32Array(n) : new Uint16Array(n), U = new Uint32Array(n), pi = new Int32Array(P.buffer, P.byteOffset, P.length); let m = 0;
  for (let i = 0; i < n; i++) {
    let h = Math.imul(pi[i * 3], 0x9e3779b1) ^ Math.imul(pi[i * 3 + 1], 0x85ebca6b) ^ Math.imul(pi[i * 3 + 2], 0xc2b2ae35); for (const [k, o, s] of L) if (k === 'normal') h ^= Math.imul(o[i * s] * 16384 + o[i * s + 1] * 128 + o[i * s + 2], 0x27d4eb2f); h ^= h >>> 15;
    for (let q = h & c - 1; ; q = q + 1 & c - 1) { const j = T[q]; if (j < 0) { T[q] = m; U[m] = i; I[i] = m++; break; } const r = U[j]; let e = P[r * 3] === P[i * 3] && P[r * 3 + 1] === P[i * 3 + 1] && P[r * 3 + 2] === P[i * 3 + 2]; for (let l = 0; e && l < L.length; l++) { const o = L[l][1], s = L[l][2]; for (let z = 0; z < s; z++) if (o[r * s + z] !== o[i * s + z]) { e = false; break; } } if (e) { I[i] = j; break; } }
  }
  const pk = (o, s) => { const r = new o.constructor(m * s); for (let i = 0; i < m; i++) for (let z = 0; z < s; z++) r[i * s + z] = o[U[i] * s + z]; return r; };
  g.setAttribute('position', new THREE.BufferAttribute(pk(P, 3), 3)); for (const [k, o, s] of L) { const r = pk(o, s); g.setAttribute(k, k === 'normal' ? new THREE.BufferAttribute(r, s, true) : r instanceof Uint16Array ? new THREE.Float16BufferAttribute(r, s) : new THREE.BufferAttribute(r, s)); }
  g.setIndex(new THREE.BufferAttribute(I, 1)); return bos(g, 'normal', 'uv', 'color', 'aM', 'aS');
}

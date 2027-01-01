// Ordubad kəndləri peykdən gözlə oxunub: yol, ev və görünən divarlar (js/kenddata.js). Ölçülməyən həyət bura yazılmır
import * as C from './core.js';
import * as W from './world.js';
import { KEND } from './kenddata.js';
const hp = Math.hypot, xy = s => s.trim().split(' ').map(q => q.split(',').map(Number));
/** nöqtənin yola proyeksiyası: {d, s: yol boyu məsafə, i: parça, p} */
function pro(P, x, z) { let m = { d: 1e9 }, s = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], u = P[i][0] - a[0], v = P[i][1] - a[1], l = hp(u, v) || 1e-9, t = Math.max(0, Math.min(1, ((x - a[0]) * u + (z - a[1]) * v) / l / l)), p = [a[0] + u * t, a[1] + v * t], d = hp(p[0] - x, p[1] - z); if (d < m.d) m = { d, s: s + l * t, i, p }; s += l; } m.L = s; return m; }
/** yolun (x,z) yerində dəqiq təpə: 1.2 m-dəki hazır təpə, yoxsa yenisi */
function tepe(r, x, z) { const q = pro(r.p, x, z), a = r.p[q.i - 1], b = r.p[q.i], n = hp(a[0] - q.p[0], a[1] - q.p[1]) < hp(b[0] - q.p[0], b[1] - q.p[1]) ? a : b; if (hp(n[0] - q.p[0], n[1] - q.p[1]) < 1.2) return n; r.p = [...r.p.slice(0, q.i), q.p, ...r.p.slice(q.i)]; return q.p; }
/** D sətri: mövcud yolun bir hissəsi yeni xətlə əvəzlənir; oradan ayrılan yolların ucu da yeni xəttə köçür */
function duzelt(R, N) {
  const A = N[0], B = N[N.length - 1], yan = (q, x, z) => q.p.some((p, i) => { const o = q.p[i ? i - 1 : 0]; return x > Math.min(p[0], o[0]) - 14 && x < Math.max(p[0], o[0]) + 14 && z > Math.min(p[1], o[1]) - 14 && z < Math.max(p[1], o[1]) + 14; }); let r = null, e = 1e9; for (const q of R) { if (!yan(q, ...A) && !yan(q, ...B)) continue; const a = pro(q.p, ...A), b = pro(q.p, ...B); if (Math.min(a.d, b.d) > 14 || Math.abs(a.s - b.s) < 4) continue; let s = Math.min(a.d, 30) + Math.min(b.d, 30), n = 2; for (const c of N) { s += Math.min(pro(q.p, ...c).d, 30); n++; } if (s / n < e) { e = s / n; r = q; } }
  if (!r || e > 14) return 0; if (pro(r.p, ...A).s > pro(r.p, ...B).s) N = [...N].reverse();
  const a = pro(r.p, ...N[0]), b = pro(r.p, ...N[N.length - 1]), bas = r.p.slice(0, a.i), son = r.p.slice(b.i), ac = a.s < .5, bc = b.s > b.L - .5, orta = r.p.slice(a.i, b.i), bagli = p => R.some(q => q !== r && q.p.some(c => c[0] === p[0] && c[1] === p[1])), koc = (p, t) => { for (const q of R) if (q !== r && q.p.some(c => c[0] === p[0] && c[1] === p[1])) q.p = q.p.map(c => c[0] === p[0] && c[1] === p[1] ? t : c); }, n = [...N];
  // uclar: yolun öz ucudursa yeni nöqtə qalır (qovşaqdırsa, 18 m-ə qədər o biri yollar da köçür), ortadırsa yolun üstünə oturur
  const B1 = n[n.length - 1], P0 = r.p[0], P1 = r.p[r.p.length - 1]; if (ac) { bas.length = 0; if (bagli(P0)) hp(P0[0] - n[0][0], P0[1] - n[0][1]) < 18 ? koc(P0, n[0]) : n[0] = P0; } else n[0] = a.p; if (bc) { son.length = 0; if (bagli(P1)) hp(P1[0] - B1[0], P1[1] - B1[1]) < 18 ? koc(P1, B1) : n[n.length - 1] = P1; } else n[n.length - 1] = b.p;
  r.p = [...bas.filter(p => hp(p[0] - n[0][0], p[1] - n[0][1]) > .3 || bagli(p)), ...n, ...son.filter(p => hp(p[0] - n[n.length - 1][0], p[1] - n[n.length - 1][1]) > .3 || bagli(p))];
  for (const p of orta) for (const q of R) if (q !== r) for (let i = 0; i < q.p.length; i++) if (q.p[i][0] === p[0] && q.p[i][1] === p[1]) { const t = tepe(r, ...p); q.p = q.p.map((c, j) => j === i ? t : c); }
  return 1;
}
/** R sətri: yeni yol; 7 m-dən yaxın uc mövcud yolun təpəsinə bağlanır */
function yeni(R, k, N, ad) { const uc = (x, z) => { let b = null, d = 7; for (const q of R) { const t = pro(q.p, x, z); if (t.d < d) { d = t.d; b = q; } } return b && tepe(b, x, z); }, a = uc(...N[0]), b = uc(...N[N.length - 1]); if (a) N[0] = a; if (b && b !== a) N[N.length - 1] = b; const r = { k, name: ad || '', p: N, w: C.WIDTH[k], sk: 0 }; C.roads.push(r); R.push(r); return [a, b]; }
export const NET = { D: 0, R: 0, H: 0, M: 0, S: 0, W: 0, tek: [], yox: [] };
/** yollar və divarlar: indekslənmədən əvvəl */
export function yollar() {
  for (const [ad, x0, z0, x1, z1, T] of KEND) {
    const R = C.roads.filter(r => r.p.some(p => p[0] > x0 && p[0] < x1 && p[1] > z0 && p[1] < z1)), V = [];
    for (const l of T.trim().split('\n')) {
      const k = l[0], v = l.slice(2);
      if (k === 'D') duzelt(R, xy(v)) ? NET.D++ : NET.yox.push(ad + ' ' + l.slice(0, 30));
      else if (k === 'R') { const [a, b] = yeni(R, v[0], xy(v.slice(2))); NET.R++; if (!a && !b) NET.tek.push(ad + ' ' + l.slice(0, 30)); }
      else if (k === 'W') { const p = xy(v); for (let i = 1; i < p.length; i++) V.push('W ' + p[i - 1].join(' ') + ' ' + p[i].join(' ')); NET.W++; }
    }
    if (V.length) W.parseHeyet('P ' + (x0 - 2) + ',' + z0 + ' ' + (x0 - 1) + ',' + z0 + ' ' + (x0 - 1) + ',' + (z0 + 1) + '\n' + V.join('\n'));
  }
}
/** evlər: bütün mənbələr oxunub yoldan çəkiləndən sonra (yerler.js relyef-in əvvəlində) */
export function evler() {
  for (const [ad, x0, z0, x1, z1, T] of KEND) {
    const B = C.rblocks.filter(q => q[2] > .5 && q[0] > x0 && q[0] < x1 && q[1] > z0 && q[1] < z1), yax = (x, z, r) => { let b = null; for (const q of B) { const d = hp(q[0] - x, q[1] - z); if (d < r && q[2] > .5) { r = d; b = q; } } return b; };
    for (const l of T.trim().split('\n')) {
      const k = l[0]; if (!'HMS'.includes(k)) continue; const v = l.slice(2).split(' '), n = v.map(Number), [x, z, w, d] = n;
      if (k === 'H') { if (yax(x, z, 4)) { NET.yox.push(ad + ' ' + l); continue; } const a = (n[4] * Math.PI / 180 + Math.PI) % Math.PI, q = v[5] ? [x, z, w, d, a, 3.2, 1, v[5], w * d < 45 ? 1 : 0] : [x, z, w, d, a, w * d > 170 ? 6 : 3.2, 1]; C.rblocks.push(q); B.push(q); NET.H++; continue; }
      const q = yax(x, z, 5); if (!q) { NET.yox.push(ad + ' ' + l); continue; }
      if (k === 'S') { q[2] = q[3] = .1; NET.S++; } else { q[0] = n[2]; q[1] = n[3]; if (n[4]) { q[2] = n[4]; q[3] = n[5]; } NET.M++; }
    }
  }
}

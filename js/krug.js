// Kruqdan aşağı: dairə, kompüter məktəbi, dönərxana və aptek, Düz market, dar döngələr, beşmərtəbələr, vağzal, internat məktəbi
import * as C from './core.js';
/* dairənin mərkəzi (peykdən) */ export const O = [-629.5, 796]; const RR = 9;
/** yollar indekslənməzdən əvvəl: döngələr dar və torpaq olur, dairə halqa yola çevrilir, N. Rəfiyev küçəsinin başı real xəttə çəkilir */
export function yollar() {
  const at = (x, z) => C.roads.filter(r => Math.hypot(r.p[0][0] - x, r.p[0][1] - z) < 2 || Math.hypot(r.p[r.p.length - 1][0] - x, r.p[r.p.length - 1][1] - z) < 2);
  for (const r of C.roads) { if (r.k !== 'R') continue; const m = r.p[r.p.length >> 1], e = r.p[0]; if (m[0] < -1000 || e[0] < -1100 || m[0] > -130 || m[1] < 620 || m[1] > 1372) continue; if (/döngə/.test(r.name) || !r.name && !(Math.abs(e[0] + 142) < 3) && !(Math.abs(e[0] + 994) < 3) && !(Math.abs(e[0] + 649) < 3)) { r.w = 3.5; r.dirt = 1; } }
  for (const r of at(-631, 790)) { if (Math.hypot(r.p[0][0] + 631, r.p[0][1] - 790) > 2) r.p.reverse(); const ref = /Rəfiyev/.test(r.name);
    if (ref) { while (r.p[0][1] < 866) r.p.shift(); const top = [[-629.6, O[1] + RR], [-630, 812], [-633, 826], [-641.5, 843.5], [-652.5, 860.5]]; C.roads.push({ k: r.k, name: r.name, w: r.w, p: top, sk: 1.9 }); r.p.unshift(top[4]); }
    else { r.p.shift(); while (Math.hypot(r.p[0][0] - O[0], r.p[0][1] - O[1]) < RR + 1) r.p.shift(); const q = r.p[0], l = Math.hypot(q[0] - O[0], q[1] - O[1]); r.p.unshift([O[0] + (q[0] - O[0]) / l * RR, O[1] + (q[1] - O[1]) / l * RR]); } }
  for (const r of at(-667, 798)) { const p = r.p, l = p[p.length - 1]; if (Math.hypot(l[0] + 667, l[1] - 798) < 2) l[1] = 805; }
  const p = []; for (let i = 0; i <= 32; i++) { const t = i / 32 * Math.PI * 2; p.push([O[0] + Math.cos(t) * RR, O[1] - Math.sin(t) * RR]); } C.roads.push({ k: 'S', name: '', w: 8, p, ring: 1, sk: 0 });
}

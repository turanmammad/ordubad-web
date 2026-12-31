// Ətraf səsləri: addım, yaxından keçən maşınlar, qatar. Hamısı burada sintez olunur, səs faylı yoxdur
import * as C from './core.js';
import { satAt } from './world.js';
const { clamp, MOBILE } = C, TAU = Math.PI * 2, UZAQ = 75, QATAR = 260, NM = MOBILE ? 3 : 4;
/** hal: səslənən vəziyyət (sınaq da bunu oxuyur): yer – son addımın səthi, n – addım sayı, v – maşın səsləri, q – qatar */
export const hal = { yer: '', n: 0, v: [], q: null };
let ac = null, stp, sag = 0, buf, bd = 1, sus1 = true, secT = 0, son = null, sonK = '', tq = 0;
/* ---------- səslərin qurulması ---------- */
const boz = () => Math.random() * 2 - 1;
/** f(t, i) → səs; pik səviyyəsinə gətirilir */
function qur(san, pik, f) { const sr = ac.sampleRate, n = san * sr | 0, b = ac.createBuffer(1, n, sr), d = b.getChannelData(0); let m = 1e-6; for (let i = 0; i < n; i++) { d[i] = f(i / sr, i); m = Math.max(m, Math.abs(d[i])); } const son = sr * .006; for (let i = 0; i < n; i++) d[i] *= pik / m * Math.min(1, (n - i) / son); return b; }
/** bir addım: k = zərbə [Hz, güc, sönmə], xışıltı süzgəci və forması səthə görə */
const YER = {
  asfalt: () => { let a = 0, h = 0; const z = 88 + Math.random() * 14, s = .055 + Math.random() * .02; return qur(.16, .5, t => { const w = boz(); a += (w - a) * .42; h += (a - h) * .09; return Math.sin(TAU * z * t) * Math.exp(-t * 55) * .7 + (a - h) * (Math.exp(-t * 130) * 1.5 + (t > s ? Math.exp(-(t - s) * 60) * .28 : 0)); }); },
  torpaq: () => { let a = 0, h = 0, e = 0; return qur(.2, .46, t => { /* çınqıl: seyrək dənələrin xırçıltısı */ if (Math.random() < .011 * Math.exp(-t * 9)) e = .5 + Math.random(); e *= .985; const w = boz(); a += (w - a) * .55; h += (a - h) * .16; return Math.sin(TAU * 72 * t) * Math.exp(-t * 45) * .45 + (a - h) * (e * 1.5 + .22 * Math.exp(-t * 22)); }); },
  ot: () => { let a = 0, h = 0; return qur(.24, .26, t => { const w = boz(); a += (w - a) * .3; h += (a - h) * .06; return Math.sin(TAU * 58 * t) * Math.exp(-t * 38) * .22 + (a - h) * Math.min(1, t / .035) * Math.exp(-t * 17); }); },
  doseme: () => { let a = 0; const z = 172 + Math.random() * 22; return qur(.2, .44, t => { a += (boz() - a) * .5; return (Math.sin(TAU * z * t) * .6 + Math.sin(TAU * z * 2.31 * t) * .3) * Math.exp(-t * 34) + Math.sin(TAU * 82 * t) * Math.exp(-t * 40) * .5 + a * Math.exp(-t * 210) * 1.1; }); } };
/** dövrə: başı ilə sonu qarışdırılır ki, tıqqıldamasın */
function dovre(san, pik, f) { const sr = ac.sampleRate, n = san * sr | 0, k = sr * .12 | 0, b = qur(san + .13, pik, f), s = b.getChannelData(0), o = ac.createBuffer(1, n, sr), d = o.getChannelData(0); for (let i = 0; i < n; i++) d[i] = i < k ? s[i] * Math.sqrt(i / k) + s[n + i] * Math.sqrt(1 - i / k) : s[i]; return o; }
const yan = () => ac.createStereoPanner ? ac.createStereoPanner() : null; /* köhnə iOS-da yoxdur: ortadan eşidilir */
function zencir(out, tip = 'lowpass') { const f = ac.createBiquadFilter(), g = ac.createGain(), p = yan(); f.type = tip; f.Q.value = .5; g.gain.value = 0; f.connect(g); (p ? g.connect(p) : g).connect(out); return { f, g: g.gain, p: p && p.pan }; }
function fasile(b, z, r = 1) { const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = r; s.connect(z.f); s.start(0, Math.random() * b.duration); z.r = s.playbackRate; return z; }
/** audio() bir dəfə çağırır; bütün daimi node-lar burada qurulur, sonra yenisi yaranmır (addım və rels tıqqıltısı qısa birdəfəlik mənbədir, özü silinir) */
export function init(a, out) {
  ac = a; buf = {}; for (const k in YER) buf[k] = [0, 1, 2].map(YER[k]);
  stp = [0, 1].map(i => { const z = zencir(out); z.f.frequency.value = 9000; if (z.p) z.p.value = i ? .14 : -.14; return z; });
  let l = 0, h = 0; const mt = dovre(2, .8, t => { const w = boz(); l += (w - l) * .2; h += (l - h) * .012; let y = 0; for (let k = 1; k < 7; k++) y += Math.sin(TAU * 42 * k * t + k * k) / k ** 1.1; return y * .17 * (1 + .25 * Math.sin(TAU * 21 * t)) + (l - h) * 1.15; });
  for (let i = 0; i < NM; i++) hal.v.push(Object.assign(fasile(mt, zencir(out)), { c: null, e: 0, d: 99, u: 0, vr: 0, s: 0 }));
  let b = 0, c = 0; const q = hal.q = fasile(dovre(3, .8, t => { b += (boz() - b) * .035; c += (boz() - c) * .25; return b * 3.2 * (1 + .3 * Math.sin(TAU * 1.667 * t)) + c * .13; }), zencir(out)); q.t = zencir(out); q.s = 0; q.d = 1e9;
  buf.rels = [0, 1, 2].map(i => { let n = 0; const z = 300 + i * 34; return qur(.17, .85, t => { n += (boz() - n) * .4; return Math.sin(TAU * 74 * t) * Math.exp(-t * 30) * .9 + Math.sin(TAU * z * t) * Math.exp(-t * 46) * .4 + Math.sin(TAU * 1130 * t) * Math.exp(-t * 95) * .16 + n * Math.exp(-t * 120) * .7; }); });
}
/** qısa səs: hazır yazı daimi zəncirə qoşulur */
function vur(b, z, v, r) { const s = ac.createBufferSource(), t = ac.currentTime; s.buffer = b; s.playbackRate.value = r; z.g.cancelScheduledValues(t); z.g.setValueAtTime(v, t); s.connect(z.f); s.onended = () => s.disconnect(); s.start(t); }
/** ayağın altı: asfalt (yol, səki, meydan, pilləkən, plitə), torpaq (kənd yolu, çöl, çınqıl), ot */
export function yer(x, z, y) {
  if (y > C.foot(x, z) + .04 || C.meydanda(x, z)) return 'asfalt'; const { d, seg } = C.roadDist(x, z);
  if (seg && d < (seg.r.sw || 0)) return seg.r.dirt || 'KX'.includes(seg.r.k) ? 'torpaq' : 'asfalt';
  const [r, g] = satAt(x, z); return g > r + (C.settled(x, z) ? 4 : -4) ? 'ot' : 'torpaq'; /* otu bitirən qayda ilə eyni (world.js) */
}
function addim(k, v) { hal.yer = k; hal.n++; sag ^= 1; bd = (bd + 1 + (Math.random() * 2 | 0)) % 3; const q = clamp((v - 1) / 5, 0, 1); stp[sag].f.frequency.value = 5200 + q * 5000; vur(buf[k][bd], stp[sag], (.42 + q * .5) * (.88 + Math.random() * .24), .93 + Math.random() * .12 + q * .06); }
/* ayağın yerə dəydiyi kadrlar data/ppl-dəki skeletdən ölçülüb: yeriş 16 kadr, qaçış 12 kadr */
const DEY = { w: [5.5, 13.5], r: [5.2, 11.4] };
function ayaq(leg, m, inn) {
  let k, p, v = leg.v; if (inn) { k = 'i'; p = inn.bob / TAU + .25; } /* içəridə baxış nöqtəsi ən aşağı enəndə */ else if (m.real) { k = v > 3.2 ? 'r' : v > .12 ? 'w' : ''; p = m.ph || 0; } else { k = v > .12 ? 's' : ''; p = leg.ph / Math.PI; }
  if (k !== sonK || son === null) { sonK = k; son = p; return; } const a = son; son = p; if (!k || p === a) return;
  if (k === 'i' || k === 's') { if (Math.floor(p) !== Math.floor(a)) { if (k === 'i') addim('doseme', 2.2); else addim(yer(leg.x, leg.z, leg.y), v); } return; }
  for (const s of DEY[k]) if (p > a ? s > a && s <= p : s > a || s <= p) { addim(yer(leg.x, leg.z, leg.y), v); break; }
}
/* ---------- keçən maşınlar: NM daimi səs ən yaxın maşınlara paylanır ---------- */
const yx = Array(NM).fill(null), yd = Array(NM).fill(0);
function sec(T, x, z) {
  yx.fill(null); yd.fill(UZAQ); for (const c of T) { if (c.n === null) continue; const h = hal.v.some(q => q.c === c); let d = Math.hypot(c.x - x, c.z - z); if (d > UZAQ) continue; if (h) d -= 6; for (let i = 0; i < NM; i++) if (d < yd[i]) { for (let j = NM - 1; j > i; j--) { yd[j] = yd[j - 1]; yx[j] = yx[j - 1]; } yd[i] = d; yx[i] = c; break; } }
  for (const q of hal.v) if (q.c && !yx.includes(q.c)) q.c = null;
  for (const c of yx) if (c && !hal.v.some(q => q.c === c)) { const q = hal.v.find(q => !q.c && q.e < .02); if (!q) break; q.c = c; q.e = 0; q.d = Math.hypot(c.x - x, c.z - z); q.vr = 0; }
}
const S = (p, v, k = .05) => p.setTargetAtTime(v, ac.currentTime, k);
/** m: 'car' | 'walk' | 'plane'; T: trafik; Q: vaqonlar; qv: qatarın sürəti */
export function tick(dt, m, leg, mdl, inn, cam, T, Q, qv) {
  if (!ac || ac.state !== 'running') return; if (m === 'plane') { sus(); return; } sus1 = false;
  if (m === 'walk') ayaq(leg, mdl, inn.on ? inn : null); else son = null;
  if (inn.on) { for (const q of hal.v) { q.c = null; q.e = 0; S(q.g, 0); } S(hal.q.g, 0); S(hal.q.t.g, 0); hal.q.s = 0; return; }
  const { x, z } = cam.position, e = cam.matrixWorld.elements, rl = Math.hypot(e[0], e[2]) || 1, rx = e[0] / rl, rz = e[2] / rl, ic = m === 'car' ? .6 : 1; /* maşının içində bayır səsi boğulur */
  if ((secT -= dt) < 0) { secT = .2; sec(T, x, z); }
  for (const q of hal.v) { const c = q.c; if (c && c.n === null) q.c = null; q.e += ((q.c ? 1 : 0) - q.e) * Math.min(1, dt * 9);
    if (q.c) { const dx = c.x - x, dz = c.z - z, d = Math.hypot(dx, dz), v = Math.abs(c.v || 0), b = c.big ? 1 : 0, a = d / 11; q.vr += (clamp((d - q.d) / Math.max(dt, .004), -45, 45) - q.vr) * Math.min(1, dt * 6); q.d = d; q.s = .34 * (.16 + Math.min(1, v / 15) * .84) * (b ? 1.35 : 1) / (1 + a * a) * clamp((UZAQ - d) / 25, 0, 1) * ic;
      S(q.r, (b ? .62 : .8) * (1 + Math.min(v, 30) * .022) * (1 - q.vr / 343)); S(q.f.frequency, (420 + Math.min(v, 30) * 130) * (m === 'car' ? .55 : 1) * (1 - .6 * clamp(d / UZAQ, 0, 1))); if (q.p) S(q.p, clamp((dx * rx + dz * rz) / Math.max(d, 5), -1, 1) * .85); }
    S(q.g, q.s * q.e); }
  { const q = hal.q; let b = 1e9, w = null; for (const c of Q) { const d = Math.hypot(c.position.x - x, c.position.z - z); if (d < b) { b = d; w = c; } } q.d = b; const u = clamp((QATAR - b) / 80, 0, 1) / (1 + (b / 32) ** 1.6) * ic, h = clamp(qv / 14, 0, 1); q.s = u * h; const pn = w ? clamp(((w.position.x - x) * rx + (w.position.z - z) * rz) / Math.max(b, 8), -1, 1) * .8 : 0, lf = 500 + 3600 / (1 + b / 40);
    S(q.g, .5 * q.s, .12); S(q.r, .7 + h * .4, .2); S(q.f.frequency, lf * .5); S(q.t.f.frequency, lf); if (q.p) { S(q.p, pn); S(q.t.p, pn); }
    /* rels birləşməsindən vaqonun dörd oxu keçir: ta-tam … ta-tam (vaqon 16.4 m, arabacığın oxları arası 2.4 m) */
    const a = tq; tq = (tq + qv * dt) % 16.4; if (q.s > .004) for (const [i, o] of OX) if (tq >= a ? o > a && o <= tq : o > a || o <= tq) { vur(buf.rels[i % 3], q.t, .8 * u * (.35 + h * .65) * (i % 2 ? 1 : .8), .96 + Math.random() * .08); break; } }
}
const OX = [[0, 1], [1, 3.4], [2, 13], [3, 15.4]];
/** fasilədə, təyyarədə: hamısı susur (dövrə dayanır, ona görə ayrıca çağırılır) */
export function sus() { if (!ac || sus1) return; sus1 = true; son = null; for (const z of stp) { z.g.cancelScheduledValues(ac.currentTime); S(z.g, 0, .03); } for (const q of hal.v) { q.c = null; q.e = 0; S(q.g, 0); } S(hal.q.g, 0); hal.q.t.g.cancelScheduledValues(ac.currentTime); S(hal.q.t.g, 0); hal.q.s = 0; }

// Hər maşının öz mühərrik səsi: yazı (ElevenLabs) + alışmaların sintezi. VAZ-2107, ZAZ-968M, UNI-V, digər maşınlar, elektrik, avtobus; W202, M5, T2, X5, G, Z8, 911 yalnız sintezdir
const TAU = Math.PI * 2;
/** idle/run: yazılar; k: dövr artanda sürət; w/dx: silindrlərin gücü və alışma aralığının əyriliyi; p: səsin rezonansları [Hz, güc]; dc: sönmə; nz: xırıltı; tk: klapan çıqqıltısı; lp: süzgəc; mix: boş dövrədə sintezin payı */
const V = { idle: 'e_idle', lo: .4, hi: 12.4, k: 3.1, ik: 1.9, iv: .62, F: 24, w: [1, .82, .93, .74], dx: [0, 0, 0, 0], jt: .05, p: [[74, .8], [151, .42], [318, .16]], dc: 46, nz: .8, tk: 0, lp: [520, 1500, 900], mix: .25, v: 1 };
const REC = { lo: .35, hi: 11.15 };
export const MOT = {
  vaz: V, bus: { ...V, rate: .72, ir: .74 },
  zaz: { ...REC, idle: 'e_zaz', run: 'e_zazr', k: 3.3, ik: 1.2, iv: .74, rv: 1.45, rr: [.62, .62], F: 21, w: [1, .52, .88, .6], dx: [0, .13, -.04, .1], jt: .1, p: [[96, .7], [212, .5], [455, .3], [890, .1]], dc: 62, nz: 1.15, tk: .5, lp: [900, 2300, 1300], mix: .62, v: .95 },
  univ: { ...REC, idle: 'e_uni', run: 'e_unir', k: 3.9, ik: .9, iv: .8, rv: .95, rr: [.6, .85], F: 26, w: [1, .95, .98, .94], dx: [0, 0, 0, 0], jt: .015, p: [[56, .95], [112, .5], [171, .22]], dc: 30, nz: .22, tk: 0, lp: [300, 900, 900], mix: .18, v: 1.05, turbo: 1 },
  yeni: { ...REC, idle: 'e_uni', ir: 1.16, k: 3.6, ik: 1.1, iv: .55, F: 26, w: [1, .93, .97, .9], dx: [0, 0, 0, 0], jt: .02, p: [[68, .85], [137, .42], [205, .15]], dc: 36, nz: .3, tk: 0, lp: [340, 1000, 800], mix: .3, v: .85 },
  /* yalnız sintez (yazı deyil): F = boş dövr × silindr / 120, w/dx uzunluğu = silindr sayı; dövr aralığı k ilə sıxılıb ki, rezonanslar cırlamasın */
  w202: { k: 3.4, F: 27, w: [1, .8, .95, .84], dx: [0, .03, 0, -.02], jt: .035, p: [[82, .75], [164, .5], [322, .2]], dc: 44, nz: .55, tk: .16, lp: [430, 1500, 900], mix: 1, v: .95 },
  t2: { F: 28, w: [1, .97, .99, .96], dx: [0, 0, 0, 0], jt: .012, p: [[62, .9], [118, .55], [236, .12]], dc: 34, nz: .35, tk: .05, k: 3.3, lp: [300, 950, 900], mix: 1, v: .95, turbo: 1 },
  x5: { F: 34, w: [1, .95, .98, .96, .99, .94], dx: [0, 0, 0, 0, 0, 0], jt: .008, p: [[68, .85], [204, .4], [306, .14]], dc: 48, nz: .25, tk: 0, k: 3.5, lp: [330, 1150, 1000], mix: 1, v: .95, turbo: 1 },
  f90: { F: 47, w: [1, .62, .9, .7, .97, .58, .85, .74], dx: [0, .1, -.05, .06, 0, .12, -.07, .04], jt: .03, p: [[58, .95], [117, .6], [262, .3], [540, .1]], dc: 52, nz: .7, tk: 0, k: 3.9, lp: [480, 2100, 1700], mix: 1, v: 1, turbo: 1 },
  gelik: { F: 40, w: [1, .4, .85, .5, .95, .36, .8, .55], dx: [0, .2, -.1, .12, .02, .22, -.12, .1], jt: .05, p: [[46, 1.1], [92, .7], [185, .3], [410, .12]], dc: 38, nz: 1, tk: 0, k: 3, lp: [420, 1500, 1500], mix: 1, v: 1.05 },
  z8: { F: 50, w: [1, .78, .94, .82, .98, .76, .9, .85], dx: [0, .05, -.03, .04, 0, .06, -.04, .02], jt: .02, p: [[76, .7], [228, .6], [455, .32], [910, .1]], dc: 66, nz: .45, tk: .1, k: 4.3, lp: [650, 2600, 1500], mix: 1, v: .95 },
  g30: { F: 50, w: [1, .62, .9, .7, .97, .58, .85, .74], dx: [0, .1, -.05, .06, 0, .12, -.07, .04], jt: .03, p: [[58, .95], [117, .6], [262, .3], [540, .1]], dc: 52, nz: .7, tk: 0, k: 3.9, lp: [480, 2100, 1700], mix: 1, v: 1, turbo: 1 },
  p911: { F: 42, w: [1, .72, .9, .98, .7, .92], dx: [0, .07, -.05, 0, .07, -.05], jt: .02, p: [[94, .8], [188, .35], [376, .5], [1130, .15]], dc: 60, nz: .8, tk: .3, k: 5, lp: [700, 3000, 1900], mix: 1, v: .95, turbo: 1 },
  elektro: { cur: 1, v: 1 } };
let ac = null, out = null, buf = null, load = null, have = null, cur = null, last = null, boost = 0, pg = 0; const syn = {};
export function init(a, o, b, l, h) { ac = a; out = o; buf = b; load = l; have = h; }
function make(id) { const q = MOT[id], sr = ac.sampleRate, n0 = q.w.length, N = Math.ceil(32 / n0) * n0, len = Math.round(sr * N / q.F), b = ac.createBuffer(1, len, sr), d = b.getChannelData(0);
  for (let k = 0; k < N; k++) { const s = Math.round((k + q.dx[k % n0] + (Math.random() - .5) * q.jt) * sr / q.F), g = q.w[k % n0] * (.92 + Math.random() * .16); let n = 0; for (let i = 0; i < sr * .075; i++) { const t = i / sr, e = Math.exp(-t * q.dc), j = (s + i + len) % len; n = n * .72 + (Math.random() * 2 - 1) * .28; let y = n * q.nz * Math.exp(-t * 60); for (const [f, v] of q.p) y += Math.sin(TAU * f * t + (f > 100 ? .6 : 0)) * v; d[j] += g * e * y; }
    if (q.tk) for (const o of [.22, .71]) { const c = Math.round(s + o * sr / q.F), v = q.tk * (.6 + Math.random() * .4); for (let i = 0; i < sr * .012; i++) { const t = i / sr; d[(c + i + len) % len] += v * Math.exp(-t * 420) * (Math.sin(TAU * 2350 * t) * .5 + (Math.random() - .5) * .8); } } }
  for (let i = 0; i < len; i++) d[i] = Math.tanh(d[i] * 1.25) * .8; return b; }
function loop(b, lo, hi) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; if (hi) { s.loopStart = lo; s.loopEnd = hi; } g.gain.value = 0; s.connect(g).connect(out); s.start(0, hi ? lo + Math.random() * (hi - lo - .5) : 0); return { s, g }; }
function osc(f) { const s = ac.createOscillator(), g = ac.createGain(); s.frequency.value = f; g.gain.value = 0; s.connect(g).connect(out); s.start(); return { s, g }; }
/** maşın dəyişəndə köhnə səs sönür, yenisi qurulur; yazı gələnə qədər sintez işləyir */
function pick(id) { const t = ac.currentTime; if (cur) for (const n of cur.all) { n.g.gain.cancelScheduledValues(t); n.g.gain.setTargetAtTime(0, t, .06); n.s.stop(t + .4); }
  const q = MOT[id], c = cur = { id, q, all: [] }, add = n => (c.all.push(n), n); boost = pg = 0; if (q.cur) { c.w = [add(osc(180)), add(osc(362))]; return; }
  const m = add(loop(syn[id === 'bus' ? 'vaz' : id] ||= make(id))), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .6; lp.frequency.value = q.lp[0]; m.s.disconnect(); m.s.connect(lp).connect(m.g); c.m = m; c.lp = lp; if (q.turbo) c.tb = add(osc(3000));
  for (const n of ['idle', 'run']) { const f = q[n]; if (!f || !have.has(f)) continue; (buf[f] ? Promise.resolve() : load(f)).then(() => { if (cur === c && buf[f]) c[n] = add(loop(buf[f], q.lo, q.hi)); }).catch(() => { }); } }
/** turbo klapanı: qaz birdən buraxılanda «pşş» */
function puff(v) { const t = ac.currentTime, n = ac.sampleRate * .34 | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.min(1, i / 300) * Math.exp(-i / n * 5); const s = ac.createBufferSource(), p = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; p.type = 'bandpass'; p.Q.value = 1.1; p.frequency.setValueAtTime(3600, t); p.frequency.exponentialRampToValueAtTime(1100, t + .3); g.gain.value = .3 * v; s.connect(p).connect(g).connect(out); s.start(); }
/** r: dövr 0…1, gas 0…1 */
export function rev(r, gas, on, id) { if (!ac) return; if (on && id !== last) { last = id; pick(id); } const c = cur; if (!c) return; const q = c.q, t = ac.currentTime, S = (p, v, k = .09) => p.setTargetAtTime(v, t, k), v = on ? q.v : 0;
  if (q.cur) { S(c.w[0].s.frequency, 170 + r * 900); S(c.w[1].s.frequency, 344 + r * 1830); S(c.w[0].g.gain, v * (.01 + r * .05 + gas * .03)); S(c.w[1].g.gain, v * (.004 + r * .02 + gas * .014)); return; }
  S(c.m.s.playbackRate, (q.rate || 1) * (1 + r * q.k)); S(c.lp.frequency, q.lp[0] + r * q.lp[1] + gas * q.lp[2], .1); const e = c.idle ? Math.min(1, q.mix + r * 2.4 + gas * .35) : 1, h = c.run ? Math.min(1, Math.max(0, (r - .12) * 2.6)) : 0; S(c.m.g.gain, v * (.17 + gas * .16 + r * .08) * e * (1 - h * .35));
  if (c.idle) { S(c.idle.s.playbackRate, (q.ir || 1) * (1 + r * q.ik)); S(c.idle.g.gain, v * Math.max(0, q.iv * (1 - h * .75) - Math.min(.3, r * .5) + gas * .12)); }
  if (c.run) { S(c.run.s.playbackRate, q.rr[0] + r * q.rr[1]); S(c.run.g.gain, v * h * q.rv * (.55 + gas * .45)); }
  if (c.tb) { boost += (gas * Math.min(1, r * 2.2) - boost) * (gas > pg - .01 ? .03 : .12); S(c.tb.s.frequency, 2300 + boost * 4300, .12); S(c.tb.g.gain, on ? boost * boost * .02 : 0, .08); if (on && pg > .5 && gas < .15 && boost > .32) puff(boost); if (gas < .15) boost *= .9; } pg = gas; }

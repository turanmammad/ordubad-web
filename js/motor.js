// Hər maşının öz mühərriki: alışmalar real dövr/dəqiqə, silindr sayı və alışma ardıcıllığı ilə hesablanır (F = dövr × silindr / 120), rezonanslar isə borunun uzunluğudur və dövrlə sürüşmür.
// Səs sintezdir, həmin maşının yazısı deyil. e_idle, e_zaz, e_uni (ElevenLabs) yalnız boş dövrün üstünə qatılır: onlarda sabit dövr yoxdur, sürətlə dartılanda sintezlə uyuşmur.
// Mənbə: S62 maks. 7000 — BMW ST038; B58 7000, S63 kəsişən kollektor — Wikipedia; S63 7200 — BMW Group Press (M5 CS); V8 ardıcıllığı 1-5-4-8-6-3-7-2 — BMW ST501; M177 1-5-4-2-6-3-7-8 — mercedesblog.com; B48 6500 — bmw-specs; T2 və UNI-V: 4 silindr, maks. güc 5500 — auto-data.net. Boş dövrlər və qalan hədlər qəbuldur.
const TAU = Math.PI * 2, NL = 5, SR = 24000;
/** rpm: [boş dövr, hədd]; b: alışma ardıcıllığı ilə hansı boru (0/1); g: silindrin gücü; dx: alışmanın sürüşməsi (addım payı); bg: ikinci borunun payı; bd: onun gecikməsi, ms; D: təzyiq zərbəsinin eni, val dərəcəsi; jt: nizamsızlıq; res: [Hz, Q, güc]; lo: əsas zərbənin payı; mf: səsboğan, Hz; nz: qaz xışıltısı; tk: klapan/forsunka çıqqıltısı; lp: süzgəc [boş, +dövr, +qaz]; pop: qaz buraxılanda partlayış */
const I4 = [0, 0, 0, 0], BMW8 = [0, 1, 0, 1, 1, 0, 1, 0], AMG8 = [0, 1, 0, 0, 1, 0, 1, 1];
const V = { rpm: [850, 6000], b: I4, g: [1, .8, .93, .72], D: 62, jt: .035, res: [[92, 3, 1], [205, 4, .7], [470, 4, .4], [1050, 3, .16]], lo: .8, mf: 1500, nz: .5, tk: .14, lp: [700, 1900, 1300], v: 1, idle: 'e_idle', rec: [.4, 12.4], iv: .5, ir: 1.25, mix: .55 };
const REC = [.35, 11.15];
export const MOT = {
  vaz: V,
  bus: { ...V, rpm: [650, 2800], g: [1, .92, .97, .9], D: 46, jt: .015, res: [[58, 3, 1.1], [124, 3, .7], [310, 3, .4], [1500, 2, .2]], mf: 1300, nz: .5, tk: .5, lp: [800, 1300, 900], ir: .74 },
  zaz: { rpm: [950, 4800], b: [0, 1, 0, 1], g: [1, .6, .9, .66], dx: [0, .1, 0, .08], bg: .7, bd: 1.6, D: 48, jt: .06, res: [[118, 4, .9], [265, 5, .8], [610, 5, .5], [1450, 4, .28]], lo: .55, mf: 2600, nz: .75, tk: .55, lp: [1300, 2400, 1500], v: .95, idle: 'e_zaz', rec: REC, iv: .6, ir: 1, mix: .6 },
  univ: { rpm: [800, 6000], b: I4, g: [1, .96, .98, .93], D: 78, jt: .01, res: [[64, 3, 1.1], [138, 4, .6], [330, 4, .22]], lo: .9, mf: 800, nz: .22, tk: .03, lp: [420, 1100, 1100], v: 1, turbo: 1, idle: 'e_uni', rec: REC, iv: .6, ir: 1, mix: .5 },
  yeni: { rpm: [750, 6300], b: I4, g: [1, .94, .97, .9], D: 74, jt: .014, res: [[78, 3, 1], [168, 4, .6], [390, 4, .25]], lo: .9, mf: 950, nz: .28, tk: .05, lp: [460, 1300, 900], v: .9, idle: 'e_uni', rec: REC, iv: .42, ir: 1.14, mix: .6 },
  w202: { rpm: [750, 6200], b: I4, g: [1, .86, .95, .82], D: 68, jt: .022, res: [[84, 3, 1], [188, 4, .75], [420, 4, .3], [880, 3, .1]], lo: .85, mf: 1150, nz: .36, tk: .15, lp: [560, 1600, 1000], v: .95 },
  t2: { rpm: [800, 6000], b: I4, g: [1, .95, .99, .92], D: 84, jt: .01, res: [[52, 3, 1.2], [112, 4, .7], [250, 4, .25]], lo: 1, mf: 700, nz: .3, tk: .07, lp: [540, 1000, 1000], v: .95, turbo: 1 },
  g30: { rpm: [750, 6500], b: I4, g: [1, .97, .99, .95], D: 72, jt: .008, res: [[70, 3, 1], [156, 5, .8], [355, 5, .35], [720, 4, .12]], lo: .85, mf: 1000, nz: .2, tk: .08, lp: [640, 1500, 1100], v: .95, turbo: 1 },
  x5: { rpm: [650, 7000], b: [0, 1, 0, 1, 0, 1], g: [1, .97, .99, .96, 1, .97], bg: .88, bd: .5, D: 76, jt: .006, res: [[74, 3, .9], [222, 5, .9], [445, 6, .45], [890, 5, .16]], lo: .8, mf: 1300, nz: .18, tk: .04, lp: [680, 1900, 1200], v: .95, turbo: 1, pop: .3 },
  f90: { rpm: [650, 7200], b: [0, 1, 0, 1, 0, 1, 0, 1], g: [1, .84, .95, .8, .97, .86, .92, .78], bg: .72, bd: 1.1, D: 82, jt: .016, res: [[56, 3, 1.2], [128, 4, .9], [285, 5, .5], [610, 4, .25]], lo: .95, mf: 1700, nz: .4, tk: .02, lp: [620, 2400, 1800], v: 1, turbo: 1, pop: .8 },
  gelik: { rpm: [650, 7000], b: AMG8, g: [1, .9, .96, .86, .98, .88, .94, .9], bg: .38, bd: 3.4, D: 88, jt: .03, res: [[44, 3, 1.4], [96, 3, 1.1], [190, 4, .5], [430, 3, .22]], lo: 1.1, mf: 1500, nz: .6, tk: 0, lp: [620, 1900, 1700], v: 1, turbo: .6, pop: 1 },
  z8: { rpm: [700, 7000], b: BMW8, g: [1, .95, .98, .93, .97, .94, 1, .96], bg: .6, bd: 1.9, D: 58, jt: .012, res: [[82, 4, .8], [236, 5, 1], [480, 6, .7], [980, 5, .35]], lo: .6, mf: 2600, nz: .3, tk: .06, lp: [900, 3200, 1700], v: .95, pop: .5 },
  p911: { rpm: [750, 7200], b: [0, 1, 0, 1, 0, 1], g: [1, .9, .97, .88, .98, .92], bg: .55, bd: 1.4, D: 54, jt: .014, res: [[102, 4, .7], [300, 5, .9], [690, 6, .8], [1380, 5, .35]], lo: .55, mf: 3000, nz: .6, tk: .22, lp: [950, 3400, 1900], v: .95, turbo: 1, pop: .7 },
  elektro: { cur: 1, v: 1 } };
let ac = null, out = null, buf = null, load = null, have = null, cur = null, last = null, boost = 0, pg = 0, pr = 0, cut = 0, tp = 0; const syn = new Map();
export function init(a, o, b, l, h) { ac = a; out = o; buf = b; load = l; have = h; }
/** oyunun dövrü (0,16 boş … 1 hədd) → real dövr/dəqiqə */
export const rpmOf = (r, id) => { const [a, b] = MOT[id].rpm; return a + Math.min(1.04, Math.max(0, (r - .16) / .84)) * (b - a); };
/** ilgək dairəvidir: quyruq əvvələ keçir, süzgəc iki dəfə dolanır, ona görə tikiş yoxdur */
function band(x, y, f, Q, v) { const n = x.length, w = TAU * f / SR, s = Math.sin(w) / 2 / Q, a = 1 + s, p = s / a * v, q = 2 * Math.cos(w) / a, u = (1 - s) / a; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) { const o = p * (x[i] - x2) + q * y1 - u * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = o; if (k) y[i] += o; } }
function low(x, f) { const a = 1 - Math.exp(-TAU * f / SR); let o = 0; for (let k = 0; k < 2; k++) for (let i = 0; i < x.length; i++) { o += a * (x[i] - o); if (k) x[i] = o; } }
/** bir dövr səviyyəsi: tam sayda dörd taktlı dövr, hamısı birinci silindrdən başlayır */
function make(q, rpm) { const sr = SR, n0 = q.g.length, N = Math.max(10, Math.round(rpm / 75)), T = sr * 120 / rpm, len = Math.round(N * T), x = new Float32Array(len), y = new Float32Array(len), ds = q.D / 6 / rpm, a = sr * ds * .16, b = sr * ds * .42, M = Math.ceil(b * 7);
  for (let c = 0; c < N; c++) for (let k = 0; k < n0; k++) { const s = Math.round((c + (k + (q.dx ? q.dx[k] : 0) + (Math.random() - .5) * q.jt) / n0) * len / N + (q.b[k] ? (q.bd || 0) * sr / 1e3 : 0)), v = q.g[k] * (q.b[k] ? q.bg : 1) * (1 + (Math.random() - .5) * q.jt * 4); let n = 0;
    for (let i = 0; i < M; i++) { const e = (1 - Math.exp(-i / a)) * Math.exp(-i / b); n = n * .6 + (Math.random() - .5) * .8; x[(s + i + len) % len] += v * (e * (1 + n * q.nz * 2) - .22 * Math.exp(-i / b / 2.2) * (i / b / 2.2)); } }
  let m = 0; for (const z of x) m += z; m /= len; for (let i = 0; i < len; i++) { x[i] -= m; y[i] = x[i] * q.lo; } for (const [f, Q, v] of q.res) band(x, y, f, Q, v * 1.6); low(y, q.mf);
  /* ən alt uğultunu telefon dinamiki vermir: onu azaldıb gücü eşidilən hissəyə veririk */
  const z = y.slice(); low(z, q.hp || 150); for (let i = 0; i < len; i++) y[i] -= z[i] * .9;
  let e = 0; for (const z of y) e += z * z; e = .2 / Math.sqrt(e / len);
  if (q.tk) for (let c = 0; c < N * n0; c++) for (const o of [.2, .7]) { const s = Math.round((c + o) * len / N / n0), v = q.tk * (.6 + Math.random() * .4) * .22 / e; for (let i = 0; i < sr * .01; i++) { const t = i / sr; y[(s + i) % len] += v * Math.exp(-t * 480) * (Math.sin(TAU * 2350 * t) * .5 + (Math.random() - .5) * .8); } }
  const B = ac.createBuffer(1, len, sr), d = B.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.tanh(y[i] * e * 1.15) / 1.15; return { B, rpm: N * 120 * sr / len }; }
/** səviyyələr kadr başına bir-bir qurulur ki, maşına minəndə oyun ilişməsin; son 3 maşın yadda qalır */
function bank(id) { const q = MOT[id], [a, b] = q.rpm, L = syn.get(id) || []; syn.delete(id); syn.set(id, L); if (syn.size > 3) syn.delete(syn.keys().next().value); if (L.length < NL) { L.push(make(q, a * (b / a) ** (L.length / (NL - 1)))); return null; } return L; }
function loop(b, lo, hi) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; if (hi) { s.loopStart = lo; s.loopEnd = hi; } g.gain.value = 0; s.connect(g).connect(out); s.start(0, hi ? lo + Math.random() * (hi - lo - .5) : 0); return { s, g }; }
function osc(f) { const s = ac.createOscillator(), g = ac.createGain(); s.frequency.value = f; g.gain.value = 0; s.connect(g).connect(out); s.start(); return { s, g }; }
/** maşın dəyişəndə köhnə səs sönür, yenisi qurulur; yazı gələnə qədər sintez tək işləyir */
function pick(id) { const t = ac.currentTime; if (cur) for (const n of cur.all) { n.g.gain.cancelScheduledValues(t); n.g.gain.setTargetAtTime(0, t, .06); n.s.stop(t + .4); }
  const q = MOT[id], c = cur = { id, q, all: [] }, add = n => (c.all.push(n), n); boost = pg = pr = cut = 0; if (q.cur) { c.w = [add(osc(180)), add(osc(362))]; } }
function start(c, L) { const q = c.q, add = n => (c.all.push(n), n), lp = ac.createBiquadFilter(), m = ac.createGain(), t0 = ac.currentTime + .02; lp.type = 'lowpass'; lp.Q.value = .6; lp.frequency.value = q.lp[0] * 1.9; m.gain.value = 0; lp.connect(m).connect(out); c.lp = lp; c.m = m;
  /* səviyyələr eyni anda, eyni val bucağından başlayır və eyni qanunla sürətlənir: keçiddə bir-birini söndürmür */
  c.L = L.map(({ B, rpm }) => { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = B; s.loop = true; s.playbackRate.value = q.rpm[0] / rpm; g.gain.value = 0; s.connect(g).connect(lp); s.start(t0); return add({ s, g, rpm }); });
  if (q.turbo) c.tb = add(osc(3000)); if (q.idle && have.has(q.idle)) (buf[q.idle] ? Promise.resolve() : load(q.idle)).then(() => { if (cur === c && buf[q.idle]) c.idle = add(loop(buf[q.idle], ...q.rec)); }).catch(() => { }); }
function hiss(f0, f1, d, v, Q, k) { const t = ac.currentTime, n = ac.sampleRate * d | 0, b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.min(1, i / k) * Math.exp(-i / n * 5); const s = ac.createBufferSource(), p = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; p.type = 'bandpass'; p.Q.value = Q; p.frequency.setValueAtTime(f0, t); p.frequency.exponentialRampToValueAtTime(f1, t + d * .9); g.gain.value = v; s.connect(p).connect(g).connect(out); s.start(); }
/** r: dövr 0…1, gas 0…1 */
export function rev(r, gas, on, id) { if (!ac) return; if (on && id !== last) { last = id; pick(id); } const c = cur; if (!c) return; const q = c.q, t = ac.currentTime, S = (p, v, k = .05) => p.setTargetAtTime(v, t, k), v = on ? q.v : 0;
  if (q.cur) { S(c.w[0].s.frequency, 170 + r * 900, .09); S(c.w[1].s.frequency, 344 + r * 1830, .09); S(c.w[0].g.gain, v * (.01 + r * .05 + gas * .03), .09); S(c.w[1].g.gain, v * (.004 + r * .02 + gas * .014), .09); return; }
  if (!c.L) { const L = bank(c.id); if (!L) return; start(c, L); }
  const R = rpmOf(r, c.id), u = Math.max(0, (R - q.rpm[0]) / (q.rpm[1] - q.rpm[0])), x = Math.min(NL - 1, Math.max(0, Math.log(R / c.L[0].rpm) / Math.log(c.L[NL - 1].rpm / c.L[0].rpm) * (NL - 1)));
  /* ötürmə dəyişəndə dövr birdən düşür: qaz bir anlıq kəsilir */
  if (gas > .5 && r < pr - .012) { if (cut < .1 && on && q.pop > .6) hiss(420, 140, .12, .3 * q.pop, .9, 60); cut = 1; } else cut *= .86; pr = r; const G = gas * (1 - cut * .8);
  c.L.forEach((l, i) => { S(l.s.playbackRate, R / l.rpm); S(l.g.gain, Math.max(0, 1 - Math.abs(x - i))); });
  const e = c.idle ? Math.max(0, 1 - u * 3.2) : 0; S(c.lp.frequency, q.lp[0] * 1.9 + u * q.lp[1] + G * q.lp[2], .06); S(c.m.gain, v * (.3 + G * .4 + u * .14) * (1 - e * (1 - (q.mix || 1))), .06);
  if (c.idle) { S(c.idle.s.playbackRate, q.ir * (1 + u * .9)); S(c.idle.g.gain, v * q.iv * e, .08); }
  if (q.pop && on && gas < .1 && u > .38 && t > tp) { tp = t + .09 + Math.random() * .3; hiss(520, 160, .1, (.12 + Math.random() * .2) * q.pop, .9, 50); }
  if (c.tb) { boost += (G * Math.min(1, u * 2.4) - boost) * (G > boost ? .03 : .12); S(c.tb.s.frequency, 2300 + boost * 4300, .12); S(c.tb.g.gain, on ? boost * boost * .012 * q.turbo : 0, .08); if (on && pg > .5 && gas < .15 && boost > .32) { hiss(3600, 1100, .34, .3 * boost * q.turbo, 1.1, 300); boost *= .3; } } pg = gas; }

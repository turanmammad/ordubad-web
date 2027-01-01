// kin.js — arcade-sim car kinematics (bicycle/tyre-slip + engine + 4-corner suspension).
// No imports, no DOM, no per-frame allocation. See bottom for exports.
//
// Conventions (match the game):
//   world x east, z south, y up. yaw increases = LEFT turn. forward f = (-sin yaw, -cos yaw), right = (cos yaw, -sin yaw).
//   st    : steer wheel angle, RIGHT positive (same as old car.st; wheel mesh rotation.y = -st)
//   v     : signed forward speed (m/s).  vy: lateral speed, RIGHT positive.  r: yaw rate = d(yaw)/dt (left positive)
//   pitch : value for body.rotation.x (nose UP positive).  roll: value for body.rotation.z (right side UP positive,
//           i.e. outward lean in a right turn).   y: absolute height of the body plane at the model origin.
//   wheel[i] (FL,FR,RL,RR): wheel-centre offset relative to body in metres, + = wheel pushed up into body (add to wheel y).
//   x,z   : position of the MODEL ORIGIN (same as car.x/car.z). Internally the CG is simulated.

let H = 1 / 120; const G = 9.81, TAU = Math.PI * 2, BUMP = .12, DROOP = .14, IDLE = .16;
const GT = [.22, .40, .60, .80, 1.0];                    // gear top speed / terminal speed
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const smooth = (a, b, x) => { const t = x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a); return t * t * (3 - 2 * t); };
const Q = { thr: 0, sx: 0, hb: 0, mu: .95, vme: 70, rr: .2, rl: 0, sinG: 0, bank: 0, on: 1 };   // per-call constants (no alloc)

export function make(sp) {
  const L = sp.wb > 0 ? sp.wb : 2.7, M = sp.mass > 0 ? sp.mass : 1400, hcg = sp.cg > 0 ? sp.cg : .55, T = sp.track > 0 ? sp.track : 1.5;
  const fw = sp.fw || .52, lr = L * fw, lf = L - lr, kind = sp.kind || 'car';
  const sport = kind === 'super' ? 2 : kind === 'sport' ? 1 : 0, big = kind === 'big' ? 1 : 0, suv = sp.suv ? 1 : 0;
  const ff = sp.fHz || (sport ? 1.7 : big ? 1.1 : 1.4), fr = ff * 1.12, zeta = sp.zeta || .35;
  const mf = M * lr / L / 2, mr = M * lf / L / 2;
  const kf = mf * (TAU * ff) ** 2, kr = mr * (TAU * fr) ** 2;
  const s = {
    // ---- spec / derived
    L, lf, lr, T, M, hcg, ro: sp.ro !== undefined ? sp.ro : lr, kind, suv, sport, big,
    pow: sp.pow || 3.4, vmax: sp.vmax || 70, rw: sp.r || .33,
    mu0: sp.mu || .95 + .12 * sport, esp: sp.esp || 0, muD: .6, drv: sp.drv || (sport || suv ? 'a' : 'r'),
    Iz: M * L * L * .22, Iy: M * (.42 * L) ** 2, Ix: M * (.42 * T) ** 2, hr: hcg * .85,
    kd: sp.kd || .00004 * (suv ? 1.25 : 1) * (big ? 2 : 1),      // small quadratic term; most drag is the old game's .35+.022v so top speeds stay put
    apF: sport ? .115 : .15, apR: sport ? .095 : .12, assist: sp.assist === undefined ? .55 : sp.assist,
    D0: .55,                                             // max wheel angle (rad) at standstill
    aa: Float64Array.of(lf, lf, -lr, -lr), bb: Float64Array.of(-T / 2, T / 2, -T / 2, T / 2),
    k: Float64Array.of(kf, kf, kr, kr),
    c: Float64Array.of(2 * zeta * Math.sqrt(kf * mf), 2 * zeta * Math.sqrt(kf * mf), 2 * zeta * Math.sqrt(kr * mr), 2 * zeta * Math.sqrt(kr * mr)),
    W: Float64Array.of(mf * G, mf * G, mr * G, mr * G), Wf2: 2 * mf * G, Wr2: 2 * mr * G,
    vtop: 0,
    // ---- public state
    x: 0, z: 0, yaw: 0, v: 0, vy: 0, r: 0, st: 0, gear: 1, rpm: IDLE, pitch: 0, roll: 0, heave: 0, y: 0,
    wheel: new Float64Array(4), slipF: 0, slipR: 0, a: 0, ay: 0, on: 1, bad: 0,
    // ---- internal
    cx: 0, cz: 0, vl: 0, dl: 0, zb: 0, th: 0, ph: 0, vz: 0, wth: 0, wph: 0, lam: 0, tsh: 0, acc: 0, init: 0,
    ox: 0, oz: 0, oyaw: 0, gr: 0, bk: 0,
    F: new Float64Array(4), hp: new Float64Array(4), he: new Float64Array(4), vh: new Float64Array(4),
  };
  // terminal speed of the (old) power curve against my drag model -> gear spacing
  let lo = 0, hi = s.vmax; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (s.pow * (1 - (m / s.vmax) ** 1.6) - .35 - .022 * m - s.kd * m * m > 0) lo = m; else hi = m; } s.vtop = lo;
  s.y = 0; return s;
}

// Build a spec from a FLEET entry S and DYN row dy=[pow,vmax,kmh,0-100s] (mass/cg are estimates: FLEET has none).
export function fromFleet(S, dy, opt) {
  const d = dy || [3.4, 70], ax = S.ax, wb = ax[ax.length - 1] - ax[0];
  let roof = 1.4; if (S.top) { roof = 0; for (const p of S.top) if (p[1] > roof) roof = p[1]; }
  const kind = S.big ? 'big' : S.sport === 2 ? 'super' : S.sport ? 'sport' : S.suv ? 'suv' : 'car';
  let mass = 1050 + 1900 * (wb - 2.42); if (S.sport) mass *= .85; if (S.big) mass = 4000 + 1400 * (wb - 3); mass = clamp(mass, 900, 12000);
  return Object.assign({ wb, track: S.w - .23, mass, cg: roof * (S.sport ? .31 : S.big ? .4 : .37), pow: d[0], vmax: d[1], r: S.r, suv: S.suv, kind, ro: ax[ax.length - 1] }, opt || {});
}

// teleport / respawn (call after toRoad etc.). Origin x,z, yaw; keeps nothing else.
export function place(s, x, z, yaw) {
  s.x = x; s.z = z; s.yaw = yaw; s.v = 0; s.vy = 0; s.vl = 0; s.r = 0; s.st = 0; s.dl = 0; s.lam = 0; s.tsh = 0; s.gear = 1; s.rpm = IDLE;
  s.vz = s.wth = s.wph = 0; s.init = 0; s.acc = 0; s.ox = NaN; s.slipF = s.slipR = 0; s.a = 0;
}

function sample(s, hy, cx, cz, yaw, out) {
  if (typeof hy === 'function') {
    const sy = Math.sin(yaw), cy = Math.cos(yaw), fx = -sy, fz = -cy, rx = cy, rz = -sy;
    for (let i = 0; i < 4; i++) { const a = s.aa[i], b = s.bb[i]; out[i] = hy(cx + fx * a + rx * b, cz + fz * a + rz * b) || 0; }
  } else if (hy && hy.length >= 4) for (let i = 0; i < 4; i++) out[i] = +hy[i] || 0;
  else out[0] = out[1] = out[2] = out[3] = 0;
}

const g4 = x => { const q = x * x; return x / Math.sqrt(Math.sqrt(1 + q * q)); };   // tyre curve: slope 1 at 0, -> 1 smoothly, no falloff

export function step(s, inp, env, dt) {
  if (!(dt > 0)) return s; if (dt > .1) dt = .1;
  const n = Math.max(1, Math.ceil(dt * 120 - .05)); H = dt / n;   /* addım kadra bölünür: qalıq yoxdur, hərəkət titrəmir */
  const Tn = dt, e = env || {};
  // external edits (collision push-out, knock-back, teleport): origin x/z/yaw changed -> re-derive CG
  { const so = Math.sin(s.yaw), co = Math.cos(s.yaw), off = s.ro - s.lr;
    if (s.x !== s.ox || s.z !== s.oz || s.yaw !== s.oyaw) {
      if (!(Math.abs(s.x - s.ox) < 3 && Math.abs(s.z - s.oz) < 3)) s.init = 0;
      s.cx = s.x + so * off; s.cz = s.z + co * off; }
  }
  if (!(s.v === s.v)) s.v = 0; s.vl = -s.vy; if (!(s.vl === s.vl)) s.vl = 0;
  const thr = clamp(+(inp && inp.thr) || 0, -1, 1), sx = clamp(+(inp && inp.steer) || 0, -1, 1), on = e.on === false ? 0 : 1;
  Q.thr = thr; Q.sx = sx; Q.hb = inp && inp.brake ? 1 : 0; Q.on = on;
  Q.mu = on ? s.mu0 : s.muD; Q.vme = on ? s.vmax : Math.min(s.vmax, s.suv ? 27 : 19); Q.rr = .35; Q.rl = on ? .022 : .09;
  // ground heights at the predicted end of this call; previous end = start
  const sy = Math.sin(s.yaw), cy = Math.cos(s.yaw);
  const px = s.cx + (-sy * s.v + -cy * s.vl) * Tn, pz = s.cz + (-cy * s.v + sy * s.vl) * Tn;   // left unit = (-cos, sin)
  if (!s.init) {
    sample(s, e.hy, s.cx, s.cz, s.yaw, s.he); const h = s.he;
    s.hp.set(h); s.zb = (h[0] + h[1] + h[2] + h[3]) / 4; s.th = ((h[0] + h[1]) - (h[2] + h[3])) / (2 * s.L); s.ph = ((h[1] + h[3]) - (h[0] + h[2])) / (2 * s.T);
    s.vz = s.wth = s.wph = 0; s.gr = 0; s.bk = 0; s.init = 1;
  } else s.hp.set(s.he);
  sample(s, e.hy, px, pz, s.yaw, s.he);
  /* iki yolun birləşdiyi pillə təkəri vurmasın: yerin dəyişmə sürəti məhduddur, geriləmə 30 sm-dən çox ola bilməz */
  { const lim = (.45 * Math.abs(s.v) + .6) * Tn; for (let i = 0; i < 4; i++) { const raw = s.he[i], d = raw - s.hp[i]; if (Math.abs(d) > lim && Math.abs(d) < 3) { const h = s.hp[i] + (d > 0 ? lim : -lim); s.he[i] = clamp(h, raw - .3, raw + .3); } } }
  for (let i = 0; i < 4; i++) { const d = s.he[i] - s.hp[i]; if (d > .35) s.he[i] = s.hp[i] + .35; else if (d < -3) { s.init = 0; } }   // wall-like steps are collisions' job; teleports re-init
  if (!s.init) { s.hp.set(s.he); s.zb = (s.he[0] + s.he[1] + s.he[2] + s.he[3]) / 4; s.vz = 0; s.init = 1; }
  for (let i = 0; i < 4; i++) s.vh[i] = (s.he[i] - s.hp[i]) / Tn;
  let grade = e.grade, bank = e.bank;
  if (typeof grade !== 'number') { const h = s.he, raw = ((h[0] + h[1]) - (h[2] + h[3])) / (2 * s.L); s.gr += (raw - s.gr) * Math.min(1, Tn * 8); grade = s.gr; }
  if (typeof bank !== 'number') { const h = s.he, raw = ((h[1] + h[3]) - (h[0] + h[2])) / (2 * s.T); s.bk += (raw - s.bk) * Math.min(1, Tn * 8); bank = s.bk; }
  Q.sinG = .55 * clamp(grade, -.6, .6) / Math.sqrt(1 + grade * grade);   /* birinci ötürücünün çəkisi modeldə yoxdur, yoxuş yüngülləşdirilib */ Q.bank = clamp(bank, -.6, .6);
  for (let k = 1; k <= n; k++) sub(s, k / n);
  // ---- outputs
  const so = Math.sin(s.yaw), co = Math.cos(s.yaw), off = s.ro - s.lr;
  s.x = s.cx - so * off; s.z = s.cz - co * off; s.ox = s.x; s.oz = s.z; s.oyaw = s.yaw;
  s.vy = -s.vl; s.st = -s.dl; s.pitch = s.th; s.roll = s.ph; s.y = s.zb + s.th * (s.ro - s.lr);
  const h = s.he; s.heave = s.zb - (h[0] + h[1] + h[2] + h[3]) / 4; s.on = on;
  if (!(s.x === s.x && s.z === s.z && s.yaw === s.yaw && s.v === s.v && s.vl === s.vl && s.r === s.r && s.zb === s.zb && s.th === s.th && s.ph === s.ph && s.dl === s.dl)) {
    s.bad++; s.cx = s.cz = 0; place(s, 0, 0, 0); s.init = 0; }
  return s;
}

function rpmOf(s, g, au) { return IDLE + (1 - IDLE) * Math.min(1.05, au / (GT[g - 1] * s.vtop)); }

function sub(s, fr) {
  const thr = Q.thr, mu = Q.mu, on_ = Q.on;
  // ---------------- suspension forces (per corner) ----------------
  const aa = s.aa, bb = s.bb, K = s.k, C = s.c, W = s.W, F = s.F, hp = s.hp, he = s.he, vh = s.vh, wh = s.wheel;
  const Z = s.zb, TH = s.th, PH = s.ph, VZ = s.vz, WT = s.wth, WP = s.wph;
  let sF = 0, mTh = 0, mPh = 0, maxT = -9;
  for (let i = 0; i < 4; i++) {
    const zi = Z + TH * aa[i] + PH * bb[i], zd = VZ + WT * aa[i] + WP * bb[i];
    const t = hp[i] + (he[i] - hp[i]) * fr - zi, td = vh[i] - zd;
    let d = C[i] * td; const dl = 1.6 * W[i]; d = d > dl ? dl : d < -dl ? -dl : d;
    let f = W[i] + K[i] * t + d; if (t > BUMP) f += 6 * K[i] * (t - BUMP);
    f = f < 0 ? 0 : f > 8 * W[i] ? 8 * W[i] : f; F[i] = f;
    wh[i] = t < -DROOP ? -DROOP : t > BUMP ? BUMP : t;
    const ex = f - W[i]; sF += ex; mTh += ex * aa[i]; mPh += ex * bb[i]; if (t > maxT) maxT = t;
  }
  const Fzf = F[0] + F[1], Fzr = F[2] + F[3];
  // ---------------- driver inputs ----------------
  let u = s.v, vl = s.vl, r = s.r; const au = Math.abs(u), u0 = u;
  // steering: speed-sensitive max angle + counter-steer assist + rate limit
  const dmax = Math.max(.025, Math.min(s.D0, 1.35 * Math.max(mu, .8) * G * s.L / (au * au + 1e-3) + .045 * smooth(8, 25, au)));   // kinematic angle for 1.35 mu g + slip-angle allowance
  let dt_ = -Q.sx * dmax * (1 + 1.5 * s.lam);
  if (s.assist > 0 && u > 3) { let b = vl / Math.max(u, 4); b = b > .04 ? b - .04 : b < -.04 ? b + .04 : 0; dt_ += clamp(s.assist * b, -.2, .2) * smooth(3, 8, u); dt_ = clamp(dt_, -s.D0, s.D0); }
  { const dd = dt_ - s.dl, rl = Math.abs(dt_) < Math.abs(s.dl) ? 2.8 : 1.7; s.dl += clamp(dd * 14, -rl, rl) * H; }
  const dl = s.dl, cd = Math.cos(dl), sd = Math.sin(dl);
  // pedals
  let drv = 0, brk = 0, dirn = 1;
  if (thr > .01) { if (u < -.4) brk = thr; else drv = thr; } else if (thr < -.01) { if (u > .4) brk = -thr; else { drv = -thr; dirn = -1; } }
  // gearbox
  let g = s.gear; const hold = s.tsh > 0; if (hold) s.tsh -= H;
  if (dirn < 0 && u < .4 && drv > 0) g = -1; else if (g < 1) g = 1;
  let rpmT;
  if (g >= 1) {
    rpmT = rpmOf(s, g, au);
    if (!hold) {
      if (g < 5 && rpmT > .74 + .2 * thr && thr > .02 || g < 5 && rpmT > .97) { g++; s.tsh = .16; }
      else if (g > 1 && rpmT < (thr > .8 ? .45 : .28)) { g--; s.tsh = .08; }
    }
    rpmT = rpmOf(s, g, au); rpmT = Math.max(rpmT, IDLE + .35 * drv * (1 - smooth(0, 3, au)));
  } else rpmT = Math.min(.9, IDLE + .7 * au / 8) + .1 * drv * (1 - smooth(0, 3, au));
  s.gear = g; s.rpm += (rpmT - s.rpm) * Math.min(1, H * 16);
  // engine / reverse / engine brake / service brake  (forces, N, + = forward)
  let Fe = 0;
  if (drv > 0 && !hold) {
    if (dirn > 0) { const x = Math.max(u, 0) / Q.vme, cur = x >= 1 ? 0 : 1 - Math.pow(x, 1.6); Fe = s.M * s.pow * drv * cur * (.97 + .06 * Math.sin(Math.PI * clamp(s.rpm, 0, 1))); }
    else { const x = au / 8, cur = x >= 1 ? 0 : 1 - Math.pow(x, 1.6); Fe = -s.M * Math.min(s.pow * .6, 4) * drv * cur; }
  }
  const sgn = clamp(u / .4, -1, 1);
  if (g >= 1 && drv < .05) Fe -= sgn * s.M * (.12 + .9 * s.rpm * s.rpm) * (1 - drv) * smooth(0, 1.5, au) * (hold ? 0 : 1);
  const Fb = -sgn * s.M * 8.8 * brk;
  // handbrake: rear lock blends in over ~80 ms
  s.lam += clamp(Q.hb - s.lam, -H * 12, H * 12); const lam = s.lam;
  // ---------------- tyres ----------------
  const ue = Math.max(au, 2);
  const muF = mu * (1 - .08 * clamp(Fzf / s.Wf2 - 1, -.5, .6)), muR = mu * (1 - .08 * clamp(Fzr / s.Wr2 - 1, -.5, .6));
  const capF = muF * Fzf, capR = muR * Fzr;
  // axle longitudinal commands (tyre frame)
  const dsF = s.drv === 'f' ? 1 : s.drv === 'a' ? .4 : 0, dsR = 1 - dsF;
  let FxF = Fb * .62 + Fe * dsF, FxR = (Fb * .38 + Fe * dsR) * (1 - lam);
  const aF = (vl + s.lf * r - u * dl) / ue, aR = (vl - s.lr * r) / ue;
  const bk_ = on_ ? .93 : .75; let lf_ = bk_ * capF, lr_ = bk_ * capR;
  /* dartı nəzarəti: təkər yana işləyəndə qaz yalnız qalan tutuşu alır (əl əyləcində söndürülür) */
  const esp = s.esp * (1 - lam);
  if (esp > 0 && Fe * dirn > 0 && brk === 0) { const qF = g4(aF / s.apF), qR = g4(aR / s.apR * 1.25); lf_ *= 1 - esp * (1 - .9 * Math.sqrt(Math.max(.02, 1 - qF * qF))); lr_ *= 1 - esp * (1 - .9 * Math.sqrt(Math.max(.02, 1 - qR * qR))); }
  if (esp > 0 && brk > 0 && au > 3) { const qR = g4(aR / s.apR * 1.25), qF = g4(aF / s.apF); lr_ *= 1 - esp * (1 - .7 * Math.sqrt(Math.max(.01, 1 - qR * qR))); lf_ *= 1 - esp * .35 * Math.abs(qF); }   /* ABS: döngədə əyləc arxanı buraxmır */
  FxF = FxF > lf_ ? lf_ : FxF < -lf_ ? -lf_ : FxF; FxR = FxR > lr_ ? lr_ : FxR < -lr_ ? -lr_ : FxR;
  const eF = capF > 1 ? Math.sqrt(Math.max(0, 1 - (FxF / capF) ** 2)) : 0, eR = capR > 1 ? Math.sqrt(Math.max(0, 1 - (FxR / capR) ** 2)) : 0;
  let FyF = -capF * g4(aF / s.apF) * eF, FyR = -capR * g4(aR / s.apR) * eR * (1 - lam);
  // locked rear (handbrake): kinetic friction opposing patch velocity
  let FxL = 0;
  if (lam > 0) { const vlr = vl - s.lr * r, Fl = .8 * capR * lam, nr = Math.sqrt(u * u + vlr * vlr + .25); FxL = -Fl * u / nr; FyR += -Fl * vlr / nr; }
  FxR += FxL;
  // body-frame components of the front axle (steered)
  const FxFb = FxF * cd - FyF * sd, FyFb = FxF * sd + FyF * cd;
  const FxT = FxFb + FxR;                                   // tyre longitudinal force on body
  const FyT = FyFb + FyR;                                   // tyre lateral force (left +)
  // resistances
  const Fres = -clamp(u / .5, -1, 1) * s.M * (Q.rr + Q.rl * au + s.kd * u * u);
  // ---------------- dynamics ----------------
  const w = smooth(1.5, 5, au);
  const ax = (FxT + Fres) / s.M + vl * r - G * Q.sinG;
  const ayL = FyT / s.M - u * r + G * Q.bank * w;
  let rd = (s.lf * FyFb - s.lr * FyR) / s.Iz;
  /* dayanıqlıq nəzarəti: sükanın istədiyindən artıq fırlanma söndürülür */
  if (esp > 0 && u > 4) { const gl = mu * G / u, rw = clamp(u * Math.tan(dl) / s.L, -gl, gl), e = r - rw; if (e * r > 0) rd -= clamp(e * 7, -5, 5) * esp * smooth(4, 9, u); }
  u += ax * H; vl += ayL * H; r += rd * H;
  // kinematic bicycle blend below ~5 m/s (and keep dynamics when sliding on handbrake)
  let wd = w; const wh2 = lam * .9 * smooth(.5, 3, au), ws = smooth(1, 3, Math.abs(vl)) * smooth(.5, 2, au); if (wh2 > wd) wd = wh2; if (ws > wd) wd = ws;
  if (wd < 1) { const kb = (1 - wd) * Math.min(1, H * 30), rk = u * Math.tan(dl) / s.L; r += (rk - r) * kb; vl += (s.lr * rk - vl) * kb; }
  // standstill logic
  if (brk > 0 && u0 * u < 0 || lam > .5 && u0 * u < 0) u = 0;
  if (Math.abs(thr) < .01 && Math.abs(u) < .15 && Math.abs(Q.sinG) < .28) { u = 0; if (Math.abs(vl) < .3 && Math.abs(Q.bank) < .3) { vl = 0; r = 0; } }
  if (Q.hb && Math.abs(u) < .4 && Math.abs(Q.sinG) < .5) { u = 0; vl = 0; r = 0; }
  if (u > s.vtop * 1.6 + 5) u = s.vtop * 1.6 + 5; else if (u < -25) u = -25;
  vl = clamp(vl, -40, 40); r = clamp(r, -6, 6);
  // integrate pose (CG)
  const sy = Math.sin(s.yaw), cy = Math.cos(s.yaw);
  s.cx += (-sy * u - cy * vl) * H; s.cz += (-cy * u + sy * vl) * H; s.yaw += r * H;
  s.v = u; s.vl = vl; s.r = r;
  // ---------------- body heave / pitch / roll ----------------
  const zdd = sF / s.M;                                   // springs carry static weight; all-unloaded => -g (airborne)
  s.vz += zdd * H; s.wth += (mTh + FxT * s.hcg) / s.Iy * H; s.wph += (mPh - FyT * s.hr) / s.Ix * H;
  s.vz = clamp(s.vz, -30, 30); s.wth = clamp(s.wth, -10, 10); s.wph = clamp(s.wph, -10, 10);
  s.zb += s.vz * H; s.th += s.wth * H; s.ph += s.wph * H;
  s.th = clamp(s.th, -.6, .6); s.ph = clamp(s.ph, -.6, .6);
  if (maxT > .3) { s.zb += maxT - .3; if (s.vz < 0) s.vz = 0; }       // body forced out of deep ground penetration
  // ---------------- outputs ----------------
  const aN = (FxT + Fres) / s.M; s.a += (aN - s.a) * Math.min(1, H * 12); s.ay += (-FyT / s.M - s.ay) * Math.min(1, H * 12);
  const utF = capF > 1 ? Math.sqrt(FxF * FxF + FyF * FyF) / capF : 0, utR = capR > 1 ? Math.sqrt(FxR * FxR + FyR * FyR) / capR : 0;
  const sf = clamp((utF - .85) / .13, 0, 1) * smooth(1.5, 4, au), sr = Math.max(clamp((utR - .85) / .13, 0, 1), lam) * smooth(1.5, 4, au);
  const kk = Math.min(1, H * 15); s.slipF += (sf - s.slipF) * kk; s.slipR += (sr - s.slipR) * kk;
}

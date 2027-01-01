// Təyyarə: Piper PA-28 Cadet modeli (helijah / Emmanuel Baranger, CC BY 4.0, dəyişdirilib), uçuş fizikası, qəza və səs
import * as THREE from 'three';
import * as C from './core.js';
import * as M from './models.js';
import * as K from './crash.js';
import { hook } from './hazir.js';
import { driverGeo } from './vaz.js';
const { clamp } = C, LIB = 'https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/loaders/GLTFLoader.js', PHONE = matchMedia('(pointer:coarse)').matches, V3 = (...a) => new THREE.Vector3(...a);
const none = () => { }, PARTS = ['ailL', 'ailR', 'flapL', 'flapR', 'stab', 'rud', 'wheelL', 'wheelR', 'wheelN', 'yokeL', 'yokeR'], TAU = Math.PI * 2;
let G = null, wait = null, isit = null, sehne = null; const acar = new Set();
export const ready = () => !!G;
/** isidici (şeyderi əvvəlcədən hazırlayır) və səhnə oyundan gəlir */
export function init(scene, warm) { sehne = scene; isit = warm; }
export function load() {
  if (G) return Promise.resolve(G); return wait ||= (async () => {
    const { GLTFLoader } = await import(LIB), g = await new GLTFLoader().loadAsync(new URL('../data/pa28.glb', import.meta.url).href), N = {}, mt = {};
    g.scene.traverse(o => { if (!o.isMesh) return; N[o.name] = o; const na = o.geometry.attributes.normal, f = new Float32Array(na.count * 3); for (let i = 0; i < na.count; i++) { f[i * 3] = na.getX(i); f[i * 3 + 1] = na.getY(i); f[i * 3 + 2] = na.getZ(i); } o.geometry.setAttribute('normal', new THREE.BufferAttribute(f, 3)); /* əzilmə tam ədədli normalda işləmir */ const s = o.material; mt[s.uuid] ||= (() => { const m = new THREE.MeshStandardMaterial({ map: s.map, color: s.color, roughness: s.roughness, metalness: s.metalness, side: THREE.DoubleSide }); if (s.map) s.map.anisotropy = PHONE ? 2 : 8; if (s.transparent) Object.assign(m, { transparent: true, opacity: .2, color: new THREE.Color('#9fb4bc'), roughness: .04, metalness: 0, depthWrite: false }); return hook(m, 'pa28', none); })(); o.material = mt[s.uuid]; o.castShadow = !/^(inner|glass|prop|yoke)/.test(o.name); o.receiveShadow = true; o.shared = true; if (o.name === 'glass') o.renderOrder = 3; });
    G = N; if (isit) { const o = new THREE.Group(); qur(o); await isit(o); } for (const o of acar) deyis(o); return G;
  })().catch(e => { wait = null; console.warn('pa28 modeli yüklənmədi', e); throw e; });
}
const ag = hook(new THREE.MeshBasicMaterial({ color: 0xe8e8e0, side: THREE.DoubleSide }), 'pa28n', none), drvM = hook(new THREE.MeshLambertMaterial({ vertexColors: true }), 'pa28d', none); let drvG = null;
function qur(g) {
  const o = {}; for (const n in G) { const m = G[n].clone(); o[n] = m; m.q0 = m.quaternion.clone(); m.p0 = m.position.clone(); if (m.userData.axis) m.ax = V3(...m.userData.axis).normalize(); g.add(m); }
  g.o = o; g.prop = o.prop; g.skin = [o.body]; g.eye = [-.25, .53, -.12];
  const d = g.driver = new THREE.Mesh(drvG ||= driverGeo(), drvM); d.position.set(.11, -.72, -.25); d.receiveShadow = true; g.add(d);
  const disc = g.disc = new THREE.Mesh(new THREE.CircleGeometry(.82, 32), hook(new THREE.MeshStandardMaterial({ color: 0x9a9a9a, roughness: .7, transparent: true, opacity: .14, side: THREE.DoubleSide, forceSinglePass: true, depthWrite: false }), 'pa28', none)); disc.position.set(0, -.08, -2.47); g.add(disc);
  const nl = (x, y, z, r, a, b, s) => { const m = new THREE.Mesh(new THREE.SphereGeometry(s, 8, 6), hook(new THREE.MeshBasicMaterial({ color: new THREE.Color(r, a, b) }), 'pa28n', none)); m.position.set(x, y, z); g.add(m); return m; };
  nl(-5.24, .07, -.1, 9, .3, .2, .05); nl(5.24, .07, -.1, .2, 7, 1, .05); g.strobe = [nl(-5.27, .07, .02, 20, 20, 20, .07), nl(5.27, .07, .02, 20, 20, 20, .07)]; g.mayak = nl(0, 1.47, 4.15, 14, .4, .2, .06);
  /* cihazlar: əqrəblər və süni üfüq */
  const nd = (x, y, l, w = .004) => { const s = new THREE.Shape([new THREE.Vector2(-w, -l * .25), new THREE.Vector2(w, -l * .25), new THREE.Vector2(w * .6, l * .8), new THREE.Vector2(0, l), new THREE.Vector2(-w * .6, l * .8)]), m = new THREE.Mesh(new THREE.ShapeGeometry(s), ag); m.position.set(x, y + .15, -.928); g.add(m); return m; };
  g.nd = { as: nd(-.323, .04, .032), alt: nd(-.13, .04, .033), alt2: nd(-.13, .04, .021, .006), turn: nd(-.323, -.061, .03), hdg: nd(-.228, -.061, .03), vs: nd(-.13, -.061, .032), rpm: nd(-.042, -.061, .032) };
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 256; const h = cv.getContext('2d'); h.fillStyle = '#3d7fc4'; h.fillRect(0, 0, 64, 128); h.fillStyle = '#7a5332'; h.fillRect(0, 128, 64, 128); h.fillStyle = '#fff'; h.fillRect(0, 126, 64, 4); for (const q of [-36, -18, 18, 36]) h.fillRect(20, 128 + q, 24, 2);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(1, .5); t.offset.y = .25; const hor = new THREE.Mesh(new THREE.CircleGeometry(.036, 24), hook(new THREE.MeshBasicMaterial({ map: t, color: 0xd0d0d0 }), 'pa28n', none)); hor.position.set(-.228, .19, -.93); g.add(hor); g.hor = hor; g.horT = t;
  const qa = new THREE.Mesh(new THREE.PlaneGeometry(.044, .003), hook(new THREE.MeshBasicMaterial({ color: 0xffb020 }), 'pa28n', none)); qa.position.set(-.228, .19, -.926); g.add(qa);
}
function deyis(g) { acar.delete(g); const k = [...g.children]; for (const c of k) { g.remove(c); c.traverse(m => m.geometry?.dispose()); } g.inst = null; g.yoke = null; qur(g); g.rdy = true; }
/** əvvəl köhnə sadə təyyarə görünür, model enən kimi özü dəyişir */
export function plane() { let g; if (G) { g = new THREE.Group(); qur(g); g.rdy = true; } else { g = M.plane(); g.eye = [0, .95, -1.1]; acar.add(g); } return g; }
const rot = (m, a) => { if (m?.ax) m.quaternion.setFromAxisAngle(m.ax, a).multiply(m.q0); }, sm = (o, k, v, dt, r = 8) => o[k] = (o[k] || 0) + (v - (o[k] || 0)) * Math.min(1, dt * r);
const nn = (n, a) => { n.rotation.z = -a; };
/** hissələrin hərəkəti: a = {v, thr, roll, pitch, sx, sy, ru, flap, gnd, rpm, cab, yaw, p, vs, yr} */
export function anim(g, a, dt) {
  const t = performance.now(), rpm = a.rpm ?? 700 + (a.thr ?? .7) * 1900; g.prop.rotation.z += dt * Math.min(26, rpm / 60); const on = t % 1300 < 70; for (const s of g.strobe || []) s.visible = on; if (!g.rdy) { if (g.inst && a.cab) g.inst(a, a.p.y); return; }
  g.mayak.visible = t % 1100 < 260; g.disc.visible = rpm > 500 && !a.dead; g.driver.visible = !a.cab; const o = g.o, x = sm(g, 'sx', a.sx || 0, dt), y = sm(g, 'sy', a.sy || 0, dt), r = sm(g, 'ru', a.ru || 0, dt), f = a.flap || 0;
  rot(o.ailL, x * .32); rot(o.ailR, -x * .32); rot(o.flapL, f * .7); rot(o.flapR, f * .7); rot(o.stab, y * .2); rot(o.rud, r * .4);
  const w = g.wv = a.gnd ? a.v : (g.wv || 0) * Math.max(0, 1 - dt * .5); for (const n of ['wheelL', 'wheelR', 'wheelN']) o[n].rotation.x -= w * dt / .22;
  for (const n of ['yokeL', 'yokeR']) { o[n].rotation.z = -x * .8; o[n].position.z = o[n].p0.z - y * .06; }
  if (!a.cab) return; const n = g.nd, alt = a.p.y * 3.281, kt = a.v * 1.944; nn(n.as, kt < 40 ? kt / 40 * .5 : .5 + (Math.min(kt, 165) - 40) / 120 * 4.9); nn(n.alt, alt % 1000 / 1000 * TAU); nn(n.alt2, alt % 10000 / 10000 * TAU); nn(n.rpm, -2.2 + Math.min(35, rpm / 100) / 35 * 4.4); nn(n.vs, -Math.PI / 2 + clamp((a.vs || 0) * 1.97 / 20, -1, 1) * 2.9); nn(n.hdg, ((-a.yaw % TAU) + TAU) % TAU); nn(n.turn, clamp((a.yr || 0) * 3, -.8, .8)); g.hor.rotation.z = a.roll; g.horT.offset.y = clamp(.25 + a.pitch * .35, .04, .46);
}

/* ---- fizika ---- g: uçuş yolunun bucağı, al: hücum bucağı, st: axının qopması (stall) */
const KA = .0079, rate = (a, b, d) => a + clamp(b - a, -d, d);
export function reset(a, m) { Object.assign(a, { g: 0, al: 0, st: 0, stall: false, horn: false, flap: a.gnd ? a.flap || 0 : 0, flapT: a.gnd ? a.flapT || 0 : 0, dead: 0, vs: 0, yr: 0, rpm: 700 + a.thr * 1900 }); if (m) yig(m); }
/** c: {sx, sy, ru}; e: {ground(x,z), push(x,z,y), on(növ, güc)} */
export function step(a, c, dt, e) { const n = Math.max(1, Math.ceil(dt / .0175)); for (let i = 0; i < n && !a.dead; i++) bir(a, c, dt / n, e); if (a.dead) qaliq(a, dt, e); }
function bir(a, { sx, sy, ru }, dt, e) {
  a.g ??= 0; a.st ??= 0; a.flap = rate(a.flap || 0, a.flapT || 0, dt * .28); a.rpm = (a.rpm || 700) + (700 + a.thr * 1650 + Math.min(350, a.v * 5) * a.thr - (a.rpm || 700)) * Math.min(1, dt * 2.2);
  const V = a.v, q = KA * V * V, T = a.thr * Math.min(4.5, 150 / Math.max(V, 1)), fl = a.flap, eff = clamp(V * V / 1600, .12, 1.15), cr = Math.cos(a.roll), gr0 = e.ground(a.p.x, a.p.z) + 1.25, h = Math.max(0, a.p.y - gr0), ge = h < 8 ? h / 8 : 1;
  if (a.gnd) {
    a.pitch = clamp(a.pitch + (sy < 0 && V > 14 ? -sy * .45 * eff : -.5) * dt, 0, .2); a.al = a.pitch; const CL = .35 + 5 * a.al + .45 * fl, D = (.045 + .03 * CL * CL + .05 * fl) * q;
    a.roll *= Math.max(0, 1 - dt * 6); a.yr = (sx + ru) * .55 * Math.min(1, V / 6) * clamp(1.5 - V / 40, .3, 1); a.yaw -= a.yr * dt; a.v = Math.max(0, V + (T - D - (V > .05 || T > .3 ? .25 : 0) - (a.thr < .05 ? 3.3 : 0) - 9.81 * Math.sin(a.g)) * dt); a.stall = a.horn = false; a.st = 0;
    if (q * CL * 1.08 > 9.81 && V > 20) { a.gnd = false; a.g = Math.max(0, a.g); a.p.y += .03; a.up = .6; }
  } else {
    a.al = a.pitch - a.g; const mx = .26, CLl = .35 + 5 * clamp(a.al, -.3, mx) + .45 * fl;
    if (a.al > mx) { if (!a.st) a.sd = Math.abs(a.roll) > .08 ? Math.sign(a.roll) : Math.random() < .5 ? -1 : 1; a.st = Math.min(1, a.st + dt * 2.5); } else if (a.al < .18) a.st = Math.max(0, a.st - dt * 1.6);
    const CL = CLl * (1 - .5 * a.st), L = Math.min(38, q * CL * (1 + .1 * (1 - ge))), D = (.045 + .055 * CL * CL * (.45 + .55 * ge) + .05 * fl + .12 * a.st) * q, nz = clamp((9.81 * Math.cos(a.g) / (Math.max(.35, cr) * Math.max(q, 1)) - .35 - .45 * fl) / 5, -.08, .22);
    /* əl çəkiləndə trim: normal sürətdə üfüqi, sürət azalanda burnu endirib süzür */
    const gt = Math.min(a.hg ?? 0, 0) + clamp((V - (36 - 4 * fl)) * .03, -.14, Math.max(0, a.hg || 0)); let pr = sy ? -sy * .85 * eff : clamp((nz + gt + (a.g - gt) * .45 - a.pitch) * 1.5, -.6, .6) * Math.min(1, eff * 1.4); if (pr > 0) pr *= clamp((.3 - a.al) / .12, 0, 1); if (a.al < -.1 && pr < 0) pr *= clamp((a.al + .22) / .12, 0, 1);
    a.pitch = clamp(a.pitch + (pr - .95 * a.st) * dt, -1.1, .9); a.roll = clamp(a.roll + (sx * 1.6 * Math.min(1, eff * 1.3) * (1 - .6 * a.st) - (sx ? 0 : a.roll * 1.1 * (1 - a.st)) + a.st * (a.sd || 0) * .9) * dt, -1.25, 1.25);
    a.yr = L * Math.sin(a.roll) / (Math.max(V, 12) * Math.max(.3, Math.cos(a.g))) + ru * .28 * Math.min(1, eff); a.yaw -= a.yr * dt; a.g = clamp(a.g + (L * cr - 9.81 * Math.cos(a.g)) / Math.max(V, 9) * dt, -1.35, 1.1); a.v = clamp(V + (T - D - 9.81 * Math.sin(a.g)) * dt, 7, 105);
    a.horn = a.al > .2 || a.st > .05; a.stall = a.st > .25;
  }
  const f = [-Math.sin(a.yaw), -Math.cos(a.yaw)], cg = Math.cos(a.g), dx = f[0] * cg * a.v * dt, dz = f[1] * cg * a.v * dt, l = Math.hypot(dx, dz); a.p.x += dx; a.p.z += dz; a.vs = Math.sin(a.g) * a.v; if (!a.gnd) a.p.y += a.vs * dt; a.up = Math.max(0, (a.up || 0) - dt);
  const gr = e.ground(a.p.x, a.p.z) + 1.25, sl = l > .02 ? clamp((gr - gr0) / l, -3, 3) : 0;
  if (a.gnd) { if (sl > .5 && a.v > 14) return qez(a, a.v * .6, e); if (a.p.y > gr + .5 && a.v > 18) { a.gnd = false; a.g = 0; } else { a.p.y = gr; a.g += (Math.atan(sl) - a.g) * Math.min(1, dt * 6); if (Math.abs(a.g) > .6) a.g = .6 * Math.sign(a.g); } }
  else if (a.p.y <= gr && e.su(a.p.x, a.p.z)) return qez(a, a.v * .35, e, 1);
  else if (a.p.y <= gr && !(a.up > 0 && a.vs >= -.2 && sl < .1)) { /* toxunma: səthə dik gələn sürət */
    const s = (sl * cg - Math.sin(a.g)) * a.v; a.p.y = gr; if (s > 8 || Math.abs(a.roll) > .5 || a.pitch < -.22 || sl > .45 && a.v > 14) return qez(a, Math.max(s, a.v * .3), e);
    a.td = s; if (s > 1.5 && s < 4 && a.v > 22) { a.g = s * .32 / a.v; a.p.y = gr + .04; a.up = .15; e.on('bounce', s); } else { a.gnd = true; a.g = Math.atan(sl); a.v *= s > 4 ? .88 : .98; a.pitch = Math.max(0, a.pitch); e.on(s > 4 ? 'hard' : 'soft', s); } }
  else if (a.p.y < gr) a.p.y = gr;
  const p = e.push(a.p.x, a.p.z, a.p.y - 1); if (p) { if (a.v > 14) return qez(a, a.v, e); a.p.x += p[0]; a.p.z += p[1]; if (a.v > 3) e.on('bump', a.v); a.v = 0; }
}

/* ---- qəza: pər dayanır, qanad hissələri və təkər qopub uçur, gövdə sürüşür, tüstü çıxır ---- */
const uc = []; function qez(a, s, e, su = 0) { a.dead = .001; a.su = su; a.hit = s; a.thr = 0; a.horn = a.stall = false; a.sl = a.v * .55; a.tr = clamp(a.roll * .5, -.3, .3) || .14; e.on('crash', s); }
function qaliq(a, dt, e) { a.dead += dt; a.rpm = 0; a.sl *= Math.max(0, 1 - dt * 2.2); const x = a.p.x - Math.sin(a.yaw) * a.sl * dt, z = a.p.z - Math.cos(a.yaw) * a.sl * dt; if (e.push(x, z, e.ground(x, z) + 1)) a.sl *= -.15; else { a.p.x = x; a.p.z = z; } a.yaw += a.sl * .02 * dt * Math.sign(a.tr); const gr = e.ground(a.p.x, a.p.z) + .95 - (a.su ? Math.min(1.5, a.dead * .35) : 0); if (a.p.y > gr + .05) { a.vy = (a.vy || 0) - 9.81 * dt; a.p.y = Math.max(gr, a.p.y + a.vy * dt); } else { a.p.y = gr; a.vy = 0; } a.v = Math.abs(a.sl); a.vs = 0; a.pitch += (-.09 - a.pitch) * Math.min(1, dt * 7); a.roll += (a.tr - a.roll) * Math.min(1, dt * 6); }
/** qəza anı: əzilmə, qopan hissələr, qırıntı */
export function break_(g, a) {
  const f = [-Math.sin(a.yaw), -Math.cos(a.yaw)], v = a.sl; if (a.su) { for (let i = 0; i < 22; i++) K.puff(a.p.x + f[0] * (i % 6 - 2) + (Math.random() - .5) * 6, a.p.y - .5, a.p.z + f[1] * (i % 6 - 2) + (Math.random() - .5) * 6, 0xe8f2f5, 1.2, 3.5); } else K.shards(a.p.x + f[0] * 2, a.p.y, a.p.z + f[1] * 2, f[0] * v, f[1] * v, 40); K.shards(a.p.x, a.p.y, a.p.z, f[0] * v, f[1] * v, 36, '#e9e7df'); for (let i = 0; i < 9 && !a.su; i++) K.puff(a.p.x + f[0] * 2 + (Math.random() - .5) * 3, a.p.y - .4, a.p.z + f[1] * 2 + (Math.random() - .5) * 3, i < 5 ? 0xa8987c : 0x2e2c2a, 1.1, 1.8);
  if (!g.rdy) return; K.dent(g, 0, .1, -2.3, .1, 1, Math.min(1.1, .45 + a.hit * .03)); K.dent(g, a.tr > 0 ? 4.6 : -4.6, 0, -.5, 0, 1, .8); g.updateMatrixWorld(true);
  for (const n of ['prop', 'wheelN', a.tr > 0 ? 'ailR' : 'ailL', a.tr > 0 ? 'flapR' : 'flapL', a.tr > 0 ? 'wheelR' : 'wheelL']) { const m = g.o[n], k = m.clone(); m.visible = false; m.matrixWorld.decompose(k.position, k.quaternion, k.scale); sehne.add(k); uc.push({ k, g, vx: f[0] * v * (.5 + Math.random() * .6) + (Math.random() - .5) * 7, vy: 2.5 + Math.random() * 4.5, vz: f[1] * v * (.5 + Math.random() * .6) + (Math.random() - .5) * 7, ax: V3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize(), w: 4 + Math.random() * 9 }); }
}
let tT = 0; const DQ = new THREE.Quaternion();
export function parts(a, dt, ground) { for (const u of uc) { u.vy -= 9.81 * dt; const p = u.k.position; p.x += u.vx * dt; p.y += u.vy * dt; p.z += u.vz * dt; const y = ground(p.x, p.z) + .12; if (p.y < y) { p.y = y; u.vy *= -.3; u.vx *= .55; u.vz *= .55; u.w *= .45; } if (u.w > .2) u.k.quaternion.premultiply(DQ.setFromAxisAngle(u.ax, u.w * dt)); }
  if (a.dead && !a.su && (tT -= dt) < 0) { tT = .11; K.puff(a.p.x - Math.sin(a.yaw) * 1.8 + (Math.random() - .5) * .7, a.p.y + .3, a.p.z - Math.cos(a.yaw) * 1.8 + (Math.random() - .5) * .7, Math.random() < .25 ? 0xff8a30 : 0x2f2d2b, .8, 2.2); } }
function yig(g) { for (let i = uc.length; i--;) if (uc[i].g === g) { uc[i].k.removeFromParent(); uc.splice(i, 1); } if (!g.rdy) return; for (const n in g.o) g.o[n].visible = true; K.repair(g); }

/* ---- səs ---- dörd silindrli mühərrik və iki pərli vint: 2400 dövr/dəq yazılır, sürəti dövrə görə dəyişir */
let S = null;
function ses(ac, out, nb) {
  const sr = ac.sampleRate, N = sr * 2, b = ac.createBuffer(1, N, sr), d = b.getChannelData(0), A = [1, .82, .93, .76], PH = [0, .012, -.01, .016]; let z = 0, y = 0;
  for (let i = 0; i < N; i++) { const u = i / sr * 80; let s = 0; for (let k = 0; k < 3; k++) { const j = Math.floor(u) - k, c = ((j % 4) + 4) % 4, t = (u - j - PH[c]) / 80; if (t < 0) continue; s += A[c] * (Math.sin(TAU * 92 * t) * Math.exp(-t * 62) + .55 * Math.sin(TAU * 205 * t + .4) * Math.exp(-t * 95) + .3 * Math.sin(TAU * 430 * t) * Math.exp(-t * 170)); } const n = Math.random() * 2 - 1; z += (n - z) * .2; y += (z - y) * .05; const pr = .5 + .5 * Math.cos(TAU * u); d[i] = s * .5 + (z - y) * (.16 + .75 * pr * pr * pr); }
  for (let i = 0; i < 400; i++) d[i] = d[i] * i / 400 + d[N - 400 + i] * (1 - i / 400);
  const g = v => { const q = ac.createGain(); q.gain.value = v; return q; }, flt = (t, f, q = .7) => { const p = ac.createBiquadFilter(); p.type = t; p.frequency.value = f; p.Q.value = q; return p; }, osc = (t, f) => { const o = ac.createOscillator(); o.type = t; o.frequency.value = f; o.start(); return o; };
  const src = ac.createBufferSource(); src.buffer = b; src.loop = true; src.loopEnd = (N - 400) / sr; const lp = flt('lowpass', 1800), eg = g(0); src.connect(lp).connect(eg).connect(out); src.start();
  const hg = g(0), hp = flt('bandpass', 1250, 1.4), h1 = osc('sawtooth', 418), h2 = osc('sawtooth', 424); h1.connect(hp); h2.connect(hp); hp.connect(hg).connect(out);
  const fg = g(0), fp = flt('lowpass', 900), f1 = osc('sawtooth', 142), f2 = osc('square', 287); f1.connect(fp); f2.connect(fp); fp.connect(fg).connect(out);
  const rs = ac.createBufferSource(), rp = flt('lowpass', 150), rg = g(0); rs.buffer = nb; rs.loop = true; rs.connect(rp).connect(rg).connect(out); rs.start(); return { ac, src, lp, eg, hg, fg, rg, rp };
}
export function sound(ac, out, nb, a, on, cab) {
  if (!S) { if (!on) return; S = ses(ac, out, nb); } const t = ac.currentTime, set = (p, v, k = .08) => p.setTargetAtTime(v, t, k), r = a.rpm || 0; set(S.src.playbackRate, Math.max(.05, r / 2400)); set(S.lp.frequency, (cab ? 620 : 1500) + a.thr * (cab ? 500 : 1900)); set(S.eg.gain, on && !a.dead && r > 200 ? (.12 + a.thr * .2) * (cab ? 1.15 : 1) : 0);
  set(S.hg.gain, on && a.horn && !a.dead ? cab ? .09 : .03 : 0, .02); set(S.fg.gain, on && Math.abs((a.flap || 0) - (a.flapT || 0)) > .005 && !a.dead ? cab ? .035 : .012 : 0, .03); set(S.rg.gain, on && (a.gnd || a.dead) ? Math.min(1, a.v * .03) * (a.dead ? 1.6 : .9) : 0); set(S.rp.frequency, 90 + a.v * 5);
}
/** təkərin asfalta dəyəndə qısa cırıltısı */
export function chirp(ac, out, v) { if (!ac) return; const t = ac.currentTime, g = ac.createGain(), p = ac.createBiquadFilter(), o = ac.createOscillator(), b = ac.createBuffer(1, ac.sampleRate * .3 | 0, ac.sampleRate), d = b.getChannelData(0), s = ac.createBufferSource(); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; s.buffer = b; p.type = 'bandpass'; p.frequency.value = 1500; p.Q.value = 3; o.type = 'sawtooth'; o.frequency.setValueAtTime(1150, t); o.frequency.exponentialRampToValueAtTime(760, t + .2); const og = ac.createGain(); og.gain.value = .22; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .015); g.gain.exponentialRampToValueAtTime(.0005, t + .24); o.connect(og).connect(p); s.connect(p).connect(g).connect(out); s.start(t); o.start(t); o.stop(t + .28); }
/** təkər tüstüsü */
export function smoke(g, n) { const v = V3(); for (const x of n) { v.set(x, -1.15, .2).applyQuaternion(g.quaternion).add(g.position); for (let i = 0; i < 2; i++) K.puff(v.x, v.y, v.z, 0xcfcfcb, .4 + i * .25, .5); } }

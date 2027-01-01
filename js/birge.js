// Birgə oyun: başqa oyunçular öz maşını ilə görünür, yaxınlaşanda səslə danışmaq və maşınına minmək olur.
// Serverdən yalnız yer, model, rəng və nömrə nişanı keçir. Səs cihazdan cihaza gedir (WebRTC), serverdən keçmir və yazılmır.
import * as PI from './piper.js';
import * as THREE from 'three';
import * as C from './core.js';
import * as X from './cars.js';
import * as M from './models.js';
import * as PP from './people.js';
import * as RD from './ride.js';
const { clamp } = C, URL_ = 'wss://ordubad-oyun.turanmammad.workers.dev/otaq', $ = s => document.querySelector(s), now = () => performance.now(), fwd = y => [-Math.sin(y), -Math.cos(y)];
const MAKS = C.LITE ? 3 : C.MOBILE ? 4 : 8, GOR = C.LITE ? 200 : 350, AD = 60, ESIT = 32, ITIR = 45, SES = 6;
const ICE = [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }];
const acar = !navigator.webdriver || /[?&]birge=1/.test(location.search), oxu = k => { try { return localStorage.getItem(k); } catch { } }, yaz = (k, v) => { try { localStorage.setItem(k, v); } catch { } };
let G, aciq = oxu('nx-birge') !== '0', ws = null, men = 0, basladi = false, yox = 0, geri = 0, gizli = 0, son = null, sonT = 0, yer = null, qurur = false, qurT = 0;
const O = new Map(), havuz = [], az = () => G.dil() === 'az', ad = n => (az() ? 'Oyunçu ' : 'Player ') + n, mes = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

/* ================= bağlantı ================= */
const gon = d => { if (ws?.readyState === 1) ws.send(JSON.stringify(d)); };
function qosul() {
  if (ws || !acar || !aciq || !basladi || now() < yox || document.visibilityState === 'hidden') return; let w; try { w = ws = new WebSocket(URL_); } catch { yox = now() + 6e4; return; }
  w.onmessage = e => { if (w === ws) try { al(JSON.parse(e.data)); } catch (q) { console.warn('birgə', q); } };
  w.onclose = e => { if (w !== ws) return; ws = null; men = 0; son = null; bosalt(); geri = Math.min(geri + 1, 6); yox = now() + (e.code === 1013 ? 36e5 : 2500 * 2 ** geri * (.7 + Math.random() * .6)); panel(); };
}
function kes() { const w = ws; ws = null; men = 0; son = null; bosalt(); try { w?.close(1000); } catch { } panel(); }
function bosalt() { for (const n of [...O.keys()]) sil(n); }
function sil(n) { const o = O.get(n); if (!o) return; O.delete(n); bagla(n); fas.delete(n); cixar(o); o.el?.remove(); if (kart?.n === n) kartBagla(); if (iste_.n === n) iste_.n = 0; panel(); }
function al(d) {
  if (d.t === 'h') { men = d.n; geri = 0; for (const h of d.o) hal(h); panel(); } else if (d.t === 'p') hal(d); else if (d.t === 'x') sil(d.n); else if (d.t === 's') siqnal(d.n, d.d); else if (d.t === 'm') sorgu(d.n, d.a);
}
function hal(h) {
  let o = O.get(h.n); const t = now(), ilk = !o; if (!o) { O.set(h.n, o = { n: h.n, x: h.x, y: h.y, z: h.z, w: h.w, v: 0, i: 0, r: 0, g: null, ses: { x: 0, z: 0, yaw: 0, v: 0, n: 1 } }); }
  /* göndərənin son iki xəbəri arasındakı dönmə: döngədə maşın düz getməsin */
  const dt = (t - o.t) / 1000; o.dw = o.h && dt > .1 && dt < .6 && h.v ? clamp(C.angDiff(h.w, o.h.w) / dt, -1.6, 1.6) : 0; o.h = h; o.t = t; if (ilk) panel();
}
/** 0.2 s-dən bir işləyir, oyun fasilədə olanda da: yer göndərilir, səs bağlantıları yoxlanır */
function dov() {
  const t = now(); if (document.visibilityState === 'hidden' && !sesAc) { if (!gizli) gizli = t; else if (ws && t - gizli > 18000) kes(); } else gizli = 0;
  if (!basladi) return; if (!ws) { qosul(); return; } if (!men) return;
  for (const o of [...O.values()]) if (t - o.t > 32000) sil(o.n);
  const h = menim(); if (!h) return; let d = 1e9; for (const o of O.values()) d = Math.min(d, mes(o.h, h));
  const e = son, k = !e || ['m', 'k', 'c', 'p', 's', 'u'].some(q => e[q] !== h[q]), hr = e && (mes(e, h) > .05 || Math.abs(e.w - h.w) > .015 || Math.abs(e.v - h.v) > .3 || Math.abs(e.y - h.y) > .3), ara = !hr ? 8000 : h.m === 4 ? 1000 : d < 300 ? 190 : d < 2000 ? 1000 : 9000;
  if (k || t - sonT > ara) { gon({ t: 'p', ...h }); son = h; sonT = t; }
  sesTick(h, t); if (++say_ % 5 === 0) { dugme(); if (!$('#birp').hidden) panel(); }
}
let say_ = 0;
function menim() {
  const h = G.hal(); if (!h) return null; if (h.m === 3) { if (!yer) return null; Object.assign(h, yer, { v: 0 }); } else yer = { x: h.x, y: h.y, z: h.z, w: h.w };
  if (min.on) { h.m = 4; h.u = min.on.n; h.v = 0; } else h.u = 0; h.w = Math.atan2(Math.sin(h.w), Math.cos(h.w)); h.s = !cvb ? 0 : mik && !susdum ? 2 : 1; for (const k of ['x', 'y', 'z', 'w', 'v', 'i', 'r']) h[k] = Math.round((h[k] || 0) * 1000) / 1000; return h;
}

/* ================= görünüş ================= */
const nov = h => h.m === 1 ? 'm' + h.k + h.c + h.p : h.m === 2 ? 't' : 'a';
function cixar(o) { const g = o.g; if (!g) return; o.g = null; g.removeFromParent(); havuz.push([o.nv, g, o.sp]); if (havuz.length > 6) { const [nv, q, sp] = havuz.shift(); if (nv[0] === 'm' && !X.isHazir(sp)) q.traverse(m => m.geometry?.dispose()); } }
/** maşın növü: hazır model açarı, FLEET nömrəsi, yaxud taksi / avtobus */
function duz(k) { if (k === 'taxi' || k === 'bus') return k; return Object.hasOwn(X.FLEET, k) && X.FLEET[k]?.id !== undefined || X.isHazir(k) ? k : 0; }
async function qur(o) {
  qurur = true; const h = o.h, nv = nov(h); try {
    let g, sp = h.m === 1 ? duz(h.k) : 0; const i = havuz.findIndex(q => q[0] === nv); if (i >= 0) g = havuz.splice(i, 1)[0][1];
    else {
      if (h.m === 1) { if (X.isHazir(sp)) await X.loadHazir(sp); g = typeof sp === 'number' ? X.playerCar(sp, h.c, h.p) : RD.make(sp, h.p, h.c); } else if (h.m === 2) { await PI.load().catch(() => { }); g = PI.plane(); } else g = PP.person({ who: 1 + o.n % 8 });
      g.traverse(q => { if (q.isLight) q.visible = false; }); if (g.brake) g.brake.visible = false; if (g.driver) g.driver.visible = true; g.visible = true; await G.warm(g);
    }
    if (O.get(o.n) !== o || nov(o.h) !== nv || o.g) havuz.push([nv, g, sp]); else { o.g = g; o.nv = nv; o.sp = sp; g.visible = false; G.sehne().add(g); poz(o, 0); }
  } catch (e) { console.warn('birgə model', e); o.pis = now() + 20000; } qurur = false; qurT = now() + 700;
}
function poz(o, dt) {
  const g = o.g, m = o.h.m; if (m === 1) { RD.put(g, o.x, o.z, o.w); for (const w of g.wheels) { w.w.rotation.x -= o.v * dt / g.spec.r; if (w.front) w.p.rotation.y = Math.abs(o.v) > 1 ? clamp((o.dw || 0) * 2.6 / o.v, -.5, .5) : 0; } }
  else if (m === 2) { g.position.set(o.x, o.y, o.z); g.rotation.set(0, 0, 0); g.rotateY(o.w); g.rotateX(o.i); g.rotateZ(-o.r); PI.anim(g, { v: o.v, thr: o.v > 1 ? .7 : 0, sx: clamp((o.r || 0) * .4, -.4, .4), gnd: false }, dt); }
  else { g.position.set(o.x, o.y, o.z); g.rotation.y = o.w; g.drive(dt, Math.abs(o.v)); }
}
/** sürücünün yanında və arxada oturanlar: sürücü fiqurunun öz həndəsəsi və materialı ilə, yeni material yaranmır */
const YER = [[.72, 0], [.72, .86], [0, .86], [.36, .88]];
const say = n => { let k = min.on?.n === n ? 1 : 0; for (const o of O.values()) if (o.h.m === 4 && o.h.u === n) k++; return Math.min(4, k); };
function otuzdur(g, k) {
  if (!g?.driver || !k && !g.yan) return; g.yan ||= []; while (g.yan.length < k) { const q = g.driver.clone(), y = YER[g.yan.length]; q.position.x += y[0]; q.position.z += y[1]; g.driver.parent.add(q); g.yan.push(q); } for (let i = 0; i < g.yan.length; i++) g.yan[i].visible = i < k;
}
const mas = []; let gorT = 0;
export const masinlar = () => mas;
/** nəqliyyat səsi üçün: uzaq maşınlar da siyahıya qoşulur */
export const sesli = T => mas.length ? T.concat(mas.map(b => b.s)) : T;
export function tick(dt) {
  mas.length = 0; if (!O.size) { otuzdur(G.masin(), 0); if (min.on) dus(); return; } const t = now(), P = G.yer(), ev = G.oz();
  for (const o of O.values()) {
    const h = o.h, a = Math.min((t - o.t) / 1000, 1.1), w = h.w + (o.dw || 0) * Math.min(a, .4), f = fwd(h.m === 1 ? h.w + (o.dw || 0) * Math.min(a, .4) / 2 : h.w), c = h.m === 2 ? Math.cos(h.i) : 1, x = h.x + f[0] * h.v * a * c, z = h.z + f[1] * h.v * a * c, y = h.y + (h.m === 2 ? Math.sin(h.i) * h.v * a : 0);
    o.v += (h.v - o.v) * Math.min(1, dt * 8);
    if (Math.hypot(x - o.x, z - o.z) > 40) { o.x = x; o.y = y; o.z = z; o.w = w; } else { const g = fwd(o.w), k = 1 - Math.exp(-dt * 7), s = a < 1.1 ? o.v * dt * c : 0; o.x += g[0] * s; o.z += g[1] * s; o.x += (x - o.x) * k; o.y += (y - o.y) * k; o.z += (z - o.z) * k; o.w += C.angDiff(w, o.w) * k; }
    o.i += (h.i - o.i) * Math.min(1, dt * 7); o.r += (h.r - o.r) * Math.min(1, dt * 7); o.d = Math.hypot(o.x - P.x, o.z - P.z);
  }
  if (min.on && !otur(dt)) dus();
  if (t > gorT) { gorT = t + 400; const l = [...O.values()].filter(o => o.h.m < 3 && o.d < (o.h.m === 2 ? GOR * 4 : GOR) * (o.g ? 1.1 : 1)).sort((a, b) => (b === min.on) - (a === min.on) || a.d - b.d).slice(0, MAKS); for (const o of O.values()) { o.sec = l.includes(o); if (o.g && (!o.sec || o.nv !== nov(o.h))) cixar(o); } if (!qurur && t > qurT) { const o = l.find(o => !o.g && !(o.pis > t)); if (o) qur(o); } }
  for (const o of O.values()) {
    const g = o.g; if (!g) continue; if (o.nv !== nov(o.h)) { cixar(o); continue; } /* hamı eyni yerdən başlayır: üst-üstə düşən maşın çəkilmir */ const m = o.h.m, es = ev ? Math.hypot(o.x - ev.x, o.z - ev.z) : 99; /* bir dəfə aralanandan sonra maşınlar bərkdir: yan-yana və dəyəndə də görünür, game.js drive() toqquşdurur */ o.ayr = es > 3.2 || !!o.ayr && es > 1.2 && G.rej() === 'car'; const ust = m === 1 && o !== min.on && !o.ayr; g.visible = !ust; poz(o, dt); if (m === 1) otuzdur(g, say(o.n));
    if (m === 1 && !ust) { const s = o.ses; s.x = o.x; s.z = o.z; s.yaw = o.w; s.v = o.v; s.big = o.sp === 'bus' ? 1 : 0; mas.push({ o, s, x: o.x, z: o.z, yaw: o.w, v: o.v, n: 1, len: g.len / 2, wd: g.spec.w / 2 }); }
  }
  otuzdur(G.masin(), G.rej() === 'car' ? say(men) : 0);
}
const V = new THREE.Vector3();
/** ad yazıları ekranın üstündə ayrıca qatdır: səhnəyə yeni material gətirmir */
export function adlar(cam, on) {
  const L = $('#brl'), l = on ? [...O.values()].filter(o => o.g?.visible && o.d < AD && o !== min.on).sort((a, b) => a.d - b.d).slice(0, 8) : []; for (const o of O.values()) if (o.el && !l.includes(o) && !o.el.hidden) o.el.hidden = true;
  for (const o of l) { V.set(o.x, o.g.position.y + (o.h.m === 1 ? (o.g.spec.top ? Math.max(...o.g.spec.top.map(q => q[1])) : 1.5) + .45 : o.h.m === 2 ? 3.4 : 2.1), o.z).project(cam); if (!o.el) { o.el = document.createElement('div'); L.append(o.el); } const y = V.z < 1 && Math.abs(V.x) < 1.1 && Math.abs(V.y) < 1.1; if (o.el.hidden === y) o.el.hidden = !y; if (!y) continue;
    const q = ad(o.n) + (o.h.s === 2 ? ' 🎤' : ''), k = danisir(o.n) ? 'dan' : ''; if (o.el.textContent !== q) o.el.textContent = q; if (o.el.className !== k) o.el.className = k; o.el.style.transform = `translate(${((V.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - V.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%,-100%)`; }
}
/** xəritədəki nöqtələr */
export function* noqte() { for (const o of O.values()) if (o.h.m !== 4) yield o; }

/* ================= eyni maşına minmək ================= */
export const min = { on: null, t: 0, x: 0, z: 0 }; const iste_ = { n: 0, t: 0 };
const icinde = () => [...O.values()].filter(o => o.h.m === 4 && o.h.u === men);
/** «E» düyməsi: içəridəykən düşmək, yanında dayanmış başqa oyunçunun maşınına minmək istəmək */
export function duyme() {
  if (min.on) return { t: az() ? 'Düş' : 'Get off', f: () => dus(1) }; if (G.rej() !== 'walk') return null; const P = G.yer(); let b = null, e = 4.4; for (const m of mas) { const d = Math.hypot(m.x - P.x, m.z - P.z); if (d < e && Math.abs(m.v) < 1.5 && !m.o.sus) { e = d; b = m.o; } }
  if (!b) return null; const g = iste_.n === b.n && now() - iste_.t < 16000; return { t: g ? (az() ? 'Cavab gözlənilir…' : 'Waiting…') : (az() ? 'Min · ' : 'Get in · ') + ad(b.n), f: () => { if (g) return; iste_.n = b.n; iste_.t = now(); gon({ t: 'm', to: b.n, a: 'min' }); G.yazi(az() ? 'Sürücüyə sorğu getdi' : 'Request sent'); } };
}
function sorgu(n, a) {
  const o = O.get(n); if (!o) return;
  if (a === 'min') { if (o.sus || kart || G.rej() !== 'car' || !o.h || mes(o.h, G.yer()) > 15 || icinde().length >= 4) return gon({ t: 'm', to: n, a: 'yox' }); kartAc({ n, m: ad(n) + (az() ? ' maşına minmək istəyir' : ' wants to get in'), he: () => gon({ t: 'm', to: n, a: 'ok' }), yox: () => gon({ t: 'm', to: n, a: 'yox' }), s: 15 }); }
  if (a === 'ok' && iste_.n === n) { iste_.n = 0; if (G.rej() === 'walk' && o.g && o.h.m === 1 && o.d < 14) { Object.assign(min, { on: o, t: 0, x: G.yer().x, z: G.yer().z }); G.min(true); } }
  if (a === 'yox' && iste_.n === n) { iste_.n = 0; G.yazi(ad(n) + (az() ? ' razı olmadı' : ' said no')); }
  if (a === 'dus') { if (min.on === o) { dus(); G.yazi(az() ? 'Maşından düşdün' : 'You got off'); } }
}
/** hər kadr: sərnişin sürücünün maşını ilə gedir; sürücü çıxıbsa və ya oyunçu başqa yerə keçibsə false */
function otur(dt) {
  const o = min.on, P = G.yer(); if (O.get(o.n) !== o || G.rej() !== 'walk') return false; if (Math.hypot(P.x - min.x, P.z - min.z) > 3) { min.qac = 1; return false; }
  if (o.h.m !== 1) { min.t += dt; if (min.t > 1) return false; } else min.t = 0; if (Math.hypot(o.x - min.x, o.z - min.z) > 150) G.hazirla(o.x, o.z); min.x = o.x; min.z = o.z; G.qoy(o.x, o.z, o.w); return true;
}
export function dus(oz) { const o = min.on; if (!o) return; min.on = null; const q = min.qac; min.qac = 0; if (q || G.rej() !== 'walk') { G.min(false); return; } const w = o.w, m = (o.g?.spec.w || 1.7) / 2 + .9; let b = null; for (const s of [1, -1]) { const x = o.x + Math.cos(w) * m * s, z = o.z - Math.sin(w) * m * s; b ||= C.pushOut(x, z, .35) ? null : [x, z]; } b ||= [o.x + Math.cos(w) * m, o.z - Math.sin(w) * m]; G.qoy(b[0], b[1], w); G.min(false, oz); }

/* ================= sual kartı ================= */
let kart = null;
function kartAc(k) { kartBagla(); kart = k; $('#brk p').textContent = k.m; const [h, y] = $('#brk').querySelectorAll('button'); h.lastChild.textContent = k.h || (az() ? 'Hə' : 'Yes'); y.lastChild.textContent = k.y || (az() ? 'Yox' : 'No'); $('#brk').hidden = false; k.sg = k.s && setTimeout(() => { if (kart === k) cavab(0); }, k.s * 1000); }
function kartBagla() { if (!kart) return; clearTimeout(kart.sg); kart = null; $('#brk').hidden = true; }
function cavab(v) { const k = kart; if (!k) return; kartBagla(); (v ? k.he : k.yox)?.(); }

/* ================= səsli danışıq ================= */
/* cvb: icazə pəncərəsinə cavab verilib; ona qədər heç kimlə qoşulmuruq ki, bağlantı mikrofonsuz qurulmasın */
let sesAc = false, mik = null, susdum = false, cvb = false; const B = new Map(), fas = new Map();
const sig = (n, d) => gon({ t: 's', to: n, d });
async function sesQos() {
  if (sesAc) return; try { if (!window.RTCPeerConnection) throw 0; } catch { G.yazi(az() ? 'Bu brauzerdə səsli danışıq yoxdur' : 'Voice chat is not supported'); return; }
  sesAc = true; susdum = cvb = false; try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch { }
  try { const m = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); if (!sesAc) { m.getTracks().forEach(t => t.stop()); return; } mik = m; m.getTracks().forEach(t => t.onended = () => { if (mik === m) sesBagla(); }); G.yazi(az() ? 'Mikrofon açıqdır' : 'Microphone is on'); }
  catch (e) { console.warn('mikrofon', e.name, e.message); if (sesAc) G.yazi(az() ? 'Mikrofona icazə yoxdur, yalnız eşidəcəksən' : 'No microphone access, listen only'); } cvb = sesAc; dugme(); panel();
}
function sesBagla() { sesAc = cvb = false; mik?.getTracks().forEach(t => { t.onended = null; t.stop(); }); mik = null; for (const n of [...B.keys()]) bagla(n); fas.clear(); try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { } dugme(); panel(); }
function sus(v) { susdum = v; mik?.getAudioTracks().forEach(t => t.enabled = !v); dugme(); }
function bagla(n) { const p = B.get(n); if (!p) return; B.delete(n); clearTimeout(p.it); try { p.pc.onicecandidate = p.pc.ontrack = null; p.pc.close(); } catch { } try { p.src?.disconnect(); p.g?.disconnect(); p.p?.disconnect(); } catch { } if (p.el) { p.el.srcObject = null; } }
function yeni(n, q) {
  bagla(n); const pc = new RTCPeerConnection({ iceServers: ICE }), p = { n, q, pc, bek: [], ice: [], t: now(), ok: 0 }; B.set(n, p);
  pc.onicecandidate = e => { if (!e.candidate) return; p.ice.push(e.candidate.toJSON()); p.it ||= setTimeout(() => { p.it = 0; while (p.ice.length) sig(n, { q, ice: p.ice.splice(0, 12) }); }, 150); };
  pc.onconnectionstatechange = () => { if (B.get(n) !== p) return; const s = pc.connectionState; if (s === 'connected') { p.ok = 1; p.qop = 0; fas.delete(n); panel(); } else if (s === 'failed') pozuldu(n); else if (s === 'disconnected') p.qop = now(); };
  pc.ontrack = e => { const ac = G.ac(); if (!ac || p.src) return; const st = e.streams[0] || new MediaStream([e.track]); /* Chrome uzaq səsi yalnız media elementinə bağlananda verir */ p.el = new Audio(); p.el.muted = true; p.el.srcObject = st; p.el.play().catch(() => { }); p.src = ac.createMediaStreamSource(st); p.g = ac.createGain(); p.g.gain.value = 0; p.p = ac.createStereoPanner?.(); p.src.connect(p.g); p.p ? p.g.connect(p.p).connect(ac.destination) : p.g.connect(ac.destination); p.rx = e.receiver; };
  return p;
}
function pozuldu(n) { bagla(n); const f = fas.get(n) || { s: 0 }; f.s++; f.t = now() + (f.s > 1 ? 60000 : 8000); fas.set(n, f); if (f.s === 2) G.yazi(ad(n) + (az() ? ' ilə səs qoşulmadı' : ': voice failed to connect')); }
async function teklif(n) { const p = yeni(n, Math.random().toString(36).slice(2, 9)); try { if (mik) mik.getTracks().forEach(t => p.pc.addTrack(t, mik)); else p.pc.addTransceiver('audio', { direction: 'recvonly' }); await p.pc.setLocalDescription(await p.pc.createOffer()); sig(n, { q: p.q, sdp: { type: 'offer', sdp: p.pc.localDescription.sdp } }); } catch { if (B.get(n) === p) pozuldu(n); } }
async function siqnal(n, d) {
  const o = O.get(n); if (!cvb || !o || !o.h.s || o.sus || !d || mes(o.h, G.yer()) > 60) return; let p = B.get(n); const bos = async p => { p.rd = 1; for (const c of p.bek.splice(0)) await p.pc.addIceCandidate(c).catch(() => { }); };
  if (d.re) { if (men < n && !(p && now() - p.t < 4000)) teklif(n); return; }
  try {
    if (d.sdp?.type === 'offer' && n < men) { if (!p && B.size >= SES) return; p = yeni(n, String(d.q)); await p.pc.setRemoteDescription({ type: 'offer', sdp: String(d.sdp.sdp) }); if (mik) mik.getTracks().forEach(t => p.pc.addTrack(t, mik)); await p.pc.setLocalDescription(await p.pc.createAnswer()); sig(n, { q: p.q, sdp: { type: 'answer', sdp: p.pc.localDescription.sdp } }); await bos(p); }
    else if (d.sdp?.type === 'answer' && p && p.q === d.q) { await p.pc.setRemoteDescription({ type: 'answer', sdp: String(d.sdp.sdp) }); await bos(p); }
    else if (Array.isArray(d.ice) && p && p.q === d.q) for (const c of d.ice.slice(0, 20)) if (p.rd) await p.pc.addIceCandidate(c).catch(() => { }); else if (p.bek.length < 60) p.bek.push(c);
  } catch (e) { console.warn('səs', e); if (p && B.get(n) === p) pozuldu(n); }
}
function sesTick(h, t) {
  if (!cvb) return; const l = [...O.values()].map(o => [o, mes(o.h, h)]).filter(([o]) => o.h.s && !o.sus).sort((a, b) => a[1] - b[1]);
  for (const [o, d] of l.slice(0, SES)) { const p = B.get(o.n), f = fas.get(o.n); if (p || d > ESIT || f && t < f.t || B.size >= SES) continue; if (men < o.n) teklif(o.n); else if (t - (o.re || 0) > 5000) { o.re = t; sig(o.n, { re: 1 }); } }
  const ac = G.ac(), cm = G.kam(), e = cm.matrixWorld.elements, rl = Math.hypot(e[0], e[2]) || 1;
  for (const p of [...B.values()]) {
    const o = O.get(p.n), d = o ? mes(o.h, h) : 1e9; if (!o || !o.h.s || o.sus || d > ITIR) { bagla(p.n); continue; } if (!p.ok && t - p.t > 20000 || p.qop && t - p.qop > 8000) { pozuldu(p.n); continue; }
    if (p.g && ac) { const bir = min.on === o || o.h.m === 4 && o.h.u === men || min.on && o.h.m === 4 && o.h.u === min.on.n; p.g.gain.setTargetAtTime(G.sesli() ? (bir ? 1 : clamp(1 - (d - 4) / (ITIR - 6), 0, 1) ** 1.6) * 1.3 : 0, ac.currentTime, .1); if (p.p) p.p.pan.setTargetAtTime(bir || d < 1.5 ? 0 : clamp(((o.h.x - h.x) * e[0] + (o.h.z - h.z) * e[2]) / rl / d, -1, 1) * .7, ac.currentTime, .1); }
  }
}
function danisir(n) { const p = B.get(n); if (!p?.ok || !p.rx) return false; const s = p.rx.getSynchronizationSources?.()[0]; return !!s && (s.audioLevel || 0) > .02 && performance.timeOrigin + now() - s.timestamp < 1500; }

/* ================= düymələr və panel ================= */
const setir = (t, b) => { const e = document.createElement('div'); e.className = 'row'; const s = document.createElement('span'); s.textContent = t; e.append(s); for (const [k, x] of b) { const q = document.createElement('button'); q.className = 'seg2'; q.dataset.br = k; q.textContent = x; e.append(q); } return e; };
export function panel() {
  const c = $('#birc'); if (!c || !G) return; const a = az(), on = a ? 'Açıq' : 'On', off = a ? 'Bağlı' : 'Off', l = [...O.values()].map(o => [o, son ? mes(o.h, son) : 0]).sort((x, y) => x[1] - y[1]), e = [setir(a ? 'Birgə oyun' : 'Play together', [['ac', aciq ? on : off]])];
  const p = t => { const q = document.createElement('p'); q.textContent = t; e.push(q); };
  if (aciq) { e.push(setir(a ? 'Səsli danışıq' : 'Voice chat', [['ses', sesAc ? on : off], ...(sesAc && mik ? [['mik', susdum ? (a ? 'Mikrofon susub' : 'Mic muted') : (a ? 'Mikrofonu sustur' : 'Mute mic')]] : [])])); p(!men ? (a ? 'Otağa qoşulmayıb. Tək oynamaq olur, qoşulma özü təkrar yoxlanır.' : 'Not connected. You can play alone, it retries by itself.') : l.length ? (a ? `Sən: ${ad(men)}. Səndən başqa ${l.length} nəfər var.` : `You: ${ad(men)}. ${l.length} more here.`) : a ? `Sən: ${ad(men)}. Hələ başqa oyunçu yoxdur.` : `You: ${ad(men)}. Nobody else yet.`);
    for (const [o, d] of l.slice(0, 12)) e.push(setir(`${ad(o.n)} · ${o.h.m === 4 && o.h.u === men ? (a ? 'maşınında' : 'in your car') : d < 1000 ? Math.round(d) + ' m' : (d / 1000).toFixed(1) + ' km'}${B.get(o.n)?.ok ? ' 🎤' : ''}`, [['sus:' + o.n, o.sus ? (a ? 'Səsini aç' : 'Unmute') : (a ? 'Sustur' : 'Mute')], ...(o.h.m === 4 && o.h.u === men ? [['dus:' + o.n, a ? 'Düşür' : 'Drop off']] : [])])); }
  p(a ? 'Yaxınlaşanda bir-birinizi görürsünüz, yanında dayanmış maşına minmək istəyə bilərsən. Başqalarına yalnız oyundakı yerin, maşının və nömrən («Oyunçu 3» kimi) görünür. Səs birbaşa cihazdan cihaza gedir, biz onu almırıq və yazmırıq, amma internet ünvanın (IP) səslə qoşulduğun oyunçulara görünə bilər. Bəzi şəbəkələrdə səs qoşulmaya bilər.' : 'Players see each other nearby and can ask to get in a stopped car. Others only see your place in the game, your car and your number. Voice goes directly between devices, we do not receive or record it, but your internet address (IP) may be visible to the players you talk to. On some networks voice may not connect.');
  const f = document.activeElement?.dataset?.br; c.replaceChildren(...e); if (f) c.querySelector(`[data-br="${f}"]`)?.focus();
}
function dugme() { const b = $('#mikb'); if (!b || !G) return; const h = son, y = !!men && !G.rejOtaq() && (sesAc || h && [...O.values()].some(o => !o.sus && mes(o.h, h) < AD)), k = 'ic ' + (!sesAc ? 'qap' : !mik || susdum ? 'sus' : 'on'); if (b.hidden === y) b.hidden = !y; if (b.className !== k) b.className = k; b.setAttribute('aria-label', az() ? 'Mikrofon' : 'Microphone'); }
const icaze = () => { if (oxu('nx-ses') === '1') return sesQos(); if (!$('#birp').hidden) G.bagla(); kartAc({ m: az() ? 'Yaxındakı oyunçular səni eşidəcək, sən də onları. İnternet ünvanın (IP) onlara görünə bilər. Şəxsi məlumat demə.' : 'Nearby players will hear you and you will hear them. Your internet address (IP) may be visible to them. Do not share personal details.', h: az() ? 'Mikrofonu aç' : 'Turn on', y: az() ? 'Lazım deyil' : 'Not now', he: () => { yaz('nx-ses', '1'); sesQos(); } }); };
export function klik(k) {
  const [a, n] = k.split(':'), o = O.get(+n); if (a === 'he' || a === 'yox') cavab(a === 'he'); if (a === 'ac') { aciq = !aciq; yaz('nx-birge', aciq ? '1' : '0'); if (aciq) { yox = 0; qosul(); } else { sesBagla(); kes(); } }
  if (a === 'ses') sesAc ? sesBagla() : icaze(); if (a === 'mik') !sesAc ? icaze() : mik ? sus(!susdum) : sesBagla(); if (a === 'sus' && o) { o.sus = !o.sus; if (o.sus) bagla(o.n); } if (a === 'dus' && o) gon({ t: 'm', to: o.n, a: 'dus' }); panel(); dugme();
}
/** oyun başlayanda bir dəfə */
export function basla(g) {
  G = g; setInterval(dov, 200); addEventListener('pagehide', () => kes()); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { gizli = 0; if (!ws) yox = Math.min(yox, now() + 500); } });
  addEventListener('keydown', e => { if (kart && !e.repeat && (e.code === 'KeyY' || e.code === 'KeyN') && !/INPUT|TEXTAREA/.test(e.target.tagName)) cavab(e.code === 'KeyY'); });
}
export function gir() { basladi = true; qosul(); }
export const veziyet = () => ({ men, aciq, sesAc, mik: !!mik, min: min.on?.n || 0, kart: kart?.m, o: [...O.values()].map(o => ({ n: o.n, x: o.x, z: o.z, w: o.w, m: o.h.m, s: o.h.s, u: o.h.u, d: o.d, g: !!o.g, gor: !!o.g?.visible })), b: [...B.values()].map(p => ({ n: p.n, s: p.pc.connectionState, ok: p.ok, g: p.g?.gain.value, lv: p.rx?.getSynchronizationSources?.()[0]?.audioLevel })) });

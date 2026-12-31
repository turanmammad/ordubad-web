// Anonim statistika və onlayn say: kim olduğu yox, oyunda nə edildiyi sayılır. Ad, telefon, IP və daimi nömrə yoxdur, `id` hər açılışda yenidir
import { xetalar } from './xeta.js';
const URL_ = 'https://ordubad-oyun.turanmammad.workers.dev/say', S = sessionStorage, ua = navigator.userAgent;
const id = [...crypto.getRandomValues(new Uint8Array(16))].map(b => (b % 36).toString(36)).join('');
const acar = !navigator.webdriver || /[?&]say=1/.test(location.search), V = { sec: 0, yuk: 0, don: 0, maks: 0, taksi: 0, rej: {}, ray: {}, kend: {}, car: {}, bina: {} }, fps = [];
let hal, on = 0, son = 0, evvel = 0, taksi = false, kec = 0, yeni = 0, cok = '', goster = () => { };
const art = (o, k, s) => { if (k) o[k] = Math.round((o[k] || 0) + s); };
/** səhifə normal bağlananda işarə silinir; qalıbsa brauzer onu özü bağlayıb (yaddaş çatmayıb və ya çöküb) */
const isare = v => { try { v ? S.setItem('nx-aciq', v) : S.removeItem('nx-aciq'); } catch { } };
const os = () => /iPhone|iPad/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1) ? 'iPhone/iPad' : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : 'başqa';
const br = () => /Instagram/.test(ua) ? 'Instagram' : /FBA[NV]/.test(ua) ? 'Facebook' : /SamsungBrowser/.test(ua) ? 'Samsung' : /Edg/.test(ua) ? 'Edge' : /OPR/.test(ua) ? 'Opera' : /Firefox|FxiOS/.test(ua) ? 'Firefox' : /Chrome|CriOS/.test(ua) ? 'Chrome' : 'Safari';
/** hər kadrda: 0.25 s-dən uzun dayanma donma sayılır; səhifə gizlənib açılanda sayılmır */
export function kadr(real) { if (kec > 0) { kec -= real > 5 ? .1 : real; return; } if (real > .25 && real < 20) { V.don++; V.maks = Math.max(V.maks, Math.round(real * 1000)); } }
function olc() {
  const h = hal(); if (h.hazir && !V.yuk) V.yuk = Math.max(1, Math.round(performance.now() / 1000)); if (document.visibilityState !== 'visible') { evvel = 0; return; } const t = performance.now(), s = evvel ? Math.min(10, (t - evvel) / 1000) : 0; evvel = t; if (!h.oyun) return;
  if (!V.oyun) { V.oyun = 1; V.ray0 = h.ray0; kec = 6; isare('oyunda'); gonder(); } V.sec += s; art(V.rej, h.rej, s); art(V.ray, h.ray, s); art(V.kend, h.kend, s); art(V.car, h.car, s); art(V.bina, h.bina, s); if (h.taksi && !taksi) V.taksi++; taksi = h.taksi; if (h.fps) fps.push(Math.round(h.fps)); if (fps.length > 400) fps.splice(0, 200); V.oxlu = h.oxlu;
}
async function gonder(bagli) {
  if (!acar) return; son = performance.now(); const h = hal(), f = [...fps].sort((a, b) => a - b), d = { id, ...V, sec: Math.round(V.sec), fps: f[f.length >> 1] || 0, yeni, cok, bagli, mob: h.mob, dil: h.dil, os: os(), br: br(), ekran: `${innerWidth}×${innerHeight}`, xeta: xetalar().slice(-3) };
  try { const r = await fetch(URL_, { method: 'POST', body: JSON.stringify(d), keepalive: true, credentials: 'omit' }); if (r.ok && !bagli) { on = (await r.json()).on || 0; goster(); } } catch { }
}
export const onlayn = () => on;
export function basla(f, g) {
  hal = f; goster = g; try { cok = S.getItem('nx-aciq') || ''; yeni = localStorage.getItem('nx-gelib') ? 0 : 1; localStorage.setItem('nx-gelib', '1'); } catch { } isare('yüklənəndə'); gonder();
  setInterval(() => { olc(); if (document.visibilityState === 'visible' && performance.now() - son > 6e4) gonder(); }, 5000);
  document.addEventListener('visibilitychange', () => { olc(); kec = 2; if (document.visibilityState === 'hidden') { isare(); gonder(1); } else { isare(V.oyun ? 'oyunda' : 'yüklənəndə'); gonder(); } });
  addEventListener('pagehide', () => { isare(); }); addEventListener('pageshow', e => { if (e.persisted) isare('oyunda'); });
}
